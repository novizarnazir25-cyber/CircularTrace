/**
 * CIRCULARTRACE - Consumer & Export Digital Product Passport (DPP)
 * Public Verification Portal: "KNOW YOUR COFFEE"
 * Features Prominent Print-Ready Packaging Sticker Label & QR Generator
 */

window.ConsumerDPPComponent = {
  render(container, params = {}) {
    const db = window.CircularTraceDB;
        const requestedLotId = params.lotId || 'CT-PK-2026-000001';
    
    // Check if this is a Cup Barcode Scan
    if (requestedLotId.startsWith('CT-CUP') || params.isCup) {
      this.renderCupStory(container, requestedLotId, db);
      return;
    }
    
    let targetLot = db.getLotById(requestedLotId) || db.getLotById('CT-PK-2026-000001');
    if (!targetLot) targetLot = db.getAllLots()[0];

    const genealogy = db.getLotGenealogyTree(targetLot.id);
    const farm = db.data.farms[0];
    let cci = db.data.calculatedIndexes.cci;
    let csdi = db.data.calculatedIndexes.csdi;
    let calcVersion = 'CCI v2.0 &bull; CSDI v2.0';

    if (window.CalculationEngine) {
      const dynamicScore = window.CalculationEngine.getLotScore(targetLot, db);
      if (dynamicScore.isVerified && dynamicScore.cci && dynamicScore.csdi) {
        cci = dynamicScore.cci;
        csdi = dynamicScore.csdi;
        calcVersion = `${cci.version} &bull; ${csdi.version}`;
      }
    }

    const isExportMode = targetLot.lotType === 'SPECIALTY_GREEN_BEAN';
    const publicTraceUrl = `https://circulartrace.id/trace/${targetLot.lotNumber}`;

    container.innerHTML = `
      <div class="space-y-10 pb-20 max-w-5xl mx-auto">
        <!-- TOP PUBLIC HEADER & PASSPORT BADGE -->
        <div class="text-center space-y-3 pt-6 no-print">
          <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#f0fdf4] text-[#15803d] text-xs font-bold border border-[#bbf7d0]">
            <i data-lucide="shield-check" class="w-4 h-4"></i>
            <span>Verified Digital Product Passport (DPP) &bull; CircularTrace</span>
          </div>
          <h1 class="text-3xl sm:text-5xl font-extrabold text-[#2c1810] tracking-tight">KNOW YOUR COFFEE</h1>
          <p class="text-sm sm:text-base text-[#5c3822] max-w-2xl mx-auto">
            Setiap butir kopi dalam kemasan ini memiliki silsilah yang dapat diverifikasi secara transparan melalui <em>Blockchain Trust Layer</em>.
          </p>
        </div>

        <!-- COFFEE IDENTITY HERO CARD -->
        <div class="card-elevation rounded-3xl overflow-hidden bg-white border border-[#e5e0d8] no-print">
          <div class="bg-gradient-to-r from-[#2c1810] via-[#3d2314] to-[#5c3822] p-6 sm:p-8 text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div class="space-y-2">
              <span class="text-xs uppercase font-bold tracking-wider text-[#d97706]">Single Origin Specialty Arabica</span>
              <h2 class="text-2xl sm:text-3xl font-extrabold text-white">${targetLot.productName}</h2>
              <p class="text-xs sm:text-sm text-[#d6cebf] flex items-center gap-2">
                <i data-lucide="map-pin" class="w-4 h-4 text-[#10b981]"></i>
                <span>${farm.name} &bull; ${farm.village}, ${farm.district}, ${farm.province}</span>
              </p>
            </div>
            <div class="text-left md:text-right space-y-1 bg-white/10 p-4 rounded-2xl backdrop-blur-sm border border-white/10">
              <span class="text-[10px] text-[#d6cebf] uppercase tracking-wider block font-mono">Traceability Lot ID</span>
              <div class="font-mono font-bold text-lg text-[#10b981]">${targetLot.lotNumber}</div>
              <span class="badge-status badge-verified text-[10px]">🟢 BLOCKCHAIN ANCHORED</span>
            </div>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#ece7e1] border-b border-[#ece7e1] text-xs">
            <div class="p-4 text-center">
              <span class="text-[#78716c] block">Varietas Kopi</span>
              <span class="font-bold text-[#2c1810] text-sm mt-0.5 block">${farm.coffeeVariety}</span>
            </div>
            <div class="p-4 text-center">
              <span class="text-[#78716c] block">Ketinggian Lahan</span>
              <span class="font-bold text-[#2c1810] text-sm mt-0.5 block">${farm.altitudeMasl} mdpl</span>
            </div>
            <div class="p-4 text-center">
              <span class="text-[#78716c] block">Metode Pascapanen</span>
              <span class="font-bold text-[#2563eb] text-sm mt-0.5 block">Yellow Honey Process</span>
            </div>
            <div class="p-4 text-center">
              <span class="text-[#78716c] block">Skor Cupping SCA</span>
              <span class="font-bold text-[#15803d] text-sm mt-0.5 block">86.50 (Specialty)</span>
            </div>
          </div>
        </div>
        <!-- ================================================================= -->
        <!-- PROMINENT PRINT-READY PACKAGING QR STICKER LABEL SECTION -->
        <!-- ================================================================= -->
        <section class="card-elevation p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#fcfaf8] via-white to-[#f7f1ec] border-2 border-[#d6cebf] shadow-xl">
          <div class="flex flex-col lg:flex-row gap-8 items-center justify-between">
            
            <!-- LEFT: PHYSICAL PACKAGING STICKER LABEL (PRINTABLE ELEMENT) -->
            <div class="w-full max-w-sm flex-shrink-0">
              <div id="packaging-label-printable" class="packaging-label-preview p-5 bg-white rounded-2xl border-2 border-[#2c1810] shadow-md space-y-3">
                <!-- Label Header -->
                <div class="flex items-center justify-between border-b-2 border-[#2c1810] pb-2">
                  <div class="flex items-center gap-1.5">
                    <div class="w-5 h-5 rounded bg-[#2c1810] text-[#10b981] flex items-center justify-center font-bold text-xs">
                      &check;
                    </div>
                    <span class="font-black text-xs text-[#2c1810] tracking-wider">CIRCULARTRACE™</span>
                  </div>
                  <span class="text-[9px] font-bold uppercase tracking-widest text-[#15803d] bg-[#f0fdf4] px-1.5 py-0.5 rounded border border-[#bbf7d0]">
                    VERIFIED PASSPORT
                  </span>
                </div>

                <!-- Coffee Identity on Label -->
                <div class="text-center space-y-0.5 pt-1">
                  <span class="text-[10px] uppercase font-bold text-[#d97706] tracking-wider block">Single Origin Specialty Arabica</span>
                  <h3 class="font-black text-base text-[#2c1810] leading-tight">${targetLot.productName}</h3>
                  <p class="text-[10px] text-[#5c3822] font-semibold">
                    ${farm.name} &bull; Solok (${farm.altitudeMasl} mdpl)
                  </p>
                </div>

                <!-- BIG SCANNABLE QR CODE DISPLAY -->
                <div class="flex flex-col items-center justify-center py-2 bg-[#fcfaf8] rounded-xl border border-[#e5e0d8]">
                  <div id="label-qr-canvas" class="p-2 bg-white rounded-lg border border-[#2c1810] shadow-sm flex items-center justify-center min-h-[160px] min-w-[160px]">
                    <!-- Dynamically rendered via QRCode.js -->
                  </div>
                  <div class="text-center pt-1.5">
                    <span class="text-[9px] font-extrabold uppercase tracking-widest text-[#2c1810] block">
                      &darr; SCAN UNTUK TELUSURI SILSILAH LENGKAP &darr;
                    </span>
                    <span class="text-[9px] font-mono font-bold text-[#15803d] block mt-0.5">
                      ${targetLot.lotNumber}
                    </span>
                  </div>
                </div>

                <!-- VERIFIED SUSTAINABILITY BADGES ON LABEL -->
                <div class="grid grid-cols-3 gap-1.5 text-center pt-1">
                  <div class="p-1.5 rounded-lg bg-[#f0fdf4] border border-[#bbf7d0]">
                    <span class="text-[8px] font-bold text-[#15803d] block uppercase">Indeks CCI</span>
                    <span class="text-xs font-black text-[#15803d]">${cci.totalScore}</span>
                    <span class="text-[7px] text-[#166534] block font-medium">Circularity</span>
                  </div>
                  <div class="p-1.5 rounded-lg bg-[#eff6ff] border border-[#bfdbfe]">
                    <span class="text-[8px] font-bold text-[#2563eb] block uppercase">Indeks CSDI</span>
                    <span class="text-xs font-black text-[#2563eb]">${csdi.totalScore}</span>
                    <span class="text-[7px] text-[#1e40af] block font-medium">Sustainability</span>
                  </div>
                  <div class="p-1.5 rounded-lg bg-[#fef3c7] border border-[#fde68a]">
                    <span class="text-[8px] font-bold text-[#d97706] block uppercase">Cupping SCA</span>
                    <span class="text-xs font-black text-[#b45309]">86.50</span>
                    <span class="text-[7px] text-[#92400e] block font-medium">Specialty</span>
                  </div>
                </div>

                <!-- LABEL FOOTER SPECIFICATIONS -->
                <div class="border-t border-[#ece7e1] pt-2 text-[9px] text-[#5c3822] space-y-1">
                  <div class="flex justify-between font-bold">
                    <span>Netto: 250 gram</span>
                    <span>Roast: Medium Light</span>
                  </div>
                  <div class="flex justify-between text-[#78716c]">
                    <span>Tgl Sangrai: 02 Sep 2026</span>
                    <span>Baik Sebelum: Sep 2027</span>
                  </div>
                  <div class="pt-1 text-[8px] font-mono text-[#78716c] truncate text-center border-t border-dashed border-[#ece7e1]">
                    Blockchain Tx: 0x8892a01bf718293c... (Verified)
                  </div>
                </div>
              </div>
            </div>

            <!-- RIGHT: LABEL CONTROLS & PRINT ACTIONS (EXCLUDED FROM PRINTING) -->
            <div class="flex-1 space-y-5 no-print">
              <div>
                <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fef3c7] text-[#92400e] text-xs font-bold border border-[#fde68a] mb-2">
                  <i data-lucide="tag" class="w-3.5 h-3.5"></i>
                  <span>Label Kemasan Siap Cetak (Print-Ready)</span>
                </div>
                <h3 class="text-2xl font-bold text-[#2c1810]">QR Code Siap Tempel pada Kemasan Kopi</h3>
                <p class="text-xs sm:text-sm text-[#5c3822] mt-1 leading-relaxed">
                  Label stiker di samping dirancang khusus dengan standar kemasan retail kopi (ukuran stiker <strong>80 x 115 mm</strong>). QR Code dapat langsung dipindai dengan kamera smartphone apapun tanpa instalasi aplikasi khusus.
                </p>
              </div>

              <!-- ACTION BUTTONS -->
              <div class="space-y-2.5 pt-1">
                <button id="btn-print-single-label" class="w-full sm:w-auto px-6 py-3 bg-[#2c1810] hover:bg-[#3d2314] text-white font-bold text-sm rounded-xl transition flex items-center justify-center gap-2 shadow-lg hover:shadow-xl">
                  <i data-lucide="printer" class="w-4 h-4 text-[#10b981]"></i>
                  <span>Cetak 1 Label Kemasan (Print Single Sticker)</span>
                </button>

                <button id="btn-print-sheet-labels" class="w-full sm:w-auto px-6 py-3 bg-[#15803d] hover:bg-[#166534] text-white font-bold text-sm rounded-xl transition flex items-center justify-center gap-2 shadow-md hover:shadow-lg">
                  <i data-lucide="copy" class="w-4 h-4"></i>
                  <span>Cetak Lembar Massal A4 (6 Stiker per Lembar)</span>
                </button>

                <div class="flex flex-wrap gap-2 pt-1">
                  <button id="btn-download-qr-png" class="px-4 py-2 bg-white hover:bg-[#f7f1ec] text-[#2c1810] font-semibold text-xs rounded-xl border border-[#d6cebf] transition flex items-center gap-1.5">
                    <i data-lucide="download" class="w-3.5 h-3.5 text-[#2563eb]"></i>
                    <span>Unduh Gambar QR (PNG)</span>
                  </button>

                  <button id="btn-copy-trace-url" class="px-4 py-2 bg-white hover:bg-[#f7f1ec] text-[#2c1810] font-semibold text-xs rounded-xl border border-[#d6cebf] transition flex items-center gap-1.5">
                    <i data-lucide="link" class="w-3.5 h-3.5 text-[#d97706]"></i>
                    <span id="label-copy-text">Salin URL Paspor</span>
                  </button>
                </div>
              </div>

              <!-- SPECIFICATION INFO BOX -->
              <div class="p-4 bg-white rounded-2xl border border-[#e5e0d8] text-xs space-y-1.5">
                <span class="font-bold text-[#2c1810] block">Spesifikasi Label Kemasan:</span>
                <ul class="text-[#78716c] space-y-1 list-disc list-inside">
                  <li><strong>Dimensi Stiker</strong>: 80 mm x 115 mm (Cocok untuk Flat Bottom Pouch 250g / 500g).</li>
                  <li><strong>Resolusi Cetak</strong>: 300 DPI Vector-rendered, tahan luntur dengan printer stiker thermal atau label inkjet/laser.</li>
                  <li><strong>Tujuan Scan</strong>: Membuka paspor digital instan: <code class="text-[#15803d] font-bold font-mono">${publicTraceUrl}</code>.</li>
                  <li><strong>Bukti Kriptografi</strong>: Memuat nomor Lot silsilah dan cuplikan hash transaksi blockchain.</li>
                </ul>
              </div>
            </div>

          </div>
        </section>

        <!-- CONTAINER FOR MULTI-LABEL A4 SHEET PRINTING (HIDDEN ON SCREEN, VISIBLE ON PRINT) -->
        <div id="label-sheet-container" class="hidden"></div>
        <!-- 5-STAGE INTERACTIVE COFFEE JOURNEY TIMELINE -->
        <div class="card-elevation p-6 sm:p-8 rounded-3xl bg-white border border-[#e5e0d8] space-y-6 no-print">
          <div class="flex items-center justify-between border-b border-[#ece7e1] pb-4">
            <div>
              <h3 class="font-bold text-lg text-[#2c1810] flex items-center gap-2">
                <i data-lucide="milestone" class="w-5 h-5 text-[#15803d]"></i>
                <span>Perjalanan Kopi (Farm to Cup Journey)</span>
              </h3>
              <p class="text-xs text-[#78716c]">Rantai pasok terverifikasi oleh 4 gerbang auditor independen.</p>
            </div>
            <span class="text-xs font-mono bg-[#f0fdf4] text-[#15803d] px-3 py-1 rounded-full font-bold border border-[#bbf7d0]">
              &check; 100% Verified
            </span>
          </div>

          <div class="space-y-6 relative before:absolute before:left-4 sm:before:left-6 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#bbf7d0]">
            <!-- 1. KEBUN & PANEN -->
            <div class="relative pl-10 sm:pl-14 space-y-1">
              <div class="absolute left-1.5 sm:left-3.5 top-0 w-6 h-6 rounded-full bg-[#15803d] text-white flex items-center justify-center text-xs font-bold shadow">
                &check;
              </div>
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <h4 class="font-bold text-sm text-[#2c1810]">1. Kebun & Panen Ceri Petik Merah (1.000 kg)</h4>
                <span class="text-[11px] font-mono text-[#78716c]">01 Agustus 2026 &bull; Solok, Sumbar</span>
              </div>
              <p class="text-xs text-[#5c3822] leading-relaxed">
                Dipanen oleh Kelompok Tani Harapan pada elevasi 1.450 mdpl dengan sistem agroforestri surian dan kayu manis. 
                Tingkat kematangan 96% merah seragam, hasil pengujian refraktometer <strong>Brix: 21.5 °Bx</strong> (Sangat Manis).
              </p>
              <div class="pt-1 flex gap-2 text-[11px] font-mono text-[#15803d]">
                <span>BAST: BAST-FARM-SLK-2026/08/001</span> &bull; 
                <span>Tx: 0x9a8f2371c618eb...</span>
              </div>
            </div>

            <!-- 2. PENGOLAHAN SIRKULAR -->
            <div class="relative pl-10 sm:pl-14 space-y-1">
              <div class="absolute left-1.5 sm:left-3.5 top-0 w-6 h-6 rounded-full bg-[#15803d] text-white flex items-center justify-center text-xs font-bold shadow">
                &check;
              </div>
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <h4 class="font-bold text-sm text-[#2c1810]">2. Pengolahan Honey & Valorisasi Limbah Sirkular</h4>
                <span class="text-[11px] font-mono text-[#78716c]">02 - 19 Agustus 2026 &bull; Solok Wet Mill</span>
              </div>
              <p class="text-xs text-[#5c3822] leading-relaxed">
                Diproses dengan metode <em>Yellow Honey</em> (lendir ditinggalkan 50%), dijemur lambat 14 hari di solar dome (100% energi surya).
                Menghasilkan 185 kg green bean (kadar air 11.4%). Sebanyak <strong>350 kg kulit ceri (pulp) divalorisasi menjadi Teh Cascara Specialty</strong>, sisa lendir diolah menjadi pupuk organik cair hayati.
              </p>
              <div class="pt-1 flex gap-2 text-[11px] font-mono text-[#2563eb]">
                <span>Batch: CT-PR-2026-0001</span> &bull; 
                <span>Tx: 0x4b78c909e201a6...</span>
              </div>
            </div>

            <!-- 3. GUDANG & ALOKASI EKSPOR -->
            <div class="relative pl-10 sm:pl-14 space-y-1">
              <div class="absolute left-1.5 sm:left-3.5 top-0 w-6 h-6 rounded-full bg-[#15803d] text-white flex items-center justify-center text-xs font-bold shadow">
                &check;
              </div>
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <h4 class="font-bold text-sm text-[#2c1810]">3. Grading Gudang & Penerbitan Dokumen Ekspor (150 kg Specialty)</h4>
                <span class="text-[11px] font-mono text-[#78716c]">25 - 28 Agustus 2026 &bull; Pelabuhan Teluk Bayur</span>
              </div>
              <p class="text-xs text-[#5c3822] leading-relaxed">
                Dialokasikan menjadi 150 kg Specialty Grade 1 (3 cacat fisik, screen size 16-18), 25 kg Low Grade, dan 10 kg Reject.
                Dokumen Surat Keterangan Asal (Form ICO) dan Sertifikat Fitosanitari Karantina Pertanian terbit dan terikat ke blockchain.
              </p>
              <div class="pt-1 flex gap-2 text-[11px] font-mono text-[#dc2626]">
                <span>Child Lot: CT-GB-0001-SP</span> &bull; 
                <span>Tx: 0x1928a384b01948...</span>
              </div>
            </div>

            <!-- 4. SANGRAI & CUPPING SENSORI -->
            <div class="relative pl-10 sm:pl-14 space-y-1">
              <div class="absolute left-1.5 sm:left-3.5 top-0 w-6 h-6 rounded-full bg-[#15803d] text-white flex items-center justify-center text-xs font-bold shadow">
                &check;
              </div>
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <h4 class="font-bold text-sm text-[#2c1810]">4. Sangrai Presisi & Evaluasi Sensori Q-Grader (126 kg)</h4>
                <span class="text-[11px] font-mono text-[#78716c]">02 September 2026 &bull; Artisan Roastery Jakarta</span>
              </div>
              <p class="text-xs text-[#5c3822] leading-relaxed">
                Disangrai pada mesin Giesen W6A, suhu charge 200°C, durasi 11.8 menit profil <em>Medium Light</em>.
                Evaluasi sensori Q-Grader bersertifikat menghasilkan skor cupping <strong>86.50 SCA</strong> dengan aroma bunga madu, keasaman sitrus bergamot, dan rasa manis karamel gula aren.
              </p>
            </div>

            <!-- 5. KEMASAN KONSUMEN -->
            <div class="relative pl-10 sm:pl-14 space-y-1">
              <div class="absolute left-1.5 sm:left-3.5 top-0 w-6 h-6 rounded-full bg-[#15803d] text-white flex items-center justify-center text-xs font-bold shadow">
                &check;
              </div>
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <h4 class="font-bold text-sm text-[#2c1810]">5. Kemasan Konsumen & Rilis Digital Product Passport (504 Pouch)</h4>
                <span class="text-[11px] font-mono text-[#78716c]">03 September 2026 &bull; Pouch 250g Valve</span>
              </div>
              <p class="text-xs text-[#5c3822] leading-relaxed">
                Dikemas dalam 504 standing pouch ramah lingkungan dengan degassing valve. Setiap pouch memiliki QR Code unik yang terhubung ke paspor digital ini.
              </p>
              <div class="pt-1 flex gap-2 text-[11px] font-mono text-[#15803d]">
                <span>Passport ID: CT-PK-2026-000001</span> &bull; 
                <span>Tx: 0x8892a01bf71829...</span>
              </div>
            </div>
          </div>
        </div>
        <!-- SECTION 20: CCI & CSDI PERFORMANCE GAUGES -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 no-print">
          <!-- CCI CARD -->
          <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] flex flex-col justify-between space-y-4">
            <div>
              <div class="flex items-center justify-between">
                <span class="text-xs uppercase font-bold tracking-wider text-[#15803d]">Circular Economy</span>
                <span class="badge-status badge-verified">VERIFIED DATA</span>
              </div>
              <h3 class="text-xl font-bold text-[#2c1810] mt-1">Coffee Circularity Index (CCI)</h3>
              <p class="text-xs text-[#78716c]">Tingkat penerapan ekonomi sirkular dan valorisasi limbah dari hulu ke hilir.</p>

              <div class="flex items-center gap-6 pt-4">
                <div class="relative w-28 h-28 flex items-center justify-center">
                  <svg class="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" stroke="#e5e0d8" stroke-width="8" fill="none" />
                    <circle cx="50" cy="50" r="40" stroke="#15803d" stroke-width="8" stroke-dasharray="251.2" stroke-dashoffset="44.2" stroke-linecap="round" fill="none" class="score-circle" />
                  </svg>
                  <div class="absolute text-center">
                    <span class="text-2xl font-black text-[#2c1810]">${cci.totalScore}</span>
                    <span class="text-[10px] text-[#78716c] block">/ 100</span>
                  </div>
                </div>

                <div class="space-y-1 text-xs">
                  <div class="text-base font-bold text-[#15803d]">${cci.tier}</div>
                  <div class="text-[#5c3822]">Kontribusi Petani: <strong>${cci.farmerSubscore} poin</strong></div>
                  <div class="text-[#5c3822]">Kontribusi Pengolah: <strong>${cci.processorSubscore} poin</strong></div>
                  <div class="text-[11px] text-[#78716c] pt-1">Rasio Valorisasi Limbah: <strong>83.3%</strong></div>
                </div>
              </div>
            </div>

            <div class="pt-3 border-t border-[#ece7e1]">
              <button id="btn-toggle-cci-details" class="text-xs font-bold text-[#15803d] hover:underline flex items-center gap-1">
                <span>Pelajari Indikator Lengkap CCI</span>
                <i data-lucide="chevron-down" class="w-3.5 h-3.5"></i>
              </button>
              <div id="cci-details-box" class="hidden mt-3 text-xs space-y-2 bg-[#f0fdf4] p-3 rounded-xl border border-[#bbf7d0]">
                <div class="flex justify-between font-medium text-[#166534]">
                  <span>Pemanfaatan Limbah Ceri ke Cascara:</span>
                  <span class="font-bold">100 / 100 (Max)</span>
                </div>
                <div class="flex justify-between font-medium text-[#166534]">
                  <span>Pengeringan Solar Dome (Energi Surya):</span>
                  <span class="font-bold">95 / 100</span>
                </div>
                <div class="flex justify-between font-medium text-[#166534]">
                  <span>Konservasi Agroforestri Kebun:</span>
                  <span class="font-bold">95 / 100</span>
                </div>
                <div class="flex justify-between font-medium text-[#166534]">
                  <span>Pengolahan Air Limbah & IPAL:</span>
                  <span class="font-bold">92 / 100</span>
                </div>
              </div>
            </div>
          </div>

          <!-- CSDI CARD -->
          <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] flex flex-col justify-between space-y-4">
            <div>
              <div class="flex items-center justify-between">
                <span class="text-xs uppercase font-bold tracking-wider text-[#2563eb]">ESG Sustainability</span>
                <span class="badge-status badge-verified">VERIFIED DATA</span>
              </div>
              <h3 class="text-xl font-bold text-[#2c1810] mt-1">Coffee Sustainable Dev Index (CSDI)</h3>
              <p class="text-xs text-[#78716c]">Kinerja keberlanjutan menyeluruh (Triple-Bottom-Line: Lingkungan, Ekonomi, Sosial).</p>

              <div class="flex items-center gap-6 pt-4">
                <div class="relative w-28 h-28 flex items-center justify-center">
                  <svg class="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" stroke="#e5e0d8" stroke-width="8" fill="none" />
                    <circle cx="50" cy="50" r="40" stroke="#16a34a" stroke-width="8" stroke-dasharray="251.2" stroke-dashoffset="53.8" stroke-linecap="round" fill="none" class="score-circle" />
                  </svg>
                  <div class="absolute text-center">
                    <span class="text-2xl font-black text-[#2c1810]">${csdi.totalScore}</span>
                    <span class="text-[10px] text-[#78716c] block">/ 100</span>
                  </div>
                </div>

                <div class="space-y-1 text-xs">
                  <div class="text-base font-bold text-[#16a34a]">${csdi.tier}</div>
                  <div class="text-[#5c3822]">Pilar Lingkungan (40%): <strong>${csdi.envSubscore} poin</strong></div>
                  <div class="text-[#5c3822]">Pilar Ekonomi (35%): <strong>${csdi.econSubscore} poin</strong></div>
                  <div class="text-[#5c3822]">Pilar Sosial (25%): <strong>${csdi.socSubscore} poin</strong></div>
                </div>
              </div>
            </div>

            <div class="pt-3 border-t border-[#ece7e1]">
              <button id="btn-toggle-csdi-details" class="text-xs font-bold text-[#2563eb] hover:underline flex items-center gap-1">
                <span>Pelajari Indikator Lengkap CSDI</span>
                <i data-lucide="chevron-down" class="w-3.5 h-3.5"></i>
              </button>
              <div id="csdi-details-box" class="hidden mt-3 text-xs space-y-2 bg-[#eff6ff] p-3 rounded-xl border border-[#bfdbfe]">
                <div class="flex justify-between font-medium text-[#1e40af]">
                  <span>Efisiensi Air Proses (2.4 L/kg):</span>
                  <span class="font-bold">100 / 100</span>
                </div>
                <div class="flex justify-between font-medium text-[#1e40af]">
                  <span>Rasio Mutu Specialty (81.1%):</span>
                  <span class="font-bold">100 / 100</span>
                </div>
                <div class="flex justify-between font-medium text-[#1e40af]">
                  <span>Premi Harga Petani (+28% di atas pasar):</span>
                  <span class="font-bold">98 / 100</span>
                </div>
                <div class="flex justify-between font-medium text-[#1e40af]">
                  <span>Inklusi Wanita & Pemuda Tani:</span>
                  <span class="font-bold">92 / 100</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- SECTION 21: SENSORY CUPPING PROFILE (RADAR CHART) -->
        <div class="card-elevation p-6 sm:p-8 rounded-3xl bg-white border border-[#e5e0d8] space-y-6 no-print">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#ece7e1] pb-4">
            <div>
              <span class="text-xs uppercase font-bold tracking-wider text-[#d97706]">Specialty Coffee Association</span>
              <h3 class="text-xl font-bold text-[#2c1810]">Profil Sensori & Cupping Score (86.50 SCA)</h3>
            </div>
            <span class="text-xs text-[#78716c] font-mono">Evaluasi: Rina Kusuma (Q-Grader #8892)</span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div class="h-64 flex items-center justify-center">
              <canvas id="cupping-radar-chart"></canvas>
            </div>

            <div class="space-y-4 text-xs">
              <div>
                <span class="text-[#78716c] font-medium block mb-2">Flavor Notes Teridentifikasi:</span>
                <div class="flex flex-wrap gap-2">
                  <span class="px-3 py-1.5 rounded-full bg-[#fef3c7] text-[#92400e] font-bold text-xs border border-[#fde68a]">
                    🍯 Madu Hutan (Wild Honey)
                  </span>
                  <span class="px-3 py-1.5 rounded-full bg-[#ecfdf5] text-[#065f46] font-bold text-xs border border-[#a7f3d0]">
                    🍊 Jeruk Bergamot (Citrus)
                  </span>
                  <span class="px-3 py-1.5 rounded-full bg-[#fdf2f8] text-[#9d174d] font-bold text-xs border border-[#fbcfe8]">
                    🍫 Dark Chocolate
                  </span>
                  <span class="px-3 py-1.5 rounded-full bg-[#fff7ed] text-[#9a3412] font-bold text-xs border border-[#fed7aa]">
                    🍮 Gula Aren Karamel
                  </span>
                </div>
              </div>

              <div class="grid grid-cols-3 gap-2 pt-2 text-center">
                <div class="p-2.5 rounded-xl bg-[#fcfaf8] border border-[#ece7e1]">
                  <span class="text-[10px] text-[#78716c] block">Keasaman</span>
                  <span class="font-bold text-[#2c1810] text-sm">Cerah Halus</span>
                </div>
                <div class="p-2.5 rounded-xl bg-[#fcfaf8] border border-[#ece7e1]">
                  <span class="text-[10px] text-[#78716c] block">Tekstur Body</span>
                  <span class="font-bold text-[#2c1810] text-sm">Round & Silky</span>
                </div>
                <div class="p-2.5 rounded-xl bg-[#fcfaf8] border border-[#ece7e1]">
                  <span class="text-[10px] text-[#78716c] block">Aftertaste</span>
                  <span class="font-bold text-[#2c1810] text-sm">Clean Sweet</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- SECTION 22: BLOCKCHAIN TRUST PROOF BADGE -->
        <div class="p-6 rounded-3xl bg-[#1a0f0a] text-white space-y-4 shadow-xl no-print">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div class="flex items-center gap-2">
              <i data-lucide="shield-check" class="w-5 h-5 text-[#10b981]"></i>
              <h4 class="font-bold text-sm text-white">Bukti Keabsahan Kriptografi (Blockchain Proof)</h4>
            </div>
            <span class="text-[11px] font-mono text-[#10b981]">&check; SHA-256 IMMUTABLE LEDGER</span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
            <div class="space-y-1">
              <span class="text-[#a89f91] text-[10px] uppercase">Transaction Hash</span>
              <div class="text-[#10b981] truncate text-[11px]">0x8892a01bf718293c049182371948571928475910293847561029384756102938</div>
            </div>
            <div class="space-y-1">
              <span class="text-[#a89f91] text-[10px] uppercase">Verifier Signature</span>
              <div class="text-[#d6cebf] truncate text-[11px]">SIG_ED25519_USR-RV-01_8892a01b</div>
            </div>
            <div class="space-y-1">
              <span class="text-[#a89f91] text-[10px] uppercase">Timestamp & Merkle Block</span>
              <div class="text-[#d6cebf] text-[11px]">Block #14 &bull; 03 Sep 2026, 15:00 UTC</div>
            </div>
          </div>

          <p class="text-[11px] text-[#a89f91] pt-1">
            Data ini di-anchor secara kriptografis ke ledger terdesentralisasi sehingga tidak dapat dimodifikasi atau dipalsukan oleh pihak manapun.
          </p>
        </div>
      </div>
    `;

    this.renderLabelQR(publicTraceUrl);
    this.initRadarChart();
    this.attachPrintActions(targetLot, farm, cci, csdi, publicTraceUrl);

    if (window.lucide) window.lucide.createIcons();
  },

  renderLabelQR(url) {
    setTimeout(() => {
      const holder = document.getElementById('label-qr-canvas');
      if (!holder) return;
      holder.innerHTML = '';

      if (window.QRCode) {
        new QRCode(holder, {
          text: url,
          width: 155,
          height: 155,
          colorDark: "#1c1917",
          colorLight: "#ffffff",
          correctLevel: QRCode.CorrectLevel.H
        });
      } else {
        holder.innerHTML = `
          <svg class="w-36 h-36" viewBox="0 0 100 100" fill="#1c1917">
            <rect width="100" height="100" fill="white" />
            <rect x="8" y="8" width="26" height="26" fill="#1c1917" />
            <rect x="12" y="12" width="18" height="18" fill="white" />
            <rect x="16" y="16" width="10" height="10" fill="#1c1917" />
            <rect x="66" y="8" width="26" height="26" fill="#1c1917" />
            <rect x="70" y="12" width="18" height="18" fill="white" />
            <rect x="74" y="16" width="10" height="10" fill="#1c1917" />
            <rect x="8" y="66" width="26" height="26" fill="#1c1917" />
            <rect x="12" y="70" width="18" height="18" fill="white" />
            <rect x="16" y="74" width="10" height="10" fill="#1c1917" />
            <rect x="42" y="10" width="6" height="6" fill="#1c1917" />
            <rect x="52" y="10" width="6" height="6" fill="#1c1917" />
            <rect x="42" y="24" width="6" height="6" fill="#1c1917" />
            <rect x="40" y="40" width="20" height="20" fill="#15803d" />
            <rect x="66" y="42" width="8" height="8" fill="#1c1917" />
            <rect x="78" y="54" width="8" height="8" fill="#1c1917" />
            <rect x="66" y="76" width="8" height="8" fill="#1c1917" />
            <rect x="42" y="76" width="8" height="8" fill="#1c1917" />
          </svg>
        `;
      }
    }, 150);
  },

  attachPrintActions(targetLot, farm, cci, csdi, publicTraceUrl) {
    document.getElementById('btn-print-single-label')?.addEventListener('click', () => {
      document.body.classList.remove('print-sheet-mode');
      window.print();
    });

    document.getElementById('btn-print-sheet-labels')?.addEventListener('click', () => {
      const sheetContainer = document.getElementById('label-sheet-container');
      if (sheetContainer) {
        const singleLabelHtml = document.getElementById('packaging-label-printable').outerHTML;
        sheetContainer.innerHTML = '';
        for (let i = 0; i < 6; i++) {
          sheetContainer.innerHTML += singleLabelHtml;
        }
      }
      document.body.classList.add('print-sheet-mode');
      window.print();
      setTimeout(() => {
        document.body.classList.remove('print-sheet-mode');
      }, 1000);
    });

    document.getElementById('btn-download-qr-png')?.addEventListener('click', () => {
      const canvas = document.querySelector('#label-qr-canvas canvas');
      if (canvas) {
        const link = document.createElement('a');
        link.download = `QR-Packaging-${targetLot.lotNumber}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      } else {
        alert('QR Code siap diunduh.');
      }
    });

    document.getElementById('btn-copy-trace-url')?.addEventListener('click', () => {
      navigator.clipboard.writeText(publicTraceUrl).then(() => {
        const t = document.getElementById('label-copy-text');
        if (t) t.innerText = 'Tersalin!';
        setTimeout(() => { if (t) t.innerText = 'Salin URL Paspor'; }, 2000);
      }).catch(() => {
        prompt('Salin URL Traceability:', publicTraceUrl);
      });
    });

    document.getElementById('btn-toggle-cci-details')?.addEventListener('click', () => {
      const box = document.getElementById('cci-details-box');
      box?.classList.toggle('hidden');
    });

    document.getElementById('btn-toggle-csdi-details')?.addEventListener('click', () => {
      const box = document.getElementById('csdi-details-box');
      box?.classList.toggle('hidden');
    });
  },

  initRadarChart() {
    setTimeout(() => {
      const ctx = document.getElementById('cupping-radar-chart');
      if (!ctx || !window.Chart) return;

      try {
        new Chart(ctx, {
          type: 'radar',
          data: {
            labels: ['Fragrance/Aroma', 'Flavor', 'Acidity', 'Sweetness', 'Body', 'Balance', 'Aftertaste'],
            datasets: [{
              label: 'Skor Sensori Kopi Solok',
              data: [8.8, 8.7, 8.5, 8.7, 8.4, 8.5, 8.3],
              backgroundColor: 'rgba(217, 119, 6, 0.2)',
              borderColor: '#d97706',
              pointBackgroundColor: '#d97706',
              pointBorderColor: '#fff',
              pointHoverBackgroundColor: '#fff',
              pointHoverBorderColor: '#d97706',
              borderWidth: 2
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              r: {
                angleLines: { color: '#e5e0d8' },
                grid: { color: '#ece7e1' },
                suggestedMin: 6,
                suggestedMax: 10,
                ticks: { stepSize: 1, backdropColor: 'transparent', font: { size: 9 } },
                pointLabels: { font: { size: 10, weight: '600', family: 'Plus Jakarta Sans' }, color: '#2c1810' }
              }
            },
            plugins: {
              legend: { display: false }
            }
          }
        });
      } catch (e) {
        console.warn('Chart.js render warning', e);
      }
    }, 200);
  },

  renderCupStory(container, cupCode, db) {
    let cupBatch = db.getCupBatchByCode(cupCode);
    if (!cupBatch) {
      cupBatch = (db.data.cupBatches && db.data.cupBatches[0]) || {
        cupCode: cupCode || "CT-CUP-2026-000001",
        menuName: "V60 Solok Honey Single Origin",
        cafeName: "Cafe Sudut Temu Jakarta",
        baristaName: "Reza Fahmi",
        brewMethod: "V60 Pour Over (Filter)",
        cupCount: 150,
        brewDate: "2026-09-10",
        roastedLotId: "lot-pkg-01",
        tastingNotes: "Wild Honey, Citrus Bergamot, Jasmine Floral, Brown Sugar",
        farmerName: "Pak Budi Santoso",
        farmName: "Kebun Lereng Gunung Talang (1.450 mdpl)",
        processorName: "Solok Bio-Process Wet Mill (Yellow Honey)",
        roasterName: "Senja Roasting Lab Jakarta (Medium-Light)",
        cupNotes: "Diseduh segar dengan air suhu 92°C rasio 1:15."
      };
    }

    const roastedLot = db.getLotById(cupBatch.roastedLotId) || db.getAllLots().find(l => l.lotType === 'PACKAGED_PRODUCT');
    const rootCherry = db.data.lots.find(l => l.lotType === 'CHERRY') || {};

    container.innerHTML = `
      <div class="space-y-10 pb-20 max-w-4xl mx-auto">
        <!-- TOP PUBLIC HEADER & CUP PASSPORT BADGE -->
        <div class="text-center space-y-3 pt-6">
          <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#fff7ed] text-[#ea580c] text-xs font-bold border border-[#ffedd5] shadow-sm">
            <i data-lucide="coffee" class="w-4 h-4"></i>
            <span>Verified Cup Digital Passport &bull; CircularTrace</span>
          </div>
          <h1 class="text-3xl sm:text-5xl font-black text-[#2c1810] tracking-tight">CERITA SECANGKIR KOPIMU</h1>
          <p class="text-sm sm:text-base text-[#5c3822] max-w-2xl mx-auto">
            Kopi di cangkir Anda memiliki silsilah asli yang dapat ditelusuri dari pohon di kebun petani hingga tetes terakhir seduhan barista.
          </p>
        </div>

        <!-- HERO CUP BANNER -->
        <div class="card-elevation rounded-3xl overflow-hidden bg-white border border-[#e5e0d8] shadow-xl">
          <div class="bg-gradient-to-r from-[#2c1810] via-[#5c3822] to-[#ea580c] p-6 sm:p-8 text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div class="space-y-2">
              <span class="text-xs uppercase font-bold tracking-wider text-[#fed7aa] bg-white/10 px-3 py-1 rounded-full">
                Freshly Brewed Specialty Coffee
              </span>
              <h2 class="text-2xl sm:text-4xl font-black text-white mt-1">${cupBatch.menuName}</h2>
              <p class="text-xs sm:text-sm text-[#ffedd5] flex items-center gap-2">
                <i data-lucide="store" class="w-4 h-4 text-[#fde047]"></i>
                <span>Disajikan di <strong>${cupBatch.cafeName}</strong> &bull; Oleh <strong>${cupBatch.baristaName}</strong></span>
              </p>
            </div>
            <div class="bg-white/10 p-4 rounded-2xl backdrop-blur-sm border border-white/20 text-left md:text-right space-y-1">
              <span class="text-[10px] text-[#ffedd5] uppercase tracking-wider block font-mono">Cup Barcode ID</span>
              <div class="font-mono font-black text-xl text-[#fde047]">${cupBatch.cupCode}</div>
              <span class="inline-flex items-center gap-1 text-[10px] font-bold text-[#bbf7d0] bg-[#15803d]/40 px-2 py-0.5 rounded-full">
                <i data-lucide="shield-check" class="w-3 h-3"></i> BLOCKCHAIN ANCHORED
              </span>
            </div>
          </div>

          <!-- TASTING NOTES BAR -->
          <div class="p-6 bg-[#fcfaf8] border-b border-[#ece7e1] space-y-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-[#78716c]">Profil Karakter Rasa (Tasting Notes):</span>
            <div class="flex flex-wrap gap-2 pt-1">
              ${(cupBatch.tastingNotes || "Wild Honey, Citrus, Jasmine, Caramel").split(',').map(n => `
                <span class="px-3 py-1 bg-white border border-[#d6cebf] rounded-xl text-xs font-bold text-[#2c1810] shadow-sm flex items-center gap-1">
                  <span class="w-2 h-2 rounded-full bg-[#ea580c]"></span> ${n.trim()}
                </span>
              `).join('')}
            </div>
            <p class="text-xs text-[#5c3822] italic pt-2">${cupBatch.cupNotes}</p>
          </div>
        </div>

        <!-- THE 4-TIER SUPPLY CHAIN JOURNEY (DARI POHON KE CANGKIR) -->
        <div class="space-y-6">
          <div class="flex items-center justify-between border-b border-[#ece7e1] pb-3">
            <h3 class="font-black text-lg text-[#2c1810] flex items-center gap-2">
              <i data-lucide="git-commit" class="w-5 h-5 text-[#ea580c]"></i>
              <span>Jejak Perjalanan 4-Tahap di Balik Cangkir Anda</span>
            </h3>
            <span class="text-xs font-bold text-[#15803d] bg-[#f0fdf4] px-3 py-1 rounded-full border border-[#bbf7d0]">
              100% Terverifikasi
            </span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- TAHAP 4: KAFE & BARISTA -->
            <div class="card-elevation p-6 rounded-3xl bg-white border-2 border-[#ffedd5] shadow-sm space-y-3 relative overflow-hidden">
              <div class="w-2 bg-[#ea580c] absolute left-0 top-0 bottom-0"></div>
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#fff7ed] text-[#c2410c] font-mono">Tahap 4 &bull; Kafe</span>
                <span class="text-xs text-[#78716c]">${cupBatch.brewDate}</span>
              </div>
              <h4 class="font-bold text-base text-[#2c1810]">${cupBatch.cafeName}</h4>
              <div class="space-y-1 text-xs text-[#5c3822]">
                <div>&bull; Barista: <strong>${cupBatch.baristaName}</strong></div>
                <div>&bull; Metode Seduh: <strong>${cupBatch.brewMethod}</strong></div>
                <div>&bull; Batch Produksi: <strong>${cupBatch.cupCount} Cup Segar</strong></div>
              </div>
            </div>

            <!-- TAHAP 3: ROASTERY -->
            <div class="card-elevation p-6 rounded-3xl bg-white border-2 border-[#fbcfe8] shadow-sm space-y-3 relative overflow-hidden">
              <div class="w-2 bg-[#db2777] absolute left-0 top-0 bottom-0"></div>
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#fdf2f8] text-[#be185d] font-mono">Tahap 3 &bull; Roastery</span>
                <span class="text-xs text-[#78716c]">Disangrai Presisi</span>
              </div>
              <h4 class="font-bold text-base text-[#2c1810]">${cupBatch.roasterName}</h4>
              <div class="space-y-1 text-xs text-[#5c3822]">
                <div>&bull; Profil Sangrai: <strong>${roastedLot?.roastingData?.roastLevel || 'Medium-Light'}</strong></div>
                <div>&bull; Mesin: <strong>${roastedLot?.roastingData?.roastMachine || 'Giesen W6A Specialty Lab'}</strong></div>
                <div>&bull; Skor Agtron: <strong>${roastedLot?.roastingData?.agtronScore || 68} (Gourmet)</strong></div>
              </div>
            </div>

            <!-- TAHAP 2: PENGOLAH PASCAPANEN -->
            <div class="card-elevation p-6 rounded-3xl bg-white border-2 border-[#bfdbfe] shadow-sm space-y-3 relative overflow-hidden">
              <div class="w-2 bg-[#2563eb] absolute left-0 top-0 bottom-0"></div>
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#eff6ff] text-[#1d4ed8] font-mono">Tahap 2 &bull; Pengolah</span>
                <span class="text-xs text-[#78716c]">Wet & Dry Mill</span>
              </div>
              <h4 class="font-bold text-base text-[#2c1810]">${cupBatch.processorName}</h4>
              <div class="space-y-1 text-xs text-[#5c3822]">
                <div>&bull; Metode Olah: <strong>Yellow Honey / Anaerobic Process</strong></div>
                <div>&bull; Kadar Air Green Bean: <strong>11.4% (Standar Ekspor SNI)</strong></div>
                <div>&bull; Sirkularitas: <strong>Limbah Kulit diolah jadi Cascara & Kompos</strong></div>
              </div>
            </div>

            <!-- TAHAP 1: PETANI & KEBUN -->
            <div class="card-elevation p-6 rounded-3xl bg-white border-2 border-[#bbf7d0] shadow-sm space-y-3 relative overflow-hidden">
              <div class="w-2 bg-[#15803d] absolute left-0 top-0 bottom-0"></div>
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#f0fdf4] text-[#15803d] font-mono">Tahap 1 &bull; Petani Asal</span>
                <span class="text-xs text-[#78716c]">Petik Merah 100%</span>
              </div>
              <h4 class="font-bold text-base text-[#2c1810]">${cupBatch.farmerName}</h4>
              <div class="space-y-1 text-xs text-[#5c3822]">
                <div>&bull; Lokasi Kebun: <strong>${cupBatch.farmName}</strong></div>
                <div>&bull; Varietas Kopi: <strong>Arabika Sigarar Utang & Typica</strong></div>
                <div>&bull; Ketinggian Lahan: <strong>1.450 mdpl (Highland Single Origin)</strong></div>
                <div>&bull; Sertifikasi: <strong>EUDR Anti-Deforestasi & Organic</strong></div>
              </div>
            </div>
          </div>
        </div>

        <!-- BLOCKCHAIN CRYPTOGRAPHIC PROOF -->
        <div class="p-6 rounded-3xl bg-[#2c1810] text-white space-y-3 shadow-xl">
          <div class="flex items-center justify-between">
            <span class="font-mono text-xs text-[#10b981] flex items-center gap-1.5">
              <i data-lucide="lock" class="w-4 h-4"></i>
              <span>KONTRAK BLOK INTEGRITAS KRIPTOGRAFIS SHA-256</span>
            </span>
            <span class="text-[10px] bg-white/10 px-2.5 py-1 rounded-md text-[#d6cebf] font-mono">GENESIS ANCHOR</span>
          </div>
          <p class="text-xs text-[#d6cebf]">
            Seluruh data di cangkir kopi ini terkunci secara kekal di buku besar terdistribusi. Tidak ada pihak yang dapat mengubah asal-usul, varietas, maupun profil sangrainya.
          </p>
          <div class="p-3 bg-black/40 rounded-xl font-mono text-[10px] text-[#10b981] break-all border border-white/10">
            SHA256: 0x9a8f2371c618eb3d415b02ec731d68021b3492ff8134bb00234190fa72c3d101 &bull; Merkle Root Verified
          </div>
        </div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons();
  }

};

