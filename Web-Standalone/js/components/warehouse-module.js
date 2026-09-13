/**
 * CIRCULARTRACE - Stakeholder 5: Gudang / Eksportir (Warehouse & Export Module)
 * Quality Grading Allocation (Specialty, Low Grade, Reject) & Export Document Management
 */

window.WarehouseModule = {
  render(container) {
    const db = window.CircularTraceDB;
    const user = db.getCurrentUser();
    const verifiedGreenBeans = db.data.lots.filter(l => l.lotType === 'GREEN_BEAN' && l.status === 'VERIFIED');
    const specialtyLots = db.data.lots.filter(l => l.lotType === 'SPECIALTY_GREEN_BEAN');

    // Totals
    let totalSpecialtyKg = 0;
    let totalLowGradeKg = 0;
    let totalRejectKg = 0;

    specialtyLots.forEach(sp => {
      const a = sp.allocationData || {};
      totalSpecialtyKg += (a.specialtyWeightKg || sp.weightKg || 0);
      totalLowGradeKg += (a.lowGradeWeightKg || 0);
      totalRejectKg += (a.rejectWeightKg || 0);
    });

    container.innerHTML = `
      <div class="space-y-8">
        <!-- HEADER & STAKEHOLDER PROFILE -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-[#fef2f2] text-[#dc2626] flex items-center justify-center font-bold text-2xl border border-[#fecaca]">
              🏢
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h2 class="text-xl font-bold text-[#2c1810]">${user ? user.fullName : 'Andalas Specialty Green Bean Hub'}</h2>
                <span class="badge-status badge-verified">AKREDITASI EKSPOR PELABUHAN</span>
              </div>
              <p class="text-xs text-[#78716c] mt-0.5">
                Fasilitas: <strong>Gudang Teluk Bayur Padang</strong> &bull; Kontrol Suhu: 20-22°C &bull; RH: 55-60%
              </p>
            </div>
          </div>
          <button id="btn-open-alloc-modal" class="px-5 py-2.5 bg-[#dc2626] hover:bg-[#b91c1c] text-white font-semibold text-sm rounded-xl transition flex items-center gap-2 shadow ${verifiedGreenBeans.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}">
            <i data-lucide="split" class="w-4 h-4"></i>
            <span>Alokasikan Grade Green Bean Baru</span>
          </button>
        </div>

        <!-- KPI SUMMARY CARDS -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Specialty Grade 1</span>
            <div class="text-2xl font-black text-[#15803d] mt-1">${totalSpecialtyKg.toLocaleString()} <span class="text-sm font-normal text-[#78716c]">kg</span></div>
            <span class="text-xs text-[#15803d] font-semibold mt-1 block">Rasio 81.1% (High Yield)</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Commercial / Low Grade</span>
            <div class="text-2xl font-black text-[#d97706] mt-1">${totalLowGradeKg.toLocaleString()} <span class="text-sm font-normal text-[#78716c]">kg</span></div>
            <span class="text-xs text-[#78716c] mt-1 block">Untuk pasar lokal / RTD</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Reject / Biji Cacat</span>
            <div class="text-2xl font-black text-[#dc2626] mt-1">${totalRejectKg.toLocaleString()} <span class="text-sm font-normal text-[#78716c]">kg</span></div>
            <span class="text-xs text-[#78716c] mt-1 block">Pakan / Briket Karbon</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Export Traceability QR</span>
            <div class="text-2xl font-black text-[#2563eb] mt-1">
              ${specialtyLots.filter(s => s.status === 'PUBLISHED').length} <span class="text-sm font-normal text-[#78716c]">Rilis</span>
            </div>
            <span class="text-xs text-[#2563eb] font-semibold mt-1 block">Verified for Export</span>
          </div>
        </div>

        <!-- SPECIALTY GREEN BEAN LOTS TABLE -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8]">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h3 class="font-bold text-base text-[#2c1810]">Alokasi Mutu & Dokumen Ekspor Green Bean</h3>
              <p class="text-xs text-[#78716c]">Alokasi harus memenuhi kaidah massa: Specialty + Low Grade + Reject = Input Green Bean.</p>
            </div>
            <span class="text-xs bg-[#fcfaf8] border border-[#ece7e1] px-3 py-1.5 rounded-lg text-[#5c3822] font-semibold">
              Total: ${specialtyLots.length} Alokasi
            </span>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-[#fcfaf8] text-[#78716c] uppercase text-[10px] font-bold border-y border-[#ece7e1]">
                <tr>
                  <th class="py-3 px-4">Specialty Lot ID</th>
                  <th class="py-3 px-4">Parent Lot</th>
                  <th class="py-3 px-4">Specialty</th>
                  <th class="py-3 px-4">Low Grade</th>
                  <th class="py-3 px-4">Reject</th>
                  <th class="py-3 px-4">Kadar Air & Cacat</th>
                  <th class="py-3 px-4">Dokumen Ekspor</th>
                  <th class="py-3 px-4">Status QR Ekspor</th>
                  <th class="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#ece7e1]">
                ${specialtyLots.map(lot => {
                  const a = lot.allocationData || {};
                  let badgeClass = 'badge-recorded';
                  let badgeText = '🟠 RECORDED';
                  if (lot.status === 'PUBLISHED') {
                    badgeClass = 'badge-published';
                    badgeText = '🔵 PUBLISHED (QR AKTIF)';
                  } else if (lot.status === 'VERIFIED') {
                    badgeClass = 'badge-verified';
                    badgeText = '🟢 QA VERIFIED';
                  }

                  const docsCount = lot.exportDocuments ? lot.exportDocuments.length : 0;

                  return `
                    <tr class="hover:bg-[#fcfaf8] transition">
                      <td class="py-3 px-4 font-mono font-bold text-[#2c1810]">${lot.lotNumber}</td>
                      <td class="py-3 px-4 font-mono text-xs text-[#78716c]">${lot.parentLotId || '-'}</td>
                      <td class="py-3 px-4 font-bold text-[#15803d]">${a.specialtyWeightKg || lot.weightKg} kg</td>
                      <td class="py-3 px-4 text-[#d97706] font-medium">${a.lowGradeWeightKg || 0} kg</td>
                      <td class="py-3 px-4 text-[#dc2626] font-medium">${a.rejectWeightKg || 0} kg</td>
                      <td class="py-3 px-4 text-[#2c1810]">
                        <span class="font-bold">${a.moisturePct || 11.2}%</span> &bull; <span>${a.defectCount || 3} defect</span>
                      </td>
                      <td class="py-3 px-4">
                        <span class="px-2 py-0.5 rounded bg-[#eff6ff] text-[#2563eb] font-semibold text-[11px] border border-[#bfdbfe]">
                          ${docsCount} Dokumen (COO, Phyto)
                        </span>
                      </td>
                      <td class="py-3 px-4">
                        <span class="badge-status ${badgeClass}">${badgeText}</span>
                      </td>
                      <td class="py-3 px-4 text-right space-x-1">
                        ${lot.exportQr ? `
                          <button class="btn-show-qr px-2.5 py-1 bg-[#15803d] hover:bg-[#166534] text-white rounded-md font-semibold text-[11px] transition inline-flex items-center gap-1 shadow" data-lot="${lot.lotNumber}" data-type="EXPORT">
                            <i data-lucide="qr-code" class="w-3 h-3"></i>
                            <span>Lihat QR</span>
                          </button>
                        ` : ''}
                        <button class="btn-inspect-lot px-2.5 py-1 bg-white hover:bg-[#f7f1ec] border border-[#e5e0d8] rounded-md font-semibold text-[#2c1810] transition text-[11px]" data-id="${lot.id}">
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

        <!-- EXPORT DOCUMENTS VAULT SECTION -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] space-y-4">
          <div class="flex items-center justify-between border-b border-[#ece7e1] pb-3">
            <div>
              <h3 class="font-bold text-base text-[#2c1810] flex items-center gap-2">
                <i data-lucide="file-text" class="w-4 h-4 text-[#2563eb]"></i>
                <span>Document Vault Ekspor & Hash Kriptografi</span>
              </h3>
              <p class="text-xs text-[#78716c]">Dokumen resmi internasional yang diikat dengan SHA-256 hash ke blockchain.</p>
            </div>
            <button onclick="alert('Form upload dokumen ekspor tambahan')" class="px-3 py-1.5 bg-[#f7f1ec] hover:bg-[#e5e0d8] text-[#2c1810] rounded-xl text-xs font-semibold transition flex items-center gap-1.5">
              <i data-lucide="upload" class="w-3.5 h-3.5"></i>
              <span>Upload Dokumen Baru</span>
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div class="p-4 rounded-2xl bg-[#fcfaf8] border border-[#e5e0d8] space-y-2">
              <div class="flex items-center justify-between">
                <span class="font-bold text-[#2c1810]">Certificate of Origin (ICO Form)</span>
                <span class="text-[10px] bg-[#f0fdf4] text-[#15803d] px-2 py-0.5 rounded font-bold border border-[#bbf7d0]">VERIFIED</span>
              </div>
              <div class="text-[#78716c]">No: ICO-ID-2026-08892 &bull; Issuer: Disperindag Sumbar</div>
              <div class="pt-1 text-[10px] font-mono text-[#5c3822] truncate">Hash: 0x289f81a7d65b4c3e8091e6b3491f0a25...</div>
            </div>

            <div class="p-4 rounded-2xl bg-[#fcfaf8] border border-[#e5e0d8] space-y-2">
              <div class="flex items-center justify-between">
                <span class="font-bold text-[#2c1810]">Phytosanitary Certificate</span>
                <span class="text-[10px] bg-[#f0fdf4] text-[#15803d] px-2 py-0.5 rounded font-bold border border-[#bbf7d0]">VERIFIED</span>
              </div>
              <div class="text-[#78716c]">No: PHYTO-PDG-2026-04192 &bull; Karantina Pertanian</div>
              <div class="pt-1 text-[10px] font-mono text-[#5c3822] truncate">Hash: 0x8192039abec19046c827389104b28394...</div>
            </div>

            <div class="p-4 rounded-2xl bg-[#fcfaf8] border border-[#e5e0d8] space-y-2">
              <div class="flex items-center justify-between">
                <span class="font-bold text-[#2c1810]">SCA Green Bean Grading Certificate</span>
                <span class="text-[10px] bg-[#f0fdf4] text-[#15803d] px-2 py-0.5 rounded font-bold border border-[#bbf7d0]">VERIFIED</span>
              </div>
              <div class="text-[#78716c]">No: SCA-QG-2026-8812 &bull; Andalas Lab Q-Grader</div>
              <div class="pt-1 text-[10px] font-mono text-[#5c3822] truncate">Hash: 0x77192a0149fbc9238410294819385901...</div>
            </div>
          </div>
        </div>
      </div>

      <!-- MODAL ALOKASI GREEN BEAN -->
      <div id="modal-allocation" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-overlay hidden">
        <div class="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 border border-[#e5e0d8] modal-card space-y-4">
          <div class="flex items-center justify-between border-b border-[#ece7e1] pb-3">
            <h3 class="font-bold text-lg text-[#2c1810] flex items-center gap-2">
              <i data-lucide="split" class="w-5 h-5 text-[#dc2626]"></i>
              <span>Alokasi Mutu Green Bean (3-Way Split)</span>
            </h3>
            <button id="btn-close-alloc-modal" class="text-[#78716c] hover:text-[#2c1810]">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form id="form-allocation" class="space-y-3 text-xs">
            <div>
              <label class="block font-bold text-[#5c3822] mb-1">Pilih Input Green Bean Lot (Harus Status 🟢 VERIFIED)</label>
              <select id="alloc-input-lot" class="w-full px-3 py-2 rounded-xl border border-[#d6cebf] bg-[#fcfaf8] font-mono">
                ${verifiedGreenBeans.map(g => `
                  <option value="${g.id}" data-weight="${g.weightKg}">
                    ${g.lotNumber} - ${g.productName} (${g.weightKg} kg)
                  </option>
                `).join('')}
              </select>
            </div>

            <div class="p-3 bg-[#fef2f2] rounded-2xl border border-[#fecaca] space-y-2.5">
              <div class="text-xs font-bold text-[#991b1b] flex items-center justify-between">
                <span>Distribusi Mutu Fisik:</span>
                <span id="alloc-sum-badge" class="font-mono text-[11px] text-[#2c1810]">Total: 185 / 185 kg</span>
              </div>

              <div class="grid grid-cols-3 gap-2">
                <div>
                  <label class="block font-semibold text-[#15803d] mb-0.5">Specialty (kg)</label>
                  <input id="alloc-sp-weight" type="number" step="0.5" required class="w-full px-2.5 py-1.5 rounded-lg border border-[#bbf7d0] bg-white font-bold text-[#15803d]" value="150" />
                </div>
                <div>
                  <label class="block font-semibold text-[#d97706] mb-0.5">Low Grade (kg)</label>
                  <input id="alloc-lg-weight" type="number" step="0.5" required class="w-full px-2.5 py-1.5 rounded-lg border border-[#fde68a] bg-white font-bold text-[#d97706]" value="25" />
                </div>
                <div>
                  <label class="block font-semibold text-[#dc2626] mb-0.5">Reject (kg)</label>
                  <input id="alloc-rj-weight" type="number" step="0.5" required class="w-full px-2.5 py-1.5 rounded-lg border border-[#fecaca] bg-white font-bold text-[#dc2626]" value="10" />
                </div>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block font-bold text-[#5c3822] mb-1">Kadar Air (% Moisture)</label>
                <input id="alloc-moisture" type="number" step="0.1" class="w-full px-3 py-2 rounded-xl border border-[#d6cebf] bg-[#fcfaf8]" value="11.2" />
              </div>
              <div>
                <label class="block font-bold text-[#5c3822] mb-1">Jumlah Defect (SCA)</label>
                <input id="alloc-defects" type="number" class="w-full px-3 py-2 rounded-xl border border-[#d6cebf] bg-[#fcfaf8]" value="3" />
              </div>
            </div>

            <div id="alloc-validation-msg" class="p-2.5 bg-[#f0fdf4] rounded-xl border border-[#bbf7d0] text-xs text-[#15803d] font-medium">
              &check; Neraca alokasi pas seimbang dengan lot asal.
            </div>

            <div class="pt-2 flex justify-end gap-2">
              <button type="button" id="btn-cancel-alloc" class="px-4 py-2 bg-white border border-[#d6cebf] rounded-xl font-semibold text-[#5c3822]">Batal</button>
              <button type="submit" id="btn-submit-alloc" class="px-5 py-2 bg-[#dc2626] hover:bg-[#b91c1c] text-white rounded-xl font-bold shadow">
                Simpan Alokasi & Buat Child Lot
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    // Listeners
    const modal = document.getElementById('modal-allocation');
    document.getElementById('btn-open-alloc-modal')?.addEventListener('click', () => {
      if (verifiedGreenBeans.length === 0) {
        alert('Belum ada Green Bean Lot yang berstatus VERIFIED oleh Verifikator Pengolah!');
        return;
      }
      modal.classList.remove('hidden');
    });
    document.getElementById('btn-close-alloc-modal')?.addEventListener('click', () => modal.classList.add('hidden'));
    document.getElementById('btn-cancel-alloc')?.addEventListener('click', () => modal.classList.add('hidden'));

    // Dynamic validation
    const spIn = document.getElementById('alloc-sp-weight');
    const lgIn = document.getElementById('alloc-lg-weight');
    const rjIn = document.getElementById('alloc-rj-weight');
    const sel = document.getElementById('alloc-input-lot');

    const validateAlloc = () => {
      const selected = sel.options[sel.selectedIndex];
      const maxWeight = parseFloat(selected?.getAttribute('data-weight') || 185);
      const sp = parseFloat(spIn?.value || 0);
      const lg = parseFloat(lgIn?.value || 0);
      const rj = parseFloat(rjIn?.value || 0);
      const total = sp + lg + rj;

      const badge = document.getElementById('alloc-sum-badge');
      const msg = document.getElementById('alloc-validation-msg');
      const submitBtn = document.getElementById('btn-submit-alloc');

      if (badge) badge.innerText = `Total: ${total} / ${maxWeight} kg`;

      if (Math.abs(total - maxWeight) < 0.1) {
        if (msg) {
          msg.className = 'p-2.5 bg-[#f0fdf4] rounded-xl border border-[#bbf7d0] text-xs text-[#15803d] font-medium';
          msg.innerHTML = '&check; Neraca alokasi pas seimbang dengan green bean input.';
        }
        if (submitBtn) submitBtn.removeAttribute('disabled');
      } else {
        if (msg) {
          msg.className = 'p-2.5 bg-[#fef2f2] rounded-xl border border-[#fecaca] text-xs text-[#dc2626] font-medium';
          msg.innerHTML = `&times; Peringatan Neraca Massa: Alokasi (${total} kg) tidak sama dengan input (${maxWeight} kg).`;
        }
        if (submitBtn) submitBtn.setAttribute('disabled', 'true');
      }
    };

    spIn?.addEventListener('input', validateAlloc);
    lgIn?.addEventListener('input', validateAlloc);
    rjIn?.addEventListener('input', validateAlloc);

    document.getElementById('form-allocation')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inputLotId = document.getElementById('alloc-input-lot').value;
      const sp = document.getElementById('alloc-sp-weight').value;
      const lg = document.getElementById('alloc-lg-weight').value;
      const rj = document.getElementById('alloc-rj-weight').value;
      const moisture = document.getElementById('alloc-moisture').value;
      const defects = document.getElementById('alloc-defects').value;

      const res = db.createWarehouseAllocation({
        inputLotId,
        specialtyWeight: sp,
        lowGradeWeight: lg,
        rejectWeight: rj,
        moisturePct: moisture,
        defectCount: defects
      });

      if (res.success) {
        alert(`Sukses!\nChild Lot Specialty berhasil dibuat:\nID: ${res.lot.lotNumber}\nStatus: 🟠 RECORDED\n\nMenunggu audit QA Gudang sebelum Export QR diterbitkan.`);
        modal.classList.add('hidden');
        this.render(container);
      } else {
        alert(res.message);
      }
    });

    // QR & Inspect listeners
    container.querySelectorAll('.btn-show-qr').forEach(btn => {
      btn.addEventListener('click', () => {
        const lotNum = btn.getAttribute('data-lot');
        window.QrModal.open(lotNum, 'EXPORT');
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
