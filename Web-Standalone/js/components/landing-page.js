/**
 * CIRCULARTRACE - Public Landing Page Component
 */

window.LandingPageComponent = {
  render(container) {
    container.innerHTML = `
      <div class="space-y-20 pb-20">
        <!-- HERO SECTION -->
        <section class="relative pt-12 pb-20 lg:pt-20 lg:pb-28 overflow-hidden bg-gradient-to-b from-[#f7f1ec] via-white to-[#fcfbfa]">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center max-w-3xl mx-auto space-y-6">
              <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#e8f5e9] text-[#15803d] text-xs sm:text-sm font-semibold border border-[#c8e6c9]">
                <i data-lucide="shield-check" class="w-4 h-4"></i>
                <span>Blockchain-Verified Coffee Circular Economy Platform</span>
              </div>
              
              <h1 class="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#2c1810] tracking-tight leading-tight">
                From Farm to Cup.<br/>
                <span class="bg-clip-text text-transparent bg-gradient-to-r from-[#2c1810] via-[#15803d] to-[#d97706]">
                  Verified. Circular. Sustainable.
                </span>
              </h1>
              
              <p class="text-lg sm:text-xl text-[#5c3822] leading-relaxed">
                Platform digital pertama yang melacak perjalanan kopi dari kebun hingga cangkir konsumen, memvalidasi pemanfaatan limbah sirkular, menghitung <strong>CCI</strong> & <strong>CSDI</strong> secara saintifik, dan mengamankan integritas data melalui <em>Blockchain Trust Layer</em>.
              </p>

              <!-- TRACE YOUR COFFEE SEARCH BOX -->
              <div class="pt-6 max-w-2xl mx-auto">
                <div class="bg-white p-2.5 rounded-2xl shadow-xl border border-[#e5e0d8] flex flex-col sm:flex-row gap-2">
                  <div class="flex-1 flex items-center px-4 py-2 gap-3 bg-[#fcfaf8] rounded-xl border border-[#ece7e1]">
                    <i data-lucide="search" class="w-5 h-5 text-[#7c4d32]"></i>
                    <input 
                      id="landing-search-input" 
                      type="text" 
                      placeholder="Masukkan Traceability ID (contoh: CT-PK-2026-000001)..." 
                      class="w-full bg-transparent text-[#2c1810] text-sm focus:outline-none placeholder-[#a89f91]"
                      value="CT-PK-2026-000001"
                    />
                  </div>
                  <button 
                    id="btn-landing-trace" 
                    class="px-7 py-3.5 bg-[#2c1810] hover:bg-[#3d2314] text-white font-semibold text-sm rounded-xl transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
                  >
                    <i data-lucide="qr-code" class="w-4 h-4"></i>
                    <span>Trace Kopi</span>
                  </button>
                </div>
                
                <!-- Quick Demo Links -->
                <div class="flex flex-wrap items-center justify-center gap-2 pt-3 text-xs text-[#78716c]">
                  <span class="font-medium text-[#5c3822]">Coba Demo ID:</span>
                  <button class="quick-trace-btn px-2.5 py-1 bg-white hover:bg-[#f7f1ec] border border-[#e5e0d8] rounded-lg text-[#2c1810] font-mono transition" data-lot="CT-PK-2026-000001">
                    CT-PK-2026-000001 (Consumer Passport)
                  </button>
                  <button class="quick-trace-btn px-2.5 py-1 bg-white hover:bg-[#f7f1ec] border border-[#e5e0d8] rounded-lg text-[#2c1810] font-mono transition" data-lot="CT-GB-0001-SP">
                    CT-GB-0001-SP (Export Green Bean)
                  </button>
                </div>
              </div>

              <!-- Quick CTAs -->
              <div class="flex flex-wrap justify-center gap-4 pt-4">
                <button id="btn-hero-login" class="px-6 py-3 bg-[#15803d] hover:bg-[#166534] text-white font-semibold text-sm rounded-xl transition flex items-center gap-2 shadow">
                  <i data-lucide="log-in" class="w-4 h-4"></i>
                  <span>Masuk Dashboard Stakeholder</span>
                </button>
                <button id="btn-hero-howitworks" class="px-6 py-3 bg-white hover:bg-[#f7f1ec] text-[#2c1810] font-semibold text-sm rounded-xl border border-[#e5e0d8] transition flex items-center gap-2">
                  <i data-lucide="workflow" class="w-4 h-4"></i>
                  <span>Pelajari Alur Kerja</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        <!-- VALUE PILLARS & ARCHITECTURE HIGHLIGHT -->
        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="text-center max-w-3xl mx-auto mb-14">
            <span class="text-xs uppercase font-bold tracking-wider text-[#15803d]">Prinsip Desain Utama</span>
            <h2 class="text-3xl font-bold text-[#2c1810] mt-1">Simple Outside, Powerful Inside</h2>
            <p class="text-sm text-[#78716c] mt-2">
              Sistem menyederhanakan rantai data yang rumit menjadi alur 5 langkah intuitif tanpa mengekspos beban kriptografi kepada pengguna awam.
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div class="card-elevation p-6 rounded-2xl bg-white border border-[#e5e0d8] flex flex-col justify-between">
              <div>
                <div class="w-12 h-12 rounded-xl bg-[#f0fdf4] text-[#15803d] flex items-center justify-center mb-4">
                  <i data-lucide="git-branch" class="w-6 h-6"></i>
                </div>
                <h3 class="text-lg font-bold text-[#2c1810]">Lot-Based Genealogy</h3>
                <p class="text-sm text-[#78716c] mt-2 leading-relaxed">
                  Silsilah tak terputus dari Ceri Panen Petani (Parent Lot) &rarr; Pengolahan Basah &rarr; Green Bean &rarr; Grading Gudang &rarr; Roasting Batch &rarr; Kemasan Konsumen.
                </p>
              </div>
              <div class="mt-4 pt-4 border-t border-[#f5f2ed] text-xs font-semibold text-[#15803d] flex items-center gap-1">
                <span>Material Balance Enforced</span>
                <i data-lucide="check" class="w-3.5 h-3.5"></i>
              </div>
            </div>

            <div class="card-elevation p-6 rounded-2xl bg-white border border-[#e5e0d8] flex flex-col justify-between">
              <div>
                <div class="w-12 h-12 rounded-xl bg-[#fef3c7] text-[#d97706] flex items-center justify-center mb-4">
                  <i data-lucide="recycle" class="w-6 h-6"></i>
                </div>
                <h3 class="text-lg font-bold text-[#2c1810]">Circular Economy</h3>
                <p class="text-sm text-[#78716c] mt-2 leading-relaxed">
                  Pencatatan kuantitatif setiap kilogram limbah (pulp, kulit tanduk, lendir, air limbah) dan rasio valorisasinya menjadi cascara, biochar, kompos, serta pupuk organik hayati.
                </p>
              </div>
              <div class="mt-4 pt-4 border-t border-[#f5f2ed] text-xs font-semibold text-[#d97706] flex items-center gap-1">
                <span>Waste Valued as Asset</span>
                <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
              </div>
            </div>

            <div class="card-elevation p-6 rounded-2xl bg-white border border-[#e5e0d8] flex flex-col justify-between">
              <div>
                <div class="w-12 h-12 rounded-xl bg-[#eff6ff] text-[#2563eb] flex items-center justify-center mb-4">
                  <i data-lucide="gauge" class="w-6 h-6"></i>
                </div>
                <h3 class="text-lg font-bold text-[#2c1810]">Decoupled CCI & CSDI</h3>
                <p class="text-sm text-[#78716c] mt-2 leading-relaxed">
                  Calculation engine terpisah untuk Coffee Circularity Index (CCI) dan Coffee Sustainable Development Index (CSDI). Indikator & bobot dapat disesuaikan untuk riset akademis dan regulasi EUDR.
                </p>
              </div>
              <div class="mt-4 pt-4 border-t border-[#f5f2ed] text-xs font-semibold text-[#2563eb] flex items-center gap-1">
                <span>Dynamic Weight Tuning</span>
                <i data-lucide="sliders" class="w-3.5 h-3.5"></i>
              </div>
            </div>

            <div class="card-elevation p-6 rounded-2xl bg-white border border-[#e5e0d8] flex flex-col justify-between">
              <div>
                <div class="w-12 h-12 rounded-xl bg-[#f7f1ec] text-[#2c1810] flex items-center justify-center mb-4">
                  <i data-lucide="blocks" class="w-6 h-6"></i>
                </div>
                <h3 class="text-lg font-bold text-[#2c1810]">Blockchain Trust Layer</h3>
                <p class="text-sm text-[#78716c] mt-2 leading-relaxed">
                  Setiap event panen, uji Brix, BAST serah terima, audit valorisasi, dan dokumen ekspor di-anchor dengan SHA-256 dan Merkle Tree ke ledger yang tidak dapat dimanipulasi.
                </p>
              </div>
              <div class="mt-4 pt-4 border-t border-[#f5f2ed] text-xs font-semibold text-[#2c1810] flex items-center gap-1">
                <span>Zero-Falsification Trail</span>
                <i data-lucide="shield" class="w-3.5 h-3.5"></i>
              </div>
            </div>
          </div>
        </section>

        <!-- HOW IT WORKS STEPPER -->
        <section id="how-it-works-section" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div class="bg-gradient-to-br from-[#2c1810] to-[#1a0f0a] rounded-3xl p-8 sm:p-12 text-white shadow-2xl">
            <div class="text-center max-w-3xl mx-auto mb-12">
              <span class="text-xs uppercase font-bold tracking-wider text-[#10b981]">Alur Kerja Inti</span>
              <h2 class="text-3xl font-bold mt-1">Select Lot &rarr; Record &rarr; Calculate &rarr; Verify &rarr; Publish QR</h2>
              <p class="text-sm text-[#d6cebf] mt-2">
                4 Gate Verifikasi berjenjang memastikan hanya data yang telah terbukti secara fisik dan matematis yang berhak tampil di kemasan ekspor maupun konsumen.
              </p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-5 gap-4 relative">
              <!-- Step 1 -->
              <div class="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/10 flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between mb-3">
                    <span class="text-2xl font-black text-[#10b981]">01</span>
                    <span class="text-xs px-2 py-0.5 rounded bg-white/20 text-white font-medium">Kebun & Ceri</span>
                  </div>
                  <h4 class="font-bold text-base text-white">Petani Catat Panen</h4>
                  <p class="text-xs text-[#d6cebf] mt-2 leading-relaxed">
                    Petani mencatat polygon GPS kebun, varietas, dan bobot ceri petik merah (1.000 kg). Status awal: 🟠 RECORDED.
                  </p>
                </div>
                <div class="mt-4 pt-3 border-t border-white/10 text-xs text-[#10b981] font-semibold flex items-center gap-1">
                  <i data-lucide="check-circle" class="w-3.5 h-3.5"></i>
                  <span>Uji Brix & BAST</span>
                </div>
              </div>

              <!-- Step 2 -->
              <div class="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/10 flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between mb-3">
                    <span class="text-2xl font-black text-[#10b981]">02</span>
                    <span class="text-xs px-2 py-0.5 rounded bg-white/20 text-white font-medium">Pascapanen</span>
                  </div>
                  <h4 class="font-bold text-base text-white">Pengolah & Sirkular</h4>
                  <p class="text-xs text-[#d6cebf] mt-2 leading-relaxed">
                    Proses Honey/Washed, catat 420 kg pulp dan valorisasi 350 kg cascara, hitung Material Balance green bean 185 kg.
                  </p>
                </div>
                <div class="mt-4 pt-3 border-t border-white/10 text-xs text-[#10b981] font-semibold flex items-center gap-1">
                  <i data-lucide="check-circle" class="w-3.5 h-3.5"></i>
                  <span>Audit Mass Balance</span>
                </div>
              </div>

              <!-- Step 3 -->
              <div class="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/10 flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between mb-3">
                    <span class="text-2xl font-black text-[#10b981]">03</span>
                    <span class="text-xs px-2 py-0.5 rounded bg-white/20 text-white font-medium">Kalkulasi</span>
                  </div>
                  <h4 class="font-bold text-base text-white">Kalkulasi CCI & CSDI</h4>
                  <p class="text-xs text-[#d6cebf] mt-2 leading-relaxed">
                    Engine menghitung skor ekonomi sirkular (CCI: 82.4) dan indeks keberlanjutan ESG (CSDI: 78.6) secara transparan.
                  </p>
                </div>
                <div class="mt-4 pt-3 border-t border-white/10 text-xs text-[#10b981] font-semibold flex items-center gap-1">
                  <i data-lucide="check-circle" class="w-3.5 h-3.5"></i>
                  <span>Saintifik & Dinamis</span>
                </div>
              </div>

              <!-- Step 4 -->
              <div class="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/10 flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between mb-3">
                    <span class="text-2xl font-black text-[#10b981]">04</span>
                    <span class="text-xs px-2 py-0.5 rounded bg-white/20 text-white font-medium">Gudang Ekspor</span>
                  </div>
                  <h4 class="font-bold text-base text-white">Alokasi Mutu & Ekspor</h4>
                  <p class="text-xs text-[#d6cebf] mt-2 leading-relaxed">
                    Alokasi specialty, upload COO & Fitosanitari. Auditor QA mengesahkan dan menerbitkan <strong>Export QR Code</strong>.
                  </p>
                </div>
                <div class="mt-4 pt-3 border-t border-white/10 text-xs text-[#10b981] font-semibold flex items-center gap-1">
                  <i data-lucide="check-circle" class="w-3.5 h-3.5"></i>
                  <span>B2B Export Passport</span>
                </div>
              </div>

              <!-- Step 5 -->
              <div class="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/10 flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between mb-3">
                    <span class="text-2xl font-black text-[#10b981]">05</span>
                    <span class="text-xs px-2 py-0.5 rounded bg-white/20 text-white font-medium">Roastery & DPP</span>
                  </div>
                  <h4 class="font-bold text-base text-white">Roast, Pack & QR</h4>
                  <p class="text-xs text-[#d6cebf] mt-2 leading-relaxed">
                    Sangrai artisan, profil sensori (86.5 SCA), kemasan konsumen, dan publikasi <strong>Consumer Digital Product Passport</strong>.
                  </p>
                </div>
                <div class="mt-4 pt-3 border-t border-white/10 text-xs text-[#10b981] font-semibold flex items-center gap-1">
                  <i data-lucide="check-circle" class="w-3.5 h-3.5"></i>
                  <span>Consumer Verified</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- STAKEHOLDER ECOSYSTEM -->
        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="text-center max-w-2xl mx-auto mb-12">
            <span class="text-xs uppercase font-bold tracking-wider text-[#7c4d32]">Multi-Stakeholder Architecture</span>
            <h2 class="text-3xl font-bold text-[#2c1810] mt-1">9 Peran Terintegrasi, Satu Rantai Kebenaran</h2>
            <p class="text-sm text-[#78716c] mt-2">
              Setiap pihak memiliki dashboard spesifik yang ringkas, tanpa kerumitan teknis blockchain.
            </p>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 text-center">
            <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8] hover:border-[#15803d] transition">
              <div class="w-12 h-12 mx-auto rounded-full bg-[#f0fdf4] text-[#15803d] flex items-center justify-center mb-3">
                <i data-lucide="sprout" class="w-6 h-6"></i>
              </div>
              <h4 class="font-bold text-sm text-[#2c1810]">1. Petani Kopi</h4>
              <p class="text-xs text-[#78716c] mt-1">Kebun, GPS, & Panen Ceri</p>
            </div>

            <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8] hover:border-[#15803d] transition">
              <div class="w-12 h-12 mx-auto rounded-full bg-[#fef3c7] text-[#d97706] flex items-center justify-center mb-3">
                <i data-lucide="clipboard-check" class="w-6 h-6"></i>
              </div>
              <h4 class="font-bold text-sm text-[#2c1810]">2. Verifikator Petani</h4>
              <p class="text-xs text-[#78716c] mt-1">Uji Brix & Validasi BAST</p>
            </div>

            <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8] hover:border-[#15803d] transition">
              <div class="w-12 h-12 mx-auto rounded-full bg-[#eff6ff] text-[#2563eb] flex items-center justify-center mb-3">
                <i data-lucide="factory" class="w-6 h-6"></i>
              </div>
              <h4 class="font-bold text-sm text-[#2c1810]">3. Pengolah (Processor)</h4>
              <p class="text-xs text-[#78716c] mt-1">Pascapanen & Valorisasi</p>
            </div>

            <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8] hover:border-[#15803d] transition">
              <div class="w-12 h-12 mx-auto rounded-full bg-[#f3e8ff] text-[#9333ea] flex items-center justify-center mb-3">
                <i data-lucide="shield-alert" class="w-6 h-6"></i>
              </div>
              <h4 class="font-bold text-sm text-[#2c1810]">4. Verifikator Pengolah</h4>
              <p class="text-xs text-[#78716c] mt-1">Audit Mass Balance</p>
            </div>

            <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8] hover:border-[#15803d] transition">
              <div class="w-12 h-12 mx-auto rounded-full bg-[#fef2f2] text-[#dc2626] flex items-center justify-center mb-3">
                <i data-lucide="warehouse" class="w-6 h-6"></i>
              </div>
              <h4 class="font-bold text-sm text-[#2c1810]">5. Gudang / Eksportir</h4>
              <p class="text-xs text-[#78716c] mt-1">Alokasi Grade & Dokumen</p>
            </div>

            <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8] hover:border-[#15803d] transition">
              <div class="w-12 h-12 mx-auto rounded-full bg-[#e0e7ff] text-[#4f46e5] flex items-center justify-center mb-3">
                <i data-lucide="file-check-2" class="w-6 h-6"></i>
              </div>
              <h4 class="font-bold text-sm text-[#2c1810]">6. Verifikator QA Gudang</h4>
              <p class="text-xs text-[#78716c] mt-1">Rilis Export Traceability QR</p>
            </div>

            <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8] hover:border-[#15803d] transition">
              <div class="w-12 h-12 mx-auto rounded-full bg-[#fdf2f8] text-[#db2777] flex items-center justify-center mb-3">
                <i data-lucide="flame" class="w-6 h-6"></i>
              </div>
              <h4 class="font-bold text-sm text-[#2c1810]">7. Roastery</h4>
              <p class="text-xs text-[#78716c] mt-1">Roast Profile & Kemasan</p>
            </div>

            <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8] hover:border-[#15803d] transition">
              <div class="w-12 h-12 mx-auto rounded-full bg-[#ecfdf5] text-[#059669] flex items-center justify-center mb-3">
                <i data-lucide="award" class="w-6 h-6"></i>
              </div>
              <h4 class="font-bold text-sm text-[#2c1810]">8. Verifikator Roastery</h4>
              <p class="text-xs text-[#78716c] mt-1">Cupping & Consumer QR</p>
            </div>

            <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8] hover:border-[#15803d] transition col-span-2 sm:col-span-1">
              <div class="w-12 h-12 mx-auto rounded-full bg-[#f7f1ec] text-[#2c1810] flex items-center justify-center mb-3">
                <i data-lucide="crown" class="w-6 h-6"></i>
              </div>
              <h4 class="font-bold text-sm text-[#2c1810]">9. Principal Admin</h4>
              <p class="text-xs text-[#78716c] mt-1">Governance, Bobot & Ledger</p>
            </div>
          </div>
        </section>
      </div>
    `;

    // Attach Event Listeners
    const searchInput = document.getElementById('landing-search-input');
    const traceBtn = document.getElementById('btn-landing-trace');

    const executeTrace = () => {
      const lotId = searchInput.value.trim();
      if (!lotId) {
        alert('Silakan masukkan Traceability ID terlebih dahulu.');
        return;
      }
      const upper = lotId.toUpperCase();
      if (upper.includes('GB') || upper.includes('SP')) {
        window.AppRouter.navigate('green-bean-dpp', { lotId });
      } else {
        window.AppRouter.navigate('consumer-dpp', { lotId });
      }
    };

    traceBtn.addEventListener('click', executeTrace);
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') executeTrace();
    });

    document.querySelectorAll('.quick-trace-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        searchInput.value = btn.getAttribute('data-lot');
        executeTrace();
      });
    });

    document.getElementById('btn-hero-login')?.addEventListener('click', () => {
      window.AuthModal.open('login');
    });

    document.getElementById('btn-hero-howitworks')?.addEventListener('click', () => {
      document.getElementById('how-it-works-section')?.scrollIntoView({ behavior: 'smooth' });
    });

    if (window.lucide) window.lucide.createIcons();
  }
};
