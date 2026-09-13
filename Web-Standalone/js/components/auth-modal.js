/**
 * CIRCULARTRACE - Authentication & RBAC Switcher Component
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
    const orgs = db.data.organizations || [];

    modal.innerHTML = `
      <div class="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-[#e5e0d8] modal-card">
        <!-- HEADER -->
        <div class="bg-gradient-to-r from-[#2c1810] to-[#3d2314] px-6 py-5 text-white flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-[#10b981]">
              <i data-lucide="shield-check" class="w-6 h-6"></i>
            </div>
            <div>
              <h3 class="font-bold text-lg text-white">CircularTrace Portal</h3>
              <p class="text-xs text-[#d6cebf]">Role-Based Access Control (RBAC)</p>
            </div>
          </div>
          <button id="btn-close-auth" class="text-white/60 hover:text-white transition">
            <i data-lucide="x" class="w-6 h-6"></i>
          </button>
        </div>

        <!-- QUICK 1-CLICK ROLE SWITCHER (FOR EVALUATION & SPEED) -->
        <div class="bg-[#fcfaf8] p-4 border-b border-[#ece7e1]">
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs font-bold uppercase tracking-wider text-[#7c4d32] flex items-center gap-1.5">
              <i data-lucide="zap" class="w-3.5 h-3.5 text-[#d97706]"></i>
              <span>Demo Quick Login (Pilih Peran):</span>
            </span>
            <span class="text-[11px] text-[#78716c]">Tanpa ketik kata sandi</span>
          </div>
          <div class="grid grid-cols-3 gap-2">
            <button class="btn-quick-role px-2 py-1.5 bg-white hover:bg-[#f0fdf4] hover:border-[#15803d] border border-[#e5e0d8] rounded-lg text-xs font-medium text-[#2c1810] text-left transition flex items-center gap-1.5" data-role="FARMER">
              <i data-lucide="sprout" class="w-3.5 h-3.5 text-[#15803d]"></i>
              <span class="truncate">Petani</span>
            </button>
            <button class="btn-quick-role px-2 py-1.5 bg-white hover:bg-[#fef3c7] hover:border-[#d97706] border border-[#e5e0d8] rounded-lg text-xs font-medium text-[#2c1810] text-left transition flex items-center gap-1.5" data-role="FARMER_VERIFIER">
              <i data-lucide="clipboard-check" class="w-3.5 h-3.5 text-[#d97706]"></i>
              <span class="truncate">Verif. Petani</span>
            </button>
            <button class="btn-quick-role px-2 py-1.5 bg-white hover:bg-[#eff6ff] hover:border-[#2563eb] border border-[#e5e0d8] rounded-lg text-xs font-medium text-[#2c1810] text-left transition flex items-center gap-1.5" data-role="PROCESSOR">
              <i data-lucide="factory" class="w-3.5 h-3.5 text-[#2563eb]"></i>
              <span class="truncate">Processor</span>
            </button>
            <button class="btn-quick-role px-2 py-1.5 bg-white hover:bg-[#f3e8ff] hover:border-[#9333ea] border border-[#e5e0d8] rounded-lg text-xs font-medium text-[#2c1810] text-left transition flex items-center gap-1.5" data-role="PROCESSOR_VERIFIER">
              <i data-lucide="shield-alert" class="w-3.5 h-3.5 text-[#9333ea]"></i>
              <span class="truncate">Verif. Processor</span>
            </button>
            <button class="btn-quick-role px-2 py-1.5 bg-white hover:bg-[#fef2f2] hover:border-[#dc2626] border border-[#e5e0d8] rounded-lg text-xs font-medium text-[#2c1810] text-left transition flex items-center gap-1.5" data-role="WAREHOUSE_EXPORTER">
              <i data-lucide="warehouse" class="w-3.5 h-3.5 text-[#dc2626]"></i>
              <span class="truncate">Gudang / Ekspor</span>
            </button>
            <button class="btn-quick-role px-2 py-1.5 bg-white hover:bg-[#e0e7ff] hover:border-[#4f46e5] border border-[#e5e0d8] rounded-lg text-xs font-medium text-[#2c1810] text-left transition flex items-center gap-1.5" data-role="WAREHOUSE_QA_VERIFIER">
              <i data-lucide="file-check-2" class="w-3.5 h-3.5 text-[#4f46e5]"></i>
              <span class="truncate">QA Gudang</span>
            </button>
            <button class="btn-quick-role px-2 py-1.5 bg-white hover:bg-[#fdf2f8] hover:border-[#db2777] border border-[#e5e0d8] rounded-lg text-xs font-medium text-[#2c1810] text-left transition flex items-center gap-1.5" data-role="ROASTERY">
              <i data-lucide="flame" class="w-3.5 h-3.5 text-[#db2777]"></i>
              <span class="truncate">Roastery</span>
            </button>
            <button class="btn-quick-role px-2 py-1.5 bg-white hover:bg-[#ecfdf5] hover:border-[#059669] border border-[#e5e0d8] rounded-lg text-xs font-medium text-[#2c1810] text-left transition flex items-center gap-1.5" data-role="ROASTERY_VERIFIER">
              <i data-lucide="award" class="w-3.5 h-3.5 text-[#059669]"></i>
              <span class="truncate">Verif. Roastery</span>
            </button>
            <button class="btn-quick-role px-2 py-1.5 bg-[#f7f1ec] hover:bg-[#2c1810] hover:text-white border border-[#d6cebf] rounded-lg text-xs font-bold text-[#2c1810] text-left transition flex items-center gap-1.5" data-role="PRINCIPAL_ADMIN">
              <i data-lucide="crown" class="w-3.5 h-3.5 text-[#d97706]"></i>
              <span class="truncate">Principal Admin</span>
            </button>
          </div>
        </div>

        <!-- TABS (LOGIN VS REGISTER) -->
        <div class="px-6 pt-4">
          <div class="flex border-b border-[#ece7e1]">
            <button id="tab-btn-login" class="pb-3 px-4 font-semibold text-sm transition ${this.activeTab === 'login' ? 'text-[#2c1810] border-b-2 border-[#2c1810]' : 'text-[#78716c] hover:text-[#2c1810]'}">
              Masuk Akun
            </button>
            <button id="tab-btn-register" class="pb-3 px-4 font-semibold text-sm transition ${this.activeTab === 'register' ? 'text-[#2c1810] border-b-2 border-[#2c1810]' : 'text-[#78716c] hover:text-[#2c1810]'}">
              Registrasi Stakeholder Baru
            </button>
          </div>
        </div>

        <!-- BODY FORMS -->
        <div class="p-6">
          ${this.activeTab === 'login' ? `
            <form id="form-login" class="space-y-4">
              <div>
                <label class="block text-xs font-bold text-[#5c3822] uppercase tracking-wider mb-1">Email Stakeholder</label>
                <input 
                  id="login-email" 
                  type="email" 
                  required 
                  class="w-full px-3.5 py-2.5 rounded-xl border border-[#d6cebf] bg-[#fcfaf8] text-sm focus:outline-none focus:border-[#2c1810]" 
                  value="admin@circulartrace.id"
                />
              </div>
              <div>
                <label class="block text-xs font-bold text-[#5c3822] uppercase tracking-wider mb-1">Kata Sandi</label>
                <input 
                  id="login-password" 
                  type="password" 
                  required 
                  class="w-full px-3.5 py-2.5 rounded-xl border border-[#d6cebf] bg-[#fcfaf8] text-sm focus:outline-none focus:border-[#2c1810]" 
                  value="password123"
                />
              </div>
              <div class="flex items-center justify-between text-xs text-[#78716c]">
                <label class="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked class="rounded text-[#15803d]" />
                  <span>Ingat sesi saya</span>
                </label>
                <a href="#" class="text-[#15803d] hover:underline" onclick="alert('Link reset kata sandi dikirim ke email terdaftar.')">Lupa Kata Sandi?</a>
              </div>
              <button type="submit" class="w-full py-3 bg-[#2c1810] hover:bg-[#3d2314] text-white font-bold text-sm rounded-xl transition shadow">
                Masuk ke Dashboard
              </button>
            </form>
          ` : `
            <form id="form-register" class="space-y-3">
              <div>
                <label class="block text-xs font-bold text-[#5c3822] uppercase tracking-wider mb-1">Nama Lengkap PIC</label>
                <input id="reg-name" type="text" required class="w-full px-3.5 py-2 rounded-xl border border-[#d6cebf] bg-[#fcfaf8] text-sm" placeholder="Contoh: Rahmat Hidayat" />
              </div>
              <div>
                <label class="block text-xs font-bold text-[#5c3822] uppercase tracking-wider mb-1">Email Resmi</label>
                <input id="reg-email" type="email" required class="w-full px-3.5 py-2 rounded-xl border border-[#d6cebf] bg-[#fcfaf8] text-sm" placeholder="rahmat@koperasikopi.id" />
              </div>
              <div>
                <label class="block text-xs font-bold text-[#5c3822] uppercase tracking-wider mb-1">Pilih Peran Stakeholder</label>
                <select id="reg-role" class="w-full px-3.5 py-2 rounded-xl border border-[#d6cebf] bg-[#fcfaf8] text-sm">
                  <option value="FARMER">1. Farmer / Petani</option>
                  <option value="FARMER_VERIFIER">2. Farmer Verifier / Verifikator Petani</option>
                  <option value="PROCESSOR">3. Processor / Pengolah Ceri</option>
                  <option value="PROCESSOR_VERIFIER">4. Processor Verifier / Verifikator Pengolah</option>
                  <option value="WAREHOUSE_EXPORTER">5. Warehouse / Eksportir Green Bean</option>
                  <option value="WAREHOUSE_QA_VERIFIER">6. Warehouse QA Verifier</option>
                  <option value="ROASTERY">7. Roastery / Sangrai Kopi</option>
                  <option value="ROASTERY_VERIFIER">8. Roastery Verifier</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold text-[#5c3822] uppercase tracking-wider mb-1">Organisasi / Koperasi Terkait</label>
                <select id="reg-org" class="w-full px-3.5 py-2 rounded-xl border border-[#d6cebf] bg-[#fcfaf8] text-sm">
                  ${orgs.map(o => `<option value="${o.id}">${o.name} (${o.type})</option>`).join('')}
                </select>
              </div>
              <div class="p-2.5 rounded-xl bg-[#fffbeb] border border-[#fde68a] text-xs text-[#92400e] flex items-start gap-2">
                <i data-lucide="info" class="w-4 h-4 flex-shrink-0 mt-0.5"></i>
                <span>Akun baru akan berstatus <em>Pending Activation</em> sampai disetujui Principal Admin.</span>
              </div>
              <button type="submit" class="w-full py-2.5 bg-[#15803d] hover:bg-[#166534] text-white font-bold text-sm rounded-xl transition shadow">
                Kirim Pendaftaran
              </button>
            </form>
          `}
        </div>
      </div>
    `;

    // Event listeners
    document.getElementById('btn-close-auth')?.addEventListener('click', () => this.close());

    document.getElementById('tab-btn-login')?.addEventListener('click', () => {
      this.activeTab = 'login';
      this.renderModal(modal);
    });

    document.getElementById('tab-btn-register')?.addEventListener('click', () => {
      this.activeTab = 'register';
      this.renderModal(modal);
    });

    // Quick role buttons
    modal.querySelectorAll('.btn-quick-role').forEach(btn => {
      btn.addEventListener('click', () => {
        const role = btn.getAttribute('data-role');
        const targetUser = users.find(u => u.role === role);
        if (targetUser) {
          db.setCurrentUser(targetUser);
          this.close();
          window.AppRouter.navigate('dashboard');
        }
      });
    });

    // Login form submit
    document.getElementById('form-login')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value;
      const pass = document.getElementById('login-password').value;
      const res = db.login(email, pass);
      if (res.success) {
        this.close();
        window.AppRouter.navigate('dashboard');
      } else {
        alert(res.message);
      }
    });

    // Register form submit
    document.getElementById('form-register')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('reg-name').value;
      const email = document.getElementById('reg-email').value;
      const role = document.getElementById('reg-role').value;
      const orgId = document.getElementById('reg-org').value;

      const res = db.registerUser({ fullName: name, email, role, organizationId: orgId });
      if (res.success) {
        alert(`Registrasi berhasil!\nAkun atas nama ${name} (${role}) telah didaftarkan. Harap tunggu persetujuan Principal Admin.`);
        this.activeTab = 'login';
        this.renderModal(modal);
      } else {
        alert(res.message);
      }
    });

    if (window.lucide) window.lucide.createIcons();
  }
};
