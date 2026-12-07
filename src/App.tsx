import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { ReportesTable } from './components/ReportesTable';
import { StudentAnalysis } from './components/StudentAnalysis';
import { CompetencyAnalysis } from './components/CompetencyAnalysis';
import { InstructorAnalysis } from './components/InstructorAnalysis';
import { AnalyzedFicha } from './types/sena';
import { analyzeSenaFicha } from './utils/senaAnalyzer';

export default function App() {
  const [activeTab, setActiveTab] = useState<
    'reportes' | 'aprendices' | 'competencias' | 'instructores'
  >('reportes');

  const [fichas, setFichas] = useState<AnalyzedFicha[]>(() => {
    // Restore from localStorage
    try {
      const saved = localStorage.getItem('sena_je_fichas_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Re-analyze persisted fichas that store raw records so fixes to competency
          // deduplication and instructor matching apply immediately without re-uploading.
          return parsed.map((f: AnalyzedFicha) => {
            if (
              f.metadataJuicios &&
              Array.isArray(f.juiciosRecords) &&
              f.juiciosRecords.length > 0
            ) {
              const reAnalyzed = analyzeSenaFicha(
                f.metadataJuicios,
                f.juiciosRecords,
                f.metadataInstructores,
                f.instructorRecords || [],
                f.pdfDurations || []
              );
              reAnalyzed.id = f.id;
              reAnalyzed.createdAt = f.createdAt || reAnalyzed.createdAt;
              reAnalyzed.hasPdfFile = Boolean(f.hasPdfFile);
              return reAnalyzed;
            }
            return f;
          });
        }
      }
    } catch (e) {
      console.warn('Could not read from localStorage', e);
    }
    return [];
  });

  const [selectedFichaId, setSelectedFichaId] = useState<string>(() => {
    return fichas[0]?.id || '';
  });

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('sena_je_fichas_v2', JSON.stringify(fichas));
    } catch (e) {
      console.warn('Could not save to localStorage', e);
    }
  }, [fichas]);

  // Ensure selectedFichaId remains valid
  useEffect(() => {
    if (fichas.length > 0 && !fichas.some((f) => f.id === selectedFichaId)) {
      setSelectedFichaId(fichas[0].id);
    }
  }, [fichas, selectedFichaId]);

  const selectedFicha = fichas.find((f) => f.id === selectedFichaId) || fichas[0];

  const handleFichaProcessed = (newFicha: AnalyzedFicha) => {
    // Replace if ficha with same numeroFicha exists, or add to top
    setFichas((prev) => {
      const filtered = prev.filter((f) => f.numeroFicha !== newFicha.numeroFicha);
      return [newFicha, ...filtered];
    });

    setSelectedFichaId(newFicha.id);
    setActiveTab('reportes');
  };

  const handleDeleteFicha = (id: string) => {
    setFichas((prev) => prev.filter((f) => f.id !== id));
  };

  const [isSidebarPinned, setIsSidebarPinned] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const handleSelectFichaFromReportes = (
    id: string,
    targetTab: 'aprendices' | 'competencias' = 'aprendices'
  ) => {
    setSelectedFichaId(id);
    setActiveTab(targetTab);
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-900 flex flex-col selection:bg-[#39A900] selection:text-white">
      {/* Left Sidebar Navigation & Top Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        fichas={fichas}
        selectedFichaId={selectedFichaId}
        setSelectedFichaId={setSelectedFichaId}
        isPinned={isSidebarPinned}
        setIsPinned={setIsSidebarPinned}
        mobileOpen={mobileSidebarOpen}
        setMobileOpen={setMobileSidebarOpen}
      />

      {/* Main Content Area Offset for Left Sidebar */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${
          isSidebarPinned ? 'md:ml-64' : 'md:ml-16'
        }`}
      >
        <main className="flex-1 pb-16">
          {activeTab === 'reportes' && (
            <ReportesTable
              fichas={fichas}
              onSelectFicha={handleSelectFichaFromReportes}
              onFichaProcessed={handleFichaProcessed}
              onDeleteFicha={handleDeleteFicha}
            />
          )}

          {activeTab === 'aprendices' && (
            <StudentAnalysis ficha={selectedFicha} />
          )}

          {activeTab === 'competencias' && (
            <CompetencyAnalysis ficha={selectedFicha} />
          )}

          {activeTab === 'instructores' && (
            <InstructorAnalysis ficha={selectedFicha} />
          )}
        </main>

        {/* Footer */}
        <footer className="bg-[#00324D] text-slate-400 border-t border-slate-800 py-6 text-center text-xs">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
            <div>
              <strong>JE Análisis SENA</strong> — Sistema de Análisis de Juicios Evaluativos e Instructores
            </div>
            <div>
              Fecha Etapa Práctica: Calculada automáticamente (Fecha Fin - 6 meses)
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
