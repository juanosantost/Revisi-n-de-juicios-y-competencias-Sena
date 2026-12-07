import test from 'node:test';
import assert from 'node:assert/strict';
import {
  competenciesMatch,
  normalizeCompetencyText,
  pickCanonicalCompetencyName,
  deduplicateInstructorNames,
} from './competencyMatcher';
import {
  SENA_CATALOG_GESTION_DOCUMENTAL,
  SENA_CATALOG_ADSO,
} from './senaCurriculumCatalog';
import { analyzeSenaFicha } from './senaAnalyzer';
import {
  FichaMetadataJuicios,
  JuicioEvaluativoRecord,
  FichaMetadataInstructores,
  InstructorRecord,
} from '../types/sena';

test('competenciesMatch links Juicios (with code & accents) to Instructores (without code/accents)', () => {
  const fromJuicios =
    '210602033 - ALIMENTAR BASE DE DATOS DE ACUERDO CON PROCEDIMIENTOS TÉCNICOS.';
  const fromInstructores =
    'ALIMENTAR BASE DE DATOS DE ACUERDO CON PROCEDIMIENTOS TECNICOS';

  assert.equal(competenciesMatch(fromJuicios, fromInstructores), true);
  assert.equal(competenciesMatch(fromInstructores, fromJuicios), true);
});

test('competenciesMatch links 5-digit SofiaPlus ID to 9-digit NCL code with same text', () => {
  const withShortCode = '37892 - CONTROLAR LOS DOCUMENTOS DE ARCHIVO DE ACUERDO CON NORMATIVA Y PROCEDIMIENTOS TÉCNICOS';
  const withNclCode = '210602024 - Controlar los documentos de archivo de acuerdo con normativa y procedimientos tecnicos.';

  assert.equal(competenciesMatch(withShortCode, withNclCode), true);
});

test('competenciesMatch links Norma title and Competencia title via SENA catalog', () => {
  const normaFromJuicios = '210602033 - Alimentar base de datos de acuerdo con procedimientos técnicos';
  const tituloFromInstructores = 'ACTUALIZACIÓN DE BASES DE DATOS';

  assert.equal(
    competenciesMatch(normaFromJuicios, tituloFromInstructores, SENA_CATALOG_GESTION_DOCUMENTAL),
    true
  );
});

test('competenciesMatch links prefixed or truncated SENA titles', () => {
  const full =
    '240201526 - Enrique Low Murtra-Interactuar en el contexto productivo y social de acuerdo con principios éticos para la construcción de una cultura de paz.';
  const short =
    'INTERACTUAR EN EL CONTEXTO PRODUCTIVO Y SOCIAL DE ACUERDO CON PRINCIPIOS ETICOS';

  assert.equal(competenciesMatch(full, short), true);
});

test('competenciesMatch does NOT falsely merge any distinct competencies in Gestión Documental catalog', () => {
  for (let i = 0; i < SENA_CATALOG_GESTION_DOCUMENTAL.length; i++) {
    for (let j = i + 1; j < SENA_CATALOG_GESTION_DOCUMENTAL.length; j++) {
      const a = SENA_CATALOG_GESTION_DOCUMENTAL[i];
      const b = SENA_CATALOG_GESTION_DOCUMENTAL[j];

      const nameA = `${a.codigo} - ${a.normaNombre}`;
      const nameB = `${b.codigo} - ${b.normaNombre}`;
      assert.equal(
        competenciesMatch(nameA, nameB, SENA_CATALOG_GESTION_DOCUMENTAL),
        false,
        `Should NOT match distinct competencies: ${nameA} vs ${nameB}`
      );

      // Also verify without code prefixes
      assert.equal(
        competenciesMatch(a.competenciaNombre, b.competenciaNombre, SENA_CATALOG_GESTION_DOCUMENTAL),
        false,
        `Should NOT match distinct titles: ${a.competenciaNombre} vs ${b.competenciaNombre}`
      );
    }
  }
});

test('competenciesMatch does NOT falsely merge any distinct competencies in ADSO catalog', () => {
  for (let i = 0; i < SENA_CATALOG_ADSO.length; i++) {
    for (let j = i + 1; j < SENA_CATALOG_ADSO.length; j++) {
      const a = SENA_CATALOG_ADSO[i];
      const b = SENA_CATALOG_ADSO[j];

      assert.equal(
        competenciesMatch(a.competenciaNombre, b.competenciaNombre, SENA_CATALOG_ADSO),
        false,
        `Should NOT match distinct ADSO competencies: ${a.competenciaNombre} vs ${b.competenciaNombre}`
      );
    }
  }
});

test('pickCanonicalCompetencyName prefers 9-digit code version over uncoded version', () => {
  const uncoded = 'ALIMENTAR BASE DE DATOS DE ACUERDO CON PROCEDIMIENTOS TECNICOS';
  const coded = '210602033 - Alimentar base de datos de acuerdo con procedimientos técnicos';
  assert.equal(pickCanonicalCompetencyName(uncoded, coded), coded);
  assert.equal(pickCanonicalCompetencyName(coded, uncoded), coded);
});

test('deduplicateInstructorNames removes duplicate scheduling entries case/accent-insensitively', () => {
  const res = deduplicateInstructorNames([
    'Carlos Ramírez',
    'CARLOS RAMIREZ',
    'Diana Torres',
    'Carlos Ramírez',
  ]);
  assert.deepEqual(res, ['Carlos Ramírez', 'Diana Torres']);
});

test('analyzeSenaFicha deduplicates competencies and matches instructors identically across StudentAnalysis and CompetencyAnalysis', () => {
  const juiciosMeta: FichaMetadataJuicios = {
    fechaReporte: '2026-05-10',
    fichaCaracterizacion: '2999001',
    codigoPrograma: '122901',
    version: '4',
    denominacionPrograma: 'TECNOLOGÍA EN GESTIÓN DOCUMENTAL',
    estadoFicha: 'EN EJECUCIÓN',
    fechaInicio: '2024-07-01',
    fechaFin: '2026-06-30',
    modalidadFormacion: 'PRESENCIAL',
    regional: 'DISTRITO CAPITAL',
    centroFormacion: 'CENTRO DE GESTIÓN ADMINISTRATIVA',
  };

  const instructoresMeta: FichaMetadataInstructores = {
    codigoFicha: '2999001',
    nombrePrograma: 'TECNOLOGÍA EN GESTIÓN DOCUMENTAL',
    centroFormacion: 'CENTRO DE GESTIÓN ADMINISTRATIVA',
    municipio: 'BOGOTÁ D.C.',
    totalHorasProgramadas: 432,
    totalHorasEjecutadas: 240,
    totalHorasPendientes: 192,
    fechaInicioFicha: '2024-07-01',
    fechaFinFicha: '2026-06-30',
  };

  // Juicios records with realistic SofiaPlus variations (codes, accents, trailing periods, inconsistent casing)
  const juiciosRecords: JuicioEvaluativoRecord[] = [
    {
      id: 'j1',
      tipoDocumento: 'CC',
      numeroDocumento: '1001234567',
      nombre: 'LAURA',
      apellidos: 'GÓMEZ PÉREZ',
      estadoAprendiz: 'EN FORMACIÓN',
      competencia: '210602033 - ALIMENTAR BASE DE DATOS DE ACUERDO CON PROCEDIMIENTOS TÉCNICOS',
      resultadoAprendizaje: 'RA1 - Registrar información en bases de datos',
      juicioEvaluacion: 'APROBADO',
      fechaHoraJuicio: '2025-03-10',
      funcionarioRegistro: 'Carlos Ramírez',
    },
    {
      id: 'j2',
      tipoDocumento: 'CC',
      numeroDocumento: '1001234567',
      nombre: 'LAURA',
      apellidos: 'GÓMEZ PÉREZ',
      estadoAprendiz: 'EN FORMACIÓN',
      // Slight variant of SAME competency (lowercase + trailing dot)
      competencia: '210602033 - Alimentar base de datos de acuerdo con procedimientos tecnicos.',
      resultadoAprendizaje: 'RA2 - Consultar reportes de base de datos',
      juicioEvaluacion: 'POR EVALUAR',
      fechaHoraJuicio: '',
      funcionarioRegistro: '',
    },
    {
      id: 'j3',
      tipoDocumento: 'CC',
      numeroDocumento: '1001234567',
      nombre: 'LAURA',
      apellidos: 'GÓMEZ PÉREZ',
      estadoAprendiz: 'EN FORMACIÓN',
      competencia: '210602034 - DIGITALIZAR DOCUMENTOS DE ARCHIVO DE ACUERDO CON PROCEDIMIENTOS TÉCNICOS Y DISPOSITIVOS TECNOLÓGICOS.',
      resultadoAprendizaje: 'RA1 - Preparar documentos para digitalización',
      juicioEvaluacion: 'APROBADO',
      fechaHoraJuicio: '2025-04-12',
      funcionarioRegistro: 'Diana Torres',
    },
  ];

  // Instructor records WITHOUT code prefixes / accents, and with 2 scheduling blocks for same instructor
  const instructorRecords: InstructorRecord[] = [
    {
      id: 'i1',
      nombreInstructor: 'Carlos',
      apellidoInstructor: 'Ramírez',
      estadoInstructor: 'ACTIVO',
      competencia: 'ALIMENTAR BASE DE DATOS DE ACUERDO CON PROCEDIMIENTOS TECNICOS',
      fechaInicioProgramacion: '2025-01-15',
      fechaFinProgramacion: '2025-03-30',
      horasProgramadas: 120,
    },
    {
      id: 'i2',
      nombreInstructor: 'Carlos',
      apellidoInstructor: 'Ramírez',
      estadoInstructor: 'ACTIVO',
      competencia: 'ACTUALIZACIÓN DE BASES DE DATOS', // Official competency title (same 210602033)
      fechaInicioProgramacion: '2025-04-01',
      fechaFinProgramacion: '2025-06-30',
      horasProgramadas: 120,
    },
    {
      id: 'i3',
      nombreInstructor: 'Diana',
      apellidoInstructor: 'Torres',
      estadoInstructor: 'ACTIVO',
      competencia: 'Digitalizar documentos de archivo de acuerdo con procedimientos tecnicos y dispositivos tecnologicos',
      fechaInicioProgramacion: '2025-02-01',
      fechaFinProgramacion: '2025-05-30',
      horasProgramadas: 192,
    },
  ];

  const analyzed = analyzeSenaFicha(
    juiciosMeta,
    juiciosRecords,
    instructoresMeta,
    instructorRecords,
    SENA_CATALOG_GESTION_DOCUMENTAL
  );

  // Must produce EXACTLY 2 unique competencies (NO duplicates!)
  assert.equal(analyzed.competencySummaries.length, 2);
  assert.equal(analyzed.totalCompetencias, 2);

  // First competency (210602033) must have Carlos Ramírez and 240h (120 + 120) and 2 unique RAs
  const comp1 = analyzed.competencySummaries.find((c) => c.nombreCompetencia.includes('210602033'));
  assert.ok(comp1, 'Competency 210602033 should exist');
  assert.equal(comp1.totalHorasProgramadasInstructores, 240);
  assert.equal(comp1.resultadosAprendizajeCount, 2);
  assert.ok(comp1.instructoresAsignados.length === 2);
  assert.deepEqual(
    deduplicateInstructorNames(comp1.instructoresAsignados.map((i) => i.nombreInstructor)),
    ['Carlos Ramírez']
  );

  // Second competency (210602034) must have Diana Torres and 192h
  const comp2 = analyzed.competencySummaries.find((c) => c.nombreCompetencia.includes('210602034'));
  assert.ok(comp2, 'Competency 210602034 should exist');
  assert.equal(comp2.totalHorasProgramadasInstructores, 192);
  assert.deepEqual(
    deduplicateInstructorNames(comp2.instructoresAsignados.map((i) => i.nombreInstructor)),
    ['Diana Torres']
  );

  // Every outcome in studentSummaries must ALSO have the exact same matched instructor
  const student = analyzed.studentSummaries[0];
  assert.equal(student.outcomes.length, 3);
  assert.equal(student.outcomes[0].instructorProgramado, 'Carlos Ramírez');
  assert.equal(student.outcomes[1].instructorProgramado, 'Carlos Ramírez');
  assert.equal(student.outcomes[2].instructorProgramado, 'Diana Torres');

  // Verify normalizeCompetencyText strips code and accents cleanly
  assert.equal(
    normalizeCompetencyText('210602033 - Alimentar base de datos.'),
    'alimentar base de datos'
  );
});
