import React, { useState } from 'react';
import {
  Table,
  Users,
  BookOpen,
  UserCheck,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Layers,
  FileDown,
} from 'lucide-react';
import { AnalyzedFicha } from '../types/sena';
import { generateManualPdf } from '../utils/manualPdfGenerator';

interface NavbarProps {
  activeTab: 'reportes' | 'aprendices' | 'competencias' | 'instructores';
  setActiveTab: (tab: 'reportes' | 'aprendices' | 'competencias' | 'instructores') => void;
  fichas: AnalyzedFicha[];
  selectedFichaId: string;
  setSelectedFichaId: (id: string) => void;
  isPinned: boolean;
  setIsPinned: (pinned: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  fichas,
  selectedFichaId,
  setSelectedFichaId,
  isPinned,
  setIsPinned,
  mobileOpen,
  setMobileOpen,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const selectedFicha = fichas.find((f) => f.id === selectedFichaId);

  // Expanded if manually pinned or if user hovers over sidebar or mobile drawer open
  const isExpanded = isPinned || isHovered || mobileOpen;

  const navItems = [
    {
      id: 'reportes' as const,
      label: '1. Reportes y Cargar',
      shortLabel: 'Reportes',
      icon: Table,
      count: fichas.length,
    },
    {
      id: 'aprendices' as const,
      label: '2. Aprendices',
      shortLabel: 'Aprendices',
      icon: Users,
      count: selectedFicha?.totalAprendices,
    },
    {
      id: 'competencias' as const,
      label: '3. Competencias & RAs',
      shortLabel: 'Competencias',
      icon: BookOpen,
      count: selectedFicha?.totalCompetencias,
    },
    {
      id: 'instructores' as const,
      label: '4. Instructores',
      shortLabel: 'Instructores',
      icon: UserCheck,
      count: selectedFicha?.instructorSummaries?.length || 0,
    },
  ];

  return (
    <>
      {/* Top Header Bar for Mobile & Quick Ficha Selection */}
      <header
        className={`bg-[#00324D] text-white shadow-md border-b border-[#39A900]/30 sticky top-0 z-30 flex items-center justify-between px-4 py-3 md:px-6 transition-all duration-300 ${
          isPinned ? 'md:ml-64' : 'md:ml-16'
        }`}
      >
        <div className="flex items-center space-x-3">
          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg bg-slate-800 text-slate-200 hover:text-white hover:bg-slate-700 transition-colors"
            title="Abrir menú de navegación"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Pin/Unpin Desktop Toggle */}
          <button
            onClick={() => setIsPinned(!isPinned)}
            className="hidden md:flex items-center justify-center p-2 rounded-lg bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
            title={isPinned ? 'Desfijar barra lateral (ocultar automáticamente)' : 'Fijar barra lateral izquierda'}
          >
            {isPinned ? (
              <PanelLeftClose className="w-5 h-5 text-[#39A900]" />
            ) : (
              <PanelLeftOpen className="w-5 h-5 text-slate-300" />
            )}
          </button>

        </div>

        {/* Right Header Actions: Manual PDF Download & Ficha Selector */}
        <div className="flex items-center space-x-2.5">
          {/* Download Manual PDF Button */}
          <button
            type="button"
            onClick={generateManualPdf}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#39A900] hover:bg-[#2d8700] text-white text-xs font-bold shadow-md transition-all active:scale-95 cursor-pointer border border-emerald-400/40"
            title="Descargar Manual de Usuario para Instructores en PDF"
          >
            <FileDown className="w-4 h-4 text-white shrink-0" />
            <span className="hidden sm:inline">Manual de Usuario (PDF)</span>
            <span className="sm:hidden">Manual PDF</span>
          </button>

          {/* Ficha Active Dropdown */}
          {fichas.length > 0 && (
            <div className="flex items-center space-x-2 bg-slate-900/90 px-3 py-1.5 rounded-xl border border-slate-700 text-xs">
              <span className="text-slate-400 font-medium hidden sm:inline">Ficha Activa:</span>
              <select
                value={selectedFichaId}
                onChange={(e) => setSelectedFichaId(e.target.value)}
                className="bg-slate-950 text-white text-xs font-bold rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[#39A900] border border-slate-700 max-w-[180px] sm:max-w-none truncate"
              >
                {fichas.map((f) => (
                  <option key={f.id} value={f.id}>
                    Ficha {f.numeroFicha} - {f.codigoPrograma}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </header>

      {/* Mobile Overlay Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40 md:hidden"
        />
      )}

      {/* Left Sidebar Navigation Bar (Auto-collapsible on mouse leave) */}
      <aside
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`fixed top-0 left-0 h-full bg-[#00324D] text-white z-50 flex flex-col shadow-2xl border-r border-slate-800/80 transition-all duration-300 ease-in-out ${
          isExpanded ? 'w-64' : 'w-16'
        } ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Sidebar Header */}
        <div className="px-3 py-3 border-b border-slate-800/80 flex items-center justify-between h-16 shrink-0">
          <div className="flex items-center space-x-3 overflow-hidden min-w-0">
            <div className="w-10 h-10 bg-white rounded-xl p-1 flex items-center justify-center shrink-0 shadow-md border border-slate-200/20 overflow-hidden">
              <img
                src="https://bogota.gov.co/sites/default/files/inline-images/logosena.png"
                alt="Logo SENA"
                className="w-full h-full object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/logosena.png';
                }}
              />
            </div>
            {isExpanded && (
              <div className="truncate min-w-0">
                <span className="font-extrabold text-sm text-white tracking-tight block truncate">
                  JE ANÁLISIS
                </span>
                <span className="text-[10px] text-emerald-400 font-bold block uppercase tracking-wider truncate">
                  Navegación Lateral
                </span>
              </div>
            )}
          </div>

          {/* Mobile Close Button */}
          <button
            onClick={() => setMobileOpen(false)}
            className="md:hidden p-1.5 text-slate-400 hover:text-white rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Items List */}
        <div className="flex-1 py-4 px-2 space-y-2 overflow-y-auto scrollbar-thin">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileOpen(false);
                }}
                title={item.label}
                className={`w-full flex items-center rounded-xl px-3 py-3 text-xs font-semibold transition-all group relative ${
                  isActive
                    ? 'bg-[#39A900] text-white shadow-lg font-bold'
                    : 'text-slate-300 hover:bg-slate-800/90 hover:text-white'
                }`}
              >
                <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-emerald-400'}`} />

                {/* Expanded Label */}
                {isExpanded ? (
                  <div className="ml-3 flex items-center justify-between w-full overflow-hidden">
                    <span className="truncate">{item.label}</span>
                    {item.count !== undefined && item.count > 0 && (
                      <span
                        className={`ml-2 px-2 py-0.5 text-[10px] font-extrabold rounded-full shrink-0 ${
                          isActive
                            ? 'bg-slate-950 text-emerald-300'
                            : 'bg-slate-800 text-emerald-400 border border-emerald-500/30'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </div>
                ) : (
                  /* Floating Tooltip when collapsed */
                  <div className="absolute left-full ml-2 px-2.5 py-1 bg-slate-900 text-white text-xs rounded-lg shadow-xl whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 border border-slate-700">
                    {item.label}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Sidebar Footer / Auto-hide Toggle */}
        <div className="p-3 border-t border-slate-800/80 bg-slate-950/60 shrink-0">
          <button
            onClick={() => setIsPinned(!isPinned)}
            className="w-full flex items-center justify-center p-2 text-xs font-semibold rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
            title={isPinned ? 'Desfijar para que se oculte automáticamente' : 'Fijar menú lateral'}
          >
            {isPinned ? (
              <PanelLeftClose className="w-5 h-5 shrink-0 text-[#39A900]" />
            ) : (
              <PanelLeftOpen className="w-5 h-5 shrink-0" />
            )}
            {isExpanded && (
              <span className="ml-2 truncate text-[11px]">
                {isPinned ? 'Ocultar automáticamente' : 'Fijar barra lateral'}
              </span>
            )}
          </button>
        </div>
      </aside>
    </>
  );
};
