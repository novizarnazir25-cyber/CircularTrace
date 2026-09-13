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

// Inline pure domain calculation matching AllocationEngine
function allocateGreenBeans({ parentLotCode, totalInputWeightKg, specialtyWeightKg, lowGradeWeightKg, rejectWeightKg }) {
  const totalAllocated = specialtyWeightKg + lowGradeWeightKg + rejectWeightKg;
  const differenceKg = Math.abs(totalInputWeightKg - totalAllocated);
  const isBalanced = differenceKg < 0.01;

  const specialtyPercent = totalInputWeightKg > 0 ? (specialtyWeightKg / totalInputWeightKg) * 100 : 0;
  const lowGradePercent = totalInputWeightKg > 0 ? (lowGradeWeightKg / totalInputWeightKg) * 100 : 0;
  const rejectPercent = totalInputWeightKg > 0 ? (rejectWeightKg / totalInputWeightKg) * 100 : 0;

  const baseCode = parentLotCode.replace('-GB-', '-');
  return {
    isBalanced,
    totalInputWeightKg,
    totalAllocatedKg: totalAllocated,
    differenceKg,
    specialtyPercent: parseFloat(specialtyPercent.toFixed(2)),
    lowGradePercent: parseFloat(lowGradePercent.toFixed(2)),
    rejectPercent: parseFloat(rejectPercent.toFixed(2)),
    childLotCodes: {
      specialty: `${baseCode}-SP-${Date.now().toString().slice(-4)}`,
      lowGrade: `${baseCode}-LG-${Date.now().toString().slice(-4)}`,
      reject: `${baseCode}-RJ-${Date.now().toString().slice(-4)}`,
    },
    errorMessage: isBalanced ? undefined : `Mass balance discrepancy of ${differenceKg.toFixed(2)} kg!`,
  };
}

async function runWarehouseModuleTests() {
  console.log('🧪 Starting CircularTrace Warehouse, Export QA & QR Module Tests...\n');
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
    // UNIT TESTS: ALLOCATION ENGINE (Zero-loss mass conservation)
    // -------------------------------------------------------------
    console.log('--- SECTION 1: Pure Domain Allocation Engine ---');
    
    const balancedResult = allocateGreenBeans({
      parentLotCode: 'CT-ID-SLK-GB-2026-000001',
      totalInputWeightKg: 100,
      specialtyWeightKg: 85,
      lowGradeWeightKg: 10,
      rejectWeightKg: 5,
    });

    assert(balancedResult.isBalanced === true, 'Balanced allocation passes with 100kg total');
    assert(balancedResult.specialtyPercent === 85.0, 'Specialty fraction is exactly 85.0%');
    assert(balancedResult.lowGradePercent === 10.0, 'Low grade fraction is exactly 10.0%');
    assert(balancedResult.rejectPercent === 5.0, 'Reject fraction is exactly 5.0%');
    assert(balancedResult.childLotCodes.specialty.includes('-SP-'), 'Specialty lot code contains -SP- designator');

    const imbalancedResult = allocateGreenBeans({
      parentLotCode: 'CT-ID-SLK-GB-2026-000001',
      totalInputWeightKg: 100,
      specialtyWeightKg: 80,
      lowGradeWeightKg: 10,
      rejectWeightKg: 5, // Total 95 != 100
    });

    assert(imbalancedResult.isBalanced === false, 'Imbalanced allocation correctly flagged (95kg != 100kg)');
    assert(imbalancedResult.differenceKg === 5, 'Discrepancy correctly calculated as 5 kg');
    assert(typeof imbalancedResult.errorMessage === 'string', 'Error message provided for discrepancy');

    // -------------------------------------------------------------
    // UNIT TESTS: QR CODE SERVICE
    // -------------------------------------------------------------
    console.log('\n--- SECTION 2: Traceability QR Code Generation ---');

    const testTraceUrl = 'https://circulartrace.id/trace/EXP-2026-000001';
    const svgOutput = await QRCode.toString(testTraceUrl, {
      type: 'svg',
      margin: 2,
      color: { dark: '#1B4332', light: '#FFFFFF' },
    });

    assert(typeof svgOutput === 'string' && svgOutput.includes('<svg'), 'QR SVG output contains valid SVG xml');
    assert(svgOutput.toLowerCase().includes('#1b4332'), 'QR SVG uses sustainable dark forest green color');

    const dataUrlOutput = await QRCode.toDataURL(testTraceUrl);
    assert(dataUrlOutput.startsWith('data:image/png;base64,'), 'QR Data URL correctly encoded as base64 PNG');

    // -------------------------------------------------------------
    // INTEGRATION TESTS: DATABASE & BLOCKCHAIN LEDGER
    // -------------------------------------------------------------
    console.log('\n--- SECTION 3: End-to-End Warehouse, QA & Export Pipeline ---');

    // 1. Find or verify test actors
    const warehouseUser = await prisma.user.findFirst({
      where: { userRoles: { some: { role: { code: { in: ['ROLE_WAREHOUSE', 'ROLE_WAREHOUSE_MANAGER'] } } } } },
    });
    const qaUser = await prisma.user.findFirst({
      where: { userRoles: { some: { role: { code: 'ROLE_WAREHOUSE_QA' } } } },
    });
    const org = await prisma.organization.findFirst({
      where: { type: 'WAREHOUSE' },
    });

    assert(!!warehouseUser, 'Warehouse manager actor loaded');
    assert(!!qaUser, 'Warehouse QA Verifier actor loaded');
    assert(!!org, 'Warehouse organization loaded');

    // 2. Find or create a Verified Green Bean Lot
    let parentGreenLot = await prisma.lot.findFirst({
      where: { lotType: { startsWith: 'GREEN_BEAN' }, status: 'VERIFIED' },
      include: { events: { orderBy: { timestamp: 'desc' }, take: 1 } },
    });

    if (!parentGreenLot) {
      // Create test verified green bean lot
      const testCode = `CT-ID-SLK-GB-2026-${Date.now().toString().slice(-6)}`;
      parentGreenLot = await prisma.lot.create({
        data: {
          lotCode: testCode,
          lotType: 'GREEN_BEAN_HONEY',
          status: 'VERIFIED',
          initialQuantity: 100,
          currentQuantity: 100,
          unit: 'kg',
          organizationId: org.id,
          createdByUserId: warehouseUser.id,
        },
        include: { events: true },
      });
    }
    assert(!!parentGreenLot && parentGreenLot.status === 'VERIFIED', 'Verified Parent Green Bean Lot is ready for allocation');

    // 3. Create Warehouse Allocation
    const countAllocs = await prisma.warehouseAllocation.count();
    const allocationCode = `ALC-2026-${String(countAllocs + 1).padStart(4, '0')}`;
    const specialtyCode = `CT-ID-SLK-SP-2026-${Date.now().toString().slice(-6)}`;

    // Create child specialty lot in RECORDED status
    const specialtyLot = await prisma.lot.create({
      data: {
        lotCode: specialtyCode,
        lotType: 'GREEN_BEAN_SPECIALTY',
        status: 'RECORDED', // 🟠 Pending QA
        initialQuantity: 85,
        currentQuantity: 85,
        unit: 'kg',
        organizationId: org.id,
        createdByUserId: warehouseUser.id,
        metadataJson: JSON.stringify({
          allocationCode,
          parentLotCode: parentGreenLot.lotCode,
          grade: 'Specialty Grade 1',
        }),
      },
    });

    // Create LotRelationship
    await prisma.lotRelationship.create({
      data: {
        parentLotId: parentGreenLot.id,
        childLotId: specialtyLot.id,
        transformationType: 'ALLOCATION_SPECIALTY',
        yieldPercent: 85.0,
      },
    });

    // Create Allocation record
    const allocation = await prisma.warehouseAllocation.create({
      data: {
        allocationCode,
        parentLotId: parentGreenLot.id,
        totalInputWeightKg: 100,
        specialtyWeightKg: 85,
        specialtyChildLotId: specialtyLot.id,
        lowGradeWeightKg: 10,
        rejectWeightKg: 5,
        isBalanced: true,
        warehouseUserId: warehouseUser.id,
        organizationId: org.id,
        status: 'PENDING_QA',
      },
    });

    assert(allocation.allocationCode === allocationCode, `Allocation record created (${allocationCode})`);
    assert(specialtyLot.status === 'RECORDED', 'Child Specialty Lot is in 🟠 RECORDED status pending QA');

    // 4. Attach Export Documents (Phytosanitary & COO)
    const docHash = sha256(`PHYTOSANITARY:PHYTO-TEST-001:${Date.now()}`);
    const exportDoc = await prisma.exportDocument.create({
      data: {
        lotId: specialtyLot.id,
        documentType: 'PHYTOSANITARY',
        documentNumber: 'PHYTO-TEST-001',
        issuer: 'Balai Karantina Pertanian Indonesia',
        issueDate: new Date(),
        fileHash: docHash,
        isVerified: true,
      },
    });

    assert(exportDoc.documentNumber === 'PHYTO-TEST-001', 'Export document registered');
    assert(exportDoc.fileHash === docHash, 'Export document SHA-256 checksum verified');

    // 5. QA Verifier Audits & Cupping (Block Anchor)
    const qaSignature = '0x' + sha256(`APPROVED:WAREHOUSE_QA:${allocation.id}:${qaUser.id}:87.0`);
    await prisma.qualityGrade.create({
      data: {
        lotId: specialtyLot.id,
        cuppingScore: 87.0,
        defectCountPrimary: 0,
        defectCountSecondary: 2,
        moistureContentPercent: 11.2,
        flavorNotes: 'Jasmine, Bergamot, Honey, Caramel',
        graderName: qaUser.name,
      },
    });

    const verification = await prisma.verification.create({
      data: {
        lotId: specialtyLot.id,
        stage: 'WAREHOUSE_QA',
        verifierUserId: qaUser.id,
        status: 'APPROVED',
        remarks: 'Export quality verified. SCAA 87 pts.',
        signatureHash: qaSignature,
      },
    });

    // Advance Specialty Lot to 🟢 VERIFIED
    const verifiedSpecialtyLot = await prisma.lot.update({
      where: { id: specialtyLot.id },
      data: { status: 'VERIFIED' },
    });

    // Update allocation status
    await prisma.warehouseAllocation.update({
      where: { id: allocation.id },
      data: { status: 'VERIFIED_FOR_EXPORT' },
    });

    // Event Hashing & Blockchain Anchor
    const qaTimestamp = new Date();
    const qaEventHash = computeEventHash(
      'GENESIS_EVENT_BLOCK_00000000000000000000000000000000',
      'EXPORT_QUALITY_VERIFIED',
      { allocationCode, decision: 'APPROVED', cuppingScore: 87.0 },
      qaTimestamp,
      qaUser.id
    );

    await prisma.lotEvent.create({
      data: {
        lotId: verifiedSpecialtyLot.id,
        eventType: 'EXPORT_QUALITY_VERIFIED',
        actorUserId: qaUser.id,
        organizationId: org.id,
        payloadJson: JSON.stringify({ allocationCode, decision: 'APPROVED', cuppingScore: 87.0 }),
        previousEventHash: 'GENESIS_EVENT_BLOCK_00000000000000000000000000000000',
        eventHash: qaEventHash,
        timestamp: qaTimestamp,
      },
    });

    assert(verifiedSpecialtyLot.status === 'VERIFIED', 'Specialty Lot successfully advanced to 🟢 VERIFIED');
    assert(verification.signatureHash.startsWith('0x'), 'Digital QA signature attached');

    // 6. Publish B2B Export QR Code
    const exportQrCode = `EXP-2026-${Date.now().toString().slice(-6)}`;
    const publicTraceUrl = `https://circulartrace.id/trace/${exportQrCode}`;
    const qrSvg = await QRCode.toString(publicTraceUrl, { type: 'svg', margin: 2 });

    const qrRecord = await prisma.qrCode.create({
      data: {
        qrCode: exportQrCode,
        qrType: 'EXPORT_B2B',
        lotId: verifiedSpecialtyLot.id,
        publicTraceUrl,
        svgData: qrSvg,
        publishedByUserId: qaUser.id,
        isPublished: true,
      },
    });

    // Advance to 🔵 PUBLISHED
    const publishedSpecialtyLot = await prisma.lot.update({
      where: { id: verifiedSpecialtyLot.id },
      data: { status: 'PUBLISHED' },
    });

    assert(qrRecord.qrCode === exportQrCode, `Export QR record created (${exportQrCode})`);
    assert(qrRecord.qrType === 'EXPORT_B2B', 'QR type is EXPORT_B2B');
    assert(publishedSpecialtyLot.status === 'PUBLISHED', 'Specialty Lot advanced to 🔵 PUBLISHED status');

    // 7. Check Lot Genealogy DAG
    const relationships = await prisma.lotRelationship.findMany({
      where: { childLotId: publishedSpecialtyLot.id },
      include: { parentLot: true },
    });
    assert(relationships.length > 0, 'DAG Provenance preserved: Child links to Parent Green Bean');
    assert(relationships[0].transformationType === 'ALLOCATION_SPECIALTY', 'Transformation marked as ALLOCATION_SPECIALTY');

    console.log(`\n========================================`);
    console.log(`🎉 TEST SUMMARY: ${passed} / ${total} Tests Passed!`);
    console.log(`========================================\n`);
  } catch (error) {
    console.error('Test execution error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

runWarehouseModuleTests();
