import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Users,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  UserCheck,
  ChevronDown,
  X,
  BookOpen,
  Check,
  FileText,
} from 'lucide-react';
import { AnalyzedFicha, StudentOutcomeMatch } from '../types/sena';
import { findCompetencyDuration, getCatalogForProgram } from '../utils/senaCurriculumCatalog';
import {
  competenciesMatch,
  findMatchingCompetencyKey,
  deduplicateInstructorNames,
} from '../utils/competencyMatcher';

interface StudentAnalysisProps {
  ficha: AnalyzedFicha | undefined;
}

export const StudentAnalysis: React.FC<StudentAnalysisProps> = ({ ficha }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedStudentDoc, setSelectedStudentDoc] = useState<string | null>(null);
  const [isSelectOpen, setIsSelectOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setIsSelectOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Reset selected student when ficha changes
  useEffect(() => {
    setSelectedStudentDoc(null);
  }, [ficha?.id]);

  if (!ficha) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center text-slate-500 text-sm">
        Seleccione una Ficha en el menú superior para ver el análisis de aprendices.
      </div>
    );
  }

  // Filter students list for dropdown options
  const filteredStudents = ficha.studentSummaries.filter((student) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      student.nombreCompleto.toLowerCase().includes(q) ||
      student.numeroDocumento.includes(q);

    if (statusFilter === 'ALL') return matchesSearch;
    if (statusFilter === 'APROBADOS') return matchesSearch && student.pendientes === 0 && student.deficientes === 0;
    if (statusFilter === 'PENDIENTES') return matchesSearch && student.pendientes > 0;
    if (statusFilter === 'DEFICIENTES') return matchesSearch && student.deficientes > 0;
    return matchesSearch;
  });

  // Selected student - null by default until user explicitly selects one
  const selectedStudent = selectedStudentDoc
    ? ficha.studentSummaries.find((s) => s.numeroDocumento === selectedStudentDoc) || null
    : null;

  // Group selected student outcomes by Competencia using unified normalization
  const groupedCompetencies = useMemo(() => {
    if (!selectedStudent) return [];

    const matchingCatalog = [...(ficha.pdfDurations || [])];
    const fallbackCatalog = getCatalogForProgram(ficha.codigoPrograma || ficha.denominacionPrograma);
    for (const item of fallbackCatalog) {
      if (!matchingCatalog.some((c) => c.codigo && c.codigo === item.codigo)) {
        matchingCatalog.push(item);
      }
    }

    const map = new Map<string, StudentOutcomeMatch[]>();
    for (const outcome of selectedStudent.outcomes) {
      const comp = outcome.competencia || 'Competencia General / Sin Nombre';
      const existingKey = findMatchingCompetencyKey(map.keys(), comp, matchingCatalog);
      const targetKey = existingKey || comp;
      if (!map.has(targetKey)) {
        map.set(targetKey, []);
      }
      map.get(targetKey)!.push(outcome);
    }

    return Array.from(map.entries()).map(([competencia, outcomes]) => {
      const aprobados = outcomes.filter((o) => o.juicioEvaluacion === 'APROBADO').length;
      const deficientes = outcomes.filter(
        (o) => o.juicioEvaluacion === 'NO APROBADO' || o.juicioEvaluacion === 'DEFICIENTE'
      ).length;
      const pendientes = outcomes.filter(
        (o) =>
          o.juicioEvaluacion !== 'APROBADO' &&
          o.juicioEvaluacion !== 'NO APROBADO' &&
          o.juicioEvaluacion !== 'DEFICIENTE'
      ).length;

      const compSummary = ficha.competencySummaries.find((cs) =>
        competenciesMatch(cs.nombreCompetencia, competencia, matchingCatalog)
      );

      const instMatch = outcomes.find(
        (o) => o.instructorProgramado && o.instructorProgramado !== 'No asignado'
      );

      const summaryInstNames = compSummary
        ? deduplicateInstructorNames(compSummary.instructoresAsignados.map((i) => i.nombreInstructor))
        : [];
      const instructorProgramado =
        instMatch?.instructorProgramado ||
        (summaryInstNames.length > 0 ? summaryInstNames.join(', ') : undefined);

      return {
        competencia: compSummary?.nombreCompetencia || competencia,
        outcomes,
        aprobados,
        deficientes,
        pendientes,
        total: outcomes.length,
        porcentaje: Math.round((aprobados / (outcomes.length || 1)) * 100),
        instructorProgramado,
        fechaInicioProg: instMatch?.fechaInicioProgramacion || compSummary?.instructoresAsignados[0]?.fechaInicio,
        fechaFinProg: instMatch?.fechaFinProgramacion || compSummary?.instructoresAsignados[0]?.fechaFin,
        horasPdf:
          compSummary?.duracionHorasEstimadaPDF ||
          findCompetencyDuration(competencia, ficha.pdfDurations, ficha.codigoPrograma),
        horasProg: compSummary?.totalHorasProgramadasInstructores,
      };
    });
  }, [selectedStudent, ficha.competencySummaries, ficha.pdfDurations, ficha.codigoPrograma, ficha.denominacionPrograma]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-emerald-100 text-[#00324D] rounded-xl">
            <Users className="w-6 h-6 text-[#39A900]" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
              Análisis e Informe Individual por Aprendiz
            </h2>
            <p className="text-xs text-slate-500">
              Ficha {ficha.numeroFicha} — {ficha.denominacionPrograma} ({ficha.totalAprendices} Aprendices)
            </p>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-semibold">
          <button
            onClick={() => setStatusFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              statusFilter === 'ALL'
                ? 'bg-white text-slate-900 shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Todos ({ficha.studentSummaries.length})
          </button>
          <button
            onClick={() => setStatusFilter('PENDIENTES')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              statusFilter === 'PENDIENTES'
                ? 'bg-amber-500 text-white shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Con Pendientes
          </button>
          <button
            onClick={() => setStatusFilter('DEFICIENTES')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              statusFilter === 'DEFICIENTES'
                ? 'bg-red-500 text-white shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Con No Aprobados
          </button>
          <button
            onClick={() => setStatusFilter('APROBADOS')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              statusFilter === 'APROBADOS'
                ? 'bg-[#39A900] text-white shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            100% Aprobados
          </button>
        </div>
      </div>

      {/* Selectized Search Bar for Learner Selection */}
      <div className="relative" ref={selectRef}>
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
          Seleccionar / Filtrar Aprendiz:
        </label>
        
        {/* Select Box Input Trigger */}
        <div
          onClick={() => setIsSelectOpen(!isSelectOpen)}
          className={`w-full bg-white border rounded-2xl p-3.5 flex items-center justify-between cursor-pointer transition-all shadow-sm ${
            isSelectOpen
              ? 'border-[#39A900] ring-2 ring-[#39A900]/20'
              : 'border-slate-300 hover:border-slate-400'
          }`}
        >
          {selectedStudent ? (
            <div className="flex items-center space-x-3 truncate">
              <div className="w-9 h-9 bg-[#00324D] text-white rounded-xl flex items-center justify-center font-extrabold text-xs shrink-0">
                {selectedStudent.nombreCompleto.slice(0, 2).toUpperCase()}
              </div>
              <div className="truncate">
                <div className="font-extrabold text-sm text-slate-900 truncate">
                  {selectedStudent.nombreCompleto}
                </div>
                <div className="text-xs text-slate-500 font-mono flex items-center space-x-2">
                  <span>
                    {selectedStudent.tipoDocumento}: {selectedStudent.numeroDocumento}
                  </span>
                  <span>•</span>
                  <span className="text-emerald-700 font-bold">
                    {selectedStudent.porcentajeAvance}% Avance ({selectedStudent.aprobados}/{selectedStudent.totalResultados} RAs)
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center space-x-3 text-slate-500">
              <div className="w-9 h-9 bg-slate-100 text-slate-400 rounded-xl flex items-center justify-center font-bold text-xs shrink-0">
                <Users className="w-5 h-5 text-slate-400" />
              </div>
              <div className="text-left truncate">
                <span className="text-sm font-semibold text-slate-700 block truncate">
                  Seleccione un aprendiz...
                </span>
                <span className="text-xs text-slate-400 block truncate">
                  Haga clic para elegir un aprendiz y ver su informe
                </span>
              </div>
            </div>
          )}

          <div className="flex items-center space-x-2 shrink-0">
            <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
              {filteredStudents.length} aprendices
            </span>
            <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${isSelectOpen ? 'rotate-180' : ''}`} />
          </div>
        </div>

        {/* Dropdown Options Box */}
        {isSelectOpen && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-200 shadow-2xl z-50 overflow-hidden space-y-2 p-3">
            {/* Search Input Filter */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                autoFocus
                placeholder="Escriba para buscar por nombre o número de documento..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-8 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#39A900] text-slate-900"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Learner List */}
            <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 scrollbar-thin rounded-xl border border-slate-100">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((s) => {
                  const isSelected = selectedStudent?.numeroDocumento === s.numeroDocumento;

                  return (
                    <div
                      key={s.numeroDocumento}
                      onClick={() => {
                        setSelectedStudentDoc(s.numeroDocumento);
                        setIsSelectOpen(false);
                      }}
                      className={`p-3 flex items-center justify-between cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-emerald-50 text-[#00324D] font-bold'
                          : 'hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center space-x-3 truncate">
                        {isSelected ? (
                          <Check className="w-4 h-4 text-[#39A900] shrink-0" />
                        ) : (
                          <div className="w-4 h-4 shrink-0" />
                        )}
                        <div className="truncate">
                          <div className="text-xs font-bold truncate">{s.nombreCompleto}</div>
                          <div className="text-[11px] text-slate-500 font-mono">
                            {s.tipoDocumento}: {s.numeroDocumento}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 shrink-0">
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          {s.aprobados} Aprobados
                        </span>
                        {s.pendientes > 0 && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                            {s.pendientes} Pendientes
                          </span>
                        )}
                        {s.deficientes > 0 && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-red-100 text-red-800">
                            {s.deficientes} No Aprobados
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-6 text-center text-xs text-slate-400">
                  No se encontraron aprendices que coincidan con &quot;{searchQuery}&quot;.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Selected Learner Report & Outcomes Grouped By Competency */}
      {selectedStudent ? (
        <div className="space-y-6">
          {/* Summary KPI Banner for Selected Student */}
          <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6 border border-slate-800">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="text-xs bg-[#39A900] text-white px-2.5 py-1 rounded-md font-mono font-bold">
                  {selectedStudent.tipoDocumento} {selectedStudent.numeroDocumento}
                </span>
                <span className="text-xs bg-slate-800 text-emerald-400 px-2.5 py-1 rounded-md font-bold">
                  {selectedStudent.estadoAprendiz}
                </span>
              </div>
              <h3 className="text-2xl font-extrabold text-white tracking-tight">
                {selectedStudent.nombreCompleto}
              </h3>
              <p className="text-xs text-slate-400">
                Resumen de Avance en Programa de Formación
              </p>
            </div>

            {/* Meters & Metrics */}
            <div className="flex items-center gap-4 flex-wrap">
              <div className="bg-slate-800/90 px-4 py-3 rounded-xl border border-slate-700/80 text-center min-w-[90px]">
                <div className="text-xl font-extrabold text-emerald-400">
                  {selectedStudent.aprobados}
                </div>
                <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  Aprobados
                </div>
              </div>

              <div className="bg-slate-800/90 px-4 py-3 rounded-xl border border-slate-700/80 text-center min-w-[90px]">
                <div className="text-xl font-extrabold text-amber-400">
                  {selectedStudent.pendientes}
                </div>
                <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  Pendientes
                </div>
              </div>

              {selectedStudent.deficientes > 0 && (
                <div className="bg-slate-800/90 px-4 py-3 rounded-xl border border-slate-700/80 text-center min-w-[90px]">
                  <div className="text-xl font-extrabold text-red-400">
                    {selectedStudent.deficientes}
                  </div>
                  <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                    No Aprobados
                  </div>
                </div>
              )}

              <div className="bg-slate-800/90 px-4 py-3 rounded-xl border border-slate-700/80 text-center min-w-[110px]">
                <div className="text-xl font-extrabold text-[#39A900]">
                  {selectedStudent.porcentajeAvance}%
                </div>
                <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  Cumplimiento
                </div>
              </div>
            </div>
          </div>

          {/* Grouped Competencies List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center space-x-2">
                <BookOpen className="w-5 h-5 text-[#39A900]" />
                <span>Resultados de Aprendizaje Agrupados por Competencia ({groupedCompetencies.length})</span>
              </h3>
            </div>

            <div className="space-y-4">
              {groupedCompetencies.map((group, compIdx) => (
                <div
                  key={compIdx}
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
                >
                  {/* Competency Group Header */}
                  <div className="p-4 bg-slate-50 border-b border-slate-200 space-y-2.5">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-[#39A900] uppercase tracking-wider">
                          Competencia N° {compIdx + 1}
                        </div>
                        <h4 className="text-sm font-extrabold text-slate-900">
                          {group.competencia}
                        </h4>
                      </div>

                      <div className="flex items-center space-x-2 text-xs font-bold shrink-0">
                        <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-lg">
                          {group.aprobados}/{group.total} RAs Aprobados
                        </span>
                        {group.pendientes > 0 && (
                          <span className="px-2.5 py-1 bg-amber-100 text-amber-800 rounded-lg">
                            {group.pendientes} Pendientes
                          </span>
                        )}
                        {group.deficientes > 0 && (
                          <span className="px-2.5 py-1 bg-red-100 text-red-800 rounded-lg">
                            {group.deficientes} No Aprobados
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Dedicated Row for Programmed Instructor and Hours Comparison under Competency Name */}
                    <div className="pt-2 border-t border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs text-slate-700 bg-blue-50/70 p-2.5 rounded-xl border border-blue-100">
                      <div className="flex items-center space-x-2">
                        <UserCheck className="w-4 h-4 text-blue-600 shrink-0" />
                        <div>
                          <span className="font-extrabold text-slate-900">
                            Instructor Programado:{' '}
                          </span>
                          <span className="font-bold text-blue-900">
                            {group.instructorProgramado || 'Sin instructor programado'}
                          </span>
                          {group.fechaInicioProg && group.fechaFinProg && (
                            <span className="text-slate-500 font-mono text-[11px] ml-2">
                              ({group.fechaInicioProg} al {group.fechaFinProg})
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Hours Comparison badges */}
                      <div className="flex items-center space-x-1.5 text-[11px] shrink-0 flex-wrap gap-y-1">
                        {group.horasPdf ? (
                          <span className="bg-amber-100 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-md font-mono font-bold flex items-center space-x-1">
                            <FileText className="w-3 h-3 text-amber-600" />
                            <span>PDF: {group.horasPdf}h</span>
                          </span>
                        ) : null}

                        <span className="bg-blue-100 text-blue-900 border border-blue-200 px-2 py-0.5 rounded-md font-mono font-bold flex items-center space-x-1">
                          <Clock className="w-3 h-3 text-blue-600" />
                          <span>Prog: {group.horasProg || 0}h</span>
                        </span>

                        {group.horasPdf ? (
                          <span
                            className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                              (group.horasProg || 0) >= group.horasPdf
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : 'bg-amber-100 text-amber-900 border border-amber-300'
                            }`}
                          >
                            {(group.horasProg || 0) >= group.horasPdf
                              ? '✓ 100% Cubierto'
                              : `Faltan ${group.horasPdf - (group.horasProg || 0)}h`}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {/* Outcomes List for this Competency */}
                  <div className="divide-y divide-slate-100">
                    {group.outcomes.map((out, outIdx) => {
                      const isApproved = out.juicioEvaluacion === 'APROBADO';
                      const isNoApproved =
                        out.juicioEvaluacion === 'NO APROBADO' ||
                        out.juicioEvaluacion === 'DEFICIENTE';

                      return (
                        <div
                          key={outIdx}
                          className={`p-4 transition-colors space-y-3 ${
                            isApproved
                              ? 'bg-white hover:bg-emerald-50/20'
                              : isNoApproved
                              ? 'bg-red-50/30'
                              : 'bg-amber-50/20'
                          }`}
                        >
                          <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                            {/* Outcome Description */}
                            <div className="space-y-1 max-w-3xl">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                Resultado de Aprendizaje #{outIdx + 1}
                              </span>
                              <p className="text-xs font-bold text-slate-800 leading-relaxed">
                                {out.resultadoAprendizaje}
                              </p>
                            </div>

                            {/* Status Badge */}
                            <div className="shrink-0">
                              {isApproved && (
                                <span className="inline-flex items-center space-x-1.5 px-3 py-1 bg-emerald-100 text-emerald-800 border border-emerald-300 font-extrabold rounded-full text-xs">
                                  <CheckCircle2 className="w-4 h-4 text-[#39A900]" />
                                  <span>APROBADO</span>
                                </span>
                              )}
                              {isNoApproved && (
                                <span className="inline-flex items-center space-x-1.5 px-3 py-1 bg-red-100 text-red-800 border border-red-300 font-extrabold rounded-full text-xs">
                                  <XCircle className="w-4 h-4 text-red-600" />
                                  <span>NO APROBADO</span>
                                </span>
                              )}
                              {!isApproved && !isNoApproved && (
                                <span className="inline-flex items-center space-x-1.5 px-3 py-1 bg-amber-100 text-amber-800 border border-amber-300 font-extrabold rounded-full text-xs">
                                  <Clock className="w-4 h-4 text-amber-600" />
                                  <span>POR EVALUAR / PENDIENTE</span>
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Details Row: ONLY Who evaluated / registered this specific RA */}
                          <div className="pt-2 border-t border-slate-100 text-xs">
                            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div className="flex items-center space-x-2">
                                <UserCheck className="w-4 h-4 text-[#39A900] shrink-0" />
                                <div>
                                  <span className="text-[10px] font-extrabold text-slate-400 uppercase block">
                                    {isApproved ? 'Evaluado / Aprobado Por:' : 'Funcionario Registro:'}
                                  </span>
                                  <span className="font-bold text-slate-800">
                                    {out.funcionarioRegistro && out.funcionarioRegistro !== 'Sin registrar'
                                      ? out.funcionarioRegistro
                                      : 'Sin registro formal de evaluación'}
                                  </span>
                                </div>
                              </div>

                              {out.fechaHoraJuicio && (
                                <span className="text-[11px] text-slate-600 font-mono bg-white px-2.5 py-1 rounded-lg border border-slate-200 shrink-0 self-start sm:self-auto">
                                  Fecha: {out.fechaHoraJuicio}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Alert message if any (hidden as instructor programado is shown in competency header above) */}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border-2 border-dashed border-slate-300 p-12 text-center text-slate-500 shadow-sm flex flex-col items-center justify-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-[#39A900] flex items-center justify-center shadow-xs">
            <Users className="w-8 h-8" />
          </div>
          <div className="space-y-1 max-w-md">
            <h3 className="text-base font-bold text-slate-800">
              Ningún aprendiz seleccionado
            </h3>
            <p className="text-xs text-slate-500">
              Por favor seleccione un aprendiz en la lista o buscador superior para visualizar su informe individual detallado, avance de resultados de aprendizaje, horas curriculares y estado de juicios evaluativos.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsSelectOpen(true)}
            className="mt-2 px-5 py-2.5 bg-[#00324D] hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center space-x-2 transition-all cursor-pointer shadow-sm active:scale-95"
          >
            <Search className="w-4 h-4 text-[#39A900]" />
            <span>Seleccionar un Aprendiz</span>
          </button>
        </div>
      )}
    </div>
  );
};
