'use client';

import React, { useState, useEffect } from 'react';
import { StatusBadge } from '@/components/StatusBadge';
import { 
  ClipboardCheck, CheckCircle2, AlertTriangle, QrCode as QrIcon, 
  ShieldCheck, RefreshCw, Award, Lock, ExternalLink, Printer, FileText, Check
} from 'lucide-react';

interface WarehouseQaDashboardProps {
  currentUser: any;
  onVerificationComplete?: () => void;
}

export const WarehouseQaDashboard: React.FC<WarehouseQaDashboardProps> = ({
  currentUser,
  onVerificationComplete,
}) => {
  const [allocations, setAllocations] = useState<any[]>([]);
  const [selectedAllocation, setSelectedAllocation] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // QA Inspection Form
  const [cuppingScore, setCuppingScore] = useState('86.5');
  const [primaryDefects, setPrimaryDefects] = useState('0');
  const [secondaryDefects, setSecondaryDefects] = useState('2');
  const [moisturePercent, setMoisturePercent] = useState('11.2');
  const [flavorNotes, setFlavorNotes] = useState('Bergamot, Jasmine, Brown Sugar, Clean Citrus Finish');
  const [remarks, setRemarks] = useState('Specialty Grade 1 standard met. EUDR zero-deforestation provenance verified.');
  const [decision, setDecision] = useState<'APPROVED' | 'REVISION_REQUESTED'>('APPROVED');
  const [submittingQa, setSubmittingQa] = useState(false);
  const [qaSuccess, setQaSuccess] = useState<any>(null);
  const [qaError, setQaError] = useState<string | null>(null);

  // QR Publish State
  const [publishingQr, setPublishingQr] = useState(false);
  const [publishedQrData, setPublishedQrData] = useState<any>(null);
  const [qrError, setQrError] = useState<string | null>(null);

  const loadAllocations = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/warehouse/allocations');
      if (res.ok) {
        const data = await res.json();
        const allocs = data.allocations || [];
        setAllocations(allocs);
        if (allocs.length > 0 && !selectedAllocation) {
          setSelectedAllocation(allocs[0]);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllocations();
  }, []);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAllocation) return;

    setQaError(null);
    setQaSuccess(null);
    setPublishedQrData(null);

    try {
      setSubmittingQa(true);
      const res = await fetch('/api/warehouse/qa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          allocationId: selectedAllocation.id,
          decision,
          cuppingScore: parseFloat(cuppingScore),
          defectCountPrimary: parseInt(primaryDefects),
          defectCountSecondary: parseInt(secondaryDefects),
          moisturePercent: parseFloat(moisturePercent),
          flavorNotes,
          remarks,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Verifikasi QA gagal');
      }

      setQaSuccess(data);
      await loadAllocations();
      if (onVerificationComplete) onVerificationComplete();
    } catch (err: any) {
      setQaError(err.message);
    } finally {
      setSubmittingQa(false);
    }
  };

  const handlePublishQr = async (lotId: string) => {
    setQrError(null);
    try {
      setPublishingQr(true);
      const res = await fetch('/api/warehouse/export-qr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lotId }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal menerbitkan QR Ekspor');
      }

      setPublishedQrData(data.qr);
      await loadAllocations();
      if (onVerificationComplete) onVerificationComplete();
    } catch (err: any) {
      setQrError(err.message);
    } finally {
      setPublishingQr(false);
    }
  };

  const isVerifiedForExport =
    selectedAllocation?.status === 'VERIFIED_FOR_EXPORT' ||
    qaSuccess?.verification?.status === 'APPROVED';

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white p-6 rounded-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              Station QA Verifier • Gudang & Ekspor
            </span>
            <span className="text-xs text-emerald-200">SCAA Cupping & B2B Traceability QR Publication</span>
          </div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ClipboardCheck className="w-7 h-7 text-emerald-300" />
            Warehouse QA Verification & Export Gate
          </h1>
          <p className="text-sm text-emerald-100 max-w-2xl mt-1">
            Audit sensorik dan fisik green bean grade specialty, verifikasi batas cacat primer/sekunder, validasi kadar air &lt;12%, serta penerbitan QR Code Ekspor dengan paspor blockchain.
          </p>
        </div>

        <button
          onClick={loadAllocations}
          disabled={loading}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700/60 hover:bg-emerald-700 border border-emerald-500/30 rounded-xl text-xs font-medium transition shadow-sm"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Antrean QA
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Allocation Queue */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-600" />
              Antrean Batch Gudang ({allocations.length})
            </h2>
            <span className="text-[11px] text-gray-500">Pilih untuk audit</span>
          </div>

          {allocations.length === 0 ? (
            <div className="p-8 text-center text-gray-400 text-xs">
              Tidak ada alokasi gudang yang ditemukan.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
              {allocations.map((a) => {
                const isSelected = selectedAllocation?.id === a.id;
                const isVerified = a.status === 'VERIFIED_FOR_EXPORT';
                return (
                  <div
                    key={a.id}
                    onClick={() => {
                      setSelectedAllocation(a);
                      setQaSuccess(null);
                      setPublishedQrData(null);
                    }}
                    className={`p-3.5 rounded-xl border cursor-pointer transition ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/50 shadow-sm ring-1 ring-emerald-500'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono font-bold text-xs text-gray-900">
                        {a.allocationCode}
                      </span>
                      <StatusBadge status={isVerified ? 'VERIFIED' : 'RECORDED'} />
                    </div>
                    <div className="text-xs text-gray-600 space-y-0.5">
                      <p>
                        Specialty: <strong className="text-emerald-700">{a.specialtyWeightKg} kg</strong>
                      </p>
                      <p className="text-[11px] text-gray-400">
                        Parent: {a.parentLot?.lotCode || a.parentLotId}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Middle & Right Column: Inspection Station */}
        <div className="lg:col-span-2 space-y-6">
          {selectedAllocation ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-gray-100 gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-gray-900">
                      Audit SCAA Cupping & Fisik: {selectedAllocation.allocationCode}
                    </h3>
                    <StatusBadge
                      status={
                        selectedAllocation.status === 'VERIFIED_FOR_EXPORT'
                          ? 'VERIFIED'
                          : 'RECORDED'
                      }
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Parent Green Bean: <code className="font-mono">{selectedAllocation.parentLot?.lotCode}</code> • 
                    Fraksi Specialty: <strong>{selectedAllocation.specialtyWeightKg} kg</strong>
                  </p>
                </div>

                {isVerifiedForExport && (
                  <button
                    onClick={() => handlePublishQr(selectedAllocation.specialtyChildLotId)}
                    disabled={publishingQr}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl text-xs font-bold shadow-md transition"
                  >
                    <QrIcon className="w-4 h-4" />
                    {publishingQr ? 'Menerbitkan...' : 'Terbitkan QR Ekspor B2B'}
                  </button>
                )}
              </div>

              {/* Feedback Alerts */}
              {qaSuccess && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2 text-xs text-emerald-900">
                  <div className="flex items-center gap-2 font-bold text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Verifikasi QA Berhasil Diotentikasi & Di-anchor ke Blockchain!
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] pt-1 border-t border-emerald-200">
                    <div>
                      <span className="text-gray-500">Block Number: </span>
                      <strong className="font-mono text-emerald-700">
                        #{qaSuccess.blockchainReceipt?.blockNumber || '3'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-gray-500">Digital Signature: </span>
                      <span className="font-mono text-[10px] truncate block text-emerald-700">
                        {qaSuccess.verification?.signatureHash}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {qaError && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
                  <span>{qaError}</span>
                </div>
              )}

              {/* QA Form */}
              <form onSubmit={handleVerify} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Cupping Score */}
                  <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      ☕ SCAA Cupping Score (pts)
                    </label>
                    <input
                      type="number"
                      step="0.25"
                      min="70"
                      max="100"
                      value={cuppingScore}
                      onChange={(e) => setCuppingScore(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-lg font-bold text-emerald-700 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                    <span className="text-[10px] text-gray-500 mt-1 block">
                      &gt;80 = Specialty; &gt;85 = Exemplary
                    </span>
                  </div>

                  {/* Primary Defects */}
                  <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      🚫 Defect Primer (Max 0)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={primaryDefects}
                      onChange={(e) => setPrimaryDefects(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-lg font-bold text-gray-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                    <span className="text-[10px] text-gray-500 mt-1 block">
                      SCAA Grade 1 mensyaratkan 0 cacat primer
                    </span>
                  </div>

                  {/* Moisture Content */}
                  <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      💧 Kadar Air Green Bean (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="8"
                      max="14"
                      value={moisturePercent}
                      onChange={(e) => setMoisturePercent(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-lg font-bold text-gray-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                    <span className="text-[10px] text-gray-500 mt-1 block">
                      Standar Ekspor: 10.0% – 12.0%
                    </span>
                  </div>
                </div>

                {/* Flavor Profile Notes */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                    Sensory Tasting & Cupping Notes
                  </label>
                  <input
                    type="text"
                    value={flavorNotes}
                    onChange={(e) => setFlavorNotes(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    placeholder="Contoh: Bergamot, Jasmine, Caramel, Crisp Green Apple"
                    required
                  />
                </div>

                {/* Remarks */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                    Catatan Auditor & Rekomendasi Ekspor
                  </label>
                  <textarea
                    rows={2}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    placeholder="Catatan kepatuhan mutu ekspor..."
                  />
                </div>

                {/* Decision Radio */}
                <div className="flex items-center gap-6 p-3 bg-gray-50 border border-gray-200 rounded-xl">
                  <span className="text-xs font-semibold text-gray-700">Keputusan QA:</span>
                  <label className="flex items-center gap-2 text-xs font-medium cursor-pointer text-emerald-800">
                    <input
                      type="radio"
                      name="decision"
                      value="APPROVED"
                      checked={decision === 'APPROVED'}
                      onChange={() => setDecision('APPROVED')}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    Lolos Standar Ekspor (APPROVED 🟢)
                  </label>
                  <label className="flex items-center gap-2 text-xs font-medium cursor-pointer text-amber-800">
                    <input
                      type="radio"
                      name="decision"
                      value="REVISION_REQUESTED"
                      checked={decision === 'REVISION_REQUESTED'}
                      onChange={() => setDecision('REVISION_REQUESTED')}
                      className="text-amber-600 focus:ring-amber-500"
                    />
                    Perlu Sortir Ulang (REVISION 🟠)
                  </label>
                </div>

                {/* Submit Verification */}
                <button
                  type="submit"
                  disabled={submittingQa}
                  className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition shadow-md disabled:bg-gray-300"
                >
                  {submittingQa ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Memverifikasi Kualitas & Mencatat Ledger...
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      Tanda Tangani BAST QA & Terbitkan Status Ekspor (Block Anchor)
                    </>
                  )}
                </button>
              </form>

              {/* Published QR Modal / Panel */}
              {(publishedQrData || selectedAllocation?.specialtyChildLotId) && (
                <div className="mt-6 p-6 bg-gradient-to-br from-gray-900 to-emerald-950 text-white rounded-2xl shadow-xl space-y-4">
                  <div className="flex items-center justify-between border-b border-emerald-700/50 pb-3">
                    <div className="flex items-center gap-2">
                      <QrIcon className="w-5 h-5 text-emerald-400" />
                      <h4 className="font-bold text-sm text-emerald-200">
                        B2B Export Digital Passport (QR Code)
                      </h4>
                    </div>
                    <span className="text-[11px] bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                      Publicly Traceable
                    </span>
                  </div>

                  <div className="flex flex-col md:flex-row items-center gap-6">
                    {/* QR SVG Render */}
                    <div className="p-3 bg-white rounded-xl shadow-inner flex flex-col items-center">
                      {publishedQrData?.svgData ? (
                        <div
                          dangerouslySetInnerHTML={{ __html: publishedQrData.svgData }}
                          className="w-36 h-36"
                        />
                      ) : (
                        <div className="w-36 h-36 flex flex-col items-center justify-center text-gray-400 text-xs border border-dashed border-gray-300 rounded-lg">
                          <QrIcon className="w-8 h-8 text-gray-300 mb-1" />
                          <span>Klik Terbitkan QR</span>
                        </div>
                      )}
                      <span className="font-mono text-[10px] text-gray-600 mt-2 font-bold">
                        {publishedQrData?.qrCode || 'EXP-2026-XXXXXX'}
                      </span>
                    </div>

                    {/* QR Metadata */}
                    <div className="flex-1 text-xs space-y-2">
                      <div>
                        <span className="text-gray-400">Tipe Paspor: </span>
                        <strong className="text-emerald-300">B2B Container Export Passport</strong>
                      </div>
                      <div>
                        <span className="text-gray-400">Canonical URL: </span>
                        <a
                          href={publishedQrData?.publicTraceUrl || '#'}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-emerald-400 underline hover:text-emerald-300 break-all flex items-center gap-1 mt-0.5"
                        >
                          {publishedQrData?.publicTraceUrl || 'https://circulartrace.id/trace/EXP-2026-...'}
                          <ExternalLink className="w-3 h-3 flex-shrink-0" />
                        </a>
                      </div>
                      <div className="text-[11px] text-gray-300 bg-emerald-900/40 p-2.5 rounded-lg border border-emerald-800/60">
                        ✓ Mengandung rekam jejak poligon kebun EUDR, skor Brix panen, neraca massa pengolahan, serta hasil cupping SCAA {cuppingScore} pts.
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-400 shadow-sm">
              Silakan pilih salah satu alokasi gudang di panel kiri untuk memulai audit mutu.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
