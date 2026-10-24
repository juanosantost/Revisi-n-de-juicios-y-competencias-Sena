/**
 * Utility functions for SENA date calculations and formatting
 */

/**
 * Calculates the start date of the Practical Stage ("Fecha Inicio Etapa Práctica")
 * by subtracting 6 months from the "Fecha Fin" of the Ficha.
 * 
 * Handles YYYY-MM-DD, DD/MM/YYYY, or Excel date strings.
 */
export function calculateEtapaPracticaDate(fechaFinStr: string): string {
  if (!fechaFinStr || fechaFinStr.trim() === '') return 'N/A';

  try {
    const date = parseSenaDate(fechaFinStr);
    if (!date || isNaN(date.getTime())) return 'Fecha inválida';

    // Subtract 6 months
    const practicaDate = new Date(date);
    practicaDate.setMonth(practicaDate.getMonth() - 6);

    return formatDateYYYYMMDD(practicaDate);
  } catch {
    return 'Error al calcular';
  }
}

/**
 * Parses various SENA date formats into a JS Date object
 */
export function parseSenaDate(dateStr: string | number): Date | null {
  if (dateStr === undefined || dateStr === null) return null;

  // Handle Excel serial date numbers (e.g. 45200)
  if (typeof dateStr === 'number') {
    const excelEpoch = new Date(Date.UTC(1899, 11, 30));
    return new Date(excelEpoch.getTime() + dateStr * 86400000);
  }

  const str = String(dateStr).trim();
  if (!str) return null;

  // YYYY-MM-DD or YYYY/MM/DD
  if (/^\d{4}[-/]\d{1,2}[-/]\d{1,2}/.test(str)) {
    const parts = str.split(/[-/]/);
    return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  }

  // DD/MM/YYYY or DD-MM-YYYY
  if (/^\d{1,2}[-/]\d{1,2}[-/]\d{4}/.test(str)) {
    const parts = str.split(/[-/]/);
    return new Date(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10));
  }

  // ISO string fallback
  const fallback = new Date(str);
  return isNaN(fallback.getTime()) ? null : fallback;
}

/**
 * Formats a JS Date as YYYY-MM-DD
 */
export function formatDateYYYYMMDD(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Formats a date string for display (e.g. "15 de Enero, 2025")
 */
export function formatDisplayDate(dateStr: string): string {
  const date = parseSenaDate(dateStr);
  if (!date) return dateStr || 'N/A';

  const months = [
    'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
    'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'
  ];

  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}
