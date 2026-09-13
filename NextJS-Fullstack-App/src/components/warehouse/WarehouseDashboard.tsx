'use client';

import React, { useState, useEffect } from 'react';
import { StatusBadge } from '@/components/StatusBadge';
import { 
  Building2, Scale, FileText, CheckCircle2, AlertTriangle, 
  ArrowRight, ShieldCheck, Box, RefreshCw, Upload, FileCheck, Layers
} from 'lucide-react';

interface WarehouseDashboardProps {
  currentUser: any;
  onActionComplete?: () => void;
}

export const WarehouseDashboard: React.FC<WarehouseDashboardProps> = ({
  currentUser,
  onActionComplete,
}) => {
  const [activeTab, setActiveTab] = useState<'allocate' | 'documents' | 'history'>('allocate');
  const [verifiedGreenLots, setVerifiedGreenLots] = useState<any[]>([]);
  const [allocations, setAllocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Allocation Form
  const [selectedLotId, setSelectedLotId] = useState('');
  const [specialtyWeight, setSpecialtyWeight] = useState('85');
  const [lowGradeWeight, setLowGradeWeight] = useState('10');
  const [rejectWeight, setRejectWeight] = useState('5');
  const [allocNotes, setAllocNotes] = useState('Optical sorting & screen sizing 16-18. High aroma density.');
  const [submittingAlloc, setSubmittingAlloc] = useState(false);
  const [allocSuccess, setAllocSuccess] = useState<string | null>(null);
  const [allocError, setAllocError] = useState<string | null>(null);

  // Document Form
  const [docLotId, setDocLotId] = useState('');
  const [docType, setDocType] = useState('PHYTOSANITARY');
  const [docNumber, setDocNumber] = useState('PHYTO-ID-2026-9921');
  const [docIssuer, setDocIssuer] = useState('Balai Karantina Pertanian Indonesia');
  const [submittingDoc, setSubmittingDoc] = useState(false);
  const [docSuccess, setDocSuccess] = useState<string | null>(null);
  const [docError, setDocError] = useState<string | null>(null);
  const [documentsList, setDocumentsList] = useState<any[]>([]);

  const loadData = async () => {
    try {
      setLoading(true);
      // Fetch verified lots
      const lotsRes = await fetch('/api/lots');
      if (lotsRes.ok) {
        const data = await lotsRes.json();
        const verified = (data.lots || []).filter(
          (l: any) => l.lotType.startsWith('GREEN_BEAN') && l.status === 'VERIFIED'
        );
        setVerifiedGreenLots(verified);
        if (verified.length > 0 && !selectedLotId) {
          setSelectedLotId(verified[0].id);
          // Set default weights based on lot quantity
          const qty = verified[0].currentQuantity || 100;
          setSpecialtyWeight((qty * 0.85).toFixed(1));
          setLowGradeWeight((qty * 0.10).toFixed(1));
          setRejectWeight((qty * 0.05).toFixed(1));
        }
      }

      // Fetch allocations
      const allocRes = await fetch('/api/warehouse/allocations');
      if (allocRes.ok) {
        const allocData = await allocRes.json();
        setAllocations(allocData.allocations || []);
        if (allocData.allocations?.length > 0 && !docLotId) {
          const firstWithSpecialty = allocData.allocations.find((a: any) => a.specialtyChildLotId);
          if (firstWithSpecialty) {
            setDocLotId(firstWithSpecialty.specialtyChildLotId);
          }
        }
      }

      // Fetch documents
      const docRes = await fetch('/api/warehouse/documents');
      if (docRes.ok) {
        const docData = await docRes.json();
        setDocumentsList(docData.documents || []);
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

  const selectedLot = verifiedGreenLots.find(l => l.id === selectedLotId);
  const totalInput = selectedLot ? selectedLot.currentQuantity : 0;
  const sWeightNum = parseFloat(specialtyWeight) || 0;
  const lgWeightNum = parseFloat(lowGradeWeight) || 0;
  const rWeightNum = parseFloat(rejectWeight) || 0;
  const totalAllocated = sWeightNum + lgWeightNum + rWeightNum;
  const balanceDiff = Math.abs(totalInput - totalAllocated);
  const isBalanced = balanceDiff < 0.01 && totalInput > 0;

  const handleLotSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const lotId = e.target.value;
    setSelectedLotId(lotId);
    const lot = verifiedGreenLots.find(l => l.id === lotId);
    if (lot) {
      const qty = lot.currentQuantity;
      setSpecialtyWeight((qty * 0.85).toFixed(1));
      setLowGradeWeight((qty * 0.10).toFixed(1));
      setRejectWeight((qty * 0.05).toFixed(1));
    }
  };

  const handleSubmitAllocation = async (e: React.FormEvent) => {
    e.preventDefault();
    setAllocError(null);
    setAllocSuccess(null);

    if (!isBalanced) {
      setAllocError(`Timbangan tidak seimbang! Total teralokasi (${totalAllocated.toFixed(2)} kg) harus sama dengan input (${totalInput.toFixed(2)} kg).`);
      return;
    }

    try {
      setSubmittingAlloc(true);
      const res = await fetch('/api/warehouse/allocations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          parentLotId: selectedLotId,
          specialtyWeightKg: sWeightNum,
          lowGradeWeightKg: lgWeightNum,
          rejectWeightKg: rWeightNum,
          notes: allocNotes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal menyimpan alokasi');
      }

      setAllocSuccess(`Alokasi ${data.allocation.allocationCode} berhasil disimpan! Lot Specialty: ${data.allocation.specialtyChildLotId ? 'Tercatat' : '-'}`);
      await loadData();
      if (onActionComplete) onActionComplete();
    } catch (err: any) {
      setAllocError(err.message);
    } finally {
      setSubmittingAlloc(false);
    }
  };

  const handleSubmitDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    setDocError(null);
    setDocSuccess(null);

    if (!docLotId) {
      setDocError('Pilih Lot Specialty tujuan dokumen ekspor');
      return;
    }

    try {
      setSubmittingDoc(true);
      const res = await fetch('/api/warehouse/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lotId: docLotId,
          documentType: docType,
          documentNumber: docNumber,
          issuer: docIssuer,
          issueDate: new Date().toISOString(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal mengunggah dokumen ekspor');
      }

      setDocSuccess(`Dokumen ${data.document.documentType} (${data.document.documentNumber}) berhasil diverifikasi dan ditautkan! SHA-256: ${data.document.fileHash.slice(0, 12)}...`);
      await loadData();
      if (onActionComplete) onActionComplete();
    } catch (err: any) {
      setDocError(err.message);
    } finally {
      setSubmittingDoc(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-teal-900 via-emerald-800 to-green-900 text-white p-6 rounded-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              Module 5 • Gudang & Ekspor
            </span>
            <span className="text-xs text-emerald-200">Zero-Loss Grading & Export Verification</span>
          </div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Building2 className="w-7 h-7 text-emerald-300" />
            Warehouse & Exporter Operations
          </h1>
          <p className="text-sm text-emerald-100 max-w-2xl mt-1">
            Menerima green bean dari pengolah, melakukan alokasi grading (Specialty, Commercial, Reject), mengelola dokumen legalitas ekspor, dan menyiapkan lot untuk verifikasi QA.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700/60 hover:bg-emerald-700 border border-emerald-500/30 rounded-xl text-xs font-medium transition shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Data
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 bg-white rounded-t-xl px-4 pt-3 gap-2">
        <button
          onClick={() => setActiveTab('allocate')}
          className={`flex items-center gap-2 px-4 py-2.5 font-medium text-sm border-b-2 transition ${
            activeTab === 'allocate'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50 rounded-t-lg'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Scale className="w-4 h-4" />
          Alokasi & Grading Lot
        </button>
        <button
          onClick={() => setActiveTab('documents')}
          className={`flex items-center gap-2 px-4 py-2.5 font-medium text-sm border-b-2 transition ${
            activeTab === 'documents'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50 rounded-t-lg'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <FileText className="w-4 h-4" />
          Dokumen Legalitas Ekspor
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-2 px-4 py-2.5 font-medium text-sm border-b-2 transition ${
            activeTab === 'history'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50 rounded-t-lg'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Layers className="w-4 h-4" />
          Riwayat Alokasi ({allocations.length})
        </button>
      </div>

      {/* TAB 1: ALLOCATE */}
      {activeTab === 'allocate' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 mb-1 flex items-center gap-2">
              <Scale className="w-5 h-5 text-emerald-600" />
              Grading & Warehouse Allocation
            </h2>
            <p className="text-xs text-gray-500 mb-6">
              Membagi batch green bean terverifikasi ke dalam fraksi Specialty (Grade 1), Komersil/Low Grade, dan Reject dengan hukum kekekalan massa 100%.
            </p>

            {allocSuccess && (
              <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <span>{allocSuccess}</span>
              </div>
            )}

            {allocError && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-800 text-sm flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />
                <span>{allocError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitAllocation} className="space-y-5">
              {/* Select Parent Lot */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                  1. Pilih Green Bean Lot Terverifikasi (Input Gudang)
                </label>
                {verifiedGreenLots.length === 0 ? (
                  <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    Tidak ada Green Bean Lot berstatus VERIFIED (🟢). Pastikan Processor Verifier telah memvalidasi batch pengolahan terlebih dahulu.
                  </div>
                ) : (
                  <select
                    value={selectedLotId}
                    onChange={handleLotSelect}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    {verifiedGreenLots.map((lot) => (
                      <option key={lot.id} value={lot.id}>
                        {lot.lotCode} — {lot.currentQuantity} kg ({lot.lotType})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Weight Distribution */}
              <div className="p-4 bg-emerald-50/60 border border-emerald-100 rounded-xl space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-900 uppercase tracking-wide">
                    2. Distribusi Fraksi Berat (kg)
                  </span>
                  <span className="text-xs text-emerald-700">
                    Input Batch: <strong>{totalInput} kg</strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      ⭐ Specialty Grade 1 (kg)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={specialtyWeight}
                      onChange={(e) => setSpecialtyWeight(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm font-bold text-emerald-700 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                    <span className="text-[10px] text-gray-500 mt-1 block">
                      Target Ekspor (SCAA &gt;84)
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      ☕ Low Grade / Commercial (kg)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={lowGradeWeight}
                      onChange={(e) => setLowGradeWeight(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                    <span className="text-[10px] text-gray-500 mt-1 block">
                      Pasar Domestik / Sachet
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      ⚠️ Reject / Broken Beans (kg)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={rejectWeight}
                      onChange={(e) => setRejectWeight(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-red-600 focus:ring-2 focus:ring-red-500 focus:outline-none"
                    />
                    <span className="text-[10px] text-gray-500 mt-1 block">
                      Biji Hitam / Pecah / Serangga
                    </span>
                  </div>
                </div>

                {/* Balance Feedback Bar */}
                <div className="pt-2 border-t border-emerald-200/60">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-gray-700">Neraca Alokasi Gudang:</span>
                    <span className={`font-bold ${isBalanced ? 'text-emerald-700' : 'text-red-600'}`}>
                      {totalAllocated.toFixed(2)} / {totalInput.toFixed(2)} kg{' '}
                      {isBalanced ? '(100% Balanced ✓)' : `(Selisih: ${(totalInput - totalAllocated).toFixed(2)} kg)`}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 h-2.5 rounded-full overflow-hidden flex">
                    <div
                      style={{ width: `${totalInput > 0 ? (sWeightNum / totalInput) * 100 : 0}%` }}
                      className="bg-emerald-600 h-full"
                      title={`Specialty: ${sWeightNum} kg`}
                    />
                    <div
                      style={{ width: `${totalInput > 0 ? (lgWeightNum / totalInput) * 100 : 0}%` }}
                      className="bg-amber-500 h-full"
                      title={`Low Grade: ${lgWeightNum} kg`}
                    />
                    <div
                      style={{ width: `${totalInput > 0 ? (rWeightNum / totalInput) * 100 : 0}%` }}
                      className="bg-red-500 h-full"
                      title={`Reject: ${rWeightNum} kg`}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-gray-500 mt-1.5">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-600"></span> Specialty:{' '}
                      {totalInput > 0 ? ((sWeightNum / totalInput) * 100).toFixed(1) : 0}%
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-amber-500"></span> Commercial:{' '}
                      {totalInput > 0 ? ((lgWeightNum / totalInput) * 100).toFixed(1) : 0}%
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-red-500"></span> Reject:{' '}
                      {totalInput > 0 ? ((rWeightNum / totalInput) * 100).toFixed(1) : 0}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                  3. Catatan Sortir & Gudang
                </label>
                <input
                  type="text"
                  value={allocNotes}
                  onChange={(e) => setAllocNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  placeholder="Catatan kelembaban, penyimpanan pallet, nomor karung..."
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submittingAlloc || !isBalanced || verifiedGreenLots.length === 0}
                className={`w-full py-3 px-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition shadow-md ${
                  isBalanced && verifiedGreenLots.length > 0 && !submittingAlloc
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                {submittingAlloc ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Menyimpan & Menerbitkan Child Lots...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    Simpan Alokasi & Terbitkan Lot Specialty (Pending QA)
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Side Info Box */}
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200/80 rounded-2xl p-5 shadow-sm">
              <h3 className="text-sm font-bold text-emerald-950 flex items-center gap-2 mb-2">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                Aturan Verifikasi Ekspor
              </h3>
              <ul className="space-y-2.5 text-xs text-emerald-800">
                <li className="flex items-start gap-1.5">
                  <span className="text-emerald-600 font-bold">•</span>
                  <span><strong>Zero-Loss Allocation:</strong> Total Specialty + Commercial + Reject harus tepat 100% dari input green bean.</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-emerald-600 font-bold">•</span>
                  <span><strong>Child Lot DAG:</strong> Lot Specialty otomatis mewarisi seluruh riwayat audit panen petani dan prosesor.</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-emerald-600 font-bold">•</span>
                  <span><strong>Status Lifecycle:</strong> Alokasi tersimpan sebagai 🟠 <code>PENDING_QA</code> hingga lolos cupping test oleh QA Verifier.</span>
                </li>
              </ul>
            </div>

            {/* Current Summary */}
            <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                Ringkasan Stok Gudang
              </h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span className="text-[10px] text-gray-500 font-medium">Verified Green Bean</span>
                  <p className="text-lg font-bold text-gray-800">{verifiedGreenLots.length} Lot</p>
                </div>
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                  <span className="text-[10px] text-emerald-700 font-medium">Alokasi Tersimpan</span>
                  <p className="text-lg font-bold text-emerald-900">{allocations.length} Batch</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DOCUMENTS */}
      {activeTab === 'documents' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 mb-1 flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-emerald-600" />
              Registrasi Dokumen Legalitas Ekspor
            </h2>
            <p className="text-xs text-gray-500 mb-6">
              Mengunggah metadata dan checksum kriptografis dokumen ekspor (Phytosanitary, Certificate of Origin, SCAA Cupping Certificate, Bill of Lading).
            </p>

            {docSuccess && (
              <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <span>{docSuccess}</span>
              </div>
            )}

            {docError && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-800 text-sm flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />
                <span>{docError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitDocument} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                  Lot Specialty Tujuan
                </label>
                {allocations.length === 0 ? (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs">
                    Belum ada alokasi gudang. Silakan buat alokasi terlebih dahulu di tab &quot;Alokasi & Grading Lot&quot;.
                  </div>
                ) : (
                  <select
                    value={docLotId}
                    onChange={(e) => setDocLotId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    {allocations.map((a) => (
                      <option key={a.id} value={a.specialtyChildLotId || a.parentLotId}>
                        {a.allocationCode} — Specialty: {a.specialtyWeightKg} kg ({a.status})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                    Jenis Dokumen
                  </label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    <option value="PHYTOSANITARY">Phytosanitary Certificate (Sertifikat Karantina)</option>
                    <option value="COO">Certificate of Origin (Surat Keterangan Asal - SKA)</option>
                    <option value="QUALITY_CERT">SCAA Quality & Cupping Certificate</option>
                    <option value="BILL_OF_LADING">Bill of Lading (B/L Ekspor)</option>
                    <option value="INVOICE">Commercial Invoice</option>
                    <option value="PACKING_LIST">Packing List & Container Seals</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                    Nomor Seri Dokumen
                  </label>
                  <input
                    type="text"
                    value={docNumber}
                    onChange={(e) => setDocNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    placeholder="Contoh: PHYTO-ID-2026-9921"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                  Lembaga Penerbit (Authority / Issuer)
                </label>
                <input
                  type="text"
                  value={docIssuer}
                  onChange={(e) => setDocIssuer(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  placeholder="Contoh: Balai Karantina Pertanian Indonesia / Dinas Perdagangan"
                  required
                />
              </div>

              <div className="p-3.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-600 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  SHA-256 Digital Checksum akan dihitung otomatis saat dokumen diregistrasi.
                </span>
                <span className="font-mono text-[10px] bg-white px-2 py-0.5 border border-gray-200 rounded">
                  Zero-Tamper Guarantee
                </span>
              </div>

              <button
                type="submit"
                disabled={submittingDoc || !docLotId}
                className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition shadow-md disabled:bg-gray-300"
              >
                {submittingDoc ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Menghitung Hash & Mengarsipkan Dokumen...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Tautkan Dokumen Ekspor ke Lot
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Side Info */}
          <div className="space-y-4">
            <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">
                Dokumen Terdaftar ({documentsList.length})
              </h4>
              {documentsList.length === 0 ? (
                <p className="text-xs text-gray-400">Belum ada dokumen yang diunggah.</p>
              ) : (
                <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                  {documentsList.map((doc) => (
                    <div key={doc.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-xs">
                      <div className="flex items-center justify-between font-semibold text-gray-800">
                        <span>{doc.documentType}</span>
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-mono">
                          Verified
                        </span>
                      </div>
                      <p className="text-gray-600 text-[11px] mt-0.5">{doc.documentNumber}</p>
                      <p className="text-gray-400 text-[10px]">{doc.issuer}</p>
                      <p className="font-mono text-[9px] text-gray-400 truncate mt-1">
                        Hash: {doc.fileHash}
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
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Layers className="w-5 h-5 text-emerald-600" />
            Daftar Alokasi Gudang & Status QA
          </h2>

          {allocations.length === 0 ? (
            <div className="text-center py-12 text-gray-400 text-sm">
              Belum ada data alokasi gudang.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500 uppercase tracking-wider">
                    <th className="py-3 px-3">Kode Alokasi</th>
                    <th className="py-3 px-3">Parent Green Bean</th>
                    <th className="py-3 px-3">Input</th>
                    <th className="py-3 px-3">Specialty (G1)</th>
                    <th className="py-3 px-3">Commercial</th>
                    <th className="py-3 px-3">Reject</th>
                    <th className="py-3 px-3">Status Verifikasi</th>
                    <th className="py-3 px-3">Tanggal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {allocations.map((a) => (
                    <tr key={a.id} className="hover:bg-gray-50">
                      <td className="py-3 px-3 font-mono font-bold text-gray-900">
                        {a.allocationCode}
                      </td>
                      <td className="py-3 px-3 font-mono text-gray-600">
                        {a.parentLot?.lotCode || a.parentLotId}
                      </td>
                      <td className="py-3 px-3 font-medium text-gray-800">
                        {a.totalInputWeightKg} kg
                      </td>
                      <td className="py-3 px-3 font-bold text-emerald-700">
                        {a.specialtyWeightKg} kg
                      </td>
                      <td className="py-3 px-3 text-amber-700">
                        {a.lowGradeWeightKg} kg
                      </td>
                      <td className="py-3 px-3 text-red-600">
                        {a.rejectWeightKg} kg
                      </td>
                      <td className="py-3 px-3">
                        <StatusBadge status={a.status === 'VERIFIED_FOR_EXPORT' ? 'VERIFIED' : 'RECORDED'} />
                      </td>
                      <td className="py-3 px-3 text-gray-400 text-[11px]">
                        {new Date(a.createdAt).toLocaleDateString('id-ID')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
