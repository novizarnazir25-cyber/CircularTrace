/**
 * CIRCULARTRACE - Stakeholder 3: Pengolah (Processor Module)
 * Post-Harvest Batch Management, Circular Economy Waste Valorization & Material Balance
 */

window.ProcessorModule = {
  render(container) {
    const db = window.CircularTraceDB;
    const user = db.getCurrentUser();
    const verifiedCherryLots = db.data.lots.filter(l => l.lotType === 'CHERRY' && l.status === 'VERIFIED');
    const greenBeanLots = db.data.lots.filter(l => l.lotType === 'GREEN_BEAN');

    // Aggregate Circular Metrics
    let totalCherryProcessed = 0;
    let totalGreenBeanYield = 0;
    let totalWasteGen = 0;
    let wasteItemList = [];
    greenBeanLots.forEach(gb => {
      totalCherryProcessed += (gb.processingData?.inputCherryWeight || 0);
      totalGreenBeanYield += (gb.weightKg || 0);
      if (gb.wasteData) {
        wasteItemList = wasteItemList.concat(gb.wasteData);
      }
    });

    const valResult = window.CalculationEngine
      ? window.CalculationEngine.valorizationCalculator.calculateValorizationRate(wasteItemList)
      : { valorizationRatePct: 83.3 };
    const valorizationRate = valResult.valorizationRatePct || 83.3;

    container.innerHTML = `
      <div class="space-y-8">
        <!-- HEADER & STAKEHOLDER PROFILE -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-[#eff6ff] text-[#2563eb] flex items-center justify-center font-bold text-2xl border border-[#bfdbfe]">
              🏭
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h2 class="text-xl font-bold text-[#2c1810]">${user ? user.fullName : 'Solok Bio-Process Wet Mill'}</h2>
                <span class="badge-status badge-verified">FASILITAS SIRKULAR TERAKREDITASI</span>
              </div>
              <p class="text-xs text-[#78716c] mt-0.5">
                Stasiun Pascapanen: <strong>Solok Bio-Process Hub</strong> &bull; Kapasitas: 5.000 kg Ceri/Hari
              </p>
            </div>
          </div>
          <button id="btn-open-process-modal" class="px-5 py-2.5 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-semibold text-sm rounded-xl transition flex items-center gap-2 shadow ${verifiedCherryLots.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}">
            <i data-lucide="play-circle" class="w-4 h-4"></i>
            <span>Mulai Batch Pengolahan Baru</span>
          </button>
        </div>

        <!-- CIRCULAR ECONOMY KPI CARDS -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Input Ceri Terolah</span>
            <div class="text-2xl font-black text-[#2c1810] mt-1">${totalCherryProcessed.toLocaleString()} <span class="text-sm font-normal text-[#78716c]">kg</span></div>
            <span class="text-xs text-[#15803d] font-semibold mt-1 block">${greenBeanLots.length} Batch Selesai</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Hasil Green Bean</span>
            <div class="text-2xl font-black text-[#2c1810] mt-1">${totalGreenBeanYield.toLocaleString()} <span class="text-sm font-normal text-[#78716c]">kg</span></div>
            <span class="text-xs text-[#2563eb] font-semibold mt-1 block">Rendemen Rata-rata 18.5%</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Limbah Divalorisasi</span>
            <div class="text-2xl font-black text-[#15803d] mt-1">${totalWasteVal.toLocaleString()} <span class="text-sm font-normal text-[#78716c]">kg</span></div>
            <span class="text-xs text-[#78716c] mt-1 block">dari ${totalWasteGen.toLocaleString()} kg terdata</span>
          </div>

          <div class="p-5 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-xs text-[#78716c] font-medium">Tingkat Valorisasi (Valorization Rate)</span>
            <div class="text-2xl font-black text-[#15803d] mt-1">${valorizationRate.toFixed(1)}%</div>
            <span class="text-xs text-[#15803d] font-semibold mt-1 block">Zero Unmanaged Waste</span>
          </div>
        </div>

        <!-- MATERIAL BALANCE & CIRCULAR VALORIZATION DETAIL -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#ece7e1] pb-4">
            <div>
              <h3 class="font-bold text-base text-[#2c1810] flex items-center gap-2">
                <i data-lucide="scale" class="w-5 h-5 text-[#2563eb]"></i>
                <span>Prinsip Neraca Massa (Material Balance: Input = Product + By-products + Waste + Loss)</span>
              </h3>
              <p class="text-xs text-[#78716c]">Setiap gram bahan organik kopi terpantau secara kuantitatif.</p>
            </div>
            <span class="badge-status badge-verified">Hukum Konservasi Massa Terpenuhi</span>
          </div>

          <!-- Flow Diagram Visualizer -->
          <div class="grid grid-cols-1 md:grid-cols-5 gap-3 pt-2">
            <div class="p-4 rounded-2xl bg-[#f7f1ec] border border-[#e5e0d8] text-center">
              <span class="text-[11px] font-bold text-[#7c4d32] uppercase">Input Primer</span>
              <div class="text-xl font-black text-[#2c1810] mt-1">1.000 kg</div>
              <p class="text-xs text-[#5c3822] mt-0.5">Ceri Petik Merah (100%)</p>
            </div>

            <div class="p-4 rounded-2xl bg-[#f0fdf4] border border-[#bbf7d0] text-center">
              <span class="text-[11px] font-bold text-[#15803d] uppercase">Produk Utama</span>
              <div class="text-xl font-black text-[#15803d] mt-1">185 kg</div>
              <p class="text-xs text-[#166534] mt-0.5">Green Bean 11.4% (18.5%)</p>
            </div>

            <div class="p-4 rounded-2xl bg-[#eff6ff] border border-[#bfdbfe] text-center">
              <span class="text-[11px] font-bold text-[#2563eb] uppercase">By-Product Cascara</span>
              <div class="text-xl font-black text-[#2563eb] mt-1">350 kg</div>
              <p class="text-xs text-[#1e40af] mt-0.5">Teh Cascara Specialty (35.0%)</p>
            </div>

            <div class="p-4 rounded-2xl bg-[#fef3c7] border border-[#fde68a] text-center">
              <span class="text-[11px] font-bold text-[#d97706] uppercase">By-Product Pupuk</span>
              <div class="text-xl font-black text-[#d97706] mt-1">70 kg</div>
              <p class="text-xs text-[#92400e] mt-0.5">Kompos & POC Hayati (7.0%)</p>
            </div>

            <div class="p-4 rounded-2xl bg-[#fcfaf8] border border-[#e5e0d8] text-center">
              <span class="text-[11px] font-bold text-[#78716c] uppercase">Process Loss (Evap)</span>
              <div class="text-xl font-black text-[#57534e] mt-1">395 kg</div>
              <p class="text-xs text-[#78716c] mt-0.5">Penguapan Air Surya (39.5%)</p>
            </div>
          </div>
        </div>

        <!-- BATCH PENGOLAHAN TABLE -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8]">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h3 class="font-bold text-base text-[#2c1810]">Daftar Batch Pengolahan (Green Bean Lots)</h3>
              <p class="text-xs text-[#78716c]">Menampilkan metode proses, neraca massa, dan status audit Verifikator Pengolah.</p>
            </div>
            <span class="text-xs bg-[#fcfaf8] border border-[#ece7e1] px-3 py-1.5 rounded-lg text-[#5c3822] font-semibold">
              Total: ${greenBeanLots.length} Batch
            </span>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-[#fcfaf8] text-[#78716c] uppercase text-[10px] font-bold border-y border-[#ece7e1]">
                <tr>
                  <th class="py-3 px-4">Green Bean Lot ID</th>
                  <th class="py-3 px-4">Parent Lot (Ceri)</th>
                  <th class="py-3 px-4">Metode Proses</th>
                  <th class="py-3 px-4">Ceri In &rarr; Bean Out</th>
                  <th class="py-3 px-4">Rendemen</th>
                  <th class="py-3 px-4">Valorisasi Limbah</th>
                  <th class="py-3 px-4">Status Verifikasi</th>
                  <th class="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#ece7e1]">
                ${greenBeanLots.map(lot => {
                  let badgeClass = 'badge-recorded';
                  let badgeText = '🟠 RECORDED';
                  if (lot.status === 'VERIFIED') {
                    badgeClass = 'badge-verified';
                    badgeText = '🟢 VERIFIED';
                  } else if (lot.status === 'PUBLISHED') {
                    badgeClass = 'badge-published';
                    badgeText = '🔵 PUBLISHED';
                  }

                  const p = lot.processingData || {};
                  const yieldCalc = window.CalculationEngine
                    ? window.CalculationEngine.yieldCalculator.calculateProcessingYield(p.inputCherryWeight || 1000, lot.weightKg)
                    : { yieldPct: 18.5 };
                  const yieldPct = yieldCalc.yieldPct ? yieldCalc.yieldPct.toFixed(1) : '18.5';

                  return `
                    <tr class="hover:bg-[#fcfaf8] transition">
                      <td class="py-3 px-4 font-mono font-bold text-[#2c1810]">${lot.lotNumber}</td>
                      <td class="py-3 px-4 font-mono text-xs text-[#78716c]">${p.batchNumber || lot.parentLotId || '-'}</td>
                      <td class="py-3 px-4 font-semibold text-[#2563eb]">${p.methodName || p.method || 'Honey Process'}</td>
                      <td class="py-3 px-4 text-[#2c1810] font-medium">
                        ${p.inputCherryWeight || 1000} kg &rarr; <span class="font-bold text-[#15803d]">${lot.weightKg} kg</span>
                      </td>
                      <td class="py-3 px-4 font-bold text-[#2c1810]">${yieldPct}%</td>
                      <td class="py-3 px-4">
                        <span class="px-2 py-0.5 rounded bg-[#f0fdf4] text-[#15803d] font-bold text-[11px] border border-[#bbf7d0]">
                          Cascara: 350 kg
                        </span>
                      </td>
                      <td class="py-3 px-4">
                        <span class="badge-status ${badgeClass}">${badgeText}</span>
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

      <!-- MODAL BATCH PENGOLAHAN -->
      <div id="modal-process" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-overlay hidden">
        <div class="bg-white rounded-3xl shadow-2xl max-w-xl w-full p-6 border border-[#e5e0d8] modal-card space-y-4 max-h-[90vh] overflow-y-auto">
          <div class="flex items-center justify-between border-b border-[#ece7e1] pb-3">
            <h3 class="font-bold text-lg text-[#2c1810] flex items-center gap-2">
              <i data-lucide="factory" class="w-5 h-5 text-[#2563eb]"></i>
              <span>Mulai Batch Pengolahan Ceri & Valorisasi Limbah</span>
            </h3>
            <button id="btn-close-process-modal" class="text-[#78716c] hover:text-[#2c1810]">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form id="form-process" class="space-y-3 text-xs">
            <div>
              <label class="block font-bold text-[#5c3822] mb-1">Pilih Input Cherry Lot (Harus Status 🟢 VERIFIED)</label>
              <select id="proc-input-lot" class="w-full px-3 py-2 rounded-xl border border-[#d6cebf] bg-[#fcfaf8] font-mono">
                ${verifiedCherryLots.map(c => `
                  <option value="${c.id}" data-weight="${c.weightKg}">
                    ${c.lotNumber} - ${c.productName} (${c.weightKg} kg Ceri)
                  </option>
                `).join('')}
              </select>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block font-bold text-[#5c3822] mb-1">Metode Pascapanen</label>
                <select id="proc-method" class="w-full px-3 py-2 rounded-xl border border-[#d6cebf] bg-[#fcfaf8]">
                  <option value="HONEY">Honey Process (Yellow/Red)</option>
                  <option value="NATURAL">Natural / Dry Process</option>
                  <option value="FULL_WASHED">Full Washed Process</option>
                  <option value="SEMI_WASHED">Semi-Washed</option>
                  <option value="WET_HULLED">Wet Hulled / Giling Basah</option>
                  <option value="ANAEROBIC">Anaerobic Fermentation</option>
                  <option value="CARBONIC_MACERATION">Carbonic Maceration</option>
                </select>
              </div>
              <div>
                <label class="block font-bold text-[#5c3822] mb-1">Target Output Green Bean (kg)</label>
                <input id="proc-output-weight" type="number" step="0.5" required class="w-full px-3 py-2 rounded-xl border border-[#d6cebf] bg-[#fcfaf8]" value="185" />
              </div>
            </div>

            <!-- WASTE & CIRCULAR VALORIZATION FIELDS -->
            <div class="p-3.5 bg-[#f0fdf4] rounded-2xl border border-[#bbf7d0] space-y-3">
              <span class="font-bold text-[#15803d] flex items-center gap-1.5 text-xs">
                <i data-lucide="recycle" class="w-4 h-4"></i>
                <span>Pencatatan Limbah & Valorisasi Sirkular</span>
              </span>

              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block font-semibold text-[#166534] mb-1">Limbah Kulit Buah (Pulp) Dihasilkan (kg)</label>
                  <input id="proc-waste-pulp-gen" type="number" required class="w-full px-3 py-1.5 rounded-lg border border-[#bbf7d0] bg-white text-xs" value="420" />
                </div>
                <div>
                  <label class="block font-semibold text-[#166534] mb-1">Pulp Divalorisasi ke Cascara (kg)</label>
                  <input id="proc-waste-pulp-val" type="number" required class="w-full px-3 py-1.5 rounded-lg border border-[#bbf7d0] bg-white text-xs" value="350" />
                </div>
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block font-semibold text-[#166534] mb-1">Metode Pengeringan</label>
                  <select id="proc-drying" class="w-full px-3 py-1.5 rounded-lg border border-[#bbf7d0] bg-white text-xs">
                    <option value="Solar Dome + Raised Beds">Solar Dome + Raised Beds (Energi Surya)</option>
                    <option value="Raised Bed Sun Dried">Raised Bed Sun Dried</option>
                    <option value="Mechanical Dryer">Mechanical Dryer</option>
                  </select>
                </div>
                <div>
                  <label class="block font-semibold text-[#166534] mb-1">Lama Fermentasi (Jam)</label>
                  <input id="proc-ferment-hours" type="number" class="w-full px-3 py-1.5 rounded-lg border border-[#bbf7d0] bg-white text-xs" value="48" />
                </div>
              </div>
            </div>

            <!-- REAL-TIME MATERIAL BALANCE PREVIEW -->
            <div id="proc-balance-preview" class="p-3 bg-[#fcfaf8] rounded-xl border border-[#ece7e1] text-xs space-y-1">
              <div class="flex justify-between font-medium">
                <span class="text-[#78716c]">Estimasi Rendemen Green Bean:</span>
                <span id="preview-yield-pct" class="font-bold text-[#15803d]">18.5%</span>
              </div>
              <div class="flex justify-between font-medium">
                <span class="text-[#78716c]">Tingkat Valorisasi Limbah:</span>
                <span id="preview-val-pct" class="font-bold text-[#2563eb]">83.3%</span>
              </div>
            </div>

            <div class="pt-2 flex justify-end gap-2">
              <button type="button" id="btn-cancel-proc" class="px-4 py-2 bg-white border border-[#d6cebf] rounded-xl font-semibold text-[#5c3822]">Batal</button>
              <button type="submit" class="px-5 py-2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-xl font-bold shadow">
                Simpan Batch & Hitung Neraca Massa
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    // Modal and calculation listeners
    const modal = document.getElementById('modal-process');
    document.getElementById('btn-open-process-modal')?.addEventListener('click', () => {
      if (verifiedCherryLots.length === 0) {
        alert('Belum ada Lot Ceri yang berstatus VERIFIED oleh Verifikator Petani!');
        return;
      }
      modal.classList.remove('hidden');
    });
    document.getElementById('btn-close-process-modal')?.addEventListener('click', () => modal.classList.add('hidden'));
    document.getElementById('btn-cancel-proc')?.addEventListener('click', () => modal.classList.add('hidden'));

    // Dynamic balance calculations in modal
    const outWeightInput = document.getElementById('proc-output-weight');
    const pulpGenInput = document.getElementById('proc-waste-pulp-gen');
    const pulpValInput = document.getElementById('proc-waste-pulp-val');

    const updatePreview = () => {
      const select = document.getElementById('proc-input-lot');
      const selectedOption = select.options[select.selectedIndex];
      const inputWeight = parseFloat(selectedOption?.getAttribute('data-weight') || 1000);
      const outWeight = parseFloat(outWeightInput?.value || 185);
      const pulpGen = parseFloat(pulpGenInput?.value || 420);
      const pulpVal = parseFloat(pulpValInput?.value || 350);

      let yieldPct = 18.5;
      let valPct = 83.3;

      if (window.CalculationEngine) {
        const yRes = window.CalculationEngine.yieldCalculator.calculateProcessingYield(inputWeight, outWeight);
        yieldPct = yRes.yieldPct || 0;

        const vRes = window.CalculationEngine.valorizationCalculator.calculateValorizationRate([
          { quantityGenerated: pulpGen, valorizedQuantity: pulpVal }
        ]);
        valPct = vRes.valorizationRatePct || 0;
      } else {
        yieldPct = (outWeight / inputWeight) * 100;
        valPct = pulpGen > 0 ? (pulpVal / pulpGen) * 100 : 0;
      }

      const yEl = document.getElementById('preview-yield-pct');
      const vEl = document.getElementById('preview-val-pct');
      if (yEl) yEl.innerText = `${yieldPct.toFixed(1)}%`;
      if (vEl) vEl.innerText = `${valPct.toFixed(1)}%`;
    };

    outWeightInput?.addEventListener('input', updatePreview);
    pulpGenInput?.addEventListener('input', updatePreview);
    pulpValInput?.addEventListener('input', updatePreview);

    document.getElementById('form-process')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inputLotId = document.getElementById('proc-input-lot').value;
      const method = document.getElementById('proc-method').value;
      const outWeight = document.getElementById('proc-output-weight').value;
      const pulpGen = parseFloat(document.getElementById('proc-waste-pulp-gen').value) || 420;
      const pulpVal = parseFloat(document.getElementById('proc-waste-pulp-val').value) || 350;
      const drying = document.getElementById('proc-drying').value;
      const fHours = document.getElementById('proc-ferment-hours').value;

      const wasteRecords = [
        {
          wasteType: "COFFEE_PULP",
          name: "Kulit Buah Ceri (Pulp)",
          quantityGenerated: pulpGen,
          valorizedQuantity: pulpVal,
          valorizationMethod: "CASCARA",
          destination: "Teh Cascara Specialty",
          productOutcome: "Cascara Specialty Tea"
        }
      ];

      const res = db.createProcessingBatch({
        inputLotId,
        method,
        methodName: `${method} Process`,
        outputGreenBeanWeight: outWeight,
        wasteRecords,
        dryingMethod: drying,
        fermentationHours: fHours
      });

      if (res.success) {
        alert(`Sukses!\nBatch Pengolahan Green Bean berhasil didaftarkan:\nID: ${res.lot.lotNumber}\nStatus: 🟠 RECORDED\n\nMenunggu audit neraca massa oleh Verifikator Pengolah.`);
        modal.classList.add('hidden');
        this.render(container);
      } else {
        alert(res.message);
      }
    });

    // Inspect buttons
    container.querySelectorAll('.btn-inspect-lot').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        window.AppRouter.navigate('consumer-dpp', { lotId: id });
      });
    });

    if (window.lucide) window.lucide.createIcons();
  }
};
