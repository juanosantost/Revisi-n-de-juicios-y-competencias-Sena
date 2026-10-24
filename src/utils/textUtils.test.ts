import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeText, sanitizeHours, summarizeCompetencia, summarizeOutcome } from './textUtils.js';

test('sanitizeText removes line breaks, @ symbols, and tabs', () => {
  assert.equal(sanitizeText('160\n@'), '160');
  assert.equal(sanitizeText('Carlos\r\nRamírez@'), 'Carlos Ramírez');
  assert.equal(sanitizeText('Competencia\thoras  \n  120'), 'Competencia horas 120');
});

test('sanitizeHours extracts clean numeric values', () => {
  assert.equal(sanitizeHours('160\n@'), 160);
  assert.equal(sanitizeHours('480 hrs\n'), 480);
  assert.equal(sanitizeHours(120), 120);
  assert.equal(sanitizeHours(null), 0);
});

test('summarizeCompetencia extracts code and shortens long names', () => {
  const result = summarizeCompetencia('240201500 - PROMOVER LA INTERACCIÓN IDÓNEA CONSIGO MISMO, CON LOS DEMÁS Y CON LA NATURALEZA', 30);
  assert.equal(result.code, '240201500');
  assert.equal(result.shortName, 'PROMOVER LA INTERACCIÓN IDÓNEA…');
});

test('summarizeOutcome extracts RA tag and shortens description', () => {
  const result = summarizeOutcome('RAP 01 - Identificar las necesidades del cliente según especificaciones del proyecto', 1, 30);
  assert.equal(result.code, 'RA 01');
  assert.equal(result.shortName, 'Identificar las necesidades de…');
});

