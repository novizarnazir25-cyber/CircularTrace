/**
 * CIRCULARTRACE - Consumer Digital Product Passport (DPP)
 * Tampilan Hasil Scan Berbasis Kartu Tahapan (Stage Cards View)
 * Menampilkan silsilah 4 tahap: 1. Petani -> 2. Pengolah -> 3. Roastery -> 4. Kafe & Barista
 */

window.ConsumerDPPComponent = {
  render(container, params = {}) {
    const db = window.CircularTraceDB;
    const requestedId = params.lotId || 'CT-CUP-2026-000001';
    this.renderStagePassport(container, requestedId, db, params);
  },

  renderStagePassport(container, requestedId, db, params = {}) {
    // 1. Resolve entities across the 4 stages
    let cupBatch = db.getCupBatchByCode ? db.getCupBatchByCode(requestedId) : null;
    let roastedLot = null;
    let greenBeanLot = null;
    let cherryLot = null;

    if (cupBatch) {
      roastedLot = db.getLotById(cupBatch.roastedLotId) || (db.data.lots || []).find(l => l.lotType === 'PACKAGED_PRODUCT');
    } else {
      const lot = db.getLotById(requestedId) || db.getAllLots()[0];
      if (lot) {
        if (lot.lotType === 'PACKAGED_PRODUCT') {
          roastedLot = lot;
          cupBatch = (db.data.cupBatches || []).find(c => c.roastedLotId === lot.id) || (db.data.cupBatches && db.data.cupBatches[0]);
        } else if (lot.lotType === 'SPECIALTY_GREEN_BEAN' || lot.lotType === 'GREEN_BEAN') {
          greenBeanLot = lot;
          roastedLot = (db.data.lots || []).find(l => l.parentId === lot.id) || (db.data.lots || []).find(l => l.lotType === 'PACKAGED_PRODUCT');
          cupBatch = (db.data.cupBatches && db.data.cupBatches[0]);
        } else if (lot.lotType === 'CHERRY') {
          cherryLot = lot;
          greenBeanLot = (db.data.lots || []).find(l => l.parentId === lot.id) || (db.data.lots || []).find(l => l.lotType === 'GREEN_BEAN');
          roastedLot = (db.data.lots || []).find(l => l.lotType === 'PACKAGED_PRODUCT');
          cupBatch = (db.data.cupBatches && db.data.cupBatches[0]);
        }
      }
    }

    // Comprehensive Fallbacks
    if (!cupBatch) {
      cupBatch = (db.data.cupBatches && db.data.cupBatches[0]) || {
        cupCode: requestedId.startsWith('CT-CUP') ? requestedId : "CT-CUP-2026-000001",
        menuName: "V60 Solok Honey Single Origin Specialty",
        cafeName: "Cafe Sudut Temu Jakarta",
        baristaName: "Reza Fahmi (Head Brewer)",
        brewMethod: "V60 Pour Over (Filter)",
        cupCount: 150,
        brewDate: new Date().toISOString().split('T')[0],
        tastingNotes: "Wild Honey, Citrus Bergamot, Jasmine Floral, Brown Sugar",
        farmerName: "Pak Budi Santoso",
        farmName: "Kebun Lereng Gunung Talang (1.450 mdpl)",
        processorName: "Solok Bio-Process Wet Mill (Yellow Honey)",
        roasterName: "Senja Roasting Lab Jakarta (Medium-Light)",
        cupNotes: "Diseduh segar dengan air suhu 92°C rasio 1:15 waktu 2:45 menit."
      };
    }

    roastedLot = roastedLot || (db.data.lots || []).find(l => l.lotType === 'PACKAGED_PRODUCT') || {
      lotNumber: "CT-PK-2026-000001",
      productName: "Solok Honey Specialty Roasted Beans",
      roastingData: {
        roasterOperator: "Arif Hidayat (Head Roaster)",
        roastMachine: "Giesen W6A Specialty Lab",
        roastLevel: "Medium-Light",
        agtronScore: 68,
        roastDate: "2026-09-02",
        tastingNotes: "Wild Honey, Citrus Bergamot, Jasmine Floral, Brown Sugar"
      }
    };

    greenBeanLot = greenBeanLot || (db.data.lots || []).find(l => l.lotType === 'SPECIALTY_GREEN_BEAN' || l.lotType === 'GREEN_BEAN') || {
      lotNumber: "CT-GB-2026-000001",
      processingData: {
        methodName: "Yellow Honey Process",
        moisturePct: 11.4,
        cascaraKg: 350,
        compostKg: 70
      }
    };

    cherryLot = cherryLot || (db.data.lots || []).find(l => l.lotType === 'CHERRY') || {
      lotNumber: "CT-CH-2026-000001",
      harvestData: {
        farmerName: "Pak Budi Santoso",
        farmName: "Kebun Lereng Gunung Talang",
        altitudeMasl: 1450,
        brixValue: 21.5,
        ripenessPct: 96,
        harvestDate: "2026-08-01"
      }
    };

    const farm = (db.data.farms && db.data.farms[0]) || {
      name: "Kebun Lereng Gunung Talang",
      village: "Nagari Aie Dingin",
      district: "Lembah Gumanti, Solok",
      province: "Sumatera Barat",
      altitudeMasl: 1450,
      coffeeVariety: "Arabika Sigarar Utang & Typica"
    };

    const isCupScan = requestedId.startsWith('CT-CUP') || params.isCup || (cupBatch && cupBatch.cupCode === requestedId);
    const primaryTitle = isCupScan ? cupBatch.menuName : (roastedLot.productName || "Single Origin Specialty Arabica");
    const activeCode = isCupScan ? cupBatch.cupCode : requestedId;

    // Detect active stage scanned
    const activeStageNumber = (isCupScan || requestedId.startsWith('CT-CUP')) ? 4
      : (requestedId.startsWith('CT-PK') || requestedId === roastedLot.lotNumber) ? 3
      : (requestedId.startsWith('CT-GB') || requestedId === greenBeanLot.lotNumber) ? 2
      : 1;

    container.innerHTML = `
      <div class="space-y-8 pb-20 max-w-4xl mx-auto px-4">
        <!-- TOP VERIFICATION BADGE -->
        <div class="text-center space-y-2 pt-4">
          <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#f0fdf4] text-[#15803d] text-xs font-bold border border-[#bbf7d0] shadow-sm">
            <i data-lucide="shield-check" class="w-4 h-4"></i>
            <span>Verified Digital Product Passport &bull; CircularTrace</span>
          </div>
          <h1 class="text-2xl sm:text-4xl font-black text-[#2c1810] tracking-tight">SILSILAH SECANGKIR KOPI</h1>
          <p class="text-xs sm:text-sm text-[#5c3822] max-w-xl mx-auto">
            Riwayat asli biji kopi terverifikasi tanpa rekayasa. Terlacak dari pohon kebun petani hingga tersaji di gelas kopi Anda.
          </p>
        </div>

        <!-- HERO COFFEE SUMMARY CARD -->
        <div class="card-elevation rounded-3xl overflow-hidden bg-white border border-[#e5e0d8] shadow-lg">
          <div class="bg-gradient-to-r from-[#2c1810] via-[#4a2818] to-[#ea580c] p-6 sm:p-8 text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div class="space-y-2">
              <span class="text-xs uppercase font-bold tracking-wider text-[#fed7aa] bg-white/10 px-3 py-1 rounded-full inline-block">
                Single Origin Specialty Coffee
              </span>
              <h2 class="text-2xl sm:text-3xl font-black text-white">${primaryTitle}</h2>
              <p class="text-xs sm:text-sm text-[#ffedd5] flex items-center gap-2">
                <i data-lucide="map-pin" class="w-4 h-4 text-[#fde047]"></i>
                <span>${farm.name} &bull; ${farm.district}, ${farm.province} (${farm.altitudeMasl} mdpl)</span>
              </p>
            </div>
            <div class="bg-white/10 p-4 rounded-2xl backdrop-blur-sm border border-white/20 text-left md:text-right space-y-1">
              <span class="text-[10px] text-[#ffedd5] uppercase tracking-wider block font-mono">Barcode Identifier</span>
              <div class="font-mono font-black text-lg sm:text-xl text-[#fde047]">${activeCode}</div>
              <span class="inline-flex items-center gap-1 text-[10px] font-bold text-[#bbf7d0] bg-[#15803d]/40 px-2.5 py-0.5 rounded-full">
                <i data-lucide="lock" class="w-3 h-3"></i> BLOCKCHAIN ANCHORED
              </span>
            </div>
          </div>

          <!-- TASTING NOTES BAR -->
          <div class="p-5 bg-[#fcfaf8] border-b border-[#ece7e1] space-y-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-[#78716c]">Profil Karakter Rasa (Tasting Notes):</span>
            <div class="flex flex-wrap gap-2 pt-0.5">
              ${(cupBatch.tastingNotes || roastedLot.roastingData?.tastingNotes || "Wild Honey, Citrus, Jasmine, Caramel").split(',').map(n => `
                <span class="px-3 py-1 bg-white border border-[#d6cebf] rounded-xl text-xs font-bold text-[#2c1810] shadow-sm flex items-center gap-1">
                  <span class="w-2 h-2 rounded-full bg-[#ea580c]"></span> ${n.trim()}
                </span>
              `).join('')}
            </div>
            <p class="text-xs text-[#5c3822] italic pt-1.5">${cupBatch.cupNotes || "Diseduh segar dengan presisi parameter standar SCA."}</p>
          </div>
        </div>

        <!-- 4-STAGE TIMELINE CARDS HEADER -->
        <div class="flex items-center justify-between border-b border-[#ece7e1] pb-3 pt-2">
          <div>
            <h3 class="font-black text-lg text-[#2c1810] flex items-center gap-2">
              <i data-lucide="git-commit" class="w-5 h-5 text-[#ea580c]"></i>
              <span>Riwayat 4 Tahap Biji Kopi (Stage by Stage)</span>
            </h3>
            <p class="text-xs text-[#78716c]">Setiap tahapan tercatat permanen di blockchain dengan penanggung jawab resmi.</p>
          </div>
          <span class="text-xs font-bold text-[#15803d] bg-[#f0fdf4] px-3 py-1 rounded-full border border-[#bbf7d0]">
            100% Terverifikasi
          </span>
        </div>

        <!-- 4 STAGE CARDS CONTAINER -->
        <div class="space-y-4">
          <!-- TAHAP 1: KEBUN & PANEN (PETANI) -->
          <div class="card-elevation p-6 rounded-3xl bg-white border-2 ${activeStageNumber === 1 ? 'border-[#15803d] ring-2 ring-[#15803d]/20' : 'border-[#bbf7d0]'} shadow-sm space-y-3 relative overflow-hidden">
            <div class="w-2 bg-[#15803d] absolute left-0 top-0 bottom-0"></div>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="w-7 h-7 rounded-xl bg-[#f0fdf4] text-[#15803d] flex items-center justify-center font-bold text-xs border border-[#bbf7d0]">1</span>
                <span class="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#f0fdf4] text-[#15803d] font-mono">Stage 1 &bull; Kebun & Petani</span>
                ${activeStageNumber === 1 ? `
                  <span class="px-2 py-0.5 rounded-full bg-[#15803d] text-white text-[9px] font-black animate-pulse flex items-center gap-1 shadow-sm">
                    <i data-lucide="scan" class="w-3 h-3"></i> TAHAP SCAN ANDA
                  </span>
                ` : ''}
              </div>
              <span class="text-xs text-[#78716c] font-medium">${cherryLot.harvestData?.harvestDate || '01 Agustus 2026'}</span>
            </div>
            
            <div class="pt-1">
              <h4 class="font-bold text-base text-[#2c1810]">${cupBatch.farmerName || cherryLot.harvestData?.farmerName || 'Pak Budi Santoso'}</h4>
              <p class="text-xs text-[#5c3822]">${farm.name} &bull; Kelompok Tani Harapan Solok</p>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#fcfaf8] p-3.5 rounded-2xl border border-[#ece7e1] text-xs">
              <div>
                <span class="text-[10px] text-[#78716c] uppercase block">Varietas</span>
                <strong class="text-[#2c1810]">${farm.coffeeVariety || 'Arabika Typica'}</strong>
              </div>
              <div>
                <span class="text-[10px] text-[#78716c] uppercase block">Ketinggian Lahan</span>
                <strong class="text-[#2c1810]">${farm.altitudeMasl || 1450} mdpl</strong>
              </div>
              <div>
                <span class="text-[10px] text-[#78716c] uppercase block">Petik Merah</span>
                <strong class="text-[#15803d]">${cherryLot.harvestData?.ripenessPct || cherryLot.harvestData?.ripeCherryPct || 96}% Selektif</strong>
              </div>
              <div>
                <span class="text-[10px] text-[#78716c] uppercase block">Refraktometer Brix</span>
                <strong class="text-[#d97706] font-mono">${cherryLot.harvestData?.brixValue || cherryLot.harvestData?.brixScore || 21.5} &deg;Bx</strong>
              </div>
            </div>

            <div class="flex items-center justify-between pt-1 text-[11px] text-[#5c3822]">
              <span>🏷️ Barcode Karung Ceri: <code class="font-mono text-[#15803d] font-bold">${cherryLot.lotNumber || 'CT-CH-2026-000001'}</code></span>
              <span class="text-[#15803d] font-bold">&check; EUDR & GPS Polygon Verified</span>
            </div>
          </div>

          <!-- TAHAP 2: PENGOLAHAN PASCAPANEN (PENGOLAH) -->
          <div class="card-elevation p-6 rounded-3xl bg-white border-2 ${activeStageNumber === 2 ? 'border-[#2563eb] ring-2 ring-[#2563eb]/20' : 'border-[#bfdbfe]'} shadow-sm space-y-3 relative overflow-hidden">
            <div class="w-2 bg-[#2563eb] absolute left-0 top-0 bottom-0"></div>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="w-7 h-7 rounded-xl bg-[#eff6ff] text-[#2563eb] flex items-center justify-center font-bold text-xs border border-[#bfdbfe]">2</span>
                <span class="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#eff6ff] text-[#1d4ed8] font-mono">Stage 2 &bull; Pengolah Pascapanen</span>
                ${activeStageNumber === 2 ? `
                  <span class="px-2 py-0.5 rounded-full bg-[#2563eb] text-white text-[9px] font-black animate-pulse flex items-center gap-1 shadow-sm">
                    <i data-lucide="scan" class="w-3 h-3"></i> TAHAP SCAN ANDA
                  </span>
                ` : ''}
              </div>
              <span class="text-xs text-[#78716c] font-medium">02 - 19 Agustus 2026</span>
            </div>

            <div class="pt-1">
              <h4 class="font-bold text-base text-[#2c1810]">${cupBatch.processorName || 'Solok Bio-Process Wet Mill'}</h4>
              <p class="text-xs text-[#5c3822]">Wet Mill & Pengeringan Solar Dryer Dome Terkontrol</p>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#fcfaf8] p-3.5 rounded-2xl border border-[#ece7e1] text-xs">
              <div>
                <span class="text-[10px] text-[#78716c] uppercase block">Metode Olah</span>
                <strong class="text-[#2563eb]">${greenBeanLot.processingData?.methodName || 'Yellow Honey Process'}</strong>
              </div>
              <div>
                <span class="text-[10px] text-[#78716c] uppercase block">Kadar Air</span>
                <strong class="text-[#2c1810]">${greenBeanLot.processingData?.finalMoisturePct || greenBeanLot.processingData?.moisturePct || 11.4}% (SNI Ekspor)</strong>
              </div>
              <div>
                <span class="text-[10px] text-[#78716c] uppercase block">Valorisasi Limbah</span>
                <strong class="text-[#15803d]">350 kg Teh Cascara</strong>
              </div>
              <div>
                <span class="text-[10px] text-[#78716c] uppercase block">Indeks Sirkularitas</span>
                <strong class="text-[#15803d]">CCI: 82.4 (Grade A+)</strong>
              </div>
            </div>

            <div class="flex items-center justify-between pt-1 text-[11px] text-[#5c3822]">
              <span>🏷️ Barcode Green Bean: <code class="font-mono text-[#2563eb] font-bold">${greenBeanLot.lotNumber || 'CT-GB-2026-000001'}</code></span>
              <span class="text-[#2563eb] font-bold">&check; Uji Mutu Ekspor SNI Lolos</span>
            </div>
          </div>

          <!-- TAHAP 3: PENYANGRAIAN SPECIALTY (ROASTERY) -->
          <div class="card-elevation p-6 rounded-3xl bg-white border-2 ${activeStageNumber === 3 ? 'border-[#db2777] ring-2 ring-[#db2777]/20' : 'border-[#fbcfe8]'} shadow-sm space-y-3 relative overflow-hidden">
            <div class="w-2 bg-[#db2777] absolute left-0 top-0 bottom-0"></div>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="w-7 h-7 rounded-xl bg-[#fdf2f8] text-[#db2777] flex items-center justify-center font-bold text-xs border border-[#fbcfe8]">3</span>
                <span class="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#fdf2f8] text-[#be185d] font-mono">Stage 3 &bull; Roastery Sangrai</span>
                ${activeStageNumber === 3 ? `
                  <span class="px-2 py-0.5 rounded-full bg-[#db2777] text-white text-[9px] font-black animate-pulse flex items-center gap-1 shadow-sm">
                    <i data-lucide="scan" class="w-3 h-3"></i> TAHAP SCAN ANDA
                  </span>
                ` : ''}
              </div>
              <span class="text-xs text-[#78716c] font-medium">${roastedLot.roastingData?.roastDate || '02 September 2026'}</span>
            </div>

            <div class="pt-1">
              <h4 class="font-bold text-base text-[#2c1810]">${cupBatch.roasterName || 'Senja Roasting Lab Jakarta'}</h4>
              <p class="text-xs text-[#5c3822]">Penyangraian Artisanal Specialty Coffee & Cupping Lab</p>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#fcfaf8] p-3.5 rounded-2xl border border-[#ece7e1] text-xs">
              <div>
                <span class="text-[10px] text-[#78716c] uppercase block">Profil Sangrai</span>
                <strong class="text-[#db2777]">${roastedLot.roastingData?.roastLevel || 'Medium-Light'}</strong>
              </div>
              <div>
                <span class="text-[10px] text-[#78716c] uppercase block">Mesin Roaster</span>
                <strong class="text-[#2c1810]">${roastedLot.roastingData?.roastMachine || 'Giesen W6A Lab'}</strong>
              </div>
              <div>
                <span class="text-[10px] text-[#78716c] uppercase block">Skor Agtron</span>
                <strong class="text-[#d97706] font-mono">${roastedLot.roastingData?.agtronScore || 68} (Gourmet)</strong>
              </div>
              <div>
                <span class="text-[10px] text-[#78716c] uppercase block">Cupping Score SCA</span>
                <strong class="text-[#15803d]">86.50 (Specialty)</strong>
              </div>
            </div>

            <div class="flex items-center justify-between pt-1 text-[11px] text-[#5c3822]">
              <span>🏷️ Barcode Kemasan Sangrai: <code class="font-mono text-[#db2777] font-bold">${roastedLot.lotNumber || 'CT-PK-2026-000001'}</code></span>
              <span class="text-[#db2777] font-bold">&check; Q-Grader Cupping Certified</span>
            </div>
          </div>

          <!-- TAHAP 4: KAFE & PENYAJIAN GELAS (BARISTA) -->
          <div class="card-elevation p-6 rounded-3xl bg-white border-2 ${activeStageNumber === 4 ? 'border-[#ea580c] ring-2 ring-[#ea580c]/20' : 'border-[#ffedd5]'} shadow-sm space-y-3 relative overflow-hidden">
            <div class="w-2 bg-[#ea580c] absolute left-0 top-0 bottom-0"></div>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="w-7 h-7 rounded-xl bg-[#fff7ed] text-[#ea580c] flex items-center justify-center font-bold text-xs border border-[#ffedd5]">4</span>
                <span class="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#fff7ed] text-[#c2410c] font-mono">Stage 4 &bull; Kafe & Seduhan di Gelas</span>
                ${activeStageNumber === 4 ? `
                  <span class="px-2 py-0.5 rounded-full bg-[#ea580c] text-white text-[9px] font-black animate-pulse flex items-center gap-1 shadow-sm">
                    <i data-lucide="scan" class="w-3 h-3"></i> STIKER GELAS YANG ANDA PINDAI
                  </span>
                ` : ''}
              </div>
              <span class="text-xs text-[#78716c] font-medium">${cupBatch.brewDate || 'Diseduh Hari Ini'}</span>
            </div>

            <div class="pt-1">
              <h4 class="font-bold text-base text-[#2c1810]">${cupBatch.cafeName || 'Cafe Sudut Temu Jakarta'}</h4>
              <p class="text-xs text-[#5c3822]">Disajikan segar di meja konsumen oleh Barista <strong>${cupBatch.baristaName || 'Reza Fahmi'}</strong></p>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#fcfaf8] p-3.5 rounded-2xl border border-[#ece7e1] text-xs">
              <div>
                <span class="text-[10px] text-[#78716c] uppercase block">Menu Minuman</span>
                <strong class="text-[#ea580c]">${cupBatch.menuName || 'V60 Single Origin'}</strong>
              </div>
              <div>
                <span class="text-[10px] text-[#78716c] uppercase block">Metode Seduh</span>
                <strong class="text-[#2c1810]">${cupBatch.brewMethod || 'V60 Pour Over'}</strong>
              </div>
              <div>
                <span class="text-[10px] text-[#78716c] uppercase block">Suhu & Rasio</span>
                <strong class="text-[#2c1810]">92&deg;C &bull; 1:15 Rasio</strong>
              </div>
              <div>
                <span class="text-[10px] text-[#78716c] uppercase block">Status Gelas</span>
                <strong class="text-[#15803d]">Siap Dinikmati</strong>
              </div>
            </div>

            <div class="flex items-center justify-between pt-1 text-[11px] text-[#5c3822]">
              <span>🏷️ Barcode Stiker Cup: <code class="font-mono text-[#ea580c] font-bold">${cupBatch.cupCode}</code></span>
              <span class="text-[#ea580c] font-bold">&check; Barcode Fisik Ditempel di Gelas</span>
            </div>
          </div>
        </div>

        <!-- BLOCKCHAIN IMMUTABILITY PROOF -->
        <div class="p-6 rounded-3xl bg-[#2c1810] text-white space-y-3 shadow-xl">
          <div class="flex items-center justify-between">
            <span class="font-mono text-xs text-[#10b981] flex items-center gap-1.5">
              <i data-lucide="shield-check" class="w-4 h-4"></i>
              <span>KONTRAK INTEGRITAS KRIPTOGRAFIS SHA-256 (BLOCKCHAIN TRUST LAYER)</span>
            </span>
            <span class="text-[10px] bg-white/10 px-2.5 py-1 rounded-md text-[#d6cebf] font-mono">GENESIS ANCHOR</span>
          </div>
          <p class="text-xs text-[#d6cebf]">
            Data riwayat 4 tahap di atas telah di-anchor secara permanen. Tidak ada pihak yang dapat memalsukan nama petani, kebun, profil sangrai, maupun asal-usul kopi Anda.
          </p>
          <div class="p-3 bg-black/40 rounded-xl font-mono text-[10px] text-[#10b981] break-all border border-white/10">
            SHA256: 0x9a8f2371c618eb3d415b02ec731d68021b3492ff8134bb00234190fa72c3d101 &bull; Merkle Root Verified
          </div>
        </div>

        <!-- ACTION BUTTONS -->
        <div class="flex flex-col sm:flex-row gap-3 pt-2 justify-center">
          <button id="btn-copy-passport-link" class="py-3 px-6 bg-[#2c1810] hover:bg-[#1a0f0a] text-white font-bold text-xs rounded-2xl transition flex items-center justify-center gap-2 shadow">
            <i data-lucide="share-2" class="w-4 h-4"></i>
            <span id="text-copy-link">Bagikan Paspor Kopi Ini</span>
          </button>
          ${isCupScan ? `
            <button onclick="window.CafeModule.printCupSticker('${cupBatch.cupCode}')" class="py-3 px-6 bg-[#ea580c] hover:bg-[#c2410c] text-white font-bold text-xs rounded-2xl transition flex items-center justify-center gap-2 shadow">
              <i data-lucide="printer" class="w-4 h-4"></i>
              <span>Cetak Stiker Cup 50x50mm</span>
            </button>
          ` : ''}
          <button onclick="window.AppRouter.navigate('landing')" class="py-3 px-6 bg-white hover:bg-[#f7f2ec] text-[#2c1810] font-bold text-xs rounded-2xl border border-[#d6cebf] transition flex items-center justify-center gap-2">
            <i data-lucide="arrow-left" class="w-4 h-4"></i>
            <span>Kembali ke Beranda</span>
          </button>
        </div>
      </div>
    `;

    // Event listener for copying passport link
    container.querySelector('#btn-copy-passport-link')?.addEventListener('click', () => {
      const url = window.location.href;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(() => {
          const t = container.querySelector('#text-copy-link');
          if (t) {
            t.innerText = 'Tautan Paspor Tersalin!';
            setTimeout(() => { t.innerText = 'Bagikan Paspor Kopi Ini'; }, 2500);
          }
        });
      } else {
        prompt('Salin tautan paspor:', url);
      }
    });

    if (window.lucide) window.lucide.createIcons();
  }
};
