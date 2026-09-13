/**
 * CIRCULARTRACE - Seed Data & Initial State
 * Implements the full Solok West Sumatra end-to-end demo scenario.
 */

window.CIRCULARTRACE_SEED = {
  organizations: [
    {
      id: "org-01",
      orgCode: "ORG-FARM-SOLOK",
      name: "Koperasi Solok Radjo / Kelompok Tani Harapan",
      type: "FARMER_GROUP",
      address: "Jl. Danau Kembar KM 12, Aie Dingin, Lembah Gumanti",
      district: "Solok",
      province: "Sumatera Barat",
      country: "Indonesia",
      picName: "Pak Hendri Harapan",
      telephone: "+62 812-3456-7890",
      email: "petani.solok@circulartrace.id",
      contractNumber: "CT-CTR-2026-001",
      contractStartDate: "2026-01-01",
      contractEndDate: "2028-12-31",
      subscriptionStatus: "ACTIVE",
      blockchainAccountId: "0x8a92F1c4B01d7E6E2a05d89C623C83a123B9C401",
      isActive: true
    },
    {
      id: "org-02",
      orgCode: "ORG-PROC-SOLOK",
      name: "Solok Bio-Process Wet Mill Facility",
      type: "PROCESSOR_FACILITY",
      address: "Kawasan Sentra Kopi Lembah Gumanti No. 44",
      district: "Solok",
      province: "Sumatera Barat",
      country: "Indonesia",
      picName: "Ir. Doni Pengolah",
      telephone: "+62 813-7788-9900",
      email: "processor.solok@circulartrace.id",
      contractNumber: "CT-CTR-2026-002",
      contractStartDate: "2026-01-01",
      contractEndDate: "2028-12-31",
      subscriptionStatus: "ACTIVE",
      blockchainAccountId: "0x3e11A9C46d7Fa8841B9C52E10bE9804b4914D122",
      isActive: true
    },
    {
      id: "org-03",
      orgCode: "ORG-WH-PADANG",
      name: "Andalas Specialty Green Bean Warehouse & Export Hub",
      type: "WAREHOUSE_EXPORTER",
      address: "Kompleks Pergudangan Pelabuhan Teluk Bayur No. 8",
      district: "Kota Padang",
      province: "Sumatera Barat",
      country: "Indonesia",
      picName: "Budi Santoso, S.E.",
      telephone: "+62 811-2233-4455",
      email: "warehouse@circulartrace.id",
      contractNumber: "CT-CTR-2026-003",
      contractStartDate: "2026-01-01",
      contractEndDate: "2028-12-31",
      subscriptionStatus: "ACTIVE",
      blockchainAccountId: "0x7F22a104B8C1340a6b18Cd3891456EbC3840A891",
      isActive: true
    },
    {
      id: "org-04",
      orgCode: "ORG-ROAST-JAKARTA",
      name: "Artisan Nusantara Micro-Roastery",
      type: "ROASTERY",
      address: "Jl. Senopati Raya No. 19, Kebayoran Baru",
      district: "Jakarta Selatan",
      province: "DKI Jakarta",
      country: "Indonesia",
      picName: "Arif Hidayat (Head Roaster)",
      telephone: "+62 818-9900-1122",
      email: "roastery@circulartrace.id",
      contractNumber: "CT-CTR-2026-004",
      contractStartDate: "2026-01-01",
      contractEndDate: "2028-12-31",
      subscriptionStatus: "ACTIVE",
      blockchainAccountId: "0x5C913bEb375b47a16E6aB2C04e8D9c240183Fa22",
      isActive: true
    },
    {
      id: "org-admin",
      orgCode: "ORG-PRINCIPAL-ADMIN",
      name: "CircularTrace Global Governance Foundation",
      type: "PRINCIPAL",
      address: "Menara Inovasi Keberlanjutan Lt. 28, Sudirman",
      district: "Jakarta Pusat",
      province: "DKI Jakarta",
      country: "Indonesia",
      picName: "Principal System Administrator",
      telephone: "+62 21-5088-9900",
      email: "admin@circulartrace.id",
      contractNumber: "CT-SYS-MASTER-00",
      contractStartDate: "2026-01-01",
      contractEndDate: "2036-12-31",
      subscriptionStatus: "ACTIVE",
      blockchainAccountId: "0x1111111111111111111111111111111111111111",
      isActive: true
    }
  ],

  users: [
    {
      id: "usr-farmer",
      userCode: "USR-FRM-01",
      email: "farmer@circulartrace.id",
      password: "password123",
      fullName: "Pak Hendri (Ketua Kelompok Tani Harapan)",
      role: "FARMER",
      organizationId: "org-01",
      isActive: true
    },
    {
      id: "usr-fverifier",
      userCode: "USR-FV-01",
      email: "farmer.verifier@circulartrace.id",
      password: "password123",
      fullName: "Siti Rahma, S.P. (Auditor Kebun & Lapangan)",
      role: "FARMER_VERIFIER",
      organizationId: "org-01",
      isActive: true
    },
    {
      id: "usr-proc",
      userCode: "USR-PRC-01",
      email: "processor@circulartrace.id",
      password: "password123",
      fullName: "Doni Pratama (Manager Wet Mill)",
      role: "PROCESSOR",
      organizationId: "org-02",
      isActive: true
    },
    {
      id: "usr-pverifier",
      userCode: "USR-PV-01",
      email: "processor.verifier@circulartrace.id",
      password: "password123",
      fullName: "Dr. Ir. Ilham Syahputra (Circular Auditor)",
      role: "PROCESSOR_VERIFIER",
      organizationId: "org-02",
      isActive: true
    },
    {
      id: "usr-wh",
      userCode: "USR-WH-01",
      email: "warehouse@circulartrace.id",
      password: "password123",
      fullName: "Budi Santoso (Warehouse & Logistics Lead)",
      role: "WAREHOUSE_EXPORTER",
      organizationId: "org-03",
      isActive: true
    },
    {
      id: "usr-wqa",
      userCode: "USR-WQA-01",
      email: "warehouse.qa@circulartrace.id",
      password: "password123",
      fullName: "Rina Kusuma (Licensed Q-Grader & QA Lead)",
      role: "WAREHOUSE_QA_VERIFIER",
      organizationId: "org-03",
      isActive: true
    },
    {
      id: "usr-roast",
      userCode: "USR-RST-01",
      email: "roastery@circulartrace.id",
      password: "password123",
      fullName: "Arif Hidayat (Head Roaster Artisan)",
      role: "ROASTERY",
      organizationId: "org-04",
      isActive: true
    },
    {
      id: "usr-rverifier",
      userCode: "USR-RV-01",
      email: "roastery.verifier@circulartrace.id",
      password: "password123",
      fullName: "Maya Safitri (Sensory & Food Safety Auditor)",
      role: "ROASTERY_VERIFIER",
      organizationId: "org-04",
      isActive: true
    },
    {
      id: "usr-admin",
      userCode: "USR-ADM-01",
      email: "admin@circulartrace.id",
      password: "password123",
      fullName: "Principal Administrator CircularTrace",
      role: "PRINCIPAL_ADMIN",
      organizationId: "org-admin",
      isActive: true
    }
  ],

  farms: [
    {
      id: "frm-01",
      farmCode: "FRM-SUMBAR-SLK-01",
      name: "Kebun Harapan Agroforestri Danau Kembar",
      farmerId: "usr-farmer",
      organizationId: "org-01",
      village: "Aie Dingin",
      district: "Lembah Gumanti",
      province: "Sumatera Barat",
      country: "Indonesia",
      farmAreaHa: 2.8,
      coffeeVariety: "Arabika Sigarar Utang & Kartika",
      altitudeMasl: 1450,
      plantingYear: 2017,
      shadeSystem: "Agroforestry Polikultur (Pohon Surian, Kulit Manis & Alpukat)",
      certifications: ["Organic Indonesia", "Rainforest Alliance Candidate", "Fair Trade"],
      latitude: -0.98234,
      longitude: 100.72314,
      polygon: [
        [-0.98150, 100.72180],
        [-0.98120, 100.72450],
        [-0.98320, 100.72520],
        [-0.98380, 100.72240],
        [-0.98150, 100.72180]
      ],
      sustainabilityPractices: {
        organicWastePct: 90,
        shadeCoveragePct: 65,
        waterConservationPct: 85,
        organicInputsPct: 95,
        soilConservationScore: 92
      }
    }
  ],

  lots: [
    // 1. Cherry Lot
    {
      id: "lot-ch-01",
      lotNumber: "CT-ID-SUMBAR-2026-000001",
      lotType: "CHERRY",
      productName: "Ceri Kopi Arabika Petik Merah Solok",
      weightKg: 1000,
      status: "VERIFIED",
      currentStage: "FARM",
      organizationId: "org-01",
      createdById: "usr-farmer",
      createdAt: "2026-08-01T08:30:00Z",
      harvestData: {
        harvestDate: "2026-08-01",
        variety: "Arabika Sigarar Utang",
        cherryWeight: 1000,
        ripenessPct: 96,
        harvestMethod: "Petik Merah Selektif (Hand-picked ripe)",
        photoUrl: "assets/demo-cherry.jpg",
        notes: "Panen puncak musim kemarau, ceri padat dan manis seragam"
      },
      verification: {
        verifiedBy: "usr-fverifier",
        verifiedAt: "2026-08-01T14:15:00Z",
        status: "APPROVED",
        brixValue: 21.5,
        bastNumber: "BAST-FARM-SLK-2026/08/001",
        remarks: "Ceri grade A+ sangat matang, kadar gula 21.5 °Bx, BAST ditandatangani 1.000 kg pas.",
        txHash: "0x9a8f2371c618eb3d415b02ec731d68021b3492ff8134bb00234190fa72c3d101"
      }
    },

    // 2. Green Bean Lot
    {
      id: "lot-gb-01",
      lotNumber: "CT-GB-2026-000001",
      parentLotId: "lot-ch-01",
      lotType: "GREEN_BEAN",
      productName: "Green Bean Arabika Honey Process Solok",
      weightKg: 185,
      status: "VERIFIED",
      currentStage: "PROCESSING",
      organizationId: "org-02",
      createdById: "usr-proc",
      createdAt: "2026-08-20T11:00:00Z",
      processingData: {
        batchNumber: "CT-PR-2026-0001",
        method: "HONEY",
        methodName: "Yellow Honey Process",
        startDate: "2026-08-02",
        endDate: "2026-08-19",
        inputCherryWeight: 1000,
        outputGreenBeanWeight: 185,
        waterUsedLiters: 450, // Hemat: 2.4 L per kg green bean
        energyUsedKwh: 12,
        fermentationHours: 48,
        fermentationTempC: 22.5,
        dryingMethod: "Solar Dome + Raised Beds (100% Surya)",
        dryingDays: 14,
        finalMoisturePct: 11.4,
        notes: "Lendir ditinggalkan 50%, dijemur lambat di solar dome, aroma manis madu kuat"
      },
      wasteData: [
        {
          wasteType: "COFFEE_PULP",
          name: "Kulit Buah Ceri (Coffee Pulp)",
          quantityGenerated: 420,
          valorizedQuantity: 350,
          valorizationMethod: "CASCARA",
          destination: "Dikeringkan higienis menjadi Teh Cascara Specialty",
          productOutcome: "Cascara Tea Grade A (Solok Sun-Dried)",
          economicValueIdr: 8750000 // 350kg x Rp 25.000
        },
        {
          wasteType: "MUCILAGE_WATER",
          name: "Air Bilasan & Lendir Fermentasi",
          quantityGenerated: 70,
          valorizedQuantity: 70,
          valorizationMethod: "FERTILIZER",
          destination: "Bio-digestor mikroba untuk pupuk cair hayati",
          productOutcome: "Pupuk Organik Cair (POC) Hayati Danau Kembar",
          economicValueIdr: 1400000
        }
      ],
      materialBalance: {
        inputCherryKg: 1000,
        greenBeanKg: 185,
        valorizedByproductsKg: 420, // 350 cascara + 70 pupuk
        unvalorizedWasteKg: 0,
        processLossKg: 395, // Penguapan air ceri selama penjemuran (dari 65% ke 11.4%)
        yieldPct: 18.5,
        valorizationRatePct: 100.0,
        isBalanced: true,
        discrepancyKg: 0
      },
      verification: {
        verifiedBy: "usr-pverifier",
        verifiedAt: "2026-08-20T16:30:00Z",
        status: "APPROVED",
        remarks: "Audit material balance valid. Valorisasi cascara higienis 350 kg terverifikasi, kadar air green bean 11.4%.",
        txHash: "0x4b78c909e201a6135ef580d826a798a3182fc0d1720839e551945143a29091ef"
      }
    },

    // 3. Specialty Green Bean Allocated Lot (Ready for Export)
    {
      id: "lot-sp-01",
      lotNumber: "CT-GB-0001-SP",
      parentLotId: "lot-gb-01",
      lotType: "SPECIALTY_GREEN_BEAN",
      productName: "Specialty Grade 1 Solok Arabica Honey",
      weightKg: 150,
      status: "PUBLISHED", // Export QR published!
      currentStage: "WAREHOUSE",
      organizationId: "org-03",
      createdById: "usr-wh",
      createdAt: "2026-08-25T09:00:00Z",
      allocationData: {
        totalInputGreenBeanKg: 185,
        specialtyWeightKg: 150,
        lowGradeWeightKg: 25,
        rejectWeightKg: 10,
        moisturePct: 11.2,
        defectCount: 3, // Very low defects (Grade 1 Specialty)
        screenSize: "Screen 16-18",
        densityGPerL: 720
      },
      exportDocuments: [
        {
          id: "doc-01",
          type: "CERTIFICATE_OF_ORIGIN",
          title: "Surat Keterangan Asal (Form ICO)",
          docNumber: "ICO-ID-2026-08892",
          issuer: "Dinas Perindag Sumbar / ICO Indonesia",
          issueDate: "2026-08-26",
          fileHash: "0x289f81a7d65b4c3e8091e6b3491f0a25691c2874139941a2719d3809bb451042",
          verified: true
        },
        {
          id: "doc-02",
          type: "PHYTOSANITARY_CERTIFICATE",
          title: "Sertifikat Fitosanitari Karantina Pertanian",
          docNumber: "PHYTO-PDG-2026-04192",
          issuer: "Balai Karantina Pertanian Kelas I Padang",
          issueDate: "2026-08-27",
          fileHash: "0x8192039abec19046c827389104b28394e81923058a918349281093481029348a",
          verified: true
        },
        {
          id: "doc-03",
          type: "QUALITY_CERTIFICATE",
          title: "SCA Specialty Green Bean Grading Certificate",
          docNumber: "SCA-QG-2026-8812",
          issuer: "Andalas Coffee Quality Lab (Q-Grader Certified)",
          issueDate: "2026-08-25",
          fileHash: "0x77192a0149fbc923841029481938590123984019238401928340192834019283",
          verified: true
        }
      ],
      exportQr: {
        qrCodeId: "QR-EXP-2026-000001",
        publicUrl: "https://circulartrace.id/export/CT-GB-0001-SP",
        publishedAt: "2026-08-28T10:00:00Z",
        txHash: "0x1928a384b0194829384758192837465910293847561029384756102938475610"
      },
      verification: {
        verifiedBy: "usr-wqa",
        verifiedAt: "2026-08-28T09:45:00Z",
        status: "APPROVED",
        remarks: "Verifikasi grading fisik specialty memenuhi standar ekspor SCA. Seluruh dokumen COO dan Fitosanitari valid. Siap rilis Export QR.",
        txHash: "0x1928a384b0194829384758192837465910293847561029384756102938475610"
      }
    },

    // 4. Roasting Batch & Packaged Consumer Product (Final Consumer QR)
    {
      id: "lot-pk-01",
      lotNumber: "CT-PK-2026-000001",
      parentLotId: "lot-sp-01",
      lotType: "PACKAGED_PRODUCT",
      productName: "Artisan Solok Honey Arabica (Single Origin 250g)",
      weightKg: 126,
      status: "PUBLISHED", // Consumer QR is live!
      currentStage: "PACKAGING",
      organizationId: "org-04",
      createdById: "usr-roast",
      createdAt: "2026-09-02T10:00:00Z",
      roastData: {
        roastBatchNumber: "CT-RB-2026-0001",
        machine: "Giesen W6A Specialty Roaster",
        roasterMaster: "Arif Hidayat",
        chargeWeightKg: 150,
        chargeTempC: 200,
        dropTempC: 212.5,
        roastDurationMin: 11.8,
        firstCrackTimeMin: 8.9,
        developmentRatioPct: 15.5,
        roastLevel: "Medium Light",
        finalRoastedWeightKg: 126,
        roastYieldPct: 84.0, // 16% weight loss normal
        notes: "Profil sangrai menonjolkan keasaman buah ceri, madu hutan, dan kehalusan tekstur body"
      },
      packagingData: {
        packBatchNumber: "CT-PK-2026-0001",
        packSizeGrams: 250,
        numberOfPacks: 504, // 504 x 0.25kg = 126 kg
        totalWeightKg: 126,
        packagingType: "Recyclable Multi-layer Valve Pouch with Eco-De-gas",
        bestBeforeDate: "2027-09-02",
        roastedDate: "2026-09-02"
      },
      sensoryProfile: {
        aromaScore: 8.8,
        acidityScore: 8.5,
        sweetnessScore: 8.7,
        bodyScore: 8.4,
        aftertasteScore: 8.3,
        balanceScore: 8.5,
        cuppingScoreTotal: 86.5,
        flavorNotes: ["Wild Honey", "Citrus Bergamot", "Dark Chocolate", "Caramel Floral", "Brown Sugar"],
        qGrader: "Rina Kusuma (Q-Grader #8892)"
      },
      consumerQr: {
        qrCodeId: "QR-CNS-2026-000001",
        publicUrl: "https://circulartrace.id/trace/CT-PK-2026-000001",
        publishedAt: "2026-09-03T15:00:00Z",
        txHash: "0x8892a01bf718293c049182371948571928475910293847561029384756102938"
      },
      verification: {
        verifiedBy: "usr-rverifier",
        verifiedAt: "2026-09-03T14:30:00Z",
        status: "APPROVED",
        remarks: "Sensory cupping SCA 86.50 (Specialty Tier). Mass balance kemasan 504 kantong terverifikasi. Publikasikan Digital Product Passport Consumer QR.",
        txHash: "0x8892a01bf718293c049182371948571928475910293847561029384756102938"
      }
    }
  ],

  // Pre-calculated verified indexes for the demo lot
  calculatedIndexes: {
    cci: {
      totalScore: 82.4,
      farmerSubscore: 83.5,
      processorSubscore: 81.8,
      tier: "Very High Circularity",
      tierColor: "#15803d",
      tierGrade: "A+",
      farmerContribution: 29.2,
      processorContribution: 53.2
    },
    csdi: {
      totalScore: 78.6,
      envSubscore: 84.5,
      econSubscore: 76.2,
      socSubscore: 72.8,
      tier: "High Sustainability",
      tierColor: "#16a34a",
      tierGrade: "Tier 2 (Progressive)"
    }
  }
};
