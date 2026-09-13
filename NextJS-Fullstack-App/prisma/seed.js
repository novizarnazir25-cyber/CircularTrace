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

async function main() {
  console.log('🌱 Starting CircularTrace Foundation Database Seed...');

  // 1. Roles
  const rolesData = [
    { code: 'ROLE_ADMIN', name: 'Principal Admin', description: 'CircularTrace System Authority & Superadmin' },
    { code: 'ROLE_FARMER', name: 'Farmer / Petani', description: 'Coffee grower registering farms, polygons & harvests' },
    { code: 'ROLE_FARMER_VERIFIER', name: 'Farmer Verifier', description: 'Independent field inspector verifying farms, Brix & BAST' },
    { code: 'ROLE_PROCESSOR', name: 'Processor / Pengolah', description: 'Postharvest mill tracking processing, waste & mass balance' },
    { code: 'ROLE_PROCESSOR_VERIFIER', name: 'Processor Verifier', description: 'Audits processing parameters, mass balance & circular valorization' },
    { code: 'ROLE_WAREHOUSE', name: 'Warehouse / Exporter', description: 'Green bean grading, allocation & export documentation' },
    { code: 'ROLE_WAREHOUSE_QA', name: 'Warehouse QA Verifier', description: 'Cupping quality grading, moisture audit & export QR clearance' },
    { code: 'ROLE_ROASTERY', name: 'Roastery', description: 'Roasting profile management & consumer packaging' },
    { code: 'ROLE_ROASTERY_VERIFIER', name: 'Roastery Verifier', description: 'Roasting yield audit & consumer QR publication' },
  ];

  const roleMap = {};
  for (const r of rolesData) {
    const created = await prisma.role.upsert({
      where: { code: r.code },
      update: { name: r.name, description: r.description },
      create: r,
    });
    roleMap[r.code] = created.id;
  }
  console.log(`✅ ${rolesData.length} System Roles synchronized.`);

  // 2. Sample Organizations
  const orgs = [
    {
      businessId: 'ORG-AUTH-001',
      name: 'CircularTrace Platform Authority',
      type: 'AUTHORITY',
      address: 'Menara Inovasi Hijau Lt. 12, Jakarta',
      province: 'DKI Jakarta',
      country: 'Indonesia',
      pic: 'Dr. Irwan Setiawan',
      email: 'authority@circulartrace.id',
      phone: '+6281122334455',
      subscriptionStatus: 'ACTIVE',
      contractNumber: 'CT-CORE-2026-000',
    },
    {
      businessId: 'ORG-SLK-001',
      name: 'Koperasi Solok Radjo Mandiri',
      type: 'FARMER_GROUP',
      address: 'Nagari Aie Dingin, Lembah Gumanti',
      district: 'Solok',
      province: 'Sumatera Barat',
      country: 'Indonesia',
      pic: 'Alfian Sutan Bagindo',
      email: 'koperasi@solokradjo.id',
      phone: '+6281234567801',
      subscriptionStatus: 'ACTIVE',
      contractNumber: 'CT-SLK-2026-001',
    },
    {
      businessId: 'ORG-PRC-001',
      name: 'Solok Eco-Processing Mill',
      type: 'PROCESSOR',
      address: 'Jl. Raya Danau Diatas Km. 8, Alahan Panjang',
      district: 'Solok',
      province: 'Sumatera Barat',
      country: 'Indonesia',
      pic: 'Rahmat Hidayat',
      email: 'processing@solokmill.com',
      phone: '+6281234567802',
      subscriptionStatus: 'ACTIVE',
      contractNumber: 'CT-PRC-2026-002',
    },
    {
      businessId: 'ORG-EXP-001',
      name: 'PT Sumatra Coffee Exporters',
      type: 'WAREHOUSE',
      address: 'Kawasan Pergudangan Teluk Bayur Blok C-4',
      district: 'Padang',
      province: 'Sumatera Barat',
      country: 'Indonesia',
      pic: 'Budi Hartono',
      email: 'logistics@sumatracing.com',
      phone: '+6281234567803',
      subscriptionStatus: 'ACTIVE',
      contractNumber: 'CT-EXP-2026-003',
    },
    {
      businessId: 'ORG-RST-001',
      name: 'Kopi Nusantara Artisan Roastery',
      type: 'ROASTERY',
      address: 'Jl. Senopati No. 45, Kebayoran Baru',
      district: 'Jakarta Selatan',
      province: 'DKI Jakarta',
      country: 'Indonesia',
      pic: 'Maya Salsabila',
      email: 'hello@nusantararoast.id',
      phone: '+6281234567804',
      subscriptionStatus: 'ACTIVE',
      contractNumber: 'CT-RST-2026-004',
    },
  ];

  const orgMap = {};
  for (const org of orgs) {
    const created = await prisma.organization.upsert({
      where: { businessId: org.businessId },
      update: org,
      create: org,
    });
    orgMap[org.businessId] = created.id;
  }
  console.log(`✅ ${orgs.length} Sample Organizations synchronized.`);

  // 3. Sample Users
  const defaultPasswordHash = await bcrypt.hash('CircularTrace2026!', 10);

  const usersData = [
    { email: 'admin@circulartrace.id', name: 'Principal Admin (CircularTrace)', org: 'ORG-AUTH-001', role: 'ROLE_ADMIN' },
    { email: 'petani.solok@circulartrace.id', name: 'Pak Buyung (Petani Solok)', org: 'ORG-SLK-001', role: 'ROLE_FARMER' },
    { email: 'verifikator.petani@circulartrace.id', name: 'Hendra Saputra (Field Verifier)', org: 'ORG-SLK-001', role: 'ROLE_FARMER_VERIFIER' },
    { email: 'pengolah.solok@circulartrace.id', name: 'Rahmat Hidayat (Head of Processing)', org: 'ORG-PRC-001', role: 'ROLE_PROCESSOR' },
    { email: 'verifikator.pengolah@circulartrace.id', name: 'Dewi Lestari (Processor Verifier)', org: 'ORG-PRC-001', role: 'ROLE_PROCESSOR_VERIFIER' },
    { email: 'gudang.ekspor@circulartrace.id', name: 'Budi Hartono (Warehouse Manager)', org: 'ORG-EXP-001', role: 'ROLE_WAREHOUSE' },
    { email: 'qa.gudang@circulartrace.id', name: 'Citra Amelia, Q-Grader (Warehouse QA)', org: 'ORG-EXP-001', role: 'ROLE_WAREHOUSE_QA' },
    { email: 'roastery.nusantara@circulartrace.id', name: 'Maya Salsabila (Head Roaster)', org: 'ORG-RST-001', role: 'ROLE_ROASTERY' },
    { email: 'verifikator.roastery@circulartrace.id', name: 'Fikri Alamsyah (Roastery Verifier)', org: 'ORG-RST-001', role: 'ROLE_ROASTERY_VERIFIER' },
  ];

  const userMap = {};
  for (const u of usersData) {
    const createdUser = await prisma.user.upsert({
      where: { email: u.email },
      update: {
        name: u.name,
        organizationId: orgMap[u.org],
        status: 'ACTIVE',
      },
      create: {
        email: u.email,
        name: u.name,
        passwordHash: defaultPasswordHash,
        status: 'ACTIVE',
        organizationId: orgMap[u.org],
      },
    });

    userMap[u.email] = createdUser;

    // Link Role
    const roleId = roleMap[u.role];
    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: createdUser.id,
          roleId: roleId,
        },
      },
      update: {},
      create: {
        userId: createdUser.id,
        roleId: roleId,
      },
    });
  }
  console.log(`✅ ${usersData.length} Users with RBAC roles seeded.`);

  // 4. Sample Farm & Polygon
  const farmerUser = userMap['petani.solok@circulartrace.id'];
  const farm = await prisma.farm.upsert({
    where: { farmCode: 'FM-SLK-001' },
    update: {},
    create: {
      farmCode: 'FM-SLK-001',
      name: 'Kebun Aia Dingin Lembah Gumanti',
      village: 'Nagari Aie Dingin',
      district: 'Lembah Gumanti',
      province: 'Sumatera Barat',
      areaHa: 2.5,
      coffeeVariety: 'Arabica Typica & Kartika',
      altitudeMeters: 1520,
      plantingYear: 2018,
      shadeSystem: 'Agroforestry (Kayu Manis & Surian)',
      certification: 'Organic In-Conversion & Fair Trade',
      coordinatesJson: JSON.stringify({ lat: -1.0425, lng: 100.7412 }),
    },
  });

  await prisma.farmPolygon.deleteMany({ where: { farmId: farm.id } });
  await prisma.farmPolygon.create({
    data: {
      farmId: farm.id,
      polygonGeoJson: JSON.stringify({
        type: 'Polygon',
        coordinates: [[
          [100.7405, -1.0418],
          [100.7420, -1.0415],
          [100.7428, -1.0432],
          [100.7410, -1.0438],
          [100.7405, -1.0418]
        ]]
      }),
      totalAreaHa: 2.5,
      isVerified: true,
      verifiedAt: new Date('2026-08-10T08:00:00Z'),
    },
  });
  console.log('✅ Farm and GIS Polygon seeded.');

  // 5. Sample Harvest & Initial Lot
  const harvest = await prisma.harvest.upsert({
    where: { harvestCode: 'HV-2026-0001' },
    update: {},
    create: {
      harvestCode: 'HV-2026-0001',
      farmId: farm.id,
      farmerUserId: farmerUser.id,
      harvestDate: new Date('2026-08-15T07:30:00Z'),
      coffeeVariety: 'Arabica Typica',
      cherryWeightKg: 1250.0,
      ripenessPercent: 96.5,
      harvestMethod: 'Selective Red Cherry Hand Picking',
      notes: 'Peak dry season harvest, cherries uniformly ripe red with high natural sugar.',
    },
  });

  const lotCode = 'CT-ID-SLK-CH-2026-000001';
  let sampleLot = await prisma.lot.findUnique({ where: { lotCode } });
  if (!sampleLot) {
    sampleLot = await prisma.lot.create({
      data: {
        lotCode,
        lotType: 'CHERRY',
        status: 'VERIFIED',
        initialQuantity: 1250.0,
        currentQuantity: 1250.0,
        unit: 'kg',
        brixValue: 21.8,
        organizationId: orgMap['ORG-SLK-001'],
        createdByUserId: farmerUser.id,
        harvestId: harvest.id,
        metadataJson: JSON.stringify({
          variety: 'Arabica Typica',
          altitude: '1,520 masl',
          farm: 'Kebun Aia Dingin Lembah Gumanti',
          brix: 21.8,
          moistureTarget: '11.5%',
        }),
      },
    });

    // 6. Farmer Verification record
    const verifierUser = userMap['verifikator.petani@circulartrace.id'];
    await prisma.verification.create({
      data: {
        lotId: sampleLot.id,
        stage: 'FARM',
        verifierUserId: verifierUser.id,
        status: 'APPROVED',
        brix: 21.8,
        bastNumber: 'BAST-SLK-2026-08-001',
        remarks: 'Physical inspection and Brix refractometer test confirmed. Ripe red cherries, 21.8 °Bx. BAST handover executed.',
        signatureHash: sha256(`VERIFIED:FARM:${sampleLot.id}:${verifierUser.id}:21.8:BAST-SLK-2026-08-001`),
        verifiedAt: new Date('2026-08-15T11:00:00Z'),
      },
    });

    // 7. Event & Cryptographic Event Hash
    const eventPayload = {
      lotCode: sampleLot.lotCode,
      weightKg: 1250.0,
      brix: 21.8,
      bastNumber: 'BAST-SLK-2026-08-001',
      farmCode: farm.farmCode,
    };
    const prevHash = 'GENESIS_EVENT_BLOCK_00000000000000000000000000000000';
    const rawEvent = `${prevHash}:BRIX_VERIFIED:${canonicalStringify(eventPayload)}:2026-08-15T11:00:00.000Z:${verifierUser.id}`;
    const eventHash = sha256(rawEvent);

    await prisma.lotEvent.create({
      data: {
        lotId: sampleLot.id,
        eventType: 'BRIX_VERIFIED',
        actorUserId: verifierUser.id,
        organizationId: orgMap['ORG-SLK-001'],
        payloadJson: JSON.stringify(eventPayload),
        previousEventHash: prevHash,
        eventHash: eventHash,
        timestamp: new Date('2026-08-15T11:00:00Z'),
      },
    });

    // 8. Blockchain Transaction (Anchor Block #1)
    const payloadHash = sha256(canonicalStringify(eventPayload));
    const rawHeader = `1:0x0000000000000000000000000000000000000000000000000000000000000000:${eventHash}:${payloadHash}:2026-08-15T11:00:00.000Z`;
    const txHash = '0x' + sha256(rawHeader);

    await prisma.blockchainTransaction.create({
      data: {
        blockNumber: 1,
        txHash,
        previousBlockHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        eventHash,
        lotId: sampleLot.id,
        payloadHash,
        status: 'CONFIRMED',
        timestamp: new Date('2026-08-15T11:00:00Z'),
      },
    });

    // 9. Audit Trail
    await prisma.auditLog.create({
      data: {
        eventId: eventHash,
        userId: verifierUser.id,
        roleCode: 'ROLE_FARMER_VERIFIER',
        organizationId: orgMap['ORG-SLK-001'],
        action: 'VERIFY',
        entityType: 'Lot',
        entityId: sampleLot.id,
        previousValueJson: JSON.stringify({ status: 'RECORDED' }),
        newValueJson: JSON.stringify({ status: 'VERIFIED', brix: 21.8, bastNumber: 'BAST-SLK-2026-08-001' }),
        eventHash: eventHash,
        timestamp: new Date('2026-08-15T11:00:00Z'),
      },
    });

    console.log('✅ Initial Verified Lot CT-ID-SLK-CH-2026-000001 and Blockchain Block #1 seeded.');
  }

  console.log('🎉 CircularTrace Foundation Database Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });