/**
 * CIRCULARTRACE - Tier 4: Pemilik Kafe & Barista (Cafe Module)
 * Sourcing Roasted Beans, Dedicated Coffee & Cup Barcode Panel, and 50x50mm Thermal Sticker Printing
 */

window.CafeModule = {
  activeTab: 'myCoffee', // 'myCoffee' | 'stickers' | 'marketplace' | 'brew'
  selectedLotForCup: null,

  render(container) {
    const db = window.CircularTraceDB;
    const user = db.getCurrentUser() || { fullName: 'Reza Fahmi (Cafe Sudut Temu Jakarta)', role: 'CAFE_OWNER' };
    
    // Data collections
    const marketplaceRoasted = (db.data.marketplaceListings?.roasted || []).filter(l => l.status === 'AVAILABLE');
    const myRoastedLots = (db.data.lots || []).filter(l => l.lotType === 'PACKAGED_PRODUCT');
    const cupBatches = db.data.cupBatches || [];
    const totalCupsServed = cupBatches.reduce((acc, c) => acc + (c.cupCount || 0), 0);

    container.innerHTML = `
      <div class="space-y-8">
        <!-- HEADER & CAFE PROFILE -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-[#fff7ed] text-[#ea580c] flex items-center justify-center font-bold text-2xl border border-[#ffedd5] shadow-sm">
              ☕
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h2 class="text-xl font-bold text-[#2c1810]">${user.fullName}</h2>
                <span class="badge-status badge-verified">SPECIALTY COFFEE SHOP (TIER 4)</span>
              </div>
              <p class="text-xs text-[#78716c] mt-0.5">
                Panel Barcode Kafe &bull; Biji Kopi Sangrai Berpaspor Digital & Stiker Barcode Siap Tempel di Gelas Cup
              </p>
            </div>
          </div>
          
          <!-- TAB SWITCHER BUTTONS -->
          <div class="flex flex-wrap items-center gap-2">
            <button id="btn-tab-mycoffee" class="px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${this.activeTab === 'myCoffee' ? 'bg-[#ea580c] text-white shadow' : 'bg-[#f7f2ec] text-[#5c3822] hover:bg-[#eae3dc]'}">
              <i data-lucide="layers" class="w-4 h-4"></i>
              <span>Kopi yang Saya Beli & Barcode Cup (${myRoastedLots.length})</span>
            </button>
            <button id="btn-tab-stickers" class="px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${this.activeTab === 'stickers' ? 'bg-[#ea580c] text-white shadow' : 'bg-[#f7f2ec] text-[#5c3822] hover:bg-[#eae3dc]'}">
              <i data-lucide="printer" class="w-4 h-4"></i>
              <span>Stiker Cup Siap Cetak (50x50mm) (${cupBatches.length})</span>
            </button>
            <button id="btn-tab-mkt" class="px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${this.activeTab === 'marketplace' ? 'bg-[#ea580c] text-white shadow' : 'bg-[#f7f2ec] text-[#5c3822] hover:bg-[#eae3dc]'}">
              <i data-lucide="shopping-bag" class="w-4 h-4"></i>
              <span>Beli Kopi Roastery (${marketplaceRoasted.length})</span>
            </button>
            <button id="btn-tab-brew" class="px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${this.activeTab === 'brew' ? 'bg-[#ea580c] text-white shadow' : 'bg-[#f7f2ec] text-[#5c3822] hover:bg-[#eae3dc]'}">
              <i data-lucide="coffee" class="w-4 h-4"></i>
              <span>+ Buat Batch Cup</span>
            </button>
          </div>
        </div>

        <!-- KPI SUMMARY CARDS -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Koleksi Kopi Kedai</span>
            <div class="text-2xl font-black text-[#2c1810] mt-1">${myRoastedLots.length} <span class="text-sm font-normal text-[#78716c]">Varian Biji</span></div>
            <span class="text-xs text-[#15803d] font-semibold mt-1 block">Tersambung Asal Usul Petani</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Batch Barcode Cup Aktif</span>
            <div class="text-2xl font-black text-[#ea580c] mt-1">${cupBatches.length} <span class="text-sm font-normal text-[#78716c]">Batch</span></div>
            <span class="text-xs text-[#ea580c] font-semibold mt-1 block">Stiker Siap Cetak & Tempel</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Total Porsi Cup Terlayani</span>
            <div class="text-2xl font-black text-[#2c1810] mt-1">
              ${totalCupsServed.toLocaleString()} <span class="text-sm font-normal text-[#78716c]">Cup</span>
            </div>
            <span class="text-xs text-[#15803d] font-semibold mt-1 block">Transparansi 100% Konsumen</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Jaminan Keaslian</span>
            <div class="text-sm font-bold text-[#15803d] mt-2 flex items-center gap-1">
              <i data-lucide="shield-check" class="w-4 h-4"></i>
              <span>Pohon ke Cangkir</span>
            </div>
            <span class="text-xs text-[#78716c] mt-1 block">EUDR & Fair Price Verified</span>
          </div>
        </div>

        <!-- TAB 1: KOLEKSI KOPI SAYA & BARCODE CUP GELAS (UTAMA) -->
        ${this.activeTab === 'myCoffee' ? this.renderMyCoffeePanel(myRoastedLots, cupBatches) : ''}

        <!-- TAB 2: STIKER CUP SIAP CETAK (THERMAL 50X50MM) -->
        ${this.activeTab === 'stickers' ? this.renderStickersView(cupBatches) : ''}

        <!-- TAB 3: B2B MARKETPLACE (BELI DARI ROASTERY) -->
        ${this.activeTab === 'marketplace' ? this.renderMarketplaceView(marketplaceRoasted) : ''}

        <!-- TAB 4: FORM BATCH CUP MANUAL -->
        ${this.activeTab === 'brew' ? this.renderBrewFormView(myRoastedLots) : ''}
      </div>

      <!-- MODAL TERBITKAN BARCODE CUP CEPAT -->
      <div id="modal-quick-cup" class="fixed inset-0 bg-black/60 z-50 hidden flex items-center justify-center p-4">
        <div class="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 border border-[#e5e0d8] shadow-2xl max-h-[90vh] overflow-y-auto">
          <div class="flex items-center justify-between border-b border-[#f5f2ed] pb-3">
            <h3 class="font-bold text-base text-[#2c1810] flex items-center gap-2">
              <i data-lucide="qr-code" class="w-5 h-5 text-[#ea580c]"></i>
              <span>Terbitkan Barcode Cup Gelas Baru</span>
            </h3>
            <button id="btn-close-quick-cup" class="text-[#78716c] hover:text-[#2c1810] font-bold text-xl">&times;</button>
          </div>

          <form id="form-quick-cup" class="space-y-4 text-xs">
            <div>
              <label class="block font-bold text-[#2c1810] mb-1">Biji Kopi Sangrai yang Digunakan:</label>
              <select id="quick-cup-lot-id" class="w-full p-2.5 rounded-xl border border-[#d6cebf] bg-[#fcfaf8] font-medium text-xs focus:ring-2 focus:ring-[#ea580c] outline-none" required>
                ${myRoastedLots.map(l => `
                  <option value="${l.id}">[${l.lotNumber}] ${l.productName} (Sisa: ${l.weightKg} kg)</option>
                `).join('')}
              </select>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block font-bold text-[#2c1810] mb-1">Nama Menu Minuman di Kafe:</label>
                <input type="text" id="quick-cup-menu-name" placeholder="misal: V60 Solok Honey Single Origin" value="V60 Solok Honey Specialty" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#ea580c] outline-none" required>
              </div>

              <div>
                <label class="block font-bold text-[#2c1810] mb-1">Nama Barista:</label>
                <input type="text" id="quick-cup-barista" placeholder="misal: Reza Fahmi" value="Reza Fahmi (Head Brewer)" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#ea580c] outline-none" required>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block font-bold text-[#2c1810] mb-1">Metode Seduh:</label>
                <select id="quick-cup-method" class="w-full p-2.5 rounded-xl border border-[#d6cebf] bg-[#fcfaf8] font-medium text-xs focus:ring-2 focus:ring-[#ea580c] outline-none">
                  <option value="V60 Pour Over (Filter)">V60 Pour Over (Filter)</option>
                  <option value="Japanese Iced Drip">Japanese Iced Drip</option>
                  <option value="Espresso Based (Hot/Iced)">Espresso Based (Hot/Iced)</option>
                  <option value="Aeropress Precision">Aeropress Precision</option>
                  <option value="Kalita Wave 185">Kalita Wave 185</option>
                  <option value="Cold Drip / Cold Brew">Cold Drip / Cold Brew</option>
                </select>
              </div>

              <div>
                <label class="block font-bold text-[#2c1810] mb-1">Jumlah Porsi Cup (Label Stiker):</label>
                <input type="number" id="quick-cup-count" placeholder="50" value="50" min="1" max="1000" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#ea580c] outline-none" required>
              </div>
            </div>

            <div>
              <label class="block font-bold text-[#2c1810] mb-1">Catatan Seduhan & Parameter Rasa:</label>
              <textarea id="quick-cup-notes" rows="2" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#ea580c] outline-none">Diseduh segar dengan air suhu 92°C rasio 1:15. Keasaman buah ceri dan rasa manis madu terasa sangat jelas.</textarea>
            </div>

            <div class="p-3 bg-[#f0fdf4] border border-[#bbf7d0] rounded-xl text-xs text-[#15803d] flex items-center gap-2">
              <i data-lucide="check-circle-2" class="w-4 h-4 flex-shrink-0"></i>
              <span>Sistem otomatis menautkan data Petani, Kebun, dan Roastery ke barcode cup ini.</span>
            </div>

            <button type="submit" class="w-full py-3 bg-[#ea580c] hover:bg-[#c2410c] text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow">
              <i data-lucide="qr-code" class="w-4 h-4"></i>
              <span>Simpan & Terbitkan Stiker Barcode Cup</span>
            </button>
          </form>
        </div>
      </div>
    `;

    this.bindEvents(container);
    if (window.lucide) window.lucide.createIcons();
  },

  renderMyCoffeePanel(roastedLots, cupBatches) {
    if (roastedLots.length === 0) {
      return `
        <div class="card-elevation p-10 rounded-3xl bg-white border border-[#e5e0d8] text-center space-y-4">
          <div class="w-16 h-16 rounded-2xl bg-[#fff7ed] text-[#ea580c] flex items-center justify-center mx-auto text-3xl font-bold">☕</div>
          <h3 class="font-bold text-lg text-[#2c1810]">Belum Ada Biji Kopi Sangrai di Stok Kafe</h3>
          <p class="text-xs text-[#78716c] max-w-md mx-auto">
            Beli biji kopi specialty ber-barcode dari Roastery melalui tab B2B Marketplace untuk mulai menyajikan kopi berketertelusuran penuh.
          </p>
          <button id="btn-goto-mkt" class="px-5 py-2.5 bg-[#ea580c] hover:bg-[#c2410c] text-white font-bold text-xs rounded-xl transition inline-flex items-center gap-2 shadow">
            <i data-lucide="shopping-bag" class="w-4 h-4"></i>
            <span>Beli Kopi dari Roastery Sekarang</span>
          </button>
        </div>
      `;
    }

    const db = window.CircularTraceDB;

    return `
      <div class="space-y-6">
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 class="font-bold text-base text-[#2c1810] flex items-center gap-2">
              <i data-lucide="layers" class="w-5 h-5 text-[#ea580c]"></i>
              <span>Koleksi Biji Kopi yang Dibeli & Panel Barcode Cup</span>
            </h3>
            <p class="text-xs text-[#78716c] mt-0.5">
              Setiap jenis kopi memiliki riwayat asal-usul lengkap dari Petani dan Roaster, serta daftar barcode yang siap dicetak untuk ditempel di gelas pembeli.
            </p>
          </div>
          <button onclick="window.CafeModule.openQuickCupModal()" class="px-4 py-2 bg-[#ea580c] hover:bg-[#c2410c] text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow">
            <i data-lucide="plus-circle" class="w-4 h-4"></i>
            <span>+ Terbitkan Barcode Cup Baru</span>
          </button>
        </div>

        <!-- LIST CARDS OF PURCHASED COFFEE -->
        <div class="space-y-6">
          ${roastedLots.map(lot => {
            const tree = db ? db.getLotGenealogyTree(lot.id) : null;
            const rootCherry = tree?.rootLot || (db.data.lots || []).find(l => l.lotType === 'CHERRY');
            const greenBean = (tree?.lineage || []).find(l => l.lotType === 'GREEN_BEAN') || (db.data.lots || []).find(l => l.lotType === 'GREEN_BEAN');
            
            // Cup batches issued from this roasted lot
            const relatedCups = cupBatches.filter(c => c.roastedLotId === lot.id || c.roastedLotNumber === lot.lotNumber);

            const farmerName = rootCherry?.harvestData?.farmerName || "Pak Budi Santoso";
            const farmName = rootCherry?.harvestData?.farmName || "Kebun Lereng Gunung Talang";
            const altitude = rootCherry?.harvestData?.altitudeMasl || 1450;
            const brix = rootCherry?.harvestData?.brixValue || 21.5;
            const procMethod = greenBean?.processingData?.methodName || "Yellow Honey Process";
            const moisture = greenBean?.processingData?.finalMoisturePct || 11.4;
            const roasterName = lot.roastingData?.roasterOperator || "Senja Roasting Lab";
            const roastLevel = lot.roastingData?.roastLevel || "Medium-Light";
            const tastingNotes = lot.roastingData?.tastingNotes || "Wild Honey, Citrus, Jasmine";

            return `
              <div class="card-elevation rounded-3xl bg-white border-2 border-[#e5e0d8] overflow-hidden hover:border-[#ea580c] transition space-y-0">
                <!-- TOP HEADER BAR -->
                <div class="p-6 bg-gradient-to-r from-[#2c1810] to-[#3d2314] text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div class="space-y-1">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white/20 text-[#fed7aa] border border-white/20">
                        ${lot.lotNumber}
                      </span>
                      <span class="badge-status badge-verified">STOK KEDAI: ${lot.weightKg} kg</span>
                      <span class="text-[10px] bg-[#15803d] text-white px-2 py-0.5 rounded font-bold">100% Traceable</span>
                    </div>
                    <h4 class="text-xl font-black text-white pt-1">${lot.productName}</h4>
                    <p class="text-xs text-[#d6cebf]">
                      Disangrai oleh: <strong>${roasterName}</strong> &bull; Profil: <strong class="text-[#fde047]">${roastLevel}</strong>
                    </p>
                  </div>

                  <div class="flex flex-wrap items-center gap-2">
                    <button onclick="window.CafeModule.openQuickCupModal('${lot.id}')" class="px-4 py-2 bg-[#ea580c] hover:bg-[#c2410c] text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow">
                      <i data-lucide="plus-circle" class="w-4 h-4"></i>
                      <span>+ Buat Barcode Cup</span>
                    </button>
                    <button onclick="window.AppRouter.navigate('consumer-dpp', { lotId: '${lot.lotNumber}' })" class="px-4 py-2 bg-white/15 hover:bg-white/25 text-white font-semibold text-xs rounded-xl border border-white/20 transition flex items-center gap-1.5">
                      <i data-lucide="eye" class="w-4 h-4"></i>
                      <span>Lihat Kartu Stage (Hasil Scan)</span>
                    </button>
                  </div>
                </div>

                <!-- 4 STAGE PROVENANCE SNIPPET -->
                <div class="p-5 bg-[#fcfaf8] border-b border-[#ece7e1] grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                  <div class="p-3 bg-white rounded-xl border border-[#e5e0d8]">
                    <span class="text-[10px] text-[#78716c] uppercase font-bold block">1. Asal Petani & Kebun</span>
                    <strong class="text-[#15803d] block mt-0.5">${farmerName}</strong>
                    <span class="text-[11px] text-[#5c3822]">${farmName} (${altitude} mdpl &bull; Brix ${brix}°Bx)</span>
                  </div>

                  <div class="p-3 bg-white rounded-xl border border-[#e5e0d8]">
                    <span class="text-[10px] text-[#78716c] uppercase font-bold block">2. Pengolahan Pascapanen</span>
                    <strong class="text-[#2563eb] block mt-0.5">${procMethod}</strong>
                    <span class="text-[11px] text-[#5c3822]">Kadar Air: ${moisture}% &bull; SNI Grade 1</span>
                  </div>

                  <div class="p-3 bg-white rounded-xl border border-[#e5e0d8]">
                    <span class="text-[10px] text-[#78716c] uppercase font-bold block">3. Profil Penyangraian</span>
                    <strong class="text-[#db2777] block mt-0.5">${roastLevel}</strong>
                    <span class="text-[11px] text-[#5c3822]">${tastingNotes}</span>
                  </div>

                  <div class="p-3 bg-white rounded-xl border border-[#e5e0d8]">
                    <span class="text-[10px] text-[#78716c] uppercase font-bold block">4. Barcode Stiker Cup Kafe</span>
                    <strong class="text-[#ea580c] block mt-0.5">${relatedCups.length} Batch Diterbitkan</strong>
                    <span class="text-[11px] text-[#15803d] font-semibold">&check; Siap Cetak untuk Gelas</span>
                  </div>
                </div>

                <!-- SUB-SECTION: CUP BARCODES ISSUED FROM THIS COFFEE -->
                <div class="p-6 space-y-4">
                  <div class="flex items-center justify-between">
                    <h5 class="font-bold text-sm text-[#2c1810] flex items-center gap-2">
                      <i data-lucide="tag" class="w-4 h-4 text-[#ea580c]"></i>
                      <span>Stiker Barcode Cup untuk Menu Ini (Ditempel di Gelas Kopi):</span>
                    </h5>
                    <span class="text-xs text-[#78716c]">
                      ${relatedCups.length > 0 ? `${relatedCups.length} Batch Barcode Cup` : 'Belum Ada Barcode Cup'}
                    </span>
                  </div>

                  ${relatedCups.length === 0 ? `
                    <div class="p-5 rounded-2xl bg-[#fcfaf8] border border-dashed border-[#d6cebf] text-center space-y-2">
                      <p class="text-xs text-[#78716c]">
                        Belum ada stiker barcode cup yang diterbitkan dari biji kopi ini.
                      </p>
                      <button onclick="window.CafeModule.openQuickCupModal('${lot.id}')" class="px-4 py-2 bg-[#ea580c] hover:bg-[#c2410c] text-white font-bold text-xs rounded-xl transition inline-flex items-center gap-1.5 shadow-sm">
                        <i data-lucide="plus-circle" class="w-4 h-4"></i>
                        <span>Terbitkan Barcode Cup Pertama untuk Kopi Ini</span>
                      </button>
                    </div>
                  ` : `
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      ${relatedCups.map(batch => `
                        <div class="p-4 rounded-2xl bg-white border-2 border-[#2c1810] shadow-sm space-y-3 flex flex-col justify-between hover:shadow-md transition">
                          <!-- STICKER PREVIEW 50X50MM STYLE -->
                          <div id="sticker-${batch.cupCode}" class="space-y-2 text-[#2c1810]">
                            <div class="flex items-center justify-between border-b border-[#2c1810] pb-1">
                              <span class="font-black text-[10px] tracking-wider">CIRCULAR<span class="text-[#15803d]">TRACE</span></span>
                              <span class="font-mono text-[9px] font-bold text-[#78716c]">${batch.cupCode}</span>
                            </div>

                            <div class="text-center">
                              <div class="font-black text-xs text-[#2c1810] uppercase tracking-tight">${batch.menuName}</div>
                              <div class="text-[9.5px] text-[#5c3822] font-semibold">${batch.brewMethod} &bull; Oleh ${batch.baristaName}</div>
                            </div>

                            <!-- QR CODE RENDER TARGET -->
                            <div class="flex flex-col items-center justify-center py-1">
                              <div id="qrcode-panel-${batch.cupCode}" class="p-1.5 bg-white rounded-lg border border-[#e5e0d8] shadow-inner flex items-center justify-center">
                                <!-- QR injected -->
                              </div>
                              <div class="text-[7px] font-mono text-[#78716c] text-center mt-1 break-all max-w-[180px]">
                                ${batch.publicTraceUrl || (db ? db.generateQrUrl(batch.cupCode, 'CUP') : `http://192.168.14.78:3000/#cup/${batch.cupCode}`)}
                              </div>
                            </div>

                            <div class="space-y-0.5 text-[8.5px] text-[#5c3822] border-t border-[#e5e0d8] pt-1">
                              <div>👨‍🌾 <strong>Petani:</strong> ${batch.farmerName}</div>
                              <div>📍 <strong>Kebun:</strong> ${batch.farmName}</div>
                              <div>🔥 <strong>Sangrai:</strong> ${batch.roasterName}</div>
                            </div>

                            <div class="text-center pt-1 border-t border-dashed border-[#d6cebf]">
                              <span class="text-[7.5px] font-bold text-[#15803d] uppercase tracking-wider">★ Pindai untuk cerita kopimu ★</span>
                            </div>
                          </div>

                          <!-- ACTION BUTTONS FOR THIS CUP STICKER -->
                          <div class="space-y-1.5 pt-2 border-t border-[#ece7e1]">
                            <div class="grid grid-cols-2 gap-1.5">
                              <button onclick="window.CafeModule.printCupSticker('${batch.cupCode}')" class="py-2 px-2 bg-[#2c1810] hover:bg-[#1a0f0a] text-white font-bold text-[11px] rounded-xl transition flex items-center justify-center gap-1 shadow-sm">
                                <i data-lucide="printer" class="w-3.5 h-3.5"></i>
                                <span>Cetak 50x50</span>
                              </button>
                              <button onclick="window.AppRouter.navigate('consumer-dpp', { lotId: '${batch.cupCode}', isCup: true })" class="py-2 px-2 bg-[#ea580c] hover:bg-[#c2410c] text-white font-bold text-[11px] rounded-xl transition flex items-center justify-center gap-1 shadow-sm">
                                <i data-lucide="eye" class="w-3.5 h-3.5"></i>
                                <span>Lihat Scan</span>
                              </button>
                            </div>
                            <button onclick="window.CafeModule.copyCupLink('${batch.cupCode}')" class="w-full py-1.5 bg-[#fcfaf8] hover:bg-[#ece7e1] text-[#5c3822] font-semibold text-[10px] rounded-lg border border-[#d6cebf] transition flex items-center justify-center gap-1">
                              <i data-lucide="copy" class="w-3 h-3"></i>
                              <span>Salin Link Scan LAN</span>
                            </button>
                          </div>
                        </div>
                      `).join('')}
                    </div>
                  `}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  },

  renderStickersView(cupBatches) {
    if (cupBatches.length === 0) {
      return `
        <div class="card-elevation p-10 rounded-3xl bg-white border border-[#e5e0d8] text-center space-y-3">
          <div class="w-14 h-14 rounded-2xl bg-[#fff7ed] text-[#ea580c] flex items-center justify-center mx-auto text-2xl font-bold">🖨️</div>
          <h3 class="font-bold text-base text-[#2c1810]">Belum Ada Stiker Barcode Cup</h3>
          <p class="text-xs text-[#78716c]">Buka tab "Koleksi Kopi yang Saya Beli" lalu klik "+ Buat Barcode Cup" untuk membuat stiker cup pertama Anda.</p>
        </div>
      `;
    }

    return `
      <div class="space-y-6">
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 class="font-bold text-base text-[#2c1810] flex items-center gap-2">
              <i data-lucide="printer" class="w-5 h-5 text-[#ea580c]"></i>
              <span>Galeri Cetak Stiker Barcode Cup Kopi (Format Thermal 50x50mm)</span>
            </h3>
            <p class="text-xs text-[#78716c]">
              Format dirancang presisi untuk printer thermal label sticker (50mm x 50mm). Tempelkan stiker ini di badan cup atau tutup cup kopi takeaway pelanggan.
            </p>
          </div>
          <button onclick="window.print()" class="px-4 py-2 bg-[#2c1810] hover:bg-[#1a0f0a] text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow">
            <i data-lucide="printer" class="w-4 h-4"></i>
            <span>Cetak Seluruh Lembar Stiker</span>
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          ${cupBatches.map(batch => `
            <div class="card-elevation p-5 rounded-3xl bg-white border-2 border-[#e5e0d8] space-y-4 hover:border-[#ea580c] transition">
              <!-- MINI PHYSICAL CUP STICKER PREVIEW -->
              <div id="sticker-grid-${batch.cupCode}" class="p-4 bg-white rounded-2xl border-2 border-[#2c1810] shadow-sm space-y-2 text-[#2c1810]">
                <div class="flex items-center justify-between border-b border-[#2c1810] pb-1.5">
                  <span class="font-black text-[11px] tracking-wider text-[#2c1810]">CIRCULAR<span class="text-[#15803d]">TRACE</span></span>
                  <span class="font-mono text-[9px] font-bold text-[#78716c]">${batch.cupCode}</span>
                </div>

                <div class="text-center py-1">
                  <div class="font-black text-xs text-[#2c1810] uppercase tracking-tight">${batch.menuName}</div>
                  <div class="text-[10px] text-[#5c3822] font-semibold">${batch.brewMethod} &bull; Oleh ${batch.baristaName}</div>
                </div>

                <!-- QR CODE CANVAS / IMAGE -->
                <div class="flex flex-col items-center justify-center py-2">
                  <div id="qrcode-grid-${batch.cupCode}" class="p-2 bg-white rounded-xl border border-[#e5e0d8] shadow-inner flex items-center justify-center">
                    <!-- QRCode injected here -->
                  </div>
                  <div class="text-[7.5px] font-mono text-[#78716c] text-center mt-1 break-all max-w-[200px]">
                    ${batch.publicTraceUrl || `http://192.168.14.78:3000/#cup/${batch.cupCode}`}
                  </div>
                </div>

                <div class="space-y-0.5 text-[9px] text-[#5c3822] border-t border-[#e5e0d8] pt-1.5">
                  <div>👨‍🌾 <strong>Petani:</strong> ${batch.farmerName}</div>
                  <div>📍 <strong>Kebun:</strong> ${batch.farmName}</div>
                  <div>🏭 <strong>Proses:</strong> ${batch.processorName}</div>
                  <div>🔥 <strong>Sangrai:</strong> ${batch.roasterName}</div>
                </div>

                <div class="text-center pt-1 border-t border-dashed border-[#d6cebf]">
                  <span class="text-[8px] font-bold text-[#15803d] uppercase tracking-wider">★ Pindai untuk cerita kopimu ★</span>
                </div>
              </div>

              <!-- ACTION BUTTONS -->
              <div class="grid grid-cols-2 gap-2 pt-2">
                <button onclick="window.CafeModule.printCupSticker('${batch.cupCode}')" class="py-2.5 px-3 bg-[#2c1810] hover:bg-[#1a0f0a] text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 shadow">
                  <i data-lucide="printer" class="w-4 h-4"></i>
                  <span>Cetak 50x50mm</span>
                </button>
                <button onclick="window.AppRouter.navigate('consumer-dpp', { lotId: '${batch.cupCode}', isCup: true })" class="py-2.5 px-3 bg-[#ea580c] hover:bg-[#c2410c] text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 shadow">
                  <i data-lucide="eye" class="w-4 h-4"></i>
                  <span>Buka Hasil Scan</span>
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  renderMarketplaceView(listings) {
    if (listings.length === 0) {
      return `
        <div class="card-elevation p-10 rounded-3xl bg-white border border-[#e5e0d8] text-center space-y-3">
          <div class="w-12 h-12 rounded-full bg-[#fef2f2] text-[#ef4444] flex items-center justify-center mx-auto text-xl font-bold">!</div>
          <h3 class="font-bold text-base text-[#2c1810]">Tidak Ada Biji Sangrai di Marketplace</h3>
          <p class="text-xs text-[#78716c]">Saat ini semua stok roasted beans dari roastery telah terbeli atau belum dilisting.</p>
        </div>
      `;
    }

    return `
      <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] space-y-6">
        <div>
          <h3 class="font-bold text-base text-[#2c1810] flex items-center gap-2">
            <i data-lucide="store" class="w-5 h-5 text-[#ea580c]"></i>
            <span>B2B Marketplace: Beli Biji Sangrai dari Roastery</span>
          </h3>
          <p class="text-xs text-[#78716c]">Pilih biji kopi sangrai specialty dari berbagai roastery. Setiap lot membawa sertifikat digital lengkap dari petani.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          ${listings.map(item => `
            <div class="p-5 rounded-2xl bg-[#fcfaf8] border-2 border-[#f0eae1] hover:border-[#ea580c] transition space-y-4 flex flex-col justify-between">
              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#fff7ed] text-[#c2410c] border border-[#fed7aa]">${item.lotNumber}</span>
                  <span class="text-xs font-bold text-[#15803d]">Rp ${item.pricePerKg?.toLocaleString()}/kg</span>
                </div>
                <h4 class="font-bold text-sm text-[#2c1810]">${item.title}</h4>
                <p class="text-xs text-[#5c3822]"><i data-lucide="flame" class="w-3.5 h-3.5 inline text-[#ea580c]"></i> Roaster: <strong>${item.roasterName}</strong></p>
                <div class="p-3 bg-white rounded-xl border border-[#e5e0d8] text-xs space-y-1">
                  <div class="text-[#78716c]">Profil: <strong class="text-[#2c1810]">${item.roastLevel || 'Medium-Light'}</strong> (Agtron: ${item.agtron || 68})</div>
                  <div class="text-[#78716c]">Notes: <strong class="text-[#15803d]">${item.tastingNotes || 'Fruity & Floral'}</strong></div>
                  <div class="text-[#78716c]">Asal: <strong class="text-[#2c1810]">${item.originSummary}</strong></div>
                  <div class="text-[#78716c]">Tgl Sangrai: <strong class="text-[#2c1810]">${item.roastDate || '2026-09-02'}</strong></div>
                </div>
              </div>

              <button data-buy-roasted-id="${item.id}" class="w-full py-2.5 bg-[#ea580c] hover:bg-[#c2410c] text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 shadow">
                <i data-lucide="shopping-cart" class="w-4 h-4"></i>
                <span>Beli untuk Stok Kedai (${item.availableWeightKg} kg)</span>
              </button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  renderBrewFormView(roastedLots) {
    return `
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- FORM BUAT BATCH MENU SEDUH -->
        <div class="lg:col-span-2 card-elevation p-6 sm:p-8 rounded-3xl bg-white border border-[#e5e0d8] space-y-6">
          <div>
            <h3 class="font-bold text-base text-[#2c1810] flex items-center gap-2">
              <i data-lucide="coffee" class="w-5 h-5 text-[#ea580c]"></i>
              <span>Formulir Batch Menu Seduh & Cup Barcode</span>
            </h3>
            <p class="text-xs text-[#78716c]">Tautkan biji sangrai pilihan Anda ke menu kopi kedai, lalu terbitkan stiker barcode untuk cup pembeli.</p>
          </div>

          <form id="form-create-cup-batch" class="space-y-4 text-xs">
            <div>
              <label class="block font-bold text-[#2c1810] mb-1">Pilih Biji Kopi Sangrai (Inventory Kafe):</label>
              <select id="cup-input-lot" class="w-full p-2.5 rounded-xl border border-[#d6cebf] bg-[#fcfaf8] font-medium text-xs focus:ring-2 focus:ring-[#ea580c] outline-none" required>
                ${roastedLots.map(l => `
                  <option value="${l.id}">[${l.lotNumber}] ${l.productName} (Sisa: ${l.weightKg} kg)</option>
                `).join('')}
              </select>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block font-bold text-[#2c1810] mb-1">Nama Menu Minuman di Kafe:</label>
                <input type="text" id="cup-menu-name" placeholder="misal: V60 Solok Honey Single Origin" value="V60 Single Origin Specialty" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#ea580c] outline-none" required>
              </div>

              <div>
                <label class="block font-bold text-[#2c1810] mb-1">Nama Barista yang Menyeduh:</label>
                <input type="text" id="cup-barista-name" placeholder="misal: Reza Fahmi" value="Reza (Head Brewer)" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#ea580c] outline-none" required>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block font-bold text-[#2c1810] mb-1">Metode Seduh (Brew Method):</label>
                <select id="cup-brew-method" class="w-full p-2.5 rounded-xl border border-[#d6cebf] bg-[#fcfaf8] font-medium text-xs focus:ring-2 focus:ring-[#ea580c] outline-none">
                  <option value="V60 Pour Over (Filter)">V60 Pour Over (Filter)</option>
                  <option value="Espresso Based (Hot/Iced)">Espresso Based (Hot/Iced)</option>
                  <option value="Aeropress Precision">Aeropress Precision</option>
                  <option value="Cold Drip / Cold Brew">Cold Drip / Cold Brew</option>
                  <option value="Kalita Wave 185">Kalita Wave 185</option>
                  <option value="Japanese Iced Drip">Japanese Iced Drip</option>
                </select>
              </div>

              <div>
                <label class="block font-bold text-[#2c1810] mb-1">Jumlah Porsi Cup dalam Batch Ini:</label>
                <input type="number" id="cup-count" placeholder="50" value="50" min="1" max="1000" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#ea580c] outline-none" required>
              </div>
            </div>

            <div>
              <label class="block font-bold text-[#2c1810] mb-1">Catatan Seduhan & Rasa (Opsional):</label>
              <textarea id="cup-notes" rows="2" placeholder="misal: Diseduh dengan rasio 1:15 air 92°C, acidity segar ceri dan sentuhan madu manis" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#ea580c] outline-none">Diseduh segar dengan air suhu 92°C rasio 1:15. Keasaman buah ceri dan rasa manis madu terasa sangat jelas.</textarea>
            </div>

            <div class="p-3 bg-[#f0fdf4] border border-[#bbf7d0] rounded-xl text-xs text-[#15803d] flex items-center gap-2">
              <i data-lucide="check-circle-2" class="w-4 h-4 flex-shrink-0"></i>
              <span>Sistem otomatis menghubungkan identitas Petani, Pengolah, dan Roaster ke barcode cup ini.</span>
            </div>

            <button type="submit" class="w-full py-3 bg-[#ea580c] hover:bg-[#c2410c] text-white font-bold text-sm rounded-xl transition flex items-center justify-center gap-2 shadow">
              <i data-lucide="qr-code" class="w-4 h-4"></i>
              <span>Terbitkan Batch Cup & Generate Stiker Barcode</span>
            </button>
          </form>
        </div>

        <!-- PETUNJUK PENEMPELAN DI CUP -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] space-y-4">
          <h4 class="font-bold text-sm text-[#2c1810] flex items-center gap-2">
            <i data-lucide="help-circle" class="w-4 h-4 text-[#ea580c]"></i>
            <span>Bagaimana Stiker Cup Bekerja?</span>
          </h4>
          <div class="space-y-3 text-xs text-[#5c3822]">
            <div class="p-3 bg-[#fcfaf8] rounded-xl border border-[#e5e0d8]">
              <strong>1. Pasang di Cup Takeaway:</strong>
              <p class="text-[#78716c] mt-0.5">Cetak stiker ukuran mini (thermal label 50x50mm) dan tempelkan di sisi depan atau tutup cangkir kopi.</p>
            </div>
            <div class="p-3 bg-[#fcfaf8] rounded-xl border border-[#e5e0d8]">
              <strong>2. Konsumen Scan Pakai Kamera HP:</strong>
              <p class="text-[#78716c] mt-0.5">Kamera HP langsung membuka paspor 4 tahap kopi dari petani sampai kafe Anda tanpa perlu instal aplikasi.</p>
            </div>
            <div class="p-3 bg-[#fcfaf8] rounded-xl border border-[#e5e0d8]">
              <strong>3. Nilai Tambah bagi Kafe Anda:</strong>
              <p class="text-[#78716c] mt-0.5">Meningkatkan kepercayaan dan kepuasan pelanggan dengan transparansi 100% asal usul biji kopi.</p>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  openQuickCupModal(lotId = null) {
    const modal = document.getElementById('modal-quick-cup');
    if (!modal) return;
    if (lotId) {
      const select = document.getElementById('quick-cup-lot-id');
      if (select) select.value = lotId;
    }
    modal.classList.remove('hidden');
  },

  closeQuickCupModal() {
    const modal = document.getElementById('modal-quick-cup');
    if (modal) modal.classList.add('hidden');
  },

  copyCupLink(cupCode) {
    const db = window.CircularTraceDB;
    const url = db ? db.generateQrUrl(cupCode, 'CUP') : `http://192.168.14.78:3000/#cup/${cupCode}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        alert(`Tautan scan cup disalin:\n${url}`);
      });
    } else {
      prompt('Tautan scan cup:', url);
    }
  },

  bindEvents(container) {
    // Tab switching
    container.querySelector('#btn-tab-mycoffee')?.addEventListener('click', () => {
      this.activeTab = 'myCoffee';
      this.render(container);
    });
    container.querySelector('#btn-tab-stickers')?.addEventListener('click', () => {
      this.activeTab = 'stickers';
      this.render(container);
    });
    container.querySelector('#btn-tab-mkt')?.addEventListener('click', () => {
      this.activeTab = 'marketplace';
      this.render(container);
    });
    container.querySelector('#btn-tab-brew')?.addEventListener('click', () => {
      this.activeTab = 'brew';
      this.render(container);
    });
    container.querySelector('#btn-goto-mkt')?.addEventListener('click', () => {
      this.activeTab = 'marketplace';
      this.render(container);
    });

    // Quick cup modal listeners
    container.querySelector('#btn-close-quick-cup')?.addEventListener('click', () => {
      this.closeQuickCupModal();
    });

    // Quick cup form submit
    const quickForm = container.querySelector('#form-quick-cup');
    if (quickForm) {
      quickForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const db = window.CircularTraceDB;
        const res = db.createCupBatch({
          inputRoastedLotId: container.querySelector('#quick-cup-lot-id').value,
          menuName: container.querySelector('#quick-cup-menu-name').value,
          baristaName: container.querySelector('#quick-cup-barista').value,
          brewMethod: container.querySelector('#quick-cup-method').value,
          cupCount: container.querySelector('#quick-cup-count').value,
          cupNotes: container.querySelector('#quick-cup-notes').value
        });

        if (res.success) {
          this.closeQuickCupModal();
          alert(`Batch Cup Kopi "${res.cupBatch.menuName}" berhasil diterbitkan! Barcode stiker ${res.cupBatch.cupCode} siap dicetak.`);
          this.activeTab = 'myCoffee';
          this.render(container);
        } else {
          alert(res.message || 'Gagal menerbitkan batch cup');
        }
      });
    }

    // Buy Roasted Coffee
    container.querySelectorAll('[data-buy-roasted-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-buy-roasted-id');
        const db = window.CircularTraceDB;
        const res = db.buyRoastedLot(id);
        if (res.success) {
          alert('Berhasil membeli biji kopi sangrai! Kopi telah masuk ke stok kedai Anda dan siap diseduh.');
          this.activeTab = 'myCoffee';
          this.render(container);
        } else {
          alert(res.message || 'Gagal membeli');
        }
      });
    });

    // Create Cup Batch Form (tab brew)
    const form = container.querySelector('#form-create-cup-batch');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const db = window.CircularTraceDB;
        const res = db.createCupBatch({
          inputRoastedLotId: container.querySelector('#cup-input-lot').value,
          menuName: container.querySelector('#cup-menu-name').value,
          baristaName: container.querySelector('#cup-barista-name').value,
          brewMethod: container.querySelector('#cup-brew-method').value,
          cupCount: container.querySelector('#cup-count').value,
          cupNotes: container.querySelector('#cup-notes').value
        });

        if (res.success) {
          alert(`Batch Cup Kopi "${res.cupBatch.menuName}" berhasil diterbitkan! Barcode stiker ${res.cupBatch.cupCode} siap dicetak.`);
          this.activeTab = 'myCoffee';
          this.render(container);
        } else {
          alert(res.message || 'Gagal menerbitkan batch');
        }
      });
    }

    // Generate QR codes for all stickers in panel and grid
    setTimeout(() => {
      const db = window.CircularTraceDB;
      (db.data.cupBatches || []).forEach(b => {
        const targetUrl = (b.publicTraceUrl && !b.publicTraceUrl.includes('circulartrace.id'))
          ? b.publicTraceUrl
          : (db ? db.generateQrUrl(b.cupCode, 'CUP') : `http://192.168.14.78:3000/#cup/${b.cupCode}`);

        // 1. In myCoffee panel
        const qrPanel = document.getElementById(`qrcode-panel-${b.cupCode}`);
        if (qrPanel) {
          qrPanel.innerHTML = '';
          if (window.QRCode) {
            new window.QRCode(qrPanel, {
              text: targetUrl,
              width: 80,
              height: 80,
              colorDark: "#1a0f0a",
              colorLight: "#ffffff",
              correctLevel: window.QRCode.CorrectLevel.H
            });
          }
        }

        // 2. In stickers grid
        const qrGrid = document.getElementById(`qrcode-grid-${b.cupCode}`);
        if (qrGrid) {
          qrGrid.innerHTML = '';
          if (window.QRCode) {
            new window.QRCode(qrGrid, {
              text: targetUrl,
              width: 90,
              height: 90,
              colorDark: "#1a0f0a",
              colorLight: "#ffffff",
              correctLevel: window.QRCode.CorrectLevel.H
            });
          }
        }
      });
    }, 120);
  },

  printCupSticker(cupCode) {
    const db = window.CircularTraceDB;
    const batch = db.getCupBatchByCode ? db.getCupBatchByCode(cupCode) : (db.data.cupBatches || []).find(c => c.cupCode === cupCode);
    const targetUrl = batch?.publicTraceUrl || (db ? db.generateQrUrl(cupCode, 'CUP') : `http://192.168.14.78:3000/#cup/${cupCode}`);

    const printWin = window.open('', '_blank', 'width=450,height=550');
    if (!printWin) {
      alert('Popup terblokir, izinkan pop-up browser untuk mencetak stiker thermal.');
      return;
    }

    const menuName = batch?.menuName || "Specialty Single Origin";
    const barista = batch?.baristaName || "Barista";
    const brewMethod = batch?.brewMethod || "V60 Pour Over";
    const farmer = batch?.farmerName || "Petani Terverifikasi";
    const farm = batch?.farmName || "Kebun Kopi Specialty";
    const roaster = batch?.roasterName || "Specialty Roaster";

    printWin.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Stiker Thermal Cup 50x50mm - ${cupCode}</title>
        <style>
          @page {
            size: 50mm 50mm;
            margin: 0;
          }
          * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
          }
          body {
            width: 50mm;
            height: 50mm;
            padding: 2.5mm;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            background: #fff;
            color: #000;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .sticker {
            width: 45mm;
            height: 45mm;
            border: 1.5px solid #000;
            border-radius: 4px;
            padding: 2mm;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            text-align: center;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 1px solid #000;
            padding-bottom: 1mm;
          }
          .brand {
            font-size: 8px;
            font-weight: 900;
            letter-spacing: 0.5px;
          }
          .code {
            font-size: 7px;
            font-family: monospace;
            font-weight: bold;
          }
          .menu-title {
            font-size: 8px;
            font-weight: 900;
            text-transform: uppercase;
            line-height: 1.1;
            margin: 0.5mm 0;
          }
          .brew-sub {
            font-size: 6.5px;
            color: #333;
          }
          .qr-box {
            display: flex;
            justify-content: center;
            align-items: center;
            margin: 0.5mm 0;
          }
          .origin-box {
            font-size: 6px;
            line-height: 1.25;
            text-align: left;
            border-top: 1px dashed #666;
            padding-top: 0.8mm;
          }
          .footer-cta {
            font-size: 6px;
            font-weight: 900;
            text-transform: uppercase;
            letter-spacing: 0.3px;
            border-top: 1px solid #000;
            padding-top: 0.8mm;
          }
        </style>
        <script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>
      </head>
      <body>
        <div class="sticker">
          <div class="header">
            <span class="brand">CIRCULARTRACE ☕</span>
            <span class="code">${cupCode}</span>
          </div>

          <div>
            <div class="menu-title">${menuName}</div>
            <div class="brew-sub">${brewMethod} &bull; Barista: ${barista}</div>
          </div>

          <div class="qr-box">
            <div id="print-qrcode"></div>
          </div>

          <div class="origin-box">
            <div>👨‍🌾 <strong>Petani:</strong> ${farmer}</div>
            <div>📍 <strong>Kebun:</strong> ${farm}</div>
            <div>🔥 <strong>Roast:</strong> ${roaster}</div>
          </div>

          <div class="footer-cta">
            ★ Pindai untuk Cerita Kopimu ★
          </div>
        </div>

        <script>
          new QRCode(document.getElementById('print-qrcode'), {
            text: "${targetUrl}",
            width: 76,
            height: 76,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
          });
          setTimeout(() => {
            window.print();
            window.close();
          }, 350);
        </script>
      </body>
      </html>
    `);
    printWin.document.close();
  }
};
