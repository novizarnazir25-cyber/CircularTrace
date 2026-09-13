/**
 * CIRCULARTRACE - Tier 3: Roastery (Roasting & Packaging Module)
 * Sourcing Green Beans via B2B Marketplace, Precision Roasting Formulation, and Roasted Barcode Generation
 */

window.RoasteryModule = {
  activeTab: 'inventory', // 'inventory' | 'marketplace' | 'roast'

  render(container) {
    const db = window.CircularTraceDB;
    const user = db.getCurrentUser() || { fullName: 'Senja Roasting Lab Jakarta', role: 'ROASTERY' };
    
    // Data collections
    const marketplaceGB = (db.data.marketplaceListings?.greenBean || []).filter(l => l.status === 'AVAILABLE');
    const greenLots = (db.data.lots || []).filter(l => l.lotType === 'GREEN_BEAN');
    const roastedLots = (db.data.lots || []).filter(l => l.lotType === 'PACKAGED_PRODUCT');

    const totalRoastedKg = roastedLots.reduce((acc, l) => acc + (l.weightKg || 0), 0);
    const totalPacks = roastedLots.reduce((acc, l) => acc + (l.packagingData?.numberOfPacks || 0), 0);

    container.innerHTML = `
      <div class="space-y-8">
        <!-- HEADER & ROASTERY PROFILE -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-[#fdf2f8] text-[#db2777] flex items-center justify-center font-bold text-2xl border border-[#fbcfe8]">
              🔥
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h2 class="text-xl font-bold text-[#2c1810]">${user.fullName}</h2>
                <span class="badge-status badge-verified">RUMAH SANGRAI SPECIALTY (TIER 3)</span>
              </div>
              <p class="text-xs text-[#78716c] mt-0.5">
                Specialty Roast Lab &bull; Menghubungkan Green Bean dari Pengolah Menjadi Biji Kopi Sangrai Ber-Barcode
              </p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <button id="btn-roast-tab-mkt" class="px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${this.activeTab === 'marketplace' ? 'bg-[#db2777] text-white shadow' : 'bg-[#f7f2ec] text-[#5c3822] hover:bg-[#eae3dc]'}">
              <i data-lucide="shopping-bag" class="w-4 h-4"></i>
              <span>Green Bean Marketplace (${marketplaceGB.length})</span>
            </button>
            <button id="btn-roast-tab-form" class="px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${this.activeTab === 'roast' ? 'bg-[#db2777] text-white shadow' : 'bg-[#f7f2ec] text-[#5c3822] hover:bg-[#eae3dc]'}">
              <i data-lucide="flame" class="w-4 h-4"></i>
              <span>Formulir Sangrai</span>
            </button>
            <button id="btn-roast-tab-inv" class="px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${this.activeTab === 'inventory' ? 'bg-[#db2777] text-white shadow' : 'bg-[#f7f2ec] text-[#5c3822] hover:bg-[#eae3dc]'}">
              <i data-lucide="package" class="w-4 h-4"></i>
              <span>Stok Biji Sangrai (${roastedLots.length})</span>
            </button>
          </div>
        </div>

        <!-- KPI SUMMARY CARDS -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Total Kopi Disangrai</span>
            <div class="text-2xl font-black text-[#2c1810] mt-1">${totalRoastedKg.toLocaleString()} <span class="text-sm font-normal text-[#78716c]">kg</span></div>
            <span class="text-xs text-[#15803d] font-semibold mt-1 block">Weight Loss Rata-rata 15.2%</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Total Kemasan Retail</span>
            <div class="text-2xl font-black text-[#db2777] mt-1">${totalPacks.toLocaleString()} <span class="text-sm font-normal text-[#78716c]">Pouch</span></div>
            <span class="text-xs text-[#78716c] mt-1 block">Standar Pouch Valve 250g</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Rentang Agtron Score</span>
            <div class="text-2xl font-black text-[#2c1810] mt-1">65 - 70 <span class="text-sm font-normal text-[#78716c]">Gourmet</span></div>
            <span class="text-xs text-[#15803d] font-semibold mt-1 block">Medium-Light Specialty</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Sertifikat Asal Usul</span>
            <div class="text-sm font-bold text-[#15803d] mt-2 flex items-center gap-1">
              <i data-lucide="shield-check" class="w-4 h-4"></i>
              <span>Petani &rarr; Roaster</span>
            </div>
            <span class="text-xs text-[#78716c] mt-1 block">Terikat Kriptografis Blockchain</span>
          </div>
        </div>

        <!-- TAB 1: GREEN BEAN MARKETPLACE -->
        ${this.activeTab === 'marketplace' ? this.renderMarketplaceView(marketplaceGB) : ''}

        <!-- TAB 2: ROASTING FORM -->
        ${this.activeTab === 'roast' ? this.renderRoastFormView(greenLots) : ''}

        <!-- TAB 3: ROASTED INVENTORY -->
        ${this.activeTab === 'inventory' ? this.renderInventoryView(roastedLots) : ''}
      </div>
    `;

    this.bindEvents(container);
    if (window.lucide) window.lucide.createIcons();
  },

  renderMarketplaceView(listings) {
    if (listings.length === 0) {
      return `
        <div class="card-elevation p-10 rounded-3xl bg-white border border-[#e5e0d8] text-center space-y-3">
          <h3 class="font-bold text-base text-[#2c1810]">Tidak Ada Green Bean di Marketplace</h3>
          <p class="text-xs text-[#78716c]">Semua green bean dari pengolah telah dibeli atau pengolah belum memproses batch baru.</p>
        </div>
      `;
    }

    return `
      <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] space-y-6">
        <div>
          <h3 class="font-bold text-base text-[#2c1810] flex items-center gap-2">
            <i data-lucide="store" class="w-5 h-5 text-[#db2777]"></i>
            <span>Green Bean Marketplace: Beli Biji Beras dari Pengolah</span>
          </h3>
          <p class="text-xs text-[#78716c]">Pilih Green Bean specialty dengan transparansi lengkap: nama petani, ketinggian kebun, metode olah, dan kadar air.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          ${listings.map(item => `
            <div class="p-5 rounded-2xl bg-[#fcfaf8] border-2 border-[#f0eae1] hover:border-[#db2777] transition space-y-4 flex flex-col justify-between">
              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#fdf2f8] text-[#be185d] border border-[#fbcfe8]">${item.lotNumber}</span>
                  <span class="text-xs font-bold text-[#15803d]">Rp ${item.pricePerKg?.toLocaleString()}/kg</span>
                </div>
                <h4 class="font-bold text-sm text-[#2c1810]">${item.title}</h4>
                <p class="text-xs text-[#5c3822]"><i data-lucide="factory" class="w-3.5 h-3.5 inline text-[#2563eb]"></i> Pengolah: <strong>${item.processorName}</strong></p>
                <div class="p-3 bg-white rounded-xl border border-[#e5e0d8] text-xs space-y-1">
                  <div class="text-[#78716c]">Asal: <strong class="text-[#2c1810]">${item.originFarm}</strong></div>
                  <div class="text-[#78716c]">Proses: <strong class="text-[#15803d]">${item.processMethod}</strong></div>
                  <div class="text-[#78716c]">Kadar Air: <strong class="text-[#2c1810]">${item.moisturePct}%</strong></div>
                  <div class="text-[#78716c]">Ukuran Biji: <strong class="text-[#2c1810]">${item.screenSize}</strong></div>
                  <div class="text-[#78716c]">Stok Tersedia: <strong class="text-[#15803d]">${item.availableWeightKg} kg</strong></div>
                </div>
              </div>

              <button data-buy-gb-id="${item.id}" class="w-full py-2.5 bg-[#db2777] hover:bg-[#be185d] text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 shadow">
                <i data-lucide="shopping-cart" class="w-4 h-4"></i>
                <span>Beli Green Bean (${item.availableWeightKg} kg)</span>
              </button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  renderRoastFormView(greenLots) {
    return `
      <div class="card-elevation p-6 sm:p-8 rounded-3xl bg-white border border-[#e5e0d8] space-y-6">
        <div>
          <h3 class="font-bold text-base text-[#2c1810] flex items-center gap-2">
            <i data-lucide="flame" class="w-5 h-5 text-[#db2777]"></i>
            <span>Formulir Sangrai Kopi & Profil Sensori (Roasting Formulation)</span>
          </h3>
          <p class="text-xs text-[#78716c]">Lengkapi parameter sangrai untuk menghasilkan biji kopi matang ber-barcode dan ditawarkan ke Marketplace Kafe.</p>
        </div>

        <form id="form-roast-coffee" class="space-y-4 text-xs">
          <div>
            <label class="block font-bold text-[#2c1810] mb-1">Pilih Green Bean (Input Sangrai):</label>
            <select id="roast-gb-id" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#db2777] outline-none">
              ${greenLots.map(l => `
                <option value="${l.id}">[${l.lotNumber}] ${l.productName} (${l.weightKg} kg) - ${l.processingData?.methodName || 'Specialty'}</option>
              `).join('')}
            </select>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label class="block font-bold text-[#2c1810] mb-1">Nama Operator Sangrai (Roaster):</label>
              <input type="text" id="roast-operator" placeholder="misal: Arif Hidayat" value="Arif Hidayat" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#db2777] outline-none" required>
            </div>

            <div>
              <label class="block font-bold text-[#2c1810] mb-1">Mesin Sangrai:</label>
              <input type="text" id="roast-machine" placeholder="Giesen W6A / Probat" value="Giesen W6A Specialty Lab" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#db2777] outline-none">
            </div>

            <div>
              <label class="block font-bold text-[#2c1810] mb-1">Tingkat Sangrai (Roast Level):</label>
              <select id="roast-level" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#db2777] outline-none">
                <option value="Light Roast">Light Roast (Filter & Acidic)</option>
                <option value="Medium-Light" selected>Medium-Light (Filter Precision)</option>
                <option value="Medium Roast">Medium Roast (All Rounder)</option>
                <option value="Medium-Dark">Medium-Dark (Espresso Body)</option>
                <option value="Dark Roast">Dark Roast (Bold & Roast Note)</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label class="block font-bold text-[#2c1810] mb-1">Berat Green Bean Masuk (kg):</label>
              <input type="number" id="roast-in-kg" placeholder="100" value="100" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#db2777] outline-none" required>
            </div>

            <div>
              <label class="block font-bold text-[#2c1810] mb-1">Berat Kopi Matang Keluar (kg):</label>
              <input type="number" id="roast-out-kg" placeholder="85" value="85" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#db2777] outline-none" required>
            </div>

            <div>
              <label class="block font-bold text-[#2c1810] mb-1">Harga Jual Roasted per kg (Rp):</label>
              <input type="number" id="roast-price" placeholder="280000" value="280000" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#db2777] outline-none">
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label class="block font-bold text-[#2c1810] mb-1">Suhu Masuk (Charge °C):</label>
              <input type="number" id="roast-charge-temp" placeholder="198" value="198" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#db2777] outline-none">
            </div>

            <div>
              <label class="block font-bold text-[#2c1810] mb-1">Suhu Selesai (Drop °C):</label>
              <input type="number" id="roast-drop-temp" placeholder="209" value="209" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#db2777] outline-none">
            </div>

            <div>
              <label class="block font-bold text-[#2c1810] mb-1">First Crack (Menit):</label>
              <input type="number" step="0.1" id="roast-crack-time" placeholder="8.9" value="8.9" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#db2777] outline-none">
            </div>

            <div>
              <label class="block font-bold text-[#2c1810] mb-1">Nilai Warna Agtron:</label>
              <input type="number" id="roast-agtron" placeholder="68" value="68" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#db2777] outline-none">
            </div>
          </div>

          <div>
            <label class="block font-bold text-[#2c1810] mb-1">Cupping & Tasting Notes (Karakter Rasa):</label>
            <input type="text" id="roast-notes" placeholder="misal: Wild Honey, Citrus Bergamot, Jasmine Floral, Brown Sugar" value="Wild Honey, Citrus Bergamot, Jasmine Floral, Brown Sugar" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#db2777] outline-none" required>
          </div>

          <button type="submit" class="w-full py-3 bg-[#db2777] hover:bg-[#be185d] text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow">
            <i data-lucide="check-circle" class="w-4 h-4"></i>
            <span>Simpan Sangrai & Hasilkan Barcode Kopi Siap Jual</span>
          </button>
        </form>
      </div>
    `;
  },

  renderInventoryView(roastedLots) {
    return `
      <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 class="font-bold text-base text-[#2c1810] flex items-center gap-2">
              <i data-lucide="package" class="w-5 h-5 text-[#db2777]"></i>
              <span>Daftar Stok Kopi Sangrai & Kemasan Retail</span>
            </h3>
            <p class="text-xs text-[#78716c]">Biji sangrai yang siap dipesan oleh Kafe untuk disajikan di meja pembeli.</p>
          </div>
          <span class="text-xs bg-[#fcfaf8] border border-[#ece7e1] px-3 py-1.5 rounded-lg text-[#5c3822] font-semibold">
            Total: ${roastedLots.length} Batch
          </span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-[#fcfaf8] text-[#78716c] uppercase text-[10px] font-bold border-y border-[#ece7e1]">
              <tr>
                <th class="py-3 px-4">Barcode Kemasan</th>
                <th class="py-3 px-4">Nama Produk</th>
                <th class="py-3 px-4">Profil Sangrai</th>
                <th class="py-3 px-4">Tasting Notes</th>
                <th class="py-3 px-4">Stok Matang</th>
                <th class="py-3 px-4">Marketplace Kafe</th>
                <th class="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#ece7e1]">
              ${roastedLots.map(lot => `
                <tr class="hover:bg-[#fcfaf8] transition">
                  <td class="py-3.5 px-4 font-mono font-bold text-[#db2777]">${lot.lotNumber}</td>
                  <td class="py-3.5 px-4 font-medium text-[#2c1810]">
                    <div>${lot.productName}</div>
                    <span class="text-[10px] text-[#78716c]">${lot.roastingData?.roasterOperator || 'Head Roaster'} &bull; ${lot.roastingData?.roastMachine || 'Specialty'}</span>
                  </td>
                  <td class="py-3.5 px-4">
                    <span class="font-bold text-[#c2410c] bg-[#fff7ed] px-2 py-0.5 rounded-md">${lot.roastingData?.roastLevel || 'Medium'}</span>
                  </td>
                  <td class="py-3.5 px-4 text-[#15803d] font-semibold">${lot.roastingData?.tastingNotes || 'Fruity & Floral'}</td>
                  <td class="py-3.5 px-4 font-bold text-[#2c1810]">${lot.weightKg} kg</td>
                  <td class="py-3.5 px-4">
                    <span class="badge-status badge-verified">TERSEDIA UNTUK KAFE</span>
                  </td>
                  <td class="py-3.5 px-4 text-right space-x-1.5">
                    <button data-rb-qr="${lot.lotNumber}" class="px-3 py-1.5 bg-[#2c1810] hover:bg-[#1a0f0a] text-white font-bold text-[11px] rounded-lg transition inline-flex items-center gap-1.5 shadow-sm">
                      <i data-lucide="qr-code" class="w-3.5 h-3.5"></i>
                      <span>Barcode Pack</span>
                    </button>
                    <button onclick="window.AppRouter.navigate('consumer-dpp', { lotId: '${lot.lotNumber}' })" class="px-3 py-1.5 bg-[#db2777] hover:bg-[#be185d] text-white font-bold text-[11px] rounded-lg transition inline-flex items-center gap-1.5 shadow-sm">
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
    container.querySelector('#btn-roast-tab-mkt')?.addEventListener('click', () => {
      this.activeTab = 'marketplace';
      this.render(container);
    });
    container.querySelector('#btn-roast-tab-form')?.addEventListener('click', () => {
      this.activeTab = 'roast';
      this.render(container);
    });
    container.querySelector('#btn-roast-tab-inv')?.addEventListener('click', () => {
      this.activeTab = 'inventory';
      this.render(container);
    });

    // Buy Green Bean Action
    container.querySelectorAll('[data-buy-gb-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-buy-gb-id');
        const db = window.CircularTraceDB;
        const res = db.buyGreenBeanLot(id);
        if (res.success) {
          alert('Berhasil membeli Green Bean! Green Bean telah masuk ke stok sangrai Anda dan siap diolah di tab "Formulir Sangrai".');
          this.activeTab = 'roast';
          this.render(container);
        } else {
          alert(res.message || 'Gagal membeli');
        }
      });
    });

    // Form Roast Submit
    const roastForm = container.querySelector('#form-roast-coffee');
    if (roastForm) {
      roastForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const db = window.CircularTraceDB;
        const res = db.createRoastBatchFromGreenBean({
          inputGreenBeanLotId: container.querySelector('#roast-gb-id').value,
          roasterOperator: container.querySelector('#roast-operator').value,
          roastMachine: container.querySelector('#roast-machine').value,
          roastLevel: container.querySelector('#roast-level').value,
          greenInputKg: container.querySelector('#roast-in-kg').value,
          roastedOutputKg: container.querySelector('#roast-out-kg').value,
          chargeTempC: container.querySelector('#roast-charge-temp').value,
          dropTempC: container.querySelector('#roast-drop-temp').value,
          firstCrackTimeMin: container.querySelector('#roast-crack-time').value,
          agtronScore: container.querySelector('#roast-agtron').value,
          tastingNotes: container.querySelector('#roast-notes').value,
          pricePerKg: container.querySelector('#roast-price').value
        });

        if (res.success) {
          alert(`Biji sangrai berhasil dibuat dengan Barcode: ${res.roastedLot.lotNumber}! Stok kini tersedia di Marketplace untuk Pemilik Kafe.`);
          this.activeTab = 'inventory';
          this.render(container);
        } else {
          alert(res.message || 'Gagal memproses');
        }
      });
    }

    // QR Barcode button
    container.querySelectorAll('[data-rb-qr]').forEach(btn => {
      btn.addEventListener('click', () => {
        const lotNumber = btn.getAttribute('data-rb-qr');
        if (window.QrModal) {
          window.QrModal.open(lotNumber);
        } else {
          alert(`Barcode Kemasan: ${lotNumber}`);
        }
      });
    });
  }
};
