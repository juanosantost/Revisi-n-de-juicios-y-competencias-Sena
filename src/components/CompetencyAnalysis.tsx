import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  UserCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  Filter,
  Layers,
  ChevronDown,
  ChevronUp,
  Users,
  Award,
  FileText,
  AlertTriangle,
} from 'lucide-react';
import { AnalyzedFicha, StudentOutcomeMatch, StudentSummary } from '../types/sena';
import { summarizeCompetencia, summarizeOutcome } from '../utils/textUtils';
import { findCompetencyDuration, getCatalogForProgram } from '../utils/senaCurriculumCatalog';
import { competenciesMatch, deduplicateInstructorNames } from '../utils/competencyMatcher';

interface CompetencyAnalysisProps {
  ficha: AnalyzedFicha | undefined;
}

export const CompetencyAnalysis: React.FC<CompetencyAnalysisProps> = ({ ficha }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCompFilter, setSelectedCompFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDIENTES' | 'APROBADOS'>('ALL');
  const [viewDensity, setViewDensity] = useState<'detailed' | 'compact'>('compact');
  // Accordion state: collapsed by default, user can expand individually or globally
  const [expandedHeaders, setExpandedHeaders] = useState<Record<number, boolean>>({});

  const isHeaderExpanded = (idx: number) => Boolean(expandedHeaders[idx]);

  const toggleHeader = (idx: number) => {
    setExpandedHeaders((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const toggleAllHeaders = () => {
    const areAnyExpanded = activeCompetencies.some((_, i) => expandedHeaders[i]);
    if (areAnyExpanded) {
      // Collapse all
      setExpandedHeaders({});
    } else {
      // Expand all
      const all: Record<number, boolean> = {};
      activeCompetencies.forEach((_, i) => {
        all[i] = true;
      });
      setExpandedHeaders(all);
    }
  };

  // Overall Hours Calculations
  const totalHorasProgramadas = useMemo(() => {
    if (!ficha) return 0;
    return ficha.competencySummaries.reduce(
      (sum, c) => sum + (c.totalHorasProgramadasInstructores || 0),
      0
    );
  }, [ficha]);

  const totalHorasPdf = useMemo(() => {
    if (!ficha) return 0;
    return ficha.competencySummaries.reduce(
      (sum, c) =>
        sum +
        (c.duracionHorasEstimadaPDF ||
          findCompetencyDuration(c.nombreCompetencia, ficha.pdfDurations, ficha.codigoPrograma) ||
          0),
      0
    );
  }, [ficha]);

  const matchingCatalog = useMemo(() => {
    if (!ficha) return [];
    const combined = [...(ficha.pdfDurations || [])];
    const fallback = getCatalogForProgram(ficha.codigoPrograma || ficha.denominacionPrograma);
    for (const item of fallback) {
      if (!combined.some((c) => c.codigo && c.codigo === item.codigo)) {
        combined.push(item);
      }
    }
    return combined;
  }, [ficha]);

  // Filter competencies to display
  const activeCompetencies = useMemo(() => {
    if (!ficha) return [];
    if (selectedCompFilter === 'ALL') {
      return ficha.competencySummaries;
    }
    return ficha.competencySummaries.filter(
      (c) => c.nombreCompetencia === selectedCompFilter
    );
  }, [ficha, selectedCompFilter]);

  // Filter students
  const filteredStudents = useMemo(() => {
    if (!ficha) return [];
    return ficha.studentSummaries.filter((student) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        student.nombreCompleto.toLowerCase().includes(q) ||
        student.numeroDocumento.includes(q);

      if (!matchesSearch) return false;

      if (statusFilter === 'APROBADOS') {
        return student.pendientes === 0 && student.deficientes === 0;
      }
      if (statusFilter === 'PENDIENTES') {
        return student.pendientes > 0 || student.deficientes > 0;
      }
      return true;
    });
  }, [ficha, searchQuery, statusFilter]);

  if (!ficha) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center text-slate-500 text-sm">
        Seleccione una Ficha en el menú superior para ver la tabla de cruce por competencias.
      </div>
    );
  }

  // Helper to match outcomes for a learner and a competency
  const getOutcomesForComp = (
    student: StudentSummary,
    compName: string
  ): StudentOutcomeMatch[] => {
    return student.outcomes.filter((o) =>
      competenciesMatch(o.competencia || '', compName, matchingCatalog)
    );
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-emerald-100 text-[#00324D] rounded-xl shadow-sm">
            <BookOpen className="w-6 h-6 text-[#39A900]" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Tabla de Cruce: Competencias y Resultados de Aprendizaje
              </h2>
              <span className="text-xs bg-[#00324D] text-white px-2.5 py-0.5 rounded-full font-bold">
                Ficha {ficha.numeroFicha}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Matriz de seguimiento: Aprendices (filas) vs Competencias con Instructor Programado (columnas) y Resultados Aprobados con Evaluador.
            </p>
          </div>
        </div>

        {/* Quick KPI stats with Hours Comparison */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 text-xs">
            <span className="text-slate-500 block text-[10px] uppercase font-bold">
              Aprendices
            </span>
            <span className="font-extrabold text-slate-900 text-sm">
              {filteredStudents.length} / {ficha.totalAprendices}
            </span>
          </div>

          <div className="bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 text-xs">
            <span className="text-slate-500 block text-[10px] uppercase font-bold">
              Competencias
            </span>
            <span className="font-extrabold text-[#00324D] text-sm">
              {activeCompetencies.length} de {ficha.totalCompetencias}
            </span>
          </div>

          {/* Horas Curriculares (PDF) */}
          <div className="bg-amber-50/80 px-3 py-2 rounded-xl border border-amber-200 text-xs">
            <span className="text-amber-900 block text-[10px] uppercase font-bold flex items-center space-x-1">
              <FileText className="w-3 h-3 text-amber-600" />
              <span>Horas PDF Curricular</span>
            </span>
            <span className="font-extrabold text-amber-950 text-sm font-mono">
              {totalHorasPdf > 0 ? `${totalHorasPdf} hrs` : 'Sin dato PDF'}
            </span>
          </div>

          {/* Horas Programadas (Instructores) */}
          <div className="bg-blue-50/80 px-3 py-2 rounded-xl border border-blue-200 text-xs">
            <span className="text-blue-900 block text-[10px] uppercase font-bold flex items-center space-x-1">
              <Clock className="w-3 h-3 text-blue-600" />
              <span>Horas Programadas</span>
            </span>
            <span className="font-extrabold text-blue-950 text-sm font-mono">
              {totalHorasProgramadas} hrs
            </span>
          </div>

          {/* Balance / Cobertura */}
          {totalHorasPdf > 0 && (
            <div
              className={`px-3 py-2 rounded-xl border text-xs ${
                totalHorasProgramadas >= totalHorasPdf
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-amber-50 border-amber-300 text-amber-900'
              }`}
            >
              <span className="block text-[10px] uppercase font-bold">
                Balance Cobertura
              </span>
              <span className="font-extrabold text-sm font-mono">
                {totalHorasProgramadas >= totalHorasPdf
                  ? `✓ 100% Cubierto`
                  : `Faltan ${totalHorasPdf - totalHorasProgramadas}h`}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Filter and View Density Controls */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Left: Search input */}
        <div className="flex items-center space-x-3 flex-1 max-w-lg">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Filtrar por nombre o cédula del aprendiz..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#39A900] text-slate-900"
            />
          </div>

          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-xs text-slate-500 hover:text-slate-800 font-bold px-2 py-1"
            >
              Limpiar
            </button>
          )}
        </div>

        {/* Right: Competency selector, status pills & density toggle */}
        <div className="flex items-center flex-wrap gap-3">
          {/* Competency Filter Dropdown */}
          <div className="flex items-center space-x-1.5 text-xs">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={selectedCompFilter}
              onChange={(e) => setSelectedCompFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#39A900] max-w-[220px] truncate"
            >
              <option value="ALL">Todas las Competencias ({ficha.competencySummaries.length})</option>
              {ficha.competencySummaries.map((c, idx) => {
                const s = summarizeCompetencia(c.nombreCompetencia);
                return (
                  <option key={idx} value={c.nombreCompetencia}>
                    {s.code ? `${s.code} - ` : ''}
                    {s.shortName}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Status filter tabs */}
          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-semibold">
            <button
              onClick={() => setStatusFilter('ALL')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                statusFilter === 'ALL'
                  ? 'bg-white text-slate-900 shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Todos ({ficha.studentSummaries.length})
            </button>
            <button
              onClick={() => setStatusFilter('PENDIENTES')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                statusFilter === 'PENDIENTES'
                  ? 'bg-amber-500 text-white shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Con Pendientes
            </button>
            <button
              onClick={() => setStatusFilter('APROBADOS')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                statusFilter === 'APROBADOS'
                  ? 'bg-[#39A900] text-white shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Al Día (100%)
            </button>
          </div>

          {/* View density toggle */}
          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
            <button
              onClick={() => setViewDensity('detailed')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                viewDensity === 'detailed'
                  ? 'bg-white text-[#00324D] shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Detallado
            </button>
            <button
              onClick={() => setViewDensity('compact')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                viewDensity === 'compact'
                  ? 'bg-white text-[#00324D] shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Compacto
            </button>
          </div>

          {/* Header accordion toggle button */}
          <button
            type="button"
            onClick={toggleAllHeaders}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-all cursor-pointer shadow-xs active:scale-95"
            title="Contraer o expandir detalles del encabezado de las competencias"
          >
            <Layers className="w-3.5 h-3.5 text-slate-500" />
            <span>
              {activeCompetencies.some((_, i) => expandedHeaders[i])
                ? 'Contraer Encabezados'
                : 'Expandir Encabezados'}
            </span>
          </button>
        </div>
      </div>

      {/* Cross-Tab Matrix Table Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden flex flex-col">
        {/* Responsive Horizontal Scroll Container */}
        <div className="overflow-x-auto max-h-[75vh] scrollbar-thin">
          <table className="w-full border-collapse text-left text-xs">
            {/* Table Header: Sticky Top */}
            <thead className="sticky top-0 z-20 bg-slate-900 text-white shadow-md">
              <tr>
                {/* Fixed Top-Left Cell: Aprendiz Header (Sticky Left + Sticky Top) */}
                <th
                  scope="col"
                  className="sticky left-0 top-0 z-30 bg-[#00324D] text-white p-4 min-w-[260px] max-w-[280px] border-r border-slate-700 border-b border-slate-700 shadow-[2px_0_5px_rgba(0,0,0,0.15)]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Users className="w-4 h-4 text-[#39A900]" />
                      <span className="font-extrabold text-sm tracking-tight">Aprendiz</span>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400 bg-slate-900/80 px-2 py-0.5 rounded-full">
                      {filteredStudents.length} filas
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-300 font-normal mt-1">
                    Documento de Identidad & Estado
                  </div>
                </th>

                {/* Columns: Competencies with Accordion Header (Name on top, 3-metric row below, collapsible details) */}
                {activeCompetencies.map((comp, compIdx) => {
                  const sumComp = summarizeCompetencia(comp.nombreCompetencia, 55);
                  const assignedNames = deduplicateInstructorNames(
                    comp.instructoresAsignados.map((i) => i.nombreInstructor)
                  );
                  // Fallback to programmed instructor matched on student outcomes if needed (e.g. legacy saved ficha)
                  const fallbackNames =
                    assignedNames.length === 0
                      ? deduplicateInstructorNames(
                          ficha.studentSummaries.flatMap((s) =>
                            s.outcomes
                              .filter(
                                (o) =>
                                  o.instructorProgramado &&
                                  o.instructorProgramado !== 'No asignado' &&
                                  competenciesMatch(
                                    o.competencia || '',
                                    comp.nombreCompetencia,
                                    matchingCatalog
                                  )
                              )
                              .map((o) => o.instructorProgramado!)
                          )
                        )
                      : [];
                  const resolvedInstructors =
                    assignedNames.length > 0 ? assignedNames : fallbackNames;
                  const instProg =
                    resolvedInstructors.length > 0
                      ? resolvedInstructors.join(', ')
                      : 'Sin instructor asignado';
                  const horasProg = comp.totalHorasProgramadasInstructores;
                  const horasPdf =
                    comp.duracionHorasEstimadaPDF ||
                    findCompetencyDuration(comp.nombreCompetencia, ficha.pdfDurations, ficha.codigoPrograma);

                  const coberturaPct =
                    horasPdf && horasPdf > 0 ? Math.round((horasProg / horasPdf) * 100) : null;
                  const isExpanded = isHeaderExpanded(compIdx);

                  return (
                    <th
                      key={compIdx}
                      scope="col"
                      className="p-3 min-w-[280px] max-w-[340px] border-r border-slate-700 border-b border-slate-700 align-top bg-slate-900 select-none"
                    >
                      <div className="space-y-2">
                        {/* 1. Accordion Top: Name, Code & Accordion Toggle */}
                        <div
                          onClick={() => toggleHeader(compIdx)}
                          className="cursor-pointer group flex items-start justify-between gap-2 p-1.5 -m-1 rounded-lg hover:bg-slate-800/80 transition-colors"
                          title="Haga clic para expandir o contraer detalles de la competencia"
                        >
                          <div className="space-y-1 min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[10px] font-extrabold bg-[#39A900] text-white px-1.5 py-0.5 rounded font-mono shrink-0">
                                C{compIdx + 1}
                              </span>
                              {sumComp.code && (
                                <span className="text-[10px] font-mono font-bold text-emerald-300 bg-slate-800 px-1.5 py-0.5 rounded truncate border border-slate-700">
                                  {sumComp.code}
                                </span>
                              )}
                              <span className="text-[10px] font-semibold text-slate-400 font-mono">
                                {comp.resultadosAprendizajeCount} RAs
                              </span>
                            </div>

                            {/* Competency Name */}
                            <div
                              className="font-extrabold text-xs text-white leading-tight group-hover:text-emerald-300 transition-colors line-clamp-2"
                              title={comp.nombreCompetencia}
                            >
                              {sumComp.shortName}
                            </div>
                          </div>

                          {/* Accordion Toggle Chevron */}
                          <div className="p-1 rounded-md bg-slate-800 group-hover:bg-slate-700 text-slate-300 transition-colors shrink-0 mt-0.5">
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </div>
                        </div>

                        {/* 2. Row immediately below: Horas del diseño, Horas programadas, Cobertura */}
                        <div className="grid grid-cols-3 gap-1.5 p-1.5 bg-slate-800/90 rounded-xl border border-slate-700/80 text-center shadow-xs">
                          {/* Horas del diseño */}
                          <div className="bg-slate-900/90 rounded-lg py-1 px-1 border border-slate-700/60 flex flex-col justify-center">
                            <span className="block text-[8.5px] uppercase font-bold text-amber-300/90 tracking-tight truncate">
                              Horas Diseño
                            </span>
                            <span className="font-mono font-extrabold text-[11px] text-amber-200 truncate">
                              {horasPdf ? `${horasPdf}h` : 'N/A'}
                            </span>
                          </div>

                          {/* Horas programadas */}
                          <div className="bg-slate-900/90 rounded-lg py-1 px-1 border border-slate-700/60 flex flex-col justify-center">
                            <span className="block text-[8.5px] uppercase font-bold text-blue-300/90 tracking-tight truncate">
                              Horas Prog.
                            </span>
                            <span className="font-mono font-extrabold text-[11px] text-blue-200 truncate">
                              {horasProg}h
                            </span>
                          </div>

                          {/* Cobertura */}
                          <div
                            className={`rounded-lg py-1 px-1 border flex flex-col justify-center ${
                              coberturaPct === null
                                ? 'bg-slate-900/90 border-slate-700/60 text-slate-400'
                                : coberturaPct >= 100
                                ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300'
                                : 'bg-amber-950/80 border-amber-500/40 text-amber-300'
                            }`}
                          >
                            <span className="block text-[8.5px] uppercase font-bold tracking-tight truncate">
                              Cobertura
                            </span>
                            <span className="font-mono font-extrabold text-[11px] truncate">
                              {coberturaPct !== null ? `${coberturaPct}%` : 'N/A'}
                            </span>
                          </div>
                        </div>

                        {/* 3. Accordion Collapsible Body (Details, balance progress bar & assigned instructor) */}
                        {isExpanded && (
                          <div className="space-y-1.5 pt-0.5">
                            {/* Cobertura Progress Bar and balance status */}
                            {horasPdf && horasPdf > 0 ? (
                              <div className="space-y-1 bg-slate-800/60 p-1.5 rounded-lg border border-slate-700/50">
                                <div className="flex items-center justify-between text-[9px]">
                                  <span className="text-slate-400 font-semibold">Balance:</span>
                                  {horasProg === horasPdf ? (
                                    <span className="text-emerald-400 font-bold flex items-center space-x-0.5">
                                      <CheckCircle2 className="w-2.5 h-2.5" />
                                      <span>100% Cubierto</span>
                                    </span>
                                  ) : horasProg < horasPdf ? (
                                    <span className="text-amber-400 font-bold flex items-center space-x-0.5">
                                      <AlertTriangle className="w-2.5 h-2.5" />
                                      <span>Faltan {horasPdf - horasProg}h</span>
                                    </span>
                                  ) : (
                                    <span className="text-cyan-400 font-bold">
                                      +{horasProg - horasPdf}h programadas
                                    </span>
                                  )}
                                </div>
                                <div className="w-full bg-slate-700/80 h-1.5 rounded-full overflow-hidden flex">
                                  <div
                                    className={`h-full transition-all ${
                                      horasProg >= horasPdf ? 'bg-[#39A900]' : 'bg-amber-400'
                                    }`}
                                    style={{
                                      width: `${Math.min(100, Math.round((horasProg / horasPdf) * 100))}%`,
                                    }}
                                  />
                                </div>
                              </div>
                            ) : (
                              <div className="text-[9px] text-slate-400 italic py-0.5 text-center">
                                Sin horas de diseño cargadas
                              </div>
                            )}

                            {/* Instructor Programado */}
                            <div className="bg-slate-800/60 rounded-lg p-2 border border-slate-700/50 flex items-start space-x-1.5 text-[11px]">
                              <UserCheck className="w-3.5 h-3.5 text-[#39A900] shrink-0 mt-0.5" />
                              <div className="min-w-0 flex-1">
                                <span className="text-[8.5px] uppercase font-extrabold text-slate-400 block tracking-wider">
                                  Instructor Programado:
                                </span>
                                <span
                                  className="font-bold text-slate-100 block truncate text-[10.5px]"
                                  title={instProg}
                                >
                                  {instProg}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-slate-200">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student, sIdx) => {
                  const isEven = sIdx % 2 === 0;

                  return (
                    <tr
                      key={student.numeroDocumento}
                      className={`transition-colors ${
                        isEven ? 'bg-white hover:bg-slate-50/80' : 'bg-slate-50/40 hover:bg-slate-100/60'
                      }`}
                    >
                      {/* Fixed First Column: Learner Info (Sticky Left) */}
                      <td className="sticky left-0 z-10 bg-white p-3.5 border-r border-slate-200 shadow-[2px_0_5px_rgba(0,0,0,0.06)] align-top">
                        <div className="space-y-1.5">
                          <div className="flex items-center space-x-2">
                            <div className="w-7 h-7 bg-[#00324D] text-white rounded-lg flex items-center justify-center font-extrabold text-[10px] shrink-0">
                              {student.nombreCompleto.slice(0, 2).toUpperCase()}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div
                                className="font-extrabold text-xs text-slate-900 leading-tight truncate"
                                title={student.nombreCompleto}
                              >
                                {student.nombreCompleto}
                              </div>
                              <div className="text-[10px] text-slate-500 font-mono">
                                {student.tipoDocumento}: {student.numeroDocumento}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-100">
                            <span
                              className={`px-1.5 py-0.5 rounded font-bold ${
                                student.estadoAprendiz.toUpperCase().includes('EN FORM')
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {student.estadoAprendiz}
                            </span>
                            <span className="font-extrabold text-emerald-700 font-mono">
                              {student.porcentajeAvance}% ({student.aprobados}/{student.totalResultados})
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Intersection Cells: Outcomes per Competency */}
                      {activeCompetencies.map((comp, cIdx) => {
                        const outcomes = getOutcomesForComp(student, comp.nombreCompetencia);

                        if (outcomes.length === 0) {
                          return (
                            <td
                              key={cIdx}
                              className="p-3 border-r border-slate-200 align-middle text-center text-slate-400 text-[11px] bg-slate-50/20"
                            >
                              Sin RAs asociados
                            </td>
                          );
                        }

                        const allApproved = outcomes.every((o) => o.juicioEvaluacion === 'APROBADO');

                        return (
                          <td
                            key={cIdx}
                            className={`p-3 border-r border-slate-200 align-top transition-colors ${
                              allApproved ? 'bg-emerald-50/15' : ''
                            }`}
                          >
                            {/* Detailed View */}
                            {viewDensity === 'detailed' ? (
                              <div className="space-y-2">
                                {outcomes.map((out, oIdx) => {
                                  const isApproved = out.juicioEvaluacion === 'APROBADO';
                                  const isNoApproved =
                                    out.juicioEvaluacion === 'NO APROBADO' ||
                                    out.juicioEvaluacion === 'DEFICIENTE';
                                  const raSum = summarizeOutcome(out.resultadoAprendizaje, oIdx + 1, 52);

                                  return (
                                    <div
                                      key={oIdx}
                                      className={`rounded-xl p-2.5 border transition-all text-[11px] space-y-1.5 ${
                                        isApproved
                                          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                                          : isNoApproved
                                          ? 'bg-red-50/70 border-red-200 text-red-950'
                                          : 'bg-amber-50/70 border-amber-200 text-amber-950'
                                      }`}
                                    >
                                      {/* Outcome Header & Status Pill */}
                                      <div className="flex items-start justify-between gap-1.5">
                                        <div className="min-w-0 flex-1">
                                          <div className="flex items-center space-x-1.5">
                                            <span
                                              className={`font-mono text-[9px] font-extrabold px-1.5 py-0.5 rounded shrink-0 ${
                                                isApproved
                                                  ? 'bg-emerald-200/80 text-emerald-900'
                                                  : isNoApproved
                                                  ? 'bg-red-200/80 text-red-900'
                                                  : 'bg-amber-200/80 text-amber-900'
                                              }`}
                                            >
                                              {raSum.code}
                                            </span>
                                          </div>
                                          <p
                                            className="font-bold text-slate-800 text-[11px] mt-0.5 leading-snug line-clamp-2"
                                            title={out.resultadoAprendizaje}
                                          >
                                            {raSum.shortName}
                                          </p>
                                        </div>

                                        {/* Status Badge */}
                                        <div className="shrink-0">
                                          {isApproved && (
                                            <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 bg-emerald-600 text-white rounded font-extrabold text-[9px]">
                                              <CheckCircle2 className="w-3 h-3" />
                                              <span>APROBADO</span>
                                            </span>
                                          )}
                                          {isNoApproved && (
                                            <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 bg-red-600 text-white rounded font-extrabold text-[9px]">
                                              <XCircle className="w-3 h-3" />
                                              <span>NO APROBADO</span>
                                            </span>
                                          )}
                                          {!isApproved && !isNoApproved && (
                                            <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 bg-amber-500 text-white rounded font-extrabold text-[9px]">
                                              <Clock className="w-3 h-3" />
                                              <span>PENDIENTE</span>
                                            </span>
                                          )}
                                        </div>
                                      </div>

                                      {/* Evaluator Row (Who Approved it) */}
                                      <div className="pt-1.5 border-t border-slate-200/60 flex items-center justify-between gap-1 text-[10px]">
                                        <div className="flex items-center space-x-1 truncate">
                                          <UserCheck
                                            className={`w-3.5 h-3.5 shrink-0 ${
                                              isApproved ? 'text-[#39A900]' : 'text-slate-400'
                                            }`}
                                          />
                                          <div className="truncate">
                                            <span className="text-slate-500 font-semibold mr-1">
                                              {isApproved ? 'Aprobó:' : 'Registro:'}
                                            </span>
                                            <span
                                              className={`font-bold truncate ${
                                                isApproved ? 'text-emerald-900' : 'text-slate-600'
                                              }`}
                                              title={out.funcionarioRegistro || 'Sin registrar'}
                                            >
                                              {out.funcionarioRegistro && out.funcionarioRegistro !== 'Sin registrar'
                                                ? out.funcionarioRegistro
                                                : isApproved
                                                ? 'Registrado en Sistema'
                                                : 'Por Evaluar'}
                                            </span>
                                          </div>
                                        </div>

                                        {out.fechaHoraJuicio && (
                                          <span className="text-[9px] text-slate-500 font-mono shrink-0">
                                            {out.fechaHoraJuicio.split(' ')[0]}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            ) : (
                              /* Compact View with 2nd row for Evaluator or Pending status */
                              <div className="space-y-1.5">
                                {outcomes.map((out, oIdx) => {
                                  const isApproved = out.juicioEvaluacion === 'APROBADO';
                                  const isNoApproved =
                                    out.juicioEvaluacion === 'NO APROBADO' ||
                                    out.juicioEvaluacion === 'DEFICIENTE';
                                  const raSum = summarizeOutcome(out.resultadoAprendizaje, oIdx + 1, 38);

                                  return (
                                    <div
                                      key={oIdx}
                                      className={`p-2 rounded-xl border transition-all text-[11px] space-y-1.5 ${
                                        isApproved
                                          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                                          : isNoApproved
                                          ? 'bg-red-50/70 border-red-200 text-red-950'
                                          : 'bg-amber-50/70 border-amber-200 text-amber-950'
                                      }`}
                                      title={out.resultadoAprendizaje}
                                    >
                                      {/* Row 1: RA Code, Short Name & Status Badge */}
                                      <div className="flex items-center justify-between gap-1.5">
                                        <div className="flex items-center space-x-1.5 min-w-0">
                                          <span
                                            className={`font-mono text-[9px] font-extrabold px-1.5 py-0.5 rounded shrink-0 ${
                                              isApproved
                                                ? 'bg-emerald-200/90 text-emerald-900'
                                                : isNoApproved
                                                ? 'bg-red-200/90 text-red-900'
                                                : 'bg-amber-200/90 text-amber-900'
                                            }`}
                                          >
                                            {raSum.code}
                                          </span>
                                          <span className="font-bold text-slate-800 text-[11px] truncate">
                                            {raSum.shortName}
                                          </span>
                                        </div>

                                        <div className="shrink-0">
                                          {isApproved ? (
                                            <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 bg-emerald-600 text-white rounded font-extrabold text-[8.5px]">
                                              <CheckCircle2 className="w-2.5 h-2.5" />
                                              <span>APROBADO</span>
                                            </span>
                                          ) : isNoApproved ? (
                                            <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 bg-red-600 text-white rounded font-extrabold text-[8.5px]">
                                              <XCircle className="w-2.5 h-2.5" />
                                              <span>NO APROBADO</span>
                                            </span>
                                          ) : (
                                            <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 bg-amber-500 text-white rounded font-extrabold text-[8.5px]">
                                              <Clock className="w-2.5 h-2.5" />
                                              <span>PENDIENTE</span>
                                            </span>
                                          )}
                                        </div>
                                      </div>

                                      {/* Row 2: Evaluator who approved it OR 'Pendiente por evaluar' */}
                                      <div className="pt-1 border-t border-slate-200/60 flex items-center justify-between gap-1 text-[10px]">
                                        <div className="flex items-center space-x-1.5 truncate">
                                          {isApproved ? (
                                            <>
                                              <UserCheck className="w-3.5 h-3.5 text-[#39A900] shrink-0" />
                                              <div className="truncate">
                                                <span className="text-slate-500 font-semibold mr-1">Aprobó:</span>
                                                <span
                                                  className="font-bold text-emerald-900 truncate"
                                                  title={out.funcionarioRegistro || 'Sin registrar'}
                                                >
                                                  {out.funcionarioRegistro && out.funcionarioRegistro !== 'Sin registrar'
                                                    ? out.funcionarioRegistro
                                                    : 'Registrado en Sistema'}
                                                </span>
                                              </div>
                                            </>
                                          ) : isNoApproved ? (
                                            <>
                                              <XCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                                              <div className="truncate">
                                                <span className="text-slate-500 font-semibold mr-1">Evaluó:</span>
                                                <span
                                                  className="font-bold text-red-900 truncate"
                                                  title={out.funcionarioRegistro || 'Sin registrar'}
                                                >
                                                  {out.funcionarioRegistro || 'No aprobado'}
                                                </span>
                                              </div>
                                            </>
                                          ) : (
                                            <>
                                              <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                                              <span className="font-semibold text-amber-800">
                                                Pendiente por evaluar
                                              </span>
                                            </>
                                          )}
                                        </div>

                                        {isApproved && out.fechaHoraJuicio && (
                                          <span className="text-[9px] text-slate-500 font-mono shrink-0">
                                            {out.fechaHoraJuicio.split(' ')[0]}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={activeCompetencies.length + 1}
                    className="p-12 text-center text-slate-400 text-xs"
                  >
                    No se encontraron aprendices que coincidan con los filtros aplicados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer with Visual Legend */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex items-center space-x-4 flex-wrap gap-y-2">
            <span className="font-extrabold text-slate-700 uppercase text-[10px] tracking-wider">
              Convenciones:
            </span>
            <span className="flex items-center space-x-1 font-semibold text-emerald-800">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
              <span>Aprobado (con instructor evaluador)</span>
            </span>
            <span className="flex items-center space-x-1 font-semibold text-amber-800">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
              <span>Pendiente por evaluar</span>
            </span>
            <span className="flex items-center space-x-1 font-semibold text-red-800">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" />
              <span>No Aprobado</span>
            </span>
          </div>

          <div className="text-[11px] text-slate-500 font-medium">
            Desplácese horizontalmente para navegar por todas las competencias de la ficha.
          </div>
        </div>
      </div>
    </div>
  );
};
