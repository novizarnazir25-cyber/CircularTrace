/**
 * CIRCULARTRACE - Master Application Coordinator & Router
 */

class ApplicationRouter {
  constructor() {
    this.currentView = 'landing';
    this.viewParams = {};
    this.mainContainer = null;
    this.headerContainer = null;
  }

  init() {
    this.mainContainer = document.getElementById('app-main-content');
    this.headerContainer = document.getElementById('app-header');

    // Subscribe to DB state updates
    window.CircularTraceDB.subscribe(() => {
      this.renderHeader();
      this.refreshCurrentView();
    });

    // Detect LAN IP for Mobile QR scanning
    fetch('/api/network-info')
      .then(res => res.json())
      .then(info => {
        window.CircularTraceNetwork = info;
        if (window.CircularTraceDB) {
          window.CircularTraceDB.migrateLegacyUrls();
        }
      })
      .catch(() => {
        window.CircularTraceNetwork = {
          lanIp: '192.168.14.78',
          port: 3000,
          lanUrl: 'http://192.168.14.78:3000'
        };
      });

    // Listen to browser forward/back buttons and hash changes
    window.addEventListener('hashchange', () => this.handleUrlRouting());
    window.addEventListener('popstate', () => this.handleUrlRouting());

    this.renderHeader();
    this.handleUrlRouting();
  }

  handleUrlRouting() {
    // 1. Check query parameters (?view=consumer-dpp&lotId=... or ?cup=...)
    const urlParams = new URLSearchParams(window.location.search);
    const queryView = urlParams.get('view');
    const queryLot = urlParams.get('lotId') || urlParams.get('lot');
    const queryCup = urlParams.get('cup') || urlParams.get('cupId');

    if (queryCup) {
      this.navigate('consumer-dpp', { lotId: queryCup, isCup: true }, false);
      return;
    }

    if (queryView) {
      if (queryView === 'cup' || (queryLot && queryLot.startsWith('CT-CUP'))) {
        this.navigate('consumer-dpp', { lotId: queryLot || 'CT-CUP-2026-000001', isCup: true }, false);
        return;
      }
      this.navigate(queryView, { lotId: queryLot }, false);
      return;
    }

    // 2. Check hash routing (#trace/CT-PK-2026-000001 or #cup/CT-CUP-2026-000001)
    const hash = (window.location.hash || '').replace(/^#\/?/, '').trim();
    if (hash) {
      if (hash.startsWith('cup/')) {
        const cup = decodeURIComponent(hash.split('/')[1] || 'CT-CUP-2026-000001');
        this.navigate('consumer-dpp', { lotId: cup, isCup: true }, false);
        return;
      }
      if (hash.startsWith('trace/') || hash.startsWith('coffee/')) {
        const lot = decodeURIComponent(hash.split('/')[1] || 'CT-PK-2026-000001');
        this.navigate('consumer-dpp', { lotId: lot }, false);
        return;
      }
      if (hash.startsWith('export/') || hash.startsWith('greenbean/')) {
        const lot = decodeURIComponent(hash.split('/')[1] || 'CT-GB-0001-SP');
        this.navigate('consumer-dpp', { lotId: lot, isExport: true }, false);
        return;
      }
      if (hash === 'dashboard') {
        this.navigate('dashboard', {}, false);
        return;
      }
      if (hash === 'consumer-dpp' || hash === 'green-bean-dpp' || hash === 'landing') {
        this.navigate(hash, { lotId: queryLot }, false);
        return;
      }
    }

    // Default view
    this.navigate('landing', {}, false);
  }

  navigate(viewName, params = {}, updateHistory = true) {
    this.currentView = viewName;
    this.viewParams = params;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (updateHistory) {
      if (viewName === 'consumer-dpp') {
        const lot = params.lotId || 'CT-PK-2026-000001';
        if (params.isCup || lot.startsWith('CT-CUP')) {
          window.location.hash = `cup/${encodeURIComponent(lot)}`;
        } else {
          window.location.hash = `trace/${encodeURIComponent(lot)}`;
        }
      } else if (viewName === 'green-bean-dpp' || viewName === 'export-dpp') {
        const lot = params.lotId || 'CT-GB-0001-SP';
        window.location.hash = `export/${encodeURIComponent(lot)}`;
      } else if (viewName === 'dashboard') {
        window.location.hash = 'dashboard';
      } else if (viewName === 'landing') {
        if (window.location.hash) {
          history.pushState("", document.title, window.location.pathname + window.location.search);
        }
      }
    }

    this.renderHeader();
    this.refreshCurrentView();
  }

  refreshCurrentView() {
    if (!this.mainContainer) return;
    this.mainContainer.innerHTML = '';

    switch (this.currentView) {
      case 'landing':
        window.LandingPageComponent.render(this.mainContainer);
        break;

      case 'consumer-dpp':
        window.ConsumerDPPComponent.render(this.mainContainer, this.viewParams);
        break;

      case 'green-bean-dpp':
      case 'export-dpp':
        window.GreenBeanDPPComponent.render(this.mainContainer, this.viewParams);
        break;

      case 'dashboard':
        this.renderRoleDashboard();
        break;

      default:
        window.LandingPageComponent.render(this.mainContainer);
        break;
    }

    if (window.lucide) window.lucide.createIcons();
  }

  renderRoleDashboard() {
    const db = window.CircularTraceDB;
    const user = db.getCurrentUser();

    if (!user) {
      window.AuthModal.open('login');
      return;
    }

    const wrapper = document.createElement('div');
    this.mainContainer.appendChild(wrapper);

    // Route according to user role
    switch (user.role) {
      case 'FARMER':
        window.FarmerModule.render(wrapper);
        break;
      case 'FARMER_VERIFIER':
      case 'PROCESSOR_VERIFIER':
      case 'WAREHOUSE_QA_VERIFIER':
      case 'ROASTERY_VERIFIER':
        window.VerifierModule.render(wrapper);
        break;
      case 'PROCESSOR':
        window.ProcessorModule.render(wrapper);
        break;
      case 'WAREHOUSE_EXPORTER':
        window.WarehouseModule.render(wrapper);
        break;
      case 'ROASTERY':
        window.RoasteryModule.render(wrapper);
        break;
      case 'CAFE_OWNER':
        window.CafeModule.render(wrapper);
        break;
      case 'PRINCIPAL_ADMIN':
        window.AdminModule.render(wrapper);
        break;
      default:
        window.FarmerModule.render(wrapper);
        break;
    }
  }

  renderHeader() {
    if (!this.headerContainer) return;
    const db = window.CircularTraceDB;
    const user = db.getCurrentUser();

    this.headerContainer.innerHTML = `
      <header class="glass-header sticky top-0 z-40">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex items-center justify-between h-16 gap-4">
            <!-- LOGO & BRAND -->
            <div class="flex items-center gap-3 cursor-pointer" onclick="window.AppRouter.navigate('landing')">
              <div class="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#2c1810] to-[#15803d] flex items-center justify-center text-white font-black text-xl shadow-md border border-white/20">
                <i data-lucide="shield-check" class="w-6 h-6 text-[#10b981]"></i>
              </div>
              <div>
                <span class="font-extrabold text-lg sm:text-xl tracking-tight text-[#2c1810] flex items-center gap-1">
                  CIRCULAR<span class="text-[#15803d]">TRACE</span>
                </span>
                <span class="text-[9px] uppercase tracking-widest text-[#78716c] font-bold block -mt-1">
                  Coffee Traceability & Circular DPP
                </span>
              </div>
            </div>

            <!-- PUBLIC NAVIGATION MENU -->
            <nav class="hidden md:flex items-center gap-5 text-xs font-semibold text-[#5c3822]">
              <button onclick="window.AppRouter.navigate('landing')" class="hover:text-[#15803d] transition ${this.currentView==='landing' ? 'text-[#15803d] font-bold' : ''}">
                Beranda
              </button>
              <button onclick="window.AppRouter.navigate('landing'); setTimeout(()=>{ document.getElementById('how-it-works-section')?.scrollIntoView({behavior:'smooth'}) }, 100);" class="hover:text-[#15803d] transition">
                Alur 5 Langkah
              </button>
              <button onclick="window.AppRouter.navigate('green-bean-dpp', { lotId: 'CT-GB-0001-SP' })" class="hover:text-[#15803d] transition flex items-center gap-1 ${this.currentView==='green-bean-dpp' ? 'text-[#15803d] font-bold' : ''}">
                <i data-lucide="package-check" class="w-3.5 h-3.5 text-[#15803d]"></i>
                <span>Know Your Green Bean</span>
              </button>
              <button onclick="window.AppRouter.navigate('consumer-dpp', { lotId: 'CT-PK-2026-000001' })" class="hover:text-[#15803d] transition flex items-center gap-1 ${this.currentView==='consumer-dpp' && !this.viewParams?.isCup ? 'text-[#15803d] font-bold' : ''}">
                <i data-lucide="package" class="w-3.5 h-3.5 text-[#d97706]"></i>
                <span>Kemasan Retail</span>
              </button>
              <button onclick="window.AppRouter.navigate('consumer-dpp', { lotId: 'CT-CUP-2026-000001', isCup: true })" class="hover:text-[#ea580c] transition flex items-center gap-1 ${this.viewParams?.isCup ? 'text-[#ea580c] font-bold' : ''}">
                <i data-lucide="coffee" class="w-3.5 h-3.5 text-[#ea580c]"></i>
                <span>Cerita Cup Kopi</span>
              </button>
            </nav>

            <!-- RIGHT ACTION BUTTONS & USER SESSION -->
            <div class="flex items-center gap-2 sm:gap-3">
              <!-- Global Trace Search Quick Button -->
              <button onclick="window.AppRouter.promptSearch()" class="p-2 rounded-xl text-[#5c3822] hover:bg-[#f7f1ec] transition" title="Cari Lot Traceability">
                <i data-lucide="search" class="w-4 h-4"></i>
              </button>

              ${user ? `
                <!-- Logged In User Pill -->
                <div class="flex items-center gap-2 bg-[#fcfaf8] border border-[#d6cebf] rounded-2xl p-1 sm:pr-3">
                  <button onclick="window.AppRouter.navigate('dashboard')" class="flex items-center gap-2 text-left">
                    <div class="w-7 h-7 rounded-xl bg-[#2c1810] text-[#10b981] flex items-center justify-center text-xs font-bold font-mono">
                      ${user.role.substring(0, 2)}
                    </div>
                    <div class="hidden sm:block">
                      <span class="text-xs font-bold text-[#2c1810] block leading-none truncate max-w-[120px]">${user.fullName}</span>
                      <span class="text-[10px] text-[#78716c] font-mono leading-none">${user.role}</span>
                    </div>
                  </button>

                  <button onclick="window.AuthModal.open('login')" class="text-[11px] font-semibold text-[#2563eb] hover:underline px-1.5 py-0.5 rounded bg-white border border-[#ece7e1]" title="Ganti Peran Pengguna">
                    Switch
                  </button>

                  <button onclick="window.CircularTraceDB.logout(); window.AppRouter.navigate('landing')" class="text-[#78716c] hover:text-[#dc2626] transition p-1" title="Keluar">
                    <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
                  </button>
                </div>

                <button onclick="window.AppRouter.navigate('dashboard')" class="hidden sm:flex px-3.5 py-2 bg-[#15803d] hover:bg-[#166534] text-white font-bold text-xs rounded-xl transition items-center gap-1.5 shadow">
                  <i data-lucide="layout-dashboard" class="w-3.5 h-3.5"></i>
                  <span>Dashboard</span>
                </button>
              ` : `
                <button onclick="window.AuthModal.open('login')" class="px-4 py-2 bg-[#2c1810] hover:bg-[#3d2314] text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow">
                  <i data-lucide="log-in" class="w-3.5 h-3.5"></i>
                  <span>Masuk Portal</span>
                </button>
              `}
            </div>
          </div>
        </div>
      </header>
    `;

    if (window.lucide) window.lucide.createIcons();
  }

  promptSearch() {
    const lotId = prompt('Masukkan Traceability Lot ID (contoh: CT-GB-0001-SP untuk Green Bean Ekspor, atau CT-PK-2026-000001 untuk Kemasan Konsumen):', 'CT-GB-0001-SP');
    if (lotId) {
      const clean = lotId.trim().toUpperCase();
      if (clean.includes('GB') || clean.includes('SP')) {
        this.navigate('green-bean-dpp', { lotId: lotId.trim() });
      } else {
        this.navigate('consumer-dpp', { lotId: lotId.trim() });
      }
    }
  }
}

window.AppRouter = new ApplicationRouter();

// Auto-boot on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  window.AppRouter.init();
});
