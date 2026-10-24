import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeSenaFicha } from './senaAnalyzer.js';
import { FichaMetadataJuicios, JuicioEvaluativoRecord } from '../types/sena.js';

test('analyzeSenaFicha correctly separates multiple unique students with same Document Type', () => {
  const meta: FichaMetadataJuicios = {
    fechaReporte: '2025-02-15',
    fichaCaracterizacion: '2672341',
    codigoPrograma: '228106',
    version: '102',
    denominacionPrograma: 'ADSO',
    estadoFicha: 'EN EJECUCION',
    fechaInicio: '2023-07-17',
    fechaFin: '2025-07-16',
    modalidadFormacion: 'PRESENCIAL',
    regional: 'DISTRITO CAPITAL',
    centroFormacion: 'CTIC',
  };

  const juiciosRecords: JuicioEvaluativoRecord[] = [
    {
      id: '1',
      tipoDocumento: 'CC',
      numeroDocumento: '1018239102',
      nombre: 'Juan',
      apellidos: 'Santos',
      estadoAprendiz: 'EN FORMACION',
      competencia: 'Comp 1',
      resultadoAprendizaje: 'RA 1',
      juicioEvaluacion: 'APROBADO',
      fechaHoraJuicio: '2024-01-01',
      funcionarioRegistro: 'Carlos Ramirez',
    },
    {
      id: '2',
      tipoDocumento: 'CC',
      numeroDocumento: '1020839128',
      nombre: 'Maria',
      apellidos: 'Gomez',
      estadoAprendiz: 'EN FORMACION',
      competencia: 'Comp 1',
      resultadoAprendizaje: 'RA 1',
      juicioEvaluacion: 'APROBADO',
      fechaHoraJuicio: '2024-01-01',
      funcionarioRegistro: 'Carlos Ramirez',
    },
    {
      id: '3',
      tipoDocumento: 'CC',
      numeroDocumento: '1019382103',
      nombre: 'Andres',
      apellidos: 'Rodriguez',
      estadoAprendiz: 'EN FORMACION',
      competencia: 'Comp 1',
      resultadoAprendizaje: 'RA 1',
      juicioEvaluacion: 'APROBADO',
      fechaHoraJuicio: '2024-01-01',
      funcionarioRegistro: 'Carlos Ramirez',
    },
  ];

  const result = analyzeSenaFicha(meta, juiciosRecords);

  // Must have 3 distinct students, NOT 1 merged student!
  assert.equal(result.studentSummaries.length, 3);
  assert.equal(result.studentSummaries[0].nombreCompleto, 'Juan Santos');
  assert.equal(result.studentSummaries[1].nombreCompleto, 'Maria Gomez');
  assert.equal(result.studentSummaries[2].nombreCompleto, 'Andres Rodriguez');
});
