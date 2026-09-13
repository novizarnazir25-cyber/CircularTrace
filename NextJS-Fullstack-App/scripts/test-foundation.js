const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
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

async function runFoundationTests() {
  console.log('🧪 Starting CircularTrace Foundation Automated Tests...\n');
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

  // TEST 1: Database & Seeded Roles
  const roles = await prisma.role.findMany();
  assert(roles.length === 9, `All 9 System Roles exist (found: ${roles.length})`);

  // TEST 2: Multi-Tenant Organizations
  const orgs = await prisma.organization.findMany();
  assert(orgs.length >= 5, `Sample Organizations exist (found: ${orgs.length})`);

  // TEST 3: User Authentication & Bcrypt Verification
  const adminUser = await prisma.user.findUnique({
    where: { email: 'admin@circulartrace.id' },
    include: { userRoles: { include: { role: true } } },
  });
  assert(adminUser !== null, 'Admin user exists in database');
  const isPasswordValid = await bcrypt.compare('CircularTrace2026!', adminUser.passwordHash);
  assert(isPasswordValid === true, 'Admin password hashes and verifies correctly with bcrypt');
  const hasAdminRole = adminUser.userRoles.some(ur => ur.role.code === 'ROLE_ADMIN');
  assert(hasAdminRole === true, 'Admin user has ROLE_ADMIN mapped correctly via RBAC');

  // TEST 4: Farmer User Organization Tenancy Guard
  const farmerUser = await prisma.user.findUnique({
    where: { email: 'petani.solok@circulartrace.id' },
    include: { organization: true, userRoles: { include: { role: true } } },
  });
  assert(farmerUser.organization.businessId === 'ORG-SLK-001', 'Farmer belongs to Koperasi Solok Radjo Mandiri');
  assert(farmerUser.userRoles.some(ur => ur.role.code === 'ROLE_FARMER'), 'Farmer has ROLE_FARMER');

  // TEST 5: Lot Traceability & Genealogy Engine
  const lot = await prisma.lot.findUnique({
    where: { lotCode: 'CT-ID-SLK-CH-2026-000001' },
    include: { verifications: true, events: true, blockchainTx: true },
  });
  assert(lot !== null, 'Seed Lot CT-ID-SLK-CH-2026-000001 exists');
  assert(lot.status === 'VERIFIED', 'Lot status is VERIFIED');
  assert(lot.brixValue === 21.8, 'Brix value 21.8 °Bx recorded accurately');

  // TEST 6: Cryptographic Event Hashing & Tamper-Proof Detection
  const event = lot.events[0];
  assert(event !== null, 'Traceability event exists for lot');
  const parsedPayload = JSON.parse(event.payloadJson);
  const expectedCanonical = canonicalStringify(parsedPayload);
  const recomputedHash = sha256(
    `${event.previousEventHash}:${event.eventType}:${expectedCanonical}:${event.timestamp.toISOString()}:${event.actorUserId}`
  );
  assert(recomputedHash === event.eventHash, 'Event cryptographic SHA-256 hash matches exactly (integrity valid)');

  // TEST 7: Tamper Detection Simulation
  const tamperedPayload = { ...parsedPayload, weightKg: 9999.0 }; // Fraudulent alteration
  const tamperedCanonical = canonicalStringify(tamperedPayload);
  const tamperedHash = sha256(
    `${event.previousEventHash}:${event.eventType}:${tamperedCanonical}:${event.timestamp.toISOString()}:${event.actorUserId}`
  );
  assert(tamperedHash !== event.eventHash, 'Tamper Detection: Any unauthorized alteration changes event hash');

  // TEST 8: Blockchain Ledger Block Continuity
  const block = lot.blockchainTx[0];
  assert(block !== null, 'Blockchain Block #1 is anchored');
  assert(block.blockNumber === 1, 'Block number is 1');
  assert(block.eventHash === event.eventHash, 'Blockchain block correctly anchors the event hash');

  // Recompute TxHash
  const rawHeader = `1:0x0000000000000000000000000000000000000000000000000000000000000000:${block.eventHash}:${block.payloadHash}:${block.timestamp.toISOString()}`;
  const recomputedTxHash = '0x' + sha256(rawHeader);
  assert(recomputedTxHash === block.txHash, 'Blockchain transaction block header is cryptographically verifiable');

  // TEST 9: Audit Trail Integrity
  const audit = await prisma.auditLog.findFirst({
    where: { entityId: lot.id },
  });
  assert(audit !== null, 'Audit log recorded for lot verification');
  assert(audit.action === 'VERIFY', 'Audit action is VERIFY');
  assert(audit.eventHash === event.eventHash, 'Audit log holds reference to cryptographic event hash');

  console.log(`\n📊 Summary: ${passed}/${total} tests passed successfully.`);
  if (passed === total) {
    console.log('🎉 ALL FOUNDATION TESTS PASSED WITH 100% SUCCESS!\n');
  } else {
    process.exit(1);
  }
}

runFoundationTests()
  .catch((e) => {
    console.error('Test execution failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });