-- ============================================================================
-- CircularTrace: PostgreSQL Database Schema & Relational Model (ERD)
-- Circular Supply Chain Traceability, Multi-tier Verification & Waste Ledger
-- ============================================================================

-- Drop tables if exists in reverse dependency order
DROP TABLE IF EXISTS final_barcodes CASCADE;
DROP TABLE IF EXISTS roast_batches CASCADE;
DROP TABLE IF EXISTS export_lots CASCADE;
DROP TABLE IF EXISTS verifications CASCADE;
DROP TABLE IF EXISTS waste_logs CASCADE;
DROP TABLE IF EXISTS processing_batches CASCADE;
DROP TABLE IF EXISTS harvest_logs CASCADE;
DROP TABLE IF EXISTS farm_plots CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS organizations CASCADE;

DROP TYPE IF EXISTS role_type CASCADE;
DROP TYPE IF EXISTS verification_status CASCADE;
DROP TYPE IF EXISTS waste_type CASCADE;
DROP TYPE IF EXISTS roast_level CASCADE;
DROP TYPE IF EXISTS process_method_type CASCADE;

-- ----------------------------------------------------------------------------
-- 1. ENUM DEFINITIONS
-- ----------------------------------------------------------------------------

CREATE TYPE role_type AS ENUM (
    'farmer',
    'farmer_verifier',
    'processor',
    'processor_verifier',
    'exporter',
    'exporter_verifier',
    'roaster',
    'roaster_verifier',
    'circulartrace_admin'
);

CREATE TYPE verification_status AS ENUM (
    'pending',
    'approved',
    'rejected'
);

CREATE TYPE waste_type AS ENUM (
    'pulp_cascara',
    'mucilage_wastewater',
    'parchment',
    'chaff'
);

CREATE TYPE roast_level AS ENUM (
    'light',
    'medium_light',
    'medium',
    'medium_dark',
    'dark'
);

CREATE TYPE process_method_type AS ENUM (
    'natural',
    'full_washed',
    'honey',
    'anaerobic_natural',
    'anaerobic_slow_dry',
    'wet_hulled'
);

-- ----------------------------------------------------------------------------
-- 2. ORGANIZATIONS & RBAC USERS
-- ----------------------------------------------------------------------------

CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_name VARCHAR(150) NOT NULL,
    org_code VARCHAR(50) UNIQUE NOT NULL,
    org_type VARCHAR(50) NOT NULL, -- 'cooperative', 'processor_mill', 'exporter_corp', 'roastery_brand'
    address TEXT,
    contact_email VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role role_type NOT NULL,
    phone_number VARCHAR(30),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_org_id ON users(organization_id);
CREATE INDEX idx_users_role ON users(role);

-- ----------------------------------------------------------------------------
-- 3. HULU: DATA LAHAN & PANEN (PETANI)
-- ----------------------------------------------------------------------------

CREATE TABLE farm_plots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    farmer_user_id UUID REFERENCES users(id) ON DELETE RESTRICT,
    plot_name VARCHAR(100) NOT NULL,
    farm_code VARCHAR(50) UNIQUE NOT NULL,
    altitude_masl NUMERIC(6, 2) NOT NULL,
    latitude NUMERIC(10, 8) NOT NULL,
    longitude NUMERIC(11, 8) NOT NULL,
    coffee_variety VARCHAR(100) NOT NULL, -- e.g., 'Typica, Kartika, Andungsari'
    shade_trees VARCHAR(150),             -- e.g., 'Lamtoro, Sengon, Avocado'
    fertilizer_type VARCHAR(100),         -- 'Organik Kompos + Pupuk Hayati'
    total_area_hectares NUMERIC(6, 2) DEFAULT 1.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_farm_plots_farmer ON farm_plots(farmer_user_id);
CREATE INDEX idx_farm_plots_org ON farm_plots(organization_id);

CREATE TABLE harvest_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    plot_id UUID REFERENCES farm_plots(id) ON DELETE RESTRICT,
    harvest_batch_code VARCHAR(50) UNIQUE NOT NULL,
    harvest_date DATE NOT NULL,
    total_cherry_weight_kg NUMERIC(10, 2) NOT NULL CHECK (total_cherry_weight_kg > 0),
    red_cherry_ripeness_pct NUMERIC(5, 2) DEFAULT 95.0,
    initial_moisture_percentage NUMERIC(5, 2) CHECK (initial_moisture_percentage BETWEEN 40.0 AND 75.0),
    farmer_notes TEXT,
    status verification_status DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_harvest_logs_plot ON harvest_logs(plot_id);
CREATE INDEX idx_harvest_logs_status ON harvest_logs(status);

-- ----------------------------------------------------------------------------
-- 4. PASCAPANEN & AUDIT LIMBAH (PROCESSOR)
-- ----------------------------------------------------------------------------

CREATE TABLE processing_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    harvest_log_id UUID REFERENCES harvest_logs(id) ON DELETE RESTRICT,
    process_batch_code VARCHAR(50) UNIQUE NOT NULL,
    processor_user_id UUID REFERENCES users(id) ON DELETE RESTRICT,
    process_method process_method_type NOT NULL,
    fermentation_hours NUMERIC(5, 1) DEFAULT 36.0,
    drying_days INTEGER DEFAULT 14,
    parchment_yield_kg NUMERIC(10, 2),
    green_bean_yield_kg NUMERIC(10, 2) CHECK (green_bean_yield_kg > 0),
    water_used_liters NUMERIC(10, 2) DEFAULT 0.0,
    status verification_status DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_processing_harvest ON processing_batches(harvest_log_id);
CREATE INDEX idx_processing_status ON processing_batches(status);

-- Tabel Audit Limbah Biomassa Sesuai Hierarki Sirkularitas
CREATE TABLE waste_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    batch_id UUID REFERENCES processing_batches(id) ON DELETE CASCADE,
    waste_category waste_type NOT NULL,
    total_waste_kg NUMERIC(10, 2) NOT NULL CHECK (total_waste_kg >= 0),
    recovered_kg NUMERIC(10, 2) NOT NULL CHECK (recovered_kg >= 0 AND recovered_kg <= total_waste_kg),
    utilization_path VARCHAR(100) NOT NULL, -- e.g. 'NADES_bioactive_extract', 'cascara_tea', 'mushroom_substrate', 'organic_compost', 'biomass_briquette', 'landfill'
    hierarchy_level INTEGER NOT NULL CHECK (hierarchy_level BETWEEN 0 AND 5),
    alpha_coefficient NUMERIC(3, 2) NOT NULL CHECK (alpha_coefficient BETWEEN 0.00 AND 1.00),
    destination_partner VARCHAR(150),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_waste_logs_batch ON waste_logs(batch_id);
CREATE INDEX idx_waste_logs_category ON waste_logs(waste_category);

-- ----------------------------------------------------------------------------
-- 5. LOG VERIFIKASI MULTI-TIER (IMMUTABLE AUDIT TRAIL)
-- ----------------------------------------------------------------------------

CREATE TABLE verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    verifier_id UUID REFERENCES users(id) ON DELETE RESTRICT,
    target_entity VARCHAR(50) NOT NULL, -- 'harvest_logs', 'processing_batches', 'export_lots', 'roast_batches'
    target_entity_id UUID NOT NULL,
    status verification_status NOT NULL,
    verification_notes TEXT,
    measured_moisture_pct NUMERIC(5, 2),
    measured_weight_kg NUMERIC(10, 2),
    gps_verified BOOLEAN DEFAULT TRUE,
    sensor_data_json JSONB,
    verified_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_verifications_target ON verifications(target_entity, target_entity_id);
CREATE INDEX idx_verifications_verifier ON verifications(verifier_id);

-- ----------------------------------------------------------------------------
-- 6. GUDANG & EKSPOR
-- ----------------------------------------------------------------------------

CREATE TABLE export_lots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    processing_batch_id UUID REFERENCES processing_batches(id) ON DELETE RESTRICT,
    export_lot_code VARCHAR(50) UNIQUE NOT NULL,
    exporter_user_id UUID REFERENCES users(id) ON DELETE RESTRICT,
    storage_temp_celsius NUMERIC(4, 1) DEFAULT 21.0,
    storage_relative_humidity_pct NUMERIC(4, 1) DEFAULT 60.0,
    final_moisture_percentage NUMERIC(5, 2) CHECK (final_moisture_percentage BETWEEN 9.0 AND 13.0),
    defect_count_per_300g INTEGER DEFAULT 2,
    sca_grade VARCHAR(30) DEFAULT 'Specialty Grade 1',
    quarantine_cert_number VARCHAR(100),
    net_weight_green_bean_kg NUMERIC(10, 2) NOT NULL,
    status verification_status DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_export_lots_proc ON export_lots(processing_batch_id);
CREATE INDEX idx_export_lots_status ON export_lots(status);

-- ----------------------------------------------------------------------------
-- 7. HILIR & SANGRAI (ROASTERY)
-- ----------------------------------------------------------------------------

CREATE TABLE roast_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    export_lot_id UUID REFERENCES export_lots(id) ON DELETE RESTRICT,
    roast_batch_code VARCHAR(50) UNIQUE NOT NULL,
    roaster_user_id UUID REFERENCES users(id) ON DELETE RESTRICT,
    roast_profile roast_level NOT NULL DEFAULT 'medium_light',
    roast_date DATE NOT NULL,
    green_bean_input_kg NUMERIC(8, 2) NOT NULL,
    roasted_coffee_output_kg NUMERIC(8, 2) NOT NULL,
    chaff_total_waste_kg NUMERIC(6, 2) NOT NULL,
    chaff_recovered_kg NUMERIC(6, 2) NOT NULL CHECK (chaff_recovered_kg <= chaff_total_waste_kg),
    chaff_utilization_path VARCHAR(100) DEFAULT 'organic_compost',
    chaff_alpha_coefficient NUMERIC(3, 2) DEFAULT 0.60,
    cupping_score NUMERIC(4, 2) CHECK (cupping_score BETWEEN 70.00 AND 100.00),
    cupping_notes TEXT, -- e.g. 'Floral jasmine, bergamot, peach sweetness, crisp citric acidity'
    packaging_eco_type VARCHAR(100) DEFAULT '100% Biodegradable PLA with Degassing Valve',
    status verification_status DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_roast_batches_lot ON roast_batches(export_lot_id);
CREATE INDEX idx_roast_batches_status ON roast_batches(status);

-- ----------------------------------------------------------------------------
-- 8. KELUARAN BARCODE KONSUMEN & IMMUTABLE JSONB SNAPSHOT
-- ----------------------------------------------------------------------------

CREATE TABLE final_barcodes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    roast_batch_id UUID REFERENCES roast_batches(id) UNIQUE NOT NULL,
    sku_code VARCHAR(50) UNIQUE NOT NULL,
    barcode_hash VARCHAR(64) UNIQUE NOT NULL, -- SHA-256 hash string
    qr_verification_url VARCHAR(255) NOT NULL, -- https://trace.circulartrace.com/v/{barcode_hash}
    calculated_cci NUMERIC(5, 2) NOT NULL CHECK (calculated_cci BETWEEN 0.00 AND 100.00),
    calculated_csdi NUMERIC(5, 2) NOT NULL CHECK (calculated_csdi BETWEEN 0.00 AND 100.00),
    enviro_score NUMERIC(5, 2) NOT NULL,
    social_equity_score NUMERIC(5, 2) NOT NULL,
    published_payload JSONB NOT NULL, -- Immutable frozen snapshot of full supply chain
    is_public BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_final_barcodes_hash ON final_barcodes(barcode_hash);
CREATE INDEX idx_final_barcodes_sku ON final_barcodes(sku_code);

-- ----------------------------------------------------------------------------
-- 9. IMMUTABLE AUDIT TRIGGER (Mencegah modifikasi data verifikasi historis)
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION prevent_verification_modification()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'UPDATE' THEN
        RAISE EXCEPTION 'Modifikasi pada tabel verifications dilarang! Riwayat verifikasi bersifat immutable (append-only).';
    ELSIF TG_OP = 'DELETE' THEN
        RAISE EXCEPTION 'Penghapusan data verifikasi dilarang! Riwayat audit dilindungi integritasnya.';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_verifications_immutable
BEFORE UPDATE OR DELETE ON verifications
FOR EACH ROW
EXECUTE FUNCTION prevent_verification_modification();

-- ----------------------------------------------------------------------------
-- 10. MULTI-TENANT ROW-LEVEL SECURITY (RLS) POLICIES
-- ----------------------------------------------------------------------------

ALTER TABLE farm_plots ENABLE ROW LEVEL SECURITY;
ALTER TABLE harvest_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE processing_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE export_lots ENABLE ROW LEVEL SECURITY;
ALTER TABLE roast_batches ENABLE ROW LEVEL SECURITY;

-- Kebijakan RLS: Admin CircularTrace dapat mengakses seluruh data (Bypass RLS)
-- Tenant reguler hanya dapat mengakses baris dengan organization_id yang sesuai
CREATE POLICY tenant_isolation_plots ON farm_plots
    FOR ALL
    USING (
        current_setting('app.current_user_role', true) = 'circulartrace_admin'
        OR organization_id = NULLIF(current_setting('app.current_user_org_id', true), '')::UUID
    );

CREATE POLICY tenant_isolation_harvest ON harvest_logs
    FOR ALL
    USING (
        current_setting('app.current_user_role', true) = 'circulartrace_admin'
        OR organization_id = NULLIF(current_setting('app.current_user_org_id', true), '')::UUID
    );

CREATE POLICY tenant_isolation_proc ON processing_batches
    FOR ALL
    USING (
        current_setting('app.current_user_role', true) = 'circulartrace_admin'
        OR organization_id = NULLIF(current_setting('app.current_user_org_id', true), '')::UUID
    );

-- ----------------------------------------------------------------------------
-- 11. DATA SEEDING REALISTIS (Uji Alur Rantai Pasok Lengkap)
-- ----------------------------------------------------------------------------

-- A. Organisasi
INSERT INTO organizations (id, org_name, org_code, org_type, address, contact_email) VALUES
('11111111-1111-1111-1111-111111111111', 'Koperasi Petani Ijen Lestari', 'ORG-FARM-IJEN', 'cooperative', 'Kecamatan Ijen, Bondowoso, Jawa Timur', 'info@ijenlestari.org'),
('22222222-2222-2222-2222-222222222222', 'Ijen Wet & Dry Processing Mill', 'ORG-PROC-IJEN', 'processor_mill', 'Desa Sukorejo, Bondowoso', 'mill@ijenprocessing.com'),
('33333333-3333-3333-3333-333333333333', 'Nusantara Specialty Coffee Exporters', 'ORG-EXP-NUSA', 'exporter_corp', 'Tanjung Perak Port Area, Surabaya', 'trade@nusantaracoffee.co.id'),
('44444444-4444-4444-4444-444444444444', 'Circolo Artisanal Specialty Roastery', 'ORG-ROAST-CIR', 'roastery_brand', 'Senopati, Jakarta Selatan', 'roastmaster@circoloroast.com'),
('00000000-0000-0000-0000-000000000000', 'CircularTrace Global Principal', 'ORG-PRINCIPAL', 'principal', 'SCBD Equity Tower, Jakarta', 'admin@circulartrace.com');

-- B. Pengguna / Stakeholder
INSERT INTO users (id, organization_id, full_name, email, password_hash, role) VALUES
('a1111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'Pak Slamet Riyadi', 'slamet@ijenlestari.org', '$2b$12$securehashsamplefarmer', 'farmer'),
('a1111111-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'Ir. Budi Santoso (Agronomis)', 'budi.agr@ijenlestari.org', '$2b$12$securehashsampleverif', 'farmer_verifier'),
('a2222222-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'Hendra Wijaya (Mill Manager)', 'hendra@ijenprocessing.com', '$2b$12$securehashsampleproc', 'processor'),
('a2222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222', 'Dewi Lestari (Q-Processor Level 2)', 'dewi.qc@ijenprocessing.com', '$2b$12$securehashsamplepqc', 'processor_verifier'),
('a3333333-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333333', 'Rahmat Hidayat (Logistics)', 'rahmat@nusantaracoffee.co.id', '$2b$12$securehashsampleexp', 'exporter'),
('a3333333-2222-2222-2222-222222222222', '33333333-3333-3333-3333-333333333333', 'Siti Rahma (Karantina & QA)', 'siti.qa@nusantaracoffee.co.id', '$2b$12$securehashsampleeqc', 'exporter_verifier'),
('a4444444-1111-1111-1111-111111111111', '44444444-4444-4444-4444-444444444444', 'Aris Kurniawan (Head Roaster)', 'aris@circoloroast.com', '$2b$12$securehashsampleroast', 'roaster'),
('a4444444-2222-2222-2222-222222222222', '44444444-4444-4444-4444-444444444444', 'Maya Putri (Licensed Q-Grader)', 'maya.qgrader@circoloroast.com', '$2b$12$securehashsamplerqc', 'roaster_verifier'),
('a0000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000', 'CircularTrace Master Admin', 'admin@circulartrace.com', '$2b$12$securehashsampleadmin', 'circulartrace_admin');

-- C. Hulu (Farm Plot & Harvest)
INSERT INTO farm_plots (id, organization_id, farmer_user_id, plot_name, farm_code, altitude_masl, latitude, longitude, coffee_variety, shade_trees, fertilizer_type) VALUES
('b1111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'a1111111-1111-1111-1111-111111111111', 'Kebun Lereng Ijen Blok Sentul', 'PLOT-IJEN-042', 1450.00, -7.98921100, 114.23842100, 'Typica & Blue Mountain', 'Lamtoro & Pohon Alpukat', 'Kompos Organik Limbah Kopi Fermentasi');

INSERT INTO harvest_logs (id, organization_id, plot_id, harvest_batch_code, harvest_date, total_cherry_weight_kg, red_cherry_ripeness_pct, initial_moisture_percentage, farmer_notes, status) VALUES
('b2222222-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'b1111111-1111-1111-1111-111111111111', 'HARV-2026-IJEN-001', '2026-07-15', 1000.00, 97.5, 65.00, 'Panen petik merah optimal puncak musim kemarau', 'approved');

INSERT INTO verifications (verifier_id, target_entity, target_entity_id, status, verification_notes, measured_moisture_pct, measured_weight_kg) VALUES
('a1111111-2222-2222-2222-222222222222', 'harvest_logs', 'b2222222-1111-1111-1111-111111111111', 'approved', 'Validasi lapang: Koordinat GPS cocok, berat cherry aktual 1000 kg, sortasi petik merah 97.5%', 65.0, 1000.0);

-- D. Pascapanen (Processing Batch & Waste Logs)
INSERT INTO processing_batches (id, organization_id, harvest_log_id, process_batch_code, processor_user_id, process_method, fermentation_hours, drying_days, parchment_yield_kg, green_bean_yield_kg, water_used_liters, status) VALUES
('b3333333-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'b2222222-1111-1111-1111-111111111111', 'PROC-2026-ANAEROBIC-088', 'a2222222-1111-1111-1111-111111111111', 'anaerobic_natural', 72.0, 21, 210.00, 160.00, 120.0, 'approved');

-- Limbah Biomassa Pascapanen
INSERT INTO waste_logs (batch_id, waste_category, total_waste_kg, recovered_kg, utilization_path, hierarchy_level, alpha_coefficient, destination_partner) VALUES
('b3333333-1111-1111-1111-111111111111', 'pulp_cascara', 450.00, 300.00, 'NADES_bioactive_extract (Ekstraksi Antioksidan)', 5, 1.00, 'BioFarma Biotech Lab'),
('b3333333-1111-1111-1111-111111111111', 'pulp_cascara', 450.00, 150.00, 'cascara_tea (Teh Cascara Artisan Food Grade)', 5, 1.00, 'Artisan Cascara Brand'),
('b3333333-1111-1111-1111-111111111111', 'mucilage_wastewater', 150.00, 120.00, 'biogas_anaerobic (Digester Biogas Pabrik)', 2, 0.40, 'On-site Micro Digester'),
('b3333333-1111-1111-1111-111111111111', 'mucilage_wastewater', 150.00, 30.00, 'uncontrolled_drainage', 1, 0.10, 'Local Drainage'),
('b3333333-1111-1111-1111-111111111111', 'parchment', 50.00, 45.00, 'biochar_standard (Biochar Pembenah Tanah)', 3, 0.60, 'Koperasi Tani Biochar Center');

INSERT INTO verifications (verifier_id, target_entity, target_entity_id, status, verification_notes, measured_weight_kg) VALUES
('a2222222-2222-2222-2222-222222222222', 'processing_batches', 'b3333333-1111-1111-1111-111111111111', 'approved', 'Audit sirkularitas disetujui: 100% pulp terserap di level high-upcycling (NADES & artisan tea), rasio konversi green bean 16%');

-- E. Gudang & Ekspor
INSERT INTO export_lots (id, organization_id, processing_batch_id, export_lot_code, exporter_user_id, storage_temp_celsius, storage_relative_humidity_pct, final_moisture_percentage, defect_count_per_300g, sca_grade, quarantine_cert_number, net_weight_green_bean_kg, status) VALUES
('b4444444-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333333', 'b3333333-1111-1111-1111-111111111111', 'EXP-2026-SBY-IJEN-09', 'a3333333-1111-1111-1111-111111111111', 20.5, 58.0, 11.20, 1, 'Specialty Grade 1 (Zero Primary Defect)', 'KTM-ID-2026-88392-SURABAYA', 160.00, 'approved');

INSERT INTO verifications (verifier_id, target_entity, target_entity_id, status, verification_notes, measured_moisture_pct) VALUES
('a3333333-2222-2222-2222-222222222222', 'export_lots', 'b4444444-1111-1111-1111-111111111111', 'approved', 'Hasil lab ekspor: Kadar air 11.2%, defect 1 per 300g, sertifikat karantina terverifikasi', 11.20);

-- F. Roastery & Sangrai
INSERT INTO roast_batches (id, organization_id, export_lot_id, roast_batch_code, roaster_user_id, roast_profile, roast_date, green_bean_input_kg, roasted_coffee_output_kg, chaff_total_waste_kg, chaff_recovered_kg, chaff_utilization_path, chaff_alpha_coefficient, cupping_score, cupping_notes, packaging_eco_type, status) VALUES
('b5555555-1111-1111-1111-111111111111', '44444444-4444-4444-4444-444444444444', 'b4444444-1111-1111-1111-111111111111', 'ROAST-2026-CIR-0092', 'a4444444-1111-1111-1111-111111111111', 'medium_light', '2026-08-20', 160.00, 134.40, 2.40, 2.40, 'kompos_kebun_urban', 0.60, 88.75, 'Aroma melati semerbak, buah persik matang, keasaman sitrus bersih, aftertaste madu panjang', '100% Home Compostable Kraft PLA with Valve', 'approved');

INSERT INTO verifications (verifier_id, target_entity, target_entity_id, status, verification_notes) VALUES
('a4444444-2222-2222-2222-222222222222', 'roast_batches', 'b5555555-1111-1111-1111-111111111111', 'approved', 'Cupping score SCA 88.75 valid, kemasan 100% tersertifikasi biodegradable, limbah chaff dialihkan ke kompos.');

-- G. Keluaran Barcode & Immutable Snapshot
INSERT INTO final_barcodes (
    id,
    roast_batch_id,
    sku_code,
    barcode_hash,
    qr_verification_url,
    calculated_cci,
    calculated_csdi,
    enviro_score,
    social_equity_score,
    published_payload
) VALUES (
    'b6666666-1111-1111-1111-111111111111',
    'b5555555-1111-1111-1111-111111111111',
    'CIR-IJEN-ANA-250G',
    'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    'https://trace.circulartrace.com/v/e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    89.85,
    91.40,
    92.00,
    93.50,
    '{
        "product": {
            "name": "Ijen Raung Anaerobic Natural Specialty",
            "sku": "CIR-IJEN-ANA-250G",
            "origin": "Ijen, Bondowoso, East Java, Indonesia",
            "altitude_masl": 1450,
            "variety": "Typica & Blue Mountain",
            "process_method": "Anaerobic Natural (72h Fermentation)",
            "roast_profile": "Medium Light",
            "roast_date": "2026-08-20",
            "cupping_score": 88.75,
            "tasting_notes": ["Jasmine Blossom", "Ripe Peach", "Citrus Sparkle", "Wild Honey"],
            "packaging": "100% Home Compostable Kraft PLA"
        },
        "circularity_audit": {
            "cci_score": 89.85,
            "csdi_score": 91.40,
            "enviro_score": 92.00,
            "social_equity_score": 93.50,
            "biomass_recovery_rate_pct": 96.5,
            "diverted_waste_kg": 617.4,
            "waste_streams": [
                {"category": "pulp_cascara", "total_kg": 450.0, "recovered_kg": 450.0, "pct_diverted": 100.0, "paths": ["NADES Bioactive Extract", "Certified Food Cascara Tea"], "level": 5, "alpha": 1.0},
                {"category": "mucilage_wastewater", "total_kg": 150.0, "recovered_kg": 120.0, "pct_diverted": 80.0, "paths": ["Anaerobic Biogas Digester"], "level": 2, "alpha": 0.4},
                {"category": "parchment", "total_kg": 50.0, "recovered_kg": 45.0, "pct_diverted": 90.0, "paths": ["Standard Biochar Soil Amendment"], "level": 3, "alpha": 0.6},
                {"category": "chaff", "total_kg": 2.4, "recovered_kg": 2.4, "pct_diverted": 100.0, "paths": ["Urban Garden Composting"], "level": 3, "alpha": 0.6}
            ]
        },
        "tamper_evident_ancestry": {
            "farm_plot": {"code": "PLOT-IJEN-042", "farmer": "Pak Slamet Riyadi", "verified_by": "Ir. Budi Santoso (Agronomis)", "gps": [-7.989211, 114.238421]},
            "harvest": {"code": "HARV-2026-IJEN-001", "cherry_kg": 1000.0, "harvest_date": "2026-07-15", "moisture_pct": 65.0, "status": "approved"},
            "processing": {"code": "PROC-2026-ANAEROBIC-088", "mill": "Ijen Wet & Dry Mill", "green_bean_yield_kg": 160.0, "verified_by": "Dewi Lestari (Q-Processor 2)", "status": "approved"},
            "export_lot": {"code": "EXP-2026-SBY-IJEN-09", "exporter": "Nusantara Specialty Coffee", "moisture_pct": 11.2, "quarantine_cert": "KTM-ID-2026-88392-SURABAYA", "status": "approved"},
            "roasting": {"code": "ROAST-2026-CIR-0092", "roastery": "Circolo Specialty Roastery", "cupping_verifier": "Maya Putri (Licensed Q-Grader)", "status": "approved"}
        },
        "cryptographic_seal": {
            "algorithm": "SHA-256",
            "signed_at": "2026-08-20T14:30:00Z",
            "hash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
        }
    }'::JSONB
);
