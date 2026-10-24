/**
 * Utility functions for cleaning and sanitizing SENA text and numeric values
 */

/**
 * Sanitizes any raw string from Excel or PDF, removing line breaks (\n, \r),
 * stray '@' symbols, tabs, and multiple consecutive spaces.
 */
export function sanitizeText(val: unknown): string {
  if (val === null || val === undefined) return '';
  let str = String(val);

  // Replace line breaks, tabs, and carriage returns with a single space
  str = str.replace(/[\r\n\t\f\v]+/g, ' ');

  // Replace stray @ symbols that may appear in formatted Excel cells
  str = str.replace(/@/g, '');

  // Collapse multiple spaces into one
  str = str.replace(/\s+/g, ' ');

  return str.trim();
}

/**
 * Parses and cleans a numeric hours value from Excel or PDF.
 * Removes non-numeric characters except decimal point.
 */
export function sanitizeHours(val: unknown): number {
  if (val === null || val === undefined) return 0;
  if (typeof val === 'number') return isNaN(val) ? 0 : val;

  const str = sanitizeText(val);
  const match = str.match(/\d+(?:\.\d+)?/);
  if (!match) return 0;

  const parsed = parseFloat(match[0]);
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Summarizes a SENA competency name into a clean code and shortened label
 */
export function summarizeCompetencia(compName: string, maxLen = 45): { code: string; shortName: string; fullName: string } {
  const clean = sanitizeText(compName);
  const codeMatch = clean.match(/^(\d{6,10})\s*[-:]?\s*(.*)$/);
  if (codeMatch) {
    const code = codeMatch[1];
    const rest = codeMatch[2].trim() || clean;
    const shortName = rest.length > maxLen ? rest.slice(0, maxLen).trim() + '…' : rest;
    return { code, shortName, fullName: clean };
  }
  const shortName = clean.length > maxLen ? clean.slice(0, maxLen).trim() + '…' : clean;
  return { code: '', shortName, fullName: clean };
}

/**
 * Summarizes a learning outcome (RA) into a clean tag and shortened label
 */
export function summarizeOutcome(outcomeName: string, defaultIdx = 1, maxLen = 55): { code: string; shortName: string; fullName: string } {
  const clean = sanitizeText(outcomeName);
  const raMatch = clean.match(/^(?:RAP|RA|R\.A\.?)?\s*(\d{1,3})\s*[-:–]?\s*(.*)$/i);
  if (raMatch && raMatch[1]) {
    const code = `RA ${raMatch[1]}`;
    const rest = raMatch[2].trim() || clean;
    const shortName = rest.length > maxLen ? rest.slice(0, maxLen).trim() + '…' : rest;
    return { code, shortName, fullName: clean };
  }
  const shortName = clean.length > maxLen ? clean.slice(0, maxLen).trim() + '…' : clean;
  return { code: `RA ${defaultIdx}`, shortName, fullName: clean };
}

