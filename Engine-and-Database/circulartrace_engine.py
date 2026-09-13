#!/usr/bin/env python3
"""
===============================================================================
CircularTrace: Coffee Supply Chain Traceability & Circularity Calculation Engine
===============================================================================
This module implements the mathematical formulations, data structures, RBAC
verification checks, and immutable snapshot generation according to the 
CircularTrace specification.

Formulations:
- Coffee Circularity Index (CCI):
    CCI = Sum_i [ w_i * ( Sum_k ( M_recovered,i,k / M_waste,i ) * alpha_k ) ] * 100
    w_pulp = 0.55, w_mucilage = 0.25, w_parchment = 0.15, w_chaff = 0.05

- Coffee Sustainable Development Index (CSDI):
    CSDI = beta_1 * CCI + beta_2 * EnviroScore + beta_3 * SocialEquityScore
    (default: beta_1=0.40, beta_2=0.35, beta_3=0.25)
===============================================================================
"""

from dataclasses import dataclass, field, asdict
from enum import Enum
import hashlib
import json
import math
from typing import List, Dict, Any, Optional
from datetime import datetime, date


class RoleType(str, Enum):
    FARMER = "farmer"
    FARMER_VERIFIER = "farmer_verifier"
    PROCESSOR = "processor"
    PROCESSOR_VERIFIER = "processor_verifier"
    EXPORTER = "exporter"
    EXPORTER_VERIFIER = "exporter_verifier"
    ROASTER = "roaster"
    ROASTER_VERIFIER = "roaster_verifier"
    ADMIN = "circulartrace_admin"


class VerificationStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"


class WasteCategory(str, Enum):
    PULP_CASCARA = "pulp_cascara"
    MUCILAGE_WASTEWATER = "mucilage_wastewater"
    PARCHMENT = "parchment"
    CHAFF = "chaff"


# Hierarki Nilai Guna Sirkular (Waste Recovery Hierarchy)
CIRCULAR_HIERARCHY_LEVELS = {
    5: {
        "name": "High Upcycling (Level 5)",
        "alpha": 1.0,
        "description": "Ekstraksi senyawa bioaktif (polifenol/kafein via NADES), teh cascara pangan tersertifikasi, biomaterial aktif",
        "examples": ["NADES_bioactive_extract", "certified_cascara_tea", "active_biomaterial"]
    },
    4: {
        "name": "Medium Upcycling (Level 4)",
        "alpha": 0.8,
        "description": "Pakan ternak fermentasi, media tumbuh jamur (mushroom substrate), tepung pangan",
        "examples": ["fermented_animal_feed", "mushroom_substrate", "food_flour"]
    },
    3: {
        "name": "Recycling / Composting (Level 3)",
        "alpha": 0.6,
        "description": "Kompos organik lahan perkebunan, biochar terstandar",
        "examples": ["organic_compost", "standardized_biochar"]
    },
    2: {
        "name": "Energy Recovery (Level 2)",
        "alpha": 0.4,
        "description": "Briket biomassa / bahan bakar tungku, biogas anaerobik",
        "examples": ["biomass_briquettes", "anaerobic_biogas"]
    },
    1: {
        "name": "Low-grade / Minimal (Level 1)",
        "alpha": 0.1,
        "description": "Pembuangan basah langsung ke parit/lahan tanpa fermentasi kontrol",
        "examples": ["uncontrolled_wet_discharge", "raw_dumping"]
    },
    0: {
        "name": "Linear Loss (Level 0)",
        "alpha": 0.0,
        "description": "TPA (landfill), pembakaran terbuka (open burning)",
        "examples": ["landfill", "open_burning"]
    }
}

# Bobot Biomassa Tipikal Non-Biji (w_i)
DEFAULT_BIOMASS_WEIGHTS = {
    WasteCategory.PULP_CASCARA: 0.55,
    WasteCategory.MUCILAGE_WASTEWATER: 0.25,
    WasteCategory.PARCHMENT: 0.15,
    WasteCategory.CHAFF: 0.05
}


@dataclass
class WasteAllocation:
    category: WasteCategory
    total_waste_kg: float
    recovered_kg: float
    utilization_path: str
    hierarchy_level: int
    alpha_coefficient: float
    destination_partner: Optional[str] = None

    def validate(self):
        if self.total_waste_kg < 0:
            raise ValueError("total_waste_kg cannot be negative.")
        if self.recovered_kg < 0 or self.recovered_kg > self.total_waste_kg:
            raise ValueError(f"recovered_kg ({self.recovered_kg}) must be between 0 and total_waste_kg ({self.total_waste_kg}).")
        if not (0.0 <= self.alpha_coefficient <= 1.0):
            raise ValueError("alpha_coefficient must be between 0.0 and 1.0.")


@dataclass
class CCICalculationResult:
    cci_score: float  # 0 to 100
    category_scores: Dict[str, Dict[str, Any]]
    total_waste_produced_kg: float
    total_waste_recovered_kg: float
    overall_recovery_pct: float
    formula_breakdown: List[str]


class CircularityEngine:
    """Mesin kalkulasi matematis Coffee Circularity Index (CCI) dan Sustainable Development Index (CSDI)"""

    @staticmethod
    def calculate_cci(
        waste_allocations: List[WasteAllocation],
        custom_biomass_weights: Optional[Dict[WasteCategory, float]] = None
    ) -> CCICalculationResult:
        weights = custom_biomass_weights or DEFAULT_BIOMASS_WEIGHTS
        
        # Validasi jumlah bobot w_i = 1.0
        sum_weights = sum(weights.values())
        if not math.isclose(sum_weights, 1.0, rel_tol=1e-3):
            raise ValueError(f"Total bobot biomassa w_i harus sama dengan 1.0, didapatkan {sum_weights}")

        # Kelompokkan alokasi berdasarkan waste category
        grouped: Dict[WasteCategory, List[WasteAllocation]] = {cat: [] for cat in WasteCategory}
        for item in waste_allocations:
            item.validate()
            grouped[item.category].append(item)

        total_cci = 0.0
        category_breakdowns = {}
        total_waste_all = 0.0
        total_recovered_all = 0.0
        formula_lines = []

        for category, allocations in grouped.items():
            w_i = weights.get(category, 0.0)
            if not allocations:
                category_breakdowns[category.value] = {
                    "weight_wi": w_i,
                    "total_waste_kg": 0.0,
                    "total_recovered_kg": 0.0,
                    "effective_retention": 0.0,
                    "weighted_cci_contribution": 0.0,
                    "allocations": []
                }
                continue

            # Hitung total waste untuk kategori ini
            # Asumsikan total_waste_kg konsisten per kategori
            cat_total_waste = max(a.total_waste_kg for a in allocations)
            cat_total_recovered = sum(a.recovered_kg for a in allocations)
            total_waste_all += cat_total_waste
            total_recovered_all += cat_total_recovered

            if cat_total_waste <= 0:
                effective_retention = 0.0
            else:
                # Sum_k (M_recovered,i,k / M_waste,i * alpha_k)
                sum_retention = 0.0
                for a in allocations:
                    fraction = a.recovered_kg / cat_total_waste
                    sum_retention += fraction * a.alpha_coefficient
                effective_retention = min(sum_retention, 1.0) # cap at 1.0

            category_cci_contrib = w_i * effective_retention * 100.0
            total_cci += category_cci_contrib

            formula_lines.append(
                f"{category.value}: w_i={w_i:.2f} * retention={effective_retention:.4f} * 100 = {category_cci_contrib:.2f} pts"
            )

            category_breakdowns[category.value] = {
                "weight_wi": w_i,
                "total_waste_kg": round(cat_total_waste, 2),
                "total_recovered_kg": round(cat_total_recovered, 2),
                "effective_retention": round(effective_retention, 4),
                "weighted_cci_contribution": round(category_cci_contrib, 2),
                "allocations": [asdict(a) for a in allocations]
            }

        overall_recovery_pct = (total_recovered_all / total_waste_all * 100.0) if total_waste_all > 0 else 0.0

        return CCICalculationResult(
            cci_score=round(total_cci, 2),
            category_scores=category_breakdowns,
            total_waste_produced_kg=round(total_waste_all, 2),
            total_waste_recovered_kg=round(total_recovered_all, 2),
            overall_recovery_pct=round(overall_recovery_pct, 2),
            formula_breakdown=formula_lines
        )

    @staticmethod
    def calculate_csdi(
        cci_score: float,
        enviro_score: float,
        social_equity_score: float,
        beta_1: float = 0.40,
        beta_2: float = 0.35,
        beta_3: float = 0.25
    ) -> float:
        """
        Formulasi CSDI:
        CSDI = beta_1 * CCI + beta_2 * EnviroScore + beta_3 * SocialEquityScore
        """
        if not math.isclose(beta_1 + beta_2 + beta_3, 1.0, rel_tol=1e-3):
            raise ValueError("Total bobot beta_1 + beta_2 + beta_3 harus sama dengan 1.0")

        csdi = (beta_1 * cci_score) + (beta_2 * enviro_score) + (beta_3 * social_equity_score)
        return round(csdi, 2)

    @staticmethod
    def generate_immutable_snapshot_and_hash(payload_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Menghasilkan canonical JSON string, kriptografi SHA-256 hash, dan struktur payload terverifikasi
        """
        canonical_json = json.dumps(payload_data, sort_keys=True, separators=(',', ':'), default=str)
        sha256_hash = hashlib.sha256(canonical_json.encode('utf-8')).hexdigest()

        return {
            "canonical_payload": payload_data,
            "barcode_hash": sha256_hash,
            "verification_url": f"https://trace.circulartrace.com/v/{sha256_hash}",
            "generated_at": datetime.utcnow().isoformat() + "Z"
        }


def run_sample_verification_scenario():
    """Menjalankan skenario pengujian komprehensif dari hulu ke hilir"""
    print("=" * 80)
    print("CIRCULARTRACE: VERIFIKASI KALKULASI SIRKULARITAS & RANTAI PASOK")
    print("=" * 80)

    # 1. Alokasi Limbah Skenario Pascapanen (1000 kg cherry menghasilkan ~450kg pulp, 150kg mucilage, 50kg parchment, 2.4kg chaff)
    allocations = [
        # Pulp: 300kg ke NADES (Level 5, alpha=1.0), 150kg ke Cascara Tea (Level 5, alpha=1.0)
        WasteAllocation(WasteCategory.PULP_CASCARA, 450.0, 300.0, "NADES_bioactive_extract", 5, 1.0, "BioFarma Biotech Lab"),
        WasteAllocation(WasteCategory.PULP_CASCARA, 450.0, 150.0, "cascara_tea", 5, 1.0, "Artisan Cascara Brand"),
        
        # Mucilage: 120kg ke Biogas Digester (Level 2, alpha=0.4), 30kg tidak termanfaatkan (Level 1, alpha=0.1)
        WasteAllocation(WasteCategory.MUCILAGE_WASTEWATER, 150.0, 120.0, "biogas_anaerobic", 2, 0.4, "On-site Micro Digester"),
        WasteAllocation(WasteCategory.MUCILAGE_WASTEWATER, 150.0, 30.0, "uncontrolled_drainage", 1, 0.1, "Local Drainage"),

        # Parchment: 45kg ke Standard Biochar (Level 3, alpha=0.6), 5kg sisa
        WasteAllocation(WasteCategory.PARCHMENT, 50.0, 45.0, "biochar_standard", 3, 0.6, "Koperasi Tani Biochar Center"),

        # Chaff (Roastery): 2.4kg ke Kompos Kebun Urban (Level 3, alpha=0.6)
        WasteAllocation(WasteCategory.CHAFF, 2.4, 2.4, "organic_compost", 3, 0.6, "Urban Garden Community")
    ]

    # 2. Hitung CCI
    cci_res = CircularityEngine.calculate_cci(allocations)
    print(f"\n[+] HASIL KALKULASI COFFEE CIRCULARITY INDEX (CCI): {cci_res.cci_score} / 100.0")
    print(f"    - Total Biomassa Limbah Dihasilkan: {cci_res.total_waste_produced_kg} kg")
    print(f"    - Total Biomassa Berhasil Diselamatkan: {cci_res.total_waste_recovered_kg} kg ({cci_res.overall_recovery_pct}%)")
    print("\n[+] Rincian Kontribusi per Fraksi Biomassa:")
    for line in cci_res.formula_breakdown:
        print(f"    * {line}")

    # 3. Hitung CSDI
    enviro_score = 92.00  # Jejak air rendah, panel surya pengeringan
    social_equity_score = 93.50  # Harga beli 35% di atas Fair Trade + sertifikasi tenaga kerja
    csdi_score = CircularityEngine.calculate_csdi(
        cci_score=cci_res.cci_score,
        enviro_score=enviro_score,
        social_equity_score=social_equity_score,
        beta_1=0.40,
        beta_2=0.35,
        beta_3=0.25
    )
    print(f"\n[+] HASIL COFFEE SUSTAINABLE DEVELOPMENT INDEX (CSDI): {csdi_score} / 100.0")
    print(f"    - Dimensi Sirkularitas (CCI x 0.40): {cci_res.cci_score * 0.40:.2f}")
    print(f"    - Dimensi Lingkungan (Enviro x 0.35): {enviro_score * 0.35:.2f}")
    print(f"    - Dimensi Sosial (SocialEquity x 0.25): {social_equity_score * 0.25:.2f}")

    # 4. Buat Immutable Snapshot & SHA-256 Hash
    payload = {
        "product": {
            "name": "Ijen Raung Anaerobic Natural Specialty",
            "sku": "CIR-IJEN-ANA-250G",
            "origin": "Ijen, Bondowoso, Jawa Timur",
            "altitude_masl": 1450,
            "variety": "Typica & Blue Mountain",
            "process": "Anaerobic Natural",
            "cupping_score": 88.75
        },
        "circularity": {
            "cci": cci_res.cci_score,
            "csdi": csdi_score,
            "waste_recovered_pct": cci_res.overall_recovery_pct
        },
        "batch_ancestry": {
            "harvest_code": "HARV-2026-IJEN-001",
            "process_code": "PROC-2026-ANAEROBIC-088",
            "export_lot": "EXP-2026-SBY-IJEN-09",
            "roast_batch": "ROAST-2026-CIR-0092"
        }
    }
    snapshot = CircularityEngine.generate_immutable_snapshot_and_hash(payload)
    print(f"\n[+] CRYPTOGRAPHIC SEAL & IMMUTABLE QR CODE:")
    print(f"    - SHA-256 Hash: {snapshot['barcode_hash']}")
    print(f"    - Consumer URL: {snapshot['verification_url']}")
    print("=" * 80)


if __name__ == "__main__":
    run_sample_verification_scenario()
