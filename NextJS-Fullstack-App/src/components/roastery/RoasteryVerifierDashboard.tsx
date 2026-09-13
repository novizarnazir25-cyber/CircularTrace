'use client';

import React, { useState, useEffect } from 'react';
import { StatusBadge } from '@/components/StatusBadge';
import { 
  ClipboardCheck, CheckCircle2, AlertTriangle, QrCode as QrIcon, 
  ShieldCheck, RefreshCw, Award, Lock, ExternalLink, Printer, Sparkles, Check
} from 'lucide-react';

interface RoasteryVerifierDashboardProps {
  currentUser: any;
  onVerificationComplete?: () => void;
}

export const RoasteryVerifierDashboard: React.FC<RoasteryVerifierDashboardProps> = ({
  currentUser,
  onVerificationComplete,
}) => {
  const [packages, setPackages] = useState<any[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Form State
  const [agtronScore, setAgtronScore] = useState('62.5');
  const [sealPassed, setSealPassed] = useState(true);
  const [netWeightVariance, setNetWeightVariance] = useState('0.15');
  const [remarks, setRemarks] = useState('Packaging seal airtight. Degassing valve functioning properly. Agtron matches medium omniroast spec.');
  const [decision, setDecision] = useState<'APPROVED' | 'REVISION_REQUESTED'>('APPROVED');
  const [submittingVerify, setSubmittingVerify] = useState(false);
  const [verifySuccess, setVerifySuccess] = useState<any>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  // QR Publish State
  const [publishingQr, setPublishingQr] = useState(false);
  const [publishedQrData, setPublishedQrData] = useState<any>(null);
  const [qrError, setQrError] = useState<string | null>(null);

  const loadPackages = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/roastery/package');
      if (res.ok) {
        const data = await res.json();
        const batches = data.batches || [];
        setPackages(batches);
        if (batches.length > 0 && !selectedPackage) {
          setSelectedPackage(batches[0]);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPackages();
  }, []);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPackage) return;

    setVerifyError(null);
    setVerifySuccess(null);
    setPublishedQrData(null);

    try {
      setSubmittingVerify(true);
      const res = await fetch('/api/roastery/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packagingBatchId: selectedPackage.id,
          decision,
          inspectedAgtronScore: parseFloat(agtronScore),
          sealIntegrityPassed: sealPassed,
          netWeightVariancePercent: parseFloat(netWeightVariance),
          remarks,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Verifikasi roastery gagal');
      }

      setVerifySuccess(data);
      await loadPackages();
      if (onVerificationComplete) onVerificationComplete();
    } catch (err: any) {
      setVerifyError(err.message);
    } finally {
      setSubmittingVerify(false);
    }
  };

  const handlePublishConsumerQr = async (lotId: string) => {
    setQrError(null);
    try {
      setPublishingQr(true);
      const res = await fetch('/api/roastery/consumer-qr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lotId }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal menerbitkan QR Konsumen');
      }

      setPublishedQrData(data.qr);
      await loadPackages();
      if (onVerificationComplete) onVerificationComplete();
    } catch (err: any) {
      setQrError(err.message);
    } finally {
      setPublishingQr(false);
    }
  };

  const isVerified =
    selectedPackage?.status === 'VERIFIED' ||
    verifySuccess?.verification?.status === 'APPROVED';

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-stone-900 via-amber-950 to-orange-950 text-white p-6 rounded-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/40">
              Station QA Roastery & Paspor Konsumen
            </span>
            <span className="text-xs text-amber-200">B2C Retail Coffee Traceability Publisher</span>
          </div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ClipboardCheck className="w-7 h-7 text-amber-400" />
            Roastery Quality Verifier & Consumer QR Gate
          </h1>
          <p className="text-sm text-amber-100 max-w-2xl mt-1">
            Melakukan audit mutu akhir produk ritel (Agtron color, integritas seal valve), menandatangani BAST roastery, dan menerbitkan QR Code Konsumen dengan paspor blockchain.
          </p>
        </div>

        <button
          onClick={loadPackages}
          disabled={loading}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-800/60 hover:bg-amber-800 border border-amber-500/30 rounded-xl text-xs font-medium transition shadow-sm"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Antrean Roastery
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Queue */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-600" />
              Antrean Batch Kemasan ({packages.length})
            </h2>
            <span className="text-[11px] text-gray-500">Pilih untuk audit</span>
          </div>

          {packages.length === 0 ? (
            <div className="p-8 text-center text-gray-400 text-xs">
              Tidak ada batch kemasan yang tercatat.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
              {packages.map((pkg) => {
                const isSelected = selectedPackage?.id === pkg.id;
                return (
                  <div
                    key={pkg.id}
                    onClick={() => {
                      setSelectedPackage(pkg);
                      setVerifySuccess(null);
                      setPublishedQrData(null);
                    }}
                    className={`p-3.5 rounded-xl border cursor-pointer transition ${
                      isSelected
                        ? 'border-amber-600 bg-amber-50/50 shadow-sm ring-1 ring-amber-500'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono font-bold text-xs text-gray-900">
                        {pkg.packagingCode}
                      </span>
                      <StatusBadge status={pkg.status} />
                    </div>
                    <div className="text-xs text-gray-600 space-y-0.5">
                      <p>
                        Kemasan: <strong>{pkg.packageCount} pack</strong> @ {pkg.packageSizeGrams}g ({pkg.totalWeightKg} kg)
                      </p>
                      <p className="text-[11px] text-gray-400">
                        Roast: {pkg.roastBatch?.roastCode || pkg.roastBatchId}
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
          {selectedPackage ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-gray-100 gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-gray-900">
                      Audit Mutu Kemasan: {selectedPackage.packagingCode}
                    </h3>
                    <StatusBadge status={selectedPackage.status} />
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Produk: <strong>{selectedPackage.packageCount} Pack ({selectedPackage.totalWeightKg} kg)</strong> • 
                    Tipe: <code>{selectedPackage.packagingType}</code>
                  </p>
                </div>

                {isVerified && (
                  <button
                    onClick={() => handlePublishConsumerQr(selectedPackage.outputLotId)}
                    disabled={publishingQr}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white rounded-xl text-xs font-bold shadow-md transition"
                  >
                    <QrIcon className="w-4 h-4" />
                    {publishingQr ? 'Menerbitkan...' : 'Terbitkan QR Konsumen (B2C)'}
                  </button>
                )}
              </div>

              {/* Feedback Alerts */}
              {verifySuccess && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2 text-xs text-emerald-900">
                  <div className="flex items-center gap-2 font-bold text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Batch Kemasan Berhasil Diverifikasi & Di-anchor ke Blockchain!
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] pt-1 border-t border-emerald-200">
                    <div>
                      <span className="text-gray-500">Block Number: </span>
                      <strong className="font-mono text-emerald-700">
                        #{verifySuccess.blockchainReceipt?.blockNumber || '5'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-gray-500">Digital Signature: </span>
                      <span className="font-mono text-[10px] truncate block text-emerald-700">
                        {verifySuccess.verification?.signatureHash}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {verifyError && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
                  <span>{verifyError}</span>
                </div>
              )}

              {/* QA Form */}
              <form onSubmit={handleVerify} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Agtron Score */}
                  <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      🎨 Nilai Warna Agtron
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="20"
                      max="100"
                      value={agtronScore}
                      onChange={(e) => setAgtronScore(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-lg font-bold text-amber-800 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    />
                    <span className="text-[10px] text-gray-500 mt-1 block">
                      Medium Omni-Roast: 55 – 65
                    </span>
                  </div>

                  {/* Net Weight Variance */}
                  <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      ⚖️ Variansi Berat Bersih (%)
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      min="0"
                      max="5"
                      value={netWeightVariance}
                      onChange={(e) => setNetWeightVariance(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-lg font-bold text-gray-800 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    />
                    <span className="text-[10px] text-gray-500 mt-1 block">
                      Toleransi timbangan &lt; 0.5%
                    </span>
                  </div>

                  {/* Seal Integrity */}
                  <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 flex flex-col justify-between">
                    <div>
                      <span className="block text-xs font-bold text-gray-700 mb-1">
                        🔒 Integritas Seal & Valve
                      </span>
                      <span className="text-[10px] text-gray-500 block mb-2">
                        Uji kedap udara & katup degassing
                      </span>
                    </div>
                    <label className="flex items-center gap-2 text-xs font-bold text-emerald-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sealPassed}
                        onChange={(e) => setSealPassed(e.target.checked)}
                        className="rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                      />
                      Lolos Uji Kedap Udara (PASS)
                    </label>
                  </div>
                </div>

                {/* Remarks */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                    Catatan Verifikasi Roastery
                  </label>
                  <input
                    type="text"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    placeholder="Catatan kepatuhan mutu..."
                    required
                  />
                </div>

                {/* Decision */}
                <div className="flex items-center gap-6 p-3 bg-gray-50 border border-gray-200 rounded-xl">
                  <span className="text-xs font-semibold text-gray-700">Keputusan Auditor:</span>
                  <label className="flex items-center gap-2 text-xs font-medium cursor-pointer text-emerald-800">
                    <input
                      type="radio"
                      name="decision"
                      value="APPROVED"
                      checked={decision === 'APPROVED'}
                      onChange={() => setDecision('APPROVED')}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    Lolos & Siap Terbitkan QR (APPROVED 🟢)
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
                    Kemas Ulang (REVISION 🟠)
                  </label>
                </div>

                {/* Submit Verification */}
                <button
                  type="submit"
                  disabled={submittingVerify}
                  className="w-full py-3 px-4 bg-amber-700 hover:bg-amber-800 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition shadow-md disabled:bg-gray-300"
                >
                  {submittingVerify ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Memverifikasi Batch & Mencatat Transaksi Blockchain...
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      Tanda Tangani BAST Roastery & Validasi Status (Block Anchor)
                    </>
                  )}
                </button>
              </form>

              {/* Published Consumer QR Modal / Card */}
              {(publishedQrData || selectedPackage?.outputLotId) && (
                <div className="mt-6 p-6 bg-gradient-to-br from-stone-900 to-amber-950 text-white rounded-2xl shadow-xl space-y-4">
                  <div className="flex items-center justify-between border-b border-amber-800/50 pb-3">
                    <div className="flex items-center gap-2">
                      <QrIcon className="w-5 h-5 text-amber-400" />
                      <h4 className="font-bold text-sm text-amber-200">
                        Paspor Digital Konsumen (Consumer Traceability QR)
                      </h4>
                    </div>
                    <span className="text-[11px] bg-amber-500/20 text-amber-300 px-2.5 py-0.5 rounded-full border border-amber-500/30">
                      B2C Public Transparency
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
                        {publishedQrData?.qrCode || 'CT-2026-XXXXXX'}
                      </span>
                    </div>

                    {/* QR Metadata & Public Trace Link */}
                    <div className="flex-1 text-xs space-y-2">
                      <div>
                        <span className="text-gray-400">Label Kemasan: </span>
                        <strong className="text-amber-300">Consumer Coffee Passport</strong>
                      </div>
                      <div>
                        <span className="text-gray-400">Canonical Public URL: </span>
                        <a
                          href={publishedQrData?.publicTraceUrl || '#'}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-amber-400 underline hover:text-amber-300 break-all flex items-center gap-1 mt-0.5"
                        >
                          {publishedQrData?.publicTraceUrl || 'https://circulartrace.id/trace/CT-2026-...'}
                          <ExternalLink className="w-3 h-3 flex-shrink-0" />
                        </a>
                      </div>

                      {publishedQrData?.qrCode && (
                        <div className="pt-2">
                          <a
                            href={`/trace/${publishedQrData.qrCode}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold rounded-xl text-xs shadow-md transition"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            Buka Halaman Publik &quot;Know Your Coffee&quot;
                          </a>
                        </div>
                      )}

                      <div className="text-[11px] text-amber-200/80 bg-amber-950/60 p-2.5 rounded-lg border border-amber-900/60">
                        ✓ Konsumen dapat memindai kemasan langsung dengan kamera smartphone untuk melihat asal kebun, sertifikat EUDR, skor sirkularitas CCI, dan catatan rasa cupping.
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-400 shadow-sm">
              Pilih salah satu batch kemasan di panel kiri untuk memulai audit mutu roastery.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
