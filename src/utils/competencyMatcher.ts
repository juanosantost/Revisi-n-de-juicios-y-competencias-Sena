import { CompetenciaDuracionPDF } from '../types/sena';
import { sanitizeText } from './textUtils';

const SPANISH_STOPWORDS = new Set([
  'para',
  'como',
  'acuerdo',
  'segun',
  'sobre',
  'entre',
  'mediante',
  'traves',
  'dentro',
  'hacia',
  'desde',
  'hasta',
  'esta',
  'este',
  'estos',
  'estas',
  'cual',
  'cuales',
  'donde',
  'cuando',
  'todos',
  'todas',
  'propios',
  'propias',
  'teniendo',
  'cuenta',
]);

/**
 * Strips diacritics/accents and converts to lowercase ASCII-friendly text.
 */
export function stripAccents(str: string): string {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/**
 * Extracts a 9-digit SENA NCL competency code (e.g., 210602033, 220501092, 999999999) if present.
 */
export function extractNclCode(compName: string): string {
  const clean = sanitizeText(compName);
  const match = clean.match(/\b(\d{9})\b/);
  return match ? match[1] : '';
}

/**
 * Extracts any leading numeric identifier (4-10 digits) from a SofiaPlus competency string,
 * e.g., "210602033 - ..." or "37892 - ...".
 */
export function extractLeadingCode(compName: string): string {
  const clean = sanitizeText(compName);
  const match = clean.match(/^(\d{4,10})\s*[-:–—.]?\s*/);
  return match ? match[1] : '';
}

/**
 * Normalizes a competency string for robust cross-report comparison:
 * - removes leading numeric codes (e.g., "210602033 - ", "37892 - ")
 * - removes accents/diacritics
 * - lowercases and removes punctuation/hyphens/periods
 * - collapses multiple spaces
 */
export function normalizeCompetencyText(compName: string): string {
  const clean = sanitizeText(compName);
  if (!clean) return '';

  // Remove leading numeric code prefix (e.g., "210602033 - ", "36350:")
  const withoutCode = clean.replace(/^\d{4,10}\s*[-:–—.]+\s*/, '').replace(/^\d{4,10}\s+/, '');

  return stripAccents(withoutCode)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extracts significant words (>= 4 chars, excluding generic Spanish stopwords).
 */
function extractSignificantWords(normalizedText: string): string[] {
  return normalizedText
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !SPANISH_STOPWORDS.has(w));
}

/**
 * Resolves a competency string to a canonical 9-digit SENA code if it matches
 * an entry in the provided PDF durations / curriculum catalog (by code, competenciaNombre, or normaNombre).
 */
export function resolveCatalogCode(
  compName: string,
  catalogEntries: CompetenciaDuracionPDF[] = []
): string {
  const directCode = extractNclCode(compName);
  if (directCode) return directCode;

  if (!catalogEntries.length) return '';

  const norm = normalizeCompetencyText(compName);
  if (!norm) return '';

  for (const entry of catalogEntries) {
    if (!entry.codigo) continue;
    const entryCompNorm = normalizeCompetencyText(entry.competenciaNombre || '');
    const entryNormaNorm = normalizeCompetencyText(entry.normaNombre || '');

    if (
      (entryCompNorm && (norm === entryCompNorm || (norm.length >= 12 && entryCompNorm.includes(norm)) || (entryCompNorm.length >= 12 && norm.includes(entryCompNorm)))) ||
      (entryNormaNorm && (norm === entryNormaNorm || (norm.length >= 12 && entryNormaNorm.includes(norm)) || (entryNormaNorm.length >= 12 && norm.includes(entryNormaNorm))))
    ) {
      return entry.codigo;
    }
  }

  return '';
}

/**
 * Determines whether two competency strings from SofiaPlus reports
 * (Juicios Evaluativos, Instructores Ficha, or Curriculum PDF) refer to the SAME competency.
 */
export function competenciesMatch(
  a: string,
  b: string,
  catalogEntries: CompetenciaDuracionPDF[] = []
): boolean {
  const cleanA = sanitizeText(a);
  const cleanB = sanitizeText(b);
  if (!cleanA || !cleanB) return false;

  // 0. Exact case-insensitive sanitized match
  if (cleanA.toLowerCase() === cleanB.toLowerCase()) return true;

  // 1. Compare 9-digit NCL codes directly (or resolved via catalog)
  const nclA = extractNclCode(cleanA);
  const nclB = extractNclCode(cleanB);

  if (nclA && nclB) {
    // Both have explicit 9-digit SENA NCL codes: authoritative match/non-match
    if (nclA === nclB) return true;
    // Different 9-digit NCL codes only match if their normalized descriptive text is literally identical
    const normA = normalizeCompetencyText(cleanA);
    const normB = normalizeCompetencyText(cleanB);
    return Boolean(normA && normA === normB);
  }

  const normA = normalizeCompetencyText(cleanA);
  const normB = normalizeCompetencyText(cleanB);

  // 2. Exact normalized text match (ignores leading code, accents, case, punctuation, whitespace)
  if (normA && normB && normA === normB) return true;

  // 3. Same leading code (e.g., 5-digit SofiaPlus code) when text is compatible
  const leadA = extractLeadingCode(cleanA);
  const leadB = extractLeadingCode(cleanB);
  if (leadA && leadB && leadA === leadB) {
    if (!normA || !normB || normA.includes(normB) || normB.includes(normA)) {
      return true;
    }
  }

  // 4. Catalog-assisted 9-digit code resolution (handles Competencia title vs Norma title in SENA)
  if (catalogEntries.length > 0) {
    const resolvedA = nclA || resolveCatalogCode(cleanA, catalogEntries);
    const resolvedB = nclB || resolveCatalogCode(cleanB, catalogEntries);
    if (resolvedA && resolvedB) {
      if (resolvedA === resolvedB) return true;
      // Distinct known catalog competencies should not fuzzy-merge
      return false;
    }
  }

  // 5. Normalized substring containment for truncated titles or author/norma prefixes
  // (e.g., "Enrique Low Murtra - Interactuar..." vs "Interactuar...")
  if (normA && normB) {
    const minLen = Math.min(normA.length, normB.length);
    if (minLen >= 12 && (normA.includes(normB) || normB.includes(normA))) {
      return true;
    }
  }

  // 6. High significant-word overlap (handles minor singular/plural or preposition variations)
  if (normA && normB) {
    const wordsA = extractSignificantWords(normA);
    const wordsB = extractSignificantWords(normB);

    if (wordsA.length >= 3 && wordsB.length >= 3) {
      const setB = new Set(wordsB);
      let matchedCount = 0;

      for (const wA of wordsA) {
        if (setB.has(wA)) {
          matchedCount++;
        } else if (
          wA.length >= 6 &&
          wordsB.some((wB) => wB.length >= 6 && (wB.startsWith(wA.slice(0, -1)) || wA.startsWith(wB.slice(0, -1))))
        ) {
          matchedCount++;
        }
      }

      const smallerSize = Math.min(wordsA.length, wordsB.length);
      const largerSize = Math.max(wordsA.length, wordsB.length);
      const containmentRatio = matchedCount / smallerSize;
      const jaccardLike = matchedCount / largerSize;

      // Require very high overlap (>= 85% of shorter AND >= 65% of longer) to prevent false merges
      if (containmentRatio >= 0.85 && jaccardLike >= 0.65) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Finds the first existing competency key in a list/iterable that matches `targetName`.
 */
export function findMatchingCompetencyKey(
  existingKeys: Iterable<string>,
  targetName: string,
  catalogEntries: CompetenciaDuracionPDF[] = []
): string | undefined {
  for (const key of existingKeys) {
    if (competenciesMatch(key, targetName, catalogEntries)) {
      return key;
    }
  }
  return undefined;
}

/**
 * Picks the cleaner / more informative canonical display name between two matching competency strings.
 * Prefers the one containing a 9-digit SENA code, then any leading code, then the longer descriptive title.
 */
export function pickCanonicalCompetencyName(current: string, candidate: string): string {
  const curClean = sanitizeText(current);
  const candClean = sanitizeText(candidate);
  if (!curClean) return candClean;
  if (!candClean) return curClean;

  const curNcl = extractNclCode(curClean);
  const candNcl = extractNclCode(candClean);
  if (!curNcl && candNcl) return candClean;
  if (curNcl && !candNcl) return curClean;

  const curLead = extractLeadingCode(curClean);
  const candLead = extractLeadingCode(candClean);
  if (!curLead && candLead) return candClean;
  if (curLead && !candLead) return curClean;

  // Prefer the longer / non-truncated descriptive name
  return candClean.length > curClean.length ? candClean : curClean;
}

/**
 * Deduplicates an array of instructor names (case- and accent-insensitively)
 * while preserving the cleanest display casing.
 */
export function deduplicateInstructorNames(names: string[]): string[] {
  const map = new Map<string, string>();
  for (const raw of names) {
    const clean = sanitizeText(raw);
    if (!clean) continue;
    const key = stripAccents(clean).toLowerCase();
    if (!map.has(key)) {
      map.set(key, clean);
    }
  }
  return Array.from(map.values());
}
