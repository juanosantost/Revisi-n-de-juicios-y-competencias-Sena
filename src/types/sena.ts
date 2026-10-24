/**
 * JE Análisis Sena - Data Models & Types
 */

// File 1: Juicios Evaluativos Raw Row
export interface JuicioEvaluativoRecord {
  id: string;
  tipoDocumento: string;
  numeroDocumento: string;
  nombre: string;
  apellidos: string;
  estadoAprendiz: string;
  competencia: string;
  resultadoAprendizaje: string;
  juicioEvaluacion: 'APROBADO' | 'NO APROBADO' | 'DEFICIENTE' | 'PENDIENTE' | string;
  fechaHoraJuicio: string;
  funcionarioRegistro: string;
}

// File 1: Metadata (Cells C2..C12)
export interface FichaMetadataJuicios {
  fechaReporte: string;
  fichaCaracterizacion: string;
  codigoPrograma: string;
  version: string;
  denominacionPrograma: string;
  estadoFicha: string;
  fechaInicio: string;
  fechaFin: string;
  modalidadFormacion: string;
  regional: string;
  centroFormacion: string;
}

// File 2: Instructor Raw Row
export interface InstructorRecord {
  id: string;
  nombreInstructor: string;
  apellidoInstructor: string;
  estadoInstructor: string;
  competencia: string;
  fechaInicioProgramacion: string;
  fechaFinProgramacion: string;
  horasProgramadas: number;
}

// File 2: Metadata (Cells B2..B8, D1, F2)
export interface FichaMetadataInstructores {
  codigoFicha: string;
  nombrePrograma: string;
  centroFormacion: string;
  municipio: string;
  totalHorasProgramadas: number;
  totalHorasEjecutadas: number;
  totalHorasPendientes: number;
  fechaInicioFicha: string;
  fechaFinFicha: string;
}

// File 3: PDF Extracted Competency Durations
export interface CompetenciaDuracionPDF {
  codigo?: string;
  competenciaNombre: string;
  normaNombre?: string;
  duracionHoras: number;
}

// Aggregated Student Summary
export interface StudentOutcomeMatch {
  competencia: string;
  resultadoAprendizaje: string;
  juicioEvaluacion: 'APROBADO' | 'NO APROBADO' | 'DEFICIENTE' | 'PENDIENTE' | string;
  fechaHoraJuicio: string;
  funcionarioRegistro: string;
  instructorProgramado?: string;
  fechaInicioProgramacion?: string;
  fechaFinProgramacion?: string;
  alerta?: string; // e.g., "Evaluado por alguien distinto al instructor programado" or "Pendiente sin evaluar"
}

export interface StudentSummary {
  tipoDocumento: string;
  numeroDocumento: string;
  nombreCompleto: string;
  estadoAprendiz: string;
  totalResultados: number;
  aprobados: number;
  deficientes: number;
  pendientes: number;
  porcentajeAvance: number;
  outcomes: StudentOutcomeMatch[];
}

// Aggregated Competency Summary
export interface CompetencySummary {
  nombreCompetencia: string;
  duracionHorasEstimadaPDF?: number;
  totalHorasProgramadasInstructores: number;
  instructoresAsignados: Array<{
    nombreInstructor: string;
    fechaInicio: string;
    fechaFin: string;
    horas: number;
  }>;
  resultadosAprendizajeCount: number;
  totalEvaluaciones: number;
  aprobadosCount: number;
  deficientesCount: number;
  pendientesCount: number;
  porcentajeCumplimiento: number;
  alertas: string[];
}

// Aggregated Instructor Summary
export interface InstructorSummary {
  nombreInstructorCompleto: string;
  estadoInstructor: string;
  competenciasProgramadas: string[];
  totalHorasProgramadas: number;
  fechaInicioMasTemprana: string;
  fechaFinMasTardia: string;
  juiciosRegistradosCount: number;
  aprendicesEvaluadosCount: number;
}

// Complete Analyzed Ficha representation saved in system ("Reportes")
export interface AnalyzedFicha {
  id: string; // Unique ID
  numeroFicha: string;
  codigoPrograma: string;
  versionPrograma: string;
  denominacionPrograma: string;
  estadoFicha: string;
  centroFormacion: string;
  regional: string;
  municipio?: string;
  modalidadFormacion: string;
  fechaInicio: string;
  fechaFin: string;
  fechaInicioEtapaPractica: string; // Calculated: Fecha Fin - 6 months
  fechaReporte: string;
  
  // Totals & KPI Metrics
  totalAprendices: number;
  totalCompetencias: number;
  totalResultadosAprendizaje: number;
  porcentajeGeneralAprobacion: number;
  
  // File upload status
  hasJuiciosFile: boolean;
  hasInstructoresFile: boolean;
  hasPdfFile: boolean;
  
  // Data models
  metadataJuicios: FichaMetadataJuicios;
  metadataInstructores?: FichaMetadataInstructores;
  pdfDurations?: CompetenciaDuracionPDF[];
  
  juiciosRecords: JuicioEvaluativoRecord[];
  instructorRecords: InstructorRecord[];
  
  // Aggregations
  studentSummaries: StudentSummary[];
  competencySummaries: CompetencySummary[];
  instructorSummaries: InstructorSummary[];
  
  // Structured JSON export payload
  structuredJson: Record<string, unknown>;
  
  createdAt: string;
}
