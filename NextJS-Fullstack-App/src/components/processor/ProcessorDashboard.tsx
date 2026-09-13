'use client';

import React, { useState, useEffect } from 'react';
import { StatusBadge } from '@/components/StatusBadge';
import { 
  Factory, Recycle, Scale, Droplets, Zap, PlusCircle, CheckCircle2, 
  AlertTriangle, ArrowRight, Layers, FileText, Lock, RefreshCw 
} from 'lucide-react';

interface ProcessorDashboardProps {
  currentUser: any;
  onBatchCreated?: () => void;
}

export const ProcessorDashboard: React.FC<ProcessorDashboardProps> = ({ 
  currentUser, 
  onBatchCreated 
}) => {
  const [batches, setBatches] = useState<any[]>([]);
  const [verifiedCherryLots, setVerifiedCherryLots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateBatchModalOpen, setIsCreateBatchModalOpen] = useState(false);

  // Form State
  const [form, setForm] = useState({
    inputLotId: '',
    method: 'Anaerobic Natural',
    inputWeightKg: '1000',
    waterUsedLiters: '150',
    energyUsedKwh: '15',
    fermentationHours: '48',
    fermentationTempC: '19',
    dryingMethod: 'Raised African Beds (Solar Dome)',
    dryingDays: '18',
    finalMoisturePercent: '11.2',
    greenBeanWeightKg: '185',
    notes: 'Extended anaerobic fermentation with slow drying.',
  });

  // Waste entries
  const [pulpQty, setPulpQty] = useState('420');
  const [pulpValQty, setPulpValQty] = useState('380');
  const [pulpValMethod, setPulpValMethod] = useState('CASCARA');

  const [parchmentQty, setParchmentQty] = useState('90');
  const [parchmentValQty, setParchmentValQty] = useState('90');
  const [parchmentValMethod, setParchmentValMethod] = useState('BIOCHAR');

  const loadData = async () => {
    try {
      setLoading(true);
      const [batchesRes, lotsRes] = await Promise.all([
        fetch('/api/processing/batches'),
        fetch('/api/lots?lotType=CHERRY&status=VERIFIED'),
      ]);

      if (batchesRes.ok) {
        const data = await batchesRes.json();
        setBatches(data.batches || []);
      }

      if (lotsRes.ok) {
        const data = await lotsRes.json();
        setVerifiedCherryLots(data.lots || []);
        if (data.lots?.length > 0 && !form.inputLotId) {
          setForm(prev => ({
            ...prev,
            inputLotId: data.lots[0].id,
            inputWeightKg: String(data.lots[0].currentQuantity || 1000),
          }));
        }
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

  // Live Mass Balance Calculation
  const inCherry = parseFloat(form.inputWeightKg) || 0;
  const outGreenBean = parseFloat(form.greenBeanWeightKg) || 0;
  const totalWaste = (parseFloat(pulpQty) || 0) + (parseFloat(parchmentQty) || 0);
  const totalValorized = (parseFloat(pulpValQty) || 0) + (parseFloat(parchmentValQty) || 0);
  const processLoss = Math.max(0, inCherry - (outGreenBean + totalWaste));
  const yieldPct = inCherry > 0 ? ((outGreenBean / inCherry) * 100).toFixed(1) : '0';
  const valPct = totalWaste > 0 ? ((totalValorized / totalWaste) * 100).toFixed(1) : '0';

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const wasteItems = [
        {
          wasteType: 'COFFEE_PULP',
          quantity: parseFloat(pulpQty) || 0,
          unit: 'kg',
          destination: 'VALORIZED',
          valorizedQuantity: parseFloat(pulpValQty) || 0,
          valorizationMethod: pulpValMethod,
        },
        {
          wasteType: 'PARCHMENT',
          quantity: parseFloat(parchmentQty) || 0,
          unit: 'kg',
          destination: 'VALORIZED',
          valorizedQuantity: parseFloat(parchmentValQty) || 0,
          valorizationMethod: parchmentValMethod,
        },
      ];

      const res = await fetch('/api/processing/batches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          wasteItems,
        }),
      });

      if (res.ok) {
        setIsCreateBatchModalOpen(false);
        await loadData();
        if (onBatchCreated) onBatchCreated();
      } else {
        const err = await res.json();
        alert(`Error: ${err.error}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview Header */}
      <div className="bg-white rounded-2xl border border-coffee-200 p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-forest-700 to-coffee-800 text-white flex items-center justify-center shadow-md">
            <Factory className="h-7 w-7 text-forest-200" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-coffee-950">Solok Eco-Processing Mill</h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-forest-100 text-forest-800 border border-forest-300">
                PROCESSOR HUB
              </span>
            </div>
            <p className="text-xs text-coffee-600 mt-1 flex items-center gap-2">
              <Recycle className="h-3.5 w-3.5 text-forest-600" />
              Circular Economy Operations: Waste Valorization & Automated Material Balance
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsCreateBatchModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-forest-700 hover:bg-forest-800 text-white text-xs font-bold flex items-center gap-2 shadow-md transition"
        >
          <PlusCircle className="h-4 w-4" />
          New Processing Batch
        </button>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-coffee-200 shadow-sm">
          <div className="flex items-center justify-between text-coffee-500 text-xs">
            <span>Verified Cherry Ready</span>
            <Scale className="h-4 w-4 text-forest-600" />
          </div>
          <p className="text-xl font-black text-coffee-950 mt-1">
            {verifiedCherryLots.reduce((acc, l) => acc + l.currentQuantity, 0)} kg
          </p>
          <p className="text-[11px] text-coffee-500 mt-0.5">{verifiedCherryLots.length} verified lots waiting</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-coffee-200 shadow-sm">
          <div className="flex items-center justify-between text-coffee-500 text-xs">
            <span>Processing Batches</span>
            <Factory className="h-4 w-4 text-forest-600" />
          </div>
          <p className="text-xl font-black text-coffee-950 mt-1">{batches.length}</p>
          <p className="text-[11px] text-coffee-500 mt-0.5">Postharvest batches tracked</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-coffee-200 shadow-sm">
          <div className="flex items-center justify-between text-coffee-500 text-xs">
            <span>Average Recovery Yield</span>
            <Scale className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="text-xl font-black text-forest-700 mt-1">
            {batches.length > 0
              ? (batches.reduce((acc, b) => acc + (b.materialBalance?.yieldPercent || 18.5), 0) / batches.length).toFixed(1)
              : '18.5'}%
          </p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">Green bean / Cherry input</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-coffee-200 shadow-sm">
          <div className="flex items-center justify-between text-coffee-500 text-xs">
            <span>Circularity Valorization</span>
            <Recycle className="h-4 w-4 text-forest-600" />
          </div>
          <p className="text-xl font-black text-forest-800 mt-1">
            {batches.length > 0
              ? (batches.reduce((acc, b) => acc + (b.materialBalance?.valorizationPercent || 88), 0) / batches.length).toFixed(1)
              : '90.5'}%
          </p>
          <p className="text-[11px] text-forest-700 font-semibold mt-0.5">Waste converted to value</p>
        </div>
      </div>

      {/* Processing Batches Table */}
      <div className="bg-white rounded-2xl border border-coffee-200 overflow-hidden shadow-sm">
        <div className="p-4 border-b border-coffee-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-coffee-900">Postharvest Batches & Material Balances</h3>
            <p className="text-xs text-coffee-500">
              Input Cherry Lot → Processing Method → Waste Valorization → Child Green Bean Lot.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-coffee-800">
            <thead className="bg-coffee-50/70 uppercase font-semibold text-[11px] text-coffee-600 border-b border-coffee-200">
              <tr>
                <th className="px-4 py-3">Batch Code</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Input Cherry</th>
                <th className="px-4 py-3">Green Bean Yield</th>
                <th className="px-4 py-3">Moisture</th>
                <th className="px-4 py-3">Valorization Rate</th>
                <th className="px-4 py-3">Child Green Bean Lot</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-coffee-100">
              {batches.map((b) => {
                const bal = b.materialBalance;
                return (
                  <tr key={b.id} className="hover:bg-coffee-50/50 transition">
                    <td className="px-4 py-3 font-mono font-bold text-coffee-900">{b.batchCode}</td>
                    <td className="px-4 py-3 font-semibold text-forest-800">{b.method}</td>
                    <td className="px-4 py-3 font-mono">{b.inputWeightKg} kg</td>
                    <td className="px-4 py-3 font-bold text-coffee-900">
                      {b.greenBeanWeightKg} kg ({bal ? `${bal.yieldPercent}%` : '—'})
                    </td>
                    <td className="px-4 py-3 font-mono">{b.finalMoisturePercent}%</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        <Recycle className="h-3 w-3" />
                        {bal ? `${bal.valorizationPercent}%` : '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-forest-900">
                      {b.outputLot?.lotCode || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={b.outputLot?.status || 'RECORDED'} size="sm" />
                    </td>
                  </tr>
                );
              })}
              {batches.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-coffee-400 italic">
                    No processing batches created yet. Click "New Processing Batch" to begin postharvest tracking.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE BATCH MODAL */}
      {isCreateBatchModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-coffee-200 max-w-2xl w-full p-6 my-8 animate-in fade-in zoom-in-95">
            <h3 className="text-base font-bold text-coffee-900">Create Postharvest Processing Batch</h3>
            <p className="text-xs text-coffee-600 mt-1">
              Select verified cherry lot, enter parameters, record circular waste valorization, and verify mass balance.
            </p>

            <form onSubmit={handleCreateBatch} className="mt-4 space-y-4 text-xs">
              {/* Select Verified Cherry Lot */}
              <div>
                <label className="block font-semibold text-coffee-800 mb-1">Incoming Verified Cherry Lot</label>
                <select
                  required
                  value={form.inputLotId}
                  onChange={(e) => {
                    const lot = verifiedCherryLots.find(l => l.id === e.target.value);
                    setForm({
                      ...form,
                      inputLotId: e.target.value,
                      inputWeightKg: lot ? String(lot.currentQuantity) : form.inputWeightKg,
                    });
                  }}
                  className="w-full px-3 py-2 border border-coffee-200 rounded-xl focus:ring-2 focus:ring-forest-500 font-mono"
                >
                  {verifiedCherryLots.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.lotCode} — {l.currentQuantity} kg ({l.brixValue || 21.5}°Bx)
                    </option>
                  ))}
                </select>
              </div>

              {/* Method & Key Weights */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-coffee-800 mb-1">Postharvest Method</label>
                  <select
                    value={form.method}
                    onChange={(e) => setForm({ ...form, method: e.target.value })}
                    className="w-full px-3 py-2 border border-coffee-200 rounded-xl focus:ring-2 focus:ring-forest-500 font-semibold text-forest-800"
                  >
                    <option value="Anaerobic Natural">Anaerobic Natural</option>
                    <option value="Natural / Dry">Natural / Dry</option>
                    <option value="Full Washed">Full Washed</option>
                    <option value="Honey (Yellow/Red/Black)">Honey Process</option>
                    <option value="Wet Hulled (Giling Basah)">Wet Hulled (Giling Basah)</option>
                    <option value="Carbonic Maceration">Carbonic Maceration</option>
                    <option value="Experimental Yeast Ferment">Experimental Ferment</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-coffee-800 mb-1">Input Cherry (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={form.inputWeightKg}
                    onChange={(e) => setForm({ ...form, inputWeightKg: e.target.value })}
                    className="w-full px-3 py-2 border border-coffee-200 rounded-xl focus:ring-2 focus:ring-forest-500 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-coffee-800 mb-1">Expected Green Bean (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={form.greenBeanWeightKg}
                    onChange={(e) => setForm({ ...form, greenBeanWeightKg: e.target.value })}
                    className="w-full px-3 py-2 border border-coffee-200 rounded-xl focus:ring-2 focus:ring-forest-500 font-mono font-bold text-forest-900"
                  />
                </div>
              </div>

              {/* Fermentation & Drying */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-coffee-800 mb-1">Fermentation (Hours)</label>
                  <input
                    type="number"
                    value={form.fermentationHours}
                    onChange={(e) => setForm({ ...form, fermentationHours: e.target.value })}
                    className="w-full px-3 py-2 border border-coffee-200 rounded-xl focus:ring-2 focus:ring-forest-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-coffee-800 mb-1">Drying Method & Days</label>
                  <input
                    type="text"
                    value={form.dryingMethod}
                    onChange={(e) => setForm({ ...form, dryingMethod: e.target.value })}
                    className="w-full px-3 py-2 border border-coffee-200 rounded-xl focus:ring-2 focus:ring-forest-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-coffee-800 mb-1">Final Moisture (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={form.finalMoisturePercent}
                    onChange={(e) => setForm({ ...form, finalMoisturePercent: e.target.value })}
                    className="w-full px-3 py-2 border border-coffee-200 rounded-xl focus:ring-2 focus:ring-forest-500 font-mono font-bold"
                  />
                </div>
              </div>

              {/* Resource Consumption */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-coffee-800 mb-1 flex items-center gap-1">
                    <Droplets className="h-3.5 w-3.5 text-sky-600" />
                    Water Used (Liters)
                  </label>
                  <input
                    type="number"
                    value={form.waterUsedLiters}
                    onChange={(e) => setForm({ ...form, waterUsedLiters: e.target.value })}
                    className="w-full px-3 py-2 border border-coffee-200 rounded-xl focus:ring-2 focus:ring-forest-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-coffee-800 mb-1 flex items-center gap-1">
                    <Zap className="h-3.5 w-3.5 text-amber-600" />
                    Energy Used (kWh)
                  </label>
                  <input
                    type="number"
                    value={form.energyUsedKwh}
                    onChange={(e) => setForm({ ...form, energyUsedKwh: e.target.value })}
                    className="w-full px-3 py-2 border border-coffee-200 rounded-xl focus:ring-2 focus:ring-forest-500 font-mono"
                  />
                </div>
              </div>

              {/* Circular Economy Waste & Valorization */}
              <div className="p-4 rounded-xl border border-forest-200 bg-forest-50/40 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-coffee-950 flex items-center gap-1.5">
                    <Recycle className="h-4 w-4 text-forest-700" />
                    Circular Economy: Waste Generation & Valorization
                  </h4>
                  <span className="text-[10px] font-bold text-forest-800 bg-white px-2 py-0.5 rounded border border-forest-300">
                    Valorization Rate: {valPct}%
                  </span>
                </div>

                {/* Waste Item 1: Coffee Pulp / Skin */}
                <div className="grid grid-cols-3 gap-2 bg-white p-2.5 rounded-lg border border-coffee-200">
                  <div>
                    <span className="text-[10px] font-semibold text-coffee-600">Coffee Pulp (kg)</span>
                    <input
                      type="number"
                      value={pulpQty}
                      onChange={(e) => setPulpQty(e.target.value)}
                      className="w-full mt-1 px-2 py-1 border border-coffee-200 rounded font-mono"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold text-coffee-600">Valorized (kg)</span>
                    <input
                      type="number"
                      value={pulpValQty}
                      onChange={(e) => setPulpValQty(e.target.value)}
                      className="w-full mt-1 px-2 py-1 border border-coffee-200 rounded font-mono"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold text-coffee-600">Valorization Method</span>
                    <select
                      value={pulpValMethod}
                      onChange={(e) => setPulpValMethod(e.target.value)}
                      className="w-full mt-1 px-2 py-1 border border-coffee-200 rounded font-semibold text-forest-800"
                    >
                      <option value="CASCARA">Cascara Beverage</option>
                      <option value="COMPOST">Organic Compost</option>
                      <option value="BIOCHAR">Biochar Soil Amendment</option>
                      <option value="ANIMAL_FEED">Animal Feed</option>
                      <option value="FERTILIZER">Liquid Fertilizer</option>
                    </select>
                  </div>
                </div>

                {/* Waste Item 2: Parchment / Husk */}
                <div className="grid grid-cols-3 gap-2 bg-white p-2.5 rounded-lg border border-coffee-200">
                  <div>
                    <span className="text-[10px] font-semibold text-coffee-600">Parchment Husk (kg)</span>
                    <input
                      type="number"
                      value={parchmentQty}
                      onChange={(e) => setParchmentQty(e.target.value)}
                      className="w-full mt-1 px-2 py-1 border border-coffee-200 rounded font-mono"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold text-coffee-600">Valorized (kg)</span>
                    <input
                      type="number"
                      value={parchmentValQty}
                      onChange={(e) => setParchmentValQty(e.target.value)}
                      className="w-full mt-1 px-2 py-1 border border-coffee-200 rounded font-mono"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold text-coffee-600">Valorization Method</span>
                    <select
                      value={parchmentValMethod}
                      onChange={(e) => setParchmentValMethod(e.target.value)}
                      className="w-full mt-1 px-2 py-1 border border-coffee-200 rounded font-semibold text-forest-800"
                    >
                      <option value="BIOCHAR">Biochar / Carbon Capture</option>
                      <option value="COMPOST">Compost Biomass</option>
                      <option value="ACTIVATED_CARBON">Activated Carbon</option>
                      <option value="ENERGY">Biomass Fuel Pellets</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Automatic Mass Balance Preview Box */}
              <div className="p-3.5 rounded-xl border border-coffee-300 bg-coffee-50/70 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-coffee-900 flex items-center gap-1.5">
                    <Scale className="h-4 w-4 text-coffee-700" />
                    Automatic Material Balance
                  </span>
                  <span className="font-bold text-xs text-forest-800">
                    Yield: {yieldPct}% • Moisture Loss: {processLoss.toFixed(1)} kg
                  </span>
                </div>
                <div className="text-[11px] text-coffee-600 flex items-center justify-between font-mono bg-white p-2 rounded border border-coffee-200">
                  <span>Input ({inCherry} kg)</span>
                  <span>=</span>
                  <span>Green Bean ({outGreenBean} kg)</span>
                  <span>+</span>
                  <span>Waste ({totalWaste} kg)</span>
                  <span>+</span>
                  <span>Loss ({processLoss.toFixed(1)} kg)</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-coffee-100">
                <button
                  type="button"
                  onClick={() => setIsCreateBatchModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-coffee-600 hover:bg-coffee-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-forest-700 hover:bg-forest-800 text-white shadow"
                >
                  Generate Green Bean Lot & Balance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
