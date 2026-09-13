'use client';

import React, { useState, useEffect } from 'react';
import { StatusBadge } from '@/components/StatusBadge';
import { 
  ClipboardCheck, CheckCircle2, AlertTriangle, FileText, Lock, 
  Search, RefreshCw, UserCheck, MapPin, Scale, Award 
} from 'lucide-react';

interface FarmerVerifierDashboardProps {
  currentUser: any;
  onVerificationComplete?: () => void;
}

export const FarmerVerifierDashboard: React.FC<FarmerVerifierDashboardProps> = ({ 
  currentUser, 
  onVerificationComplete 
}) => {
  const [pendingLots, setPendingLots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLot, setSelectedLot] = useState<any>(null);

  // Review Form
  const [reviewForm, setReviewForm] = useState({
    decision: 'APPROVED',
    brix: '21.5',
    sampleId: 'SMP-2026-081',
    instrument: 'Atago PAL-1 Digital Pocket Refractometer',
    bastNumber: 'BAST-SLK-2026-09-001',
    receivingParty: 'Solok Eco-Processing Mill / Koperasi Solok Radjo',
    weightKg: '1000',
    signatory: currentUser?.name || 'Hendra Saputra (Field Verifier)',
    remarks: 'Cherries inspected in field. High uniformity, deep crimson red. Refractometer Brix verified.',
  });

  const loadQueue = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/farmer-verifier/queue');
      if (res.ok) {
        const data = await res.json();
        setPendingLots(data.pendingLots || []);
        if (data.pendingLots?.length > 0 && !selectedLot) {
          selectLotForReview(data.pendingLots[0]);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const selectLotForReview = (lot: any) => {
    setSelectedLot(lot);
    setReviewForm(prev => ({
      ...prev,
      weightKg: String(lot.currentQuantity || lot.initialQuantity),
      bastNumber: `BAST-SLK-2026-${String(Date.now()).slice(-4)}`,
      sampleId: `SMP-${lot.lotCode.slice(-6)}`,
    }));
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const handleExecuteVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLot) return;

    try {
      const res = await fetch('/api/farmer-verifier/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lotId: selectedLot.id,
          ...reviewForm,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        alert(`Verification Success! Lot status updated to ${data.lot.status}. Anchored on Blockchain Block #${data.blockchainReceipt?.blockNumber || 'Pending'}.`);
        setSelectedLot(null);
        await loadQueue();
        if (onVerificationComplete) onVerificationComplete();
      } else {
        const err = await res.json();
        alert(`Error: ${err.error}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Brix sweetness tier calculation
  const brixVal = parseFloat(reviewForm.brix) || 0;
  let brixRating = { text: 'Low Sweetness', color: 'text-amber-700 bg-amber-50 border-amber-200' };
  if (brixVal >= 22) {
    brixRating = { text: 'Exceptional Ultra-Sweet Cherry (Specialty Reserve)', color: 'text-emerald-800 bg-emerald-100 border-emerald-300' };
  } else if (brixVal >= 20) {
    brixRating = { text: 'High Specialty Sweetness (Top Grade)', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
  } else if (brixVal >= 18) {
    brixRating = { text: 'Standard Good Ripeness', color: 'text-blue-700 bg-blue-50 border-blue-200' };
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-coffee-200 p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-xl bg-forest-50 border border-forest-200 flex items-center justify-center text-forest-700">
            <ClipboardCheck className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-coffee-900">Farmer Verifier Inspection Station</h2>
            <p className="text-xs text-coffee-600 mt-0.5">
              Multi-stakeholder verification: Farm identity, GPS polygon, Harvest Brix refractometer test, and BAST handover signing.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-coffee-400">Queue</span>
            <p className="text-lg font-black text-forest-800">{pendingLots.length} Lots Pending</p>
          </div>
          <button
            onClick={loadQueue}
            className="p-2 rounded-xl border border-coffee-200 hover:bg-coffee-50 text-coffee-600 transition"
            title="Refresh Queue"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pending Queue List */}
        <div className="lg:col-span-5 space-y-3">
          <h3 className="text-xs font-bold text-coffee-700 uppercase tracking-wider">
            Pending Cherry Lots ({pendingLots.length})
          </h3>

          {pendingLots.map((lot) => (
            <div
              key={lot.id}
              onClick={() => selectLotForReview(lot)}
              className={`p-4 rounded-2xl border cursor-pointer transition ${
                selectedLot?.id === lot.id
                  ? 'bg-forest-50/70 border-forest-400 shadow-sm ring-1 ring-forest-400'
                  : 'bg-white border-coffee-200 hover:border-coffee-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-xs text-coffee-900">{lot.lotCode}</span>
                <StatusBadge status={lot.status} size="sm" />
              </div>

              <div className="mt-2 flex items-center justify-between text-xs text-coffee-700">
                <span>{lot.harvest?.farmerUser?.name || 'Farmer'}</span>
                <span className="font-bold text-coffee-900">{lot.currentQuantity} kg</span>
              </div>

              <p className="text-[11px] text-coffee-500 mt-1 flex items-center gap-1">
                <MapPin className="h-3 w-3 text-coffee-400" />
                {lot.harvest?.farm?.name || 'Kebun'} • {lot.harvest?.coffeeVariety || 'Arabica'}
              </p>
            </div>
          ))}

          {pendingLots.length === 0 && (
            <div className="bg-white rounded-2xl border border-dashed border-coffee-200 p-8 text-center text-xs text-coffee-500">
              <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto mb-2" />
              No lots awaiting inspection in queue. All lots up to date!
            </div>
          )}
        </div>

        {/* Verification Form */}
        <div className="lg:col-span-7">
          {selectedLot ? (
            <div className="bg-white rounded-2xl border border-coffee-200 p-6 shadow-sm space-y-6">
              <div className="border-b border-coffee-100 pb-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-forest-700 uppercase tracking-wider">
                    Verification In-Progress
                  </span>
                  <span className="font-mono text-xs text-coffee-500">Lot ID: {selectedLot.id.slice(0, 8)}...</span>
                </div>
                <h3 className="text-lg font-bold text-coffee-950 font-mono mt-1">{selectedLot.lotCode}</h3>
              </div>

              {/* Farmer & Farm Overview for Verifier */}
              <div className="grid grid-cols-2 gap-3 text-xs bg-coffee-50/70 p-3.5 rounded-xl border border-coffee-200">
                <div>
                  <span className="text-[10px] font-semibold text-coffee-500 uppercase">Farmer & Group</span>
                  <p className="font-bold text-coffee-900 mt-0.5">
                    {selectedLot.harvest?.farmerUser?.name} ({selectedLot.organization?.name})
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-semibold text-coffee-500 uppercase">Farm Location</span>
                  <p className="font-bold text-coffee-900 mt-0.5">
                    {selectedLot.harvest?.farm?.name} ({selectedLot.harvest?.farm?.village})
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-semibold text-coffee-500 uppercase">EUDR GPS Polygon</span>
                  <p className="font-bold text-emerald-700 mt-0.5 flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Polygon Verified ({selectedLot.harvest?.farm?.areaHa || 2.5} Ha)
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-semibold text-coffee-500 uppercase">Submitted Tonnage</span>
                  <p className="font-bold text-coffee-900 mt-0.5">
                    {selectedLot.currentQuantity} kg Red Cherry
                  </p>
                </div>
              </div>

              <form onSubmit={handleExecuteVerification} className="space-y-4 text-xs">
                {/* Decision Selector */}
                <div>
                  <label className="block font-semibold text-coffee-800 mb-1">Verification Decision</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setReviewForm({ ...reviewForm, decision: 'APPROVED' })}
                      className={`py-2 text-xs font-bold rounded-xl border flex items-center justify-center gap-1.5 transition ${
                        reviewForm.decision === 'APPROVED'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-400 ring-2 ring-emerald-400'
                          : 'border-coffee-200 text-coffee-600'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      Approve (Verified)
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewForm({ ...reviewForm, decision: 'REVISION_REQUESTED' })}
                      className={`py-2 text-xs font-bold rounded-xl border flex items-center justify-center gap-1.5 transition ${
                        reviewForm.decision === 'REVISION_REQUESTED'
                          ? 'bg-rose-50 text-rose-800 border-rose-400 ring-2 ring-rose-400'
                          : 'border-coffee-200 text-coffee-600'
                      }`}
                    >
                      <AlertTriangle className="h-4 w-4 text-rose-600" />
                      Request Revision
                    </button>
                  </div>
                </div>

                {/* Brix Refractometer Test */}
                <div className="p-3.5 rounded-xl border border-forest-200 bg-forest-50/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-coffee-900 flex items-center gap-1.5">
                      <Award className="h-4 w-4 text-forest-700" />
                      Refractometer Brix Test (°Bx)
                    </label>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${brixRating.color}`}>
                      {brixRating.text}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="text-[11px] text-coffee-600">Brix Value (°Bx)</span>
                      <input
                        type="number"
                        step="0.1"
                        required
                        value={reviewForm.brix}
                        onChange={(e) => setReviewForm({ ...reviewForm, brix: e.target.value })}
                        className="w-full mt-1 px-3 py-2 border border-coffee-200 rounded-xl focus:ring-2 focus:ring-forest-500 font-mono font-bold text-forest-900"
                        placeholder="e.g. 21.5"
                      />
                    </div>
                    <div>
                      <span className="text-[11px] text-coffee-600">Test Instrument</span>
                      <input
                        type="text"
                        value={reviewForm.instrument}
                        onChange={(e) => setReviewForm({ ...reviewForm, instrument: e.target.value })}
                        className="w-full mt-1 px-3 py-2 border border-coffee-200 rounded-xl focus:ring-2 focus:ring-forest-500"
                      />
                    </div>
                  </div>
                </div>

                {/* BAST Handover Documentation */}
                <div className="p-3.5 rounded-xl border border-coffee-200 bg-coffee-50/40 space-y-3">
                  <label className="font-bold text-coffee-900 flex items-center gap-1.5">
                    <FileText className="h-4 w-4 text-coffee-700" />
                    BAST Handover Documentation
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="text-[11px] text-coffee-600">BAST Number</span>
                      <input
                        type="text"
                        required
                        value={reviewForm.bastNumber}
                        onChange={(e) => setReviewForm({ ...reviewForm, bastNumber: e.target.value })}
                        className="w-full mt-1 px-3 py-2 border border-coffee-200 rounded-xl focus:ring-2 focus:ring-forest-500 font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-[11px] text-coffee-600">Verified Weight (kg)</span>
                      <input
                        type="number"
                        step="0.1"
                        required
                        value={reviewForm.weightKg}
                        onChange={(e) => setReviewForm({ ...reviewForm, weightKg: e.target.value })}
                        className="w-full mt-1 px-3 py-2 border border-coffee-200 rounded-xl focus:ring-2 focus:ring-forest-500 font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="text-[11px] text-coffee-600">Receiving Processor / Party</span>
                    <input
                      type="text"
                      value={reviewForm.receivingParty}
                      onChange={(e) => setReviewForm({ ...reviewForm, receivingParty: e.target.value })}
                      className="w-full mt-1 px-3 py-2 border border-coffee-200 rounded-xl focus:ring-2 focus:ring-forest-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-coffee-800 mb-1">Verifier Remarks & Signatory</label>
                  <textarea
                    rows={2}
                    value={reviewForm.remarks}
                    onChange={(e) => setReviewForm({ ...reviewForm, remarks: e.target.value })}
                    className="w-full px-3 py-2 border border-coffee-200 rounded-xl focus:ring-2 focus:ring-forest-500"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-3 text-xs font-bold rounded-xl bg-forest-700 hover:bg-forest-800 text-white shadow-md transition flex items-center justify-center gap-2"
                  >
                    <Lock className="h-4 w-4" />
                    Sign Digital Verification & Anchor to Blockchain
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-coffee-200 p-12 text-center text-xs text-coffee-400">
              Select a lot from the left queue to begin verification and Brix refractometer inspection.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
