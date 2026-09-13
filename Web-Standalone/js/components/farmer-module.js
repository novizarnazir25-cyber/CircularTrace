/**
 * CIRCULARTRACE - Stakeholder 1: Petani (Farmer Module)
 */

window.FarmerModule = {
  render(container) {
    const db = window.CircularTraceDB;
    const user = db.getCurrentUser();
    const farm = db.data.farms[0]; // Solok Harapan Farm
    const lots = db.data.lots.filter(l => l.lotType === 'CHERRY');

    container.innerHTML = `
      <div class="space-y-8">
        <!-- HEADER & STAKEHOLDER PROFILE -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-[#f0fdf4] text-[#15803d] flex items-center justify-center font-bold text-2xl border border-[#bbf7d0]">
              👨‍🌾
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h2 class="text-xl font-bold text-[#2c1810]">${user ? user.fullName : 'Petani Kopi Harapan'}</h2>
                <span class="badge-status badge-verified">AKUN AKTIF TERVERIFIKASI</span>
              </div>
              <p class="text-xs text-[#78716c] mt-0.5">
                Kelompok Tani: <strong>${farm.name}</strong> &bull; Lokasi: ${farm.village}, ${farm.district}, ${farm.province}
              </p>
            </div>
          </div>
          <button id="btn-open-harvest-modal" class="px-5 py-2.5 bg-[#15803d] hover:bg-[#166534] text-white font-semibold text-sm rounded-xl transition flex items-center gap-2 shadow">
            <i data-lucide="plus-circle" class="w-4 h-4"></i>
            <span>Catat Panen Ceri Baru</span>
          </button>
        </div>

        <!-- KPI SUMMARY CARDS -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Luas Lahan Kebun</span>
            <div class="text-2xl font-black text-[#2c1810] mt-1">${farm.farmAreaHa} <span class="text-sm font-normal text-[#78716c]">Hektar</span></div>
            <span class="text-xs text-[#15803d] font-semibold mt-1 block">GPS Polygon Aktif</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Ketinggian (Altitude)</span>
            <div class="text-2xl font-black text-[#2c1810] mt-1">${farm.altitudeMasl} <span class="text-sm font-normal text-[#78716c]">mdpl</span></div>
            <span class="text-xs text-[#d97706] font-semibold mt-1 block">Highland Arabica</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Total Ceri Tercatat</span>
            <div class="text-2xl font-black text-[#2c1810] mt-1">
              ${lots.reduce((acc, l) => acc + (l.weightKg || 0), 0).toLocaleString()} <span class="text-sm font-normal text-[#78716c]">kg</span>
            </div>
            <span class="text-xs text-[#15803d] font-semibold mt-1 block">${lots.length} Lot Terdaftar</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Sistem Naungan</span>
            <div class="text-sm font-bold text-[#2c1810] mt-2 truncate">Agroforestri Multi-strata</div>
            <span class="text-xs text-[#15803d] font-semibold mt-1 block">Surian, Kayu Manis & Alpukat</span>
          </div>
        </div>

        <!-- FARM DETAILS & GPS MAP SECTION -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] space-y-4">
            <h3 class="font-bold text-base text-[#2c1810] flex items-center gap-2">
              <i data-lucide="map-pin" class="w-4 h-4 text-[#15803d]"></i>
              <span>Profil Kebun & EUDR Compliance</span>
            </h3>

            <div class="space-y-3 text-xs">
              <div class="flex justify-between py-2 border-b border-[#f5f2ed]">
                <span class="text-[#78716c]">Kode Kebun</span>
                <span class="font-mono font-bold text-[#2c1810]">${farm.farmCode}</span>
              </div>
              <div class="flex justify-between py-2 border-b border-[#f5f2ed]">
                <span class="text-[#78716c]">Varietas Kopi</span>
                <span class="font-bold text-[#2c1810]">${farm.coffeeVariety}</span>
              </div>
              <div class="flex justify-between py-2 border-b border-[#f5f2ed]">
                <span class="text-[#78716c]">Tahun Tanam</span>
                <span class="font-bold text-[#2c1810]">${farm.plantingYear}</span>
              </div>
              <div class="flex justify-between py-2 border-b border-[#f5f2ed]">
                <span class="text-[#78716c]">Koordinat Centroid</span>
                <span class="font-mono font-bold text-[#15803d]">${farm.latitude}, ${farm.longitude}</span>
              </div>
              <div class="flex justify-between py-2 border-b border-[#f5f2ed]">
                <span class="text-[#78716c]">Sertifikasi</span>
                <span class="font-medium text-[#2c1810]">${farm.certifications.join(', ')}</span>
              </div>
            </div>

            <div class="p-3 bg-[#f0fdf4] border border-[#bbf7d0] rounded-xl text-xs text-[#15803d] flex items-start gap-2">
              <i data-lucide="check-circle-2" class="w-4 h-4 flex-shrink-0 mt-0.5"></i>
              <span>Data polygon geo-referensi sesuai persyaratan regulasi deforestasi <strong>EUDR</strong>.</span>
            </div>
          </div>

          <!-- INTERACTIVE MAP CONTAINER -->
          <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] lg:col-span-2 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-3">
                <h3 class="font-bold text-base text-[#2c1810] flex items-center gap-2">
                  <i data-lucide="map" class="w-4 h-4 text-[#15803d]"></i>
                  <span>Pemetaan Polygon Lahan Kebun (Leaflet / OpenStreetMap)</span>
                </h3>
                <span class="text-xs font-mono bg-[#f7f1ec] px-2.5 py-1 rounded-md text-[#5c3822]">Area: 2.80 Ha</span>
              </div>
              <div id="farm-map" class="w-full h-64 rounded-2xl overflow-hidden border border-[#e5e0d8] relative z-0">
                <!-- Leaflet renders here -->
              </div>
            </div>
            <div class="mt-3 flex items-center justify-between text-xs text-[#78716c]">
              <span>Poligon batas lahan: 5 titik simpul terverifikasi.</span>
              <button onclick="window.FarmerModule.refreshMap()" class="text-[#15803d] hover:underline font-medium">Pusatkan Peta</button>
            </div>
          </div>
        </div>

        <!-- HARVEST LOTS TABLE -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8]">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h3 class="font-bold text-base text-[#2c1810]">Daftar Lot Panen Ceri Kopi (Cherry Lots)</h3>
              <p class="text-xs text-[#78716c]">Lot ini akan diperiksa oleh Verifikator Petani sebelum diserahkan ke fasilitas pengolah.</p>
            </div>
            <span class="text-xs bg-[#fcfaf8] border border-[#ece7e1] px-3 py-1.5 rounded-lg text-[#5c3822] font-semibold">
              Total: ${lots.length} Lot
            </span>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-[#fcfaf8] text-[#78716c] uppercase text-[10px] font-bold border-y border-[#ece7e1]">
                <tr>
                  <th class="py-3 px-4">Lot ID</th>
                  <th class="py-3 px-4">Tanggal Panen</th>
                  <th class="py-3 px-4">Varietas</th>
                  <th class="py-3 px-4">Berat Ceri</th>
                  <th class="py-3 px-4">Kematangan</th>
                  <th class="py-3 px-4">Status Verifikasi</th>
                  <th class="py-3 px-4">Uji Brix / BAST</th>
                  <th class="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#ece7e1]">
                ${lots.map(lot => {
                  let badgeClass = 'badge-recorded';
                  let badgeText = '🟠 RECORDED';
                  if (lot.status === 'VERIFIED') {
                    badgeClass = 'badge-verified';
                    badgeText = '🟢 VERIFIED';
                  } else if (lot.status === 'PUBLISHED') {
                    badgeClass = 'badge-published';
                    badgeText = '🔵 PUBLISHED';
                  } else if (lot.status === 'REVISION') {
                    badgeClass = 'badge-revision';
                    badgeText = '🔴 REVISI';
                  }

                  return `
                    <tr class="hover:bg-[#fcfaf8] transition">
                      <td class="py-3 px-4 font-mono font-bold text-[#2c1810]">${lot.lotNumber}</td>
                      <td class="py-3 px-4 text-[#5c3822]">${lot.harvestData?.harvestDate || '2026-08-01'}</td>
                      <td class="py-3 px-4 font-medium text-[#2c1810]">${lot.harvestData?.variety || 'Arabika'}</td>
                      <td class="py-3 px-4 font-bold text-[#2c1810]">${lot.weightKg?.toLocaleString()} kg</td>
                      <td class="py-3 px-4 text-[#15803d] font-bold">${lot.harvestData?.ripenessPct || 95}% Merah</td>
                      <td class="py-3 px-4">
                        <span class="badge-status ${badgeClass}">${badgeText}</span>
                      </td>
                      <td class="py-3 px-4">
                        ${lot.verification?.brixValue 
                          ? `<span class="font-bold text-[#d97706]">${lot.verification.brixValue} °Bx</span> &bull; <span class="text-[10px] text-[#78716c] font-mono">${lot.verification.bastNumber || 'BAST'}</span>`
                          : `<span class="text-[#a89f91] italic">Menunggu audit</span>`}
                      </td>
                      <td class="py-3 px-4 text-right">
                        <button class="btn-inspect-lot px-2.5 py-1 bg-white hover:bg-[#f7f1ec] border border-[#e5e0d8] rounded-md font-semibold text-[#2c1810] transition" data-id="${lot.id}">
                          Detail Silsilah
                        </button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- MODAL INPUT HARVEST -->
      <div id="modal-harvest" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-overlay hidden">
        <div class="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 border border-[#e5e0d8] modal-card space-y-4">
          <div class="flex items-center justify-between border-b border-[#ece7e1] pb-3">
            <h3 class="font-bold text-lg text-[#2c1810] flex items-center gap-2">
              <i data-lucide="sprout" class="w-5 h-5 text-[#15803d]"></i>
              <span>Pencatatan Panen Ceri Kopi</span>
            </h3>
            <button id="btn-close-harvest-modal" class="text-[#78716c] hover:text-[#2c1810]">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form id="form-harvest" class="space-y-3 text-xs">
            <div>
              <label class="block font-bold text-[#5c3822] mb-1">Pilih Lahan Kebun</label>
              <input type="text" readonly class="w-full px-3 py-2 rounded-xl bg-[#f7f1ec] border border-[#d6cebf] font-medium text-[#2c1810]" value="${farm.name} (${farm.farmCode})" />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block font-bold text-[#5c3822] mb-1">Varietas Kopi</label>
                <select id="harvest-variety" class="w-full px-3 py-2 rounded-xl border border-[#d6cebf] bg-[#fcfaf8]">
                  <option value="Arabika Sigarar Utang">Arabika Sigarar Utang</option>
                  <option value="Arabika Kartika">Arabika Kartika</option>
                  <option value="Arabika Andungsari">Arabika Andungsari</option>
                  <option value="Arabika Gayo 1">Arabika Gayo 1</option>
                </select>
              </div>
              <div>
                <label class="block font-bold text-[#5c3822] mb-1">Berat Ceri (kg)</label>
                <input id="harvest-weight" type="number" required min="1" step="0.5" class="w-full px-3 py-2 rounded-xl border border-[#d6cebf] bg-[#fcfaf8]" placeholder="contoh: 1000" value="1000" />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block font-bold text-[#5c3822] mb-1">Persentase Ceri Merah (%)</label>
                <input id="harvest-ripeness" type="number" required min="50" max="100" class="w-full px-3 py-2 rounded-xl border border-[#d6cebf] bg-[#fcfaf8]" placeholder="95" value="95" />
              </div>
              <div>
                <label class="block font-bold text-[#5c3822] mb-1">Metode Petik</label>
                <select id="harvest-method" class="w-full px-3 py-2 rounded-xl border border-[#d6cebf] bg-[#fcfaf8]">
                  <option value="Petik Merah Selektif">Petik Merah Selektif (Handpicked)</option>
                  <option value="Petik Strip Rampung">Petik Campur (Strip)</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block font-bold text-[#5c3822] mb-1">Catatan Tambahan & Kondisi Cuaca</label>
              <textarea id="harvest-notes" rows="2" class="w-full px-3 py-2 rounded-xl border border-[#d6cebf] bg-[#fcfaf8]" placeholder="Kondisi panen ceri cerah berawan, kadar air optimum...">Panen ceri segar petik merah kebun Solok Danau Kembar</textarea>
            </div>

            <div class="p-3 bg-[#f0fdf4] rounded-xl border border-[#bbf7d0] text-xs text-[#15803d]">
              Setelah disimpan, lot akan otomatis mendapatkan Unique Lot ID dan siap diverifikasi oleh <strong>Verifikator Petani</strong>.
            </div>

            <div class="pt-2 flex justify-end gap-2">
              <button type="button" id="btn-cancel-harvest" class="px-4 py-2 bg-white border border-[#d6cebf] rounded-xl font-semibold text-[#5c3822]">Batal</button>
              <button type="submit" class="px-5 py-2 bg-[#15803d] hover:bg-[#166534] text-white rounded-xl font-bold shadow">Simpan & Daftarkan Lot</button>
            </div>
          </form>
        </div>
      </div>
    `;

    // Initialize Map
    this.initMap(farm);

    // Event Listeners
    const modal = document.getElementById('modal-harvest');
    document.getElementById('btn-open-harvest-modal')?.addEventListener('click', () => {
      modal.classList.remove('hidden');
    });
    document.getElementById('btn-close-harvest-modal')?.addEventListener('click', () => {
      modal.classList.add('hidden');
    });
    document.getElementById('btn-cancel-harvest')?.addEventListener('click', () => {
      modal.classList.add('hidden');
    });

    document.getElementById('form-harvest')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const variety = document.getElementById('harvest-variety').value;
      const weight = document.getElementById('harvest-weight').value;
      const ripeness = document.getElementById('harvest-ripeness').value;
      const method = document.getElementById('harvest-method').value;
      const notes = document.getElementById('harvest-notes').value;

      const newLot = db.createHarvestLot({
        farmId: farm.id,
        variety,
        cherryWeight: weight,
        ripenessPct: ripeness,
        harvestMethod: method,
        notes
      });

      alert(`Sukses!\nLot panen ceri berhasil didaftarkan dengan ID:\n${newLot.lotNumber}\nStatus: 🟠 RECORDED\n\nMenunggu audit dari Verifikator Petani.`);
      modal.classList.add('hidden');
      this.render(container);
    });

    // Inspect buttons
    container.querySelectorAll('.btn-inspect-lot').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        window.AppRouter.navigate('consumer-dpp', { lotId: id });
      });
    });

    if (window.lucide) window.lucide.createIcons();
  },

  initMap(farm) {
    setTimeout(() => {
      const mapContainer = document.getElementById('farm-map');
      if (!mapContainer || !window.L) return;

      try {
        if (this.leafletMap) {
          this.leafletMap.remove();
        }
        this.leafletMap = L.map('farm-map').setView([farm.latitude, farm.longitude], 15);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap'
        }).addTo(this.leafletMap);

        // Marker for Centroid
        L.marker([farm.latitude, farm.longitude])
          .addTo(this.leafletMap)
          .bindPopup(`<b>${farm.name}</b><br/>Varietas: ${farm.coffeeVariety}<br/>Ketinggian: ${farm.altitudeMasl} mdpl`)
          .openPopup();

        // Polygon boundary
        if (farm.polygon && farm.polygon.length > 0) {
          const polygon = L.polygon(farm.polygon, {
            color: '#15803d',
            fillColor: '#16a34a',
            fillOpacity: 0.35,
            weight: 2
          }).addTo(this.leafletMap);
          this.leafletMap.fitBounds(polygon.getBounds());
        }
      } catch (err) {
        console.warn('Leaflet map initialization warning', err);
      }
    }, 200);
  },

  refreshMap() {
    const db = window.CircularTraceDB;
    const farm = db.data.farms[0];
    if (this.leafletMap && farm) {
      this.leafletMap.setView([farm.latitude, farm.longitude], 15);
    }
  }
};
