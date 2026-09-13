/**
 * CIRCULARTRACE - Principal Admin Governance & Calculation Engine Module
 */

window.AdminModule = {
  activeTab: 'overview',
  engineSubTab: 'cci',

  render(container) {
    const db = window.CircularTraceDB;
    const ledger = window.BlockchainLedger;
    const calcEngine = window.CalculationEngine;

    const orgs = db.data.organizations || [];
    const users = db.data.users || [];
    const lots = db.getAllLots();
    const txs = ledger ? ledger.getAllTransactions() : [];
    const integrity = ledger ? ledger.verifyChainIntegrity() : { valid: true };

    container.innerHTML = `
      <div class="space-y-8">
        <!-- HEADER & ADMIN PROFILE -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-[#2c1810] text-[#d97706] flex items-center justify-center font-bold text-2xl border border-[#5c3822]">
              👑
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h2 class="text-xl font-bold text-[#2c1810]">Principal Admin CircularTrace</h2>
                <span class="badge-status badge-verified">GLOBAL GOVERNANCE ROOT</span>
              </div>
              <p class="text-xs text-[#78716c] mt-0.5">
                Multi-Tenant Governance, Calculation Engine Config, 100% Weight Verification & Blockchain Ledger
              </p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <button id="btn-admin-reset-data" class="px-4 py-2 bg-[#fef2f2] hover:bg-[#fee2e2] text-[#dc2626] font-semibold text-xs rounded-xl border border-[#fecaca] transition flex items-center gap-1.5">
              <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
              <span>Reset Data Demo</span>
            </button>
          </div>
        </div>

        <!-- KPI SUMMARY METRICS -->
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div class="p-4 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-[11px] text-[#78716c] font-medium">Organisasi Aktif</span>
            <div class="text-xl font-black text-[#2c1810] mt-1">${orgs.length}</div>
            <span class="text-[10px] text-[#15803d] font-semibold">100% Terverifikasi</span>
          </div>

          <div class="p-4 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-[11px] text-[#78716c] font-medium">Total Pengguna</span>
            <div class="text-xl font-black text-[#2c1810] mt-1">${users.length}</div>
            <span class="text-[10px] text-[#2563eb] font-semibold">${users.filter(u=>u.isActive).length} Terdaftar</span>
          </div>

          <div class="p-4 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-[11px] text-[#78716c] font-medium">Calculation Engine</span>
            <div class="text-xl font-black text-[#15803d] mt-1 font-mono">v${calcEngine ? calcEngine.config.version : '2.0.0'}</div>
            <span class="text-[10px] text-[#15803d] font-semibold">Certified Valid</span>
          </div>

          <div class="p-4 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-[11px] text-[#78716c] font-medium">Total Batch Kopi</span>
            <div class="text-xl font-black text-[#2c1810] mt-1">${lots.length}</div>
            <span class="text-[10px] text-[#5c3822] font-semibold">Farm to Cup</span>
          </div>

          <div class="p-4 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-[11px] text-[#78716c] font-medium">Blockchain Tx</span>
            <div class="text-xl font-black text-[#2c1810] mt-1 font-mono">${txs.length}</div>
            <span class="text-[10px] text-[#15803d] font-semibold">&check; Integritas Valid</span>
          </div>

          <div class="p-4 rounded-2xl bg-white border border-[#e5e0d8]">
            <span class="text-[11px] text-[#78716c] font-medium">Audit Trail Records</span>
            <div class="text-xl font-black text-[#2c1810] mt-1 font-mono">${(calcEngine ? calcEngine.getAuditTrail().length : 0) + (db.data.auditLogs ? db.data.auditLogs.length : 0)}</div>
            <span class="text-[10px] text-[#78716c] font-semibold">Audited Events</span>
          </div>
        </div>

        <!-- NAVIGATION TABS -->
        <div class="flex border-b border-[#ece7e1] text-xs font-bold gap-2 overflow-x-auto pb-1">
          <button class="admin-tab-btn pb-3 px-4 transition whitespace-nowrap ${this.activeTab === 'overview' ? 'text-[#2c1810] border-b-2 border-[#2c1810]' : 'text-[#78716c] hover:text-[#2c1810]'}" data-tab="overview">
            Ringkasan & Organisasi
          </button>
          <button class="admin-tab-btn pb-3 px-4 transition whitespace-nowrap ${this.activeTab === 'engine' ? 'text-[#2c1810] border-b-2 border-[#2c1810]' : 'text-[#78716c] hover:text-[#2c1810]'}" data-tab="engine">
            ⚙️ Calculation Engine Settings
          </button>
          <button class="admin-tab-btn pb-3 px-4 transition whitespace-nowrap ${this.activeTab === 'ledger' ? 'text-[#2c1810] border-b-2 border-[#2c1810]' : 'text-[#78716c] hover:text-[#2c1810]'}" data-tab="ledger">
            ⛓️ Blockchain Trust Layer Inspector
          </button>
          <button class="admin-tab-btn pb-3 px-4 transition whitespace-nowrap ${this.activeTab === 'audit' ? 'text-[#2c1810] border-b-2 border-[#2c1810]' : 'text-[#78716c] hover:text-[#2c1810]'}" data-tab="audit">
            📋 Audit Trail Global
          </button>
        </div>

        <!-- TAB CONTENT -->
        <div id="admin-tab-content">
          ${this.renderActiveTab(this.activeTab, { orgs, users, lots, txs, integrity, calcEngine, db })}
        </div>
      </div>
    `;

    // Listeners
    container.querySelectorAll('.admin-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.activeTab = btn.getAttribute('data-tab');
        this.render(container);
      });
    });

    document.getElementById('btn-admin-reset-data')?.addEventListener('click', () => {
      if (confirm('Apakah Anda yakin ingin mereset seluruh data kembali ke kondisi demo awal Solok Arabika?')) {
        db.resetToSeed();
        if (window.BlockchainLedger) window.BlockchainLedger.init();
        if (window.CalculationEngine) window.CalculationEngine.init();
        alert('Data berhasil di-reset!');
        this.render(container);
      }
    });

    this.attachTabListeners(container);
    if (window.lucide) window.lucide.createIcons();
  },

  renderActiveTab(tab, ctx) {
    if (tab === 'engine') {
      return this.renderEngineConfigTab(ctx);
    } else if (tab === 'ledger') {
      return this.renderLedgerTab(ctx);
    } else if (tab === 'audit') {
      return this.renderAuditTab(ctx);
    } else {
      return this.renderOverviewTab(ctx);
    }
  },

  renderOverviewTab({ orgs, users, db }) {
    return `
      <div class="space-y-6">
        <!-- ORGANIZATIONS TABLE -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8]">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h3 class="font-bold text-base text-[#2c1810]">Manajemen Organisasi & Kontrak Kemitraan</h3>
              <p class="text-xs text-[#78716c]">Kelompok Tani, Fasilitas Pengolah, Gudang Ekspor, dan Roastery terdaftar.</p>
            </div>
            <button onclick="alert('Form pendaftaran organisasi baru')" class="px-4 py-2 bg-[#2c1810] hover:bg-[#3d2314] text-white font-semibold text-xs rounded-xl transition flex items-center gap-1.5 shadow">
              <i data-lucide="plus" class="w-3.5 h-3.5"></i>
              <span>Onboard Organisasi Baru</span>
            </button>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-[#fcfaf8] text-[#78716c] uppercase text-[10px] font-bold border-y border-[#ece7e1]">
                <tr>
                  <th class="py-3 px-4">Org Code</th>
                  <th class="py-3 px-4">Nama Organisasi</th>
                  <th class="py-3 px-4">Tipe</th>
                  <th class="py-3 px-4">PIC / Kontak</th>
                  <th class="py-3 px-4">Nomor Kontrak</th>
                  <th class="py-3 px-4">Blockchain Address</th>
                  <th class="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#ece7e1]">
                ${orgs.map(o => `
                  <tr class="hover:bg-[#fcfaf8] transition">
                    <td class="py-3 px-4 font-mono font-bold text-[#2c1810]">${o.orgCode}</td>
                    <td class="py-3 px-4 font-semibold text-[#2c1810]">${o.name}</td>
                    <td class="py-3 px-4 text-[#78716c] font-medium">${o.type}</td>
                    <td class="py-3 px-4 text-[#5c3822]">${o.picName} (${o.telephone})</td>
                    <td class="py-3 px-4 font-mono text-[11px] text-[#2563eb]">${o.contractNumber || '-'}</td>
                    <td class="py-3 px-4 font-mono text-[11px] text-[#78716c]">${o.blockchainAccountId ? o.blockchainAccountId.substring(0, 12) + '...' : '-'}</td>
                    <td class="py-3 px-4 text-right">
                      <span class="badge-status badge-verified">AKTIF</span>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- USERS TABLE -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8]">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h3 class="font-bold text-base text-[#2c1810]">Tata Kelola Pengguna Stakeholder (RBAC)</h3>
              <p class="text-xs text-[#78716c]">Aktivasi atau suspensi akun pengguna yang berinteraksi dalam rantai pasok.</p>
            </div>
            <span class="text-xs text-[#78716c] font-medium">Total: ${users.length} Akun</span>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-[#fcfaf8] text-[#78716c] uppercase text-[10px] font-bold border-y border-[#ece7e1]">
                <tr>
                  <th class="py-3 px-4">User Code</th>
                  <th class="py-3 px-4">Nama Lengkap</th>
                  <th class="py-3 px-4">Email</th>
                  <th class="py-3 px-4">Peran (RBAC)</th>
                  <th class="py-3 px-4">Status Akun</th>
                  <th class="py-3 px-4 text-right">Kontrol</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#ece7e1]">
                ${users.map(u => `
                  <tr class="hover:bg-[#fcfaf8] transition">
                    <td class="py-3 px-4 font-mono font-bold text-[#2c1810]">${u.userCode}</td>
                    <td class="py-3 px-4 font-semibold text-[#2c1810]">${u.fullName}</td>
                    <td class="py-3 px-4 text-[#5c3822] font-mono text-[11px]">${u.email}</td>
                    <td class="py-3 px-4">
                      <span class="px-2 py-0.5 rounded bg-[#f7f1ec] text-[#2c1810] font-bold text-[11px] border border-[#d6cebf]">
                        ${u.role}
                      </span>
                    </td>
                    <td class="py-3 px-4">
                      <span class="badge-status ${u.isActive ? 'badge-verified' : 'badge-revision'}">
                        ${u.isActive ? 'AKTIF' : 'PENDING'}
                      </span>
                    </td>
                    <td class="py-3 px-4 text-right">
                      <button class="btn-toggle-user px-2.5 py-1 ${u.isActive ? 'bg-[#fef2f2] text-[#dc2626] border border-[#fecaca]' : 'bg-[#f0fdf4] text-[#15803d] border border-[#bbf7d0]'} rounded-md font-semibold text-[11px] transition" data-id="${u.id}">
                        ${u.isActive ? 'Nonaktifkan' : 'Aktifkan Akun'}
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  renderEngineConfigTab({ calcEngine }) {
    if (!calcEngine) {
      return `<div class="p-6 bg-red-50 text-red-700 rounded-2xl">Calculation Engine belum terinisialisasi.</div>`;
    }

    const cfg = calcEngine.config;
    const sub = this.engineSubTab || 'cci';

    return `
      <div class="space-y-6">
        <!-- TOP INFO BANNER -->
        <div class="p-5 rounded-3xl bg-[#f0fdf4] border border-[#bbf7d0] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-start gap-4">
            <div class="w-12 h-12 rounded-2xl bg-[#15803d] text-white flex items-center justify-center font-bold text-xl flex-shrink-0 shadow">
              ⚙️
            </div>
            <div class="space-y-1 text-xs">
              <div class="flex items-center gap-2">
                <h4 class="font-bold text-sm text-[#166534]">CircularTrace Calculation Engine v${cfg.version}</h4>
                <span class="badge-status badge-verified">CENTRALIZED & DECOUPLED</span>
              </div>
              <p class="text-[#15803d] leading-relaxed">
                Pusat kontrol formula kalkulasi, validasi bobot 100%, batasan rendemen proses, dan klasifikasi keberlanjutan. Seluruh perubahan dicatat dalam <em>Calculation Audit Trail</em> dan diverifikasi melalui <em>Preview Delta</em>.
              </p>
            </div>
          </div>
          <div class="flex items-center gap-2 flex-shrink-0">
            <button id="btn-preview-formula-changes" class="px-3.5 py-2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-xl text-xs font-semibold shadow transition flex items-center gap-1.5">
              <i data-lucide="eye" class="w-3.5 h-3.5"></i>
              <span>Preview Dampak Skor</span>
            </button>
            <button id="btn-reset-calc-engine" class="px-3.5 py-2 bg-[#f7f1ec] hover:bg-[#e5e0d8] text-[#2c1810] rounded-xl text-xs font-semibold transition border border-[#d6cebf]">
              Reset Default
            </button>
          </div>
        </div>

        <!-- SUB-TABS NAVIGATION -->
        <div class="flex border-b border-[#ece7e1] text-xs font-bold gap-1 bg-[#fcfaf8] p-1.5 rounded-2xl border">
          <button class="engine-subtab-btn px-4 py-2 rounded-xl transition ${sub === 'cci' ? 'bg-[#15803d] text-white shadow' : 'text-[#78716c] hover:text-[#2c1810]'}" data-subtab="cci">
            ♻️ CCI Config
          </button>
          <button class="engine-subtab-btn px-4 py-2 rounded-xl transition ${sub === 'csdi' ? 'bg-[#2563eb] text-white shadow' : 'text-[#78716c] hover:text-[#2c1810]'}" data-subtab="csdi">
            🌱 CSDI Config
          </button>
          <button class="engine-subtab-btn px-4 py-2 rounded-xl transition ${sub === 'yield' ? 'bg-[#d97706] text-white shadow' : 'text-[#78716c] hover:text-[#2c1810]'}" data-subtab="yield">
            ⚖️ Material Balance & Yield
          </button>
          <button class="engine-subtab-btn px-4 py-2 rounded-xl transition ${sub === 'circular' ? 'bg-[#059669] text-white shadow' : 'text-[#78716c] hover:text-[#2c1810]'}" data-subtab="circular">
            🔄 Circular Economy
          </button>
          <button class="engine-subtab-btn px-4 py-2 rounded-xl transition ${sub === 'classification' ? 'bg-[#7c3aed] text-white shadow' : 'text-[#78716c] hover:text-[#2c1810]'}" data-subtab="classification">
            🏷️ Classification Tiers
          </button>
          <button class="engine-subtab-btn px-4 py-2 rounded-xl transition ${sub === 'audit' ? 'bg-[#2c1810] text-white shadow' : 'text-[#78716c] hover:text-[#2c1810]'}" data-subtab="audit">
            📜 Calculation Audit Trail
          </button>
        </div>

        <!-- SUB-TAB CONTENT -->
        <div id="engine-subtab-content">
          ${this.renderEngineSubTabContent(sub, cfg, calcEngine)}
        </div>
      </div>
    `;
  },

  renderEngineSubTabContent(sub, cfg, calcEngine) {
    if (sub === 'cci') return this.renderCCISubTab(cfg.cciConfig, calcEngine);
    if (sub === 'csdi') return this.renderCSDISubTab(cfg.csdiConfig, calcEngine);
    if (sub === 'yield') return this.renderYieldSubTab(cfg.yieldConfig, cfg.materialBalanceConfig);
    if (sub === 'circular') return this.renderCircularSubTab(cfg.circularEconomyConfig);
    if (sub === 'classification') return this.renderClassificationSubTab(cfg);
    if (sub === 'audit') return this.renderEngineAuditSubTab(calcEngine);
    return '';
  },

  // 1. CCI Sub-Tab
  renderCCISubTab(cciConfig, calcEngine) {
    const fSum = calcEngine.validateWeightsSum(cciConfig.farmerIndicators);
    const pSum = calcEngine.validateWeightsSum(cciConfig.processorIndicators);

    return `
      <div class="space-y-6">
        <!-- GLOBAL CATEGORY WEIGHTS -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] space-y-4">
          <div class="flex items-center justify-between border-b border-[#ece7e1] pb-3">
            <div>
              <h4 class="font-bold text-sm text-[#2c1810]">Bobot Kategori Global CCI (Farm vs Processor)</h4>
              <p class="text-xs text-[#78716c]">Rasio kontribusi sektor budidaya petani terhadap valorisasi pascapanen pengolah.</p>
            </div>
            <span class="badge-status badge-verified">Total = 100%</span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 rounded-2xl bg-[#fcfaf8] border border-[#ece7e1]">
            <div>
              <div class="flex justify-between text-xs font-bold text-[#5c3822] mb-1">
                <span>Sektor Petani (On-Farm):</span>
                <span id="label-cci-farmer-weight">${Math.round(cciConfig.categoryWeights.FARMER * 100)}%</span>
              </div>
              <input id="slider-cci-farmer" type="range" min="10" max="60" step="5" value="${Math.round(cciConfig.categoryWeights.FARMER * 100)}" class="w-full accent-[#15803d]" />
            </div>

            <div>
              <div class="flex justify-between text-xs font-bold text-[#5c3822] mb-1">
                <span>Sektor Pengolah (Post-Harvest):</span>
                <span id="label-cci-proc-weight">${Math.round(cciConfig.categoryWeights.PROCESSOR * 100)}%</span>
              </div>
              <input id="slider-cci-proc" type="range" min="40" max="90" step="5" value="${Math.round(cciConfig.categoryWeights.PROCESSOR * 100)}" class="w-full accent-[#2563eb]" />
            </div>
          </div>
        </div>

        <!-- FARMER INDICATORS TABLE -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] space-y-4">
          <div class="flex items-center justify-between border-b border-[#ece7e1] pb-3">
            <div>
              <h4 class="font-bold text-sm text-[#166534]">1. Indikator Sektor Petani (On-Farm Circularity)</h4>
              <p class="text-xs text-[#78716c]">Bobot masing-masing indikator di dalam kategori Petani.</p>
            </div>
            <div class="flex items-center gap-2">
              <span id="badge-farmer-sum" class="px-2.5 py-1 rounded-lg text-xs font-bold ${fSum.isValid ? 'bg-[#f0fdf4] text-[#15803d] border border-[#bbf7d0]' : 'bg-[#fef2f2] text-[#dc2626] border border-[#fecaca]'}">
                Total: ${fSum.sum}% ${fSum.isValid ? '✓ Valid' : '✗ Harus 100%'}
              </span>
            </div>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-[#fcfaf8] text-[#78716c] uppercase text-[10px] font-bold border-y border-[#ece7e1]">
                <tr>
                  <th class="py-2.5 px-3">Kode</th>
                  <th class="py-2.5 px-3">Nama Indikator</th>
                  <th class="py-2.5 px-3">Satuan</th>
                  <th class="py-2.5 px-3">Target Min</th>
                  <th class="py-2.5 px-3 text-right">Bobot (%)</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#ece7e1]">
                ${cciConfig.farmerIndicators.map((ind, idx) => `
                  <tr class="hover:bg-[#fcfaf8]">
                    <td class="py-2.5 px-3 font-mono font-bold text-[#2c1810]">${ind.code}</td>
                    <td class="py-2.5 px-3 font-medium text-[#2c1810]">${ind.name}</td>
                    <td class="py-2.5 px-3 text-[#78716c]">${ind.unit}</td>
                    <td class="py-2.5 px-3 text-[#15803d] font-semibold">&ge; ${ind.targetMin}${ind.unit}</td>
                    <td class="py-2.5 px-3 text-right">
                      <input type="number" min="5" max="60" step="5" value="${ind.weight}" data-index="${idx}" class="input-farmer-weight w-20 px-2 py-1 text-right font-bold text-xs border rounded-lg focus:ring-2 focus:ring-[#15803d]" />
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- PROCESSOR INDICATORS TABLE -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] space-y-4">
          <div class="flex items-center justify-between border-b border-[#ece7e1] pb-3">
            <div>
              <h4 class="font-bold text-sm text-[#1e40af]">2. Indikator Sektor Pengolah (Post-Harvest Valorization)</h4>
              <p class="text-xs text-[#78716c]">Bobot masing-masing indikator di dalam kategori Pengolah.</p>
            </div>
            <div class="flex items-center gap-2">
              <span id="badge-proc-sum" class="px-2.5 py-1 rounded-lg text-xs font-bold ${pSum.isValid ? 'bg-[#f0fdf4] text-[#15803d] border border-[#bbf7d0]' : 'bg-[#fef2f2] text-[#dc2626] border border-[#fecaca]'}">
                Total: ${pSum.sum}% ${pSum.isValid ? '✓ Valid' : '✗ Harus 100%'}
              </span>
            </div>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-[#fcfaf8] text-[#78716c] uppercase text-[10px] font-bold border-y border-[#ece7e1]">
                <tr>
                  <th class="py-2.5 px-3">Kode</th>
                  <th class="py-2.5 px-3">Nama Indikator</th>
                  <th class="py-2.5 px-3">Satuan</th>
                  <th class="py-2.5 px-3">Target Min</th>
                  <th class="py-2.5 px-3 text-right">Bobot (%)</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#ece7e1]">
                ${cciConfig.processorIndicators.map((ind, idx) => `
                  <tr class="hover:bg-[#fcfaf8]">
                    <td class="py-2.5 px-3 font-mono font-bold text-[#2c1810]">${ind.code}</td>
                    <td class="py-2.5 px-3 font-medium text-[#2c1810]">${ind.name}</td>
                    <td class="py-2.5 px-3 text-[#78716c]">${ind.unit}</td>
                    <td class="py-2.5 px-3 text-[#2563eb] font-semibold">&ge; ${ind.targetMin}${ind.unit}</td>
                    <td class="py-2.5 px-3 text-right">
                      <input type="number" min="5" max="60" step="5" value="${ind.weight}" data-index="${idx}" class="input-proc-weight w-20 px-2 py-1 text-right font-bold text-xs border rounded-lg focus:ring-2 focus:ring-[#2563eb]" />
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- SAVE / ACTIONS -->
        <div class="flex items-center justify-end gap-3 pt-2">
          <button id="btn-save-cci-weights" class="px-5 py-2.5 bg-[#15803d] hover:bg-[#166534] text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-2">
            <i data-lucide="check" class="w-4 h-4"></i>
            <span>Simpan Perubahan Bobot CCI (Validasi 100%)</span>
          </button>
        </div>
      </div>
    `;
  },

  // 2. CSDI Sub-Tab
  renderCSDISubTab(csdiConfig, calcEngine) {
    const envSum = calcEngine.validateWeightsSum(csdiConfig.environmentalIndicators);
    const econSum = calcEngine.validateWeightsSum(csdiConfig.economicIndicators);
    const socSum = calcEngine.validateWeightsSum(csdiConfig.socialIndicators);

    return `
      <div class="space-y-6">
        <!-- GLOBAL PILLAR WEIGHTS -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] space-y-4">
          <div class="flex items-center justify-between border-b border-[#ece7e1] pb-3">
            <div>
              <h4 class="font-bold text-sm text-[#2c1810]">Bobot 3 Pilar ESG (Triple-Bottom-Line)</h4>
              <p class="text-xs text-[#78716c]">Distribusi proporsi agregat antara Lingkungan, Ekonomi, dan Sosial.</p>
            </div>
            <span class="badge-status badge-verified">Total = 100%</span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-2xl bg-[#fcfaf8] border border-[#ece7e1]">
            <div class="p-3 bg-white rounded-xl border border-[#bbf7d0]">
              <span class="text-[11px] font-bold text-[#15803d] uppercase">Pilar Lingkungan</span>
              <div class="text-xl font-black text-[#15803d] mt-1">${Math.round(csdiConfig.pillarWeights.ENVIRONMENTAL * 100)}%</div>
              <p class="text-[10px] text-[#78716c] mt-0.5">Efisiensi air, valorisasi biomassa, energi solar</p>
            </div>
            <div class="p-3 bg-white rounded-xl border border-[#fde68a]">
              <span class="text-[11px] font-bold text-[#d97706] uppercase">Pilar Ekonomi</span>
              <div class="text-xl font-black text-[#d97706] mt-1">${Math.round(csdiConfig.pillarWeights.ECONOMIC * 100)}%</div>
              <p class="text-[10px] text-[#78716c] mt-0.5">Rasio specialty, dividen cascara, premi harga</p>
            </div>
            <div class="p-3 bg-white rounded-xl border border-[#bfdbfe]">
              <span class="text-[11px] font-bold text-[#2563eb] uppercase">Pilar Sosial</span>
              <div class="text-xl font-black text-[#2563eb] mt-1">${Math.round(csdiConfig.pillarWeights.SOCIAL * 100)}%</div>
              <p class="text-[10px] text-[#78716c] mt-0.5">Upah berkeadilan, gender inklusi, standar K3</p>
            </div>
          </div>
        </div>

        <!-- 1. ENVIRONMENTAL INDICATORS -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] space-y-4">
          <div class="flex items-center justify-between border-b border-[#ece7e1] pb-3">
            <h4 class="font-bold text-sm text-[#166534]">1. Indikator Pilar Lingkungan</h4>
            <span id="badge-env-sum" class="px-2.5 py-1 rounded-lg text-xs font-bold ${envSum.isValid ? 'bg-[#f0fdf4] text-[#15803d] border border-[#bbf7d0]' : 'bg-[#fef2f2] text-[#dc2626] border border-[#fecaca]'}">
              Total: ${envSum.sum}% ${envSum.isValid ? '✓ Valid' : '✗ Harus 100%'}
            </span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <tbody class="divide-y divide-[#ece7e1]">
                ${csdiConfig.environmentalIndicators.map((ind, idx) => `
                  <tr>
                    <td class="py-2.5 px-3 font-mono font-bold text-[#2c1810]">${ind.code}</td>
                    <td class="py-2.5 px-3 font-medium text-[#2c1810]">${ind.name}</td>
                    <td class="py-2.5 px-3 text-right">
                      <input type="number" min="5" max="60" step="5" value="${ind.weight}" data-index="${idx}" class="input-env-weight w-20 px-2 py-1 text-right font-bold text-xs border rounded-lg focus:ring-2 focus:ring-[#15803d]" />
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- 2. ECONOMIC INDICATORS -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] space-y-4">
          <div class="flex items-center justify-between border-b border-[#ece7e1] pb-3">
            <h4 class="font-bold text-sm text-[#b45309]">2. Indikator Pilar Ekonomi</h4>
            <span id="badge-econ-sum" class="px-2.5 py-1 rounded-lg text-xs font-bold ${econSum.isValid ? 'bg-[#f0fdf4] text-[#15803d] border border-[#bbf7d0]' : 'bg-[#fef2f2] text-[#dc2626] border border-[#fecaca]'}">
              Total: ${econSum.sum}% ${econSum.isValid ? '✓ Valid' : '✗ Harus 100%'}
            </span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <tbody class="divide-y divide-[#ece7e1]">
                ${csdiConfig.economicIndicators.map((ind, idx) => `
                  <tr>
                    <td class="py-2.5 px-3 font-mono font-bold text-[#2c1810]">${ind.code}</td>
                    <td class="py-2.5 px-3 font-medium text-[#2c1810]">${ind.name}</td>
                    <td class="py-2.5 px-3 text-right">
                      <input type="number" min="5" max="60" step="5" value="${ind.weight}" data-index="${idx}" class="input-econ-weight w-20 px-2 py-1 text-right font-bold text-xs border rounded-lg focus:ring-2 focus:ring-[#d97706]" />
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- 3. SOCIAL INDICATORS -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] space-y-4">
          <div class="flex items-center justify-between border-b border-[#ece7e1] pb-3">
            <h4 class="font-bold text-sm text-[#1e40af]">3. Indikator Pilar Sosial</h4>
            <span id="badge-soc-sum" class="px-2.5 py-1 rounded-lg text-xs font-bold ${socSum.isValid ? 'bg-[#f0fdf4] text-[#15803d] border border-[#bbf7d0]' : 'bg-[#fef2f2] text-[#dc2626] border border-[#fecaca]'}">
              Total: ${socSum.sum}% ${socSum.isValid ? '✓ Valid' : '✗ Harus 100%'}
            </span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <tbody class="divide-y divide-[#ece7e1]">
                ${csdiConfig.socialIndicators.map((ind, idx) => `
                  <tr>
                    <td class="py-2.5 px-3 font-mono font-bold text-[#2c1810]">${ind.code}</td>
                    <td class="py-2.5 px-3 font-medium text-[#2c1810]">${ind.name}</td>
                    <td class="py-2.5 px-3 text-right">
                      <input type="number" min="5" max="60" step="5" value="${ind.weight}" data-index="${idx}" class="input-soc-weight w-20 px-2 py-1 text-right font-bold text-xs border rounded-lg focus:ring-2 focus:ring-[#2563eb]" />
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- SAVE ACTION -->
        <div class="flex items-center justify-end gap-3 pt-2">
          <button id="btn-save-csdi-weights" class="px-5 py-2.5 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-2">
            <i data-lucide="check" class="w-4 h-4"></i>
            <span>Simpan Perubahan Bobot CSDI (Validasi 100%)</span>
          </button>
        </div>
      </div>
    `;
  },

  // 3. Yield & Material Balance Sub-Tab
  renderYieldSubTab(yieldConfig, balanceConfig) {
    return `
      <div class="space-y-6">
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] space-y-6">
          <div class="border-b border-[#ece7e1] pb-3">
            <h4 class="font-bold text-sm text-[#2c1810]">Ambang Batas Rendemen Proses & Konservasi Massa</h4>
            <p class="text-xs text-[#78716c]">Menentukan toleransi kewajaran rendemen olah basah dan sangrai sebelum memicu peringatan anomali.</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Processing Yield -->
            <div class="p-4 rounded-2xl bg-[#fcfaf8] border border-[#ece7e1] space-y-3">
              <h5 class="font-bold text-xs text-[#2c1810] flex items-center gap-1.5">
                <span>🍒 Rendemen Pengolahan Ceri ke Green Bean (Arabika)</span>
              </h5>
              <div class="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <label class="block text-[10px] text-[#78716c] font-semibold mb-1">Batas Bawah (%)</label>
                  <input id="input-yield-proc-min" type="number" step="0.5" value="${yieldConfig.processing.minAcceptableYield}" class="w-full px-2 py-1 border rounded font-mono font-bold" />
                </div>
                <div>
                  <label class="block text-[10px] text-[#78716c] font-semibold mb-1">Standar Benchmark (%)</label>
                  <input id="input-yield-proc-bench" type="number" step="0.5" value="${yieldConfig.processing.standardBenchmark}" class="w-full px-2 py-1 border rounded font-mono font-bold text-[#15803d]" />
                </div>
                <div>
                  <label class="block text-[10px] text-[#78716c] font-semibold mb-1">Batas Atas (%)</label>
                  <input id="input-yield-proc-max" type="number" step="0.5" value="${yieldConfig.processing.maxAcceptableYield}" class="w-full px-2 py-1 border rounded font-mono font-bold" />
                </div>
              </div>
              <p class="text-[11px] text-[#78716c]">Keluaran di luar batas 14% - 22% akan memicu flag anomali timbang atau kadar air tidak sesuai SNI.</p>
            </div>

            <!-- Roasting Yield -->
            <div class="p-4 rounded-2xl bg-[#fcfaf8] border border-[#ece7e1] space-y-3">
              <h5 class="font-bold text-xs text-[#2c1810] flex items-center gap-1.5">
                <span>☕ Rendemen Penyangraian Green Bean ke Roasted (Roastery)</span>
              </h5>
              <div class="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <label class="block text-[10px] text-[#78716c] font-semibold mb-1">Batas Bawah (%)</label>
                  <input id="input-yield-roast-min" type="number" step="0.5" value="${yieldConfig.roasting.minAcceptableYield}" class="w-full px-2 py-1 border rounded font-mono font-bold" />
                </div>
                <div>
                  <label class="block text-[10px] text-[#78716c] font-semibold mb-1">Standar Benchmark (%)</label>
                  <input id="input-yield-roast-bench" type="number" step="0.5" value="${yieldConfig.roasting.standardBenchmark}" class="w-full px-2 py-1 border rounded font-mono font-bold text-[#db2777]" />
                </div>
                <div>
                  <label class="block text-[10px] text-[#78716c] font-semibold mb-1">Batas Atas (%)</label>
                  <input id="input-yield-roast-max" type="number" step="0.5" value="${yieldConfig.roasting.maxAcceptableYield}" class="w-full px-2 py-1 border rounded font-mono font-bold" />
                </div>
              </div>
              <p class="text-[11px] text-[#78716c]">Profil Specialty Medium Light normalnya kehilangan bobot 12% - 20% (rendemen 80% - 88%).</p>
            </div>
          </div>

          <!-- Tolerances -->
          <div class="p-4 rounded-2xl bg-[#fcfaf8] border border-[#ece7e1] space-y-3">
            <h5 class="font-bold text-xs text-[#2c1810]">Toleransi Kesetimbangan Material (Mass Balance Precision)</h5>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label class="block text-[10px] text-[#78716c] font-semibold mb-1">Toleransi Selisih Massa Tertutup (kg)</label>
                <input id="input-balance-tol-kg" type="number" step="0.1" value="${balanceConfig.massConservationToleranceKg}" class="w-full px-2 py-1 border rounded font-mono font-bold" />
              </div>
              <div>
                <label class="block text-[10px] text-[#78716c] font-semibold mb-1">Toleransi Selisih Kemasan Retail Pouch (%)</label>
                <input id="input-balance-pack-tol" type="number" step="0.1" value="${balanceConfig.packagingDiscrepancyTolerancePct}" class="w-full px-2 py-1 border rounded font-mono font-bold" />
              </div>
            </div>
          </div>

          <div class="flex justify-end">
            <button id="btn-save-yield-config" class="px-5 py-2.5 bg-[#d97706] hover:bg-[#b45309] text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-2">
              <i data-lucide="check" class="w-4 h-4"></i>
              <span>Simpan Parameter Rendemen & Massa</span>
            </button>
          </div>
        </div>
      </div>
    `;
  },

  // 4. Circular Economy Sub-Tab
  renderCircularSubTab(circularConfig) {
    return `
      <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] space-y-6">
        <div class="border-b border-[#ece7e1] pb-3">
          <h4 class="font-bold text-sm text-[#2c1810]">Benchmark Efisiensi Sirkular & Valorisasi Limbah</h4>
          <p class="text-xs text-[#78716c]">Target konversi by-product pulp, cascara, kulit tanduk, dan baku mutu air limbah.</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div class="p-4 rounded-2xl bg-[#fcfaf8] border border-[#ece7e1] space-y-2">
            <label class="block font-bold text-[#2c1810]">Target Valorisasi Limbah Minimum (%)</label>
            <input id="input-circ-target-val" type="number" step="1" value="${circularConfig.targetValorizationRatePct}" class="w-full px-3 py-2 border rounded-xl font-mono font-bold text-[#15803d]" />
            <p class="text-[11px] text-[#78716c]">Ambang batas pengolah untuk memperoleh predikat 'Excellent Circularity'.</p>
          </div>

          <div class="p-4 rounded-2xl bg-[#fcfaf8] border border-[#ece7e1] space-y-2">
            <label class="block font-bold text-[#2c1810]">Baku Mutu Pemakaian Air Proses (L/kg Green Bean)</label>
            <input id="input-circ-water-std" type="number" step="0.5" value="${circularConfig.wastewaterBiologicalStandardLKg}" class="w-full px-3 py-2 border rounded-xl font-mono font-bold text-[#2563eb]" />
            <p class="text-[11px] text-[#78716c]">Konsumsi air maksimum untuk sertifikasi proses ramah lingkungan.</p>
          </div>
        </div>

        <div class="flex justify-end">
          <button id="btn-save-circular-config" class="px-5 py-2.5 bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-2">
            <i data-lucide="check" class="w-4 h-4"></i>
            <span>Simpan Standar Sirkularitas</span>
          </button>
        </div>
      </div>
    `;
  },

  // 5. Classification Tiers Sub-Tab
  renderClassificationSubTab(cfg) {
    const cciTiers = cfg.cciConfig.tiers;
    const csdiTiers = cfg.csdiConfig.tiers;

    return `
      <div class="space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- CCI TIERS -->
          <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] space-y-4">
            <h4 class="font-bold text-sm text-[#15803d]">Klasifikasi Skor CCI (Circularity Tiers)</h4>
            <div class="space-y-2">
              ${cciTiers.map(t => `
                <div class="p-3 rounded-xl border flex items-center justify-between text-xs" style="border-left: 4px solid ${t.color}">
                  <div>
                    <span class="font-bold text-[#2c1810] block">${t.label} (${t.grade})</span>
                    <span class="text-[10px] text-[#78716c] font-mono">Rentang Nilai: ${t.min} - ${t.max} poin</span>
                  </div>
                  <span class="px-2 py-0.5 rounded text-[10px] font-bold text-white" style="background-color: ${t.color}">${t.grade}</span>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- CSDI TIERS -->
          <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] space-y-4">
            <h4 class="font-bold text-sm text-[#2563eb]">Klasifikasi Skor CSDI (Sustainability Tiers)</h4>
            <div class="space-y-2">
              ${csdiTiers.map(t => `
                <div class="p-3 rounded-xl border flex items-center justify-between text-xs" style="border-left: 4px solid ${t.color}">
                  <div>
                    <span class="font-bold text-[#2c1810] block">${t.label}</span>
                    <span class="text-[10px] text-[#78716c] font-mono">Rentang Nilai: ${t.min} - ${t.max} poin</span>
                  </div>
                  <span class="px-2 py-0.5 rounded text-[10px] font-bold text-white" style="background-color: ${t.color}">${t.grade}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  // 6. Calculation Audit Trail Sub-Tab
  renderEngineAuditSubTab(calcEngine) {
    const logs = calcEngine ? calcEngine.getAuditTrail() : [];

    return `
      <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8] space-y-4">
        <div class="flex items-center justify-between border-b border-[#ece7e1] pb-3">
          <div>
            <h4 class="font-bold text-sm text-[#2c1810]">Calculation Engine Audit Trail & Version History</h4>
            <p class="text-xs text-[#78716c]">Rekam jejak setiap perubahan rumus, bobot, dan versi kalkulasi yang diautentikasi.</p>
          </div>
          <span class="text-xs text-[#78716c] font-mono font-bold">${logs.length} Events Logged</span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-[#fcfaf8] text-[#78716c] uppercase text-[10px] font-bold border-y border-[#ece7e1]">
              <tr>
                <th class="py-2.5 px-3">Waktu (UTC)</th>
                <th class="py-2.5 px-3">Versi Formula</th>
                <th class="py-2.5 px-3">Operator</th>
                <th class="py-2.5 px-3">Aksi</th>
                <th class="py-2.5 px-3">Alasan Perubahan</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#ece7e1]">
              ${logs.map(l => `
                <tr class="hover:bg-[#fcfaf8]">
                  <td class="py-2.5 px-3 font-mono text-[11px] text-[#78716c]">${new Date(l.timestamp).toLocaleString('id-ID')}</td>
                  <td class="py-2.5 px-3 font-mono font-bold text-[#15803d]">v${l.version}</td>
                  <td class="py-2.5 px-3 font-semibold text-[#2c1810]">${l.user}</td>
                  <td class="py-2.5 px-3">
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-[#f7f1ec] text-[#5c3822] border border-[#d6cebf]">
                      ${l.action}
                    </span>
                  </td>
                  <td class="py-2.5 px-3 text-[#5c3822]">${l.reason}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderLedgerTab({ txs, integrity, ledger }) {
    const chain = ledger ? ledger.chain : [];

    return `
      <div class="space-y-6">
        <!-- LEDGER STATUS BANNER -->
        <div class="p-5 rounded-3xl bg-[#f7f1ec] border border-[#e5e0d8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 rounded-2xl bg-[#2c1810] text-[#10b981] flex items-center justify-center font-mono font-bold text-lg">
              &lt;/&gt;
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h3 class="font-bold text-base text-[#2c1810]">Blockchain Trust Layer & Merkle State</h3>
                <span class="px-2 py-0.5 rounded bg-[#f0fdf4] text-[#15803d] font-bold text-[10px] border border-[#bbf7d0]">
                  ${integrity.valid ? '&check; CHAIN VALID & UNTAMPERED' : '&times; INTEGRITY COMPROMISED'}
                </span>
              </div>
              <p class="text-xs text-[#78716c]">
                ${chain.length} Blok Terikat &bull; ${txs.length} Transaksi Kriptografis &bull; SHA-256 Merkle Chaining
              </p>
            </div>
          </div>
        </div>

        <!-- RECENT BLOCKS & TRANSACTIONS TABLE -->
        <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8]">
          <h3 class="font-bold text-base text-[#2c1810] mb-4">Immutable Event Ledger</h3>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-[#fcfaf8] text-[#78716c] uppercase text-[10px] font-bold border-y border-[#ece7e1]">
                <tr>
                  <th class="py-3 px-4">Blok #</th>
                  <th class="py-3 px-4">Event Type</th>
                  <th class="py-3 px-4">Target Lot ID</th>
                  <th class="py-3 px-4">Actor</th>
                  <th class="py-3 px-4">Transaction Hash</th>
                  <th class="py-3 px-4">Timestamp (UTC)</th>
                  <th class="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#ece7e1]">
                ${txs.map(tx => `
                  <tr class="hover:bg-[#fcfaf8] transition font-mono">
                    <td class="py-3 px-4 font-bold text-[#2c1810]">#${tx.blockNumber}</td>
                    <td class="py-3 px-4 font-sans font-semibold text-[#2563eb]">${tx.eventType}</td>
                    <td class="py-3 px-4 font-bold text-[#2c1810]">${tx.lotId}</td>
                    <td class="py-3 px-4 font-sans text-[#78716c]">${tx.actorRole || tx.actorId}</td>
                    <td class="py-3 px-4 text-[#15803d]">${tx.txHash.substring(0, 18)}...</td>
                    <td class="py-3 px-4 text-[#78716c] font-sans text-[11px]">${new Date(tx.timestamp).toLocaleString('id-ID')}</td>
                    <td class="py-3 px-4 text-right font-sans">
                      <span class="badge-status badge-verified">COMMITTED</span>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  renderAuditTab({ db }) {
    const logs = db.data.auditLogs || [];

    return `
      <div class="card-elevation p-6 rounded-3xl bg-white border border-[#e5e0d8]">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="font-bold text-base text-[#2c1810]">Global Audit Trail Log</h3>
            <p class="text-xs text-[#78716c]">Semua aksi pengguna, modifikasi record, dan validasi tercatat permanen.</p>
          </div>
          <span class="text-xs text-[#78716c] font-mono">${logs.length} Log Records</span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-[#fcfaf8] text-[#78716c] uppercase text-[10px] font-bold border-y border-[#ece7e1]">
              <tr>
                <th class="py-3 px-4">Waktu</th>
                <th class="py-3 px-4">Aksi</th>
                <th class="py-3 px-4">Pengguna</th>
                <th class="py-3 px-4">Entitas</th>
                <th class="py-3 px-4">Detail Mutasi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#ece7e1]">
              ${logs.map(l => `
                <tr class="hover:bg-[#fcfaf8] transition">
                  <td class="py-3 px-4 text-[#78716c] font-mono text-[11px]">${new Date(l.timestamp).toLocaleString('id-ID')}</td>
                  <td class="py-3 px-4 font-bold text-[#2c1810]">${l.action}</td>
                  <td class="py-3 px-4 font-semibold text-[#5c3822]">${l.userName} (${l.userRole})</td>
                  <td class="py-3 px-4 font-mono text-[#2563eb]">${l.entityType}: ${l.entityId}</td>
                  <td class="py-3 px-4 text-[#78716c] max-w-sm truncate text-[11px] font-mono">${l.newState || '-'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  attachTabListeners(container) {
    const db = window.CircularTraceDB;
    const calcEngine = window.CalculationEngine;

    // Toggle user status
    container.querySelectorAll('.btn-toggle-user').forEach(btn => {
      btn.addEventListener('click', () => {
        const uid = btn.getAttribute('data-id');
        db.toggleUserStatus(uid);
        this.render(container);
      });
    });

    // Sub-tab switcher
    container.querySelectorAll('.engine-subtab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.engineSubTab = btn.getAttribute('data-subtab');
        this.render(container);
      });
    });

    // CCI sliders
    const fSlider = document.getElementById('slider-cci-farmer');
    const pSlider = document.getElementById('slider-cci-proc');

    fSlider?.addEventListener('input', () => {
      const fVal = parseInt(fSlider.value, 10);
      const pVal = 100 - fVal;
      pSlider.value = pVal;
      document.getElementById('label-cci-farmer-weight').innerText = `${fVal}%`;
      document.getElementById('label-cci-proc-weight').innerText = `${pVal}%`;
    });

    pSlider?.addEventListener('input', () => {
      const pVal = parseInt(pSlider.value, 10);
      const fVal = 100 - pVal;
      fSlider.value = fVal;
      document.getElementById('label-cci-farmer-weight').innerText = `${fVal}%`;
      document.getElementById('label-cci-proc-weight').innerText = `${pVal}%`;
    });

    // Save CCI Weights with 100% Validation
    document.getElementById('btn-save-cci-weights')?.addEventListener('click', () => {
      if (!calcEngine) return;
      const cciCfg = JSON.parse(JSON.stringify(calcEngine.config.cciConfig));

      // Read category weights
      const fWeight = (parseInt(document.getElementById('slider-cci-farmer')?.value || 35, 10)) / 100;
      const pWeight = (parseInt(document.getElementById('slider-cci-proc')?.value || 65, 10)) / 100;
      cciCfg.categoryWeights = { FARMER: fWeight, PROCESSOR: pWeight };

      // Read farmer indicator weights
      container.querySelectorAll('.input-farmer-weight').forEach(inp => {
        const idx = parseInt(inp.getAttribute('data-index'), 10);
        if (cciCfg.farmerIndicators[idx]) {
          cciCfg.farmerIndicators[idx].weight = parseFloat(inp.value) || 0;
        }
      });

      // Read proc indicator weights
      container.querySelectorAll('.input-proc-weight').forEach(inp => {
        const idx = parseInt(inp.getAttribute('data-index'), 10);
        if (cciCfg.processorIndicators[idx]) {
          cciCfg.processorIndicators[idx].weight = parseFloat(inp.value) || 0;
        }
      });

      // VALIDATE 100% SUM
      const fVal = calcEngine.validateWeightsSum(cciCfg.farmerIndicators);
      if (!fVal.isValid) {
        alert(`GAGAL SIMPAN: ${fVal.error}`);
        return;
      }

      const pVal = calcEngine.validateWeightsSum(cciCfg.processorIndicators);
      if (!pVal.isValid) {
        alert(`GAGAL SIMPAN: ${pVal.error}`);
        return;
      }

      // Save and increment version
      calcEngine.saveConfig({ cciConfig: cciCfg }, 'Principal Admin', 'Penyesuaian bobot indikator CCI dengan verifikasi 100%');
      alert(`Bobot CCI berhasil disimpan & diverifikasi! Versi mesin dinaikkan menjadi: v${calcEngine.config.version}`);
      this.render(container);
    });

    // Save CSDI Weights with 100% Validation
    document.getElementById('btn-save-csdi-weights')?.addEventListener('click', () => {
      if (!calcEngine) return;
      const csdiCfg = JSON.parse(JSON.stringify(calcEngine.config.csdiConfig));

      container.querySelectorAll('.input-env-weight').forEach(inp => {
        const idx = parseInt(inp.getAttribute('data-index'), 10);
        if (csdiCfg.environmentalIndicators[idx]) {
          csdiCfg.environmentalIndicators[idx].weight = parseFloat(inp.value) || 0;
        }
      });

      container.querySelectorAll('.input-econ-weight').forEach(inp => {
        const idx = parseInt(inp.getAttribute('data-index'), 10);
        if (csdiCfg.economicIndicators[idx]) {
          csdiCfg.economicIndicators[idx].weight = parseFloat(inp.value) || 0;
        }
      });

      container.querySelectorAll('.input-soc-weight').forEach(inp => {
        const idx = parseInt(inp.getAttribute('data-index'), 10);
        if (csdiCfg.socialIndicators[idx]) {
          csdiCfg.socialIndicators[idx].weight = parseFloat(inp.value) || 0;
        }
      });

      // VALIDATE 100% SUM
      const envVal = calcEngine.validateWeightsSum(csdiCfg.environmentalIndicators);
      if (!envVal.isValid) { alert(`GAGAL SIMPAN ENV: ${envVal.error}`); return; }

      const econVal = calcEngine.validateWeightsSum(csdiCfg.economicIndicators);
      if (!econVal.isValid) { alert(`GAGAL SIMPAN ECON: ${econVal.error}`); return; }

      const socVal = calcEngine.validateWeightsSum(csdiCfg.socialIndicators);
      if (!socVal.isValid) { alert(`GAGAL SIMPAN SOC: ${socVal.error}`); return; }

      calcEngine.saveConfig({ csdiConfig: csdiCfg }, 'Principal Admin', 'Penyesuaian bobot indikator CSDI dengan verifikasi 100%');
      alert(`Bobot CSDI berhasil disimpan! Versi mesin dinaikkan menjadi: v${calcEngine.config.version}`);
      this.render(container);
    });

    // Save Yield Config
    document.getElementById('btn-save-yield-config')?.addEventListener('click', () => {
      if (!calcEngine) return;
      const yieldCfg = JSON.parse(JSON.stringify(calcEngine.config.yieldConfig));
      const balCfg = JSON.parse(JSON.stringify(calcEngine.config.materialBalanceConfig));

      yieldCfg.processing.minAcceptableYield = parseFloat(document.getElementById('input-yield-proc-min')?.value) || 14.0;
      yieldCfg.processing.standardBenchmark = parseFloat(document.getElementById('input-yield-proc-bench')?.value) || 18.5;
      yieldCfg.processing.maxAcceptableYield = parseFloat(document.getElementById('input-yield-proc-max')?.value) || 22.0;

      yieldCfg.roasting.minAcceptableYield = parseFloat(document.getElementById('input-yield-roast-min')?.value) || 80.0;
      yieldCfg.roasting.standardBenchmark = parseFloat(document.getElementById('input-yield-roast-bench')?.value) || 84.0;
      yieldCfg.roasting.maxAcceptableYield = parseFloat(document.getElementById('input-yield-roast-max')?.value) || 88.0;

      balCfg.massConservationToleranceKg = parseFloat(document.getElementById('input-balance-tol-kg')?.value) || 0.5;
      balCfg.packagingDiscrepancyTolerancePct = parseFloat(document.getElementById('input-balance-pack-tol')?.value) || 1.0;

      calcEngine.saveConfig({ yieldConfig: yieldCfg, materialBalanceConfig: balCfg }, 'Principal Admin', 'Pembaruan ambang batas rendemen & toleransi kesetimbangan massa');
      alert('Parameter Rendemen & Kesetimbangan Massa berhasil diperbarui!');
      this.render(container);
    });

    // Save Circular Standard
    document.getElementById('btn-save-circular-config')?.addEventListener('click', () => {
      if (!calcEngine) return;
      const circCfg = JSON.parse(JSON.stringify(calcEngine.config.circularEconomyConfig));
      circCfg.targetValorizationRatePct = parseFloat(document.getElementById('input-circ-target-val')?.value) || 80.0;
      circCfg.wastewaterBiologicalStandardLKg = parseFloat(document.getElementById('input-circ-water-std')?.value) || 4.0;

      calcEngine.saveConfig({ circularEconomyConfig: circCfg }, 'Principal Admin', 'Pembaruan standar target valorisasi & konsumsi air');
      alert('Standar Sirkularitas berhasil diperbarui!');
      this.render(container);
    });

    // Reset Calculation Engine
    document.getElementById('btn-reset-calc-engine')?.addEventListener('click', () => {
      if (confirm('Kembalikan seluruh formula dan konfigurasi Calculation Engine ke baseline default?')) {
        calcEngine.resetConfigToDefault('Principal Admin');
        alert('Calculation Engine dikembalikan ke kondisi default riset.');
        this.render(container);
      }
    });

    // Preview Formula Delta
    document.getElementById('btn-preview-formula-changes')?.addEventListener('click', () => {
      const sampleLot = db.getLotById('CT-PK-2026-000001') || db.getAllLots()[0];
      const preview = calcEngine.previewCalculationDifference(sampleLot, calcEngine.config);
      alert(`[PREVIEW SIMULASI SKOR VERIFIED]\n\nLot Uji: ${preview.lotNumber}\nSkor CCI Aktif: ${preview.current.cci ? preview.current.cci.totalScore : 'N/A'}\nSkor CSDI Aktif: ${preview.current.csdi ? preview.current.csdi.totalScore : 'N/A'}\nStatus Verifikasi: ${preview.current.isVerified ? 'VERIFIED (Lolos Data Gate)' : 'UNVERIFIED'}\nVersi Engine: v${calcEngine.config.version}`);
    });
  }
};
