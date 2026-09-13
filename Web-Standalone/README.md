# CIRCULARTRACE
## Blockchain-Based Coffee Traceability & Circular Economy Platform

> **Core Philosophy**: *"Simple outside, powerful inside."*  
> **Workflow**: **Select Lot → Record Activity → Calculate → Verify → Publish QR**

---

### 🚀 Cara Menjalankan Aplikasi
Aplikasi ini dirancang *zero-dependency* dan siap langsung digunakan di komputer Anda:
1. Buka folder: `C:\Users\ASUS\Desktop\CircularTrace`
2. Klik dua kali berkas **`index.html`** untuk membukanya di browser apa saja (Google Chrome, Microsoft Edge, Firefox, Brave).
3. Aplikasi akan langsung memuat data demo end-to-end Kopi Arabika Solok Sumatera Barat lengkap dari kebun hingga kemasan retail konsumen.

---

### 🌟 Fitur & Modul Utama

1. **Lot-Based Traceability & Genealogy Model**:
   - Menjaga rantai silsilah: *Ceri Panen Petani (CT-CH-2026-000001)* → *Green Bean Honey (CT-GB-2026-000001)* → *Specialty Allocation (CT-GB-0001-SP)* → *Roasted Beans (CT-RB-2026-0001)* → *Packaged Retail (CT-PK-2026-000001)*.
   - Silsilah tidak pernah terputus sepanjang rantai pasok.

2. **Decoupled Calculation Engine (CCI & CSDI)**:
   - **Coffee Circularity Index (CCI)**: Mengukur rasio valorisasi limbah (pulp ke cascara, IPAL, pupuk kompos hayati, solar dome).
   - **Coffee Sustainable Development Index (CSDI)**: Mengukur pilar ESG (Environmental, Economic, Social).
   - **Modular & Configurable**: Indikator, bobot, dan formula ditempatkan di `js/engines/cci-engine.js` dan `js/engines/csdi-engine.js`. Anda dapat mengubah bobot secara interaktif melalui dashboard Principal Admin untuk keperluan riset ilmiah tanpa merombak aplikasi utama.

3. **Material Balance & Mass Flow Engine**:
   - Menghitung neraca massa: `Input = Product + By-products + Waste + Process Loss`.
   - Memberikan peringatan otomatis (*anomaly warning*) jika rendemen green bean atau alokasi mutu tidak seimbang.

4. **Multi-Stakeholder Verification Hub**:
   - Status 4 tahap berjenjang: 🟠 **RECORDED** → 🟢 **VERIFIED** → 🔵 **PUBLISHED** (atau 🔴 **REVISI**).
   - Pengujian Brix (°Bx), audit dokumen serah terima BAST, sertifikat mutu SCA, COO, dan fitosanitari.

5. **Blockchain Trust Layer (Off-Chain Data + On-Chain Anchoring)**:
   - Menghasilkan SHA-256 event hash, tanda tangan digital verifier, dan Merkle tree block chaining.
   - Tanpa membebani pengguna dengan istilah teknis blockchain yang rumit di UI depan.

6. **Dua Tingkat QR Traceability**:
   - **Export Traceability QR (B2B)**: Diterbitkan setelah audit QA Gudang untuk eksportir dan buyer internasional.
   - **Consumer QR (Digital Product Passport / B2C)**: Ditempel pada kemasan kopi retail, menampilkan profil kebun, silsilah proses, skor sensori cupping (86.50 SCA), indeks CCI & CSDI, dan bukti blockchain.

---

### 👥 9 Peran Stakeholder & Quick Switcher
Gunakan tombol **"Switch"** atau **"Demo Quick Login"** pada modal autentikasi untuk beralih peran dalam 1 detik:
1. **Farmer (Petani)**: Lahan kebun, polygon GPS (Leaflet / OSM), dan pencatatan panen ceri.
2. **Farmer Verifier**: Uji refraktometer Brix (21.5 °Bx) dan verifikasi BAST.
3. **Processor (Pengolah)**: Batch pengolahan (Honey, Natural, Washed, dll.), pencatatan limbah dan valorisasi cascara/kompos.
4. **Processor Verifier**: Audit neraca massa dan pengesahan valorisasi sirkular.
5. **Warehouse / Exporter**: Alokasi mutu (Specialty, Low Grade, Reject) dan vault dokumen ekspor (COO, Phyto, BL).
6. **Warehouse QA Verifier**: Audit mutu fisik dan penerbitan *Export Traceability QR*.
7. **Roastery**: Parameter sangrai (Giesen W6A, suhu charge, roast level), evaluasi cupping sensori, dan kemasan retail.
8. **Roastery Verifier**: Audit sensori SCA dan penerbitan *Consumer Passport QR*.
9. **Principal Admin**: Manajemen multi-tenant organisasi, kontrak, audit trail, blockchain inspector, dan konfigurasi bobot formula riset CCI/CSDI.

---

### 📂 Struktur Berkas Proyek
```
C:\Users\ASUS\Desktop\CircularTrace\
├── index.html                   # Master Single-Page Portal
├── README.md                    # Dokumentasi & Panduan Penggunaan
├── css/
│   └── styles.css               # Design System (Warm Coffee + Forest Green + High Contrast)
├── js/
│   ├── app.js                   # Application Coordinator & Router
│   ├── engines/
│   │   ├── blockchain-ledger.js # SHA-256 Cryptographic Ledger & Merkle Chaining
│   │   ├── mass-balance.js      # Material Balance & Yield Validator
│   │   ├── cci-engine.js        # Decoupled Coffee Circularity Index Engine
│   │   └── csdi-engine.js       # Decoupled Coffee Sustainable Development Index Engine
│   ├── store/
│   │   ├── seed-data.js         # End-to-end dataset Kopi Arabika Solok
│   │   └── database.js          # Relational State Manager & LocalStorage ORM
│   └── components/
│       ├── landing-page.js      # Public Landing Page & Trace Search
│       ├── auth-modal.js        # RBAC Login & One-Click Role Switcher
│       ├── farmer-module.js     # Farm Polygon & Harvest Logger
│       ├── processor-module.js  # Post-harvest & Waste Valorization
│       ├── warehouse-module.js  # Quality Grading & Export Documents
│       ├── roastery-module.js   # Roasting Batch, Cupping & Packaging
│       ├── verifier-module.js   # Multi-Gate Verification Hub
│       ├── admin-module.js      # Governance & Research Weight Sliders
│       ├── consumer-dpp.js      # Digital Product Passport ("KNOW YOUR COFFEE")
│       └── qr-modal.js          # Dynamic SVG/Canvas QR Generator
└── server/
    └── schema.prisma            # Production Relational Database Schema (PostgreSQL)
```
