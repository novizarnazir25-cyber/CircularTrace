'use client';

import React, { useState, useEffect } from 'react';
import { StatusBadge } from '@/components/StatusBadge';
import { 
  ClipboardCheck, CheckCircle2, AlertTriangle, Scale, Recycle, 
  Droplets, Zap, Lock, RefreshCw, Layers, ArrowRight 
} from 'lucide-react';

interface ProcessorVerifierDashboardProps {
  currentUser: any;
  onVerificationComplete?: () => void;
}

export const ProcessorVerifierDashboard: React.FC<ProcessorVerifierDashboardProps> = ({ 
  currentUser, 
  onVerificationComplete 
}) => {
  const [pendingBatches, setPendingBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBatch, setSelectedBatch] = useState<any>(null);

  // Review Form
  const [reviewForm, setReviewForm] = useState({
    decision: 'APPROVED',
    inspectedMoisturePercent: '11.2',
    massBalanceAuditStatus: 'VALIDATED',
    remarks: 'Mass balance reconciled within standard physical recovery bounds. Waste valorization to cascara & biochar audited with evidence.',
  });

  const loadQueue = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/processor-verifier/queue');
      if (res.ok) {
        const data = await res.json();
        setPendingBatches(data.pendingBatches || []);
        if (data.pendingBatches?.length > 0 && !selectedBatch) {
          selectBatchForReview(data.pendingBatches[0]);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const selectBatchForReview = (b: any) => {
    setSelectedBatch(b);
    setReviewForm(prev => ({
      ...prev,
      inspectedMoisturePercent: String(b.finalMoisturePercent || '11.2'),
      massBalanceAuditStatus: b.materialBalance?.isBalanced ? 'VALIDATED' : 'DISCREPANCY',
    }));
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const handleExecuteVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBatch) return;

    try {
      const res = await fetch('/api/processor-verifier/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          batchId: selectedBatch.id,
          ...reviewForm,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        alert(`Processor Verification Success! Green Bean Lot ${data.lot.lotCode} updated to ${data.lot.status}. Anchored on Blockchain Block #${data.blockchainReceipt?.blockNumber || 'Pending'}.`);
        setSelectedBatch(null);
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

  const bal = selectedBatch?.materialBalance;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-coffee-200 p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-xl bg-forest-50 border border-forest-200 flex items-center justify-center text-forest-700">
            <ClipboardCheck className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-coffee-900">Processor Verifier Station</h2>
            <p className="text-xs text-coffee-600 mt-0.5">
              Audits postharvest methods, mass balance reconciliation, green bean yield, and waste valorization rates.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-coffee-400">Queue</span>
            <p className="text-lg font-black text-forest-800">{pendingBatches.length} Batches Pending</p>
          </div>
          <button
            onClick={loadQueue}
            className="p-2 rounded-xl border border-coffee-200 hover:bg-coffee-50 text-coffee-600 transition"
            title="Refresh"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pending Batches Queue */}
        <div className="lg:col-span-5 space-y-3">
          <h3 className="text-xs font-bold text-coffee-700 uppercase tracking-wider">
            Pending Postharvest Batches ({pendingBatches.length})
          </h3>

          {pendingBatches.map((b) => (
            <div
              key={b.id}
              onClick={() => selectBatchForReview(b)}
              className={`p-4 rounded-2xl border cursor-pointer transition ${
                selectedBatch?.id === b.id
                  ? 'bg-forest-50/70 border-forest-400 shadow-sm ring-1 ring-forest-400'
                  : 'bg-white border-coffee-200 hover:border-coffee-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-xs text-coffee-900">{b.batchCode}</span>
                <StatusBadge status={b.outputLot?.status || 'RECORDED'} size="sm" />
              </div>

              <div className="mt-2 flex items-center justify-between text-xs text-coffee-800">
                <span className="font-semibold text-forest-800">{b.method}</span>
                <span className="font-bold">{b.greenBeanWeightKg} kg Green Bean</span>
              </div>

              <p className="text-[11px] text-coffee-500 mt-1">
                From Cherry: <span className="font-mono font-bold text-coffee-800">{b.inputLot?.lotCode}</span> ({b.inputWeightKg} kg)
              </p>
            </div>
          ))}

          {pendingBatches.length === 0 && (
            <div className="bg-white rounded-2xl border border-dashed border-coffee-200 p-8 text-center text-xs text-coffee-500">
              <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto mb-2" />
              All processing batches verified and up to date!
            </div>
          )}
        </div>

        {/* Verification & Mass Balance Audit Sheet */}
        <div className="lg:col-span-7">
          {selectedBatch ? (
            <div className="bg-white rounded-2xl border border-coffee-200 p-6 shadow-sm space-y-6">
              <div className="border-b border-coffee-100 pb-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-forest-700 uppercase tracking-wider">
                    Mass Balance & Circularity Audit
                  </span>
                  <span className="font-mono text-xs text-coffee-500">Batch: {selectedBatch.batchCode}</span>
                </div>
                <h3 className="text-lg font-bold text-coffee-950 font-mono mt-1">
                  Child Lot: {selectedBatch.outputLot?.lotCode}
                </h3>
              </div>

              {/* Mass Balance Audit KPI Box */}
              <div className="bg-coffee-50/70 p-4 rounded-xl border border-coffee-200 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-coffee-900 flex items-center gap-1.5">
                    <Scale className="h-4 w-4 text-coffee-700" />
                    Material Balance Reconciliation
                  </span>
                  <span className="font-bold px-2 py-0.5 rounded text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-300">
                    Yield: {bal?.yieldPercent}% (Within 16-22% Standard)
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center font-mono">
                  <div className="bg-white p-2 rounded border border-coffee-200">
                    <span className="text-[10px] text-coffee-500 block">Input Cherry</span>
                    <strong className="text-coffee-900 text-xs">{bal?.inputCherryKg} kg</strong>
                  </div>
                  <div className="bg-white p-2 rounded border border-coffee-200">
                    <span className="text-[10px] text-forest-600 block">Green Bean</span>
                    <strong className="text-forest-800 text-xs">{bal?.greenBeanYieldKg} kg</strong>
                  </div>
                  <div className="bg-white p-2 rounded border border-coffee-200">
                    <span className="text-[10px] text-coffee-500 block">Total Waste</span>
                    <strong className="text-coffee-900 text-xs">{bal?.wasteTotalKg} kg</strong>
                  </div>
                  <div className="bg-white p-2 rounded border border-coffee-200">
                    <span className="text-[10px] text-coffee-400 block">Moisture Loss</span>
                    <strong className="text-coffee-600 text-xs">{bal?.processLossKg} kg</strong>
                  </div>
                </div>

                {/* Circular Economy Valorization Rate */}
                <div className="flex items-center justify-between pt-2 border-t border-coffee-200">
                  <span className="text-coffee-700 flex items-center gap-1">
                    <Recycle className="h-3.5 w-3.5 text-forest-700" />
                    Waste Valorization Rate:
                  </span>
                  <span className="font-bold text-emerald-700 font-mono">
                    {bal?.valorizationPercent}% of Waste Valorized
                  </span>
                </div>
              </div>

              {/* Waste Breakdown Table */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-coffee-800">Recorded Waste Biomass & Destination</span>
                <div className="border border-coffee-200 rounded-xl overflow-hidden text-xs">
                  <table className="w-full text-left">
                    <thead className="bg-coffee-50 font-semibold text-[10px] text-coffee-600 uppercase">
                      <tr>
                        <th className="px-3 py-2">Waste Type</th>
                        <th className="px-3 py-2">Generated</th>
                        <th className="px-3 py-2">Valorized</th>
                        <th className="px-3 py-2">Valorization Method</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-coffee-100">
                      {selectedBatch.wasteRecords?.map((w: any) => (
                        <tr key={w.id}>
                          <td className="px-3 py-2 font-semibold">{w.wasteType}</td>
                          <td className="px-3 py-2 font-mono">{w.quantity} kg</td>
                          <td className="px-3 py-2 font-mono text-emerald-700 font-bold">{w.valorizedQuantity} kg</td>
                          <td className="px-3 py-2 text-forest-800 font-medium">{w.valorizationMethod || 'COMPOST'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Verification Decision Form */}
              <form onSubmit={handleExecuteVerification} className="space-y-4 text-xs">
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
                      Request Correction
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-coffee-800 mb-1">Inspected Final Moisture (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={reviewForm.inspectedMoisturePercent}
                      onChange={(e) => setReviewForm({ ...reviewForm, inspectedMoisturePercent: e.target.value })}
                      className="w-full px-3 py-2 border border-coffee-200 rounded-xl focus:ring-2 focus:ring-forest-500 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-coffee-800 mb-1">Mass Balance Audit Status</label>
                    <select
                      value={reviewForm.massBalanceAuditStatus}
                      onChange={(e) => setReviewForm({ ...reviewForm, massBalanceAuditStatus: e.target.value })}
                      className="w-full px-3 py-2 border border-coffee-200 rounded-xl focus:ring-2 focus:ring-forest-500 font-semibold text-emerald-800"
                    >
                      <option value="VALIDATED">Validated & Reconciled</option>
                      <option value="DISCREPANCY">Discrepancy / Anomaly Flagged</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-coffee-800 mb-1">Verifier Remarks & Cupping Notes</label>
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
                    Sign Verification & Anchor Green Bean Lot to Blockchain
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-coffee-200 p-12 text-center text-xs text-coffee-400">
              Select a postharvest batch from the queue on the left to audit mass balance and valorization.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
