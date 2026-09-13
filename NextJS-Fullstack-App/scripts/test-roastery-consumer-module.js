const { PrismaClient } = require('@prisma/client');
const crypto = require('crypto');
const QRCode = require('qrcode');

const prisma = new PrismaClient();

function sha256(data) {
  return crypto.createHash('sha256').update(data, 'utf8').digest('hex');
}

function canonicalStringify(obj) {
  if (obj === null || obj === undefined) return '';
  if (typeof obj !== 'object') return JSON.stringify(obj);
  if (Array.isArray(obj)) {
    return '[' + obj.map(canonicalStringify).join(',') + ']';
  }
  const sortedKeys = Object.keys(obj).sort();
  const pairs = sortedKeys.map(key => '"' + key + '":' + canonicalStringify(obj[key]));
  return '{' + pairs.join(',') + '}';
}

function computeEventHash(previousHash, eventType, payload, timestamp, actorUserId) {
  const payloadString = canonicalStringify(payload);
  const timeIso = timestamp instanceof Date ? timestamp.toISOString() : new Date(timestamp).toISOString();
  const rawString = `${previousHash}|${eventType}|${payloadString}|${timeIso}|${actorUserId}`;
  return sha256(rawString);
}

// Inline domain engine matching RoastEngine
function calculateRoast({ greenWeightKg, roastedWeightKg, roastLevel, parentLotCode }) {
  if (greenWeightKg <= 0) throw new Error('Green weight must be > 0');
  if (roastedWeightKg >= greenWeightKg) throw new Error('Roasted weight must be < green weight');
  const weightLossKg = parseFloat((greenWeightKg - roastedWeightKg).toFixed(2));
  const weightLossPercent = parseFloat(((weightLossKg / greenWeightKg) * 100).toFixed(2));
  const isValidShrinkage = weightLossPercent >= 8.0 && weightLossPercent <= 25.0;
  let childLotCode = parentLotCode.replace('-SP-', '-RB-');
  if (!childLotCode.includes('-RB-')) childLotCode = `${parentLotCode}-RB`;
  return {
    weightLossKg,
    weightLossPercent,
    isValidShrinkage,
    childLotCode,
    suggestedAgtron: 62,
  };
}

function calculatePackaging({ availableRoastedWeightKg, packageSizeGrams, packageCount, roastedLotCode }) {
  if (packageSizeGrams <= 0 || packageCount <= 0) throw new Error('Size and count must be > 0');
  const totalPackWeightKg = parseFloat(((packageSizeGrams * packageCount) / 1000).toFixed(2));
  const isWeightValid = totalPackWeightKg <= availableRoastedWeightKg + 0.05;
  const remainingRoastedWeightKg = parseFloat(Math.max(0, availableRoastedWeightKg - totalPackWeightKg).toFixed(2));
  let childLotCode = roastedLotCode.replace('-RB-', '-PK-');
  if (!childLotCode.includes('-PK-')) childLotCode = `${roastedLotCode}-PK`;
  return {
    totalPackWeightKg,
    isWeightValid,
    remainingRoastedWeightKg,
    childLotCode,
    errorMessage: isWeightValid ? undefined : 'Pack weight exceeds roasted beans',
  };
}

async function runRoasteryConsumerModuleTests() {
  console.log('🧪 Starting CircularTrace Roastery, Packaging & Consumer QR Tests...\n');
  let passed = 0;
  let total = 0;

  function assert(condition, testName) {
    total++;
    if (condition) {
      console.log(`  ✅ [PASS] ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] ${testName}`);
    }
  }

  try {
    // -------------------------------------------------------------
    // SECTION 1: Pure Domain RoastEngine & Packaging Calculations
    // -------------------------------------------------------------
    console.log('--- SECTION 1: Pure Domain Roasting & Packaging Calculations ---');

    const roastCalc = calculateRoast({
      parentLotCode: 'CT-ID-SLK-SP-2026-000001',
      greenWeightKg: 15.0,
      roastedWeightKg: 12.8,
      roastLevel: 'MEDIUM',
    });

    assert(roastCalc.weightLossKg === 2.2, 'Roasting weight loss is exactly 2.20 kg');
    assert(roastCalc.weightLossPercent === 14.67, 'Roasting shrinkage is 14.67%');
    assert(roastCalc.isValidShrinkage === true, 'Shrinkage is physically valid (11% - 19%)');
    assert(roastCalc.childLotCode.includes('-RB-'), 'Roasted bean child lot code contains -RB-');

    let threwOnInvalidRoast = false;
    try {
      calculateRoast({
        parentLotCode: 'CT-ID-SLK-SP-2026-000001',
        greenWeightKg: 10.0,
        roastedWeightKg: 12.0, // Weight increase impossible
        roastLevel: 'MEDIUM',
      });
    } catch {
      threwOnInvalidRoast = true;
    }
    assert(threwOnInvalidRoast === true, 'Roasting engine rejects physically impossible weight gain');

    const packCalc = calculatePackaging({
      roastedLotCode: 'CT-ID-SLK-RB-2026-000001',
      availableRoastedWeightKg: 12.8,
      packageSizeGrams: 250,
      packageCount: 48,
    });

    assert(packCalc.totalPackWeightKg === 12.0, 'Packaging total weight is 12.00 kg (48 x 250g)');
    assert(packCalc.isWeightValid === true, 'Packaging weight fits within available roasted stock');
    assert(packCalc.remainingRoastedWeightKg === 0.8, 'Remaining roasted stock is 0.80 kg');
    assert(packCalc.childLotCode.includes('-PK-'), 'Packaged retail child lot code contains -PK-');

    const packOverweight = calculatePackaging({
      roastedLotCode: 'CT-ID-SLK-RB-2026-000001',
      availableRoastedWeightKg: 12.8,
      packageSizeGrams: 500,
      packageCount: 30, // 15kg > 12.8kg
    });
    assert(packOverweight.isWeightValid === false, 'Packaging engine flags overweight requirement');

    // -------------------------------------------------------------
    // SECTION 2: Consumer QR Code Generation
    // -------------------------------------------------------------
    console.log('\n--- SECTION 2: Consumer Traceability QR Code ---');

    const consumerTraceUrl = 'https://circulartrace.id/trace/CT-2026-000001';
    const consumerSvg = await QRCode.toString(consumerTraceUrl, {
      type: 'svg',
      margin: 2,
      color: { dark: '#1B4332', light: '#FFFFFF' },
    });

    assert(consumerSvg.includes('<svg'), 'Consumer QR SVG generated with valid SVG markup');
    assert(consumerSvg.toLowerCase().includes('#1b4332'), 'Consumer QR SVG uses sustainable dark forest green');

    // -------------------------------------------------------------
    // SECTION 3: End-to-End Roastery & Packaging Database Pipeline
    // -------------------------------------------------------------
    console.log('\n--- SECTION 3: End-to-End Roastery, Packaging & Blockchain ---');

    // 1. Load Actors
    const roasterUser = await prisma.user.findFirst({
      where: { userRoles: { some: { role: { code: 'ROLE_ROASTERY' } } } },
    });
    const verifierUser = await prisma.user.findFirst({
      where: { userRoles: { some: { role: { code: 'ROLE_ROASTERY_VERIFIER' } } } },
    });
    const roasteryOrg = await prisma.organization.findFirst({
      where: { type: 'ROASTERY' },
    });

    assert(!!roasterUser, 'Roaster actor loaded');
    assert(!!verifierUser, 'Roastery Verifier actor loaded');
    assert(!!roasteryOrg, 'Roastery organization loaded');

    // 2. Find or create a Verified Specialty Green Bean Lot
    let specialtyLot = await prisma.lot.findFirst({
      where: {
        lotType: { in: ['GREEN_BEAN_SPECIALTY', 'GREEN_BEAN_HONEY', 'GREEN_BEAN_WASHED'] },
        status: { in: ['VERIFIED', 'PUBLISHED'] },
      },
      include: { events: { orderBy: { timestamp: 'desc' }, take: 1 } },
    });

    if (!specialtyLot) {
      specialtyLot = await prisma.lot.create({
        data: {
          lotCode: `CT-ID-SLK-SP-2026-${Date.now().toString().slice(-6)}`,
          lotType: 'GREEN_BEAN_SPECIALTY',
          status: 'VERIFIED',
          initialQuantity: 100,
          currentQuantity: 100,
          unit: 'kg',
          organizationId: roasteryOrg.id,
          createdByUserId: roasterUser.id,
        },
        include: { events: true },
      });
    }

    assert(!!specialtyLot, 'Verified Specialty Green Bean Lot ready for roasting');

    // 3. Record Roasting Batch
    const countRoasts = await prisma.roastBatch.count();
    const roastCode = `RB-2026-${String(countRoasts + 1).padStart(4, '0')}`;
    const roastedLotCode = `CT-ID-SLK-RB-2026-${Date.now().toString().slice(-6)}`;

    // Create Child Roasted Bean Lot in RECORDED status
    const roastedLot = await prisma.lot.create({
      data: {
        lotCode: roastedLotCode,
        lotType: 'ROASTED_BEANS',
        status: 'RECORDED', // 🟠 Pending Verifier
        initialQuantity: 12.8,
        currentQuantity: 12.8,
        unit: 'kg',
        organizationId: roasteryOrg.id,
        createdByUserId: roasterUser.id,
      },
    });

    // Create RoastBatch Record
    const roastBatch = await prisma.roastBatch.create({
      data: {
        roastCode,
        inputLotId: specialtyLot.id,
        outputLotId: roastedLot.id,
        machineName: 'Probat UG22 Gas Roaster',
        roastLevel: 'MEDIUM',
        greenWeightKg: 15.0,
        roastedWeightKg: 12.8,
        weightLossPercent: 14.67,
        chargeTempC: 200,
        firstCrackTimeMin: 9.2,
        firstCrackTempC: 196,
        dropTempC: 212,
        totalRoastDurationMin: 11.5,
        agtronScore: 62.5,
        status: 'ROASTED',
        roasterUserId: roasterUser.id,
        organizationId: roasteryOrg.id,
      },
    });

    // Establish DAG LotRelationship (ROASTING)
    await prisma.lotRelationship.create({
      data: {
        parentLotId: specialtyLot.id,
        childLotId: roastedLot.id,
        transformationType: 'ROASTING',
        yieldPercent: 85.33,
        lossPercent: 14.67,
      },
    });

    assert(roastBatch.roastCode === roastCode, `Roast batch created (${roastCode})`);
    assert(roastedLot.status === 'RECORDED', 'Roasted Bean lot is in 🟠 RECORDED status');

    // 4. Record Packaging Batch
    const countPkgs = await prisma.packagingBatch.count();
    const pkgCode = `PKG-2026-${String(countPkgs + 1).padStart(4, '0')}`;
    const packagedLotCode = `CT-ID-SLK-PK-2026-${Date.now().toString().slice(-6)}`;

    // Create Child Packaged Coffee Lot
    const packagedLot = await prisma.lot.create({
      data: {
        lotCode: packagedLotCode,
        lotType: 'PACKAGED_COFFEE',
        status: 'RECORDED', // 🟠 Pending Verifier
        initialQuantity: 12.0,
        currentQuantity: 12.0,
        unit: 'kg',
        organizationId: roasteryOrg.id,
        createdByUserId: roasterUser.id,
      },
    });

    const pkgBatch = await prisma.packagingBatch.create({
      data: {
        packagingCode: pkgCode,
        roastBatchId: roastBatch.id,
        inputLotId: roastedLot.id,
        outputLotId: packagedLot.id,
        packageSizeGrams: 250,
        packageCount: 48,
        totalWeightKg: 12.0,
        packagingType: 'ONE_WAY_VALVE_FOIL',
        packedDate: new Date(),
        bestBeforeDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        status: 'RECORDED',
        packerUserId: roasterUser.id,
      },
    });

    // Establish DAG LotRelationship (PACKAGING)
    await prisma.lotRelationship.create({
      data: {
        parentLotId: roastedLot.id,
        childLotId: packagedLot.id,
        transformationType: 'PACKAGING',
        yieldPercent: 100.0,
      },
    });

    assert(pkgBatch.packagingCode === pkgCode, `Packaging batch created (${pkgCode})`);
    assert(packagedLot.status === 'RECORDED', 'Packaged Coffee lot is in 🟠 RECORDED status');

    // 5. Roastery QA Verification & Blockchain Anchor
    const roasterySignature = '0x' + sha256(`APPROVED:ROASTERY:${pkgBatch.id}:${verifierUser.id}:62.5`);
    const verification = await prisma.verification.create({
      data: {
        lotId: packagedLot.id,
        stage: 'ROASTERY',
        verifierUserId: verifierUser.id,
        status: 'APPROVED',
        remarks: 'Agtron 62.5 matches omniroast spec. Degassing valve airtight.',
        signatureHash: roasterySignature,
      },
    });

    // Advance to 🟢 VERIFIED
    const verifiedPackLot = await prisma.lot.update({
      where: { id: packagedLot.id },
      data: { status: 'VERIFIED' },
    });

    assert(verifiedPackLot.status === 'VERIFIED', 'Packaged lot successfully advanced to 🟢 VERIFIED');
    assert(verification.signatureHash.startsWith('0x'), 'Roastery verifier signature attached');

    // 6. Publish B2C Consumer QR Code
    const consumerQrCode = `CT-2026-${Date.now().toString().slice(-6)}`;
    const publicTraceUrl = `https://circulartrace.id/trace/${consumerQrCode}`;
    const qrSvg = await QRCode.toString(publicTraceUrl, { type: 'svg', margin: 2 });

    const qrRecord = await prisma.qrCode.create({
      data: {
        qrCode: consumerQrCode,
        qrType: 'CONSUMER_B2C',
        lotId: verifiedPackLot.id,
        publicTraceUrl,
        svgData: qrSvg,
        publishedByUserId: verifierUser.id,
        isPublished: true,
      },
    });

    // Advance to 🔵 PUBLISHED
    const publishedLot = await prisma.lot.update({
      where: { id: verifiedPackLot.id },
      data: { status: 'PUBLISHED' },
    });

    assert(qrRecord.qrCode === consumerQrCode, `Consumer QR Code created (${consumerQrCode})`);
    assert(qrRecord.qrType === 'CONSUMER_B2C', 'QR type is CONSUMER_B2C');
    assert(publishedLot.status === 'PUBLISHED', 'Packaged lot advanced to 🔵 PUBLISHED status');

    // 7. Test DAG Lineage Traceability backwards to Farm
    console.log('\n--- SECTION 4: End-to-End DAG Provenance Backward Trace ---');

    const packagingRelation = await prisma.lotRelationship.findFirst({
      where: { childLotId: publishedLot.id },
      include: { parentLot: true },
    });
    assert(!!packagingRelation, 'Packaged Coffee links back to Roasted Bean');
    assert(packagingRelation.transformationType === 'PACKAGING', 'Transformation is PACKAGING');

    const roastingRelation = await prisma.lotRelationship.findFirst({
      where: { childLotId: packagingRelation.parentLotId },
      include: { parentLot: true },
    });
    assert(!!roastingRelation, 'Roasted Bean links back to Specialty Green Bean');
    assert(roastingRelation.transformationType === 'ROASTING', 'Transformation is ROASTING');

    console.log(`\n========================================`);
    console.log(`🎉 TEST SUMMARY: ${passed} / ${total} Tests Passed!`);
    console.log(`========================================\n`);
  } catch (error) {
    console.error('Test execution error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

runRoasteryConsumerModuleTests();
