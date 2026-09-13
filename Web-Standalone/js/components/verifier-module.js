/**
 * CIRCULARTRACE - Multi-Stakeholder Verification Hub
 * Gates:
 * 1. Farmer Gate (Brix test, BAST, harvest audit)
 * 2. Processor Gate (Material balance, waste valorization audit)
 * 3. Warehouse QA Gate (Specialty grading & Export QR publication)
 * 4. Roastery Gate (Cupping score & Consumer Passport QR publication)
 */

window.VerifierModule = {
  render(container) {
    const db = window.CircularTraceDB;
    const user = db.getCurrentUser();
    const role = user ? user.role : 'FARMER_VERIFIER';

    // Filter lots pending verification based on active role
    let targetStage = 'FARM';
    let gateTitle = 'Verifikasi Lapangan & Panen Petani (Gate 1)';
    let gateDesc = 'Periksa identitas kebun, pengujian refraktometer Brix, dan validasi dokumen serah terima BAST.';

    if (role === 'PROCESSOR_VERIFIER') {
      targetStage = 'PROCESSING';
      gateTitle = 'Audit Pengolahan & Valorisasi Limbah Sirkular (Gate 2)';
      gateDesc = 'Audit neraca massa (Material Balance), rasio pengeringan surya, dan bukti valorisasi limbah ceri ke cascara/kompos.';
    } else if (role === 'WAREHOUSE_QA_VERIFIER') {
      targetStage = 'WAREHOUSE';
      gateTitle = 'Audit Mutu Gudang & Penerbitan Export QR (Gate 3)';
      gateDesc = 'Audit grading SCA Specialty, kadar air, jumlah defect, dan verifikasi dokumen legal ekspor (COO, Fitosanitari).';
    } else if (role === 'ROASTERY_VERIFIER') {
      targetStage = 'PACKAGING';
      gateTitle = 'Audit Sangrai, Cupping Sensori & Consumer QR (Gate 4)';
      gateDesc = 'Verifikasi profil sangrai, hasil cupping sensori (SCA Score), neraca kemasan, dan rilis Digital Product Passport Konsumen.';
    } else if (role === 'PRINCIPAL_ADMIN') {
      targetStage = 'ALL';
      gateTitle = 'Master Verification Hub (Principal Admin View)';
      gateDesc = 'Monitoring dan pengesahan di semua gerbang verifikasi dari hulu ke hilir.';
    }

    const allLots = db.getAllLots();
    const pendingLots = allLots.filter(l => {
      if (targetStage === 'ALL') return l.status === 'RECORDED';
      return l.currentStage === targetStage && l.status === 'RECORDED';
    });

    const verifiedLots = allLots.filter(l => {
      if (targetStage === 'ALL') return l.status === 'VERIFIED' || l.status === 'PUBLISHED';
      return l.currentStage === targetStage && (l.status === 'VERIFIED' || l.status === 'PUBLISHED');
    });

    container.innerHTML = `
      <div class="space-y-8">
        <!-- HEADER & GATE INFO -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-[#fef3c7] text-[#d97706] flex items-center justify-center font-bold text-2xl border border-[#fde68a]">
              🔬
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h2 class="text-xl font-bold text-[#2c1810]">${gateTitle}</h2>
                <span class="badge-status badge-verified">${user ? user.fullName : 'Auditor'}</span>
              </div>
              <p class="text-xs text-[#78716c] mt-0.5">${gateDesc}</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span class="px-4 py-2 rounded-xl bg-[#fff7ed] border border-[#ffedd5] text-xs font-bold text-[#c2410c] flex items-center gap-1.5">
              <i data-lucide="clock" class="w-4 h-4"></i>
              <span>${pendingLots.length} Menunggu Audit</span>
            </span>
          </div>
        </div>

        <!-- PENDING VERIFICATION LIST -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] space-y-4">
          <div class="flex items-center justify-between border-b border-[#ece7e1] pb-3">
            <div>
              <h3 class="font-bold text-base text-[#2c1810]">Antrean Lot Memerlukan Tindakan (Pending Audit)</h3>
              <p class="text-xs text-[#78716c]">Data yang disetujui akan langsung diikat ke <em>Blockchain Trust Layer</em>.</p>
            </div>
            <span class="text-xs font-mono text-[#78716c]">Role: ${role}</span>
          </div>

          ${pendingLots.length === 0 ? `
            <div class="py-12 text-center text-xs text-[#78716c] bg-[#fcfaf8] rounded-2xl border border-dashed border-[#d6cebf]">
              <i data-lucide="check-circle" class="w-8 h-8 mx-auto text-[#15803d] mb-2"></i>
              <p class="font-bold text-sm text-[#2c1810]">Semua Lot Telah Terverifikasi!</p>
              <p class="mt-1">Tidak ada data yang menunggu persetujuan pada gerbang ini saat ini.</p>
            </div>
          ` : `
            <div class="space-y-4">
              ${pendingLots.map(lot => `
                <div class="p-5 rounded-2xl border border-[#d6cebf] bg-[#fcfaf8] hover:border-[#2c1810] transition flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div class="space-y-1 text-xs">
                    <div class="flex items-center gap-2">
                      <span class="font-mono font-bold text-sm text-[#2c1810]">${lot.lotNumber}</span>
                      <span class="badge-status badge-recorded">🟠 RECORDED</span>
                      <span class="text-[#78716c] font-medium">Stage: ${lot.currentStage}</span>
                    </div>
                    <div class="font-semibold text-[#2c1810] text-sm">${lot.productName}</div>
                    <div class="text-[#78716c]">
                      Berat: <strong>${lot.weightKg} kg</strong> &bull; Didaftarkan: ${new Date(lot.createdAt).toLocaleDateString('id-ID')}
                    </div>
                    ${lot.harvestData ? `
                      <div class="text-[#5c3822]">
                        Kebun: ${lot.harvestData.farmName || 'Solok'} &bull; Varietas: ${lot.harvestData.variety} &bull; Kematangan: ${lot.harvestData.ripenessPct}%
                      </div>
                    ` : ''}
                    ${lot.processingData ? `
                      <div class="text-[#5c3822]">
                        Metode: <strong>${lot.processingData.methodName}</strong> &bull; In: ${lot.processingData.inputCherryWeight}kg &rarr; Out: ${lot.weightKg}kg
                      </div>
                    ` : ''}
                    ${lot.allocationData ? `
                      <div class="text-[#5c3822]">
                        Specialty: ${lot.allocationData.specialtyWeightKg}kg &bull; Moisture: ${lot.allocationData.moisturePct}% &bull; Defect: ${lot.allocationData.defectCount}
                      </div>
                    ` : ''}
                    ${lot.roastData ? `
                      <div class="text-[#5c3822]">
                        Roast: ${lot.roastData.roastLevel} &bull; Pouch: ${lot.packagingData?.numberOfPacks} packs @ 250g &bull; Yield: ${lot.roastData.roastYieldPct}%
                      </div>
                    ` : ''}
                  </div>

                  <div class="flex items-center gap-2 flex-shrink-0">
                    <button class="btn-open-audit-modal px-4 py-2 bg-[#2c1810] hover:bg-[#3d2314] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow" data-lot="${lot.id}" data-type="${lot.currentStage}">
                      <i data-lucide="clipboard-check" class="w-4 h-4"></i>
                      <span>Periksa & Audit Lot</span>
                    </button>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>

        <!-- RECENTLY VERIFIED HISTORY -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8]">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h3 class="font-bold text-base text-[#2c1810]">Riwayat Verifikasi Terakhir (Audit History)</h3>
              <p class="text-xs text-[#78716c]">Menampilkan bukti transaksi yang telah di-anchor ke blockchain ledger.</p>
            </div>
            <span class="text-xs bg-[#f0fdf4] border border-[#bbf7d0] px-3 py-1.5 rounded-lg text-[#15803d] font-bold">
              ${verifiedLots.length} Lot Terverifikasi
            </span>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-[#fcfaf8] text-[#78716c] uppercase text-[10px] font-bold border-y border-[#ece7e1]">
                <tr>
                  <th class="py-3 px-4">Lot ID</th>
                  <th class="py-3 px-4">Stage</th>
                  <th class="py-3 px-4">Status</th>
                  <th class="py-3 px-4">Auditor Remarks</th>
                  <th class="py-3 px-4">Blockchain Tx Hash</th>
                  <th class="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#ece7e1]">
                ${verifiedLots.map(lot => {
                  const v = lot.verification || {};
                  const tx = v.txHash || '0x' + Math.random().toString(16).substring(2, 40);
                  const isPub = lot.status === 'PUBLISHED';

                  return `
                    <tr class="hover:bg-[#fcfaf8] transition">
                      <td class="py-3 px-4 font-mono font-bold text-[#2c1810]">${lot.lotNumber}</td>
                      <td class="py-3 px-4 text-[#78716c] font-medium">${lot.currentStage}</td>
                      <td class="py-3 px-4">
                        <span class="badge-status ${isPub ? 'badge-published' : 'badge-verified'}">
                          ${isPub ? '🔵 PUBLISHED' : '🟢 VERIFIED'}
                        </span>
                      </td>
                      <td class="py-3 px-4 text-[#5c3822] max-w-xs truncate">${v.remarks || 'Telah diaudit dan memenuhi standar.'}</td>
                      <td class="py-3 px-4 font-mono text-[11px] text-[#15803d]">
                        ${tx.substring(0, 16)}...
                      </td>
                      <td class="py-3 px-4 text-right">
                        <button class="btn-inspect-lot px-2.5 py-1 bg-white hover:bg-[#f7f1ec] border border-[#e5e0d8] rounded-md font-semibold text-[#2c1810] transition text-[11px]" data-id="${lot.id}">
                          Lihat Passport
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

      <!-- AUDIT DECISION MODAL -->
      <div id="modal-audit" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-overlay hidden">
        <div class="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 border border-[#e5e0d8] modal-card space-y-4">
          <div class="flex items-center justify-between border-b border-[#ece7e1] pb-3">
            <h3 class="font-bold text-lg text-[#2c1810] flex items-center gap-2">
              <i data-lucide="shield-check" class="w-5 h-5 text-[#15803d]"></i>
              <span id="audit-modal-title">Pemeriksaan & Validasi Lot</span>
            </h3>
            <button id="btn-close-audit-modal" class="text-[#78716c] hover:text-[#2c1810]">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form id="form-audit" class="space-y-3 text-xs">
            <input type="hidden" id="audit-lot-id" />
            <input type="hidden" id="audit-stage-type" />

            <div class="p-3.5 bg-[#fcfaf8] rounded-xl border border-[#ece7e1] space-y-1">
              <div class="flex justify-between">
                <span class="text-[#78716c]">Target Lot:</span>
                <span id="audit-target-lot-num" class="font-mono font-bold text-[#2c1810]">-</span>
              </div>
              <div class="flex justify-between">
                <span class="text-[#78716c]">Produk:</span>
                <span id="audit-target-product" class="font-medium text-[#2c1810]">-</span>
              </div>
            </div>

            <!-- DYNAMIC PARAMETER SECTION BASED ON STAGE -->
            <div id="audit-dynamic-fields" class="space-y-3">
              <!-- Rendered via JS -->
            </div>

            <div>
              <label class="block font-bold text-[#5c3822] mb-1">Catatan Auditor / Remarks</label>
              <textarea id="audit-remarks" rows="2" required class="w-full px-3 py-2 rounded-xl border border-[#d6cebf] bg-[#fcfaf8] text-xs">Seluruh parameter fisik, uji lab, dan dokumen telah diperiksa dan dinyatakan sah.</textarea>
            </div>

            <div class="p-3 bg-[#f0fdf4] rounded-xl border border-[#bbf7d0] text-xs text-[#15803d] flex items-start gap-2">
              <i data-lucide="blocks" class="w-4 h-4 flex-shrink-0 mt-0.5"></i>
              <span>Persetujuan ini akan otomatis menandatangani data dengan sertifikat digital Anda dan menyimpannya di <em>Blockchain Ledger</em>.</span>
            </div>

            <div class="pt-2 flex justify-end gap-2">
              <button type="button" id="btn-reject-audit" class="px-4 py-2 bg-[#fef2f2] border border-[#fecaca] text-[#dc2626] rounded-xl font-bold">Minta Revisi</button>
              <button type="submit" class="px-5 py-2 bg-[#15803d] hover:bg-[#166534] text-white rounded-xl font-bold shadow flex items-center gap-1.5">
                <i data-lucide="check" class="w-4 h-4"></i>
                <span>Setujui & Terbitkan (Verify Record)</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    // Modal listeners
    const modal = document.getElementById('modal-audit');
    document.getElementById('btn-close-audit-modal')?.addEventListener('click', () => modal.classList.add('hidden'));

    container.querySelectorAll('.btn-open-audit-modal').forEach(btn => {
      btn.addEventListener('click', () => {
        const lotId = btn.getAttribute('data-lot');
        const stage = btn.getAttribute('data-type');
        const lot = db.getLotById(lotId);
        if (!lot) return;

        document.getElementById('audit-lot-id').value = lot.id;
        document.getElementById('audit-stage-type').value = stage;
        document.getElementById('audit-target-lot-num').innerText = lot.lotNumber;
        document.getElementById('audit-target-product').innerText = `${lot.productName} (${lot.weightKg} kg)`;

        const dyn = document.getElementById('audit-dynamic-fields');
        if (stage === 'FARM') {
          dyn.innerHTML = `
            <div class="p-3 bg-[#fef3c7] rounded-xl border border-[#fde68a] space-y-2">
              <span class="font-bold text-[#92400e] block">Hasil Pengujian Refraktometer Brix (°Bx)</span>
              <div class="grid grid-cols-2 gap-2">
                <div>
                  <label class="block font-semibold text-[#92400e] mb-0.5">Nilai Brix (°Bx)</label>
                  <input id="audit-brix" type="number" step="0.1" required class="w-full px-2.5 py-1.5 rounded-lg border border-[#fde68a] bg-white font-bold text-[#b45309]" value="21.5" />
                </div>
                <div>
                  <label class="block font-semibold text-[#92400e] mb-0.5">Nomor BAST Penerimaan</label>
                  <input id="audit-bast" type="text" required class="w-full px-2.5 py-1.5 rounded-lg border border-[#fde68a] bg-white font-mono text-[11px]" value="BAST-FARM-SLK-2026/08/${Math.floor(100+Math.random()*900)}" />
                </div>
              </div>
            </div>
          `;
        } else if (stage === 'WAREHOUSE') {
          dyn.innerHTML = `
            <div class="p-3 bg-[#eff6ff] rounded-xl border border-[#bfdbfe] space-y-2">
              <span class="font-bold text-[#1e40af] block">Penerbitan Export Traceability QR (B2B)</span>
              <p class="text-xs text-[#1e40af]">Pengesahan ini akan mengaktifkan halaman trace publik untuk buyer dan otoritas pelabuhan.</p>
            </div>
          `;
        } else if (stage === 'PACKAGING') {
          dyn.innerHTML = `
            <div class="p-3 bg-[#fdf2f8] rounded-xl border border-[#fbcfe8] space-y-2">
              <span class="font-bold text-[#831843] block">Penerbitan Consumer QR (Digital Product Passport)</span>
              <div class="flex items-center justify-between">
                <span class="text-[#831843]">Skor Cupping SCA Terverifikasi:</span>
                <input id="audit-cupping-final" type="number" step="0.25" class="w-24 px-2 py-1 rounded-lg border border-[#fbcfe8] bg-white font-bold text-[#db2777]" value="86.50" />
              </div>
            </div>
          `;
        } else {
          dyn.innerHTML = `
            <div class="p-3 bg-[#f0fdf4] rounded-xl border border-[#bbf7d0] text-xs text-[#15803d]">
              Auditing Material Balance, efisiensi air proses, dan bukti valorisasi limbah ceri.
            </div>
          `;
        }

        modal.classList.remove('hidden');
      });
    });

    // Form submit
    document.getElementById('form-audit')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const lotId = document.getElementById('audit-lot-id').value;
      const stage = document.getElementById('audit-stage-type').value;
      const remarks = document.getElementById('audit-remarks').value;

      let result;
      if (stage === 'FARM') {
        const brix = document.getElementById('audit-brix')?.value || 21.5;
        const bast = document.getElementById('audit-bast')?.value;
        result = db.verifyFarmerLot(lotId, { brixValue: brix, bastNumber: bast, remarks, status: 'APPROVED' });
      } else if (stage === 'PROCESSING') {
        result = db.verifyProcessorBatch(lotId, { remarks, status: 'APPROVED' });
      } else if (stage === 'WAREHOUSE') {
        result = db.verifyWarehouseExport(lotId, { remarks, status: 'APPROVED' });
      } else if (stage === 'PACKAGING') {
        const cupping = document.getElementById('audit-cupping-final')?.value || 86.5;
        result = db.verifyRoasteryProduct(lotId, { cuppingScore: cupping, remarks, status: 'APPROVED' });
      }

      if (result && result.success) {
        alert(`Verifikasi Berhasil Disahkan!\nLot: ${result.lot.lotNumber}\nStatus Baru: ${result.lot.status}\nBlockchain Tx: ${result.lot.verification?.txHash?.substring(0, 24)}...`);
        modal.classList.add('hidden');
        this.render(container);
      } else {
        alert(result?.message || 'Gagal verifikasi');
      }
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
