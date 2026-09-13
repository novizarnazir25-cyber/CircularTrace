/**
 * CIRCULARTRACE - Stakeholder 7: Roastery (Roasting, Sensory & Packaging Module)
 */

window.RoasteryModule = {
  render(container) {
    const db = window.CircularTraceDB;
    const user = db.getCurrentUser();
    const verifiedSpecialtyLots = db.data.lots.filter(l => l.lotType === 'SPECIALTY_GREEN_BEAN');
    const packLots = db.data.lots.filter(l => l.lotType === 'PACKAGED_PRODUCT');

    let totalRoastedKg = 0;
    let totalPacksCount = 0;

    packLots.forEach(p => {
      totalRoastedKg += (p.weightKg || 0);
      totalPacksCount += (p.packagingData?.numberOfPacks || 0);
    });

    container.innerHTML = `
      <div class="space-y-8">
        <!-- HEADER & STAKEHOLDER PROFILE -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-[#fdf2f8] text-[#db2777] flex items-center justify-center font-bold text-2xl border border-[#fbcfe8]">
              ☕
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h2 class="text-xl font-bold text-[#2c1810]">${user ? user.fullName : 'Artisan Nusantara Micro-Roastery'}</h2>
                <span class="badge-status badge-verified">SPECIALTY ROAST LAB</span>
              </div>
              <p class="text-xs text-[#78716c] mt-0.5">
                Fasilitas Sangrai: <strong>Giesen W6A Lab Jakarta</strong> &bull; Profil Sangrai: Precision Specialty
              </p>
            </div>
          </div>
          <button id="btn-open-roast-modal" class="px-5 py-2.5 bg-[#db2777] hover:bg-[#be185d] text-white font-semibold text-sm rounded-xl transition flex items-center gap-2 shadow ${verifiedSpecialtyLots.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}">
            <i data-lucide="flame" class="w-4 h-4"></i>
            <span>Mulai Batch Sangrai & Kemasan</span>
          </button>
        </div>

        <!-- KPI SUMMARY CARDS -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Total Kopi Sangrai</span>
            <div class="text-2xl font-black text-[#2c1810] mt-1">${totalRoastedKg.toLocaleString()} <span class="text-sm font-normal text-[#78716c]">kg</span></div>
            <span class="text-xs text-[#15803d] font-semibold mt-1 block">Rendemen Sangrai 84.0%</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Total Kemasan Retail</span>
            <div class="text-2xl font-black text-[#2c1810] mt-1">${totalPacksCount.toLocaleString()} <span class="text-sm font-normal text-[#78716c]">Pouch</span></div>
            <span class="text-xs text-[#78716c] mt-1 block">Ukuran Standar 250 gram</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Skor Cupping Sensori (SCA)</span>
            <div class="text-2xl font-black text-[#15803d] mt-1">86.50 <span class="text-sm font-normal text-[#78716c]">/ 100</span></div>
            <span class="text-xs text-[#15803d] font-semibold mt-1 block">Specialty Grade Tier 1</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Consumer Passport QR</span>
            <div class="text-2xl font-black text-[#2563eb] mt-1">
              ${packLots.filter(p => p.status === 'PUBLISHED').length} <span class="text-sm font-normal text-[#78716c]">Published</span>
            </div>
            <span class="text-xs text-[#2563eb] font-semibold mt-1 block">Siap Scan di Kemasan</span>
          </div>
        </div>

        <!-- PACKAGED COFFEE TABLE -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8]">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h3 class="font-bold text-base text-[#2c1810]">Daftar Batch Kemasan & Consumer Passport (Packaged Coffee Lots)</h3>
              <p class="text-xs text-[#78716c]">Lot kemasan ini memuat QR Code yang dicetak langsung pada stiker kemasan konsumen.</p>
            </div>
            <span class="text-xs bg-[#fcfaf8] border border-[#ece7e1] px-3 py-1.5 rounded-lg text-[#5c3822] font-semibold">
              Total: ${packLots.length} Batch
            </span>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-[#fcfaf8] text-[#78716c] uppercase text-[10px] font-bold border-y border-[#ece7e1]">
                <tr>
                  <th class="py-3 px-4">Consumer Lot ID</th>
                  <th class="py-3 px-4">Nama Produk</th>
                  <th class="py-3 px-4">Profil Sangrai</th>
                  <th class="py-3 px-4">Roasted Weight</th>
                  <th class="py-3 px-4">Jumlah Pouch</th>
                  <th class="py-3 px-4">Cupping SCA</th>
                  <th class="py-3 px-4">Status Verifikasi</th>
                  <th class="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#ece7e1]">
                ${packLots.map(lot => {
                  const r = lot.roastData || {};
                  const pk = lot.packagingData || {};
                  const s = lot.sensoryProfile || {};

                  let badgeClass = 'badge-recorded';
                  let badgeText = '🟠 RECORDED';
                  if (lot.status === 'PUBLISHED') {
                    badgeClass = 'badge-published';
                    badgeText = '🔵 PUBLISHED (QR AKTIF)';
                  } else if (lot.status === 'VERIFIED') {
                    badgeClass = 'badge-verified';
                    badgeText = '🟢 VERIFIED';
                  }

                  return `
                    <tr class="hover:bg-[#fcfaf8] transition">
                      <td class="py-3 px-4 font-mono font-bold text-[#2c1810]">${lot.lotNumber}</td>
                      <td class="py-3 px-4 font-semibold text-[#2c1810]">${lot.productName}</td>
                      <td class="py-3 px-4 text-[#5c3822]">
                        <span class="font-bold text-[#db2777]">${r.roastLevel || 'Medium Light'}</span> (${r.roastDurationMin || 11.8}m)
                      </td>
                      <td class="py-3 px-4 font-bold text-[#2c1810]">${lot.weightKg} kg</td>
                      <td class="py-3 px-4 font-bold text-[#15803d]">
                        ${pk.numberOfPacks || 504} packs @ ${pk.packSizeGrams || 250}g
                      </td>
                      <td class="py-3 px-4">
                        <span class="px-2 py-0.5 rounded bg-[#f0fdf4] text-[#15803d] font-bold text-[11px] border border-[#bbf7d0]">
                          ${s.cuppingScoreTotal || 86.5} SCA
                        </span>
                      </td>
                      <td class="py-3 px-4">
                        <span class="badge-status ${badgeClass}">${badgeText}</span>
                      </td>
                      <td class="py-3 px-4 text-right space-x-1">
                        ${lot.consumerQr ? `
                          <button class="btn-show-cns-qr px-2.5 py-1 bg-[#15803d] hover:bg-[#166534] text-white rounded-md font-semibold text-[11px] transition inline-flex items-center gap-1 shadow" data-lot="${lot.lotNumber}" data-type="CONSUMER">
                            <i data-lucide="qr-code" class="w-3 h-3"></i>
                            <span>Consumer QR</span>
                          </button>
                        ` : ''}
                        <button class="btn-inspect-lot px-2.5 py-1 bg-white hover:bg-[#f7f1ec] border border-[#e5e0d8] rounded-md font-semibold text-[#2c1810] transition text-[11px]" data-id="${lot.id}">
                          Trace Passport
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

      <!-- MODAL ROAST & PACK -->
      <div id="modal-roast" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-overlay hidden">
        <div class="bg-white rounded-3xl shadow-2xl max-w-xl w-full p-6 border border-[#e5e0d8] modal-card space-y-4 max-h-[90vh] overflow-y-auto">
          <div class="flex items-center justify-between border-b border-[#ece7e1] pb-3">
            <h3 class="font-bold text-lg text-[#2c1810] flex items-center gap-2">
              <i data-lucide="flame" class="w-5 h-5 text-[#db2777]"></i>
              <span>Pencatatan Profil Sangrai, Kemasan & Cupping</span>
            </h3>
            <button id="btn-close-roast-modal" class="text-[#78716c] hover:text-[#2c1810]">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form id="form-roast" class="space-y-3 text-xs">
            <div>
              <label class="block font-bold text-[#5c3822] mb-1">Pilih Input Specialty Green Bean Lot</label>
              <select id="roast-input-lot" class="w-full px-3 py-2 rounded-xl border border-[#d6cebf] bg-[#fcfaf8] font-mono">
                ${verifiedSpecialtyLots.map(s => `
                  <option value="${s.id}" data-weight="${s.weightKg}">
                    ${s.lotNumber} - ${s.productName} (${s.weightKg} kg)
                  </option>
                `).join('')}
              </select>
            </div>

            <!-- ROAST PROFILE PARAMETERS -->
            <div class="p-3.5 bg-[#fdf2f8] rounded-2xl border border-[#fbcfe8] space-y-2.5">
              <span class="font-bold text-[#db2777] flex items-center gap-1.5 text-xs">
                <i data-lucide="sliders" class="w-4 h-4"></i>
                <span>Parameter Mesin Sangrai (Giesen W6A)</span>
              </span>

              <div class="grid grid-cols-3 gap-2">
                <div>
                  <label class="block font-semibold text-[#831843] mb-0.5">Green Bean In (kg)</label>
                  <input id="roast-charge-weight" type="number" step="0.5" required class="w-full px-2.5 py-1.5 rounded-lg border border-[#fbcfe8] bg-white text-xs" value="150" />
                </div>
                <div>
                  <label class="block font-semibold text-[#831843] mb-0.5">Roasted Yield (kg)</label>
                  <input id="roast-final-weight" type="number" step="0.5" required class="w-full px-2.5 py-1.5 rounded-lg border border-[#fbcfe8] bg-white text-xs font-bold text-[#db2777]" value="126" />
                </div>
                <div>
                  <label class="block font-semibold text-[#831843] mb-0.5">Roast Level</label>
                  <select id="roast-level" class="w-full px-2 py-1.5 rounded-lg border border-[#fbcfe8] bg-white text-xs">
                    <option value="Light">Light</option>
                    <option value="Medium Light" selected>Medium Light</option>
                    <option value="Medium">Medium</option>
                    <option value="Medium Dark">Medium Dark</option>
                    <option value="Dark">Dark</option>
                  </select>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-2">
                <div>
                  <label class="block font-semibold text-[#831843] mb-0.5">Charge Temp (°C)</label>
                  <input id="roast-charge-temp" type="number" class="w-full px-2.5 py-1.5 rounded-lg border border-[#fbcfe8] bg-white text-xs" value="200" />
                </div>
                <div>
                  <label class="block font-semibold text-[#831843] mb-0.5">Total Durasi (Menit)</label>
                  <input id="roast-duration" type="number" step="0.1" class="w-full px-2.5 py-1.5 rounded-lg border border-[#fbcfe8] bg-white text-xs" value="11.8" />
                </div>
              </div>
            </div>

            <!-- PACKAGING PARAMETERS -->
            <div class="p-3.5 bg-[#fcfaf8] rounded-2xl border border-[#ece7e1] space-y-2.5">
              <span class="font-bold text-[#5c3822] flex items-center gap-1.5 text-xs">
                <i data-lucide="package" class="w-4 h-4"></i>
                <span>Neraca Kemasan Retail (Mass Balance Bagging)</span>
              </span>

              <div class="grid grid-cols-3 gap-2">
                <div>
                  <label class="block font-semibold text-[#5c3822] mb-0.5">Ukuran Pack (gram)</label>
                  <select id="pack-size" class="w-full px-2.5 py-1.5 rounded-lg border border-[#d6cebf] bg-white text-xs">
                    <option value="250" selected>250 gram</option>
                    <option value="200">200 gram</option>
                    <option value="500">500 gram</option>
                    <option value="1000">1.000 gram</option>
                  </select>
                </div>
                <div>
                  <label class="block font-semibold text-[#5c3822] mb-0.5">Jumlah Pouch</label>
                  <input id="pack-count" type="number" required class="w-full px-2.5 py-1.5 rounded-lg border border-[#d6cebf] bg-white text-xs font-bold text-[#15803d]" value="504" />
                </div>
                <div>
                  <label class="block font-semibold text-[#5c3822] mb-0.5">Tipe Kemasan</label>
                  <input type="text" readonly class="w-full px-2 py-1.5 rounded-lg border border-[#d6cebf] bg-[#f7f1ec] text-[11px]" value="Eco Valve Pouch" />
                </div>
              </div>
            </div>

            <!-- SENSORY CUPPING -->
            <div class="p-3.5 bg-[#f0fdf4] rounded-2xl border border-[#bbf7d0] space-y-2">
              <span class="font-bold text-[#15803d] flex items-center gap-1.5 text-xs">
                <i data-lucide="award" class="w-4 h-4"></i>
                <span>Sensory Cupping Profile (SCA Standard)</span>
              </span>

              <div class="grid grid-cols-2 gap-2">
                <div>
                  <label class="block font-semibold text-[#166534] mb-0.5">Cupping Score (0-100)</label>
                  <input id="roast-cupping-score" type="number" step="0.25" class="w-full px-2.5 py-1.5 rounded-lg border border-[#bbf7d0] bg-white text-xs font-bold text-[#15803d]" value="86.5" />
                </div>
                <div>
                  <label class="block font-semibold text-[#166534] mb-0.5">Flavor Notes Utama</label>
                  <input id="roast-flavor-notes" type="text" class="w-full px-2.5 py-1.5 rounded-lg border border-[#bbf7d0] bg-white text-xs" value="Honey, Citrus, Chocolate, Caramel" />
                </div>
              </div>
            </div>

            <div class="pt-2 flex justify-end gap-2">
              <button type="button" id="btn-cancel-roast" class="px-4 py-2 bg-white border border-[#d6cebf] rounded-xl font-semibold text-[#5c3822]">Batal</button>
              <button type="submit" class="px-5 py-2 bg-[#db2777] hover:bg-[#be185d] text-white rounded-xl font-bold shadow">
                Simpan Batch Sangrai & Kemasan
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    // Modal listeners
    const modal = document.getElementById('modal-roast');
    document.getElementById('btn-open-roast-modal')?.addEventListener('click', () => {
      if (verifiedSpecialtyLots.length === 0) {
        alert('Belum ada Specialty Green Bean yang siap sangrai!');
        return;
      }
      modal.classList.remove('hidden');
    });
    document.getElementById('btn-close-roast-modal')?.addEventListener('click', () => modal.classList.add('hidden'));
    document.getElementById('btn-cancel-roast')?.addEventListener('click', () => modal.classList.add('hidden'));

    document.getElementById('form-roast')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inputLotId = document.getElementById('roast-input-lot').value;
      const chargeWeight = document.getElementById('roast-charge-weight').value;
      const finalWeight = document.getElementById('roast-final-weight').value;
      const level = document.getElementById('roast-level').value;
      const chargeTemp = document.getElementById('roast-charge-temp').value;
      const duration = document.getElementById('roast-duration').value;
      const packSize = document.getElementById('pack-size').value;
      const packCount = document.getElementById('pack-count').value;
      const cuppingScore = document.getElementById('roast-cupping-score').value;
      const notesRaw = document.getElementById('roast-flavor-notes').value;
      const notes = notesRaw.split(',').map(n => n.trim());

      const res = db.createRoastBatch({
        inputLotId,
        machine: "Giesen W6A",
        chargeWeightKg: chargeWeight,
        chargeTempC: chargeTemp,
        roastDurationMin: duration,
        roastLevel: level,
        finalRoastedWeightKg: finalWeight,
        packSizeGrams: packSize,
        numberOfPacks: packCount,
        cuppingScore: cuppingScore,
        flavorNotes: notes
      });

      if (res.success) {
        alert(`Sukses!\nBatch Kemasan Retail berhasil dibuat:\nID: ${res.lot.lotNumber}\nStatus: 🟠 RECORDED\n\nMenunggu audit sensory cupping & validasi Roastery Verifier.`);
        modal.classList.add('hidden');
        this.render(container);
      } else {
        alert(res.message);
      }
    });

    // QR & Inspect listeners
    container.querySelectorAll('.btn-show-cns-qr').forEach(btn => {
      btn.addEventListener('click', () => {
        const lotNum = btn.getAttribute('data-lot');
        window.QrModal.open(lotNum, 'CONSUMER');
      });
    });

    container.querySelectorAll('.btn-inspect-lot').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        window.AppRouter.navigate('consumer-dpp', { lotId: id });
      });
    });

    if (window.lucide) window.lucide.createIcons();
  }
};
