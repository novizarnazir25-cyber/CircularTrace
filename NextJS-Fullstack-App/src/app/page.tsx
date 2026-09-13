'use client';

import React, { useState, useEffect } from 'react';
import { Navbar } from '@/components/Navbar';
import { StatusBadge } from '@/components/StatusBadge';
import { FarmerDashboard } from '@/components/farmer/FarmerDashboard';
import { FarmerVerifierDashboard } from '@/components/farmer/FarmerVerifierDashboard';
import { ProcessorDashboard } from '@/components/processor/ProcessorDashboard';
import { ProcessorVerifierDashboard } from '@/components/processor/ProcessorVerifierDashboard';
import { CciCsdiDashboard } from '@/components/analytics/CciCsdiDashboard';
import { WarehouseDashboard } from '@/components/warehouse/WarehouseDashboard';
import { WarehouseQaDashboard } from '@/components/warehouse/WarehouseQaDashboard';
import { RoasteryDashboard } from '@/components/roastery/RoasteryDashboard';
import { RoasteryVerifierDashboard } from '@/components/roastery/RoasteryVerifierDashboard';
import { 
  Coffee, ShieldCheck, Cpu, Building2, History, PlusCircle, CheckCircle2, 
  Sprout, ClipboardCheck, Factory, Recycle, Scale, Search, Lock, RefreshCw, BarChart3, QrCode as QrIcon, Flame
} from 'lucide-react';

export default function HomePage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    'farmer' | 'farmer_verifier' | 'processor' | 'processor_verifier' | 'warehouse' | 'warehouse_qa' | 'roastery' | 'roastery_verifier' | 'analytics' | 'lots' | 'organizations' | 'blockchain' | 'audit'
  >('lots');

  // Data states
  const [lots, setLots] = useState<any[]>([]);
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [blockchainData, setBlockchainData] = useState<any>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch Session
  const fetchSession = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
        adjustTabForUserRole(data.user);
      } else {
        await handleRoleSwitch('admin@circulartrace.id');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const adjustTabForUserRole = (user: any) => {
    if (!user || !user.roles) return;
    if (user.roles.includes('ROLE_FARMER')) {
      setActiveTab('farmer');
    } else if (user.roles.includes('ROLE_FARMER_VERIFIER')) {
      setActiveTab('farmer_verifier');
    } else if (user.roles.includes('ROLE_PROCESSOR')) {
      setActiveTab('processor');
    } else if (user.roles.includes('ROLE_PROCESSOR_VERIFIER')) {
      setActiveTab('processor_verifier');
    } else if (user.roles.includes('ROLE_WAREHOUSE') || user.roles.includes('ROLE_WAREHOUSE_MANAGER') || user.roles.includes('ROLE_EXPORTER')) {
      setActiveTab('warehouse');
    } else if (user.roles.includes('ROLE_WAREHOUSE_QA')) {
      setActiveTab('warehouse_qa');
    } else if (user.roles.includes('ROLE_ROASTERY')) {
      setActiveTab('roastery');
    } else if (user.roles.includes('ROLE_ROASTERY_VERIFIER')) {
      setActiveTab('roastery_verifier');
    } else if (user.roles.includes('ROLE_ADMIN')) {
      setActiveTab('analytics');
    } else {
      setActiveTab('lots');
    }
  };

  const handleRoleSwitch = async (email: string) => {
    try {
      setLoading(true);
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: 'CircularTrace2026!' }),
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
        adjustTabForUserRole(data.user);
        loadAllData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setCurrentUser(null);
  };

  const loadAllData = async () => {
    try {
      const [lotsRes, orgsRes, auditRes, bcRes] = await Promise.all([
        fetch('/api/lots'),
        fetch('/api/organizations'),
        fetch('/api/audit-trail'),
        fetch('/api/blockchain/status'),
      ]);

      if (lotsRes.ok) {
        const data = await lotsRes.json();
        setLots(data.lots || []);
      }
      if (orgsRes.ok) {
        const data = await orgsRes.json();
        setOrganizations(data.organizations || []);
      }
      if (auditRes.ok) {
        const data = await auditRes.json();
        setAuditLogs(data.auditLogs || []);
      }
      if (bcRes.ok) {
        const data = await bcRes.json();
        setBlockchainData(data);
      }
    } catch (e) {
      console.error('Error loading data:', e);
    }
  };

  useEffect(() => {
    fetchSession();
  }, []);

  useEffect(() => {
    if (currentUser) {
      loadAllData();
    }
  }, [currentUser]);

  const filteredLots = lots.filter(l => 
    l.lotCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.lotType.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.organization?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar 
        currentUser={currentUser} 
        onRoleSwitch={handleRoleSwitch} 
        onLogout={handleLogout} 
      />

      {/* Hero & Slogan Banner */}
      <section className="bg-gradient-to-b from-white via-coffee-50/50 to-transparent border-b border-coffee-100 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-100 text-forest-800 text-xs font-semibold mb-3 border border-forest-200">
                <ShieldCheck className="h-3.5 w-3.5 text-forest-700" />
                Verified Coffee Traceability & Circular Economy Platform
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-coffee-950 tracking-tight">
                CircularTrace: From Farm to Cup
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-coffee-700 max-w-2xl leading-relaxed">
                From Farm to Cup. Verified. Circular. Sustainable. Track origin polygons, harvest Brix tests, 
                mass balance, waste valorization into cascara & biochar, and calculate CCI & CSDI performance.
              </p>
            </div>

            {/* Quick Trace Search */}
            <div className="w-full lg:w-96 bg-white p-3.5 rounded-2xl shadow-sm border border-coffee-200">
              <label className="block text-[11px] font-bold text-coffee-800 uppercase tracking-wider mb-1.5">
                Trace Your Coffee
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Enter Lot ID (e.g. CT-ID-SLK-CH-2026-000001)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs border border-coffee-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-forest-500 bg-coffee-50/30"
                />
                <Search className="h-4 w-4 text-coffee-400 absolute left-3 top-2.5" />
              </div>
            </div>
          </div>

          {/* Workflow Stepper Bar */}
          <div className="mt-6 bg-white/80 backdrop-blur rounded-2xl border border-coffee-200 p-3.5 shadow-sm">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center">
              <div className={`flex flex-col items-center p-2 rounded-xl border ${
                activeTab === 'farmer' ? 'bg-forest-50 border-forest-400 ring-1 ring-forest-400' : 'bg-coffee-50/70 border-coffee-200'
              }`}>
                <span className="text-[10px] font-bold text-forest-700 uppercase">Stage 1</span>
                <span className="text-xs font-bold text-coffee-900 mt-0.5">Petani (Farmer)</span>
                <span className="text-[10px] text-coffee-600 mt-0.5">Farm Polygon & Harvest</span>
              </div>
              <div className={`flex flex-col items-center p-2 rounded-xl border ${
                activeTab === 'farmer_verifier' ? 'bg-forest-50 border-forest-400 ring-1 ring-forest-400' : 'bg-coffee-50/70 border-coffee-200'
              }`}>
                <span className="text-[10px] font-bold text-forest-700 uppercase">Stage 2</span>
                <span className="text-xs font-bold text-coffee-900 mt-0.5">Verifikator Petani</span>
                <span className="text-[10px] text-coffee-600 mt-0.5">Brix Test & BAST</span>
              </div>
              <div className={`flex flex-col items-center p-2 rounded-xl border ${
                activeTab === 'processor' || activeTab === 'processor_verifier'
                  ? 'bg-forest-50 border-forest-400 ring-1 ring-forest-400'
                  : 'bg-coffee-50/70 border-coffee-200'
              }`}>
                <span className="text-[10px] font-bold text-forest-700 uppercase">Stage 3</span>
                <span className="text-xs font-bold text-coffee-900 mt-0.5">Pengolah & Verifier</span>
                <span className="text-[10px] text-coffee-600 mt-0.5">Mass Balance & Waste</span>
              </div>
              <div className={`flex flex-col items-center p-2 rounded-xl border ${
                activeTab === 'analytics' ? 'bg-forest-50 border-forest-400 ring-1 ring-forest-400' : 'bg-coffee-50/70 border-coffee-200'
              }`}>
                <span className="text-[10px] font-bold text-forest-700 uppercase">Stage 4</span>
                <span className="text-xs font-bold text-coffee-900 mt-0.5">CCI & CSDI Engines</span>
                <span className="text-[10px] text-coffee-600 mt-0.5">Circularity & Sustainability</span>
              </div>
              <div className={`flex flex-col items-center p-2 rounded-xl border ${
                activeTab === 'warehouse' || activeTab === 'warehouse_qa'
                  ? 'bg-forest-50 border-forest-400 ring-1 ring-forest-400'
                  : 'bg-coffee-50/70 border-coffee-200'
              }`}>
                <span className="text-[10px] font-bold text-forest-700 uppercase">Stage 5</span>
                <span className="text-xs font-bold text-coffee-900 mt-0.5">Gudang & Ekspor QR</span>
                <span className="text-[10px] text-coffee-600 mt-0.5">Grading, QA & Export QR</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs */}
        <div className="flex items-center justify-between border-b border-coffee-200 mb-6 overflow-x-auto">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold border-b-2 transition whitespace-nowrap ${
                activeTab === 'analytics'
                  ? 'border-forest-600 text-forest-800 bg-forest-50/50'
                  : 'border-transparent text-coffee-600 hover:text-coffee-900'
              }`}
            >
              <BarChart3 className="h-4 w-4 text-forest-700" />
              CCI & CSDI Indices
            </button>

            <button
              onClick={() => setActiveTab('farmer')}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold border-b-2 transition whitespace-nowrap ${
                activeTab === 'farmer'
                  ? 'border-forest-600 text-forest-800 bg-forest-50/50'
                  : 'border-transparent text-coffee-600 hover:text-coffee-900'
              }`}
            >
              <Sprout className="h-4 w-4" />
              Petani
            </button>

            <button
              onClick={() => setActiveTab('farmer_verifier')}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold border-b-2 transition whitespace-nowrap ${
                activeTab === 'farmer_verifier'
                  ? 'border-forest-600 text-forest-800 bg-forest-50/50'
                  : 'border-transparent text-coffee-600 hover:text-coffee-900'
              }`}
            >
              <ClipboardCheck className="h-4 w-4" />
              Verifier Petani
            </button>

            <button
              onClick={() => setActiveTab('processor')}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold border-b-2 transition whitespace-nowrap ${
                activeTab === 'processor'
                  ? 'border-forest-600 text-forest-800 bg-forest-50/50'
                  : 'border-transparent text-coffee-600 hover:text-coffee-900'
              }`}
            >
              <Factory className="h-4 w-4" />
              Pengolah
            </button>

            <button
              onClick={() => setActiveTab('processor_verifier')}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold border-b-2 transition whitespace-nowrap ${
                activeTab === 'processor_verifier'
                  ? 'border-forest-600 text-forest-800 bg-forest-50/50'
                  : 'border-transparent text-coffee-600 hover:text-coffee-900'
              }`}
            >
              <Scale className="h-4 w-4" />
              Verifier Pengolah
            </button>

            <button
              onClick={() => setActiveTab('warehouse')}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold border-b-2 transition whitespace-nowrap ${
                activeTab === 'warehouse'
                  ? 'border-forest-600 text-forest-800 bg-forest-50/50'
                  : 'border-transparent text-coffee-600 hover:text-coffee-900'
              }`}
            >
              <Building2 className="h-4 w-4" />
              Gudang & Ekspor
            </button>

            <button
              onClick={() => setActiveTab('warehouse_qa')}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold border-b-2 transition whitespace-nowrap ${
                activeTab === 'warehouse_qa'
                  ? 'border-forest-600 text-forest-800 bg-forest-50/50'
                  : 'border-transparent text-coffee-600 hover:text-coffee-900'
              }`}
            >
              <QrIcon className="h-4 w-4" />
              Verifier QA & QR
            </button>

            <button
              onClick={() => setActiveTab('roastery')}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold border-b-2 transition whitespace-nowrap ${
                activeTab === 'roastery'
                  ? 'border-forest-600 text-forest-800 bg-forest-50/50'
                  : 'border-transparent text-coffee-600 hover:text-coffee-900'
              }`}
            >
              <Flame className="h-4 w-4" />
              Roastery & Kemasan
            </button>

            <button
              onClick={() => setActiveTab('roastery_verifier')}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold border-b-2 transition whitespace-nowrap ${
                activeTab === 'roastery_verifier'
                  ? 'border-forest-600 text-forest-800 bg-forest-50/50'
                  : 'border-transparent text-coffee-600 hover:text-coffee-900'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              Verifier Roastery & QR Konsumen
            </button>

            <button
              onClick={() => setActiveTab('lots')}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold border-b-2 transition whitespace-nowrap ${
                activeTab === 'lots'
                  ? 'border-forest-600 text-forest-800 bg-forest-50/50'
                  : 'border-transparent text-coffee-600 hover:text-coffee-900'
              }`}
            >
              <Coffee className="h-4 w-4" />
              All Lots ({lots.length})
            </button>

            <button
              onClick={() => setActiveTab('blockchain')}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold border-b-2 transition whitespace-nowrap ${
                activeTab === 'blockchain'
                  ? 'border-forest-600 text-forest-800 bg-forest-50/50'
                  : 'border-transparent text-coffee-600 hover:text-coffee-900'
              }`}
            >
              <Cpu className="h-4 w-4" />
              Blockchain
              {blockchainData?.integrity?.isValid && (
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('organizations')}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold border-b-2 transition whitespace-nowrap ${
                activeTab === 'organizations'
                  ? 'border-forest-600 text-forest-800 bg-forest-50/50'
                  : 'border-transparent text-coffee-600 hover:text-coffee-900'
              }`}
            >
              <Building2 className="h-4 w-4" />
              Organizations
            </button>

            <button
              onClick={() => setActiveTab('audit')}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold border-b-2 transition whitespace-nowrap ${
                activeTab === 'audit'
                  ? 'border-forest-600 text-forest-800 bg-forest-50/50'
                  : 'border-transparent text-coffee-600 hover:text-coffee-900'
              }`}
            >
              <History className="h-4 w-4" />
              Audit Trail
            </button>
          </div>

          <button
            onClick={loadAllData}
            className="p-2 rounded-lg border border-coffee-200 hover:bg-white text-coffee-600 hover:text-coffee-900 text-xs flex items-center gap-1 transition mb-2"
            title="Refresh"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* TAB: CCI & CSDI SCORING ENGINE */}
        {activeTab === 'analytics' && (
          <CciCsdiDashboard 
            currentUser={currentUser} 
            onScored={loadAllData} 
          />
        )}

        {/* TAB: PORTAL PETANI */}
        {activeTab === 'farmer' && (
          <FarmerDashboard 
            currentUser={currentUser} 
            onLotCreated={loadAllData} 
          />
        )}

        {/* TAB: PORTAL VERIFIKATOR PETANI */}
        {activeTab === 'farmer_verifier' && (
          <FarmerVerifierDashboard 
            currentUser={currentUser} 
            onVerificationComplete={loadAllData} 
          />
        )}

        {/* TAB: PORTAL PENGOLAH (PROCESSOR) */}
        {activeTab === 'processor' && (
          <ProcessorDashboard 
            currentUser={currentUser} 
            onBatchCreated={loadAllData} 
          />
        )}

        {/* TAB: PORTAL VERIFIKATOR PENGOLAH */}
        {activeTab === 'processor_verifier' && (
          <ProcessorVerifierDashboard 
            currentUser={currentUser} 
            onVerificationComplete={loadAllData} 
          />
        )}

        {/* TAB: PORTAL GUDANG & EKSPORTIR */}
        {activeTab === 'warehouse' && (
          <WarehouseDashboard
            currentUser={currentUser}
            onActionComplete={loadAllData}
          />
        )}

        {/* TAB: PORTAL QA VERIFIER GUDANG & QR */}
        {activeTab === 'warehouse_qa' && (
          <WarehouseQaDashboard
            currentUser={currentUser}
            onVerificationComplete={loadAllData}
          />
        )}

        {/* TAB: PORTAL ROASTERY & KEMASAN */}
        {activeTab === 'roastery' && (
          <RoasteryDashboard
            currentUser={currentUser}
            onActionComplete={loadAllData}
          />
        )}

        {/* TAB: PORTAL QA VERIFIER ROASTERY & QR KONSUMEN */}
        {activeTab === 'roastery_verifier' && (
          <RoasteryVerifierDashboard
            currentUser={currentUser}
            onVerificationComplete={loadAllData}
          />
        )}

        {/* TAB: LOT REGISTRY & STATE MACHINE */}
        {activeTab === 'lots' && (
          <div className="bg-white rounded-2xl border border-coffee-200 overflow-hidden shadow-sm">
            <div className="p-4 border-b border-coffee-100 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-coffee-900">End-to-End Lot Registry</h2>
                <p className="text-xs text-coffee-500">Status Progression: 🟠 Recorded → 🟢 Verified → 🔵 Published</p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <StatusBadge status="RECORDED" size="sm" />
                <StatusBadge status="VERIFIED" size="sm" />
                <StatusBadge status="PUBLISHED" size="sm" />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-coffee-800">
                <thead className="bg-coffee-50/70 uppercase font-semibold text-[11px] text-coffee-600 border-b border-coffee-200">
                  <tr>
                    <th className="px-4 py-3">Lot Code</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Quantity</th>
                    <th className="px-4 py-3">Brix (°Bx)</th>
                    <th className="px-4 py-3">Organization</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Blockchain Anchor</th>
                    <th className="px-4 py-3">Latest Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-coffee-100">
                  {filteredLots.map((lot) => {
                    const latestVerification = lot.verifications?.[0];
                    return (
                      <tr key={lot.id} className="hover:bg-coffee-50/50 transition">
                        <td className="px-4 py-3 font-mono font-bold text-coffee-900">{lot.lotCode}</td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded bg-coffee-100 text-coffee-700 text-[10px] font-bold">
                            {lot.lotType}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-bold">{lot.currentQuantity} {lot.unit}</td>
                        <td className="px-4 py-3">
                          {lot.brixValue ? (
                            <span className="font-bold text-forest-700">{lot.brixValue} °Bx</span>
                          ) : (
                            <span className="text-coffee-400 italic">Pending</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-coffee-600">{lot.organization?.name}</td>
                        <td className="px-4 py-3">
                          <StatusBadge status={lot.status} />
                        </td>
                        <td className="px-4 py-3">
                          {lot.blockchainTx?.[0] ? (
                            <span className="inline-flex items-center gap-1 font-mono text-[10px] text-forest-800 bg-forest-50 px-2 py-0.5 rounded border border-forest-200">
                              <Lock className="h-3 w-3 text-forest-600" />
                              Block #{lot.blockchainTx[0].blockNumber}
                            </span>
                          ) : (
                            <span className="text-[10px] text-amber-600">Pending Anchor</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-[11px] text-coffee-600">
                          {latestVerification ? (
                            <span>{latestVerification.status} by {latestVerification.verifierUser?.name}</span>
                          ) : (
                            <span className="text-coffee-400 italic">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: BLOCKCHAIN */}
        {activeTab === 'blockchain' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-coffee-200 p-5 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-forest-50 border border-forest-200 flex items-center justify-center text-forest-700">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-coffee-900">
                    Blockchain Trust Ledger: {blockchainData?.integrity?.isValid ? 'HEALTHY & VERIFIED' : 'TAMPER DETECTED'}
                  </h3>
                  <p className="text-xs text-coffee-600 mt-0.5">{blockchainData?.integrity?.message}</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-coffee-400">Total Anchored Blocks</span>
                <p className="text-xl font-black text-coffee-900">{blockchainData?.integrity?.totalBlocks || 0}</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-coffee-200 overflow-hidden shadow-sm">
              <div className="p-4 border-b border-coffee-100">
                <h2 className="text-sm font-bold text-coffee-900">Anchored Transaction Blocks</h2>
              </div>
              <div className="divide-y divide-coffee-100">
                {blockchainData?.latestBlocks?.map((blk: any) => (
                  <div key={blk.id} className="p-4 hover:bg-coffee-50/50 transition flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <span className="h-8 w-8 rounded-lg bg-coffee-100 flex items-center justify-center font-bold text-coffee-800 font-mono">
                        #{blk.blockNumber}
                      </span>
                      <div>
                        <span className="font-mono font-bold text-coffee-900">{blk.txHash.slice(0, 24)}...</span>
                        <p className="text-[11px] text-coffee-500 mt-0.5">
                          Lot: <strong className="text-coffee-800 font-mono">{blk.lot?.lotCode}</strong> • Event Hash: <span className="font-mono">{blk.eventHash.slice(0, 16)}...</span>
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-[11px] text-coffee-500">
                      {new Date(blk.timestamp).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: ORGANIZATIONS */}
        {activeTab === 'organizations' && (
          <div className="bg-white rounded-2xl border border-coffee-200 overflow-hidden shadow-sm">
            <div className="p-4 border-b border-coffee-100">
              <h2 className="text-sm font-bold text-coffee-900">Multi-Tenant Organizations</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-coffee-800">
                <thead className="bg-coffee-50/70 uppercase font-semibold text-[11px] text-coffee-600 border-b border-coffee-200">
                  <tr>
                    <th className="px-4 py-3">Business ID</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">PIC</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Contract</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-coffee-100">
                  {organizations.map((org) => (
                    <tr key={org.id} className="hover:bg-coffee-50/50 transition">
                      <td className="px-4 py-3 font-mono font-bold text-coffee-900">{org.businessId}</td>
                      <td className="px-4 py-3 font-semibold">{org.name}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-coffee-100 text-coffee-800">
                          {org.type}
                        </span>
                      </td>
                      <td className="px-4 py-3">{org.pic || 'N/A'}</td>
                      <td className="px-4 py-3">{org.province || org.country}</td>
                      <td className="px-4 py-3 font-mono text-xs">{org.contractNumber || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: AUDIT TRAIL */}
        {activeTab === 'audit' && (
          <div className="bg-white rounded-2xl border border-coffee-200 overflow-hidden shadow-sm">
            <div className="p-4 border-b border-coffee-100">
              <h2 className="text-sm font-bold text-coffee-900">Immutable Audit Trail</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-coffee-800">
                <thead className="bg-coffee-50/70 uppercase font-semibold text-[11px] text-coffee-600 border-b border-coffee-200">
                  <tr>
                    <th className="px-4 py-3">Timestamp</th>
                    <th className="px-4 py-3">User & Role</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Entity</th>
                    <th className="px-4 py-3">Delta / Changes</th>
                    <th className="px-4 py-3">Event Hash</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-coffee-100">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-coffee-50/50 transition">
                      <td className="px-4 py-3 font-mono text-[11px] text-coffee-500">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-coffee-900">{log.user?.name}</p>
                        <p className="text-[10px] text-coffee-500 font-mono">{log.roleCode}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-coffee-100 text-coffee-800">
                          {log.action}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono">{log.entityType}</td>
                      <td className="px-4 py-3 text-[11px] font-mono text-coffee-700 max-w-xs truncate">
                        {log.newValueJson || log.previousValueJson}
                      </td>
                      <td className="px-4 py-3 font-mono text-[10px] text-coffee-500">
                        {log.eventHash ? `${log.eventHash.slice(0, 16)}...` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
