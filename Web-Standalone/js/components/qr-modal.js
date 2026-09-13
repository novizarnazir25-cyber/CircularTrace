/**
 * CIRCULARTRACE - Dynamic QR Passport Modal Component
 * Renders Export B2B QR or Consumer B2C QR with instant simulation & download
 */

window.QrModal = {
  open(lotNumber, type = 'CONSUMER') {
    let modal = document.getElementById('qr-passport-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'qr-passport-modal';
      modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 modal-overlay';
      document.body.appendChild(modal);
    }
    this.renderModal(modal, lotNumber, type);
    modal.classList.remove('hidden');
  },

  close() {
    const modal = document.getElementById('qr-passport-modal');
    if (modal) modal.classList.add('hidden');
  },

  renderModal(modal, lotNumber, type) {
    const isExport = type === 'EXPORT';
    const title = isExport ? 'Export Traceability QR (B2B)' : 'Consumer Traceability QR (B2C)';
    const db = window.CircularTraceDB;
    const publicUrl = db
      ? db.generateQrUrl(lotNumber, isExport ? 'EXPORT' : (lotNumber.startsWith('CT-CUP') ? 'CUP' : 'CONSUMER'))
      : `http://192.168.14.78:3000/#${isExport ? 'export' : (lotNumber.startsWith('CT-CUP') ? 'cup' : 'trace')}/${encodeURIComponent(lotNumber)}`;

    modal.innerHTML = `
      <div id="qr-print-area" class="bg-white rounded-3xl shadow-2xl max-w-sm w-full overflow-hidden border border-[#e5e0d8] modal-card text-center">
        <!-- HEADER -->
        <div class="bg-gradient-to-r from-[#2c1810] to-[#3d2314] px-6 py-4 text-white flex items-center justify-between">
          <div class="flex items-center gap-2 text-left">
            <i data-lucide="qr-code" class="w-5 h-5 text-[#10b981]"></i>
            <div>
              <h3 class="font-bold text-sm text-white">${title}</h3>
              <p class="text-[10px] text-[#d6cebf]">Digital Product Passport</p>
            </div>
          </div>
          <button id="btn-close-qr-modal" class="text-white/60 hover:text-white transition">
            <i data-lucide="x" class="w-5 h-5"></i>
          </button>
        </div>

        <!-- BODY & QR DISPLAY -->
        <div class="p-6 space-y-4">
          <div class="space-y-1">
            <span class="text-[11px] uppercase tracking-wider text-[#78716c] font-bold">Unique Lot Identifier</span>
            <div class="font-mono font-bold text-base text-[#2c1810]">${lotNumber}</div>
          </div>

          <!-- QR Canvas Container -->
          <div class="flex justify-center py-2">
            <div id="qr-canvas-holder" class="p-3 bg-white border-2 border-[#2c1810] rounded-2xl shadow-sm inline-block">
              <!-- QRCode generated here -->
            </div>
          </div>

          <div class="p-2.5 bg-[#fcfaf8] rounded-xl border border-[#ece7e1] text-[11px] font-mono text-[#5c3822] break-all">
            ${publicUrl}
          </div>

          <p class="text-xs text-[#78716c]">
            ${isExport 
              ? 'QR ini memuat sertifikat keabsahan mutu ekspor, COO, fitosanitari, dan sirkularitas untuk buyer internasional.' 
              : 'QR ini ditempelkan pada kemasan retail. Konsumen cukup mengarahkan kamera HP untuk membuka paspor kopi.'}
          </p>

          <div class="pt-2 flex flex-col gap-2">
            <button id="btn-simulate-scan" class="w-full py-2.5 bg-[#15803d] hover:bg-[#166534] text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow">
              <i data-lucide="scan" class="w-4 h-4"></i>
              <span>Simulasikan Scan Konsumen (Buka DPP)</span>
            </button>
            <button id="btn-print-qr" class="w-full py-2 bg-white hover:bg-[#f7f1ec] text-[#2c1810] font-semibold text-xs rounded-xl border border-[#d6cebf] transition flex items-center justify-center gap-2">
              <i data-lucide="printer" class="w-3.5 h-3.5"></i>
              <span>Cetak Stiker Label QR</span>
            </button>
          </div>
        </div>
      </div>
    `;

    // Generate QR using QRCode library or fallback SVG
    setTimeout(() => {
      const holder = document.getElementById('qr-canvas-holder');
      if (holder) {
        holder.innerHTML = '';
        if (window.QRCode) {
          new QRCode(holder, {
            text: publicUrl,
            width: 170,
            height: 170,
            colorDark: "#2c1810",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
          });
        } else {
          // Robust fallback SVG QR matrix
          holder.innerHTML = `
            <svg class="w-40 h-40" viewBox="0 0 100 100" fill="#2c1810">
              <rect width="100" height="100" fill="white" />
              <!-- Finder patterns -->
              <rect x="10" y="10" width="25" height="25" fill="#2c1810" />
              <rect x="14" y="14" width="17" height="17" fill="white" />
              <rect x="18" y="18" width="9" height="9" fill="#2c1810" />

              <rect x="65" y="10" width="25" height="25" fill="#2c1810" />
              <rect x="69" y="14" width="17" height="17" fill="white" />
              <rect x="73" y="18" width="9" height="9" fill="#2c1810" />

              <rect x="10" y="65" width="25" height="25" fill="#2c1810" />
              <rect x="14" y="69" width="17" height="17" fill="white" />
              <rect x="18" y="73" width="9" height="9" fill="#2c1810" />

              <!-- Data dots -->
              <rect x="42" y="12" width="6" height="6" fill="#2c1810" />
              <rect x="52" y="12" width="6" height="6" fill="#2c1810" />
              <rect x="42" y="24" width="6" height="6" fill="#2c1810" />
              <rect x="42" y="45" width="16" height="16" fill="#15803d" />
              <rect x="65" y="45" width="8" height="8" fill="#2c1810" />
              <rect x="78" y="55" width="8" height="8" fill="#2c1810" />
              <rect x="65" y="75" width="8" height="8" fill="#2c1810" />
              <rect x="45" y="75" width="8" height="8" fill="#2c1810" />
            </svg>
          `;
        }
      }
    }, 100);

    // Listeners
    document.getElementById('btn-close-qr-modal')?.addEventListener('click', () => this.close());
    document.getElementById('btn-simulate-scan')?.addEventListener('click', () => {
      this.close();
      if (lotNumber.startsWith('CT-CUP')) {
        window.AppRouter.navigate('consumer-dpp', { lotId: lotNumber, isCup: true });
      } else if (isExport || lotNumber.startsWith('CT-GB')) {
        window.AppRouter.navigate('green-bean-dpp', { lotId: lotNumber });
      } else {
        window.AppRouter.navigate('consumer-dpp', { lotId: lotNumber });
      }
    });
    document.getElementById('btn-print-qr')?.addEventListener('click', () => {
      window.print();
    });

    if (window.lucide) window.lucide.createIcons();
  }
};
