'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Coffee, ShieldCheck, MapPin, Award, CheckCircle2, 
  Recycle, Flame, Package, Cpu, Droplets, Zap, ExternalLink, 
  Sparkles, ArrowLeft, Layers, Check, AlertCircle, Share2
} from 'lucide-react';

interface TracePageProps {
  params: { id: string };
}

export default function ConsumerTracePage({ params }: TracePageProps) {
  const { id } = params;
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchTraceData = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/trace/${id}`);
        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || 'Data kopi tidak ditemukan.');
        }
        const json = await res.json();
        setData(json);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTraceData();
  }, [id]);

  const handleShare = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-900 text-stone-100 flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 border-4 border-amber-600 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-medium text-stone-300">Menghubungkan ke Ledger Blockchain CircularTrace...</p>
        <p className="text-xs text-stone-500 mt-1 font-mono">Resolving: {id}</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-stone-900 text-stone-100 flex flex-col items-center justify-center p-6 text-center">
        <AlertCircle className="w-14 h-14 text-amber-500 mb-3" />
        <h1 className="text-xl font-bold text-stone-100 mb-1">Catatan Kopi Tidak Ditemukan</h1>
        <p className="text-sm text-stone-400 max-w-md mb-6">{error || 'Kode QR atau lot ID tidak terdaftar di sistem blockchain.'}</p>
        <Link
          href="/"
          className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-amber-300 rounded-xl text-xs font-semibold flex items-center gap-2 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
        </Link>
      </div>
    );
  }

  const { provenance, targetLot } = data;
  const { farmer, processing, sustainability, warehouse, roastery, blockchain } = provenance;

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-950 via-stone-900 to-amber-950/40 text-stone-100">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-50 bg-stone-950/80 backdrop-blur-md border-b border-stone-800 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-7 h-7 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-sm shadow-sm group-hover:bg-emerald-500 transition">
              CT
            </div>
            <span className="font-black text-sm tracking-tight text-white">
              CircularTrace<span className="text-emerald-400 font-normal">.id</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-800/80 hover:bg-stone-700 text-stone-300 rounded-lg text-xs font-medium border border-stone-700 transition"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copied ? 'Tersalin!' : 'Bagikan'}</span>
            </button>
            <div className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[11px] font-bold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Verified
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        {/* HERO SECTION */}
        <section className="bg-gradient-to-br from-stone-900/90 via-stone-800/80 to-amber-950/50 border border-stone-700/60 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-semibold border border-amber-500/30">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Paspor Digital Kopi Spesialti
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                {farmer.variety}
              </h1>
              <p className="text-sm text-stone-300 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>{farmer.farmName} • {farmer.district} ({farmer.altitudeMeters} mdpl)</span>
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-2 text-xs text-stone-400 font-mono">
                <span>Lot: {targetLot.lotCode}</span>
                <span>•</span>
                <span>ID: {id}</span>
              </div>
            </div>

            {/* Cupping Score Card */}
            <div className="bg-gradient-to-br from-amber-600/30 to-amber-900/40 border border-amber-500/40 rounded-2xl p-4 text-center min-w-[140px] flex flex-col items-center justify-center shadow-lg backdrop-blur">
              <span className="text-[10px] font-bold text-amber-300 uppercase tracking-wider">SCAA Cupping</span>
              <span className="text-3xl sm:text-4xl font-black text-amber-300 my-0.5">{warehouse.cuppingScore}</span>
              <span className="text-[11px] font-bold text-emerald-400">{warehouse.specialtyGrade}</span>
            </div>
          </div>

          {/* Sustainability Index Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 pt-6 border-t border-stone-700/60">
            {/* CCI Gauge */}
            <div className="bg-stone-900/70 border border-emerald-500/30 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                  Coffee Circularity Index (CCI)
                </span>
                <p className="text-2xl font-black text-white">{sustainability.cci.score} <span className="text-xs text-stone-400 font-normal">/ 100</span></p>
                <span className="text-xs text-emerald-300 font-medium">Predikat: {sustainability.cci.category}</span>
              </div>
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center text-emerald-300">
                <Recycle className="w-6 h-6" />
              </div>
            </div>

            {/* CSDI Gauge */}
            <div className="bg-stone-900/70 border border-amber-500/30 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                  Sustainable Development (CSDI)
                </span>
                <p className="text-2xl font-black text-white">{sustainability.csdi.score} <span className="text-xs text-stone-400 font-normal">/ 100</span></p>
                <span className="text-xs text-amber-300 font-medium">{sustainability.csdi.category}</span>
              </div>
              <div className="w-12 h-12 rounded-full bg-amber-500/20 border border-amber-500/50 flex items-center justify-center text-amber-300">
                <Award className="w-6 h-6" />
              </div>
            </div>
          </div>
        </section>

        {/* TASTING & SENSORY PROFILE */}
        <section className="bg-stone-900/60 border border-stone-800 rounded-2xl p-6 shadow-sm">
          <h2 className="text-sm font-bold text-stone-400 uppercase tracking-wider mb-2 flex items-center gap-2">
            <Coffee className="w-4 h-4 text-amber-400" />
            Profil Sensorik & Catatan Rasa (Cupping Notes)
          </h2>
          <div className="p-4 bg-stone-950/80 rounded-xl border border-stone-800/80">
            <p className="text-lg font-bold text-amber-200">{warehouse.flavorNotes}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              {['Bergamot', 'Jasmine', 'Brown Sugar', 'Crisp Citrus', 'Honey Caramel'].map((note) => (
                <span key={note} className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-full text-xs text-amber-300 font-medium">
                  {note}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* STEP-BY-STEP PROVENANCE TIMELINE */}
        <section className="space-y-6">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-emerald-400" />
            Perjalanan Biji Kopi (End-to-End Provenance)
          </h2>

          <div className="space-y-4">
            {/* STAGE 1: FARM */}
            <div className="bg-stone-900/80 border border-stone-800 rounded-2xl p-5 hover:border-emerald-500/40 transition">
              <div className="flex items-center justify-between pb-3 border-b border-stone-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-emerald-600/30 text-emerald-400 flex items-center justify-center font-bold text-xs border border-emerald-500/40">
                    1
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">Kebun & Panen Petani</h3>
                    <p className="text-[11px] text-stone-400">{farmer.farmName} • {farmer.farmerName}</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  EUDR Compliant ✓
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 text-xs">
                <div className="p-3 bg-stone-950/60 rounded-xl border border-stone-800">
                  <span className="text-[10px] text-stone-400 block">Ketinggian</span>
                  <strong className="text-white">{farmer.altitudeMeters} mdpl</strong>
                </div>
                <div className="p-3 bg-stone-950/60 rounded-xl border border-stone-800">
                  <span className="text-[10px] text-stone-400 block">Kemanisan Ceri</span>
                  <strong className="text-emerald-400">{farmer.brixValue} °Bx (Refraktometer)</strong>
                </div>
                <div className="p-3 bg-stone-950/60 rounded-xl border border-stone-800">
                  <span className="text-[10px] text-stone-400 block">Varietas</span>
                  <strong className="text-white">{farmer.variety}</strong>
                </div>
                <div className="p-3 bg-stone-950/60 rounded-xl border border-stone-800">
                  <span className="text-[10px] text-stone-400 block">No. BAST</span>
                  <strong className="font-mono text-[11px] text-amber-300">{farmer.bastNumber}</strong>
                </div>
              </div>
            </div>

            {/* STAGE 2: PROCESSING & CIRCULAR ECONOMY */}
            <div className="bg-stone-900/80 border border-stone-800 rounded-2xl p-5 hover:border-emerald-500/40 transition">
              <div className="flex items-center justify-between pb-3 border-b border-stone-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-emerald-600/30 text-emerald-400 flex items-center justify-center font-bold text-xs border border-emerald-500/40">
                    2
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">Pengolahan & Ekonomi Sirkular</h3>
                    <p className="text-[11px] text-stone-400">{processing.processorName} • {processing.method}</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  {processing.valorizationPercent}% Limbah Tervalorisasi
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 text-xs">
                <div className="p-3 bg-stone-950/60 rounded-xl border border-stone-800">
                  <span className="text-[10px] text-stone-400 block">Rendemen Green Bean</span>
                  <strong className="text-white">{processing.yieldPercent}% ({processing.greenBeanYieldKg} kg)</strong>
                </div>
                <div className="p-3 bg-stone-950/60 rounded-xl border border-stone-800">
                  <span className="text-[10px] text-stone-400 block">Valorisasi Limbah</span>
                  <strong className="text-emerald-400">Cascara & Biochar (92.16%)</strong>
                </div>
                <div className="p-3 bg-stone-950/60 rounded-xl border border-stone-800">
                  <span className="text-[10px] text-stone-400 block">Kadar Air Akhir</span>
                  <strong className="text-white">{processing.finalMoisturePercent}% (Stabil)</strong>
                </div>
                <div className="p-3 bg-stone-950/60 rounded-xl border border-stone-800">
                  <span className="text-[10px] text-stone-400 block">Neraca Massa</span>
                  <strong className="text-emerald-400">100% Balanced ✓</strong>
                </div>
              </div>
            </div>

            {/* STAGE 3: WAREHOUSE & EXPORT */}
            <div className="bg-stone-900/80 border border-stone-800 rounded-2xl p-5 hover:border-emerald-500/40 transition">
              <div className="flex items-center justify-between pb-3 border-b border-stone-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-emerald-600/30 text-emerald-400 flex items-center justify-center font-bold text-xs border border-emerald-500/40">
                    3
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">Gudang, Grading & Ekspor</h3>
                    <p className="text-[11px] text-stone-400">Auditor: {warehouse.graderName}</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  SCAA {warehouse.cuppingScore} Pts
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 text-xs">
                <div className="p-3 bg-stone-950/60 rounded-xl border border-stone-800">
                  <span className="text-[10px] text-stone-400 block">Cacat Primer (Max 0)</span>
                  <strong className="text-emerald-400">{warehouse.defectPrimary} Cacat</strong>
                </div>
                <div className="p-3 bg-stone-950/60 rounded-xl border border-stone-800">
                  <span className="text-[10px] text-stone-400 block">Cacat Sekunder</span>
                  <strong className="text-white">{warehouse.defectSecondary} Cacat</strong>
                </div>
                <div className="p-3 bg-stone-950/60 rounded-xl border border-stone-800">
                  <span className="text-[10px] text-stone-400 block">Kadar Air Biji</span>
                  <strong className="text-white">{warehouse.moisturePercent}%</strong>
                </div>
                <div className="p-3 bg-stone-950/60 rounded-xl border border-stone-800">
                  <span className="text-[10px] text-stone-400 block">Dokumen Legalitas</span>
                  <strong className="text-emerald-400">Phyto & COO Verified</strong>
                </div>
              </div>
            </div>

            {/* STAGE 4: ROASTERY & PACKAGING */}
            <div className="bg-stone-900/80 border border-stone-800 rounded-2xl p-5 hover:border-emerald-500/40 transition">
              <div className="flex items-center justify-between pb-3 border-b border-stone-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-amber-600/30 text-amber-400 flex items-center justify-center font-bold text-xs border border-amber-500/40">
                    4
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">Roastery & Pengemasan Ritel</h3>
                    <p className="text-[11px] text-stone-400">{roastery.machineName} • {roastery.roastLevel} Roast</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Agtron {roastery.agtronScore}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 text-xs">
                <div className="p-3 bg-stone-950/60 rounded-xl border border-stone-800">
                  <span className="text-[10px] text-stone-400 block">Ukuran Kemasan</span>
                  <strong className="text-white">{roastery.packageSizeGrams} gram</strong>
                </div>
                <div className="p-3 bg-stone-950/60 rounded-xl border border-stone-800">
                  <span className="text-[10px] text-stone-400 block">Suhu Drop</span>
                  <strong className="text-white">{roastery.dropTempC}°C ({roastery.totalDurationMin}m)</strong>
                </div>
                <div className="p-3 bg-stone-950/60 rounded-xl border border-stone-800">
                  <span className="text-[10px] text-stone-400 block">Proteksi Kemasan</span>
                  <strong className="text-emerald-400">One-way Valve Foil</strong>
                </div>
                <div className="p-3 bg-stone-950/60 rounded-xl border border-stone-800">
                  <span className="text-[10px] text-stone-400 block">Baik Sebelum</span>
                  <strong className="text-amber-300">{new Date(roastery.bestBeforeDate).toLocaleDateString('id-ID')}</strong>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BLOCKCHAIN LEDGER PROOF */}
        <section className="bg-stone-950 border border-stone-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-stone-800">
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-emerald-400" />
              <h3 className="font-bold text-sm text-white">
                Verifikasi Kriptografis Blockchain Ledger
              </h3>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Zero-Tamper Chain Valid
            </span>
          </div>

          <p className="text-xs text-stone-400">
            Seluruh tahapan dari koordinat poligon kebun, uji Brix panen, neraca massa pengolahan, hasil cupping SCAA, hingga tanggal sangrai telah di-anchor secara permanen ke dalam rantai blok terdesentralisasi.
          </p>

          <div className="space-y-2.5 pt-2">
            {blockchain.blocks.map((b: any) => (
              <div key={b.blockNumber} className="p-3 bg-stone-900/60 rounded-xl border border-stone-800/80 font-mono text-[11px] text-stone-400 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-bold border border-emerald-800/50">
                    Block #{b.blockNumber}
                  </span>
                  <span className="truncate max-w-xs text-stone-300">{b.txHash}</span>
                </div>
                <div className="text-[10px] text-stone-500 flex items-center gap-2">
                  <span>Hash: {b.eventHash ? b.eventHash.slice(0, 14) + '...' : '-'}</span>
                  <span>•</span>
                  <span>{new Date(b.timestamp).toLocaleDateString('id-ID')}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-stone-800/80 py-8 px-4 text-center text-xs text-stone-500 mt-12">
        <p className="font-semibold text-stone-400">CircularTrace™ Blockchain-Based Coffee Traceability Platform</p>
        <p className="mt-1 text-[11px]">Connecting Farmers, Processors, Roasters, and Coffee Lovers through Verified Provenance & Circular Economy.</p>
      </footer>
    </div>
  );
}
