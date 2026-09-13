/**
 * CIRCULARTRACE - Database & Reactive State Store
 * Manages all relational data entities in memory and LocalStorage:
 * Lots, Genealogies, Organizations, Users, Verifications, Documents, and Audit Logs.
 */

class CircularTraceDatabase {
  constructor() {
    this.storageKey = 'circularTrace_db_v4';
    this.currentUser = null;
    this.subscribers = [];
    this.init();
  }

  init() {
    const saved = localStorage.getItem(this.storageKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        this.data = parsed;
      } catch (e) {
        console.warn('Failed to parse saved DB, seeding fresh data', e);
        this.resetToSeed();
      }
    } else {
      this.resetToSeed();
    }

    // Default active user is Principal Admin for instant exploration
    const savedUser = localStorage.getItem('circularTrace_activeUser');
    if (savedUser) {
      try {
        this.currentUser = JSON.parse(savedUser);
      } catch (e) {
        this.currentUser = this.data.users.find(u => u.role === 'PRINCIPAL_ADMIN') || this.data.users[0];
      }
    } else {
      this.currentUser = this.data.users.find(u => u.role === 'PRINCIPAL_ADMIN') || this.data.users[0];
    }
    this.migrateLegacyUrls();
  }

  resetToSeed() {
    this.data = JSON.parse(JSON.stringify(window.CIRCULARTRACE_SEED));
    this.data.auditLogs = this.data.auditLogs || [];
    this.data.marketplaceListings = this.data.marketplaceListings || { cherry: [], greenBean: [], roasted: [] };
    this.data.cupBatches = this.data.cupBatches || [];
    this.data.notifications = [
      { id: 'notif-1', title: 'Verifikasi Panen', message: 'Lot CT-ID-SUMBAR-2026-000001 berhasil diverifikasi dengan Brix 21.5 °Bx.', time: '2026-08-01T14:15:00Z', read: false },
      { id: 'notif-2', title: 'Valorisasi Limbah Disetujui', message: 'Batch pengolahan madu Solok 350 kg cascara disetujui auditor.', time: '2026-08-20T16:30:00Z', read: false },
      { id: 'notif-3', title: 'Export QR Diterbitkan', message: 'Lot CT-GB-0001-SP lolos audit QA dan QR ekspor telah aktif.', time: '2026-08-28T10:00:00Z', read: false },
      { id: 'notif-4', title: 'Consumer Passport Aktif', message: 'Consumer QR Code CT-PK-2026-000001 telah dipublikasikan ke publik.', time: '2026-09-03T15:00:00Z', read: false }
    ];
    this.save();
  }

  save() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.data));
    this.notify();
  }

  subscribe(callback) {
    this.subscribers.push(callback);
  }

  notify() {
    this.subscribers.forEach(cb => {
      try { cb(this.data); } catch (e) { console.error(e); }
    });
  }

  // --- Auth & Session ---
  setCurrentUser(user) {
    this.currentUser = user;
    localStorage.setItem('circularTrace_activeUser', JSON.stringify(user));
    this.notify();
  }

  getCurrentUser() {
    return this.currentUser;
  }

  login(email, password) {
    const user = this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) return { success: false, message: 'Email tidak terdaftar' };
    if (user.password && user.password !== password) {
      return { success: false, message: 'Kata sandi tidak sesuai' };
    }
    if (!user.isActive) {
      return { success: false, message: 'Akun sedang menunggu persetujuan Principal Admin CircularTrace' };
    }
    this.setCurrentUser(user);
    this.logAudit('USER_LOGIN', 'USER', user.id, null, { email: user.email, role: user.role });
    return { success: true, user };
  }

  logout() {
    this.currentUser = null;
    localStorage.removeItem('circularTrace_activeUser');
    this.notify();
  }

  registerUser(userData) {
    const existing = this.data.users.find(u => u.email.toLowerCase() === userData.email.toLowerCase());
    if (existing) return { success: false, message: 'Email sudah terdaftar' };

    const newUser = {
      id: `usr-${Date.now()}`,
      userCode: `USR-${userData.role.substring(0, 3)}-${Math.floor(100 + Math.random() * 900)}`,
      email: userData.email,
      password: userData.password || 'password123',
      fullName: userData.fullName,
      role: userData.role,
      organizationId: userData.organizationId || this.data.organizations[0].id,
      isActive: false // Requires admin activation
    };

    this.data.users.push(newUser);
    this.save();
    this.logAudit('USER_REGISTERED', 'USER', newUser.id, null, newUser);
    return { success: true, user: newUser };
  }

  // --- Audit Trail ---
  logAudit(action, entityType, entityId, previousState, newState) {
    const log = {
      id: `audit-${Date.now()}-${Math.floor(Math.random()*1000)}`,
      action,
      entityType,
      entityId,
      userId: this.currentUser ? this.currentUser.id : 'SYSTEM',
      userRole: this.currentUser ? this.currentUser.role : 'SYSTEM',
      userName: this.currentUser ? this.currentUser.fullName : 'System Automation',
      previousState: previousState ? JSON.stringify(previousState) : null,
      newState: newState ? JSON.stringify(newState) : null,
      timestamp: new Date().toISOString()
    };
    this.data.auditLogs = this.data.auditLogs || [];
    this.data.auditLogs.unshift(log);
    if (this.data.auditLogs.length > 200) this.data.auditLogs.pop();
    this.save();
    return log;
  }

  // --- Lots & Genealogy Queries ---
  getAllLots() {
    return this.data.lots || [];
  }

  getLotById(id) {
    return this.data.lots.find(l => l.id === id || l.lotNumber === id);
  }

  getLotsByStage(stage) {
    return this.data.lots.filter(l => l.currentStage === stage);
  }

  getLotsByStatus(status) {
    return this.data.lots.filter(l => l.status === status);
  }

  getLotGenealogyTree(lotId) {
    const targetLot = this.getLotById(lotId);
    if (!targetLot) return null;

    // Traverse upwards to root
    const lineage = [targetLot];
    let curr = targetLot;
    while (curr && curr.parentLotId) {
      const parent = this.getLotById(curr.parentLotId);
      if (parent) {
        lineage.unshift(parent);
        curr = parent;
      } else {
        break;
      }
    }

    // Traverse downwards to find all children
    const findChildren = (parent) => {
      const children = this.data.lots.filter(l => l.parentLotId === parent.id);
      return children.map(c => ({
        ...c,
        children: findChildren(c)
      }));
    };

    return {
      rootLot: lineage[0],
      currentLot: targetLot,
      lineage,
      children: findChildren(targetLot)
    };
  }

  // --- Core CRUD Mutations ---
  createHarvestLot({ farmId, variety, cherryWeight, ripenessPct, harvestMethod, notes, photoUrl }) {
    const farm = this.data.farms.find(f => f.id === farmId) || this.data.farms[0];
    const lotCounter = this.data.lots.filter(l => l.lotType === 'CHERRY').length + 1;
    const padded = String(lotCounter).padStart(6, '0');
    const lotNumber = `CT-ID-SUMBAR-2026-${padded}`;

    const newLot = {
      id: `lot-ch-${Date.now()}`,
      lotNumber,
      lotType: "CHERRY",
      productName: `Ceri Kopi Arabika Petik Merah - ${farm.name}`,
      weightKg: parseFloat(cherryWeight),
      status: "RECORDED", // 🟠 Initial state
      currentStage: "FARM",
      organizationId: farm.organizationId,
      createdById: this.currentUser ? this.currentUser.id : 'usr-farmer',
      createdAt: new Date().toISOString(),
      harvestData: {
        farmId: farm.id,
        farmName: farm.name,
        village: farm.village,
        district: farm.district,
        harvestDate: new Date().toISOString().split('T')[0],
        variety: variety || farm.coffeeVariety,
        cherryWeight: parseFloat(cherryWeight),
        ripenessPct: parseFloat(ripenessPct) || 95,
        harvestMethod: harvestMethod || "Petik Merah Selektif",
        notes: notes || "Tercatat melalui aplikasi lapangan petani",
        photoUrl: photoUrl || ""
      }
    };

    this.data.lots.unshift(newLot);
    this.save();

    // Blockchain anchor
    if (window.BlockchainLedger) {
      window.BlockchainLedger.recordEvent({
        eventType: 'LOT_CREATED',
        lotId: newLot.lotNumber,
        actorId: newLot.createdById,
        actorRole: 'FARMER',
        payload: {
          lotNumber: newLot.lotNumber,
          weightKg: newLot.weightKg,
          farm: farm.name,
          variety: newLot.harvestData.variety
        },
        remarks: 'Panen ceri dicatat oleh Petani'
      });
    }

    this.logAudit('CREATE_LOT', 'LOT', newLot.id, null, newLot);
    return newLot;
  }

  verifyFarmerLot(lotId, { brixValue, bastNumber, remarks, status = 'APPROVED' }) {
    const lot = this.getLotById(lotId);
    if (!lot) return { success: false, message: 'Lot tidak ditemukan' };

    const prev = JSON.parse(JSON.stringify(lot));
    const newStatus = status === 'APPROVED' ? 'VERIFIED' : (status === 'REVISION' ? 'REVISION' : 'REJECTED');

    lot.status = newStatus;
    lot.verification = {
      verifiedBy: this.currentUser ? this.currentUser.id : 'usr-fverifier',
      verifiedAt: new Date().toISOString(),
      status: status,
      brixValue: parseFloat(brixValue) || 21.0,
      bastNumber: bastNumber || `BAST-${Date.now()}`,
      remarks: remarks || "Hasil uji refraktometer Brix dan penimbangan lolos syarat mutu."
    };

    if (window.BlockchainLedger && newStatus === 'VERIFIED') {
      const tx = window.BlockchainLedger.recordEvent({
        eventType: 'BRIX_VERIFIED',
        lotId: lot.lotNumber,
        actorId: lot.verification.verifiedBy,
        actorRole: 'FARMER_VERIFIER',
        payload: {
          lotNumber: lot.lotNumber,
          brixValue: lot.verification.brixValue,
          bastNumber: lot.verification.bastNumber,
          status: 'VERIFIED'
        },
        remarks: lot.verification.remarks
      });
      lot.verification.txHash = tx.txHash;
    }

    this.save();
    this.logAudit('VERIFY_FARMER_LOT', 'LOT', lot.id, prev, lot);
    return { success: true, lot };
  }

  createProcessingBatch({ inputLotId, method, methodName, outputGreenBeanWeight, wasteRecords, notes, fermentationHours, dryingMethod }) {
    const inputLot = this.getLotById(inputLotId);
    if (!inputLot) return { success: false, message: 'Input lot tidak ditemukan' };
    if (inputLot.status !== 'VERIFIED') {
      return { success: false, message: 'Input lot harus berstatus VERIFIED sebelum dapat diproses!' };
    }

    const counter = this.data.lots.filter(l => l.lotType === 'GREEN_BEAN').length + 1;
    const padded = String(counter).padStart(6, '0');
    const lotNumber = `CT-GB-2026-${padded}`;

    const cherryInputKg = inputLot.weightKg;
    const greenBeanKg = parseFloat(outputGreenBeanWeight) || (cherryInputKg * 0.185);

    // Compute balance
    const balanceResult = window.MassBalance 
      ? window.MassBalance.calculateProcessingBalance(cherryInputKg, greenBeanKg, wasteRecords)
      : { yieldPct: 18.5, valorizationRatePct: 80, isBalanced: true };

    const newGreenBeanLot = {
      id: `lot-gb-${Date.now()}`,
      lotNumber,
      parentLotId: inputLot.id,
      lotType: "GREEN_BEAN",
      productName: `Green Bean Arabika ${methodName || method} Process`,
      weightKg: greenBeanKg,
      status: "RECORDED", // 🟠
      currentStage: "PROCESSING",
      organizationId: this.data.organizations.find(o => o.type === 'PROCESSOR_FACILITY')?.id || 'org-02',
      createdById: this.currentUser ? this.currentUser.id : 'usr-proc',
      createdAt: new Date().toISOString(),
      processingData: {
        batchNumber: `CT-PR-2026-${padded}`,
        method: method || "HONEY",
        methodName: methodName || "Honey Process",
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        inputCherryWeight: cherryInputKg,
        outputGreenBeanWeight: greenBeanKg,
        waterUsedLiters: 400,
        energyUsedKwh: 15,
        fermentationHours: parseInt(fermentationHours, 10) || 48,
        dryingMethod: dryingMethod || "Solar Dome + Raised Beds",
        finalMoisturePct: 11.5,
        notes: notes || "Batch pengolahan sirkular"
      },
      wasteData: wasteRecords || [],
      materialBalance: balanceResult
    };

    this.data.lots.unshift(newGreenBeanLot);
    this.save();

    if (window.BlockchainLedger) {
      window.BlockchainLedger.recordEvent({
        eventType: 'PROCESSING_RECORDED',
        lotId: newGreenBeanLot.lotNumber,
        actorId: newGreenBeanLot.createdById,
        actorRole: 'PROCESSOR',
        payload: {
          lotNumber: newGreenBeanLot.lotNumber,
          inputCherryLot: inputLot.lotNumber,
          method: newGreenBeanLot.processingData.methodName,
          greenBeanWeightKg: greenBeanKg,
          wasteValorizedKg: balanceResult.byproductsValorizedKg
        },
        remarks: 'Batch pengolahan dicatat oleh Processor'
      });
    }

    this.logAudit('CREATE_PROCESSING_BATCH', 'LOT', newGreenBeanLot.id, null, newGreenBeanLot);
    return { success: true, lot: newGreenBeanLot };
  }

  verifyProcessorBatch(lotId, { remarks, status = 'APPROVED' }) {
    const lot = this.getLotById(lotId);
    if (!lot) return { success: false, message: 'Lot tidak ditemukan' };

    const prev = JSON.parse(JSON.stringify(lot));
    const newStatus = status === 'APPROVED' ? 'VERIFIED' : 'REJECTED';
    lot.status = newStatus;

    lot.verification = {
      verifiedBy: this.currentUser ? this.currentUser.id : 'usr-pverifier',
      verifiedAt: new Date().toISOString(),
      status: status,
      remarks: remarks || "Material balance dan valorisasi limbah telah diverifikasi sesuai standar sirkular."
    };

    if (window.BlockchainLedger && newStatus === 'VERIFIED') {
      const tx = window.BlockchainLedger.recordEvent({
        eventType: 'PROCESS_VERIFIED',
        lotId: lot.lotNumber,
        actorId: lot.verification.verifiedBy,
        actorRole: 'PROCESSOR_VERIFIER',
        payload: {
          lotNumber: lot.lotNumber,
          yieldPct: lot.materialBalance ? lot.materialBalance.greenBeanYieldPct : 18.5,
          valorizationPct: lot.materialBalance ? lot.materialBalance.valorizationRatePct : 100,
          status: 'VERIFIED'
        },
        remarks: lot.verification.remarks
      });
      lot.verification.txHash = tx.txHash;
    }

    this.save();
    this.logAudit('VERIFY_PROCESSOR_BATCH', 'LOT', lot.id, prev, lot);
    return { success: true, lot };
  }

  createWarehouseAllocation({ inputLotId, specialtyWeight, lowGradeWeight, rejectWeight, moisturePct, defectCount, documents }) {
    const inputLot = this.getLotById(inputLotId);
    if (!inputLot) return { success: false, message: 'Green bean lot tidak ditemukan' };
    if (inputLot.status !== 'VERIFIED') {
      return { success: false, message: 'Green bean lot harus VERIFIED sebelum alokasi gudang!' };
    }

    const spKg = parseFloat(specialtyWeight) || 0;
    const lgKg = parseFloat(lowGradeWeight) || 0;
    const rjKg = parseFloat(rejectWeight) || 0;

    const allocValidation = window.MassBalance 
      ? window.MassBalance.calculateWarehouseAllocation(inputLot.weightKg, spKg, lgKg, rjKg)
      : { isBalanced: true };

    const baseLotNumber = inputLot.lotNumber;
    const specialtyLotNumber = `${baseLotNumber}-SP`;

    const specialtyLot = {
      id: `lot-sp-${Date.now()}`,
      lotNumber: specialtyLotNumber,
      parentLotId: inputLot.id,
      lotType: "SPECIALTY_GREEN_BEAN",
      productName: `Specialty Arabika Grade 1 (${inputLot.productName})`,
      weightKg: spKg,
      status: "RECORDED", // 🟠
      currentStage: "WAREHOUSE",
      organizationId: 'org-03',
      createdById: this.currentUser ? this.currentUser.id : 'usr-wh',
      createdAt: new Date().toISOString(),
      allocationData: {
        totalInputGreenBeanKg: inputLot.weightKg,
        specialtyWeightKg: spKg,
        lowGradeWeightKg: lgKg,
        rejectWeightKg: rjKg,
        moisturePct: parseFloat(moisturePct) || 11.2,
        defectCount: parseInt(defectCount, 10) || 4,
        screenSize: "16-18"
      },
      exportDocuments: documents || [
        {
          id: `doc-${Date.now()}`,
          type: "CERTIFICATE_OF_ORIGIN",
          title: "Surat Keterangan Asal (Form ICO)",
          docNumber: `ICO-EXP-${Math.floor(1000 + Math.random()*9000)}`,
          issuer: "Dinas Perindag Sumbar",
          issueDate: new Date().toISOString().split('T')[0],
          fileHash: "0x" + Math.random().toString(16).substring(2) + Math.random().toString(16).substring(2),
          verified: true
        }
      ]
    };

    this.data.lots.unshift(specialtyLot);
    this.save();

    if (window.BlockchainLedger) {
      window.BlockchainLedger.recordEvent({
        eventType: 'WAREHOUSE_ALLOCATED',
        lotId: specialtyLot.lotNumber,
        actorId: specialtyLot.createdById,
        actorRole: 'WAREHOUSE_EXPORTER',
        payload: {
          lotNumber: specialtyLot.lotNumber,
          specialtyWeightKg: spKg,
          defectCount: defectCount,
          isBalanced: allocValidation.isBalanced
        },
        remarks: 'Alokasi grade green bean gudang'
      });
    }

    this.logAudit('CREATE_WAREHOUSE_ALLOCATION', 'LOT', specialtyLot.id, null, specialtyLot);
    return { success: true, lot: specialtyLot };
  }

  verifyWarehouseExport(lotId, { remarks, status = 'APPROVED' }) {
    const lot = this.getLotById(lotId);
    if (!lot) return { success: false, message: 'Lot tidak ditemukan' };

    const prev = JSON.parse(JSON.stringify(lot));
    const newStatus = status === 'APPROVED' ? 'PUBLISHED' : 'REJECTED'; // 🔵 Publish Export QR!
    lot.status = newStatus;

    lot.exportQr = {
      qrCodeId: `QR-EXP-${Date.now()}`,
      publicUrl: this.generateQrUrl(lot.lotNumber, 'EXPORT'),
      publishedAt: new Date().toISOString()
    };

    lot.verification = {
      verifiedBy: this.currentUser ? this.currentUser.id : 'usr-wqa',
      verifiedAt: new Date().toISOString(),
      status: status,
      remarks: remarks || "Mutu fisik Specialty dan kelengkapan dokumen ekspor telah diaudit. QR Ekspor diterbitkan."
    };

    if (window.BlockchainLedger && newStatus === 'PUBLISHED') {
      const tx = window.BlockchainLedger.recordEvent({
        eventType: 'EXPORT_PUBLISHED',
        lotId: lot.lotNumber,
        actorId: lot.verification.verifiedBy,
        actorRole: 'WAREHOUSE_QA_VERIFIER',
        payload: {
          lotNumber: lot.lotNumber,
          exportQrUrl: lot.exportQr.publicUrl,
          status: 'PUBLISHED_FOR_EXPORT'
        },
        remarks: lot.verification.remarks
      });
      lot.exportQr.txHash = tx.txHash;
      lot.verification.txHash = tx.txHash;
    }

    this.save();
    this.logAudit('VERIFY_WAREHOUSE_EXPORT', 'LOT', lot.id, prev, lot);
    return { success: true, lot };
  }

  createRoastBatch({ inputLotId, machine, chargeWeightKg, chargeTempC, roastDurationMin, roastLevel, finalRoastedWeightKg, packSizeGrams, numberOfPacks, flavorNotes, cuppingScore }) {
    const inputLot = this.getLotById(inputLotId);
    if (!inputLot) return { success: false, message: 'Specialty lot tidak ditemukan' };

    const greenBeanKg = parseFloat(chargeWeightKg) || inputLot.weightKg;
    const roastedKg = parseFloat(finalRoastedWeightKg) || (greenBeanKg * 0.84);
    const pSize = parseInt(packSizeGrams, 10) || 250;
    const pCount = parseInt(numberOfPacks, 10) || Math.floor((roastedKg * 1000) / pSize);

    const counter = this.data.lots.filter(l => l.lotType === 'PACKAGED_PRODUCT').length + 1;
    const padded = String(counter).padStart(6, '0');
    const lotNumber = `CT-PK-2026-${padded}`;

    const newPackLot = {
      id: `lot-pk-${Date.now()}`,
      lotNumber,
      parentLotId: inputLot.id,
      lotType: "PACKAGED_PRODUCT",
      productName: `Artisan Roasted Coffee (${roastLevel || 'Medium Light'}) - ${inputLot.productName}`,
      weightKg: roastedKg,
      status: "RECORDED", // 🟠
      currentStage: "PACKAGING",
      organizationId: 'org-04',
      createdById: this.currentUser ? this.currentUser.id : 'usr-roast',
      createdAt: new Date().toISOString(),
      roastData: {
        roastBatchNumber: `CT-RB-2026-${padded}`,
        machine: machine || "Specialty Roaster 6kg",
        roasterMaster: this.currentUser ? this.currentUser.fullName : "Head Roaster",
        chargeWeightKg: greenBeanKg,
        chargeTempC: parseFloat(chargeTempC) || 200,
        dropTempC: 212.0,
        roastDurationMin: parseFloat(roastDurationMin) || 12.0,
        firstCrackTimeMin: 9.0,
        roastLevel: roastLevel || "Medium Light",
        finalRoastedWeightKg: roastedKg,
        roastYieldPct: window.CalculationEngine
          ? window.CalculationEngine.yieldCalculator.calculateRoastingYield(greenBeanKg, roastedKg).yieldPct
          : Math.round((roastedKg / greenBeanKg) * 1000) / 10
      },
      packagingData: {
        packBatchNumber: `CT-PK-2026-${padded}`,
        packSizeGrams: pSize,
        numberOfPacks: pCount,
        totalWeightKg: (pSize * pCount) / 1000,
        packagingType: "Recyclable Valve Pouch",
        bestBeforeDate: "2027-09-01",
        roastedDate: new Date().toISOString().split('T')[0]
      },
      sensoryProfile: {
        aromaScore: 8.8,
        acidityScore: 8.5,
        sweetnessScore: 8.7,
        bodyScore: 8.4,
        aftertasteScore: 8.3,
        balanceScore: 8.5,
        cuppingScoreTotal: parseFloat(cuppingScore) || 86.5,
        flavorNotes: flavorNotes || ["Caramel", "Citrus", "Chocolate", "Honey"],
        qGrader: "Certified Q-Grader"
      }
    };

    this.data.lots.unshift(newPackLot);
    this.save();

    if (window.BlockchainLedger) {
      window.BlockchainLedger.recordEvent({
        eventType: 'ROASTING_PACKAGED',
        lotId: newPackLot.lotNumber,
        actorId: newPackLot.createdById,
        actorRole: 'ROASTERY',
        payload: {
          lotNumber: newPackLot.lotNumber,
          roastedWeightKg: roastedKg,
          pouchCount: pCount,
          roastLevel: roastLevel
        },
        remarks: 'Batch sangrai dan kemasan dicatat oleh Roastery'
      });
    }

    this.logAudit('CREATE_ROAST_PACK_BATCH', 'LOT', newPackLot.id, null, newPackLot);
    return { success: true, lot: newPackLot };
  }

  verifyRoasteryProduct(lotId, { cuppingScore, remarks, status = 'APPROVED' }) {
    const lot = this.getLotById(lotId);
    if (!lot) return { success: false, message: 'Lot tidak ditemukan' };

    const prev = JSON.parse(JSON.stringify(lot));
    const newStatus = status === 'APPROVED' ? 'PUBLISHED' : 'REJECTED'; // 🔵
    lot.status = newStatus;

    if (cuppingScore && lot.sensoryProfile) {
      lot.sensoryProfile.cuppingScoreTotal = parseFloat(cuppingScore);
    }

    lot.consumerQr = {
      qrCodeId: `QR-CNS-${Date.now()}`,
      publicUrl: this.generateQrUrl(lot.lotNumber, 'CONSUMER'),
      publishedAt: new Date().toISOString()
    };

    lot.verification = {
      verifiedBy: this.currentUser ? this.currentUser.id : 'usr-rverifier',
      verifiedAt: new Date().toISOString(),
      status: status,
      remarks: remarks || "Profil sensori cupping dan mass balance kemasan tervalidasi. Consumer Passport QR Diterbitkan."
    };

    if (window.BlockchainLedger && newStatus === 'PUBLISHED') {
      const tx = window.BlockchainLedger.recordEvent({
        eventType: 'CONSUMER_QR_PUBLISHED',
        lotId: lot.lotNumber,
        actorId: lot.verification.verifiedBy,
        actorRole: 'ROASTERY_VERIFIER',
        payload: {
          lotNumber: lot.lotNumber,
          consumerTraceUrl: lot.consumerQr.publicUrl,
          cuppingScore: lot.sensoryProfile ? lot.sensoryProfile.cuppingScoreTotal : 86.5,
          status: 'PUBLISHED_CONSUMER_PASSPORT'
        },
        remarks: lot.verification.remarks
      });
      lot.consumerQr.txHash = tx.txHash;
      lot.verification.txHash = tx.txHash;
    }

    this.save();
    this.logAudit('VERIFY_ROASTERY_PRODUCT', 'LOT', lot.id, prev, lot);
    return { success: true, lot };
  }

  // --- Admin Operations ---
  createOrganization(org) {
    const newOrg = {
      ...org,
      id: `org-${Date.now()}`,
      blockchainAccountId: "0x" + Math.random().toString(16).substring(2, 42),
      isActive: true
    };
    this.data.organizations.push(newOrg);
    this.save();
    this.logAudit('CREATE_ORGANIZATION', 'ORGANIZATION', newOrg.id, null, newOrg);
    return newOrg;
  }

  toggleUserStatus(userId) {
    const user = this.data.users.find(u => u.id === userId);
    if (user) {
      const prev = user.isActive;
      user.isActive = !prev;
      this.save();
      this.logAudit('TOGGLE_USER_STATUS', 'USER', user.id, { isActive: prev }, { isActive: user.isActive });
      return user;
    }
    return null;
  }

  // --- QR Code Base URL Configuration & Migration ---
  migrateLegacyUrls() {
    let changed = false;
    const baseUrl = this.getQrBaseUrl() || 'http://192.168.14.78:3000';
    const cleanBase = baseUrl.replace(/\/$/, '');

    if (this.data.cupBatches && Array.isArray(this.data.cupBatches)) {
      this.data.cupBatches.forEach(b => {
        if (!b.publicTraceUrl || b.publicTraceUrl.includes('circulartrace.id')) {
          b.publicTraceUrl = `${cleanBase}/#cup/${encodeURIComponent(b.cupCode)}`;
          changed = true;
        }
      });
    }

    if (this.data.lots && Array.isArray(this.data.lots)) {
      this.data.lots.forEach(lot => {
        if (lot.exportQr && lot.exportQr.publicUrl && lot.exportQr.publicUrl.includes('circulartrace.id')) {
          lot.exportQr.publicUrl = `${cleanBase}/#export/${encodeURIComponent(lot.lotNumber)}`;
          changed = true;
        }
        if (lot.consumerQr && lot.consumerQr.publicUrl && lot.consumerQr.publicUrl.includes('circulartrace.id')) {
          lot.consumerQr.publicUrl = `${cleanBase}/#trace/${encodeURIComponent(lot.lotNumber)}`;
          changed = true;
        }
      });
    }

    if (changed) {
      this.save();
    }
  }

  getQrBaseUrl() {
    if (this.data.systemSettings && this.data.systemSettings.qrBaseUrl) {
      return this.data.systemSettings.qrBaseUrl;
    }
    if (window.CircularTraceNetwork && window.CircularTraceNetwork.lanUrl) {
      return window.CircularTraceNetwork.lanUrl;
    }
    // Auto-detect current protocol and host if running on web server
    if (window.location && window.location.origin && window.location.origin !== 'null' && window.location.protocol.startsWith('http')) {
      const hostname = window.location.hostname;
      // If accessed via localhost/127.0.0.1, use LAN IP so that mobile devices scanning the QR can open it
      if (hostname === 'localhost' || hostname === '127.0.0.1') {
        const port = window.location.port ? `:${window.location.port}` : '';
        const lan = (window.CircularTraceNetwork && window.CircularTraceNetwork.lanIp) || '192.168.14.78';
        return `http://${lan}${port}`;
      }
      const path = window.location.pathname.replace(/\/index\.html$/i, '').replace(/\/$/, '');
      return `${window.location.origin}${path}`;
    }
    return 'http://192.168.14.78:3000';
  }

  setQrBaseUrl(newBaseUrl) {
    this.data.systemSettings = this.data.systemSettings || {};
    this.data.systemSettings.qrBaseUrl = (newBaseUrl || '').trim();
    this.save();
    this.logAudit('UPDATE_QR_BASE_URL', 'SYSTEM', 'SETTINGS', null, { qrBaseUrl: this.data.systemSettings.qrBaseUrl });
    this.migrateLegacyUrls();
    return this.data.systemSettings.qrBaseUrl;
  }

  generateQrUrl(lotNumber, type = 'CONSUMER') {
    const baseUrl = this.getQrBaseUrl() || 'http://192.168.14.78:3000';
    const cleanLot = encodeURIComponent(lotNumber || '');
    const cleanBase = baseUrl.replace(/\/$/, '');

    if (type === 'EXPORT' || cleanLot.startsWith('CT-GB')) {
      return `${cleanBase}/#export/${cleanLot}`;
    }
    if (type === 'CUP' || cleanLot.startsWith('CT-CUP')) {
      return `${cleanBase}/#cup/${cleanLot}`;
    }
    return `${cleanBase}/#trace/${cleanLot}`;
  }

  // ==========================================
  // 4-TIER SUPPLY CHAIN & MARKETPLACE METHODS
  // ==========================================

  getFarmsByFarmer(farmerId) {
    this.data.farms = this.data.farms || [];
    if (!farmerId) return this.data.farms;
    return this.data.farms.filter(f => f.farmerId === farmerId || !f.farmerId);
  }

  createFarm(farmData) {
    const user = this.currentUser || this.data.users[0];
    const newFarm = {
      id: "frm-" + Date.now(),
      farmCode: "FRM-" + Math.floor(1000 + Math.random() * 9000),
      name: farmData.name || "Kebun Kopi Baru",
      farmerId: user.id,
      farmerName: user.fullName,
      organizationId: user.organizationId || "org-01",
      village: farmData.village || "Aie Dingin",
      district: farmData.district || "Solok",
      province: farmData.province || "Sumatera Barat",
      country: "Indonesia",
      farmAreaHa: parseFloat(farmData.farmAreaHa) || 1.5,
      coffeeVariety: farmData.coffeeVariety || "Arabika Typica",
      altitudeMasl: parseInt(farmData.altitudeMasl) || 1400,
      plantingYear: parseInt(farmData.plantingYear) || 2018,
      shadeSystem: farmData.shadeSystem || "Agroforestri Multi-strata",
      certifications: ["Organic", "EUDR Verified"],
      latitude: parseFloat(farmData.latitude) || -0.9823,
      longitude: parseFloat(farmData.longitude) || 100.7231,
      polygon: [
        [-0.98150, 100.72180],
        [-0.98120, 100.72450],
        [-0.98320, 100.72520],
        [-0.98380, 100.72240],
        [-0.98150, 100.72180]
      ]
    };
    this.data.farms = this.data.farms || [];
    this.data.farms.push(newFarm);
    this.save();
    this.logAudit('CREATE_FARM', 'FARM', newFarm.id, null, newFarm);
    return newFarm;
  }

  createCherryHarvestAndList({ farmId, variety, cherryWeight, ripenessPct, brixValue, harvestMethod, notes, pricePerKg }) {
    const user = this.currentUser || this.data.users[0];
    const farm = (this.data.farms || []).find(f => f.id === farmId) || this.data.farms[0];
    const counter = (this.data.lots || []).filter(l => l.lotType === 'CHERRY').length + 1;
    const padded = String(counter).padStart(6, '0');
    const lotNumber = "CT-CH-2026-" + padded;

    const brix = parseFloat(brixValue) || 21.5;
    const weight = parseFloat(cherryWeight) || 500;
    const price = parseFloat(pricePerKg) || 15000;

    const newLot = {
      id: "lot-ch-" + Date.now(),
      lotNumber,
      lotType: "CHERRY",
      productName: "Ceri Kopi Arabika Petik Merah - " + (farm ? farm.name : "Kebun Rakyat"),
      weightKg: weight,
      status: "VERIFIED",
      currentStage: "FARM",
      organizationId: farm ? farm.organizationId : "org-01",
      createdById: user.id,
      createdAt: new Date().toISOString(),
      harvestData: {
        farmId: farm ? farm.id : "frm-01",
        farmName: farm ? farm.name : "Kebun Kopi",
        farmerName: user.fullName,
        village: farm ? farm.village + ", " + farm.district : "Solok",
        altitudeMasl: farm ? farm.altitudeMasl : 1400,
        harvestDate: new Date().toISOString().split('T')[0],
        variety: variety || (farm ? farm.coffeeVariety : "Arabika Typica"),
        cherryWeight: weight,
        ripenessPct: parseFloat(ripenessPct) || 95,
        brixValue: brix,
        harvestMethod: harvestMethod || "Petik Merah Selektif 100%",
        photoUrl: "",
        notes: notes || "Tercatat dan otomatis terverifikasi via Handover B2B"
      },
      isMarketplaceAvailable: true,
      marketplacePricePerKg: price
    };

    this.data.lots = this.data.lots || [];
    this.data.lots.unshift(newLot);

    // Add to marketplace
    this.data.marketplaceListings = this.data.marketplaceListings || { cherry: [], greenBean: [], roasted: [] };
    this.data.marketplaceListings.cherry = this.data.marketplaceListings.cherry || [];
    this.data.marketplaceListings.cherry.unshift({
      id: "mkt-ch-" + Date.now(),
      lotId: newLot.id,
      lotNumber: newLot.lotNumber,
      title: newLot.productName,
      farmerName: user.fullName,
      farmName: (farm ? farm.name : "Kebun") + " (" + (farm ? farm.altitudeMasl : 1400) + " mdpl)",
      variety: newLot.harvestData.variety,
      availableWeightKg: weight,
      pricePerKg: price,
      brix: brix,
      status: "AVAILABLE",
      createdAt: new Date().toISOString().split('T')[0]
    });

    if (window.BlockchainLedger) {
      window.BlockchainLedger.recordEvent({
        eventType: 'LOT_CREATED',
        lotId: newLot.lotNumber,
        actorId: user.id,
        actorRole: 'FARMER',
        payload: {
          lotNumber: newLot.lotNumber,
          weightKg: weight,
          farm: farm ? farm.name : "Kebun",
          variety: newLot.harvestData.variety,
          brix: brix
        },
        remarks: 'Panen ceri dicatat dan ditawarkan ke Cherry Marketplace'
      });
    }

    this.save();
    this.logAudit('CREATE_CHERRY_LOT', 'LOT', newLot.id, null, newLot);
    return newLot;
  }

  buyCherryLot(listingId) {
    const user = this.currentUser || this.data.users.find(u => u.role === 'PROCESSOR');
    this.data.marketplaceListings = this.data.marketplaceListings || { cherry: [], greenBean: [], roasted: [] };
    const listing = (this.data.marketplaceListings.cherry || []).find(l => l.id === listingId);
    if (!listing) return { success: false, message: 'Listing ceri tidak ditemukan' };
    if (listing.status !== 'AVAILABLE') return { success: false, message: 'Listing ceri sudah dibeli' };

    listing.status = 'PURCHASED';
    listing.buyerId = user.id;
    listing.buyerName = user.fullName;
    listing.purchasedAt = new Date().toISOString();

    const lot = this.getLotById(listing.lotId);
    if (lot) {
      lot.processorOwnerId = user.id;
      lot.processorOrganizationId = user.organizationId;
      lot.status = 'VERIFIED';
    }

    if (window.BlockchainLedger && lot) {
      window.BlockchainLedger.recordEvent({
        eventType: 'CHERRY_PURCHASED_BY_PROCESSOR',
        lotId: lot.lotNumber,
        actorId: user.id,
        actorRole: 'PROCESSOR',
        payload: {
          lotNumber: lot.lotNumber,
          boughtBy: user.fullName,
          weightKg: listing.availableWeightKg,
          pricePerKg: listing.pricePerKg
        },
        remarks: 'Lot ceri dibeli oleh Pengolah Kopi via B2B Marketplace'
      });
    }

    this.save();
    this.logAudit('BUY_CHERRY_LOT', 'MARKETPLACE', listing.id, null, listing);
    return { success: true, listing, lot };
  }

  processGreenBeanFromCherry({ inputCherryLotId, method, methodName, greenBeanWeightKg, fermentationHours, fermentationTempC, dryingMethod, dryingDays, moisturePct, screenSize, defectCount, wasteValorizationNotes, pricePerKg }) {
    const user = this.currentUser || this.data.users.find(u => u.role === 'PROCESSOR');
    const inputLot = this.getLotById(inputCherryLotId);
    if (!inputLot) return { success: false, message: 'Lot ceri tidak ditemukan' };

    const counter = (this.data.lots || []).filter(l => l.lotType === 'GREEN_BEAN').length + 1;
    const padded = String(counter).padStart(6, '0');
    const lotNumber = "CT-GB-2026-" + padded;

    const cherryInputKg = inputLot.weightKg || 1000;
    const gbWeight = parseFloat(greenBeanWeightKg) || (cherryInputKg * 0.185);
    const yieldPct = parseFloat(((gbWeight / cherryInputKg) * 100).toFixed(1));
    const price = parseFloat(pricePerKg) || 140000;

    const newGbLot = {
      id: "lot-gb-" + Date.now(),
      lotNumber,
      parentLotId: inputLot.id,
      lotType: "GREEN_BEAN",
      productName: "Green Bean Arabika " + (methodName || method) + " - " + (inputLot.harvestData?.farmName || "Kebun Petani"),
      weightKg: gbWeight,
      status: "VERIFIED",
      currentStage: "PROCESSING",
      organizationId: user.organizationId || "org-02",
      createdById: user.id,
      createdAt: new Date().toISOString(),
      processingData: {
        batchNumber: "CT-PR-2026-" + padded,
        method: method || "HONEY",
        methodName: methodName || (method + " Process"),
        startDate: new Date(Date.now() - 14*86400000).toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        inputCherryWeight: cherryInputKg,
        outputGreenBeanWeight: gbWeight,
        yieldPct: yieldPct,
        fermentationHours: parseFloat(fermentationHours) || 48,
        fermentationTempC: parseFloat(fermentationTempC) || 22.0,
        dryingMethod: dryingMethod || "Solar Dome + Raised Beds",
        dryingDays: parseInt(dryingDays) || 12,
        finalMoisturePct: parseFloat(moisturePct) || 11.2,
        screenSize: screenSize || "Screen 16-18 (Large)",
        defectCount: parseInt(defectCount) || 2,
        wasteValorizationNotes: wasteValorizationNotes || "Kulit kopi diolah jadi Cascara & kompos",
        originFarmer: inputLot.harvestData?.farmerName || "Petani",
        originFarm: inputLot.harvestData?.farmName || "Kebun Asal",
        originAltitude: inputLot.harvestData?.altitudeMasl || 1400,
        originVariety: inputLot.harvestData?.variety || "Arabika"
      },
      isMarketplaceAvailable: true,
      marketplacePricePerKg: price
    };

    this.data.lots = this.data.lots || [];
    this.data.lots.unshift(newGbLot);

    // List to Green Bean Marketplace
    this.data.marketplaceListings = this.data.marketplaceListings || { cherry: [], greenBean: [], roasted: [] };
    this.data.marketplaceListings.greenBean = this.data.marketplaceListings.greenBean || [];
    this.data.marketplaceListings.greenBean.unshift({
      id: "mkt-gb-" + Date.now(),
      lotId: newGbLot.id,
      lotNumber: newGbLot.lotNumber,
      title: newGbLot.productName,
      processorName: user.fullName,
      originFarm: (inputLot.harvestData?.farmerName || "Petani") + " (" + (inputLot.harvestData?.altitudeMasl || 1400) + " mdpl)",
      variety: inputLot.harvestData?.variety || "Arabika",
      processMethod: newGbLot.processingData.methodName,
      moisturePct: newGbLot.processingData.finalMoisturePct,
      screenSize: newGbLot.processingData.screenSize,
      availableWeightKg: gbWeight,
      pricePerKg: price,
      status: "AVAILABLE",
      createdAt: new Date().toISOString().split('T')[0]
    });

    if (window.BlockchainLedger) {
      window.BlockchainLedger.recordEvent({
        eventType: 'GREEN_BEAN_PROCESSED',
        lotId: newGbLot.lotNumber,
        actorId: user.id,
        actorRole: 'PROCESSOR',
        payload: {
          lotNumber: newGbLot.lotNumber,
          inputCherryLot: inputLot.lotNumber,
          greenBeanWeightKg: gbWeight,
          method: newGbLot.processingData.methodName,
          moisturePct: newGbLot.processingData.finalMoisturePct
        },
        remarks: 'Proses pascapanen selesai dan Green Bean ditawarkan ke Marketplace Roastery'
      });
    }

    this.save();
    this.logAudit('PROCESS_GREEN_BEAN', 'LOT', newGbLot.id, null, newGbLot);
    return { success: true, greenBeanLot: newGbLot };
  }

  buyGreenBeanLot(listingId) {
    const user = this.currentUser || this.data.users.find(u => u.role === 'ROASTERY');
    this.data.marketplaceListings = this.data.marketplaceListings || { cherry: [], greenBean: [], roasted: [] };
    const listing = (this.data.marketplaceListings.greenBean || []).find(l => l.id === listingId);
    if (!listing) return { success: false, message: 'Listing green bean tidak ditemukan' };
    if (listing.status !== 'AVAILABLE') return { success: false, message: 'Listing green bean sudah dibeli' };

    listing.status = 'PURCHASED';
    listing.buyerId = user.id;
    listing.buyerName = user.fullName;
    listing.purchasedAt = new Date().toISOString();

    const lot = this.getLotById(listing.lotId);
    if (lot) {
      lot.roasteryOwnerId = user.id;
      lot.roasteryOrganizationId = user.organizationId;
    }

    if (window.BlockchainLedger && lot) {
      window.BlockchainLedger.recordEvent({
        eventType: 'GREEN_BEAN_PURCHASED_BY_ROASTER',
        lotId: lot.lotNumber,
        actorId: user.id,
        actorRole: 'ROASTERY',
        payload: {
          lotNumber: lot.lotNumber,
          boughtBy: user.fullName,
          weightKg: listing.availableWeightKg,
          pricePerKg: listing.pricePerKg
        },
        remarks: 'Lot Green Bean dibeli oleh Roaster via B2B Marketplace'
      });
    }

    this.save();
    this.logAudit('BUY_GREEN_BEAN_LOT', 'MARKETPLACE', listing.id, null, listing);
    return { success: true, listing, lot };
  }

  createRoastBatchFromGreenBean({ inputGreenBeanLotId, roasterOperator, roastMachine, roastLevel, greenInputKg, roastedOutputKg, chargeTempC, dropTempC, firstCrackTimeMin, firstCrackTempC, totalRoastDurationMin, agtronScore, tastingNotes, bestBeforeDate, recommendedBrew, pricePerKg }) {
    const user = this.currentUser || this.data.users.find(u => u.role === 'ROASTERY');
    const inputLot = this.getLotById(inputGreenBeanLotId);
    if (!inputLot) return { success: false, message: 'Lot Green Bean tidak ditemukan' };

    const counter = (this.data.lots || []).filter(l => l.lotType === 'PACKAGED_PRODUCT').length + 1;
    const padded = String(counter).padStart(6, '0');
    const lotNumber = "CT-PK-2026-" + padded;

    const inKg = parseFloat(greenInputKg) || 100;
    const outKg = parseFloat(roastedOutputKg) || (inKg * 0.85);
    const weightLossPct = parseFloat((((inKg - outKg) / inKg) * 100).toFixed(1));
    const price = parseFloat(pricePerKg) || 280000;

    const newRoastedLot = {
      id: "lot-pkg-" + Date.now(),
      lotNumber,
      parentLotId: inputLot.id,
      lotType: "PACKAGED_PRODUCT",
      productName: "Roasted Bean " + (inputLot.productName || "Specialty Single Origin") + " - " + (roastLevel || "Medium Roast"),
      weightKg: outKg,
      status: "PUBLISHED",
      currentStage: "ROASTERY",
      organizationId: user.organizationId || "org-04",
      createdById: user.id,
      createdAt: new Date().toISOString(),
      roastingData: {
        roasterOperator: roasterOperator || user.fullName,
        roastMachine: roastMachine || "Giesen W6A Lab",
        roastBatchNumber: "RST-2026-" + padded,
        roastDate: new Date().toISOString().split('T')[0],
        greenInputKg: inKg,
        roastedOutputKg: outKg,
        weightLossPct: weightLossPct,
        chargeTempC: parseFloat(chargeTempC) || 198,
        dropTempC: parseFloat(dropTempC) || 209,
        firstCrackTimeMin: parseFloat(firstCrackTimeMin) || 8.9,
        firstCrackTempC: parseFloat(firstCrackTempC) || 196,
        totalRoastDurationMin: parseFloat(totalRoastDurationMin) || 10.8,
        agtronScore: parseFloat(agtronScore) || 68,
        roastLevel: roastLevel || "Medium-Light",
        tastingNotes: tastingNotes || "Citrus, Wild Honey, Caramel, Floral",
        bestBeforeDate: bestBeforeDate || new Date(Date.now() + 365*86400000).toISOString().split('T')[0],
        recommendedBrew: recommendedBrew || "V60 Pour Over, Aeropress, Espresso"
      },
      packagingData: {
        packBatchNumber: "PKG-2026-" + padded,
        packSizeGrams: 250,
        numberOfPacks: Math.floor((outKg * 1000) / 250),
        totalWeightKg: outKg
      },
      isMarketplaceAvailable: true,
      marketplacePricePerKg: price
    };

    this.data.lots = this.data.lots || [];
    this.data.lots.unshift(newRoastedLot);

    // List to Roasted Bean Marketplace
    this.data.marketplaceListings = this.data.marketplaceListings || { cherry: [], greenBean: [], roasted: [] };
    this.data.marketplaceListings.roasted = this.data.marketplaceListings.roasted || [];
    this.data.marketplaceListings.roasted.unshift({
      id: "mkt-rb-" + Date.now(),
      lotId: newRoastedLot.id,
      lotNumber: newRoastedLot.lotNumber,
      title: newRoastedLot.productName,
      roasterName: user.fullName,
      roasterOperator: newRoastedLot.roastingData.roasterOperator,
      originSummary: (inputLot.processingData?.originFarmer || "Petani") + " &bull; " + (inputLot.processingData?.methodName || "Specialty"),
      roastLevel: newRoastedLot.roastingData.roastLevel,
      tastingNotes: newRoastedLot.roastingData.tastingNotes,
      agtron: newRoastedLot.roastingData.agtronScore,
      roastDate: newRoastedLot.roastingData.roastDate,
      availableWeightKg: outKg,
      pricePerKg: price,
      status: "AVAILABLE",
      createdAt: new Date().toISOString().split('T')[0]
    });

    if (window.BlockchainLedger) {
      window.BlockchainLedger.recordEvent({
        eventType: 'ROASTING_COMPLETED',
        lotId: newRoastedLot.lotNumber,
        actorId: user.id,
        actorRole: 'ROASTERY',
        payload: {
          lotNumber: newRoastedLot.lotNumber,
          inputGreenBeanLot: inputLot.lotNumber,
          roastedWeightKg: outKg,
          roastLevel: newRoastedLot.roastingData.roastLevel,
          weightLossPct: weightLossPct,
          tastingNotes: newRoastedLot.roastingData.tastingNotes
        },
        remarks: 'Proses sangrai selesai dan ditawarkan ke Marketplace Kafe'
      });
    }

    this.save();
    this.logAudit('ROAST_COFFEE', 'LOT', newRoastedLot.id, null, newRoastedLot);
    return { success: true, roastedLot: newRoastedLot };
  }

  buyRoastedLot(listingId) {
    const user = this.currentUser || this.data.users.find(u => u.role === 'CAFE_OWNER');
    this.data.marketplaceListings = this.data.marketplaceListings || { cherry: [], greenBean: [], roasted: [] };
    const listing = (this.data.marketplaceListings.roasted || []).find(l => l.id === listingId);
    if (!listing) return { success: false, message: 'Listing roasted bean tidak ditemukan' };
    if (listing.status !== 'AVAILABLE') return { success: false, message: 'Listing sudah dibeli' };

    listing.status = 'PURCHASED';
    listing.buyerId = user.id;
    listing.buyerName = user.fullName;
    listing.purchasedAt = new Date().toISOString();

    const lot = this.getLotById(listing.lotId);
    if (lot) {
      lot.cafeOwnerId = user.id;
      lot.cafeOrganizationId = user.organizationId;
    }

    if (window.BlockchainLedger && lot) {
      window.BlockchainLedger.recordEvent({
        eventType: 'ROASTED_COFFEE_PURCHASED_BY_CAFE',
        lotId: lot.lotNumber,
        actorId: user.id,
        actorRole: 'CAFE_OWNER',
        payload: {
          lotNumber: lot.lotNumber,
          boughtBy: user.fullName,
          weightKg: listing.availableWeightKg,
          pricePerKg: listing.pricePerKg
        },
        remarks: 'Roasted Coffee dibeli oleh Pemilik Kafe via B2B Marketplace'
      });
    }

    this.save();
    this.logAudit('BUY_ROASTED_LOT', 'MARKETPLACE', listing.id, null, listing);
    return { success: true, listing, lot };
  }

  createCupBatch({ inputRoastedLotId, menuName, baristaName, brewMethod, cupCount, cupNotes }) {
    const user = this.currentUser || this.data.users.find(u => u.role === 'CAFE_OWNER');
    const roastedLot = this.getLotById(inputRoastedLotId);
    if (!roastedLot) return { success: false, message: 'Biji kopi sangrai tidak ditemukan' };

    const counter = (this.data.cupBatches || []).length + 1;
    const padded = String(counter).padStart(6, '0');
    const cupCode = "CT-CUP-2026-" + padded;

    // Resolve complete provenance back to root
    const genealogy = this.getLotGenealogyTree(roastedLot.id);
    const rootCherry = genealogy?.rootLot || this.data.lots.find(l => l.lotType === 'CHERRY');
    const greenBean = (genealogy?.lineage || []).find(l => l.lotType === 'GREEN_BEAN') || this.data.lots.find(l => l.lotType === 'GREEN_BEAN');

    const newCup = {
      id: "cup-" + Date.now(),
      cupCode,
      menuName: menuName || "Single Origin Specialty Coffee",
      cafeId: user.organizationId || "org-cafe-01",
      cafeName: user.fullName,
      baristaName: baristaName || "Barista On Duty",
      brewMethod: brewMethod || "V60 Pour Over",
      cupCount: parseInt(cupCount) || 50,
      brewDate: new Date().toISOString().split('T')[0],
      roastedLotId: roastedLot.id,
      roastedLotNumber: roastedLot.lotNumber,
      tastingNotes: roastedLot.roastingData?.tastingNotes || "Sweet, Fruity, Balanced",
      farmerName: rootCherry?.harvestData?.farmerName || "Pak Budi Santoso",
      farmName: (rootCherry?.harvestData?.farmName || "Kebun Lereng Talang") + " (" + (rootCherry?.harvestData?.altitudeMasl || 1450) + " mdpl)",
      processorName: greenBean?.processingData?.methodName || "Yellow Honey Process",
      roasterName: (roastedLot.roastingData?.roasterOperator || "Roaster") + " (" + (roastedLot.roastingData?.roastLevel || "Medium") + ")",
      cupNotes: cupNotes || "Diseduh segar dengan air suhu 92°C rasio 1:15.",
      publicTraceUrl: this.generateQrUrl(cupCode, 'CUP'),
      createdAt: new Date().toISOString()
    };

    this.data.cupBatches = this.data.cupBatches || [];
    this.data.cupBatches.unshift(newCup);

    if (window.BlockchainLedger) {
      window.BlockchainLedger.recordEvent({
        eventType: 'CUP_BARCODE_ISSUED',
        lotId: cupCode,
        actorId: user.id,
        actorRole: 'CAFE_OWNER',
        payload: {
          cupCode: cupCode,
          menuName: newCup.menuName,
          cafe: user.fullName,
          barista: newCup.baristaName,
          roastedLot: roastedLot.lotNumber,
          farmer: newCup.farmerName
        },
        remarks: 'Stiker Barcode / QR Cup Kopi diterbitkan untuk konsumen meja kafe'
      });
    }

    this.save();
    this.logAudit('CREATE_CUP_BATCH', 'CUP_BATCH', newCup.id, null, newCup);
    return { success: true, cupBatch: newCup };
  }

  getCupBatchByCode(code) {
    this.data.cupBatches = this.data.cupBatches || [];
    return this.data.cupBatches.find(c => c.cupCode === code || c.id === code);
  }

}


window.CircularTraceDB = new CircularTraceDatabase();
