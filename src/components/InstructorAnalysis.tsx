import React from 'react';
import {
  UserCheck,
  Clock,
  BookOpen,
  Users,
  Calendar,
  CheckCircle2,
  Building,
} from 'lucide-react';
import { AnalyzedFicha } from '../types/sena';

interface InstructorAnalysisProps {
  ficha: AnalyzedFicha | undefined;
}

export const InstructorAnalysis: React.FC<InstructorAnalysisProps> = ({ ficha }) => {
  if (!ficha) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center text-slate-500 text-sm">
        Seleccione una Ficha en el menú superior para ver el análisis de instructores.
      </div>
    );
  }

  const metaInst = ficha.metadataInstructores;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-blue-100 text-blue-900 rounded-lg">
              <UserCheck className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Análisis de Instructores y Programación
              </h2>
              <p className="text-xs text-slate-500">
                Ficha {ficha.numeroFicha} — Horas Programadas, Ejecutadas y Evaluación de Aprendices
              </p>
            </div>
          </div>
        </div>

        {/* Total Ficha Hours KPI */}
        {metaInst && (
          <div className="flex items-center space-x-3 bg-slate-900 text-white p-3 rounded-xl shrink-0">
            <div className="text-center px-2">
              <div className="text-sm font-extrabold text-blue-400 font-mono whitespace-nowrap">
                {metaInst.totalHorasProgramadas}h
              </div>
              <div className="text-[10px] text-slate-400 whitespace-nowrap">Total Programadas</div>
            </div>
            <div className="text-center px-2 border-x border-slate-700">
              <div className="text-sm font-extrabold text-emerald-400 font-mono whitespace-nowrap">
                {metaInst.totalHorasEjecutadas}h
              </div>
              <div className="text-[10px] text-slate-400 whitespace-nowrap">Ejecutadas</div>
            </div>
            <div className="text-center px-2">
              <div className="text-sm font-extrabold text-amber-400 font-mono whitespace-nowrap">
                {metaInst.totalHorasPendientes}h
              </div>
              <div className="text-[10px] text-slate-400 whitespace-nowrap">Pendientes</div>
            </div>
          </div>
        )}
      </div>

      {/* Instructors Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {ficha.instructorSummaries.map((inst, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 hover:border-blue-300 transition-all"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-50 text-blue-700 font-bold rounded-xl flex items-center justify-center text-sm border border-blue-200">
                  {inst.nombreInstructorCompleto.charAt(0)}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {inst.nombreInstructorCompleto}
                  </h3>
                  <p className="text-[10px] text-slate-500 font-medium">
                    Instructor SENA • {inst.estadoInstructor}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="text-sm font-extrabold text-blue-900 font-mono bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-lg whitespace-nowrap">
                  {inst.totalHorasProgramadas} hrs
                </span>
              </div>
            </div>

            {/* Dates & Workload */}
            <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div className="flex items-center space-x-1.5 text-slate-700">
                <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>
                  <strong>Período:</strong> {inst.fechaInicioMasTemprana} al {inst.fechaFinMasTardia}
                </span>
              </div>
              <div className="flex items-center space-x-1.5 text-slate-700">
                <Users className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>
                  <strong>Aprendices Evaluados:</strong> {inst.aprendicesEvaluadosCount}
                </span>
              </div>
            </div>

            {/* Competencies Taught */}
            <div className="space-y-1.5">
              <h4 className="text-xs font-bold text-slate-700 flex items-center space-x-1">
                <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                <span>Competencias Asignadas ({inst.competenciasProgramadas.length})</span>
              </h4>
              <div className="space-y-1">
                {inst.competenciasProgramadas.map((comp, cIdx) => (
                  <div
                    key={cIdx}
                    className="text-xs bg-slate-100/80 p-2 rounded-lg text-slate-800 font-medium border border-slate-200"
                  >
                    • {comp}
                  </div>
                ))}
              </div>
            </div>

            {/* Evaluated Judgments Count */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
              <span>Juicios Registrados en Reporte:</span>
              <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                {inst.juiciosRegistradosCount} registros
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
