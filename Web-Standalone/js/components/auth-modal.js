/**
 * CIRCULARTRACE - Authentication & 4-Tier Multi-User RBAC Switcher
 */

window.AuthModal = {
  activeTab: 'login',

  open(tab = 'login') {
    this.activeTab = tab;
    let modal = document.getElementById('auth-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'auth-modal';
      modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 modal-overlay';
      document.body.appendChild(modal);
    }
    this.renderModal(modal);
    modal.classList.remove('hidden');
  },

  close() {
    const modal = document.getElementById('auth-modal');
    if (modal) modal.classList.add('hidden');
  },

  renderModal(modal) {
    const db = window.CircularTraceDB;
    const users = db.data.users || [];

    modal.innerHTML = `
      <div class="bg-white rounded-3xl shadow-2xl max-w-xl w-full overflow-hidden border border-[#e5e0d8] modal-card max-h-[90vh] flex flex-col">
        <!-- HEADER -->
        <div class="bg-gradient-to-r from-[#2c1810] to-[#3d2314] px-6 py-5 text-white flex items-center justify-between flex-shrink-0">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-[#10b981]">
              <i data-lucide="shield-check" class="w-6 h-6"></i>
            </div>
            <div>
              <h3 class="font-bold text-lg text-white">CircularTrace Portal</h3>
              <p class="text-xs text-[#d6cebf]">Hirarki 4-Tier Rapi & Multi-User RBAC</p>
            </div>
          </div>
          <button id="btn-close-auth" class="text-white/60 hover:text-white transition">
            <i data-lucide="x" class="w-6 h-6"></i>
          </button>
        </div>

        <!-- QUICK 1-CLICK MULTI-USER ROLE SWITCHER (ORGANIZED BY TIER) -->
        <div class="bg-[#fcfaf8] p-5 border-b border-[#ece7e1] overflow-y-auto space-y-4">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold uppercase tracking-wider text-[#7c4d32] flex items-center gap-1.5">
              <i data-lucide="zap" class="w-4 h-4 text-[#d97706]"></i>
              <span>Pilih Akun Pengguna (Simulasi Multi-User per Tier):</span>
            </span>
            <span class="text-[10px] text-[#15803d] font-bold bg-[#f0fdf4] px-2 py-0.5 rounded border border-[#bbf7d0]">1-Click Login</span>
          </div>

          <!-- TIER 1: PETANI -->
          <div class="space-y-1.5">
            <span class="text-[10px] font-bold uppercase tracking-wider text-[#15803d] flex items-center gap-1">
              <span>🌿 Tier 1: Petani Kopi (Kebun & Panen Ceri)</span>
            </span>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button class="btn-quick-user p-2.5 bg-white hover:bg-[#f0fdf4] border border-[#d6cebf] hover:border-[#15803d] rounded-xl text-left transition text-xs shadow-sm" data-user-id="usr-farmer-budi">
                <div class="font-bold text-[#2c1810]">Pak Budi Santoso</div>
                <div class="text-[10px] text-[#78716c]">Solok (1.450 mdpl)</div>
              </button>
              <button class="btn-quick-user p-2.5 bg-white hover:bg-[#f0fdf4] border border-[#d6cebf] hover:border-[#15803d] rounded-xl text-left transition text-xs shadow-sm" data-user-id="usr-farmer-wayan">
                <div class="font-bold text-[#2c1810]">Pak Wayan Sudarta</div>
                <div class="text-[10px] text-[#78716c]">Bali (1.300 mdpl)</div>
              </button>
              <button class="btn-quick-user p-2.5 bg-white hover:bg-[#f0fdf4] border border-[#d6cebf] hover:border-[#15803d] rounded-xl text-left transition text-xs shadow-sm" data-user-id="usr-farmer-aman">
                <div class="font-bold text-[#2c1810]">Aman Gayo</div>
                <div class="text-[10px] text-[#78716c]">Aceh (1.550 mdpl)</div>
              </button>
            </div>
          </div>

          <!-- TIER 2: PENGOLAH -->
          <div class="space-y-1.5">
            <span class="text-[10px] font-bold uppercase tracking-wider text-[#2563eb] flex items-center gap-1">
              <span>🏭 Tier 2: Pengolah Kopi (Wet & Dry Mill & Green Bean)</span>
            </span>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button class="btn-quick-user p-2.5 bg-white hover:bg-[#eff6ff] border border-[#d6cebf] hover:border-[#2563eb] rounded-xl text-left transition text-xs shadow-sm" data-user-id="usr-proc-solok">
                <div class="font-bold text-[#2c1810]">Ir. Doni Pratama</div>
                <div class="text-[10px] text-[#78716c]">Koperasi Solok Radjo Mandiri</div>
              </button>
              <button class="btn-quick-user p-2.5 bg-white hover:bg-[#eff6ff] border border-[#d6cebf] hover:border-[#2563eb] rounded-xl text-left transition text-xs shadow-sm" data-user-id="usr-proc-gayo">
                <div class="font-bold text-[#2c1810]">Tengku Malik</div>
                <div class="text-[10px] text-[#78716c]">CV Gayo Highland Wet Mill</div>
              </button>
            </div>
          </div>

          <!-- TIER 3: ROASTERY -->
          <div class="space-y-1.5">
            <span class="text-[10px] font-bold uppercase tracking-wider text-[#db2777] flex items-center gap-1">
              <span>🔥 Tier 3: Roaster (Sangrai & Packaging)</span>
            </span>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button class="btn-quick-user p-2.5 bg-white hover:bg-[#fdf2f8] border border-[#d6cebf] hover:border-[#db2777] rounded-xl text-left transition text-xs shadow-sm" data-user-id="usr-roast-senja">
                <div class="font-bold text-[#2c1810]">Arif Hidayat</div>
                <div class="text-[10px] text-[#78716c]">Senja Roasting Lab Jakarta</div>
              </button>
              <button class="btn-quick-user p-2.5 bg-white hover:bg-[#fdf2f8] border border-[#d6cebf] hover:border-[#db2777] rounded-xl text-left transition text-xs shadow-sm" data-user-id="usr-roast-kencana">
                <div class="font-bold text-[#2c1810]">Hendra Gunawan</div>
                <div class="text-[10px] text-[#78716c]">Kencana Craft Roastery Surabaya</div>
              </button>
            </div>
          </div>

          <!-- TIER 4: PEMILIK KAFE & BARISTA -->
          <div class="space-y-1.5">
            <span class="text-[10px] font-bold uppercase tracking-wider text-[#ea580c] flex items-center gap-1">
              <span>☕ Tier 4: Pemilik Kafe & Barista (Menu Seduh & QR Cup)</span>
            </span>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button class="btn-quick-user p-2.5 bg-white hover:bg-[#fff7ed] border border-[#d6cebf] hover:border-[#ea580c] rounded-xl text-left transition text-xs shadow-sm" data-user-id="usr-cafe-sudut">
                <div class="font-bold text-[#2c1810]">Reza Fahmi</div>
                <div class="text-[10px] text-[#78716c]">Cafe Sudut Temu Jakarta</div>
              </button>
              <button class="btn-quick-user p-2.5 bg-white hover:bg-[#fff7ed] border border-[#d6cebf] hover:border-[#ea580c] rounded-xl text-left transition text-xs shadow-sm" data-user-id="usr-cafe-selasar">
                <div class="font-bold text-[#2c1810]">Dinda Kirana</div>
                <div class="text-[10px] text-[#78716c]">Kopi Selasar Bandung</div>
              </button>
            </div>
          </div>

          <!-- TIER 0: PRINCIPAL ADMIN -->
          <div class="pt-2 border-t border-[#ece7e1] flex items-center justify-between">
            <button class="btn-quick-user px-4 py-2 bg-[#2c1810] hover:bg-[#1a0f0a] text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow" data-user-id="usr-admin">
              <i data-lucide="crown" class="w-3.5 h-3.5 text-[#facc15]"></i>
              <span>Super Admin / Auditor Sistem</span>
            </button>
            <button onclick="window.AppRouter.navigate('consumer-dpp', { lotId: 'CT-CUP-2026-000001', isCup: true }); window.AuthModal.close();" class="px-4 py-2 bg-[#ea580c] hover:bg-[#c2410c] text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow">
              <i data-lucide="coffee" class="w-3.5 h-3.5"></i>
              <span>Simulasi Scan Cup Konsumen</span>
            </button>
          </div>
        </div>
      </div>
    `;

    this.bindEvents(modal);
    if (window.lucide) window.lucide.createIcons();
  },

  bindEvents(modal) {
    modal.querySelector('#btn-close-auth')?.addEventListener('click', () => {
      this.close();
    });

    modal.querySelectorAll('.btn-quick-user').forEach(btn => {
      btn.addEventListener('click', () => {
        const userId = btn.getAttribute('data-user-id');
        const db = window.CircularTraceDB;
        const targetUser = (db.data.users || []).find(u => u.id === userId);
        if (targetUser) {
          db.setCurrentUser(targetUser);
          this.close();
          window.AppRouter.navigate('dashboard');
        }
      });
    });
  }
};
