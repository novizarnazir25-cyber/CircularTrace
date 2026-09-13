'use client';

import React, { useState, useEffect } from 'react';
import { StatusBadge } from '@/components/StatusBadge';
import { 
  Sprout, MapPin, Mountain, Sun, Award, PlusCircle, CheckCircle2, 
  Calendar, Layers, FileText, ArrowRight, ShieldCheck, Lock 
} from 'lucide-react';

interface FarmerDashboardProps {
  currentUser: any;
  onLotCreated?: () => void;
}

export const FarmerDashboard: React.FC<FarmerDashboardProps> = ({ currentUser, onLotCreated }) => {
  const [farms, setFarms] = useState<any[]>([]);
  const [harvests, setHarvests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isHarvestModalOpen, setIsHarvestModalOpen] = useState(false);

  // Harvest Form
  const [harvestForm, setHarvestForm] = useState({
    farmId: '',
    cherryWeightKg: '750',
    coffeeVariety: 'Arabica Typica',
    ripenessPercent: '96',
    harvestMethod: 'Selective Hand Picking',
    notes: 'Morning harvest, uniform crimson cherries.',
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [farmsRes, harvestsRes] = await Promise.all([
        fetch('/api/farms'),
        fetch('/api/harvests'),
      ]);

      if (farmsRes.ok) {
        const data = await farmsRes.json();
        setFarms(data.farms || []);
        if (data.farms?.length > 0 && !harvestForm.farmId) {
          setHarvestForm(prev => ({ ...prev, farmId: data.farms[0].id }));
        }
      }

      if (harvestsRes.ok) {
        const data = await harvestsRes.json();
        setHarvests(data.harvests || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRecordHarvest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/harvests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(harvestForm),
      });

      if (res.ok) {
        setIsHarvestModalOpen(false);
        setHarvestForm(prev => ({
          ...prev,
          cherryWeightKg: '600',
          notes: '',
        }));
        await loadData();
        if (onLotCreated) onLotCreated();
      } else {
        const err = await res.json();
        alert(`Error: ${err.error}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const primaryFarm = farms[0];

  return (
    <div className="space-y-6">
      {/* Farmer Profile Header */}
      <div className="bg-white rounded-2xl border border-coffee-200 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-forest-600 to-coffee-800 text-white flex items-center justify-center shadow-md">
              <Sprout className="h-7 w-7 text-forest-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-coffee-950">{primaryFarm?.name || 'Kebun Kopi Petani'}</h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-forest-100 text-forest-800 border border-forest-300">
                  {primaryFarm?.farmCode || 'FM-SLK-001'}
                </span>
              </div>
              <p className="text-xs text-coffee-600 mt-1 flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-coffee-400" />
                {primaryFarm?.village || 'Nagari Aie Dingin'}, {primaryFarm?.district || 'Lembah Gumanti'}, {primaryFarm?.province || 'Sumatera Barat'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsHarvestModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-forest-700 hover:bg-forest-800 text-white text-xs font-bold flex items-center gap-2 shadow-md transition"
          >
            <PlusCircle className="h-4 w-4" />
            Record Harvest (Panen)
          </button>
        </div>

        {/* Farm Agroforestry & Sustainability Attributes */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-coffee-100">
          <div className="p-3 rounded-xl bg-coffee-50/70 border border-coffee-200">
            <div className="flex items-center gap-1.5 text-coffee-500 text-[11px] font-semibold">
              <Mountain className="h-3.5 w-3.5 text-coffee-600" />
              Altitude
            </div>
            <p className="text-sm font-bold text-coffee-900 mt-1">{primaryFarm?.altitudeMeters || 1520} masl</p>
          </div>

          <div className="p-3 rounded-xl bg-coffee-50/70 border border-coffee-200">
            <div className="flex items-center gap-1.5 text-coffee-500 text-[11px] font-semibold">
              <Sun className="h-3.5 w-3.5 text-coffee-600" />
              Shade System
            </div>
            <p className="text-xs font-bold text-coffee-900 mt-1">{primaryFarm?.shadeSystem || 'Agroforestry'}</p>
          </div>

          <div className="p-3 rounded-xl bg-coffee-50/70 border border-coffee-200">
            <div className="flex items-center gap-1.5 text-coffee-500 text-[11px] font-semibold">
              <Award className="h-3.5 w-3.5 text-coffee-600" />
              Certification
            </div>
            <p className="text-xs font-bold text-coffee-900 mt-1">{primaryFarm?.certification || 'Organic In-Conversion'}</p>
          </div>

          <div className="p-3 rounded-xl bg-coffee-50/70 border border-coffee-200">
            <div className="flex items-center gap-1.5 text-coffee-500 text-[11px] font-semibold">
              <Layers className="h-3.5 w-3.5 text-coffee-600" />
              Farm Area (Polygon)
            </div>
            <p className="text-sm font-bold text-forest-700 mt-1">{primaryFarm?.areaHa || 2.5} Hectares</p>
          </div>
        </div>
      </div>

      {/* GPS Farm Polygon Visualizer */}
      <div className="bg-white rounded-2xl border border-coffee-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-coffee-900 flex items-center gap-2">
              <MapPin className="h-4 w-4 text-forest-600" />
              GPS Farm Polygon Verification
            </h3>
            <p className="text-xs text-coffee-500 mt-0.5">
              EUDR & Sustainability compliance: exact geospatial boundary coordinates for deforestation-free verification.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="h-3 w-3" />
            Polygon Verified (2.5 Ha)
          </span>
        </div>

        {/* Visual Simulated SVG Map Vector for Polygon */}
        <div className="h-48 w-full bg-gradient-to-b from-forest-50 to-emerald-50/30 rounded-xl border border-forest-200 relative overflow-hidden flex items-center justify-center p-4">
          <svg className="w-full h-full" viewBox="0 0 400 160">
            {/* Grid Lines */}
            <defs>
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E2E8F0" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
            
            {/* Farm Polygon */}
            <polygon
              points="60,30 220,25 340,90 280,140 100,135"
              fill="#2D6A4F"
              fillOpacity="0.2"
              stroke="#1B4332"
              strokeWidth="2.5"
              strokeDasharray="4 2"
            />
            {/* Coordinate Markers */}
            <circle cx="60" cy="30" r="4" fill="#1B4332" />
            <circle cx="220" cy="25" r="4" fill="#1B4332" />
            <circle cx="340" cy="90" r="4" fill="#1B4332" />
            <circle cx="280" cy="140" r="4" fill="#1B4332" />
            <circle cx="100" cy="135" r="4" fill="#1B4332" />
            
            {/* Center Label */}
            <text x="200" y="85" textAnchor="middle" fill="#1B4332" fontSize="11" fontWeight="bold">
              Kebun Aia Dingin • 2.5 Ha (1,520 masl)
            </text>
            <text x="200" y="102" textAnchor="middle" fill="#52B788" fontSize="9" fontFamily="monospace">
              Lat: -1.0425°, Lng: 100.7412°
            </text>
          </svg>
        </div>

        <div className="mt-3 flex items-center justify-between text-[11px] text-coffee-600">
          <span className="font-mono">GeoJSON: Coordinates [-1.0418, 100.7405] to [-1.0438, 100.7410]</span>
          <span className="text-forest-700 font-semibold">OpenStreetMap / GIS Map Integration Ready</span>
        </div>
      </div>

      {/* Harvest Records & Produced Cherry Lots */}
      <div className="bg-white rounded-2xl border border-coffee-200 overflow-hidden shadow-sm">
        <div className="p-4 border-b border-coffee-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-coffee-900">Harvest Records & Coffee Cherry Lots</h3>
            <p className="text-xs text-coffee-500">Every harvest automatically produces a trackable Coffee Cherry Lot.</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-coffee-800">
            <thead className="bg-coffee-50/70 uppercase font-semibold text-[11px] text-coffee-600 border-b border-coffee-200">
              <tr>
                <th className="px-4 py-3">Harvest ID</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Cherry Weight</th>
                <th className="px-4 py-3">Ripeness</th>
                <th className="px-4 py-3">Variety</th>
                <th className="px-4 py-3">Generated Lot Code</th>
                <th className="px-4 py-3">Verification</th>
                <th className="px-4 py-3">Brix (°Bx)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-coffee-100">
              {harvests.map((h) => {
                const linkedLot = h.lots?.[0];
                return (
                  <tr key={h.id} className="hover:bg-coffee-50/50 transition">
                    <td className="px-4 py-3 font-mono font-bold text-coffee-900">{h.harvestCode}</td>
                    <td className="px-4 py-3 text-coffee-600">
                      {new Date(h.harvestDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 font-bold text-coffee-900">
                      {h.cherryWeightKg} kg
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-semibold text-[10px]">
                        {h.ripenessPercent}% Red
                      </span>
                    </td>
                    <td className="px-4 py-3 text-coffee-700">{h.coffeeVariety}</td>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-forest-800">
                      {linkedLot ? linkedLot.lotCode : '—'}
                    </td>
                    <td className="px-4 py-3">
                      {linkedLot ? <StatusBadge status={linkedLot.status} size="sm" /> : '—'}
                    </td>
                    <td className="px-4 py-3">
                      {linkedLot?.brixValue ? (
                        <span className="font-bold text-forest-700">{linkedLot.brixValue} °Bx</span>
                      ) : (
                        <span className="text-coffee-400 italic">Pending Verifier</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {harvests.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-coffee-400 italic">
                    No harvest records recorded yet. Click "Record Harvest" above to create one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* RECORD HARVEST MODAL */}
      {isHarvestModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-coffee-200 max-w-lg w-full p-6 animate-in fade-in zoom-in-95">
            <h3 className="text-base font-bold text-coffee-900">Record New Harvest Batch (Pencatatan Panen)</h3>
            <p className="text-xs text-coffee-600 mt-1">
              Creates a Coffee Cherry Lot with initial status 🟠 RECORDED awaiting field verifier inspection.
            </p>

            <form onSubmit={handleRecordHarvest} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-coffee-800 mb-1">Select Farm</label>
                <select
                  required
                  value={harvestForm.farmId}
                  onChange={(e) => setHarvestForm({ ...harvestForm, farmId: e.target.value })}
                  className="w-full px-3 py-2 border border-coffee-200 rounded-xl focus:ring-2 focus:ring-forest-500"
                >
                  {farms.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.farmCode}) — {f.areaHa} Ha
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-coffee-800 mb-1">Cherry Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={harvestForm.cherryWeightKg}
                    onChange={(e) => setHarvestForm({ ...harvestForm, cherryWeightKg: e.target.value })}
                    className="w-full px-3 py-2 border border-coffee-200 rounded-xl focus:ring-2 focus:ring-forest-500 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-coffee-800 mb-1">Ripeness (% Red Cherry)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="50"
                    max="100"
                    required
                    value={harvestForm.ripenessPercent}
                    onChange={(e) => setHarvestForm({ ...harvestForm, ripenessPercent: e.target.value })}
                    className="w-full px-3 py-2 border border-coffee-200 rounded-xl focus:ring-2 focus:ring-forest-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-coffee-800 mb-1">Coffee Variety</label>
                  <select
                    value={harvestForm.coffeeVariety}
                    onChange={(e) => setHarvestForm({ ...harvestForm, coffeeVariety: e.target.value })}
                    className="w-full px-3 py-2 border border-coffee-200 rounded-xl focus:ring-2 focus:ring-forest-500"
                  >
                    <option value="Arabica Typica">Arabica Typica</option>
                    <option value="Arabica Kartika">Arabica Kartika</option>
                    <option value="Sigarar Utang">Sigarar Utang</option>
                    <option value="Andungsari">Andungsari</option>
                    <option value="Gayo 1 / Gayo 2">Gayo 1 / Gayo 2</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-coffee-800 mb-1">Harvest Method</label>
                  <input
                    type="text"
                    value={harvestForm.harvestMethod}
                    onChange={(e) => setHarvestForm({ ...harvestForm, harvestMethod: e.target.value })}
                    className="w-full px-3 py-2 border border-coffee-200 rounded-xl focus:ring-2 focus:ring-forest-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-coffee-800 mb-1">Harvest Notes & Observations</label>
                <textarea
                  rows={2}
                  value={harvestForm.notes}
                  onChange={(e) => setHarvestForm({ ...harvestForm, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-coffee-200 rounded-xl focus:ring-2 focus:ring-forest-500"
                  placeholder="Weather conditions, cherry firmness, drying patio plan..."
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-coffee-100">
                <button
                  type="button"
                  onClick={() => setIsHarvestModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-coffee-600 hover:bg-coffee-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-forest-700 hover:bg-forest-800 text-white shadow"
                >
                  Submit Harvest & Generate Lot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
