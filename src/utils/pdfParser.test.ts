import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import { findCompetencyDuration, getCatalogForProgram } from './senaCurriculumCatalog';
import { parseCurriculumPdfDetailed } from './pdfParser';

test('senaCurriculumCatalog contains 22 competencies and 3984 total hours for Gestión Documental', () => {
  const catalog = getCatalogForProgram('122901');
  assert.equal(catalog.length, 22);

  const totalHoras = catalog.reduce((acc, c) => acc + c.duracionHoras, 0);
  assert.equal(totalHoras, 3984);

  // Check specific competencies
  const bdComp = catalog.find((c) => c.codigo === '210602033');
  assert.ok(bdComp, 'Bases de datos exists');
  assert.equal(bdComp?.duracionHoras, 240);

  const gestionComp = catalog.find((c) => c.codigo === '210602021');
  assert.ok(gestionComp, 'Archivos de gestión exists');
  assert.equal(gestionComp?.duracionHoras, 384);

  const inglesComp = catalog.find((c) => c.codigo === '240202501');
  assert.ok(inglesComp, 'Inglés exists');
  assert.equal(inglesComp?.duracionHoras, 384);

  const practicaComp = catalog.find((c) => c.codigo === '999999999');
  assert.ok(practicaComp, 'Etapa práctica exists');
  assert.equal(practicaComp?.duracionHoras, 864);
});

test('findCompetencyDuration matches by 9-digit code in raw competency strings', () => {
  const hours1 = findCompetencyDuration(
    '210602033 - ALIMENTAR BASE DE DATOS DE ACUERDO CON PROCEDIMIENTOS TÉCNICOS'
  );
  assert.equal(hours1, 240);

  const hours2 = findCompetencyDuration(
    '210602021 - ORGANIZAR ARCHIVOS DE GESTIÓN SEGÚN NORMATIVIDAD'
  );
  assert.equal(hours2, 384);

  const hours3 = findCompetencyDuration(
    '220601501 - APLICAR PRÁCTICAS DE PROTECCIÓN AMBIENTAL Y SST'
  );
  assert.equal(hours3, 48);

  const hours4 = findCompetencyDuration('ETAPA PRÁCTICA');
  assert.equal(hours4, 864);
});

test('findCompetencyDuration matches by normalized text or norma', () => {
  const hoursNorma = findCompetencyDuration('Organizar fondos documentales acumulados');
  assert.equal(hoursNorma, 288);

  const hoursInteraccion = findCompetencyDuration('INTERACCIÓN EN LENGUA INGLESA');
  assert.equal(hoursInteraccion, 384);

  const hoursTalento = findCompetencyDuration('Dirigir el talento humano de acuerdo con normativa');
  assert.equal(hoursTalento, 144);
});

test('parseCurriculumPdfDetailed extracts competencies from real SENA PDF if file exists', async () => {
  const pdfPath = path.resolve('public/assets/aistudio/Infome_Programa_de_Formaci_n_Titulada_a003c9cf.pdf');
  if (fs.existsSync(pdfPath)) {
    const buf = fs.readFileSync(pdfPath);
    const result = await parseCurriculumPdfDetailed(buf.buffer);
    assert.ok(result.competencias.length >= 20, 'At least 20 competencies detected');
    assert.ok(result.totalHoras && result.totalHoras >= 3000, 'Total hours >= 3000');
  }
});
