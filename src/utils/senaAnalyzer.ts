import {
  FichaMetadataJuicios,
  JuicioEvaluativoRecord,
  FichaMetadataInstructores,
  InstructorRecord,
  CompetenciaDuracionPDF,
  AnalyzedFicha,
  StudentSummary,
  StudentOutcomeMatch,
  CompetencySummary,
  InstructorSummary,
} from '../types/sena';
import { calculateEtapaPracticaDate } from './dateUtils';
import { sanitizeText } from './textUtils';
import { findCompetencyDuration, getCatalogForProgram } from './senaCurriculumCatalog';
import {
  competenciesMatch,
  findMatchingCompetencyKey,
  pickCanonicalCompetencyName,
  deduplicateInstructorNames,
} from './competencyMatcher';

/**
 * Main cross-analyzer function for JE Análisis Sena
 */
export function analyzeSenaFicha(
  juiciosMeta: FichaMetadataJuicios,
  juiciosRecords: JuicioEvaluativoRecord[],
  instructoresMeta?: FichaMetadataInstructores,
  instructorRecords: InstructorRecord[] = [],
  pdfDurations: CompetenciaDuracionPDF[] = []
): AnalyzedFicha {
  const numeroFicha =
    juiciosMeta.fichaCaracterizacion ||
    instructoresMeta?.codigoFicha ||
    'SENA-DESC';

  const estadoFicha = juiciosMeta.estadoFicha || 'EN EJECUCIÓN';
  const centroFormacion =
    juiciosMeta.centroFormacion || instructoresMeta?.centroFormacion || 'CENTRO SENA';
  const regional = juiciosMeta.regional || 'SENA REGIONAL';
  const fechaInicio = juiciosMeta.fechaInicio || instructoresMeta?.fechaInicioFicha || '';
  const fechaFin = juiciosMeta.fechaFin || instructoresMeta?.fechaFinFicha || '';
  const fechaInicioEtapaPractica = calculateEtapaPracticaDate(fechaFin);

  // Build combined curriculum catalog entries for catalog-assisted competency code resolution
  const programIdentifier =
    juiciosMeta.codigoPrograma ||
    juiciosMeta.denominacionPrograma ||
    instructoresMeta?.codigoFicha ||
    instructoresMeta?.nombrePrograma ||
    '';
  const matchingCatalog: CompetenciaDuracionPDF[] = [...pdfDurations];
  const fallbackCatalog = getCatalogForProgram(programIdentifier);
  for (const item of fallbackCatalog) {
    if (!matchingCatalog.some((c) => c.codigo && c.codigo === item.codigo)) {
      matchingCatalog.push(item);
    }
  }

  // 1. Group records by UNIQUE Student (Document Number or Full Name)
  const getStudentKey = (rec: JuicioEvaluativoRecord): string => {
    const docClean = (rec.numeroDocumento || '').trim();
    const docUpper = docClean.toUpperCase();

    // If docClean contains digits and isn't a document type label ("CC", "TI", "CE")
    if (docClean && /\d/.test(docClean) && !['CC', 'TI', 'CE', 'PEP', 'PASAPORTE'].includes(docUpper)) {
      return docClean;
    }

    // Fallback to normalized full name
    const nameClean = `${rec.nombre} ${rec.apellidos}`.trim().toLowerCase();
    if (nameClean && nameClean !== ' ') {
      return `name_${nameClean}`;
    }

    return docClean || 'aprendiz_desconocido';
  };

  const studentMap = new Map<string, JuicioEvaluativoRecord[]>();
  juiciosRecords.forEach((rec) => {
    const key = getStudentKey(rec);
    if (!studentMap.has(key)) {
      studentMap.set(key, []);
    }
    studentMap.get(key)!.push(rec);
  });

  const studentSummaries: StudentSummary[] = [];
  let totalApprovedAll = 0;
  let totalEvaluationsAll = 0;

  studentMap.forEach((records, key) => {
    // Extract best profile details across all records for this student
    const recWithNumDoc = records.find((r) => r.numeroDocumento && /\d/.test(r.numeroDocumento));
    const recWithName = records.find((r) => r.nombre || r.apellidos);
    const recWithTipoDoc = records.find((r) => r.tipoDocumento && r.tipoDocumento !== r.numeroDocumento);
    const recWithEstado = records.find((r) => r.estadoAprendiz);

    const tipoDocumento = recWithTipoDoc?.tipoDocumento || records[0]?.tipoDocumento || 'CC';
    const numeroDocumento = recWithNumDoc?.numeroDocumento || records[0]?.numeroDocumento || key.replace(/^name_/, '');
    const nombreCompleto = recWithName
      ? `${recWithName.nombre} ${recWithName.apellidos}`.trim()
      : 'Aprendiz SENA';
    const estadoAprendiz = recWithEstado?.estadoAprendiz || records[0]?.estadoAprendiz || 'EN FORMACIÓN';

    let aprobados = 0;
    let deficientes = 0;
    let pendientes = 0;

    const outcomes: StudentOutcomeMatch[] = records.map((rec) => {
      totalEvaluationsAll++;
      const v = (rec.juicioEvaluacion || 'PENDIENTE').toUpperCase();
      let normJuicio = 'PENDIENTE';

      if (v.includes('NO APROB') || v.includes('DEFIC') || v === 'D' || v === 'NA') {
        normJuicio = 'NO APROBADO';
        deficientes++;
      } else if (v.includes('APROB') || v === 'A') {
        normJuicio = 'APROBADO';
        aprobados++;
        totalApprovedAll++;
      } else {
        pendientes++;
      }

      // Match with all instructor rows programmed for this competency (same matcher used in matrix)
      const matchedInsts = instructorRecords.filter((inst) =>
        competenciesMatch(rec.competencia, inst.competencia, matchingCatalog)
      );
      const uniqueInstNames = deduplicateInstructorNames(
        matchedInsts.map((inst) => `${inst.nombreInstructor} ${inst.apellidoInstructor}`.trim())
      );
      const matchedInst = matchedInsts[0];

      let alerta: string | undefined = undefined;
      if (matchedInsts.length > 0) {
        const funcName = (rec.funcionarioRegistro || '').toLowerCase();
        const matchesAnyProgrammed = matchedInsts.some((inst) =>
          funcName.includes(inst.nombreInstructor.toLowerCase())
        );

        if (funcName && !matchesAnyProgrammed) {
          alerta = `Juicio registrado por ${rec.funcionarioRegistro} (Instructor programado: ${uniqueInstNames.join(', ')})`;
        }
      } else if (instructorRecords.length > 0) {
        alerta = 'No se encontró instructor programado en el reporte de instructores para esta competencia.';
      }

      if (normJuicio === 'PENDIENTE' && rec.fechaHoraJuicio) {
        alerta = (alerta ? alerta + ' | ' : '') + 'Resultado pendiente con fecha asignada';
      }

      const startDates = matchedInsts.map((i) => i.fechaInicioProgramacion).filter(Boolean).sort();
      const endDates = matchedInsts.map((i) => i.fechaFinProgramacion).filter(Boolean).sort();

      return {
        competencia: rec.competencia,
        resultadoAprendizaje: rec.resultadoAprendizaje,
        juicioEvaluacion: normJuicio,
        fechaHoraJuicio: rec.fechaHoraJuicio,
        funcionarioRegistro: rec.funcionarioRegistro,
        instructorProgramado: uniqueInstNames.length > 0 ? uniqueInstNames.join(', ') : undefined,
        fechaInicioProgramacion: startDates[0] || matchedInst?.fechaInicioProgramacion,
        fechaFinProgramacion: endDates[endDates.length - 1] || matchedInst?.fechaFinProgramacion,
        alerta,
      };
    });

    const totalResultados = records.length;
    const porcentajeAvance = Math.round((aprobados / (totalResultados || 1)) * 100);

    studentSummaries.push({
      tipoDocumento,
      numeroDocumento,
      nombreCompleto,
      estadoAprendiz,
      totalResultados,
      aprobados,
      deficientes,
      pendientes,
      porcentajeAvance,
      outcomes,
    });
  });

  // 2. Group records by Competency using unified semantic/code matching (prevents duplicates & unlinked instructors)
  const compGroups: Array<{
    canonicalName: string;
    juicios: JuicioEvaluativoRecord[];
    insts: InstructorRecord[];
  }> = [];

  const findOrCreateGroup = (rawCompName: string) => {
    const cleanName = sanitizeText(rawCompName);
    const existing = compGroups.find((g) =>
      competenciesMatch(g.canonicalName, cleanName, matchingCatalog)
    );
    if (existing) {
      existing.canonicalName = pickCanonicalCompetencyName(existing.canonicalName, cleanName);
      return existing;
    }
    const created = { canonicalName: cleanName, juicios: [], insts: [] };
    compGroups.push(created);
    return created;
  };

  // Add competencies from juicios
  juiciosRecords.forEach((j) => {
    const compName = sanitizeText(j.competencia) || 'Competencia General';
    const group = findOrCreateGroup(compName);
    group.juicios.push(j);
  });

  // Add competencies from instructors (merged into matching juicios group whenever possible)
  instructorRecords.forEach((inst) => {
    const compName = sanitizeText(inst.competencia);
    if (!compName) return;
    const group = findOrCreateGroup(compName);
    group.insts.push(inst);
  });

  const competencySummaries: CompetencySummary[] = [];

  compGroups.forEach((data) => {
    const compName = data.canonicalName;
    // Find PDF duration match by code, containment, or catalog fallback
    const duracionPdf = findCompetencyDuration(
      compName,
      pdfDurations,
      programIdentifier || '122901'
    );

    const totalHorasProgramadas = data.insts.reduce((acc, i) => acc + (i.horasProgramadas || 0), 0);
    const uniqueRAs = new Set(
      data.juicios.map((j) => sanitizeText(j.resultadoAprendizaje).toLowerCase()).filter(Boolean)
    ).size;

    let aprobadosCount = 0;
    let deficientesCount = 0;
    let pendientesCount = 0;

    data.juicios.forEach((j) => {
      const v = j.juicioEvaluacion.toUpperCase();
      if (v.includes('NO APROB') || v.includes('DEFIC') || v === 'D' || v === 'NA') {
        deficientesCount++;
      } else if (v.includes('APROB') || v === 'A') {
        aprobadosCount++;
      } else {
        pendientesCount++;
      }
    });

    const totalEvals = data.juicios.length;
    const porcentajeCumplimiento = Math.round((aprobadosCount / (totalEvals || 1)) * 100);

    const instructoresAsignados = data.insts.map((i) => ({
      nombreInstructor: `${i.nombreInstructor} ${i.apellidoInstructor}`.trim(),
      fechaInicio: i.fechaInicioProgramacion,
      fechaFin: i.fechaFinProgramacion,
      horas: i.horasProgramadas,
    }));

    const alertas: string[] = [];
    if (data.insts.length === 0 && instructorRecords.length > 0) {
      alertas.push('Sin instructor programado en reporte de instructores');
    }
    if (pendientesCount > 0 && data.juicios.length > 0) {
      alertas.push(`${pendientesCount} juicio(s) pendiente(s) por evaluar`);
    }

    competencySummaries.push({
      nombreCompetencia: compName,
      duracionHorasEstimadaPDF: duracionPdf,
      totalHorasProgramadasInstructores: totalHorasProgramadas,
      instructoresAsignados,
      resultadosAprendizajeCount: uniqueRAs,
      totalEvaluaciones: totalEvals,
      aprobadosCount,
      deficientesCount,
      pendientesCount,
      porcentajeCumplimiento,
      alertas,
    });
  });

  // 3. Group records by Instructor
  const instMap = new Map<string, { info?: InstructorRecord; juicios: JuicioEvaluativoRecord[] }>();

  instructorRecords.forEach((inst) => {
    const key = `${inst.nombreInstructor} ${inst.apellidoInstructor}`.trim();
    if (!instMap.has(key)) {
      instMap.set(key, { info: inst, juicios: [] });
    }
  });

  // Match registered funcionarios to instructors
  juiciosRecords.forEach((j) => {
    const funcName = j.funcionarioRegistro.trim();
    if (!funcName) return;

    let matchedKey = Array.from(instMap.keys()).find((k) =>
      k.toLowerCase().includes(funcName.toLowerCase()) || funcName.toLowerCase().includes(k.toLowerCase())
    );

    if (!matchedKey) {
      matchedKey = funcName;
      instMap.set(matchedKey, { juicios: [] });
    }

    instMap.get(matchedKey)!.juicios.push(j);
  });

  const instructorSummaries: InstructorSummary[] = [];

  instMap.forEach((data, nameKey) => {
    const instRecordsForName = instructorRecords.filter(
      (i) => `${i.nombreInstructor} ${i.apellidoInstructor}`.trim().toLowerCase() === nameKey.toLowerCase()
    );

    const competenciasProgramadas: string[] = [];
    for (const rec of instRecordsForName) {
      if (!rec.competencia) continue;
      const existing = findMatchingCompetencyKey(
        competenciasProgramadas,
        rec.competencia,
        matchingCatalog
      );
      if (!existing) {
        competenciasProgramadas.push(sanitizeText(rec.competencia));
      }
    }

    const totalHorasProgramadas = instRecordsForName.reduce(
      (acc, i) => acc + (i.horasProgramadas || 0),
      0
    );

    const dates = instRecordsForName
      .map((i) => i.fechaInicioProgramacion)
      .filter(Boolean)
      .sort();

    const endDates = instRecordsForName
      .map((i) => i.fechaFinProgramacion)
      .filter(Boolean)
      .sort();

    const uniqueStudents = new Set(data.juicios.map((j) => j.numeroDocumento)).size;

    instructorSummaries.push({
      nombreInstructorCompleto: nameKey,
      estadoInstructor: data.info?.estadoInstructor || 'ACTIVO',
      competenciasProgramadas,
      totalHorasProgramadas,
      fechaInicioMasTemprana: dates[0] || 'N/A',
      fechaFinMasTardia: endDates[endDates.length - 1] || 'N/A',
      juiciosRegistradosCount: data.juicios.length,
      aprendicesEvaluadosCount: uniqueStudents,
    });
  });

  const porcentajeGeneralAprobacion = Math.round(
    (totalApprovedAll / (totalEvaluationsAll || 1)) * 100
  );

  // Structured JSON representation payload
  const structuredJson = {
    sistema: 'JE Análisis Sena',
    fechaGeneracion: new Date().toISOString(),
    ficha: {
      numeroFicha,
      codigoPrograma: juiciosMeta.codigoPrograma,
      version: juiciosMeta.version,
      denominacionPrograma: juiciosMeta.denominacionPrograma,
      estadoFicha,
      centroFormacion,
      regional,
      modalidadFormacion: juiciosMeta.modalidadFormacion,
      fechaInicio,
      fechaFin,
      fechaInicioEtapaPractica,
      fechaReporteJuicios: juiciosMeta.fechaReporte,
    },
    resumenIndicadores: {
      totalAprendices: studentSummaries.length,
      totalCompetencias: competencySummaries.length,
      totalEvaluaciones: totalEvaluationsAll,
      totalAprobados: totalApprovedAll,
      porcentajeAprobacion: porcentajeGeneralAprobacion,
    },
    instructoresResumen: instructoresMeta
      ? {
          totalHorasProgramadas: instructoresMeta.totalHorasProgramadas,
          totalHorasEjecutadas: instructoresMeta.totalHorasEjecutadas,
          totalHorasPendientes: instructoresMeta.totalHorasPendientes,
        }
      : null,
    aprendicesEvaluaciones: studentSummaries,
    competenciasDetalle: competencySummaries,
  };

  const id = `ficha-${numeroFicha}-${Date.now()}`;

  return {
    id,
    numeroFicha,
    codigoPrograma: juiciosMeta.codigoPrograma || '228106',
    versionPrograma: juiciosMeta.version || '1',
    denominacionPrograma: juiciosMeta.denominacionPrograma || 'TECNOLOGÍA EN ANÁLISIS Y DESARROLLO DE SOFTWARE',
    estadoFicha,
    centroFormacion,
    regional,
    municipio: instructoresMeta?.municipio,
    modalidadFormacion: juiciosMeta.modalidadFormacion || 'PRESENCIAL',
    fechaInicio,
    fechaFin,
    fechaInicioEtapaPractica,
    fechaReporte: juiciosMeta.fechaReporte || new Date().toISOString().split('T')[0],
    
    totalAprendices: studentSummaries.length,
    totalCompetencias: competencySummaries.length,
    totalResultadosAprendizaje: totalEvaluationsAll,
    porcentajeGeneralAprobacion,

    hasJuiciosFile: true,
    hasInstructoresFile: Boolean(instructoresMeta),
    hasPdfFile: pdfDurations.length > 0,

    metadataJuicios: juiciosMeta,
    metadataInstructores: instructoresMeta,
    pdfDurations,

    juiciosRecords,
    instructorRecords,

    studentSummaries,
    competencySummaries,
    instructorSummaries,

    structuredJson,
    createdAt: new Date().toISOString(),
  };
}
