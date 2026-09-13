'use client';

import React, { useState, useEffect } from 'react';
import { StatusBadge } from '@/components/StatusBadge';
import { 
  Flame, Package, RefreshCw, CheckCircle2, AlertTriangle, 
  Layers, ArrowRight, ShieldCheck, Scale, Thermometer, Clock, Sparkles
} from 'lucide-react';

interface RoasteryDashboardProps {
  currentUser: any;
  onActionComplete?: () => void;
}

export const RoasteryDashboard: React.FC<RoasteryDashboardProps> = ({
  currentUser,
  onActionComplete,
}) => {
  const [activeTab, setActiveTab] = useState<'roast' | 'package' | 'history'>('roast');
  const [specialtyLots, setSpecialtyLots] = useState<any[]>([]);
  const [roastBatches, setRoastBatches] = useState<any[]>([]);
  const [packagingBatches, setPackagingBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Roasting Form State
  const [selectedGreenLotId, setSelectedGreenLotId] = useState('');
  const [machineName, setMachineName] = useState('Probat UG22 Gas Roaster');
  const [roastLevel, setRoastLevel] = useState<'LIGHT' | 'MEDIUM_LIGHT' | 'MEDIUM' | 'MEDIUM_DARK' | 'DARK'>('MEDIUM');
  const [greenWeightKg, setGreenWeightKg] = useState('15');
  const [roastedWeightKg, setRoastedWeightKg] = useState('12.8');
  const [chargeTempC, setChargeTempC] = useState('200');
  const [dropTempC, setDropTempC] = useState('212');
  const [firstCrackTimeMin, setFirstCrackTimeMin] = useState('9.2');
  const [firstCrackTempC, setFirstCrackTempC] = useState('196');
  const [totalDurationMin, setTotalDurationMin] = useState('11.5');
  const [roastNotes, setRoastNotes] = useState('Development time ratio: 18.5%. Floral aromatics maximized.');
  const [submittingRoast, setSubmittingRoast] = useState(false);
  const [roastSuccess, setRoastSuccess] = useState<string | null>(null);
  const [roastError, setRoastError] = useState<string | null>(null);

  // Packaging Form State
  const [selectedRoastBatchId, setSelectedRoastBatchId] = useState('');
  const [packageSizeGrams, setPackageSizeGrams] = useState('250');
  const [packageCount, setPackageCount] = useState('48');
  const [packagingType, setPackagingType] = useState('ONE_WAY_VALVE_FOIL');
  const [pkgNotes, setPkgNotes] = useState('Nitrogen-flushed foil pouch with degassing one-way valve.');
  const [submittingPkg, setSubmittingPkg] = useState(false);
  const [pkgSuccess, setPkgSuccess] = useState<string | null>(null);
  const [pkgError, setPkgError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      // 1. Fetch lots for green bean input
      const lotsRes = await fetch('/api/lots');
      if (lotsRes.ok) {
        const data = await lotsRes.json();
        const available = (data.lots || []).filter(
          (l: any) =>
            (l.lotType === 'GREEN_BEAN_SPECIALTY' || l.lotType.startsWith('GREEN_BEAN')) &&
            (l.status === 'VERIFIED' || l.status === 'PUBLISHED') &&
            l.currentQuantity > 0
        );
        setSpecialtyLots(available);
        if (available.length > 0 && !selectedGreenLotId) {
          setSelectedGreenLotId(available[0].id);
        }
      }

      // 2. Fetch roast batches
      const roastRes = await fetch('/api/roastery/roast');
      if (roastRes.ok) {
        const rData = await roastRes.json();
        const batches = rData.batches || [];
        setRoastBatches(batches);
        if (batches.length > 0 && !selectedRoastBatchId) {
          setSelectedRoastBatchId(batches[0].id);
        }
      }

      // 3. Fetch packaging batches
      const pkgRes = await fetch('/api/roastery/package');
      if (pkgRes.ok) {
        const pData = await pkgRes.json();
        setPackagingBatches(pData.batches || []);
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

  // Roasting Live Calculations
  const gWeight = parseFloat(greenWeightKg) || 0;
  const rWeight = parseFloat(roastedWeightKg) || 0;
  const weightLossKg = Math.max(0, gWeight - rWeight);
  const weightLossPercent = gWeight > 0 ? parseFloat(((weightLossKg / gWeight) * 100).toFixed(2)) : 0;
  const isLossTypical = weightLossPercent >= 11 && weightLossPercent <= 19;

  // Packaging Live Calculations
  const selectedBatch = roastBatches.find(b => b.id === selectedRoastBatchId);
  const availableRoastedQty = selectedBatch?.outputLot?.currentQuantity || 0;
  const sizeG = parseInt(packageSizeGrams) || 250;
  const countP = parseInt(packageCount) || 0;
  const totalPackWeightKg = parseFloat(((sizeG * countP) / 1000).toFixed(2));
  const isPackWeightValid = totalPackWeightKg <= availableRoastedQty && totalPackWeightKg > 0;

  const handleSubmitRoast = async (e: React.FormEvent) => {
    e.preventDefault();
    setRoastError(null);
    setRoastSuccess(null);

    if (gWeight <= 0 || rWeight <= 0) {
      setRoastError('Berat green bean dan roasted bean harus lebih dari 0 kg');
      return;
    }

    if (rWeight >= gWeight) {
      setRoastError('Berat roasted bean harus lebih kecil dari green bean (ada susut sangrai)');
      return;
    }

    try {
      setSubmittingRoast(true);
      const res = await fetch('/api/roastery/roast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inputLotId: selectedGreenLotId,
          machineName,
          roastLevel,
          greenWeightKg: gWeight,
          roastedWeightKg: rWeight,
          chargeTempC,
          dropTempC,
          firstCrackTimeMin,
          firstCrackTempC,
          totalRoastDurationMin: totalDurationMin,
          notes: roastNotes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal menyimpan batch sangrai');
      }

      setRoastSuccess(`Batch Sangrai ${data.batch.roastCode} berhasil dicatat! Susut: ${data.metrics.weightLossPercent}%. Child Lot: ${data.roastedLot.lotCode}`);
      await loadData();
      if (onActionComplete) onActionComplete();
    } catch (err: any) {
      setRoastError(err.message);
    } finally {
      setSubmittingRoast(false);
    }
  };

  const handleSubmitPackaging = async (e: React.FormEvent) => {
    e.preventDefault();
    setPkgError(null);
    setPkgSuccess(null);

    if (!selectedRoastBatchId) {
      setPkgError('Pilih Batch Sangrai yang akan dikemas');
      return;
    }

    if (!isPackWeightValid) {
      setPkgError(`Total kemasan (${totalPackWeightKg} kg) melebihi stok biji sangrai (${availableRoastedQty} kg)`);
      return;
    }

    try {
      setSubmittingPkg(true);
      const res = await fetch('/api/roastery/package', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roastBatchId: selectedRoastBatchId,
          packageSizeGrams: sizeG,
          packageCount: countP,
          packagingType,
          notes: pkgNotes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal menyimpan batch pengemasan');
      }

      setPkgSuccess(`Pengemasan ${data.batch.packagingCode} berhasil dicatat! Total ${countP} pack (${totalPackWeightKg} kg) berstatus 🟠 RECORDED (Pending QA Verifier).`);
      await loadData();
      if (onActionComplete) onActionComplete();
    } catch (err: any) {
      setPkgError(err.message);
    } finally {
      setSubmittingPkg(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-amber-950 via-orange-950 to-stone-900 text-white p-6 rounded-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/40">
              Module 6 • Roastery & Artisan Packaging
            </span>
            <span className="text-xs text-amber-200">From Green Bean to Retail Pouch</span>
          </div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Flame className="w-7 h-7 text-amber-400" />
            Roastery & Retail Packaging Operations
          </h1>
          <p className="text-sm text-amber-100 max-w-2xl mt-1">
            Merekam profil sangrai presisi (charge temp, first crack, drop temp), mengontrol rasio susut (shrinkage), dan mengemas kopi ritel dengan nitrogen flush dan one-way degassing valve.
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={loading}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-800/60 hover:bg-amber-800 border border-amber-500/30 rounded-xl text-xs font-medium transition shadow-sm"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Data
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 bg-white rounded-t-xl px-4 pt-3 gap-2">
        <button
          onClick={() => setActiveTab('roast')}
          className={`flex items-center gap-2 px-4 py-2.5 font-medium text-sm border-b-2 transition ${
            activeTab === 'roast'
              ? 'border-amber-600 text-amber-800 bg-amber-50/50 rounded-t-lg'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Flame className="w-4 h-4 text-amber-600" />
          1. Profil & Batch Sangrai
        </button>
        <button
          onClick={() => setActiveTab('package')}
          className={`flex items-center gap-2 px-4 py-2.5 font-medium text-sm border-b-2 transition ${
            activeTab === 'package'
              ? 'border-amber-600 text-amber-800 bg-amber-50/50 rounded-t-lg'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Package className="w-4 h-4 text-amber-600" />
          2. Pengemasan Ritel & Valve
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-2 px-4 py-2.5 font-medium text-sm border-b-2 transition ${
            activeTab === 'history'
              ? 'border-amber-600 text-amber-800 bg-amber-50/50 rounded-t-lg'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Layers className="w-4 h-4 text-amber-600" />
          Riwayat Roastery ({roastBatches.length} Sangrai / {packagingBatches.length} Kemas)
        </button>
      </div>

      {/* TAB 1: ROASTING */}
      {activeTab === 'roast' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 mb-1 flex items-center gap-2">
              <Flame className="w-5 h-5 text-amber-600" />
              Pencatatan Batch Roasting
            </h2>
            <p className="text-xs text-gray-500 mb-6">
              Merekam kurva sangrai, suhu charge, first crack, dan mengonfirmasi susut sangrai fisik.
            </p>

            {roastSuccess && (
              <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <span>{roastSuccess}</span>
              </div>
            )}

            {roastError && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-800 text-sm flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />
                <span>{roastError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitRoast} className="space-y-5">
              {/* Select Green Bean Lot */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                  1. Pilih Lot Green Bean Terverifikasi
                </label>
                {specialtyLots.length === 0 ? (
                  <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs">
                    Tidak ada Green Bean Lot terverifikasi yang tersedia. Silakan verifikasi batch pengolah atau alokasi gudang terlebih dahulu.
                  </div>
                ) : (
                  <select
                    value={selectedGreenLotId}
                    onChange={(e) => setSelectedGreenLotId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  >
                    {specialtyLots.map((lot) => (
                      <option key={lot.id} value={lot.id}>
                        {lot.lotCode} — Stok: {lot.currentQuantity} kg ({lot.lotType})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Machine & Roast Level */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                    Mesin Roasting
                  </label>
                  <select
                    value={machineName}
                    onChange={(e) => setMachineName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  >
                    <option value="Probat UG22 Gas Roaster">Probat UG22 Gas Roaster (22 kg)</option>
                    <option value="Giesen W15A Artisan">Giesen W15A Artisan (15 kg)</option>
                    <option value="Diedrich IR-12 Drum Roaster">Diedrich IR-12 Drum Roaster (12 kg)</option>
                    <option value="San Franciscan SF-25">San Franciscan SF-25 (25 kg)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                    Profil Sangrai (Roast Level)
                  </label>
                  <select
                    value={roastLevel}
                    onChange={(e) => setRoastLevel(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  >
                    <option value="LIGHT">Light Roast (Cinnamon / Filter Light - Agtron ~80)</option>
                    <option value="MEDIUM_LIGHT">Medium-Light (New England / Filter - Agtron ~72)</option>
                    <option value="MEDIUM">Medium Roast (City / Omniroast - Agtron ~62)</option>
                    <option value="MEDIUM_DARK">Medium-Dark (Full City / Espresso - Agtron ~50)</option>
                    <option value="DARK">Dark Roast (French / Vienna - Agtron ~38)</option>
                  </select>
                </div>
              </div>

              {/* Weights & Shrinkage */}
              <div className="p-4 bg-amber-50/60 border border-amber-200/80 rounded-xl space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-950 uppercase tracking-wide flex items-center gap-1.5">
                    <Scale className="w-4 h-4 text-amber-700" />
                    2. Neraca Berat & Susut Sangrai
                  </span>
                  <span className="text-xs font-mono font-semibold text-amber-800">
                    Susut Fisik: {weightLossKg.toFixed(2)} kg ({weightLossPercent}%)
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Berat Input Green Bean (kg)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={greenWeightKg}
                      onChange={(e) => setGreenWeightKg(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm font-bold text-gray-900 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Berat Output Roasted Bean (kg)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={roastedWeightKg}
                      onChange={(e) => setRoastedWeightKg(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm font-bold text-amber-800 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Shrinkage Feedback */}
                <div className="pt-2 border-t border-amber-200">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">Rentang Wajar Susut ({roastLevel}): 11.0% – 18.0%</span>
                    <span className={`font-bold ${isLossTypical ? 'text-emerald-700' : 'text-amber-700'}`}>
                      {isLossTypical ? '✓ Normal (Sesuai Standar)' : '⚠ Di Luar Nilai Tipikal'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Temperatures & Timings */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <label className="block text-[10px] font-bold text-gray-600 mb-1">
                    Charge Temp (°C)
                  </label>
                  <input
                    type="number"
                    value={chargeTempC}
                    onChange={(e) => setChargeTempC(e.target.value)}
                    className="w-full px-2 py-1 bg-white border border-gray-300 rounded text-xs font-bold text-gray-800"
                  />
                </div>

                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <label className="block text-[10px] font-bold text-gray-600 mb-1">
                    First Crack Temp (°C)
                  </label>
                  <input
                    type="number"
                    value={firstCrackTempC}
                    onChange={(e) => setFirstCrackTempC(e.target.value)}
                    className="w-full px-2 py-1 bg-white border border-gray-300 rounded text-xs font-bold text-gray-800"
                  />
                </div>

                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <label className="block text-[10px] font-bold text-gray-600 mb-1">
                    Drop Temp (°C)
                  </label>
                  <input
                    type="number"
                    value={dropTempC}
                    onChange={(e) => setDropTempC(e.target.value)}
                    className="w-full px-2 py-1 bg-white border border-gray-300 rounded text-xs font-bold text-gray-800"
                  />
                </div>

                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <label className="block text-[10px] font-bold text-gray-600 mb-1">
                    Total Durasi (menit)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={totalDurationMin}
                    onChange={(e) => setTotalDurationMin(e.target.value)}
                    className="w-full px-2 py-1 bg-white border border-gray-300 rounded text-xs font-bold text-gray-800"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                  Catatan Roaster & Cupping Profil
                </label>
                <input
                  type="text"
                  value={roastNotes}
                  onChange={(e) => setRoastNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  placeholder="Catatan profil sangrai..."
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submittingRoast || specialtyLots.length === 0}
                className="w-full py-3 px-4 bg-amber-700 hover:bg-amber-800 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition shadow-md disabled:bg-gray-300"
              >
                {submittingRoast ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Mencatat Batch Roasting & Mengaitkan DAG...
                  </>
                ) : (
                  <>
                    <Flame className="w-4 h-4" />
                    Simpan Batch Sangrai & Terbitkan Roasted Bean Lot
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Side Info */}
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-amber-50 to-stone-50 border border-amber-200/80 rounded-2xl p-5 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-amber-950 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600" />
                Standar Mutu Roasting
              </h3>
              <ul className="space-y-2 text-xs text-amber-900">
                <li className="flex items-start gap-1.5">
                  <span className="text-amber-600 font-bold">•</span>
                  <span><strong>Konsistensi Susut:</strong> Kehilangan kadar air 12%–16% adalah indikator sangrai merata tanpa pemanggangan berlebih (baking).</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-amber-600 font-bold">•</span>
                  <span><strong>Silsilah DAG Penuh:</strong> Roasted bean mewarisi rekam jejak poligon kebun, panen Brix, dan cupping gudang.</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-amber-600 font-bold">•</span>
                  <span><strong>Child Lot Otomatis:</strong> Menerbitkan lot baru dengan sufiks <code>-RB-</code> berstatus 🟠 <code>RECORDED</code>.</span>
                </li>
              </ul>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                Stok Roastery Aktif
              </h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span className="text-[10px] text-gray-500 font-medium">Batch Disangrai</span>
                  <p className="text-lg font-bold text-gray-800">{roastBatches.length} Batch</p>
                </div>
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-100">
                  <span className="text-[10px] text-amber-700 font-medium">Batch Dikemas</span>
                  <p className="text-lg font-bold text-amber-900">{packagingBatches.length} Batch</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PACKAGING */}
      {activeTab === 'package' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 mb-1 flex items-center gap-2">
              <Package className="w-5 h-5 text-amber-600" />
              Pengemasan Kopi Ritel
            </h2>
            <p className="text-xs text-gray-500 mb-6">
              Mengemas biji sangrai ke dalam pouch berventilasi (one-way valve), menghitung masa simpan (best before), dan menyiapkan lot untuk verifikasi QA.
            </p>

            {pkgSuccess && (
              <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <span>{pkgSuccess}</span>
              </div>
            )}

            {pkgError && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-800 text-sm flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />
                <span>{pkgError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitPackaging} className="space-y-5">
              {/* Select Roast Batch */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                  1. Pilih Batch Sangrai (Input Biji Sangrai)
                </label>
                {roastBatches.length === 0 ? (
                  <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs">
                    Belum ada batch sangrai yang tercatat. Silakan lakukan sangrai di tab &quot;Profil & Batch Sangrai&quot; terlebih dahulu.
                  </div>
                ) : (
                  <select
                    value={selectedRoastBatchId}
                    onChange={(e) => setSelectedRoastBatchId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  >
                    {roastBatches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.roastCode} — {b.roastLevel} ({b.outputLot?.currentQuantity || 0} kg tersisa)
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Package Specs */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                    Ukuran Kemasan (gram)
                  </label>
                  <select
                    value={packageSizeGrams}
                    onChange={(e) => setPackageSizeGrams(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  >
                    <option value="100">100 gram (Sample / Drip Pack)</option>
                    <option value="200">200 gram (Retail Pouch)</option>
                    <option value="250">250 gram (Standar Spesialti)</option>
                    <option value="500">500 gram (Pouch Besar)</option>
                    <option value="1000">1000 gram / 1 kg (Commercial)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                    Jumlah Pack (Unit)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={packageCount}
                    onChange={(e) => setPackageCount(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm font-bold text-gray-900 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                    Jenis Kemasan
                  </label>
                  <select
                    value={packagingType}
                    onChange={(e) => setPackagingType(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  >
                    <option value="ONE_WAY_VALVE_FOIL">Aluminium Foil + One-Way Valve</option>
                    <option value="ECO_BIODEGRADABLE">Eco-Kraft Biodegradable Valve</option>
                    <option value="TIN_CANISTER">Artisan Tin Canister (Airtight)</option>
                  </select>
                </div>
              </div>

              {/* Packaging Balance Bar */}
              <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-gray-700">Kebutuhan Biji Sangrai:</span>
                  <span className={`font-bold ${isPackWeightValid ? 'text-emerald-700' : 'text-red-600'}`}>
                    {totalPackWeightKg.toFixed(2)} kg dari {availableRoastedQty.toFixed(2)} kg stok{' '}
                    {isPackWeightValid ? '(Valid ✓)' : '(Melebihi Stok!)'}
                  </span>
                </div>
                <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                  <div
                    style={{
                      width: `${availableRoastedQty > 0 ? Math.min(100, (totalPackWeightKg / availableRoastedQty) * 100) : 0}%`,
                    }}
                    className={`h-full ${isPackWeightValid ? 'bg-amber-600' : 'bg-red-500'}`}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-gray-500 pt-1">
                  <span>Sisa roasted bean setelah dikemas: {(Math.max(0, availableRoastedQty - totalPackWeightKg)).toFixed(2)} kg</span>
                  <span>Masa simpan: 12 Bulan (Degassing Optimal)</span>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                  Catatan Kemasan & Batching
                </label>
                <input
                  type="text"
                  value={pkgNotes}
                  onChange={(e) => setPkgNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  placeholder="Catatan seal, tanggal produksi..."
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submittingPkg || !isPackWeightValid || roastBatches.length === 0}
                className="w-full py-3 px-4 bg-amber-700 hover:bg-amber-800 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition shadow-md disabled:bg-gray-300"
              >
                {submittingPkg ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Menyimpan Batch Kemasan...
                  </>
                ) : (
                  <>
                    <Package className="w-4 h-4" />
                    Simpan Batch Kemasan Ritel (Pending Verifikasi QA)
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Side Info */}
          <div className="space-y-4">
            <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-3">
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                Batch Kemasan Terkini ({packagingBatches.length})
              </h4>
              {packagingBatches.length === 0 ? (
                <p className="text-xs text-gray-400">Belum ada kemasan yang dicatat.</p>
              ) : (
                <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                  {packagingBatches.map((p) => (
                    <div key={p.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-xs">
                      <div className="flex items-center justify-between font-mono font-bold text-gray-800">
                        <span>{p.packagingCode}</span>
                        <StatusBadge status={p.status} />
                      </div>
                      <p className="text-gray-600 text-[11px] mt-0.5">
                        {p.packageCount} packs @ {p.packageSizeGrams}g ({p.totalWeightKg} kg)
                      </p>
                      <p className="text-gray-400 text-[10px] mt-1">
                        Best Before: {new Date(p.bestBeforeDate).toLocaleDateString('id-ID')}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: HISTORY */}
      {activeTab === 'history' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Flame className="w-5 h-5 text-amber-600" />
              Riwayat Batch Sangrai (Roasting)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500 uppercase tracking-wider">
                    <th className="py-3 px-3">Kode Roasting</th>
                    <th className="py-3 px-3">Profil</th>
                    <th className="py-3 px-3">Mesin</th>
                    <th className="py-3 px-3">Input Green</th>
                    <th className="py-3 px-3">Output Roasted</th>
                    <th className="py-3 px-3">Susut %</th>
                    <th className="py-3 px-3">Drop Temp</th>
                    <th className="py-3 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {roastBatches.map((b) => (
                    <tr key={b.id} className="hover:bg-gray-50">
                      <td className="py-3 px-3 font-mono font-bold text-gray-900">{b.roastCode}</td>
                      <td className="py-3 px-3 font-medium text-amber-800">{b.roastLevel}</td>
                      <td className="py-3 px-3 text-gray-600">{b.machineName}</td>
                      <td className="py-3 px-3">{b.greenWeightKg} kg</td>
                      <td className="py-3 px-3 font-bold text-gray-900">{b.roastedWeightKg} kg</td>
                      <td className="py-3 px-3 font-mono text-amber-700">{b.weightLossPercent}%</td>
                      <td className="py-3 px-3 text-gray-600">{b.dropTempC}°C</td>
                      <td className="py-3 px-3"><StatusBadge status={b.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
