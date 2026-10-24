import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Download,
  Eye,
  Trash2,
  Calendar,
  FileDown,
  Sparkles,
  Upload,
  CheckCircle2,
  AlertCircle,
  FileText,
  Plus,
  RefreshCw,
  Info,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import {
  AnalyzedFicha,
  FichaMetadataJuicios,
  JuicioEvaluativoRecord,
  FichaMetadataInstructores,
  InstructorRecord,
  CompetenciaDuracionPDF,
} from '../types/sena';
import { parseJuiciosEvaluativosExcel, parseInstructoresExcel } from '../utils/excelParser';
import { parseCurriculumPdfDetailed } from '../utils/pdfParser';
import { analyzeSenaFicha } from '../utils/senaAnalyzer';

interface ReportesTableProps {
  fichas: AnalyzedFicha[];
  onSelectFicha: (id: string, targetTab?: 'aprendices' | 'competencias') => void;
  onFichaProcessed: (newFicha: AnalyzedFicha) => void;
  onDeleteFicha: (id: string) => void;
}

export const ReportesTable: React.FC<ReportesTableProps> = ({
  fichas,
  onSelectFicha,
  onFichaProcessed,
  onDeleteFicha,
}) => {
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);

  // File Upload State
  const [file1, setFile1] = useState<File | null>(null);
  const [file1Meta, setFile1Meta] = useState<FichaMetadataJuicios | null>(null);
  const [file1Records, setFile1Records] = useState<JuicioEvaluativoRecord[]>([]);
  const [file1Loading, setFile1Loading] = useState(false);
  const [file1Error, setFile1Error] = useState<string | null>(null);

  const [file2, setFile2] = useState<File | null>(null);
  const [file2Meta, setFile2Meta] = useState<FichaMetadataInstructores | null>(null);
  const [file2Records, setFile2Records] = useState<InstructorRecord[]>([]);
  const [file2Loading, setFile2Loading] = useState(false);

  const [file3, setFile3] = useState<File | null>(null);
  const [file3Durations, setFile3Durations] = useState<CompetenciaDuracionPDF[]>([]);
  const [file3Loading, setFile3Loading] = useState(false);

  const [isProcessing, setIsProcessing] = useState(false);

  // File 1 Upload Handler
  const handleFile1Upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFile1(file);
    setFile1Loading(true);
    setFile1Error(null);

    try {
      const buffer = await file.arrayBuffer();
      const { metadata, records } = parseJuiciosEvaluativosExcel(buffer);
      setFile1Meta(metadata);
      setFile1Records(records);
    } catch (err) {
      console.error(err);
      setFile1Error('Error al leer Excel de Juicios Evaluativos. Verifique las celdas y la hoja "Hoja".');
    } finally {
      setFile1Loading(false);
    }
  };

  // File 2 Upload Handler
  const handleFile2Upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFile2(file);
    setFile2Loading(true);

    try {
      const buffer = await file.arrayBuffer();
      const { metadata, records } = parseInstructoresExcel(buffer);
      setFile2Meta(metadata);
      setFile2Records(records);
    } catch (err) {
      console.error(err);
    } finally {
      setFile2Loading(false);
    }
  };

  // File 3 Upload Handler
  const handleFile3Upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFile3(file);
    setFile3Loading(true);

    try {
      const buffer = await file.arrayBuffer();
      const details = await parseCurriculumPdfDetailed(buffer);
      setFile3Durations(details.competencias);
    } catch (err) {
      console.error('Error al analizar PDF cargado:', err);
      setFile3Durations([]);
    } finally {
      setFile3Loading(false);
    }
  };

  // Upload and link custom PDF hours to an already created ficha in the table
  const handleUploadPdfForFicha = async (
    ficha: AnalyzedFicha,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const buffer = await file.arrayBuffer();
      const details = await parseCurriculumPdfDetailed(buffer);
      const updated = analyzeSenaFicha(
        ficha.metadataJuicios,
        ficha.juiciosRecords,
        ficha.metadataInstructores,
        ficha.instructorRecords,
        details.competencias
      );
      updated.id = ficha.id;
      updated.hasPdfFile = true;
      updated.pdfDurations = details.competencias;
      onFichaProcessed(updated);
    } catch (err) {
      console.error('Error al procesar PDF para la ficha:', err);
    }
  };

  const handleProcessAndAdd = () => {
    if (!file1Meta) return;

    setIsProcessing(true);
    setTimeout(() => {
      // Use durations parsed from the uploaded PDF (empty if none uploaded)
      const durationsToApply = file3Durations;

      const newFicha = analyzeSenaFicha(
        file1Meta,
        file1Records,
        file2Meta || undefined,
        file2Records,
        durationsToApply
      );

      if (durationsToApply.length > 0) {
        newFicha.hasPdfFile = true;
        newFicha.pdfDurations = durationsToApply;
      }

      onFichaProcessed(newFicha);

      // Reset upload inputs
      setFile1(null);
      setFile1Meta(null);
      setFile1Records([]);
      setFile2(null);
      setFile2Meta(null);
      setFile2Records([]);
      setFile3(null);
      setFile3Durations([]);
      setIsProcessing(false);
    }, 300);
  };

  // Export single Ficha to Excel
  const exportFichaToExcel = (ficha: AnalyzedFicha) => {
    const wb = XLSX.utils.book_new();

    const generalData = [
      ['REPORTES SENA - JE ANÁLISIS'],
      ['Número de Ficha', ficha.numeroFicha],
      ['Programa', ficha.denominacionPrograma],
      ['Código Programa', ficha.codigoPrograma],
      ['Estado Ficha', ficha.estadoFicha],
      ['Centro de Formación', ficha.centroFormacion],
      ['Regional', ficha.regional],
      ['Fecha Inicio', ficha.fechaInicio],
      ['Fecha Fin', ficha.fechaFin],
      ['Fecha Inicio Etapa Práctica (Fin - 6 meses)', ficha.fechaInicioEtapaPractica],
      ['Total Aprendices', ficha.totalAprendices],
      ['Porcentaje Aprobación General', `${ficha.porcentajeGeneralAprobacion}%`],
    ];
    const wsGeneral = XLSX.utils.aoa_to_sheet(generalData);
    XLSX.utils.book_append_sheet(wb, wsGeneral, 'Resumen General');

    const studentRows = ficha.studentSummaries.map((s) => ({
      'Tipo Doc': s.tipoDocumento,
      'Número Documento': s.numeroDocumento,
      'Nombre Completo': s.nombreCompleto,
      'Estado Aprendiz': s.estadoAprendiz,
      'Total Resultados': s.totalResultados,
      'Aprobados': s.aprobados,
      'No Aprobados': s.deficientes,
      'Pendientes': s.pendientes,
      '% Avance': `${s.porcentajeAvance}%`,
    }));
    const wsStudents = XLSX.utils.json_to_sheet(studentRows);
    XLSX.utils.book_append_sheet(wb, wsStudents, 'Aprendices');

    const compRows = ficha.competencySummaries.map((c) => ({
      'Competencia': c.nombreCompetencia,
      'Horas PDF Estimadas': c.duracionHorasEstimadaPDF || 'N/A',
      'Horas Programadas Instructores': c.totalHorasProgramadasInstructores,
      'Total Evaluaciones': c.totalEvaluaciones,
      'Aprobados': c.aprobadosCount,
      'No Aprobados': c.deficientesCount,
      'Pendientes': c.pendientesCount,
      '% Cumplimiento': `${c.porcentajeCumplimiento}%`,
    }));
    const wsComps = XLSX.utils.json_to_sheet(compRows);
    XLSX.utils.book_append_sheet(wb, wsComps, 'Competencias');

    XLSX.writeFile(wb, `Reporte_SENA_Ficha_${ficha.numeroFicha}.xlsx`);
  };

  // Download JSON File directly
  const downloadJsonFile = (ficha: AnalyzedFicha) => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(ficha.structuredJson, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `JE_SENA_Ficha_${ficha.numeroFicha}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Integrated Compact Upload Header Bar */}
      <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
        <div className="border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-[#39A900] text-white rounded-lg">
              <Upload className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              Carga Directa de Archivos e Inclusión en Reportes
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Seleccione los archivos Excel de Juicios e Instructores. La lista de reportes se actualizará inmediatamente al procesar.
          </p>
        </div>

        {/* Compact File Upload Buttons Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          {/* File 1 Button */}
          <label className="block cursor-pointer">
            <input
              type="file"
              accept=".xlsx, .xls"
              onChange={handleFile1Upload}
              className="hidden"
            />
            <div
              className={`p-3 rounded-xl border text-xs font-medium flex items-center justify-between transition-all ${
                file1Meta
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-200'
                  : 'bg-slate-800/80 hover:bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              <div className="flex items-center space-x-2 truncate">
                <FileSpreadsheet className={`w-4 h-4 ${file1Meta ? 'text-[#39A900]' : 'text-slate-400'}`} />
                <span className="truncate">
                  {file1 ? file1.name : '1. Juicios Evaluativos (.xlsx)'}
                </span>
              </div>
              {file1Meta && <CheckCircle2 className="w-4 h-4 text-[#39A900] shrink-0" />}
            </div>
          </label>

          {/* File 2 Button */}
          <label className="block cursor-pointer">
            <input
              type="file"
              accept=".xlsx, .xls"
              onChange={handleFile2Upload}
              className="hidden"
            />
            <div
              className={`p-3 rounded-xl border text-xs font-medium flex items-center justify-between transition-all ${
                file2Meta
                  ? 'bg-blue-950/70 border-blue-500/60 text-blue-200'
                  : 'bg-slate-800/80 hover:bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              <div className="flex items-center space-x-2 truncate">
                <FileSpreadsheet className={`w-4 h-4 ${file2Meta ? 'text-blue-400' : 'text-slate-400'}`} />
                <span className="truncate">
                  {file2 ? file2.name : '2. Instructores Ficha (.xlsx)'}
                </span>
              </div>
              {file2Meta && <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />}
            </div>
          </label>

          {/* File 3 Button */}
          <div className="space-y-1.5">
            <label className="block cursor-pointer">
              <input
                type="file"
                accept=".pdf"
                onChange={handleFile3Upload}
                className="hidden"
              />
              <div
                className={`p-3 rounded-xl border text-xs font-medium flex items-center justify-between transition-all ${
                  file3Durations.length > 0
                    ? 'bg-amber-950/70 border-amber-500/60 text-amber-200'
                    : 'bg-slate-800/80 hover:bg-slate-800 border-slate-700 text-slate-300'
                }`}
              >
                <div className="flex items-center space-x-2 truncate">
                  <FileText className={`w-4 h-4 ${file3Durations.length > 0 ? 'text-amber-400' : 'text-slate-400'}`} />
                  <div className="truncate text-left">
                    <span className="truncate block">
                      {file3 ? file3.name : '3. Diseño Curricular (.pdf opcional)'}
                    </span>
                    {file3Durations.length > 0 && (
                      <span className="text-[10px] text-amber-300 font-mono block">
                        ✓ {file3Durations.length} competencias ({file3Durations.reduce((a, b) => a + b.duracionHoras, 0)} hrs)
                      </span>
                    )}
                  </div>
                </div>
                {file3Durations.length > 0 && (
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                )}
              </div>
            </label>
          </div>
        </div>

        {/* Action Button Row - Placed in a row below upload buttons */}
        <div className="flex items-center justify-end pt-2 border-t border-slate-800/60">
          <button
            onClick={handleProcessAndAdd}
            disabled={!file1Meta || isProcessing}
            className={`flex items-center space-x-1.5 px-6 py-2.5 rounded-xl font-bold text-xs transition-all shadow-md ${
              file1Meta
                ? 'bg-[#39A900] hover:bg-[#2d8700] text-white active:scale-95 cursor-pointer'
                : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
            }`}
          >
            {isProcessing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Procesando Ficha...</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>Procesar y Agregar a Lista</span>
              </>
            )}
          </button>
        </div>

        {/* Upload Status Feedback Banner */}
        {file1Meta && (
          <div className="bg-emerald-950/80 border border-emerald-500/40 rounded-xl p-3 text-xs text-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-[#39A900] shrink-0" />
              <span>
                <strong>Ficha {file1Meta.fichaCaracterizacion} preparada:</strong> {file1Meta.denominacionPrograma} ({file1Records.length} evaluaciones)
              </span>
            </div>
            <span className="font-mono text-[11px] bg-emerald-900/80 px-2 py-0.5 rounded text-emerald-300">
              {file2Meta ? 'Con Instructores' : 'Sin Instructores'}
            </span>
          </div>
        )}

        {file1Error && (
          <div className="bg-red-950/80 border border-red-500/40 rounded-xl p-3 text-xs text-red-200 flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{file1Error}</span>
          </div>
        )}
      </div>

      {/* Spreadsheet Table / Fichas List */}
      {fichas.length > 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden space-y-2">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-2">
              <FileSpreadsheet className="w-4 h-4 text-[#39A900]" />
              <span>Fichas Almacenadas en Reportes ({fichas.length})</span>
            </h3>
            <span className="text-xs text-slate-500">
              Haga clic en <strong>Ver</strong> para analizar aprendices
            </span>
          </div>

          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#00324D] text-white font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">N° Ficha</th>
                  <th className="py-3.5 px-4">Programa</th>
                  <th className="py-3.5 px-4">Estado</th>
                  <th className="py-3.5 px-4">Centro / Regional</th>
                  <th className="py-3.5 px-4">Fecha Inicio</th>
                  <th className="py-3.5 px-4">Fecha Fin</th>
                  <th className="py-3.5 px-4 bg-emerald-900/60 text-emerald-300 font-extrabold">
                    Inicio Etapa Práctica
                    <div className="text-[9px] font-normal text-emerald-200 lowercase">
                      (Fecha Fin - 6 meses)
                    </div>
                  </th>
                  <th className="py-3.5 px-4 text-center">Aprendices</th>
                  <th className="py-3.5 px-4 text-center">% Aprobación</th>
                  <th className="py-3.5 px-4 text-center">Archivo JSON</th>
                  <th className="py-3.5 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-800">
                {fichas.map((f, idx) => (
                  <tr
                    key={f.id}
                    className={`hover:bg-emerald-50/50 transition-colors ${
                      idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'
                    }`}
                  >
                    {/* Ficha Number */}
                    <td className="py-3.5 px-4 font-extrabold text-[#00324D]">
                      <span className="bg-slate-100 border border-slate-300 text-[#00324D] px-2 py-1 rounded-md font-mono">
                        {f.numeroFicha}
                      </span>
                    </td>

                    {/* Program */}
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-bold text-slate-900 truncate">
                        {f.denominacionPrograma}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        Cód: {f.codigoPrograma} | Ver: {f.versionPrograma}
                      </div>
                      {(() => {
                        const totalPdfHours = f.competencySummaries.reduce(
                          (sum, c) => sum + (c.duracionHorasEstimadaPDF || 0),
                          0
                        );
                        if (totalPdfHours > 0) {
                          return (
                            <div className="mt-1 flex items-center space-x-1">
                              <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                                <FileText className="w-3 h-3 text-amber-600" />
                                <span>PDF: {totalPdfHours} hrs</span>
                              </span>
                            </div>
                          );
                        }
                        return (
                          <div className="mt-1">
                            <label
                              className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-xs transition-colors cursor-pointer"
                              title="Subir PDF de diseño curricular para esta ficha"
                            >
                              <FileText className="w-3 h-3" />
                              <span>+ Subir PDF Diseño</span>
                              <input
                                type="file"
                                accept=".pdf"
                                className="hidden"
                                onChange={(e) => handleUploadPdfForFicha(f, e)}
                              />
                            </label>
                          </div>
                        );
                      })()}
                    </td>

                    {/* Estado */}
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                        {f.estadoFicha}
                      </span>
                    </td>

                    {/* Centro */}
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-semibold text-slate-800 truncate" title={f.centroFormacion}>
                        {f.centroFormacion}
                      </div>
                      <div className="text-[10px] text-slate-500">{f.regional}</div>
                    </td>

                    {/* Fecha Inicio */}
                    <td className="py-3.5 px-4 font-mono text-slate-700 whitespace-nowrap">
                      {f.fechaInicio || 'N/A'}
                    </td>

                    {/* Fecha Fin */}
                    <td className="py-3.5 px-4 font-mono text-slate-700 whitespace-nowrap">
                      {f.fechaFin || 'N/A'}
                    </td>

                    {/* Fecha Inicio Etapa Práctica (Calculated: Fecha Fin - 6 meses) */}
                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-800 bg-emerald-50/80 border-x border-emerald-100 whitespace-nowrap">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5 text-[#39A900]" />
                        <span>{f.fechaInicioEtapaPractica}</span>
                      </div>
                    </td>

                    {/* Total Aprendices */}
                    <td className="py-3.5 px-4 text-center font-bold text-slate-900">
                      {f.totalAprendices}
                    </td>

                    {/* Porcentaje Aprobación */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="inline-flex items-center space-x-1">
                        <span
                          className={`font-extrabold text-xs px-2 py-0.5 rounded ${
                            f.porcentajeGeneralAprobacion >= 80
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {f.porcentajeGeneralAprobacion}%
                        </span>
                      </div>
                    </td>

                    {/* Archivo JSON / Export URL */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center">
                        <button
                          onClick={() => downloadJsonFile(f)}
                          className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-[#00324D] rounded-md transition-all border border-emerald-300 flex items-center space-x-1"
                          title="Descargar archivo JSON (.json)"
                        >
                          <FileDown className="w-3.5 h-3.5 text-[#39A900]" />
                          <span className="text-[10px] font-bold text-slate-700">JSON</span>
                        </button>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={() => onSelectFicha(f.id, 'aprendices')}
                          className="bg-[#00324D] hover:bg-slate-800 text-white font-bold text-[11px] px-2.5 py-1 rounded flex items-center space-x-1 transition-all"
                          title="Ver Aprendices"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Ver</span>
                        </button>

                        <button
                          onClick={() => exportFichaToExcel(f)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white p-1 rounded transition-all"
                          title="Exportar a Excel (.xlsx)"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>

                        {confirmingDeleteId === f.id ? (
                          <div className="flex items-center space-x-1 animate-fadeIn">
                            <button
                              onClick={() => {
                                onDeleteFicha(f.id);
                                setConfirmingDeleteId(null);
                              }}
                              className="bg-red-600 hover:bg-red-700 text-white font-bold text-[10px] px-2 py-1 rounded shadow transition-all"
                            >
                              Sí, eliminar
                            </button>
                            <button
                              onClick={() => setConfirmingDeleteId(null)}
                              className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-[10px] px-2 py-1 rounded transition-all"
                            >
                              Cancelar
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setConfirmingDeleteId(f.id)}
                            className="bg-red-50 hover:bg-red-100 text-red-600 p-1.5 rounded transition-all border border-red-200"
                            title="Eliminar de Reportes"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-red-600" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4">
          <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
            <FileSpreadsheet className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">
            No hay Fichas registradas en la página de Reportes
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            Utilice los botones de carga en la parte superior para seleccionar los archivos Excel de Juicios Evaluativos e Instructores de su Ficha.
          </p>
        </div>
      )}
    </div>
  );
};
