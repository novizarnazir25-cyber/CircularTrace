const { PrismaClient } = require('@prisma/client');
const crypto = require('crypto');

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

// Inline pure domain calculation for script testing
function calculateMassBalance(inputCherryKg, greenBeanYieldKg, wasteItems) {
  let wasteTotalKg = 0;
  let valorizedTotalKg = 0;
  for (const item of wasteItems) {
    wasteTotalKg += item.quantity || 0;
    valorizedTotalKg += item.valorizedQuantity || 0;
  }
  const yieldPercent = inputCherryKg > 0 ? (greenBeanYieldKg / inputCherryKg) * 100 : 0;
  const valorizationPercent = wasteTotalKg > 0 ? (valorizedTotalKg / wasteTotalKg) * 100 : 0;
  const totalPhysicalOutput = greenBeanYieldKg + wasteTotalKg;
  const processLossKg = Math.max(0, inputCherryKg - totalPhysicalOutput);
  const lossPercent = inputCherryKg > 0 ? (processLossKg / inputCherryKg) * 100 : 0;

  const isBalanced = totalPhysicalOutput <= inputCherryKg * 1.02;
  return {
    inputCherryKg,
    greenBeanYieldKg,
    wasteTotalKg,
    valorizedTotalKg,
    processLossKg,
    yieldPercent: parseFloat(yieldPercent.toFixed(2)),
    valorizationPercent: parseFloat(valorizationPercent.toFixed(2)),
    lossPercent: parseFloat(lossPercent.toFixed(2)),
    isBalanced,
  };
}

async function runProcessorModuleTests() {
  console.log('🧪 Starting CircularTrace Processor & Circular Economy Module Tests...\n');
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

  // 1. UNIT TEST: Mass Balance & Yield Calculation
  const testWastes = [
    { wasteType: 'COFFEE_PULP', quantity: 420, valorizedQuantity: 380, destination: 'VALORIZED', valorizationMethod: 'CASCARA' },
    { wasteType: 'PARCHMENT', quantity: 90, valorizedQuantity: 90, destination: 'VALORIZED', valorizationMethod: 'BIOCHAR' },
  ];
  const balance = calculateMassBalance(1000, 185, testWastes);

  assert(balance.yieldPercent === 18.5, `Green bean yield is 18.5% (got: ${balance.yieldPercent}%)`);
  assert(balance.wasteTotalKg === 510, `Total waste generated is 510 kg (got: ${balance.wasteTotalKg} kg)`);
  assert(balance.valorizedTotalKg === 470, `Total valorized waste is 470 kg (got: ${balance.valorizedTotalKg} kg)`);
  assert(balance.valorizationPercent === 92.16, `Valorization rate is 92.16% (got: ${balance.valorizationPercent}%)`);
  assert(balance.processLossKg === 305, `Process moisture loss is 305 kg (got: ${balance.processLossKg} kg)`);
  assert(balance.isBalanced === true, 'Mass balance satisfies conservation of mass (Outputs <= Input)');

  // 2. UNIT TEST: Anomaly Detection (Fraudulent Mass)
  const fraudulentBalance = calculateMassBalance(1000, 950, testWastes); // Impossible 950kg green bean
  assert(fraudulentBalance.isBalanced === false, 'Mass Balance Engine flags conservation of mass violation (>100% output)');

  // 3. DATABASE INTEGRATION: Fetch Input Verified Cherry Lot
  const cherryLot = await prisma.lot.findFirst({
    where: { lotType: 'CHERRY', status: 'VERIFIED' },
  });
  assert(cherryLot !== null, `Found input verified Cherry Lot: ${cherryLot.lotCode}`);

  const processorUser = await prisma.user.findUnique({
    where: { email: 'pengolah.solok@circulartrace.id' },
    include: { organization: true },
  });
  assert(processorUser !== null, 'Processor user account exists');

  // 4. Create Processing Batch
  const batchCode = `PB-TEST-${Date.now()}`;
  const greenBeanWeight = 185.0;
  const countLots = await prisma.lot.count();
  const childLotCode = `CT-ID-SLK-GB-2026-${String(countLots + 1).padStart(6, '0')}`;

  // Child Green Bean Lot
  const childLot = await prisma.lot.create({
    data: {
      lotCode: childLotCode,
      lotType: 'GREEN_BEAN',
      status: 'RECORDED', // Initial status 🟠 RECORDED
      initialQuantity: greenBeanWeight,
      currentQuantity: greenBeanWeight,
      unit: 'kg',
      organizationId: processorUser.organizationId,
      createdByUserId: processorUser.id,
      metadataJson: JSON.stringify({
        processingMethod: 'Anaerobic Natural',
        parentCherryLot: cherryLot.lotCode,
        yieldPercent: balance.yieldPercent,
        valorizationPercent: balance.valorizationPercent,
      }),
    },
  });
  assert(childLot !== null, `Child Green Bean Lot created: ${childLot.lotCode}`);
  assert(childLot.status === 'RECORDED', 'Initial Green Bean Lot status is RECORDED (🟠)');

  const batch = await prisma.processingBatch.create({
    data: {
      batchCode,
      inputLotId: cherryLot.id,
      outputLotId: childLot.id,
      method: 'Anaerobic Natural',
      inputWeightKg: 1000,
      waterUsedLiters: 150,
      energyUsedKwh: 12,
      fermentationHours: 48,
      fermentationTempC: 19,
      dryingMethod: 'Raised African Beds',
      dryingDays: 16,
      finalMoisturePercent: 11.2,
      greenBeanWeightKg: greenBeanWeight,
      status: 'COMPLETED',
      processorUserId: processorUser.id,
      organizationId: processorUser.organizationId,
      notes: 'Test batch with extended anaerobic fermentation.',
    },
  });
  assert(batch !== null, `Processing batch created: ${batch.batchCode}`);

  // 5. Waste Records & Material Balance Records
  await prisma.wasteRecord.create({
    data: {
      batchId: batch.id,
      wasteType: 'COFFEE_PULP',
      quantity: 420,
      destination: 'VALORIZED',
      valorizedQuantity: 380,
      valorizationMethod: 'CASCARA',
      valorizationRate: 90.48,
    },
  });
  await prisma.wasteRecord.create({
    data: {
      batchId: batch.id,
      wasteType: 'PARCHMENT',
      quantity: 90,
      destination: 'VALORIZED',
      valorizedQuantity: 90,
      valorizationMethod: 'BIOCHAR',
      valorizationRate: 100.0,
    },
  });

  const matBalance = await prisma.materialBalance.create({
    data: {
      batchId: batch.id,
      inputCherryKg: balance.inputCherryKg,
      greenBeanYieldKg: balance.greenBeanYieldKg,
      byProductsTotalKg: balance.valorizedTotalKg,
      wasteTotalKg: balance.wasteTotalKg,
      processLossKg: balance.processLossKg,
      yieldPercent: balance.yieldPercent,
      valorizationPercent: balance.valorizationPercent,
      lossPercent: balance.lossPercent,
      isBalanced: balance.isBalanced,
    },
  });
  assert(matBalance !== null, 'Material balance persisted with yield and circularity rates');

  // 6. Lot Genealogy DAG Linking (Parent Cherry Lot -> Child Green Bean Lot)
  const relationship = await prisma.lotRelationship.create({
    data: {
      parentLotId: cherryLot.id,
      childLotId: childLot.id,
      transformationType: 'PROCESSING',
      yieldPercent: balance.yieldPercent,
      lossPercent: balance.lossPercent,
      notes: 'Anaerobic Natural processing transformation',
    },
  });
  assert(relationship !== null, `Lot Genealogy DAG established: ${cherryLot.lotCode} -> ${childLot.lotCode}`);

  // 7. Cryptographic Event Hashing
  const eventPayload = {
    batchCode: batch.batchCode,
    parentLotCode: cherryLot.lotCode,
    childLotCode: childLot.lotCode,
    yieldPercent: balance.yieldPercent,
  };
  const prevHash = 'GENESIS_EVENT_BLOCK_00000000000000000000000000000000';
  const now = new Date();
  const eventHash = sha256(`${prevHash}:PROCESSING_COMPLETED:${canonicalStringify(eventPayload)}:${now.toISOString()}:${processorUser.id}`);

  await prisma.lotEvent.create({
    data: {
      lotId: childLot.id,
      eventType: 'PROCESSING_COMPLETED',
      actorUserId: processorUser.id,
      organizationId: processorUser.organizationId,
      payloadJson: JSON.stringify(eventPayload),
      previousEventHash: prevHash,
      eventHash,
      timestamp: now,
    },
  });

  // 8. Processor Verifier Audit & Approval
  const pVerifier = await prisma.user.findUnique({
    where: { email: 'verifikator.pengolah@circulartrace.id' },
    include: { userRoles: { include: { role: true } } },
  });
  assert(pVerifier.userRoles.some(ur => ur.role.code === 'ROLE_PROCESSOR_VERIFIER'), 'Verifier has ROLE_PROCESSOR_VERIFIER');

  const signaturePayload = `APPROVED:PROCESSOR:${batch.id}:${childLot.id}:${pVerifier.id}:11.2:${Date.now()}`;
  const signatureHash = '0x' + sha256(signaturePayload);

  await prisma.verification.create({
    data: {
      lotId: childLot.id,
      stage: 'PROCESSING',
      verifierUserId: pVerifier.id,
      status: 'APPROVED',
      remarks: 'Mass balance reconciled, moisture 11.2% within standard. Waste valorization approved.',
      signatureHash,
    },
  });

  const verifiedChildLot = await prisma.lot.update({
    where: { id: childLot.id },
    data: { status: 'VERIFIED' },
  });
  assert(verifiedChildLot.status === 'VERIFIED', 'Child Green Bean Lot status updated to VERIFIED (🟢)');

  // 9. Anchor to Blockchain Ledger
  const lastBlock = await prisma.blockchainTransaction.findFirst({
    orderBy: { blockNumber: 'desc' },
  });
  const blockNumber = (lastBlock ? lastBlock.blockNumber : 0) + 1;
  const previousBlockHash = lastBlock ? lastBlock.txHash : '0x0000000000000000000000000000000000000000000000000000000000000000';

  const verifyPayload = {
    batchCode: batch.batchCode,
    greenBeanLotCode: childLot.lotCode,
    yieldPercent: balance.yieldPercent,
    valorizationPercent: balance.valorizationPercent,
    signatureHash,
  };
  const payloadHash = sha256(canonicalStringify(verifyPayload));
  const verifyEventHash = sha256(`${eventHash}:PROCESS_VERIFIED:${canonicalStringify(verifyPayload)}:${now.toISOString()}:${pVerifier.id}`);

  const blockHeader = `${blockNumber}:${previousBlockHash}:${verifyEventHash}:${payloadHash}:${now.toISOString()}`;
  const txHash = '0x' + sha256(blockHeader);

  const block = await prisma.blockchainTransaction.create({
    data: {
      blockNumber,
      txHash,
      previousBlockHash,
      eventHash: verifyEventHash,
      lotId: childLot.id,
      payloadHash,
      status: 'CONFIRMED',
      timestamp: now,
    },
  });
  assert(block !== null, `Block #${block.blockNumber} anchored to Blockchain Ledger`);
  assert(block.previousBlockHash === previousBlockHash, 'Blockchain block link valid');

  // 10. Verify Blockchain Ledger Continuity
  const allBlocks = await prisma.blockchainTransaction.findMany({
    orderBy: { blockNumber: 'asc' },
  });
  let chainValid = true;
  for (let i = 1; i < allBlocks.length; i++) {
    if (allBlocks[i].previousBlockHash !== allBlocks[i - 1].txHash) {
      chainValid = false;
    }
  }
  assert(chainValid === true, `All ${allBlocks.length} blocks in ledger form a continuous cryptographic hash chain`);

  console.log(`\n📊 Summary: ${passed}/${total} Processor Module tests passed.`);
  if (passed === total) {
    console.log('🎉 ALL PROCESSOR & CIRCULAR ECONOMY MODULE TESTS PASSED 100%!\n');
  } else {
    process.exit(1);
  }
}

runProcessorModuleTests()
  .catch((e) => {
    console.error('Test execution failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
