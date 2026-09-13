/**
 * CIRCULARTRACE - Seed Data & Initial State
 * 4-Tier Multi-User Supply Chain Model with B2B Marketplace & Cup Stiker Batches
 */

window.CIRCULARTRACE_SEED = {
  "organizations": [
    {
      "id": "org-01",
      "orgCode": "ORG-FARM-SOLOK",
      "name": "Koperasi Solok Radjo Mandiri",
      "type": "FARMER_GROUP",
      "address": "Jl. Danau Kembar KM 12, Aie Dingin, Lembah Gumanti",
      "district": "Solok",
      "province": "Sumatera Barat",
      "country": "Indonesia",
      "picName": "Pak Budi Santoso",
      "telephone": "+62 812-3456-7890",
      "email": "petani.solok@circulartrace.id",
      "contractNumber": "CT-CTR-2026-001",
      "subscriptionStatus": "ACTIVE",
      "blockchainAccountId": "0x8a92F1c4B01d7E6E2a05d89C623C83a123B9C401",
      "isActive": true
    },
    {
      "id": "org-02",
      "orgCode": "ORG-PROC-SOLOK",
      "name": "Solok Bio-Process Wet Mill Facility",
      "type": "PROCESSOR_FACILITY",
      "address": "Kawasan Sentra Kopi Lembah Gumanti No. 44",
      "district": "Solok",
      "province": "Sumatera Barat",
      "country": "Indonesia",
      "picName": "Ir. Doni Pratama",
      "telephone": "+62 813-7788-9900",
      "email": "processor.solok@circulartrace.id",
      "contractNumber": "CT-CTR-2026-002",
      "subscriptionStatus": "ACTIVE",
      "blockchainAccountId": "0x3e11A9C46d7Fa8841B9C52E10bE9804b4914D122",
      "isActive": true
    },
    {
      "id": "org-03",
      "orgCode": "ORG-FARM-BALI",
      "name": "Kelompok Tani Manik Segara Kintamani",
      "type": "FARMER_GROUP",
      "address": "Desa Mengani, Kintamani",
      "district": "Bangli",
      "province": "Bali",
      "country": "Indonesia",
      "picName": "Wayan Sudarta",
      "telephone": "+62 819-3322-1100",
      "email": "wayan.bali@circulartrace.id",
      "contractNumber": "CT-CTR-2026-005",
      "subscriptionStatus": "ACTIVE",
      "blockchainAccountId": "0x4B219Ca929F8a0112c8b9182C9814C10298B7123",
      "isActive": true
    },
    {
      "id": "org-04",
      "orgCode": "ORG-ROAST-JAKARTA",
      "name": "Senja Roasting Lab Jakarta",
      "type": "ROASTERY",
      "address": "Jl. Senopati Raya No. 19, Kebayoran Baru",
      "district": "Jakarta Selatan",
      "province": "DKI Jakarta",
      "country": "Indonesia",
      "picName": "Arif Hidayat (Head Roaster)",
      "telephone": "+62 818-9900-1122",
      "email": "roastery@circulartrace.id",
      "contractNumber": "CT-CTR-2026-004",
      "subscriptionStatus": "ACTIVE",
      "blockchainAccountId": "0x5C913bEb375b47a16E6aB2C04e8D9c240183Fa22",
      "isActive": true
    },
    {
      "id": "org-cafe-01",
      "orgCode": "ORG-CAFE-JAKARTA",
      "name": "Cafe Sudut Temu Jakarta",
      "type": "CAFE",
      "address": "Jl. Gandaria 1 No. 42, Kebayoran Baru",
      "district": "Jakarta Selatan",
      "province": "DKI Jakarta",
      "country": "Indonesia",
      "picName": "Reza Fahmi (Owner & Head Brewer)",
      "telephone": "+62 812-9988-7766",
      "email": "cafe.sudut@circulartrace.id",
      "contractNumber": "CT-CTR-2026-006",
      "subscriptionStatus": "ACTIVE",
      "blockchainAccountId": "0x9812A0b34C8e1194Db8199248F01c81898Fa11A2",
      "isActive": true
    },
    {
      "id": "org-cafe-02",
      "orgCode": "ORG-CAFE-BANDUNG",
      "name": "Kopi Selasar Bandung",
      "type": "CAFE",
      "address": "Jl. Bukit Pakar Timur No. 100, Dago",
      "district": "Bandung",
      "province": "Jawa Barat",
      "country": "Indonesia",
      "picName": "Dinda Kirana (Owner)",
      "telephone": "+62 813-2211-9988",
      "email": "cafe.selasar@circulartrace.id",
      "contractNumber": "CT-CTR-2026-007",
      "subscriptionStatus": "ACTIVE",
      "blockchainAccountId": "0x7711B8a09D8eC4421Fa812994Ca771891b92019F",
      "isActive": true
    },
    {
      "id": "org-admin",
      "orgCode": "ORG-PRINCIPAL-ADMIN",
      "name": "CircularTrace Global Governance Foundation",
      "type": "PRINCIPAL",
      "address": "Menara Inovasi Keberlanjutan Lt. 28, Sudirman",
      "district": "Jakarta Pusat",
      "province": "DKI Jakarta",
      "country": "Indonesia",
      "picName": "Ir. Hendri (Principal Administrator)",
      "telephone": "+62 21-5088-9900",
      "email": "admin@circulartrace.id",
      "contractNumber": "CT-SYS-MASTER-00",
      "subscriptionStatus": "ACTIVE",
      "blockchainAccountId": "0x1111111111111111111111111111111111111111",
      "isActive": true
    }
  ],
  "users": [
    {
      "id": "usr-farmer-budi",
      "userCode": "USR-FRM-01",
      "email": "farmer@circulartrace.id",
      "password": "password123",
      "fullName": "Pak Budi Santoso (Petani Solok - Lembah Gumanti)",
      "role": "FARMER",
      "organizationId": "org-01",
      "farmId": "frm-01",
      "isActive": true
    },
    {
      "id": "usr-farmer-wayan",
      "userCode": "USR-FRM-02",
      "email": "wayan.petani@circulartrace.id",
      "password": "password123",
      "fullName": "Pak Wayan Sudarta (Petani Kintamani - Bali)",
      "role": "FARMER",
      "organizationId": "org-03",
      "farmId": "frm-02",
      "isActive": true
    },
    {
      "id": "usr-farmer-aman",
      "userCode": "USR-FRM-03",
      "email": "aman.gayo@circulartrace.id",
      "password": "password123",
      "fullName": "Aman Gayo (Petani Pantan Musara - Aceh)",
      "role": "FARMER",
      "organizationId": "org-01",
      "farmId": "frm-03",
      "isActive": true
    },
    {
      "id": "usr-proc-solok",
      "userCode": "USR-PRC-01",
      "email": "processor@circulartrace.id",
      "password": "password123",
      "fullName": "Ir. Doni Pratama (Manager Wet Mill Solok)",
      "role": "PROCESSOR",
      "organizationId": "org-02",
      "isActive": true
    },
    {
      "id": "usr-proc-gayo",
      "userCode": "USR-PRC-02",
      "email": "processor.gayo@circulartrace.id",
      "password": "password123",
      "fullName": "Tengku Malik (Head Processor Gayo Highland)",
      "role": "PROCESSOR",
      "organizationId": "org-02",
      "isActive": true
    },
    {
      "id": "usr-roast-senja",
      "userCode": "USR-RST-01",
      "email": "roastery@circulartrace.id",
      "password": "password123",
      "fullName": "Arif Hidayat (Head Roaster Senja Lab Jakarta)",
      "role": "ROASTERY",
      "organizationId": "org-04",
      "isActive": true
    },
    {
      "id": "usr-roast-kencana",
      "userCode": "USR-RST-02",
      "email": "roastery.kencana@circulartrace.id",
      "password": "password123",
      "fullName": "Hendra Gunawan (Master Roaster Kencana Surabaya)",
      "role": "ROASTERY",
      "organizationId": "org-04",
      "isActive": true
    },
    {
      "id": "usr-cafe-sudut",
      "userCode": "USR-CFE-01",
      "email": "cafe.sudut@circulartrace.id",
      "password": "password123",
      "fullName": "Reza Fahmi (Owner & Barista Cafe Sudut Temu Jakarta)",
      "role": "CAFE_OWNER",
      "organizationId": "org-cafe-01",
      "isActive": true
    },
    {
      "id": "usr-cafe-selasar",
      "userCode": "USR-CFE-02",
      "email": "cafe.selasar@circulartrace.id",
      "password": "password123",
      "fullName": "Dinda Kirana (Owner & Brewer Kopi Selasar Bandung)",
      "role": "CAFE_OWNER",
      "organizationId": "org-cafe-02",
      "isActive": true
    },
    {
      "id": "usr-admin",
      "userCode": "USR-ADM-01",
      "email": "admin@circulartrace.id",
      "password": "password123",
      "fullName": "Ir. Hendri (Principal Governance Administrator)",
      "role": "PRINCIPAL_ADMIN",
      "organizationId": "org-admin",
      "isActive": true
    }
  ],
  "farms": [
    {
      "id": "frm-01",
      "farmCode": "FRM-SUMBAR-SLK-01",
      "name": "Kebun Lereng Gunung Talang",
      "farmerId": "usr-farmer-budi",
      "farmerName": "Pak Budi Santoso",
      "organizationId": "org-01",
      "village": "Aie Dingin",
      "district": "Lembah Gumanti",
      "province": "Sumatera Barat",
      "country": "Indonesia",
      "farmAreaHa": 2.8,
      "coffeeVariety": "Arabika Sigarar Utang & Typica",
      "altitudeMasl": 1450,
      "plantingYear": 2017,
      "shadeSystem": "Agroforestri Polikultur (Surian & Kayu Manis)",
      "certifications": [
        "Organic Indonesia",
        "Fair Trade",
        "EUDR Verified"
      ],
      "latitude": -0.98234,
      "longitude": 100.72314,
      "polygon": [
        [
          -0.9815,
          100.7218
        ],
        [
          -0.9812,
          100.7245
        ],
        [
          -0.9832,
          100.7252
        ],
        [
          -0.9838,
          100.7224
        ],
        [
          -0.9815,
          100.7218
        ]
      ]
    },
    {
      "id": "frm-02",
      "farmCode": "FRM-BALI-KNT-02",
      "name": "Kebun Manik Segara Kintamani",
      "farmerId": "usr-farmer-wayan",
      "farmerName": "Wayan Sudarta",
      "organizationId": "org-03",
      "village": "Mengani",
      "district": "Kintamani",
      "province": "Bali",
      "country": "Indonesia",
      "farmAreaHa": 1.9,
      "coffeeVariety": "Arabika Kintamani (Kartika & Kopyol)",
      "altitudeMasl": 1300,
      "plantingYear": 2019,
      "shadeSystem": "Naungan Jeruk Kintamani & Dadap",
      "certifications": [
        "Indikasi Geografis Kintamani",
        "Organic"
      ],
      "latitude": -8.24112,
      "longitude": 115.3198,
      "polygon": [
        [
          -8.2405,
          115.318
        ],
        [
          -8.2402,
          115.321
        ],
        [
          -8.2425,
          115.3215
        ],
        [
          -8.2428,
          115.3185
        ],
        [
          -8.2405,
          115.318
        ]
      ]
    },
    {
      "id": "frm-03",
      "farmCode": "FRM-ACEH-GYO-03",
      "name": "Kebun Pantan Musara Takengon",
      "farmerId": "usr-farmer-aman",
      "farmerName": "Aman Gayo",
      "organizationId": "org-01",
      "village": "Pantan Musara",
      "district": "Pegasing",
      "province": "Aceh",
      "country": "Indonesia",
      "farmAreaHa": 3.2,
      "coffeeVariety": "Arabika Tim Tim & Ateng Super",
      "altitudeMasl": 1550,
      "plantingYear": 2015,
      "shadeSystem": "Agroforestri Pinus & Alpukat",
      "certifications": [
        "Rainforest Alliance",
        "EUDR Compliant"
      ],
      "latitude": 4.5821,
      "longitude": 96.8124,
      "polygon": [
        [
          4.581,
          96.811
        ],
        [
          4.5812,
          96.814
        ],
        [
          4.5835,
          96.8145
        ],
        [
          4.5838,
          96.8115
        ],
        [
          4.581,
          96.811
        ]
      ]
    }
  ],
  "lots": [
    {
      "id": "lot-ch-01",
      "lotNumber": "CT-CH-2026-000001",
      "lotType": "CHERRY",
      "productName": "Ceri Kopi Arabika Petik Merah Solok",
      "weightKg": 1000,
      "status": "VERIFIED",
      "currentStage": "FARM",
      "organizationId": "org-01",
      "createdById": "usr-farmer-budi",
      "createdAt": "2026-08-01T08:30:00Z",
      "harvestData": {
        "farmId": "frm-01",
        "farmName": "Kebun Lereng Gunung Talang",
        "farmerName": "Pak Budi Santoso",
        "village": "Aie Dingin, Solok",
        "altitudeMasl": 1450,
        "harvestDate": "2026-08-01",
        "variety": "Arabika Sigarar Utang",
        "cherryWeight": 1000,
        "ripenessPct": 96,
        "brixValue": 21.5,
        "harvestMethod": "Petik Merah Selektif 100%",
        "photoUrl": "",
        "notes": "Panen puncak musim kemarau, ceri padat manis seragam"
      },
      "isMarketplaceAvailable": true,
      "marketplacePricePerKg": 14500
    },
    {
      "id": "lot-ch-02",
      "lotNumber": "CT-CH-2026-000002",
      "lotType": "CHERRY",
      "productName": "Ceri Arabika Kintamani Super Ripe",
      "weightKg": 800,
      "status": "VERIFIED",
      "currentStage": "FARM",
      "organizationId": "org-03",
      "createdById": "usr-farmer-wayan",
      "createdAt": "2026-08-05T09:00:00Z",
      "harvestData": {
        "farmId": "frm-02",
        "farmName": "Kebun Manik Segara Kintamani",
        "farmerName": "Wayan Sudarta",
        "village": "Mengani, Kintamani",
        "altitudeMasl": 1300,
        "harvestDate": "2026-08-05",
        "variety": "Arabika Kintamani (Kartika)",
        "cherryWeight": 800,
        "ripenessPct": 98,
        "brixValue": 22,
        "harvestMethod": "Petik Merah Selektif",
        "photoUrl": "",
        "notes": "Ceri matang optimal di naungan pohon jeruk kintamani"
      },
      "isMarketplaceAvailable": true,
      "marketplacePricePerKg": 15000
    },
    {
      "id": "lot-ch-03",
      "lotNumber": "CT-CH-2026-000003",
      "lotType": "CHERRY",
      "productName": "Ceri Kopi Gayo Pantan Musara",
      "weightKg": 1200,
      "status": "VERIFIED",
      "currentStage": "FARM",
      "organizationId": "org-01",
      "createdById": "usr-farmer-aman",
      "createdAt": "2026-08-10T08:00:00Z",
      "harvestData": {
        "farmId": "frm-03",
        "farmName": "Kebun Pantan Musara Takengon",
        "farmerName": "Aman Gayo",
        "village": "Pantan Musara, Pegasing",
        "altitudeMasl": 1550,
        "harvestDate": "2026-08-10",
        "variety": "Arabika Tim Tim & Ateng Super",
        "cherryWeight": 1200,
        "ripenessPct": 95,
        "brixValue": 21.8,
        "harvestMethod": "Petik Merah Selektif",
        "photoUrl": "",
        "notes": "Elevasi 1.550 mdpl, keasaman kompleks dan aroma buah segar"
      },
      "isMarketplaceAvailable": true,
      "marketplacePricePerKg": 16000
    },
    {
      "id": "lot-gb-01",
      "lotNumber": "CT-GB-2026-000001",
      "parentLotId": "lot-ch-01",
      "lotType": "GREEN_BEAN",
      "productName": "Green Bean Arabika Honey Process Solok",
      "weightKg": 185,
      "status": "VERIFIED",
      "currentStage": "PROCESSING",
      "organizationId": "org-02",
      "createdById": "usr-proc-solok",
      "createdAt": "2026-08-20T11:00:00Z",
      "processingData": {
        "batchNumber": "CT-PR-2026-0001",
        "method": "HONEY",
        "methodName": "Yellow Honey Process",
        "startDate": "2026-08-02",
        "endDate": "2026-08-19",
        "inputCherryWeight": 1000,
        "outputGreenBeanWeight": 185,
        "yieldPct": 18.5,
        "waterUsedLiters": 450,
        "energyUsedKwh": 12,
        "fermentationHours": 48,
        "fermentationTempC": 22.5,
        "dryingMethod": "Solar Dome + Raised Beds (100% Surya)",
        "dryingDays": 14,
        "finalMoisturePct": 11.4,
        "screenSize": "Screen 16-18 (Large)",
        "defectCount": 2,
        "wasteValorizationNotes": "Kulit kopi diolah jadi Cascara Premium & kompos organik",
        "notes": "Lendir ditinggalkan 50%, dijemur di solar dome, aroma madu kuat"
      },
      "isMarketplaceAvailable": true,
      "marketplacePricePerKg": 145000
    },
    {
      "id": "lot-pkg-01",
      "lotNumber": "CT-PK-2026-000001",
      "parentLotId": "lot-gb-01",
      "lotType": "PACKAGED_PRODUCT",
      "productName": "Single Origin Solok Radjo Honey - Filter Roast",
      "weightKg": 126,
      "status": "PUBLISHED",
      "currentStage": "ROASTERY",
      "organizationId": "org-04",
      "createdById": "usr-roast-senja",
      "createdAt": "2026-09-03T14:30:00Z",
      "roastingData": {
        "roasterOperator": "Arif Hidayat",
        "roastMachine": "Giesen W6A Specialty Lab",
        "roastBatchNumber": "RST-2026-09-001",
        "roastDate": "2026-09-02",
        "greenInputKg": 150,
        "roastedOutputKg": 126,
        "weightLossPct": 16,
        "chargeTempC": 198,
        "dropTempC": 209,
        "firstCrackTimeMin": 8.9,
        "firstCrackTempC": 196,
        "totalRoastDurationMin": 10.8,
        "agtronScore": 68,
        "roastLevel": "Medium-Light (Filter Precision)",
        "tastingNotes": "Wild Honey, Citrus Bergamot, Jasmine Floral, Brown Sugar",
        "bestBeforeDate": "2027-09-02",
        "recommendedBrew": "V60 Pour Over, Aeropress, Kalita Wave"
      },
      "packagingData": {
        "packBatchNumber": "CT-PK-2026-0001",
        "packSizeGrams": 250,
        "numberOfPacks": 504,
        "totalWeightKg": 126,
        "packagingType": "Recyclable Multi-layer Valve Pouch with Eco-De-gas"
      },
      "isMarketplaceAvailable": true,
      "marketplacePricePerPack": 95000,
      "marketplacePricePerKg": 280000
    }
  ],
  "marketplaceListings": {
    "cherry": [
      {
        "id": "mkt-ch-01",
        "lotId": "lot-ch-01",
        "lotNumber": "CT-CH-2026-000001",
        "title": "Ceri Kopi Arabika Solok - Petik Merah 100%",
        "farmerName": "Pak Budi Santoso",
        "farmName": "Kebun Lereng Talang (1.450 mdpl)",
        "variety": "Sigarar Utang",
        "availableWeightKg": 1000,
        "pricePerKg": 14500,
        "brix": 21.5,
        "status": "AVAILABLE",
        "createdAt": "2026-08-01"
      },
      {
        "id": "mkt-ch-02",
        "lotId": "lot-ch-02",
        "lotNumber": "CT-CH-2026-000002",
        "title": "Ceri Arabika Kintamani Bali - Super Sweet",
        "farmerName": "Wayan Sudarta",
        "farmName": "Kebun Manik Segara (1.300 mdpl)",
        "variety": "Kartika Kintamani",
        "availableWeightKg": 800,
        "pricePerKg": 15000,
        "brix": 22,
        "status": "AVAILABLE",
        "createdAt": "2026-08-05"
      },
      {
        "id": "mkt-ch-03",
        "lotId": "lot-ch-03",
        "lotNumber": "CT-CH-2026-000003",
        "title": "Ceri Arabika Pantan Musara Gayo Highland",
        "farmerName": "Aman Gayo",
        "farmName": "Kebun Pantan Musara (1.550 mdpl)",
        "variety": "Tim Tim & Ateng Super",
        "availableWeightKg": 1200,
        "pricePerKg": 16000,
        "brix": 21.8,
        "status": "AVAILABLE",
        "createdAt": "2026-08-10"
      }
    ],
    "greenBean": [
      {
        "id": "mkt-gb-01",
        "lotId": "lot-gb-01",
        "lotNumber": "CT-GB-2026-000001",
        "title": "Specialty Green Bean Solok Yellow Honey",
        "processorName": "Solok Bio-Process Wet Mill",
        "originFarm": "Pak Budi Santoso (1.450 mdpl)",
        "variety": "Sigarar Utang",
        "processMethod": "Yellow Honey Process",
        "moisturePct": 11.4,
        "screenSize": "Screen 16-18",
        "availableWeightKg": 185,
        "pricePerKg": 145000,
        "status": "AVAILABLE",
        "createdAt": "2026-08-20"
      }
    ],
    "roasted": [
      {
        "id": "mkt-rb-01",
        "lotId": "lot-pkg-01",
        "lotNumber": "CT-PK-2026-000001",
        "title": "Single Origin Solok Radjo Honey - Filter Roast",
        "roasterName": "Senja Roasting Lab Jakarta",
        "roasterOperator": "Arif Hidayat",
        "originSummary": "Pak Budi Santoso (Solok 1.450 mdpl) &bull; Yellow Honey",
        "roastLevel": "Medium-Light",
        "tastingNotes": "Wild Honey, Citrus Bergamot, Jasmine Floral, Brown Sugar",
        "agtron": 68,
        "roastDate": "2026-09-02",
        "availableWeightKg": 126,
        "pricePerKg": 280000,
        "status": "AVAILABLE",
        "createdAt": "2026-09-03"
      }
    ]
  },
  "cupBatches": [
    {
      "id": "cup-01",
      "cupCode": "CT-CUP-2026-000001",
      "menuName": "V60 Solok Honey Single Origin",
      "cafeId": "org-cafe-01",
      "cafeName": "Cafe Sudut Temu Jakarta",
      "baristaName": "Reza Fahmi",
      "brewMethod": "V60 Pour Over (Filter)",
      "cupCount": 150,
      "brewDate": "2026-09-10",
      "roastedLotId": "lot-pkg-01",
      "tastingNotes": "Wild Honey, Citrus Bergamot, Jasmine Floral, Brown Sugar",
      "farmerName": "Pak Budi Santoso",
      "farmName": "Kebun Lereng Gunung Talang (1.450 mdpl)",
      "processorName": "Solok Bio-Process Wet Mill (Yellow Honey)",
      "roasterName": "Senja Roasting Lab Jakarta (Medium-Light)",
      "publicTraceUrl": "https://circulartrace.id/trace/CT-CUP-2026-000001",
      "qrCodeData": "CT-CUP-2026-000001"
    }
  ],
  "calculatedIndexes": {
    "cci": {
      "totalScore": 82.4,
      "farmerSubscore": 83.5,
      "processorSubscore": 81.8,
      "tier": "Very High Circularity",
      "tierColor": "#15803d",
      "tierGrade": "A+",
      "farmerContribution": 29.2,
      "processorContribution": 53.2
    },
    "csdi": {
      "totalScore": 78.6,
      "envSubscore": 84.5,
      "econSubscore": 76.2,
      "socSubscore": 72.8,
      "tier": "High Sustainability",
      "tierColor": "#16a34a",
      "tierGrade": "Tier 2 (Progressive)"
    }
  }
};
