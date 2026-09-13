'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, Coffee, Layers, Building2, Cpu, User, LogOut, ChevronDown } from 'lucide-react';

interface NavbarProps {
  currentUser: any;
  onRoleSwitch: (email: string) => void;
  onLogout: () => void;
}

const PRESET_USERS = [
  { role: 'Principal Admin', email: 'admin@circulartrace.id', org: 'CircularTrace Authority' },
  { role: 'Petani (Farmer)', email: 'petani.solok@circulartrace.id', org: 'Koperasi Solok Radjo' },
  { role: 'Farmer Verifier', email: 'verifikator.petani@circulartrace.id', org: 'Koperasi Solok Radjo' },
  { role: 'Processor (Pengolah)', email: 'pengolah.solok@circulartrace.id', org: 'Solok Eco-Mill' },
  { role: 'Processor Verifier', email: 'verifikator.pengolah@circulartrace.id', org: 'Solok Eco-Mill' },
  { role: 'Warehouse / Exporter', email: 'gudang.ekspor@circulartrace.id', org: 'PT Sumatra Exporters' },
  { role: 'Warehouse QA Verifier', email: 'qa.gudang@circulartrace.id', org: 'PT Sumatra Exporters' },
  { role: 'Roastery', email: 'roastery.nusantara@circulartrace.id', org: 'Kopi Nusantara Roastery' },
  { role: 'Roastery Verifier', email: 'verifikator.roastery@circulartrace.id', org: 'Kopi Nusantara Roastery' },
];

export const Navbar: React.FC<NavbarProps> = ({ currentUser, onRoleSwitch, onLogout }) => {
  const [showRoleMenu, setShowRoleMenu] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-coffee-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-forest-700 to-coffee-800 flex items-center justify-center text-white shadow-md">
              <Coffee className="h-5 w-5 text-forest-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black tracking-tight text-coffee-900">CIRCULARTRACE</span>
                <span className="text-[10px] font-bold tracking-wider px-1.5 py-0.5 rounded bg-forest-100 text-forest-800 border border-forest-300 uppercase">
                  FOUNDATION CORE
                </span>
              </div>
              <p className="text-[11px] text-coffee-500 font-medium hidden sm:block">
                From Farm to Cup • Verified • Circular • Sustainable
              </p>
            </div>
          </div>

          {/* User & Role Switcher */}
          <div className="flex items-center gap-3">
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setShowRoleMenu(!showRoleMenu)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-coffee-200 hover:border-coffee-400 bg-coffee-50/50 text-left transition"
                >
                  <div className="h-7 w-7 rounded-full bg-forest-600 text-white flex items-center justify-center text-xs font-bold">
                    {currentUser.name.charAt(0)}
                  </div>
                  <div className="hidden md:block">
                    <p className="text-xs font-semibold text-coffee-900 leading-none">{currentUser.name}</p>
                    <p className="text-[10px] text-coffee-600 mt-0.5 font-mono">{currentUser.roles?.[0]}</p>
                  </div>
                  <ChevronDown className="h-4 w-4 text-coffee-400" />
                </button>

                {showRoleMenu && (
                  <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-coffee-200 py-2 z-50 animate-in fade-in zoom-in-95">
                    <div className="px-3 py-1.5 border-b border-coffee-100">
                      <p className="text-[11px] font-semibold text-coffee-500 uppercase tracking-wider">
                        Switch Persona (RBAC Testing)
                      </p>
                    </div>
                    <div className="max-h-64 overflow-y-auto py-1">
                      {PRESET_USERS.map((u) => (
                        <button
                          key={u.email}
                          onClick={() => {
                            onRoleSwitch(u.email);
                            setShowRoleMenu(false);
                          }}
                          className={`w-full text-left px-3 py-2 text-xs hover:bg-coffee-50 flex flex-col gap-0.5 ${
                            currentUser.email === u.email ? 'bg-forest-50/80 font-bold text-forest-800' : 'text-coffee-800'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span>{u.role}</span>
                            {currentUser.email === u.email && (
                              <span className="text-[10px] text-forest-600">Active</span>
                            )}
                          </div>
                          <span className="text-[10px] text-coffee-500 font-normal">{u.org}</span>
                        </button>
                      ))}
                    </div>
                    <div className="border-t border-coffee-100 pt-1 mt-1">
                      <button
                        onClick={() => {
                          setShowRoleMenu(false);
                          onLogout();
                        }}
                        className="w-full text-left px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Log out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => onRoleSwitch('admin@circulartrace.id')}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-coffee-800 text-white hover:bg-coffee-900 transition shadow"
              >
                Sign In (Demo)
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};