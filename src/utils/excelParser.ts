import * as XLSX from 'xlsx';
import {
  FichaMetadataJuicios,
  JuicioEvaluativoRecord,
  FichaMetadataInstructores,
  InstructorRecord,
} from '../types/sena';
import { sanitizeText, sanitizeHours } from './textUtils';

/**
 * Safely extracts string or formatted value from a worksheet cell (e.g. "C2")
 */
function getCellValue(worksheet: XLSX.WorkSheet, cellAddress: string): string {
  const cell = worksheet[cellAddress];
  if (!cell) return '';
  if (cell.w !== undefined) return sanitizeText(cell.w);
  if (cell.v !== undefined) return sanitizeText(cell.v);
  return '';
}

/**
 * Parses File 1: "Reporte de Juicios evaluativos"
 */
export function parseJuiciosEvaluativosExcel(buffer: ArrayBuffer): {
  metadata: FichaMetadataJuicios;
  records: JuicioEvaluativoRecord[];
} {
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: true, cellStyles: true });

  // Look for sheet named "Hoja" or fallback to first sheet
  const sheetName = workbook.SheetNames.includes('Hoja')
    ? 'Hoja'
    : workbook.SheetNames[0];

  const worksheet = workbook.Sheets[sheetName];
  if (!worksheet) {
    throw new Error(`No se encontró la hoja 'Hoja' en el archivo Excel.`);
  }

  // Extract Metadata from specific cells C2..C12
  const metadata: FichaMetadataJuicios = {
    fechaReporte: getCellValue(worksheet, 'C2') || getCellValue(worksheet, 'B2'),
    fichaCaracterizacion: getCellValue(worksheet, 'C3') || getCellValue(worksheet, 'B3'),
    codigoPrograma: getCellValue(worksheet, 'C4') || getCellValue(worksheet, 'B4'),
    version: getCellValue(worksheet, 'C5') || getCellValue(worksheet, 'B5'),
    denominacionPrograma: getCellValue(worksheet, 'C6') || getCellValue(worksheet, 'B6'),
    estadoFicha: getCellValue(worksheet, 'C7') || getCellValue(worksheet, 'B7'),
    fechaInicio: getCellValue(worksheet, 'C8') || getCellValue(worksheet, 'B8'),
    fechaFin: getCellValue(worksheet, 'C9') || getCellValue(worksheet, 'B9'),
    modalidadFormacion: getCellValue(worksheet, 'C10') || getCellValue(worksheet, 'B10'),
    regional: getCellValue(worksheet, 'C11') || getCellValue(worksheet, 'B11'),
    centroFormacion: getCellValue(worksheet, 'C12') || getCellValue(worksheet, 'B12'),
  };

  // Read full array starting from row 13 (0-indexed row 12) for headers, row 14 data
  const rawRows: (string | number)[][] = XLSX.utils.sheet_to_json(worksheet, {
    header: 1,
    defval: '',
    blankrows: false,
  });

  const records: JuicioEvaluativoRecord[] = [];

  // Find row index containing headers "Tipo de Documento" or start at row index 12 (fila 13)
  let headerRowIndex = 12;
  for (let i = 0; i < Math.min(rawRows.length, 20); i++) {
    const rowStr = rawRows[i]?.join(' ').toLowerCase() || '';
    if (rowStr.includes('documento') && rowStr.includes('competencia')) {
      headerRowIndex = i;
      break;
    }
  }

  // Header mapping from row
  const headers = (rawRows[headerRowIndex] || []).map((h) => String(h).trim().toLowerCase());

  // Precise Header Index Detection with SENA standard fallback order
  const colIndex = {
    tipoDoc: headers.findIndex((h) => h.includes('tipo')),
    numDoc: headers.findIndex(
      (h) =>
        (h.includes('número') || h.includes('numero') || h.includes('num') || h.includes('nro')) &&
        (h.includes('documento') || h.includes('doc') || h.includes('id'))
    ),
    nombre: headers.findIndex((h) => h.includes('nombre') && !h.includes('instructor')),
    apellidos: headers.findIndex((h) => h.includes('apellido') && !h.includes('instructor')),
    estado: headers.findIndex((h) => h.includes('estado') && !h.includes('ficha') && !h.includes('instructor')),
    competencia: headers.findIndex((h) => h.includes('competencia')),
    resultado: headers.findIndex((h) => h.includes('resultado') || h.includes('aprendizaje')),
    juicio: headers.findIndex((h) => h.includes('juicio') || h.includes('evaluacion') || h.includes('evaluación')),
    fechaHora: headers.findIndex((h) => h.includes('fecha') && (h.includes('hora') || h.includes('juicio'))),
    funcionario: headers.findIndex((h) => h.includes('funcionario') || h.includes('registro') || h.includes('registró')),
  };

  // If numDoc accidentally matched same column as tipoDoc or wasn't found, fallback to standard SENA column layout (0: TipoDoc, 1: NumDoc, 2: Nombre, 3: Apellidos...)
  if (colIndex.tipoDoc === -1) colIndex.tipoDoc = 0;
  if (colIndex.numDoc === -1 || colIndex.numDoc === colIndex.tipoDoc) colIndex.numDoc = 1;
  if (colIndex.nombre === -1) colIndex.nombre = 2;
  if (colIndex.apellidos === -1) colIndex.apellidos = 3;
  if (colIndex.estado === -1) colIndex.estado = 4;
  if (colIndex.competencia === -1) colIndex.competencia = 5;
  if (colIndex.resultado === -1) colIndex.resultado = 6;
  if (colIndex.juicio === -1) colIndex.juicio = 7;
  if (colIndex.fechaHora === -1) colIndex.fechaHora = 8;
  if (colIndex.funcionario === -1) colIndex.funcionario = 9;

  // Process data starting from row after header (row 14 / headerRowIndex + 1)
  for (let r = headerRowIndex + 1; r < rawRows.length; r++) {
    const row = rawRows[r];
    if (!row || row.length === 0) continue;

    const numDoc = sanitizeText(row[colIndex.numDoc]);
    const nombre = sanitizeText(row[colIndex.nombre]);
    const competencia = sanitizeText(row[colIndex.competencia]);

    // Skip empty or label rows
    if (!numDoc && !nombre && !competencia) continue;

    const rawJuicio = sanitizeText(row[colIndex.juicio]);
    let juicioNorm = 'PENDIENTE';
    const upperJuicio = rawJuicio.toUpperCase();
    if (upperJuicio.includes('NO APROB') || upperJuicio.includes('DEFIC') || upperJuicio === 'D' || upperJuicio === 'NA') {
      juicioNorm = 'NO APROBADO';
    } else if (upperJuicio.includes('APROB') || upperJuicio === 'A') {
      juicioNorm = 'APROBADO';
    } else if (rawJuicio) {
      juicioNorm = upperJuicio;
    }

    records.push({
      id: `juicio-${r}-${numDoc}`,
      tipoDocumento: sanitizeText(row[colIndex.tipoDoc]),
      numeroDocumento: numDoc,
      nombre: nombre,
      apellidos: sanitizeText(row[colIndex.apellidos]),
      estadoAprendiz: sanitizeText(row[colIndex.estado]),
      competencia: competencia,
      resultadoAprendizaje: sanitizeText(row[colIndex.resultado]),
      juicioEvaluacion: juicioNorm,
      fechaHoraJuicio: sanitizeText(row[colIndex.fechaHora]),
      funcionarioRegistro: sanitizeText(row[colIndex.funcionario]),
    });
  }

  return { metadata, records };
}

/**
 * Parses File 2: "Reporte de instructores por ficha"
 */
export function parseInstructoresExcel(buffer: ArrayBuffer): {
  metadata: FichaMetadataInstructores;
  records: InstructorRecord[];
} {
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: true, cellStyles: true });
  const sheetName = workbook.SheetNames[0]; // First and only sheet
  const worksheet = workbook.Sheets[sheetName];

  if (!worksheet) {
    throw new Error('No se encontró hoja de cálculo en el reporte de instructores.');
  }

  // Extract Metadata from cells B2..B8, D1, F2
  const metadata: FichaMetadataInstructores = {
    codigoFicha: getCellValue(worksheet, 'B2'),
    nombrePrograma: getCellValue(worksheet, 'B3'),
    centroFormacion: getCellValue(worksheet, 'B4'),
    municipio: getCellValue(worksheet, 'B5'),
    totalHorasProgramadas: sanitizeHours(getCellValue(worksheet, 'B6')),
    totalHorasEjecutadas: sanitizeHours(getCellValue(worksheet, 'B7')),
    totalHorasPendientes: sanitizeHours(getCellValue(worksheet, 'B8')),
    fechaInicioFicha: getCellValue(worksheet, 'D1') || getCellValue(worksheet, 'C1'),
    fechaFinFicha: getCellValue(worksheet, 'F2') || getCellValue(worksheet, 'E2'),
  };

  const rawRows: (string | number)[][] = XLSX.utils.sheet_to_json(worksheet, {
    header: 1,
    defval: '',
    blankrows: false,
  });

  // Find row index containing headers (around row 11 / index 10)
  let headerRowIndex = 10;
  for (let i = 0; i < Math.min(rawRows.length, 18); i++) {
    const rowStr = rawRows[i]?.join(' ').toLowerCase() || '';
    if (rowStr.includes('instructor') && rowStr.includes('competencia')) {
      headerRowIndex = i;
      break;
    }
  }

  const headers = (rawRows[headerRowIndex] || []).map((h) => sanitizeText(h).toLowerCase());

  const colIndex = {
    nombreInst: headers.findIndex((h) => h.includes('nombre') && h.includes('instructor')),
    apellidoInst: headers.findIndex((h) => h.includes('apellido') && h.includes('instructor')),
    estadoInst: headers.findIndex((h) => h.includes('estado')),
    competencia: headers.findIndex((h) => h.includes('competencia')),
    fechaInicio: headers.findIndex((h) => h.includes('inicio')),
    fechaFin: headers.findIndex((h) => h.includes('fin')),
    horasProg: headers.findIndex((h) => h.includes('horas') || h.includes('programadas')),
  };

  if (colIndex.nombreInst === -1) colIndex.nombreInst = 0;
  if (colIndex.apellidoInst === -1) colIndex.apellidoInst = 1;
  if (colIndex.estadoInst === -1) colIndex.estadoInst = 2;
  if (colIndex.competencia === -1) colIndex.competencia = 3;
  if (colIndex.fechaInicio === -1) colIndex.fechaInicio = 4;
  if (colIndex.fechaFin === -1) colIndex.fechaFin = 5;
  if (colIndex.horasProg === -1) colIndex.horasProg = 6;

  const records: InstructorRecord[] = [];

  for (let r = headerRowIndex + 1; r < rawRows.length; r++) {
    const row = rawRows[r];
    if (!row || row.length === 0) continue;

    const nombreInst = sanitizeText(row[colIndex.nombreInst]);
    const competencia = sanitizeText(row[colIndex.competencia]);

    if (!nombreInst && !competencia) continue;

    records.push({
      id: `inst-${r}-${nombreInst}`,
      nombreInstructor: nombreInst,
      apellidoInstructor: sanitizeText(row[colIndex.apellidoInst]),
      estadoInstructor: sanitizeText(row[colIndex.estadoInst]),
      competencia: competencia,
      fechaInicioProgramacion: sanitizeText(row[colIndex.fechaInicio]),
      fechaFinProgramacion: sanitizeText(row[colIndex.fechaFin]),
      horasProgramadas: sanitizeHours(row[colIndex.horasProg]),
    });
  }

  return { metadata, records };
}
