/**
 * CIRCULARTRACE - Tier 1: Petani (Farmer Module)
 * Multi-Farm Registration, Harvest Logging with Brix Refractometer & Barcode Bag Labeling
 */

window.FarmerModule = {
  render(container) {
    const db = window.CircularTraceDB;
    const user = db.getCurrentUser() || { fullName: 'Pak Budi Santoso', role: 'FARMER', id: 'usr-farmer-budi' };
    
    // Multi-tenant: get farms owned by this farmer
    const myFarms = db.getFarmsByFarmer(user.id);
    const activeFarm = myFarms[0] || db.data.farms[0];
    
    // Farmer's lots
    const myLots = (db.data.lots || []).filter(l => l.lotType === 'CHERRY');

    container.innerHTML = `
      <div class="space-y-8">
        <!-- HEADER & FARMER PROFILE -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-[#f0fdf4] text-[#15803d] flex items-center justify-center font-bold text-2xl border border-[#bbf7d0]">
              👨‍🌾
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h2 class="text-xl font-bold text-[#2c1810]">${user.fullName}</h2>
                <span class="badge-status badge-verified">PETANI TERVERIFIKASI (TIER 1)</span>
              </div>
              <p class="text-xs text-[#78716c] mt-0.5">
                Kebun Utama: <strong>${activeFarm.name}</strong> &bull; Lokasi: ${activeFarm.village}, ${activeFarm.district}, ${activeFarm.province}
              </p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <button id="btn-open-farm-modal" class="px-4 py-2.5 bg-[#f7f2ec] hover:bg-[#eae3dc] text-[#5c3822] font-semibold text-xs rounded-xl transition flex items-center gap-1.5 border border-[#d6cebf]">
              <i data-lucide="map-pin" class="w-4 h-4 text-[#15803d]"></i>
              <span>+ Daftarkan Kebun Baru</span>
            </button>
            <button id="btn-open-harvest-modal" class="px-5 py-2.5 bg-[#15803d] hover:bg-[#166534] text-white font-semibold text-xs rounded-xl transition flex items-center gap-2 shadow">
              <i data-lucide="plus-circle" class="w-4 h-4"></i>
              <span>Catat Panen Ceri & Listing</span>
            </button>
          </div>
        </div>

        <!-- KPI SUMMARY CARDS -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Kebun Terdaftar</span>
            <div class="text-2xl font-black text-[#2c1810] mt-1">${myFarms.length} <span class="text-sm font-normal text-[#78716c]">Lokasi Kebun</span></div>
            <span class="text-xs text-[#15803d] font-semibold mt-1 block">Total ${myFarms.reduce((acc, f) => acc + (f.farmAreaHa || 0), 0).toFixed(1)} Hektar</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Ketinggian Lahan</span>
            <div class="text-2xl font-black text-[#2c1810] mt-1">${activeFarm.altitudeMasl} <span class="text-sm font-normal text-[#78716c]">mdpl</span></div>
            <span class="text-xs text-[#d97706] font-semibold mt-1 block">Highland Specialty Agro</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Total Panen Ceri</span>
            <div class="text-2xl font-black text-[#2c1810] mt-1">
              ${myLots.reduce((acc, l) => acc + (l.weightKg || 0), 0).toLocaleString()} <span class="text-sm font-normal text-[#78716c]">kg</span>
            </div>
            <span class="text-xs text-[#15803d] font-semibold mt-1 block">${myLots.length} Lot Ber-Barcode</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Varietas Kopi</span>
            <div class="text-sm font-bold text-[#2c1810] mt-2 truncate">${activeFarm.coffeeVariety}</div>
            <span class="text-xs text-[#15803d] font-semibold mt-1 block">Sistem: ${activeFarm.shadeSystem?.split('(')[0] || 'Agroforestry'}</span>
          </div>
        </div>

        <!-- DAFTAR KEBUN DAN KOORDINAT MAP -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] space-y-4">
            <h3 class="font-bold text-base text-[#2c1810] flex items-center gap-2">
              <i data-lucide="map-pin" class="w-4 h-4 text-[#15803d]"></i>
              <span>Profil Kebun & Spesifikasi Pohon</span>
            </h3>

            <div class="space-y-3 text-xs">
              <div class="flex justify-between py-2 border-b border-[#f5f2ed]">
                <span class="text-[#78716c]">Nama Kebun</span>
                <span class="font-bold text-[#2c1810]">${activeFarm.name}</span>
              </div>
              <div class="flex justify-between py-2 border-b border-[#f5f2ed]">
                <span class="text-[#78716c]">Varietas Kopi</span>
                <span class="font-bold text-[#2c1810]">${activeFarm.coffeeVariety}</span>
              </div>
              <div class="flex justify-between py-2 border-b border-[#f5f2ed]">
                <span class="text-[#78716c]">Ketinggian</span>
                <span class="font-bold text-[#15803d]">${activeFarm.altitudeMasl} mdpl</span>
              </div>
              <div class="flex justify-between py-2 border-b border-[#f5f2ed]">
                <span class="text-[#78716c]">Koordinat GPS</span>
                <span class="font-mono font-bold text-[#2c1810]">${activeFarm.latitude}, ${activeFarm.longitude}</span>
              </div>
              <div class="flex justify-between py-2 border-b border-[#f5f2ed]">
                <span class="text-[#78716c]">Sistem Naungan</span>
                <span class="font-medium text-[#2c1810]">${activeFarm.shadeSystem}</span>
              </div>
              <div class="flex justify-between py-2 border-b border-[#f5f2ed]">
                <span class="text-[#78716c]">Kepatuhan Regulasi</span>
                <span class="font-bold text-[#15803d]">EUDR Compliant &bull; Anti Deforestasi</span>
              </div>
            </div>
          </div>

          <div class="lg:col-span-2 card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="font-bold text-base text-[#2c1810] flex items-center gap-2">
                <i data-lucide="globe" class="w-4 h-4 text-[#15803d]"></i>
                <span>Peta Geo-Referencing & Polygon Kebun</span>
              </h3>
              <span class="text-[11px] px-2.5 py-1 bg-[#f0fdf4] text-[#15803d] rounded-lg font-bold border border-[#bbf7d0]">
                GPS Akurasi Tinggi
              </span>
            </div>
            <div id="farmer-map-container" class="w-full h-64 rounded-2xl bg-[#f5f2ed] border border-[#d6cebf] relative z-0"></div>
          </div>
        </div>

        <!-- TABLE OF CHERRY LOTS & SACK BARCODES -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 class="font-bold text-base text-[#2c1810] flex items-center gap-2">
                <i data-lucide="layers" class="w-5 h-5 text-[#15803d]"></i>
                <span>Daftar Panen Ceri & Label Barcode Karung (Cherry Lots)</span>
              </h3>
              <p class="text-xs text-[#78716c]">Setiap karung panen memiliki barcode unik untuk serah terima dan ditawarkan ke marketplace pengolah.</p>
            </div>
            <span class="text-xs bg-[#fcfaf8] border border-[#ece7e1] px-3 py-1.5 rounded-lg text-[#5c3822] font-semibold">
              Total: ${myLots.length} Lot
            </span>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-[#fcfaf8] text-[#78716c] uppercase text-[10px] font-bold border-y border-[#ece7e1]">
                <tr>
                  <th class="py-3 px-4">Kode Barcode Lot</th>
                  <th class="py-3 px-4">Nama Kebun & Varietas</th>
                  <th class="py-3 px-4">Tanggal Panen</th>
                  <th class="py-3 px-4">Berat Ceri</th>
                  <th class="py-3 px-4">Kadar Gula (Brix)</th>
                  <th class="py-3 px-4">Status Marketplace</th>
                  <th class="py-3 px-4 text-right">Aksi Barcode</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#ece7e1]">
                ${myLots.map(lot => `
                  <tr class="hover:bg-[#fcfaf8] transition">
                    <td class="py-3.5 px-4 font-mono font-bold text-[#15803d]">${lot.lotNumber}</td>
                    <td class="py-3.5 px-4 font-medium text-[#2c1810]">
                      <div>${lot.harvestData?.farmName || activeFarm.name}</div>
                      <span class="text-[10px] text-[#78716c]">${lot.harvestData?.variety || activeFarm.coffeeVariety}</span>
                    </td>
                    <td class="py-3.5 px-4 text-[#78716c]">${lot.harvestData?.harvestDate || lot.createdAt.split('T')[0]}</td>
                    <td class="py-3.5 px-4 font-bold text-[#2c1810]">${lot.weightKg?.toLocaleString()} kg</td>
                    <td class="py-3.5 px-4">
                      <span class="font-bold text-[#d97706] bg-[#fef3c7] px-2 py-0.5 rounded-md">${lot.harvestData?.brixValue || 21.5} °Bx</span>
                    </td>
                    <td class="py-3.5 px-4">
                      <span class="badge-status badge-verified">TERSEDIA UNTUK PENGOLAH</span>
                    </td>
                    <td class="py-3.5 px-4 text-right space-x-1.5">
                      <button data-lot-qr="${lot.lotNumber}" class="px-3 py-1.5 bg-[#2c1810] hover:bg-[#1a0f0a] text-white font-bold text-[11px] rounded-lg transition inline-flex items-center gap-1.5 shadow-sm">
                        <i data-lucide="qr-code" class="w-3.5 h-3.5"></i>
                        <span>Label Karung</span>
                      </button>
                      <button onclick="window.AppRouter.navigate('consumer-dpp', { lotId: '${lot.lotNumber}' })" class="px-3 py-1.5 bg-[#15803d] hover:bg-[#166534] text-white font-bold text-[11px] rounded-lg transition inline-flex items-center gap-1.5 shadow-sm">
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
      </div>

      <!-- MODAL CATAT PANEN CERI -->
      <div id="modal-harvest" class="fixed inset-0 bg-black/60 z-50 hidden flex items-center justify-center p-4">
        <div class="bg-white rounded-3xl max-w-lg w-full p-6 space-y-5 border border-[#e5e0d8] shadow-2xl max-h-[90vh] overflow-y-auto">
          <div class="flex items-center justify-between border-b border-[#f5f2ed] pb-3">
            <h3 class="font-bold text-base text-[#2c1810] flex items-center gap-2">
              <i data-lucide="plus-circle" class="w-5 h-5 text-[#15803d]"></i>
              <span>Catat Panen Ceri & Cetak Barcode</span>
            </h3>
            <button id="btn-close-harvest-modal" class="text-[#78716c] hover:text-[#2c1810] font-bold text-xl">&times;</button>
          </div>

          <form id="form-create-harvest" class="space-y-4 text-xs">
            <div>
              <label class="block font-bold text-[#2c1810] mb-1">Pilih Kebun Sumber:</label>
              <select id="harvest-farm-id" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#15803d] outline-none">
                ${myFarms.map(f => `
                  <option value="${f.id}">${f.name} (${f.altitudeMasl} mdpl) - ${f.coffeeVariety}</option>
                `).join('')}
              </select>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block font-bold text-[#2c1810] mb-1">Berat Panen (kg Ceri):</label>
                <input type="number" id="harvest-weight" placeholder="misal: 500" value="500" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#15803d] outline-none" required>
              </div>

              <div>
                <label class="block font-bold text-[#2c1810] mb-1">Kadar Gula Alami (Brix °Bx):</label>
                <input type="number" step="0.1" id="harvest-brix" placeholder="misal: 21.5" value="21.5" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#15803d] outline-none" required>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block font-bold text-[#2c1810] mb-1">Kematangan Ceri (%):</label>
                <input type="number" id="harvest-ripeness" placeholder="95" value="95" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#15803d] outline-none">
              </div>

              <div>
                <label class="block font-bold text-[#2c1810] mb-1">Harga Jual per kg (Rp):</label>
                <input type="number" id="harvest-price" placeholder="15000" value="15000" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#15803d] outline-none">
              </div>
            </div>

            <div>
              <label class="block font-bold text-[#2c1810] mb-1">Metode Petik:</label>
              <select id="harvest-method" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#15803d] outline-none">
                <option value="Petik Merah Selektif 100%">Petik Merah Selektif 100%</option>
                <option value="Petik Selektif 90% (Campur Sedikit)">Petik Selektif 90%</option>
                <option value="Petik Rata">Petik Rata (Stripping)</option>
              </select>
            </div>

            <div>
              <label class="block font-bold text-[#2c1810] mb-1">Catatan Tambahan:</label>
              <textarea id="harvest-notes" rows="2" placeholder="Catatan kondisi panen" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#15803d] outline-none">Petik merah serempak puncak musim, ceri segar dan padat.</textarea>
            </div>

            <div class="p-3 bg-[#f0fdf4] border border-[#bbf7d0] rounded-xl text-xs text-[#15803d] flex items-center gap-2">
              <i data-lucide="check-circle-2" class="w-4 h-4 flex-shrink-0"></i>
              <span>Otomatis diterbitkan ke Cherry Marketplace untuk dapat dibeli oleh Pengolah Kopi.</span>
            </div>

            <button type="submit" class="w-full py-3 bg-[#15803d] hover:bg-[#166534] text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow">
              <i data-lucide="check-circle" class="w-4 h-4"></i>
              <span>Simpan & Hasilkan Barcode Karung</span>
            </button>
          </form>
        </div>
      </div>

      <!-- MODAL DAFTARKAN KEBUN BARU -->
      <div id="modal-farm" class="fixed inset-0 bg-black/60 z-50 hidden flex items-center justify-center p-4">
        <div class="bg-white rounded-3xl max-w-lg w-full p-6 space-y-5 border border-[#e5e0d8] shadow-2xl max-h-[90vh] overflow-y-auto">
          <div class="flex items-center justify-between border-b border-[#f5f2ed] pb-3">
            <h3 class="font-bold text-base text-[#2c1810] flex items-center gap-2">
              <i data-lucide="map-pin" class="w-5 h-5 text-[#15803d]"></i>
              <span>Registrasi Lokasi Kebun & Spesifikasi Pohon</span>
            </h3>
            <button id="btn-close-farm-modal" class="text-[#78716c] hover:text-[#2c1810] font-bold text-xl">&times;</button>
          </div>

          <form id="form-create-farm" class="space-y-4 text-xs">
            <div>
              <label class="block font-bold text-[#2c1810] mb-1">Nama Kebun:</label>
              <input type="text" id="farm-name" placeholder="misal: Kebun Lereng Bukit Mandiri" value="Kebun Lereng Bukit Mandiri" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#15803d] outline-none" required>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block font-bold text-[#2c1810] mb-1">Desa / Nagari:</label>
                <input type="text" id="farm-village" placeholder="Aie Dingin" value="Aie Dingin" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#15803d] outline-none" required>
              </div>
              <div>
                <label class="block font-bold text-[#2c1810] mb-1">Kabupaten / Daerah:</label>
                <input type="text" id="farm-district" placeholder="Solok" value="Solok" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#15803d] outline-none" required>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block font-bold text-[#2c1810] mb-1">Varietas Kopi:</label>
                <input type="text" id="farm-variety" placeholder="Arabika Sigarar Utang / Typica" value="Arabika Sigarar Utang" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#15803d] outline-none" required>
              </div>
              <div>
                <label class="block font-bold text-[#2c1810] mb-1">Ketinggian Lahan (mdpl):</label>
                <input type="number" id="farm-altitude" placeholder="1450" value="1450" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#15803d] outline-none" required>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block font-bold text-[#2c1810] mb-1">Luas Kebun (Hektar):</label>
                <input type="number" step="0.1" id="farm-area" placeholder="2.5" value="2.5" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#15803d] outline-none" required>
              </div>
              <div>
                <label class="block font-bold text-[#2c1810] mb-1">Sistem Naungan:</label>
                <input type="text" id="farm-shade" placeholder="Agroforestri Surian & Kayu Manis" value="Agroforestri Surian & Alpukat" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#15803d] outline-none">
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block font-bold text-[#2c1810] mb-1">Latitude GPS:</label>
                <input type="number" step="0.00001" id="farm-lat" value="-0.98234" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#15803d] outline-none">
              </div>
              <div>
                <label class="block font-bold text-[#2c1810] mb-1">Longitude GPS:</label>
                <input type="number" step="0.00001" id="farm-lng" value="100.72314" class="w-full p-2.5 rounded-xl border border-[#d6cebf] font-medium text-xs focus:ring-2 focus:ring-[#15803d] outline-none">
              </div>
            </div>

            <button type="submit" class="w-full py-3 bg-[#15803d] hover:bg-[#166534] text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow">
              <i data-lucide="check" class="w-4 h-4"></i>
              <span>Simpan Data Kebun & Aktifkan EUDR</span>
            </button>
          </form>
        </div>
      </div>
    `;

    this.bindEvents(container, activeFarm);
    if (window.lucide) window.lucide.createIcons();
  },

  bindEvents(container, activeFarm) {
    // Render OpenStreetMap with Leaflet
    setTimeout(() => {
      const mapEl = document.getElementById('farmer-map-container');
      if (mapEl && window.L && !mapEl._leaflet_id) {
        const lat = activeFarm.latitude || -0.98234;
        const lng = activeFarm.longitude || 100.72314;
        const map = window.L.map('farmer-map-container').setView([lat, lng], 15);
        window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap'
        }).addTo(map);

        if (activeFarm.polygon) {
          window.L.polygon(activeFarm.polygon, {
            color: '#15803d',
            fillColor: '#22c55e',
            fillOpacity: 0.35,
            weight: 2
          }).addTo(map).bindPopup(`<b>${activeFarm.name}</b><br/>EUDR Polygon Verified`);
        } else {
          window.L.marker([lat, lng]).addTo(map).bindPopup(`<b>${activeFarm.name}</b>`);
        }
      }
    }, 150);

    // Modal Handlers
    const harvestModal = container.querySelector('#modal-harvest');
    const farmModal = container.querySelector('#modal-farm');

    container.querySelector('#btn-open-harvest-modal')?.addEventListener('click', () => {
      harvestModal?.classList.remove('hidden');
    });
    container.querySelector('#btn-close-harvest-modal')?.addEventListener('click', () => {
      harvestModal?.classList.add('hidden');
    });

    container.querySelector('#btn-open-farm-modal')?.addEventListener('click', () => {
      farmModal?.classList.remove('hidden');
    });
    container.querySelector('#btn-close-farm-modal')?.addEventListener('click', () => {
      farmModal?.classList.add('hidden');
    });

    // Form Panen Submit
    const harvestForm = container.querySelector('#form-create-harvest');
    if (harvestForm) {
      harvestForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const db = window.CircularTraceDB;
        const lot = db.createCherryHarvestAndList({
          farmId: container.querySelector('#harvest-farm-id').value,
          cherryWeight: container.querySelector('#harvest-weight').value,
          brixValue: container.querySelector('#harvest-brix').value,
          ripenessPct: container.querySelector('#harvest-ripeness').value,
          harvestMethod: container.querySelector('#harvest-method').value,
          notes: container.querySelector('#harvest-notes').value,
          pricePerKg: container.querySelector('#harvest-price').value
        });

        alert(`Panen ${lot.weightKg} kg berhasil dicatat dengan Barcode: ${lot.lotNumber}! Ceri otomatis terdaftar di Marketplace Pengolah.`);
        harvestModal?.classList.add('hidden');
        this.render(container);
      });
    }

    // Form Kebun Submit
    const farmForm = container.querySelector('#form-create-farm');
    if (farmForm) {
      farmForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const db = window.CircularTraceDB;
        const farm = db.createFarm({
          name: container.querySelector('#farm-name').value,
          village: container.querySelector('#farm-village').value,
          district: container.querySelector('#farm-district').value,
          coffeeVariety: container.querySelector('#farm-variety').value,
          altitudeMasl: container.querySelector('#farm-altitude').value,
          farmAreaHa: container.querySelector('#farm-area').value,
          shadeSystem: container.querySelector('#farm-shade').value,
          latitude: container.querySelector('#farm-lat').value,
          longitude: container.querySelector('#farm-lng').value
        });

        alert(`Kebun baru "${farm.name}" berhasil didaftarkan dengan sertifikasi EUDR!`);
        farmModal?.classList.add('hidden');
        this.render(container);
      });
    }

    // QR Barcode button on lots
    container.querySelectorAll('[data-lot-qr]').forEach(btn => {
      btn.addEventListener('click', () => {
        const lotNumber = btn.getAttribute('data-lot-qr');
        if (window.QrModal) {
          window.QrModal.open(lotNumber);
        } else {
          alert(`Barcode Lot Ceri: ${lotNumber}`);
        }
      });
    });
  }
};
