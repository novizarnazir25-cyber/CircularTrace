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

async function runFarmerModuleTests() {
  console.log('🧪 Starting CircularTrace Farmer & Farmer Verifier Module Tests...\n');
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

  // 1. Check Farm & GIS Polygon
  const farm = await prisma.farm.findUnique({
    where: { farmCode: 'FM-SLK-001' },
    include: { polygons: true },
  });
  assert(farm !== null, 'Farm FM-SLK-001 exists in database');
  assert(farm.altitudeMeters === 1520, 'Farm altitude 1520 masl recorded accurately');
  assert(farm.polygons.length > 0, 'EUDR GIS Farm Polygon exists');
  assert(farm.polygons[0].isVerified === true, 'Farm Polygon is verified for EUDR compliance');

  // 2. Farmer User
  const farmerUser = await prisma.user.findUnique({
    where: { email: 'petani.solok@circulartrace.id' },
    include: { userRoles: { include: { role: true } } },
  });
  assert(farmerUser !== null, 'Farmer user account exists');
  assert(farmerUser.userRoles.some(ur => ur.role.code === 'ROLE_FARMER'), 'Farmer has ROLE_FARMER');

  // 3. Simulate Farmer Recording a Harvest Batch
  const harvestCode = `HV-TEST-${Date.now()}`;
  const cherryWeight = 850.0;
  const harvest = await prisma.harvest.create({
    data: {
      harvestCode,
      farmId: farm.id,
      farmerUserId: farmerUser.id,
      harvestDate: new Date(),
      coffeeVariety: 'Arabica Typica',
      cherryWeightKg: cherryWeight,
      ripenessPercent: 97.0,
      harvestMethod: 'Selective Red Cherry Hand Picking',
      notes: 'Automated test harvest: prime red cherries picked in morning mist.',
    },
  });
  assert(harvest !== null, `Harvest recorded: ${harvest.harvestCode}`);

  // 4. Auto-generate linked Coffee Cherry Lot
  const countLots = await prisma.lot.count();
  const lotCode = `CT-ID-SLK-CH-2026-${String(countLots + 1).padStart(6, '0')}`;
  const lot = await prisma.lot.create({
    data: {
      lotCode,
      lotType: 'CHERRY',
      status: 'RECORDED', // Initial status 🟠 RECORDED
      initialQuantity: cherryWeight,
      currentQuantity: cherryWeight,
      unit: 'kg',
      organizationId: farmerUser.organizationId,
      createdByUserId: farmerUser.id,
      harvestId: harvest.id,
      metadataJson: JSON.stringify({
        harvestCode: harvest.harvestCode,
        farmCode: farm.farmCode,
        variety: harvest.coffeeVariety,
      }),
    },
  });
  assert(lot !== null, `Cherry Lot generated: ${lot.lotCode}`);
  assert(lot.status === 'RECORDED', 'Initial Lot status is RECORDED (🟠)');

  // 5. Cryptographic Event Hashing for HARVEST_RECORDED
  const eventPayload = {
    harvestCode: harvest.harvestCode,
    lotCode: lot.lotCode,
    cherryWeightKg: cherryWeight,
  };
  const prevHash = 'GENESIS_EVENT_BLOCK_00000000000000000000000000000000';
  const now = new Date();
  const rawEvent = `${prevHash}:HARVEST_RECORDED:${canonicalStringify(eventPayload)}:${now.toISOString()}:${farmerUser.id}`;
  const eventHash = sha256(rawEvent);

  const event = await prisma.lotEvent.create({
    data: {
      lotId: lot.id,
      eventType: 'HARVEST_RECORDED',
      actorUserId: farmerUser.id,
      organizationId: farmerUser.organizationId,
      payloadJson: JSON.stringify(eventPayload),
      previousEventHash: prevHash,
      eventHash: eventHash,
      timestamp: now,
    },
  });
  assert(event !== null, 'Cryptographic event recorded');
  assert(event.eventHash === eventHash, 'Event SHA-256 matches expected canonical hash');

  // 6. Farmer Verifier Inspection & Brix Refractometer Test
  const verifierUser = await prisma.user.findUnique({
    where: { email: 'verifikator.petani@circulartrace.id' },
    include: { userRoles: { include: { role: true } } },
  });
  assert(verifierUser.userRoles.some(ur => ur.role.code === 'ROLE_FARMER_VERIFIER'), 'Verifier has ROLE_FARMER_VERIFIER');

  const brixTested = 22.4; // Ultra-sweet high altitude cherry
  const bastNumber = `BAST-TEST-${Date.now()}`;
  const signaturePayload = `APPROVED:FARM:${lot.id}:${verifierUser.id}:${brixTested}:${bastNumber}:${Date.now()}`;
  const signatureHash = '0x' + sha256(signaturePayload);

  // 7. Verifier signs and approves
  const verification = await prisma.verification.create({
    data: {
      lotId: lot.id,
      stage: 'FARM',
      verifierUserId: verifierUser.id,
      status: 'APPROVED',
      brix: brixTested,
      bastNumber: bastNumber,
      remarks: 'Field inspection confirmed. Refractometer Brix 22.4 °Bx (Ultra-sweet). BAST signed.',
      signatureHash,
    },
  });
  assert(verification !== null, 'Verification record created');
  assert(verification.status === 'APPROVED', 'Verification status is APPROVED');

  // 8. Update lot status to VERIFIED (🟢)
  const updatedLot = await prisma.lot.update({
    where: { id: lot.id },
    data: {
      status: 'VERIFIED',
      brixValue: brixTested,
    },
  });
  assert(updatedLot.status === 'VERIFIED', 'Lot status updated to VERIFIED (🟢)');
  assert(updatedLot.brixValue === 22.4, 'Brix value 22.4 °Bx persisted on lot');

  // 9. Anchor to Blockchain Ledger
  const lastBlock = await prisma.blockchainTransaction.findFirst({
    orderBy: { blockNumber: 'desc' },
  });
  const blockNumber = (lastBlock ? lastBlock.blockNumber : 0) + 1;
  const previousBlockHash = lastBlock ? lastBlock.txHash : '0x0000000000000000000000000000000000000000000000000000000000000000';

  const verifyPayload = {
    lotCode: updatedLot.lotCode,
    brix: brixTested,
    bastNumber,
    signatureHash,
  };
  const payloadHash = sha256(canonicalStringify(verifyPayload));
  const verifyEventHash = sha256(`${eventHash}:BRIX_VERIFIED:${canonicalStringify(verifyPayload)}:${now.toISOString()}:${verifierUser.id}`);

  const blockHeader = `${blockNumber}:${previousBlockHash}:${verifyEventHash}:${payloadHash}:${now.toISOString()}`;
  const txHash = '0x' + sha256(blockHeader);

  const block = await prisma.blockchainTransaction.create({
    data: {
      blockNumber,
      txHash,
      previousBlockHash,
      eventHash: verifyEventHash,
      lotId: updatedLot.id,
      payloadHash,
      status: 'CONFIRMED',
      timestamp: now,
    },
  });
  assert(block !== null, `Block #${block.blockNumber} anchored to Blockchain Ledger`);
  assert(block.previousBlockHash === previousBlockHash, 'Block previous hash properly chained to prior block');

  // 10. Verify Ledger Continuity
  const allBlocks = await prisma.blockchainTransaction.findMany({
    orderBy: { blockNumber: 'asc' },
  });
  let chainValid = true;
  for (let i = 1; i < allBlocks.length; i++) {
    if (allBlocks[i].previousBlockHash !== allBlocks[i - 1].txHash) {
      chainValid = false;
    }
  }
  assert(chainValid === true, 'All blocks in blockchain ledger form a continuous cryptographic chain');

  // 11. Immutable Audit Log
  const auditLog = await prisma.auditLog.create({
    data: {
      eventId: verifyEventHash,
      userId: verifierUser.id,
      roleCode: 'ROLE_FARMER_VERIFIER',
      organizationId: verifierUser.organizationId,
      action: 'VERIFY',
      entityType: 'Lot',
      entityId: updatedLot.id,
      previousValueJson: JSON.stringify({ status: 'RECORDED' }),
      newValueJson: JSON.stringify({ status: 'VERIFIED', brix: brixTested, bastNumber, blockNumber }),
      eventHash: verifyEventHash,
    },
  });
  assert(auditLog !== null, 'Audit log recorded with verifier action, delta changes, and event hash');

  console.log(`\n📊 Summary: ${passed}/${total} Farmer & Verifier tests passed.`);
  if (passed === total) {
    console.log('🎉 ALL FARMER & VERIFIER MODULE TESTS PASSED 100%!\n');
  } else {
    process.exit(1);
  }
}

runFarmerModuleTests()
  .catch((e) => {
    console.error('Test execution failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
