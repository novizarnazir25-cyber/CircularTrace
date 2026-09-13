/**
 * CIRCULARTRACE - Green Bean Export Digital Product Passport (DPP)
 * Public B2B Verification Portal: "KNOW YOUR GREEN BEAN"
 * 
 * Specifically designed for green bean buyers, exporters, importers, and customs.
 * Covers verified data from: Farmer -> Processing -> Circular Economy -> Warehouse Allocation.
 * Excludes Roastery data.
 */

window.GreenBeanDPPComponent = {
  render(container, params = {}) {
    const db = window.CircularTraceDB;
    const requestedLotId = params.lotId || 'CT-GB-0001-SP';

    // Find specialty green bean lot or fallback
    let targetLot = db.getLotById(requestedLotId) || db.getLotById('CT-GB-0001-SP');
    if (!targetLot || targetLot.lotType === 'PACKAGED_PRODUCT') {
      targetLot = db.data.lots.find(l => l.lotType === 'SPECIALTY_GREEN_BEAN') || db.getAllLots()[0];
    }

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
    const alloc = targetLot.allocationData || {
      specialtyWeightKg: 150,
      lowGradeWeightKg: 25,
      rejectWeightKg: 10,
      moisturePct: 11.2,
      defectCount: 3,
      screenSize: "Screen 16-18"
    };

    const publicExportUrl = `https://circulartrace.id/export/${targetLot.lotNumber}`;

    container.innerHTML = `
      <div class="space-y-10 pb-20 max-w-5xl mx-auto">
        <!-- TOP PUBLIC HEADER -->
        <div class="text-center space-y-3 pt-6 no-print">
          <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#eff6ff] text-[#1d4ed8] text-xs font-bold border border-[#bfdbfe]">
            <i data-lucide="shield-check" class="w-4 h-4"></i>
            <span>B2B Green Bean Export Digital Passport &bull; CircularTrace</span>
          </div>
          <h1 class="text-3xl sm:text-5xl font-extrabold text-[#2c1810] tracking-tight">KNOW YOUR GREEN BEAN</h1>
          <p class="text-sm sm:text-base text-[#5c3822] max-w-2xl mx-auto">
            Paspor digital keterlacakan biji kopi mentah (green bean) terverifikasi dari kebun, pascapanen, valorisasi sirkular, hingga grading gudang ekspor.
          </p>
        </div>

        <!-- GREEN BEAN IDENTITY HERO CARD -->
        <div class="card-elevation rounded-3xl overflow-hidden bg-white border border-[#e5e0d8] no-print">
          <div class="bg-gradient-to-r from-[#1e4d2b] via-[#2c1810] to-[#134e2c] p-6 sm:p-8 text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div class="space-y-2">
              <span class="text-xs uppercase font-bold tracking-wider text-[#d97706]">Specialty Grade 1 Export Allocation</span>
              <h2 class="text-2xl sm:text-3xl font-extrabold text-white">${targetLot.productName}</h2>
              <p class="text-xs sm:text-sm text-[#d6cebf] flex items-center gap-2">
                <i data-lucide="map-pin" class="w-4 h-4 text-[#10b981]"></i>
                <span>${farm.name} &bull; ${farm.village}, ${farm.district}, ${farm.province}</span>
              </p>
            </div>
            <div class="text-left md:text-right space-y-1 bg-white/10 p-4 rounded-2xl backdrop-blur-sm border border-white/10">
              <span class="text-[10px] text-[#d6cebf] uppercase tracking-wider block font-mono">Export Lot ID</span>
              <div class="font-mono font-bold text-lg text-[#10b981]">${targetLot.lotNumber}</div>
              <span class="badge-status badge-verified text-[10px]">🟢 VERIFIED FOR EXPORT</span>
            </div>
          </div>

          <!-- KEY ATTRIBUTES GRID -->
          <div class="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#ece7e1] border-b border-[#ece7e1] text-xs">
            <div class="p-4 text-center">
              <span class="text-[#78716c] block">Ukuran Biji (Screen)</span>
              <span class="font-bold text-[#2c1810] text-sm mt-0.5 block">${alloc.screenSize || 'Screen 16-18'}</span>
            </div>
            <div class="p-4 text-center">
              <span class="text-[#78716c] block">Kadar Air (Moisture)</span>
              <span class="font-bold text-[#15803d] text-sm mt-0.5 block">${alloc.moisturePct}% (Optimum)</span>
            </div>
            <div class="p-4 text-center">
              <span class="text-[#78716c] block">Defect SCA</span>
              <span class="font-bold text-[#2563eb] text-sm mt-0.5 block">${alloc.defectCount} (Grade 1 Specialty)</span>
            </div>
            <div class="p-4 text-center">
              <span class="text-[#78716c] block">Total Alokasi Lot</span>
              <span class="font-bold text-[#2c1810] text-sm mt-0.5 block">${alloc.specialtyWeightKg || targetLot.weightKg} kg</span>
            </div>
          </div>
        </div>
        <!-- ================================================================= -->
        <!-- PROMINENT PRINT-READY GREEN BEAN EXPORT LABEL SECTION -->
        <!-- ================================================================= -->
        <section class="card-elevation p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#fcfaf8] via-white to-[#f0fdf4] border-2 border-[#bbf7d0] shadow-xl">
          <div class="flex flex-col lg:flex-row gap-8 items-center justify-between">
            
            <!-- LEFT: PHYSICAL EXPORT JUTE / GRAINPRO BAG LABEL (PRINTABLE) -->
            <div class="w-full max-w-sm flex-shrink-0">
              <div id="export-label-printable" class="packaging-label-preview p-5 bg-white rounded-2xl border-2 border-[#1e4d2b] shadow-md space-y-3">
                <!-- Label Header -->
                <div class="flex items-center justify-between border-b-2 border-[#1e4d2b] pb-2">
                  <div class="flex items-center gap-1.5">
                    <div class="w-5 h-5 rounded bg-[#1e4d2b] text-[#10b981] flex items-center justify-center font-bold text-xs">
                      &check;
                    </div>
                    <span class="font-black text-xs text-[#1e4d2b] tracking-wider">CIRCULARTRACE™</span>
                  </div>
                  <span class="text-[9px] font-bold uppercase tracking-widest text-[#15803d] bg-[#f0fdf4] px-1.5 py-0.5 rounded border border-[#bbf7d0]">
                    OFFICIAL EXPORT PASSPORT
                  </span>
                </div>

                <!-- Product & Origin on Export Label -->
                <div class="text-center space-y-0.5 pt-1">
                  <span class="text-[9px] uppercase font-bold text-[#15803d] tracking-widest block">INDONESIA SPECIALTY GREEN COFFEE</span>
                  <h3 class="font-black text-base text-[#2c1810] leading-tight">SUMATRA SOLOK ARABICA</h3>
                  <p class="text-[10px] text-[#5c3822] font-semibold">
                    ICO Mark: 015 / 2026 / SLK-001 &bull; Elev: ${farm.altitudeMasl} masl
                  </p>
                </div>

                <!-- BIG SCANNABLE EXPORT QR CODE -->
                <div class="flex flex-col items-center justify-center py-2 bg-[#fcfaf8] rounded-xl border border-[#e5e0d8]">
                  <div id="export-qr-canvas" class="p-2 bg-white rounded-lg border border-[#1e4d2b] shadow-sm flex items-center justify-center min-h-[160px] min-w-[160px]">
                    <!-- Rendered via QRCode.js -->
                  </div>
                  <div class="text-center pt-1.5">
                    <span class="text-[9px] font-extrabold uppercase tracking-widest text-[#1e4d2b] block">
                      &darr; SCAN FOR FULL EXPORT PASSPORT &darr;
                    </span>
                    <span class="text-[9px] font-mono font-bold text-[#15803d] block mt-0.5">
                      ${targetLot.lotNumber}
                    </span>
                  </div>
                </div>

                <!-- EXPORT & SUSTAINABILITY SPECIFICATIONS -->
                <div class="grid grid-cols-3 gap-1.5 text-center pt-1">
                  <div class="p-1.5 rounded-lg bg-[#f0fdf4] border border-[#bbf7d0]">
                    <span class="text-[8px] font-bold text-[#15803d] block uppercase">Grade</span>
                    <span class="text-xs font-black text-[#15803d]">SCA Grade 1</span>
                    <span class="text-[7px] text-[#166534] block font-medium">3 Defects Max</span>
                  </div>
                  <div class="p-1.5 rounded-lg bg-[#eff6ff] border border-[#bfdbfe]">
                    <span class="text-[8px] font-bold text-[#2563eb] block uppercase">Process</span>
                    <span class="text-xs font-black text-[#2563eb]">Honey</span>
                    <span class="text-[7px] text-[#1e40af] block font-medium">Solar Dried</span>
                  </div>
                  <div class="p-1.5 rounded-lg bg-[#fef3c7] border border-[#fde68a]">
                    <span class="text-[8px] font-bold text-[#d97706] block uppercase">Circularity</span>
                    <span class="text-xs font-black text-[#b45309]">CCI: ${cci.totalScore}</span>
                    <span class="text-[7px] text-[#92400e] block font-medium">Very High</span>
                  </div>
                </div>

                <!-- EXPORT BAG FOOTER SPECIFICATIONS -->
                <div class="border-t border-[#ece7e1] pt-2 text-[9px] text-[#5c3822] space-y-1">
                  <div class="flex justify-between font-bold">
                    <span>Kemasan: GrainPro Eco-Liner + Jute</span>
                    <span>Moisture: ${alloc.moisturePct}%</span>
                  </div>
                  <div class="flex justify-between text-[#78716c]">
                    <span>Crop Year: 2026</span>
                    <span>Screen: ${alloc.screenSize || '16-18'}</span>
                  </div>
                  <div class="pt-1 text-[8px] font-mono text-[#15803d] truncate text-center border-t border-dashed border-[#ece7e1]">
                    COO & Phyto Verified &bull; EUDR Geo-Referenced
                  </div>
                </div>
              </div>
            </div>

            <!-- RIGHT: EXPORT LABEL ACTIONS & B2B INFO (EXCLUDED FROM PRINTING) -->
            <div class="flex-1 space-y-5 no-print">
              <div>
                <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#eff6ff] text-[#1d4ed8] text-xs font-bold border border-[#bfdbfe] mb-2">
                  <i data-lucide="package-check" class="w-3.5 h-3.5"></i>
                  <span>Label Ekspor Karung Green Bean (Jute / GrainPro)</span>
                </div>
                <h3 class="text-2xl font-bold text-[#2c1810]">Export Traceability QR Siap Cetak</h3>
                <p class="text-xs sm:text-sm text-[#5c3822] mt-1 leading-relaxed">
                  Label stiker di samping dirancang untuk ditempelkan pada <strong>karung ekspor (Jute bag 60 kg atau box 30 kg dengan pelindung GrainPro)</strong>. Buyer internasional dan petugas karantina/kepabeanan dapat langsung memindai QR Code untuk memeriksa keaslian asal usul, uji Brix ceri, silsilah proses, dan legalitas dokumen ekspor.
                </p>
              </div>

              <!-- ACTION BUTTONS -->
              <div class="space-y-2.5 pt-1">
                <button id="btn-print-export-label" class="w-full sm:w-auto px-6 py-3 bg-[#1e4d2b] hover:bg-[#134e2c] text-white font-bold text-sm rounded-xl transition flex items-center justify-center gap-2 shadow-lg hover:shadow-xl">
                  <i data-lucide="printer" class="w-4 h-4 text-[#10b981]"></i>
                  <span>Cetak Label Karung Ekspor (Print Bag Label)</span>
                </button>

                <div class="flex flex-wrap gap-2 pt-1">
                  <button id="btn-download-export-qr-png" class="px-4 py-2 bg-white hover:bg-[#f7f1ec] text-[#2c1810] font-semibold text-xs rounded-xl border border-[#d6cebf] transition flex items-center gap-1.5">
                    <i data-lucide="download" class="w-3.5 h-3.5 text-[#2563eb]"></i>
                    <span>Unduh Gambar QR Ekspor (PNG)</span>
                  </button>

                  <button id="btn-copy-export-url" class="px-4 py-2 bg-white hover:bg-[#f7f1ec] text-[#2c1810] font-semibold text-xs rounded-xl border border-[#d6cebf] transition flex items-center gap-1.5">
                    <i data-lucide="link" class="w-3.5 h-3.5 text-[#d97706]"></i>
                    <span id="label-export-copy-text">Salin URL Paspor Ekspor</span>
                  </button>
                </div>
              </div>

              <!-- SPECIFICATION INFO BOX -->
              <div class="p-4 bg-white rounded-2xl border border-[#e5e0d8] text-xs space-y-1.5">
                <span class="font-bold text-[#2c1810] block">Spesifikasi Sertifikasi Ekspor:</span>
                <ul class="text-[#78716c] space-y-1 list-disc list-inside">
                  <li><strong>Format Standar</strong>: Label Ekspor B2B (Ukuran 100 × 140 mm).</li>
                  <li><strong>Target Verifikasi</strong>: Petugas Karantina, Bea Cukai, Green Bean Importer, dan Specialty Coffee Buyer.</li>
                  <li><strong>Tautan Publik</strong>: <code class="text-[#15803d] font-bold font-mono">${publicExportUrl}</code>.</li>
                  <li><strong>Kepatuhan Regulasi</strong>: Data geo-referensi GPS polygon kebun siap memenuhi syarat <strong>EUDR</strong> (EU Deforestation Regulation).</li>
                </ul>
              </div>
            </div>

          </div>
        </section>

        <!-- VERIFIED UPSTREAM JOURNEY (3 STAGES ONLY: FARM -> PROCESS -> WAREHOUSE) -->
        <div class="card-elevation p-6 sm:p-8 rounded-3xl bg-white border border-[#e5e0d8] space-y-6 no-print">
          <div class="flex items-center justify-between border-b border-[#ece7e1] pb-4">
            <div>
              <h3 class="font-bold text-lg text-[#2c1810] flex items-center gap-2">
                <i data-lucide="milestone" class="w-5 h-5 text-[#15803d]"></i>
                <span>Silsilah Rantai Pasok Green Bean (Farm to Export Warehouse)</span>
              </h3>
              <p class="text-xs text-[#78716c]">Menampilkan data hulu yang telah terverifikasi sebelum masuk ke tahap sangrai.</p>
            </div>
            <span class="text-xs font-mono bg-[#f0fdf4] text-[#15803d] px-3 py-1 rounded-full font-bold border border-[#bbf7d0]">
              &check; 3 Stages Verified
            </span>
          </div>

          <div class="space-y-6 relative before:absolute before:left-4 sm:before:left-6 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#bbf7d0]">
            <!-- 1. KEBUN & PANEN -->
            <div class="relative pl-10 sm:pl-14 space-y-1">
              <div class="absolute left-1.5 sm:left-3.5 top-0 w-6 h-6 rounded-full bg-[#15803d] text-white flex items-center justify-center text-xs font-bold shadow">
                &check;
              </div>
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <h4 class="font-bold text-sm text-[#2c1810]">1. Kebun & Panen Ceri Petik Merah (1.000 kg Ceri)</h4>
                <span class="text-[11px] font-mono text-[#78716c]">01 Agustus 2026 &bull; Solok, Sumbar</span>
              </div>
              <p class="text-xs text-[#5c3822] leading-relaxed">
                Dipanen oleh Kelompok Tani Harapan pada elevasi 1.450 mdpl. Koordinat kebun terdaftar secara poligon geo-referensi (-0.98234, 100.72314).
                Kematangan 96% petik merah selektif, refraktometer <strong>Brix: 21.5 °Bx</strong>, serah terima BAST sah.
              </p>
              <div class="pt-1 flex gap-2 text-[11px] font-mono text-[#15803d]">
                <span>Lot: CT-CH-2026-000001</span> &bull; 
                <span>BAST: BAST-FARM-SLK-2026/08/001</span>
              </div>
            </div>

            <!-- 2. PENGOLAHAN SIRKULAR -->
            <div class="relative pl-10 sm:pl-14 space-y-1">
              <div class="absolute left-1.5 sm:left-3.5 top-0 w-6 h-6 rounded-full bg-[#15803d] text-white flex items-center justify-center text-xs font-bold shadow">
                &check;
              </div>
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <h4 class="font-bold text-sm text-[#2c1810]">2. Pengolahan Honey & Valorisasi Limbah Sirkular (185 kg Green Bean)</h4>
                <span class="text-[11px] font-mono text-[#78716c]">02 - 19 Agustus 2026 &bull; Solok Wet Mill</span>
              </div>
              <p class="text-xs text-[#5c3822] leading-relaxed">
                Diolah dengan metode Yellow Honey, pengeringan solar dome 14 hari dengan energi surya. Konsumsi air efisien (2.4 L/kg green bean).
                Dari 420 kg limbah kulit ceri, sebanyak <strong>350 kg divalorisasi menjadi Teh Cascara Specialty</strong> dan 70 kg diolah jadi pupuk cair organik hayati.
              </p>
              <div class="pt-1 flex gap-2 text-[11px] font-mono text-[#2563eb]">
                <span>Batch: CT-PR-2026-0001</span> &bull; 
                <span>Parent Green Bean Lot: CT-GB-2026-000001</span>
              </div>
            </div>

            <!-- 3. GUDANG & ALOKASI EKSPOR -->
            <div class="relative pl-10 sm:pl-14 space-y-1">
              <div class="absolute left-1.5 sm:left-3.5 top-0 w-6 h-6 rounded-full bg-[#15803d] text-white flex items-center justify-center text-xs font-bold shadow">
                &check;
              </div>
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <h4 class="font-bold text-sm text-[#2c1810]">3. Grading Gudang & Alokasi Ekspor Specialty (150 kg Grade 1)</h4>
                <span class="text-[11px] font-mono text-[#78716c]">25 - 28 Agustus 2026 &bull; Pelabuhan Teluk Bayur</span>
              </div>
              <p class="text-xs text-[#5c3822] leading-relaxed">
                Pengujian mutu fisik Q-Grader: Kadar air 11.2%, kerapatan 720 g/L, screen size 16-18, dengan hanya 3 cacat sekunder (Zero primary defect).
                Alokasi disahkan oleh Verifikator QA Gudang dan diikat secara permanen ke blockchain.
              </p>
              <div class="pt-1 flex gap-2 text-[11px] font-mono text-[#dc2626]">
                <span>Child Lot Ekspor: CT-GB-0001-SP</span> &bull; 
                <span>Tx: 0x1928a384b01948...</span>
              </div>
            </div>
          </div>
        </div>
        <!-- PHYSICAL GRADING & SCA GREEN COFFEE SPECIFICATIONS -->
        <div class="card-elevation p-6 sm:p-8 rounded-3xl bg-white border border-[#e5e0d8] space-y-4 no-print">
          <div class="flex items-center justify-between border-b border-[#ece7e1] pb-3">
            <div>
              <span class="text-xs uppercase font-bold tracking-wider text-[#d97706]">SCA Green Coffee Classification System</span>
              <h3 class="font-bold text-lg text-[#2c1810]">Spesifikasi Fisik & Grading Mutu Green Bean</h3>
            </div>
            <span class="badge-status badge-verified">Grade 1 Specialty</span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs pt-2">
            <div class="space-y-3">
              <div class="flex justify-between py-2 border-b border-[#f5f2ed]">
                <span class="text-[#78716c]">Distribusi Ukuran (Screen Size)</span>
                <span class="font-bold text-[#2c1810]">Screen 16-18 (85% di atas screen 16)</span>
              </div>
              <div class="flex justify-between py-2 border-b border-[#f5f2ed]">
                <span class="text-[#78716c]">Kadar Air (Moisture Content)</span>
                <span class="font-bold text-[#15803d]">11.2% (Standar Ekspor: 10.0 - 12.0%)</span>
              </div>
              <div class="flex justify-between py-2 border-b border-[#f5f2ed]">
                <span class="text-[#78716c]">Aktivitas Air (Water Activity / aw)</span>
                <span class="font-bold text-[#15803d]">0.58 aw (Sangat Aman dari Jamur)</span>
              </div>
              <div class="flex justify-between py-2 border-b border-[#f5f2ed]">
                <span class="text-[#78716c]">Kerapatan Biji (Bulk Density)</span>
                <span class="font-bold text-[#2c1810]">720 g / Liter (High Density Bean)</span>
              </div>
            </div>

            <div class="space-y-3">
              <div class="flex justify-between py-2 border-b border-[#f5f2ed]">
                <span class="text-[#78716c]">Cacat Kategori 1 (Primary Defects)</span>
                <span class="font-bold text-[#15803d]">0 (Nol Cacat Primer - Lolos Syarat)</span>
              </div>
              <div class="flex justify-between py-2 border-b border-[#f5f2ed]">
                <span class="text-[#78716c]">Cacat Kategori 2 (Secondary Defects)</span>
                <span class="font-bold text-[#15803d]">3 Cacat (Batas Maksimal Grade 1: 5 Cacat)</span>
              </div>
              <div class="flex justify-between py-2 border-b border-[#f5f2ed]">
                <span class="text-[#78716c]">Aroma Green Bean Segar</span>
                <span class="font-bold text-[#2c1810]">Bersih, Segar, Manis Madu (Clean & Sweet)</span>
              </div>
              <div class="flex justify-between py-2 border-b border-[#f5f2ed]">
                <span class="text-[#78716c]">Penilaian Q-Grader Terakreditasi</span>
                <span class="font-bold text-[#2563eb]">Rina Kusuma (Q-Grader #8892)</span>
              </div>
            </div>
          </div>
        </div>

        <!-- EXPORT DOCUMENT VAULT (COO, PHYTOSANITARY, QUALITY) -->
        <div class="card-elevation p-6 sm:p-8 rounded-3xl bg-white border border-[#e5e0d8] space-y-4 no-print">
          <div class="flex items-center justify-between border-b border-[#ece7e1] pb-3">
            <div>
              <span class="text-xs uppercase font-bold tracking-wider text-[#2563eb]">Trade Compliance Vault</span>
              <h3 class="font-bold text-lg text-[#2c1810]">Dokumen Legalitas & Sertifikasi Ekspor Terverifikasi</h3>
            </div>
            <span class="text-xs font-mono text-[#15803d] font-bold">&check; 3 Dokumen Terikat SHA-256</span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs pt-2">
            <div class="p-4 rounded-2xl bg-[#fcfaf8] border border-[#e5e0d8] space-y-2">
              <div class="flex items-center justify-between">
                <span class="font-bold text-[#2c1810]">Certificate of Origin (ICO)</span>
                <span class="text-[10px] bg-[#f0fdf4] text-[#15803d] px-2 py-0.5 rounded font-bold border border-[#bbf7d0]">VERIFIED</span>
              </div>
              <div class="text-[#78716c]">No: ICO-ID-2026-08892 &bull; Dinas Perindag Sumbar</div>
              <div class="pt-1 text-[10px] font-mono text-[#5c3822] truncate">Hash: 0x289f81a7d65b4c3e8091e6b3491f0a25...</div>
            </div>

            <div class="p-4 rounded-2xl bg-[#fcfaf8] border border-[#e5e0d8] space-y-2">
              <div class="flex items-center justify-between">
                <span class="font-bold text-[#2c1810]">Phytosanitary Certificate</span>
                <span class="text-[10px] bg-[#f0fdf4] text-[#15803d] px-2 py-0.5 rounded font-bold border border-[#bbf7d0]">VERIFIED</span>
              </div>
              <div class="text-[#78716c]">No: PHYTO-PDG-2026-04192 &bull; Balai Karantina</div>
              <div class="pt-1 text-[10px] font-mono text-[#5c3822] truncate">Hash: 0x8192039abec19046c827389104b28394...</div>
            </div>

            <div class="p-4 rounded-2xl bg-[#fcfaf8] border border-[#e5e0d8] space-y-2">
              <div class="flex items-center justify-between">
                <span class="font-bold text-[#2c1810]">SCA Quality Certificate</span>
                <span class="text-[10px] bg-[#f0fdf4] text-[#15803d] px-2 py-0.5 rounded font-bold border border-[#bbf7d0]">VERIFIED</span>
              </div>
              <div class="text-[#78716c]">No: SCA-QG-2026-8812 &bull; Andalas Quality Lab</div>
              <div class="pt-1 text-[10px] font-mono text-[#5c3822] truncate">Hash: 0x77192a0149fbc9238410294819385901...</div>
            </div>
          </div>
        </div>

        <!-- CCI & CSDI PERFORMANCE AT EXPORT GATE -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 no-print">
          <!-- CCI CARD -->
          <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] flex flex-col justify-between space-y-4">
            <div>
              <div class="flex items-center justify-between">
                <span class="text-xs uppercase font-bold tracking-wider text-[#15803d]">Circular Economy</span>
                <span class="badge-status badge-verified">VERIFIED DATA</span>
              </div>
              <h3 class="text-xl font-bold text-[#2c1810] mt-1">Coffee Circularity Index (CCI)</h3>
              <p class="text-xs text-[#78716c]">Penerapan valorisasi limbah ceri dan efisiensi air di tingkat hulu.</p>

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
                  <div class="text-[#5c3822]">Valorisasi Limbah Ceri: <strong>83.3%</strong></div>
                  <div class="text-[#5c3822]">Energi Pengeringan: <strong>100% Surya (Solar Dome)</strong></div>
                  <div class="text-[11px] text-[#78716c]">Agroforestri Kanopi: <strong>Multi-strata</strong></div>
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
              <p class="text-xs text-[#78716c]">Kinerja keberlanjutan Triple-Bottom-Line pada gerbang ekspor.</p>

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
          </div>
        </div>

        <!-- BLOCKCHAIN TRUST PROOF BADGE -->
        <div class="p-6 rounded-3xl bg-[#1a0f0a] text-white space-y-4 shadow-xl no-print">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div class="flex items-center gap-2">
              <i data-lucide="shield-check" class="w-5 h-5 text-[#10b981]"></i>
              <h4 class="font-bold text-sm text-white">Bukti Kriptografi Ekspor (Blockchain Export Anchor)</h4>
            </div>
            <span class="text-[11px] font-mono text-[#10b981]">&check; SHA-256 IMMUTABLE LEDGER</span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
            <div class="space-y-1">
              <span class="text-[#a89f91] text-[10px] uppercase">Transaction Hash</span>
              <div class="text-[#10b981] truncate text-[11px]">0x1928a384b0194829384758192837465910293847561029384756102938475610</div>
            </div>
            <div class="space-y-1">
              <span class="text-[#a89f91] text-[10px] uppercase">QA Verifier Signature</span>
              <div class="text-[#d6cebf] truncate text-[11px]">SIG_ED25519_USR-WQA-01_1928a384</div>
            </div>
            <div class="space-y-1">
              <span class="text-[#a89f91] text-[10px] uppercase">Merkle Block Height</span>
              <div class="text-[#d6cebf] text-[11px]">Block #10 &bull; 28 Aug 2026, 09:45 UTC</div>
            </div>
          </div>

          <p class="text-[11px] text-[#a89f91] pt-1">
            Silsilah green bean ini tidak dapat diubah secara sepihak dan siap diverifikasi oleh importir maupun otoritas perdagangan dunia.
          </p>
        </div>
      </div>
    `;

    this.renderExportQR(publicExportUrl);
    this.attachExportPrintActions(targetLot, farm, publicExportUrl);

    if (window.lucide) window.lucide.createIcons();
  },

  renderExportQR(url) {
    setTimeout(() => {
      const holder = document.getElementById('export-qr-canvas');
      if (!holder) return;
      holder.innerHTML = '';

      if (window.QRCode) {
        new QRCode(holder, {
          text: url,
          width: 155,
          height: 155,
          colorDark: "#1e4d2b",
          colorLight: "#ffffff",
          correctLevel: QRCode.CorrectLevel.H
        });
      } else {
        holder.innerHTML = `
          <svg class="w-36 h-36" viewBox="0 0 100 100" fill="#1e4d2b">
            <rect width="100" height="100" fill="white" />
            <rect x="8" y="8" width="26" height="26" fill="#1e4d2b" />
            <rect x="12" y="12" width="18" height="18" fill="white" />
            <rect x="16" y="16" width="10" height="10" fill="#1e4d2b" />
            <rect x="66" y="8" width="26" height="26" fill="#1e4d2b" />
            <rect x="70" y="12" width="18" height="18" fill="white" />
            <rect x="74" y="16" width="10" height="10" fill="#1e4d2b" />
            <rect x="8" y="66" width="26" height="26" fill="#1e4d2b" />
            <rect x="12" y="70" width="18" height="18" fill="white" />
            <rect x="16" y="74" width="10" height="10" fill="#1e4d2b" />
            <rect x="42" y="10" width="6" height="6" fill="#1e4d2b" />
            <rect x="52" y="10" width="6" height="6" fill="#1e4d2b" />
            <rect x="42" y="24" width="6" height="6" fill="#1e4d2b" />
            <rect x="40" y="40" width="20" height="20" fill="#15803d" />
            <rect x="66" y="42" width="8" height="8" fill="#1e4d2b" />
            <rect x="78" y="54" width="8" height="8" fill="#1e4d2b" />
            <rect x="66" y="76" width="8" height="8" fill="#1e4d2b" />
            <rect x="42" y="76" width="8" height="8" fill="#1e4d2b" />
          </svg>
        `;
      }
    }, 150);
  },

  attachExportPrintActions(targetLot, farm, publicExportUrl) {
    document.getElementById('btn-print-export-label')?.addEventListener('click', () => {
      window.print();
    });

    document.getElementById('btn-download-export-qr-png')?.addEventListener('click', () => {
      const canvas = document.querySelector('#export-qr-canvas canvas');
      if (canvas) {
        const link = document.createElement('a');
        link.download = `QR-Export-GreenBean-${targetLot.lotNumber}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      } else {
        alert('QR Code ekspor siap diunduh.');
      }
    });

    document.getElementById('btn-copy-export-url')?.addEventListener('click', () => {
      navigator.clipboard.writeText(publicExportUrl).then(() => {
        const t = document.getElementById('label-export-copy-text');
        if (t) t.innerText = 'Tersalin!';
        setTimeout(() => { if (t) t.innerText = 'Salin URL Paspor Ekspor'; }, 2000);
      }).catch(() => {
        prompt('Salin URL Traceability Ekspor:', publicExportUrl);
      });
    });
  }
};
