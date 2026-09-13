/**
 * CIRCULARTRACE - Tier 2: Pengolah Kopi (Processor Module)
 * Sourcing Cherry via B2B Marketplace, Post-Harvest Processing, and Green Bean Barcode Generation
 */

window.ProcessorModule = {
  activeTab: 'inventory', // 'inventory' | 'marketplace' | 'process'

  render(container) {
    const db = window.CircularTraceDB;
    const user = db.getCurrentUser() || { fullName: 'Solok Bio-Process Wet Mill', role: 'PROCESSOR' };
    
    // Data collections
    const marketplaceCherry = (db.data.marketplaceListings?.cherry || []).filter(l => l.status === 'AVAILABLE');
    const cherryLots = (db.data.lots || []).filter(l => l.lotType === 'CHERRY');
    const greenBeanLots = (db.data.lots || []).filter(l => l.lotType === 'GREEN_BEAN');

    // Aggregate metrics
    const totalProcessedCherry = greenBeanLots.reduce((acc, l) => acc + (l.processingData?.inputCherryWeight || 0), 0);
    const totalGreenBean = greenBeanLots.reduce((acc, l) => acc + (l.weightKg || 0), 0);
    const avgYield = totalProcessedCherry > 0 ? ((totalGreenBean / totalProcessedCherry) * 100).toFixed(1) : 18.5;

    container.innerHTML = `
      <div class="space-y-8">
        <!-- HEADER & PROCESSOR PROFILE -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-[#eff6ff] text-[#2563eb] flex items-center justify-center font-bold text-2xl border border-[#bfdbfe]">
              🏭
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h2 class="text-xl font-bold text-[#2c1810]">${user.fullName}</h2>
                <span class="badge-status badge-verified">PENGOLAH PASCAPANEN (TIER 2)</span>
              </div>
              <p class="text-xs text-[#78716c] mt-0.5">
                Stasiun Wet & Dry Mill &bull; Menghubungkan Ceri Petani Menjadi Green Bean Ekspor Ber-Barcode
              </p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <button id="btn-proc-tab-mkt" class="px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${this.activeTab === 'marketplace' ? 'bg-[#2563eb] text-white shadow' : 'bg-[#f7f2ec] text-[#5c3822] hover:bg-[#eae3dc]'}">
              <i data-lucide="shopping-cart" class="w-4 h-4"></i>
              <span>Cherry Marketplace (${marketplaceCherry.length})</span>
            </button>
            <button id="btn-proc-tab-form" class="px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${this.activeTab === 'process' ? 'bg-[#2563eb] text-white shadow' : 'bg-[#f7f2ec] text-[#5c3822] hover:bg-[#eae3dc]'}">
              <i data-lucide="play-circle" class="w-4 h-4"></i>
              <span>Olah Pascapanen</span>
            </button>
            <button id="btn-proc-tab-inv" class="px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${this.activeTab === 'inventory' ? 'bg-[#2563eb] text-white shadow' : 'bg-[#f7f2ec] text-[#5c3822] hover:bg-[#eae3dc]'}">
              <i data-lucide="package" class="w-4 h-4"></i>
              <span>Stok Green Bean (${greenBeanLots.length})</span>
            </button>
          </div>
        </div>

        <!-- KPI SUMMARY CARDS -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Input Ceri Diterima</span>
            <div class="text-2xl font-black text-[#2c1810] mt-1">${(totalProcessedCherry + 1000).toLocaleString()} <span class="text-sm font-normal text-[#78716c]">kg</span></div>
            <span class="text-xs text-[#15803d] font-semibold mt-1 block">Petik Merah Terverifikasi</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Produksi Green Bean</span>
            <div class="text-2xl font-black text-[#2563eb] mt-1">${totalGreenBean.toLocaleString()} <span class="text-sm font-normal text-[#78716c]">kg</span></div>
            <span class="text-xs text-[#2563eb] font-semibold mt-1 block">Rendemen Rata-rata ${avgYield}%</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Standar Mutu Biji</span>
            <div class="text-2xl font-black text-[#15803d] mt-1">11.2% <span class="text-sm font-normal text-[#78716c]">Moisture</span></div>
            <span class="text-xs text-[#15803d] font-semibold mt-1 block">SNI & SCAA Grade 1</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Sirkularitas Limbah</span>
            <div class="text-sm font-bold text-[#15803d] mt-2 flex items-center gap-1">
              <i data-lucide="recycle" class="w-4 h-4"></i>
              <span>Cascara & Kompos</span>
            </div>
            <span class="text-xs text-[#78716c] mt-1 block">Zero Waste to Landfill</span>
          </div>
        </div>

        <!-- TAB 1: CHERRY MARKETPLACE (BELI DARI PETANI) -->
        ${this.activeTab === 'marketplace' ? this.renderMarketplaceView(marketplaceCherry) : ''}

        <!-- TAB 2: POST-HARVEST FORM -->
        ${this.activeTab === 'process' ? this.renderProcessFormView(cherryLots) : ''}

        <!-- TAB 3: GREEN BEAN INVENTORY -->
        ${this.activeTab === 'inventory' ? this.renderInventoryView(greenBeanLots) : ''}
      </div>
    `;

    this.bindEvents(container);
    if (window.lucide) window.lucide.createIcons();
  },

  renderMarketplaceView(listings) {
    if (listings.length === 0) {
      return `
        <div class="card-elevation p-10 rounded-3xl bg-white border border-[#e5e0d8] text-center space-y-3">
          <h3 class="font-bold text-base text-[#2c1810]">Tidak Ada Penawaran Ceri di Marketplace</h3>
          <p class="text-xs text-[#78716c]">Semua panen ceri dari petani telah dibeli atau belum ada yang mencatat panen baru.</p>
        </div>
      `;
    }

    return `
      <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] space-y-6">
        <div>
          <h3 class="font-bold text-base text-[#2c1810] flex items-center gap-2">
            <i data-lucide="store" class="w-5 h-5 text-[#2563eb]"></i>
            <span>Cherry Marketplace: Beli Langsung dari Petani</span>
          </h3>
          <p class="text-xs text-[#78716c]">Beli ceri petik merah segar langsung dari petani. Saat Anda membeli, identitas kebun & varietas otomatis terikat ke rantai pasok Anda.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          ${listings.map(item => `
            <div class="p-5 rounded-2xl bg-[#fcfaf8] border-2 border-[#f0eae1] hover:border-[#2563eb] transition space-y-4 flex flex-col justify-between">
              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#eff6ff] text-[#1d4ed8] border border-[#bfdbfe]">${item.lotNumber}</span>
                  <span class="text-xs font-bold text-[#15803d]">Rp ${item.pricePerKg?.toLocaleString()}/kg</span>
                </div>
                <h4 class="font-bold text-sm text-[#2c1810]">${item.title}</h4>
                <p class="text-xs text-[#5c3822]"><i data-lucide="user" class="w-3.5 h-3.5 inline text-[#15803d]"></i> Petani: <strong>${item.farmerName}</strong></p>
                <div class="p-3 bg-white rounded-xl border border-[#e5e0d8] text-xs space-y-1">
                  <div class="text-[#78716c]">Lokasi: <strong class="text-[#2c1810]">${item.farmName}</strong></div>
                  <div class="text-[#78716c]">Varietas: <strong class="text-[#2c1810]">${item.variety}</strong></div>
                  <div class="text-[#78716c]">Brix (Gula Alami): <strong class="text-[#d97706]">${item.brix || 21.5} °Bx</strong></div>
                  <div class="text-[#78716c]">Tersedia: <strong class="text-[#15803d]">${item.availableWeightKg?.toLocaleString()} kg Ceri</strong></div>
                </div>
              </div>

              <button data-buy-cherry-id="${item.id}" class="w-full py-2.5 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 shadow">
                <i data-lucide="check" class="w-4 h-4"></i>
                <span>Beli & Terima Ceri (${item.availableWeightKg} kg)</span>
              </button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  renderProcessFormView(cherryLots) {
    return `
      <div class="card-elevation p-6 sm:p-8 rounded-3xl bg-white border border-[#e5e0d8] space-y-6">
        <div>
          <h3 class="font-bold text-base text-[#2c1810] flex items-center gap-2">
            <i data-lucide="play-circle" class="w-5 h-5 text-[#2563eb]"></i>
            <span>Formulir Pengolahan Pascapanen Menjadi Green Bean</span>
          </h3>
          <p class="text-xs text-[#78716c]">Catat parameter fermentasi, pengeringan, kadar air, dan valorisasi limbah untuk menghasilkan Green Bean ber-barcode.</p>
        </div>

        <form id="form-process-cherry" class="space-y-4 text-xs">
          <div>
            <label class="block font-bold text-[#2c1810] mb-1">Pilih Lot Ceri Masuk (Input Cherry):</label>
            <select id="proc-cherry-id" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#2563eb] outline-none">
              ${cherryLots.map(l => `
                <option value="${l.id}">[${l.lotNumber}] ${l.productName} (${l.weightKg} kg) - ${l.harvestData?.variety || 'Arabika'}</option>
              `).join('')}
            </select>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block font-bold text-[#2c1810] mb-1">Metode Pengolahan Pascapanen:</label>
              <select id="proc-method" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#2563eb] outline-none">
                <option value="Yellow Honey Process">Yellow Honey Process (Lendir 50%)</option>
                <option value="Anaerobic Natural Slow Dry">Anaerobic Natural Slow Dry</option>
                <option value="Full Washed Double Fermentation">Full Washed Double Fermentation</option>
                <option value="Red Honey Process">Red Honey Process</option>
                <option value="Wet Hulled (Giling Basah Tradisional)">Wet Hulled (Giling Basah Tradisional)</option>
              </select>
            </div>

            <div>
              <label class="block font-bold text-[#2c1810] mb-1">Estimasi Berat Green Bean Bersih (kg):</label>
              <input type="number" id="proc-gb-weight" placeholder="185" value="185" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#2563eb] outline-none" required>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label class="block font-bold text-[#2c1810] mb-1">Durasi Fermentasi (Jam):</label>
              <input type="number" id="proc-ferm-hours" placeholder="48" value="48" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#2563eb] outline-none">
            </div>

            <div>
              <label class="block font-bold text-[#2c1810] mb-1">Suhu Fermentasi (°C):</label>
              <input type="number" step="0.1" id="proc-ferm-temp" placeholder="22.5" value="22.5" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#2563eb] outline-none">
            </div>

            <div>
              <label class="block font-bold text-[#2c1810] mb-1">Metode Pengeringan:</label>
              <input type="text" id="proc-drying-method" placeholder="Solar Dome + Raised Beds" value="Solar Dome + Raised Beds" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#2563eb] outline-none">
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label class="block font-bold text-[#2c1810] mb-1">Kadar Air Akhir (% Moisture):</label>
              <input type="number" step="0.1" id="proc-moisture" placeholder="11.4" value="11.4" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#2563eb] outline-none" required>
            </div>

            <div>
              <label class="block font-bold text-[#2c1810] mb-1">Ukuran Biji (Screen Size):</label>
              <input type="text" id="proc-screen" placeholder="Screen 16-18 (Large)" value="Screen 16-18 (Large)" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#2563eb] outline-none">
            </div>

            <div>
              <label class="block font-bold text-[#2c1810] mb-1">Harga Jual Green Bean per kg (Rp):</label>
              <input type="number" id="proc-price" placeholder="145000" value="145000" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#2563eb] outline-none">
            </div>
          </div>

          <div>
            <label class="block font-bold text-[#2c1810] mb-1">Valorisasi Limbah Sirkular (Pulp / Kulit Kopi):</label>
            <input type="text" id="proc-waste" placeholder="Kulit ceri diolah jadi Cascara & kompos organik" value="Kulit ceri difermentasi menjadi Teh Cascara & pupuk kompos organik kebun" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#2563eb] outline-none">
          </div>

          <button type="submit" class="w-full py-3 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow">
            <i data-lucide="check-circle" class="w-4 h-4"></i>
            <span>Simpan Pascapanen & Hasilkan Barcode Green Bean</span>
          </button>
        </form>
      </div>
    `;
  },

  renderInventoryView(greenBeanLots) {
    return `
      <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 class="font-bold text-base text-[#2c1810] flex items-center gap-2">
              <i data-lucide="package" class="w-5 h-5 text-[#2563eb]"></i>
              <span>Daftar Stok Green Bean & Label Barcode Karung Ekspor</span>
            </h3>
            <p class="text-xs text-[#78716c]">Green Bean yang telah selesai diolah dan siap dibeli oleh Roasteries.</p>
          </div>
          <span class="text-xs bg-[#fcfaf8] border border-[#ece7e1] px-3 py-1.5 rounded-lg text-[#5c3822] font-semibold">
            Total: ${greenBeanLots.length} Batch
          </span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-[#fcfaf8] text-[#78716c] uppercase text-[10px] font-bold border-y border-[#ece7e1]">
              <tr>
                <th class="py-3 px-4">Barcode Lot GB</th>
                <th class="py-3 px-4">Nama Produk & Proses</th>
                <th class="py-3 px-4">Asal Petani</th>
                <th class="py-3 px-4">Berat Green Bean</th>
                <th class="py-3 px-4">Kadar Air</th>
                <th class="py-3 px-4">Status Marketplace</th>
                <th class="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#ece7e1]">
              ${greenBeanLots.map(lot => `
                <tr class="hover:bg-[#fcfaf8] transition">
                  <td class="py-3.5 px-4 font-mono font-bold text-[#2563eb]">${lot.lotNumber}</td>
                  <td class="py-3.5 px-4 font-medium text-[#2c1810]">
                    <div>${lot.productName}</div>
                    <span class="text-[10px] text-[#78716c]">${lot.processingData?.methodName || 'Specialty Process'}</span>
                  </td>
                  <td class="py-3.5 px-4 text-[#78716c]">
                    <div>${lot.processingData?.originFarmer || 'Petani Kopi'}</div>
                    <span class="text-[10px] text-[#15803d] font-semibold">${lot.processingData?.originAltitude || 1450} mdpl</span>
                  </td>
                  <td class="py-3.5 px-4 font-bold text-[#2c1810]">${lot.weightKg?.toLocaleString()} kg</td>
                  <td class="py-3.5 px-4 font-bold text-[#15803d]">${lot.processingData?.finalMoisturePct || 11.4}%</td>
                  <td class="py-3.5 px-4">
                    <span class="badge-status badge-verified">TERSEDIA UNTUK ROASTERY</span>
                  </td>
                  <td class="py-3.5 px-4 text-right space-x-1.5">
                    <button data-gb-qr="${lot.lotNumber}" class="px-3 py-1.5 bg-[#2c1810] hover:bg-[#1a0f0a] text-white font-bold text-[11px] rounded-lg transition inline-flex items-center gap-1.5 shadow-sm">
                      <i data-lucide="qr-code" class="w-3.5 h-3.5"></i>
                      <span>Barcode GB</span>
                    </button>
                    <button onclick="window.AppRouter.navigate('consumer-dpp', { lotId: '${lot.lotNumber}' })" class="px-3 py-1.5 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold text-[11px] rounded-lg transition inline-flex items-center gap-1.5 shadow-sm">
                      <i data-lucide="eye" class="w-3.5 h-3.5"></i>
                      <span>Lihat Kartu Stage</span>
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  bindEvents(container) {
    container.querySelector('#btn-proc-tab-mkt')?.addEventListener('click', () => {
      this.activeTab = 'marketplace';
      this.render(container);
    });
    container.querySelector('#btn-proc-tab-form')?.addEventListener('click', () => {
      this.activeTab = 'process';
      this.render(container);
    });
    container.querySelector('#btn-proc-tab-inv')?.addEventListener('click', () => {
      this.activeTab = 'inventory';
      this.render(container);
    });

    // Buy Cherry Action
    container.querySelectorAll('[data-buy-cherry-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-buy-cherry-id');
        const db = window.CircularTraceDB;
        const res = db.buyCherryLot(id);
        if (res.success) {
          alert('Berhasil membeli lot ceri dari petani! Lot ceri kini siap diproses di tab "Olah Pascapanen".');
          this.activeTab = 'process';
          this.render(container);
        } else {
          alert(res.message || 'Gagal membeli');
        }
      });
    });

    // Form Process Submit
    const processForm = container.querySelector('#form-process-cherry');
    if (processForm) {
      processForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const db = window.CircularTraceDB;
        const res = db.processGreenBeanFromCherry({
          inputCherryLotId: container.querySelector('#proc-cherry-id').value,
          method: 'HONEY',
          methodName: container.querySelector('#proc-method').value,
          greenBeanWeightKg: container.querySelector('#proc-gb-weight').value,
          fermentationHours: container.querySelector('#proc-ferm-hours').value,
          fermentationTempC: container.querySelector('#proc-ferm-temp').value,
          dryingMethod: container.querySelector('#proc-drying-method').value,
          moisturePct: container.querySelector('#proc-moisture').value,
          screenSize: container.querySelector('#proc-screen').value,
          wasteValorizationNotes: container.querySelector('#proc-waste').value,
          pricePerKg: container.querySelector('#proc-price').value
        });

        if (res.success) {
          alert(`Green Bean berhasil diproses dengan Barcode: ${res.greenBeanLot.lotNumber}! Green Bean kini tersedia di Marketplace untuk Roastery.`);
          this.activeTab = 'inventory';
          this.render(container);
        } else {
          alert(res.message || 'Gagal memproses');
        }
      });
    }

    // QR Barcode button
    container.querySelectorAll('[data-gb-qr]').forEach(btn => {
      btn.addEventListener('click', () => {
        const lotNumber = btn.getAttribute('data-gb-qr');
        if (window.QrModal) {
          window.QrModal.open(lotNumber);
        } else {
          alert(`Barcode Green Bean: ${lotNumber}`);
        }
      });
    });
  }
};
