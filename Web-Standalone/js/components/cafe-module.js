/**
 * CIRCULARTRACE - Tier 4: Pemilik Kafe & Barista (Cafe Module)
 * Sourcing Roasted Beans, Brew Menu Formulation, and Cup QR Sticker Generation
 */

window.CafeModule = {
  activeTab: 'marketplace', // 'marketplace' | 'inventory' | 'cupStickers'

  render(container) {
    const db = window.CircularTraceDB;
    const user = db.getCurrentUser() || { fullName: 'Cafe Sudut Temu Jakarta', role: 'CAFE_OWNER' };
    
    // Data collections
    const marketplaceRoasted = (db.data.marketplaceListings?.roasted || []).filter(l => l.status === 'AVAILABLE');
    const myRoastedLots = (db.data.lots || []).filter(l => l.lotType === 'PACKAGED_PRODUCT');
    const cupBatches = db.data.cupBatches || [];

    container.innerHTML = `
      <div class="space-y-8">
        <!-- HEADER & CAFE PROFILE -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-[#fff7ed] text-[#ea580c] flex items-center justify-center font-bold text-2xl border border-[#ffedd5]">
              ☕
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h2 class="text-xl font-bold text-[#2c1810]">${user.fullName}</h2>
                <span class="badge-status badge-verified">SPECIALTY COFFEE SHOP</span>
              </div>
              <p class="text-xs text-[#78716c] mt-0.5">
                Role: <strong>Pemilik Kafe / Barista (Tier 4)</strong> &bull; Menyajikan Kopi Berketertelusuran Penuh hingga Cup Meja Konsumen
              </p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <button id="btn-tab-mkt" class="px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${this.activeTab === 'marketplace' ? 'bg-[#ea580c] text-white shadow' : 'bg-[#f7f2ec] text-[#5c3822] hover:bg-[#eae3dc]'}">
              <i data-lucide="shopping-bag" class="w-4 h-4"></i>
              <span>Marketplace Biji Sangrai (${marketplaceRoasted.length})</span>
            </button>
            <button id="btn-tab-brew" class="px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${this.activeTab === 'inventory' ? 'bg-[#ea580c] text-white shadow' : 'bg-[#f7f2ec] text-[#5c3822] hover:bg-[#eae3dc]'}">
              <i data-lucide="coffee" class="w-4 h-4"></i>
              <span>Menu Seduh & Batch Baru</span>
            </button>
            <button id="btn-tab-stickers" class="px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${this.activeTab === 'cupStickers' ? 'bg-[#ea580c] text-white shadow' : 'bg-[#f7f2ec] text-[#5c3822] hover:bg-[#eae3dc]'}">
              <i data-lucide="qr-code" class="w-4 h-4"></i>
              <span>Stiker Barcode Cup (${cupBatches.length})</span>
            </button>
          </div>
        </div>

        <!-- KPI SUMMARY CARDS -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Biji Sangrai Siap Seduh</span>
            <div class="text-2xl font-black text-[#2c1810] mt-1">${myRoastedLots.length} <span class="text-sm font-normal text-[#78716c]">Lot</span></div>
            <span class="text-xs text-[#15803d] font-semibold mt-1 block">Tersambung Kriptografis</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Total Batch Cup Disajikan</span>
            <div class="text-2xl font-black text-[#ea580c] mt-1">${cupBatches.length} <span class="text-sm font-normal text-[#78716c]">Batch</span></div>
            <span class="text-xs text-[#ea580c] font-semibold mt-1 block">Aktif dengan QR Label</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Estimasi Cup Terlayani</span>
            <div class="text-2xl font-black text-[#2c1810] mt-1">
              ${cupBatches.reduce((acc, c) => acc + (c.cupCount || 0), 0).toLocaleString()} <span class="text-sm font-normal text-[#78716c]">Cup</span>
            </div>
            <span class="text-xs text-[#15803d] font-semibold mt-1 block">Transparansi 100%</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Standar Keaslian</span>
            <div class="text-sm font-bold text-[#15803d] mt-2 flex items-center gap-1">
              <i data-lucide="shield-check" class="w-4 h-4"></i>
              <span>Pohon ke Cangkir</span>
            </div>
            <span class="text-xs text-[#78716c] mt-1 block">EUDR & Fair Price Verified</span>
          </div>
        </div>

        <!-- TAB 1: ROASTED BEAN MARKETPLACE -->
        ${this.activeTab === 'marketplace' ? this.renderMarketplaceView(marketplaceRoasted) : ''}

        <!-- TAB 2: BREW MENU & BATCH FORM -->
        ${this.activeTab === 'inventory' ? this.renderBrewFormView(myRoastedLots) : ''}

        <!-- TAB 3: CUP BARCODE STICKERS -->
        ${this.activeTab === 'cupStickers' ? this.renderStickersView(cupBatches) : ''}
      </div>
    `;

    this.bindEvents(container);
    if (window.lucide) window.lucide.createIcons();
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
              <p class="text-[#78716c] mt-0.5">Cetak stiker ukuran mini (thermal label) dan tempelkan di sisi depan atau tutup cangkir kopi.</p>
            </div>
            <div class="p-3 bg-[#fcfaf8] rounded-xl border border-[#e5e0d8]">
              <strong>2. Konsumen Scan Pakai Kamera HP:</strong>
              <p class="text-[#78716c] mt-0.5">Tanpa perlu instal aplikasi apa pun, kamera HP langsung membuka portal publik <em>"Cerita Secangkir Kopimu"</em>.</p>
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

  renderStickersView(cupBatches) {
    if (cupBatches.length === 0) {
      return `
        <div class="card-elevation p-10 rounded-3xl bg-white border border-[#e5e0d8] text-center space-y-3">
          <h3 class="font-bold text-base text-[#2c1810]">Belum Ada Batch Cup yang Diterbitkan</h3>
          <p class="text-xs text-[#78716c]">Buka tab "Menu Seduh & Batch Baru" untuk membuat batch pertama Anda.</p>
        </div>
      `;
    }

    return `
      <div class="space-y-6">
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 class="font-bold text-base text-[#2c1810] flex items-center gap-2">
              <i data-lucide="printer" class="w-5 h-5 text-[#ea580c]"></i>
              <span>Daftar Stiker Barcode / QR Cup Kopi Siap Cetak</span>
            </h3>
            <p class="text-xs text-[#78716c]">Klik tombol "Cetak Stiker" untuk mencetak label fisik thermal untuk cangkir kopi pelanggan.</p>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          ${cupBatches.map(batch => `
            <div class="card-elevation p-5 rounded-3xl bg-white border-2 border-[#e5e0d8] space-y-4 hover:border-[#ea580c] transition">
              <!-- MINI PHYSICAL CUP STICKER PREVIEW (THERMAL LABEL STYLE) -->
              <div id="sticker-${batch.cupCode}" class="p-4 bg-white rounded-2xl border-2 border-[#2c1810] shadow-sm space-y-2 text-[#2c1810]">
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
                  <div id="qrcode-cup-${batch.cupCode}" class="p-2 bg-white rounded-xl border border-[#e5e0d8] shadow-inner flex items-center justify-center">
                    <!-- QRCode injected here -->
                  </div>
                  <div class="text-[7.5px] font-mono text-[#78716c] text-center mt-1 break-all max-w-[200px]">
                    ${batch.publicTraceUrl || (window.CircularTraceDB ? window.CircularTraceDB.generateQrUrl(batch.cupCode, 'CUP') : `http://192.168.14.78:3000/#cup/${batch.cupCode}`)}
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
                <button onclick="window.CafeModule.printCupSticker('${batch.cupCode}')" class="py-2 px-3 bg-[#2c1810] hover:bg-[#1a0f0a] text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1">
                  <i data-lucide="printer" class="w-3.5 h-3.5"></i>
                  <span>Cetak Stiker</span>
                </button>
                <button onclick="window.AppRouter.navigate('consumer-dpp', { lotId: '${batch.cupCode}', isCup: true })" class="py-2 px-3 bg-[#ea580c] hover:bg-[#c2410c] text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1">
                  <i data-lucide="smartphone" class="w-3.5 h-3.5"></i>
                  <span>Buka Cerita</span>
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  bindEvents(container) {
    // Tab switching
    container.querySelector('#btn-tab-mkt')?.addEventListener('click', () => {
      this.activeTab = 'marketplace';
      this.render(container);
    });
    container.querySelector('#btn-tab-brew')?.addEventListener('click', () => {
      this.activeTab = 'inventory';
      this.render(container);
    });
    container.querySelector('#btn-tab-stickers')?.addEventListener('click', () => {
      this.activeTab = 'cupStickers';
      this.render(container);
    });

    // Buy Roasted Coffee
    container.querySelectorAll('[data-buy-roasted-id]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.getAttribute('data-buy-roasted-id');
        const db = window.CircularTraceDB;
        const res = db.buyRoastedLot(id);
        if (res.success) {
          alert('Berhasil membeli biji kopi sangrai! Kopi telah masuk ke stok kedai Anda dan siap diseduh.');
          this.activeTab = 'inventory';
          this.render(container);
        } else {
          alert(res.message || 'Gagal membeli');
        }
      });
    });

    // Create Cup Batch Form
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
          this.activeTab = 'cupStickers';
          this.render(container);
        } else {
          alert(res.message || 'Gagal menerbitkan batch');
        }
      });
    }

    // Generate QR codes for all stickers
    setTimeout(() => {
      const db = window.CircularTraceDB;
      (db.data.cupBatches || []).forEach(b => {
        const qrEl = document.getElementById(`qrcode-cup-${b.cupCode}`);
        if (qrEl) {
          qrEl.innerHTML = '';
          const targetUrl = (b.publicTraceUrl && !b.publicTraceUrl.includes('circulartrace.id'))
            ? b.publicTraceUrl
            : (db ? db.generateQrUrl(b.cupCode, 'CUP') : `http://192.168.14.78:3000/#cup/${b.cupCode}`);
          if (window.QRCode) {
            new window.QRCode(qrEl, {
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
    }, 100);
  },

  printCupSticker(cupCode) {
    const stickerEl = document.getElementById(`sticker-${cupCode}`);
    if (!stickerEl) return;

    const printWin = window.open('', '_blank', 'width=450,height=550');
    if (!printWin) {
      alert('Popup terblokir, izinkan pop-up browser untuk mencetak stiker.');
      return;
    }

    printWin.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Print Label Cup - ${cupCode}</title>
        <style>
          @page { size: 50mm 50mm; margin: 0; }
          body { margin: 0; padding: 4px; font-family: sans-serif; display: flex; align-items: center; justify-content: center; }
          .sticker { width: 46mm; border: 1.5px solid black; padding: 4px; border-radius: 4px; }
        </style>
      </head>
      <body onload="window.print(); window.close();">
        <div class="sticker">
          ${stickerEl.innerHTML}
        </div>
      </body>
      </html>
    `);
    printWin.document.close();
  }
};
