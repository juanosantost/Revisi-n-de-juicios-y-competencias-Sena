import {
  FichaMetadataJuicios,
  JuicioEvaluativoRecord,
  FichaMetadataInstructores,
  InstructorRecord,
  CompetenciaDuracionPDF,
  AnalyzedFicha,
} from '../types/sena';
import { analyzeSenaFicha } from './senaAnalyzer';

/**
 * Generates sample data for Ficha 2672341 - ADSO
 */
export function generateSampleFichaAdso(): AnalyzedFicha {
  const juiciosMeta: FichaMetadataJuicios = {
    fechaReporte: '2025-02-15',
    fichaCaracterizacion: '2672341',
    codigoPrograma: '228106',
    version: '102',
    denominacionPrograma: 'TECNOLOGÍA EN ANÁLISIS Y DESARROLLO DE SOFTWARE',
    estadoFicha: 'EN EJECUCIÓN',
    fechaInicio: '2023-07-17',
    fechaFin: '2025-07-16',
    modalidadFormacion: 'PRESENCIAL',
    regional: 'REGIONAL DISTRITO CAPITAL',
    centroFormacion: 'CENTRO DE TECNOLOGÍAS DE LA INFORMACIÓN Y LAS COMUNICACIONES - CTIC',
  };

  const instructoresMeta: FichaMetadataInstructores = {
    codigoFicha: '2672341',
    nombrePrograma: 'TECNOLOGÍA EN ANÁLISIS Y DESARROLLO DE SOFTWARE',
    centroFormacion: 'CENTRO DE TECNOLOGÍAS DE LA INFORMACIÓN Y LAS COMUNICACIONES - CTIC',
    municipio: 'BOGOTÁ D.C.',
    totalHorasProgramadas: 2680,
    totalHorasEjecutadas: 1920,
    totalHorasPendientes: 760,
    fechaInicioFicha: '2023-07-17',
    fechaFinFicha: '2025-07-16',
  };

  const pdfDurations: CompetenciaDuracionPDF[] = [
    {
      competenciaNombre: '220501092 - ESPECIFICAR REQUISITOS DEL SOFTWARE SEGÚN LAS NECESIDADES DEL CLIENTE',
      duracionHoras: 160,
    },
    {
      competenciaNombre: '220501093 - EVALUAR REQUISITOS DE LA SOLUCIÓN DE SOFTWARE',
      duracionHoras: 120,
    },
    {
      competenciaNombre: '220501096 - DESARROLLAR LA SOLUCIÓN DE SOFTWARE DE ACUERDO CON EL DISEÑO Y ESTÁNDARES',
      duracionHoras: 480,
    },
    {
      competenciaNombre: '220501097 - IMPLANTAR LA SOLUCIÓN DE SOFTWARE SIGUIENDO BUENAS PRÁCTICAS',
      duracionHoras: 200,
    },
    {
      competenciaNombre: '240201524 - DESARROLLAR PROCESOS DE COMUNICACIÓN EFICACES Y ASERTIVOS',
      duracionHoras: 90,
    },
  ];

  const instructorRecords: InstructorRecord[] = [
    {
      id: 'inst-1',
      nombreInstructor: 'Carlos Alberto',
      apellidoInstructor: 'Ramírez Gómez',
      estadoInstructor: 'ACTIVO',
      competencia: '220501092 - ESPECIFICAR REQUISITOS DEL SOFTWARE SEGÚN LAS NECESIDADES DEL CLIENTE',
      fechaInicioProgramacion: '2023-07-24',
      fechaFinProgramacion: '2023-10-15',
      horasProgramadas: 160,
    },
    {
      id: 'inst-2',
      nombreInstructor: 'Carlos Alberto',
      apellidoInstructor: 'Ramírez Gómez',
      estadoInstructor: 'ACTIVO',
      competencia: '220501093 - EVALUAR REQUISITOS DE LA SOLUCIÓN DE SOFTWARE',
      fechaInicioProgramacion: '2023-10-16',
      fechaFinProgramacion: '2023-12-10',
      horasProgramadas: 120,
    },
    {
      id: 'inst-3',
      nombreInstructor: 'Martha Patricia',
      apellidoInstructor: 'López Hernández',
      estadoInstructor: 'ACTIVO',
      competencia: '220501096 - DESARROLLAR LA SOLUCIÓN DE SOFTWARE DE ACUERDO CON EL DISEÑO Y ESTÁNDARES',
      fechaInicioProgramacion: '2024-02-01',
      fechaFinProgramacion: '2024-09-30',
      horasProgramadas: 480,
    },
    {
      id: 'inst-4',
      nombreInstructor: 'Jorge Enrique',
      apellidoInstructor: 'Sánchez Vargas',
      estadoInstructor: 'ACTIVO',
      competencia: '220501097 - IMPLANTAR LA SOLUCIÓN DE SOFTWARE SIGUIENDO BUENAS PRÁCTICAS',
      fechaInicioProgramacion: '2024-10-01',
      fechaFinProgramacion: '2024-12-15',
      horasProgramadas: 200,
    },
    {
      id: 'inst-5',
      nombreInstructor: 'Diana Carolina',
      apellidoInstructor: 'Martínez Torres',
      estadoInstructor: 'ACTIVO',
      competencia: '240201524 - DESARROLLAR PROCESOS DE COMUNICACIÓN EFICACES Y ASERTIVOS',
      fechaInicioProgramacion: '2023-08-01',
      fechaFinProgramacion: '2023-09-30',
      horasProgramadas: 90,
    },
  ];

  const estudiantes = [
    { numDoc: '1018239102', nombre: 'Juan Esteban', apellidos: 'Santos Morales', estado: 'EN FORMACION' },
    { numDoc: '1020839128', nombre: 'María Fernanda', apellidos: 'Gómez Castaño', estado: 'EN FORMACION' },
    { numDoc: '1019382103', nombre: 'Andrés Felipe', apellidos: 'Rodriguez Ruiz', estado: 'EN FORMACION' },
    { numDoc: '1032819201', nombre: 'Laura Valentina', apellidos: 'Pérez Silva', estado: 'EN FORMACION' },
    { numDoc: '1015293810', nombre: 'Santiago', apellidos: 'Castro Benítez', estado: 'EN FORMACION' },
    { numDoc: '1028391029', nombre: 'Camila Andrea', apellidos: 'Suárez Torres', estado: 'EN FORMACION' },
    { numDoc: '1092831029', nombre: 'Daniel Eduardo', apellidos: 'Moreno Cárdenas', estado: 'RETIRO VOLUNTARIO' },
    { numDoc: '1012938102', nombre: 'Sofia Isabel', apellidos: 'Vargas Mendoza', estado: 'EN FORMACION' },
  ];

  const resultadosCompetencias = [
    {
      comp: '220501092 - ESPECIFICAR REQUISITOS DEL SOFTWARE SEGÚN LAS NECESIDADES DEL CLIENTE',
      ra: 'RA1: Recolectar la información del sistema según técnicas de levantamiento de requisitos',
      func: 'Carlos Alberto Ramírez Gómez',
    },
    {
      comp: '220501092 - ESPECIFICAR REQUISITOS DEL SOFTWARE SEGÚN LAS NECESIDADES DEL CLIENTE',
      ra: 'RA2: Elaborar el mapa de procesos del sistema de información según requerimientos',
      func: 'Carlos Alberto Ramírez Gómez',
    },
    {
      comp: '220501093 - EVALUAR REQUISITOS DE LA SOLUCIÓN DE SOFTWARE',
      ra: 'RA1: Validar los requerimientos del cliente frente al artefacto de software',
      func: 'Carlos Alberto Ramírez Gómez',
    },
    {
      comp: '220501096 - DESARROLLAR LA SOLUCIÓN DE SOFTWARE DE ACUERDO CON EL DISEÑO Y ESTÁNDARES',
      ra: 'RA1: Construir la base de datos relacional conforme a las especificaciones de diseño',
      func: 'Martha Patricia López Hernández',
    },
    {
      comp: '220501096 - DESARROLLAR LA SOLUCIÓN DE SOFTWARE DE ACUERDO CON EL DISEÑO Y ESTÁNDARES',
      ra: 'RA2: Desplegar componentes de backend en API REST según el lenguaje seleccionado',
      func: 'Martha Patricia López Hernández',
    },
    {
      comp: '220501097 - IMPLANTAR LA SOLUCIÓN DE SOFTWARE SIGUIENDO BUENAS PRÁCTICAS',
      ra: 'RA1: Ejecutar pruebas unitarias e integración en el entorno de pruebas',
      func: 'Jorge Enrique Sánchez Vargas',
    },
    {
      comp: '240201524 - DESARROLLAR PROCESOS DE COMUNICACIÓN EFICACES Y ASERTIVOS',
      ra: 'RA1: Argumentar la importancia de la comunicación verbal y no verbal en el trabajo en equipo',
      func: 'Diana Carolina Martínez Torres',
    },
  ];

  const juiciosRecords: JuicioEvaluativoRecord[] = [];

  estudiantes.forEach((est, eIdx) => {
    resultadosCompetencias.forEach((res, rIdx) => {
      let juicio = 'APROBADO';
      let fechaHora = `2024-0${(rIdx % 8) + 1}-15 10:30:00`;

      if (est.estado === 'RETIRO VOLUNTARIO' && rIdx > 2) {
        juicio = 'NO APROBADO';
      } else if (eIdx === 3 && rIdx === 5) {
        juicio = 'PENDIENTE';
        fechaHora = '';
      } else if (eIdx === 5 && rIdx === 4) {
        juicio = 'PENDIENTE';
        fechaHora = '';
      }

      juiciosRecords.push({
        id: `j-adso-${eIdx}-${rIdx}`,
        tipoDocumento: 'CC',
        numeroDocumento: est.numDoc,
        nombre: est.nombre,
        apellidos: est.apellidos,
        estadoAprendiz: est.estado,
        competencia: res.comp,
        resultadoAprendizaje: res.ra,
        juicioEvaluacion: juicio,
        fechaHoraJuicio: fechaHora,
        funcionarioRegistro: res.func,
      });
    });
  });

  return analyzeSenaFicha(
    juiciosMeta,
    juiciosRecords,
    instructoresMeta,
    instructorRecords,
    pdfDurations
  );
}

/**
 * Generates sample data for Ficha 2831204 - Gestión de Redes
 */
export function generateSampleFichaRedes(): AnalyzedFicha {
  const juiciosMeta: FichaMetadataJuicios = {
    fechaReporte: '2025-01-20',
    fichaCaracterizacion: '2831204',
    codigoPrograma: '228120',
    version: '101',
    denominacionPrograma: 'TECNOLOGÍA EN GESTIÓN DE REDES DE DATOS',
    estadoFicha: 'EN EJECUCIÓN',
    fechaInicio: '2024-02-12',
    fechaFin: '2026-02-11',
    modalidadFormacion: 'PRESENCIAL',
    regional: 'REGIONAL ANTIOQUIA',
    centroFormacion: 'CENTRO DE TECNOLOGÍA DE LA MANUFACTURA AVANZADA - CTMA',
  };

  const instructoresMeta: FichaMetadataInstructores = {
    codigoFicha: '2831204',
    nombrePrograma: 'TECNOLOGÍA EN GESTIÓN DE REDES DE DATOS',
    centroFormacion: 'CENTRO DE TECNOLOGÍA DE LA MANUFACTURA AVANZADA - CTMA',
    municipio: 'MEDELLÍN',
    totalHorasProgramadas: 2400,
    totalHorasEjecutadas: 1200,
    totalHorasPendientes: 1200,
    fechaInicioFicha: '2024-02-12',
    fechaFinFicha: '2026-02-11',
  };

  const pdfDurations: CompetenciaDuracionPDF[] = [
    {
      competenciaNombre: '220501012 - CONFIGURAR DISPOSITIVOS DE RED SEGÚN REQUERIMIENTOS TÉCNICOS',
      duracionHoras: 320,
    },
    {
      competenciaNombre: '220501015 - ADMINISTRAR LA SEGURIDAD EN REDES SEGÚN POLÍTICAS',
      duracionHoras: 240,
    },
  ];

  const instructorRecords: InstructorRecord[] = [
    {
      id: 'inst-r1',
      nombreInstructor: 'Gustavo Adolfo',
      apellidoInstructor: 'Zapata Henao',
      estadoInstructor: 'ACTIVO',
      competencia: '220501012 - CONFIGURAR DISPOSITIVOS DE RED SEGÚN REQUERIMIENTOS TÉCNICOS',
      fechaInicioProgramacion: '2024-03-01',
      fechaFinProgramacion: '2024-08-30',
      horasProgramadas: 320,
    },
    {
      id: 'inst-r2',
      nombreInstructor: 'Beatriz Elena',
      apellidoInstructor: 'Restrepo Cano',
      estadoInstructor: 'ACTIVO',
      competencia: '220501015 - ADMINISTRAR LA SEGURIDAD EN REDES SEGÚN POLÍTICAS',
      fechaInicioProgramacion: '2024-09-01',
      fechaFinProgramacion: '2025-01-30',
      horasProgramadas: 240,
    },
  ];

  const estudiantes = [
    { numDoc: '1037291029', nombre: 'Alejandro', apellidos: 'Lopera Agudelo', estado: 'EN FORMACION' },
    { numDoc: '1017293810', nombre: 'Carolina', apellidos: 'Jaramillo Botero', estado: 'EN FORMACION' },
    { numDoc: '1036291022', nombre: 'Mateo', apellidos: 'Echeverri Ospina', estado: 'EN FORMACION' },
    { numDoc: '1028391001', nombre: 'Manuela', apellidos: 'Giraldo Montoya', estado: 'EN FORMACION' },
  ];

  const resultados = [
    {
      comp: '220501012 - CONFIGURAR DISPOSITIVOS DE RED SEGÚN REQUERIMIENTOS TÉCNICOS',
      ra: 'RA1: Implementar direccionamiento IPv4 e IPv6 en conmutadores y enrutadores Cisco',
      func: 'Gustavo Adolfo Zapata Henao',
    },
    {
      comp: '220501015 - ADMINISTRAR LA SEGURIDAD EN REDES SEGÚN POLÍTICAS',
      ra: 'RA1: Configurar listas de control de acceso (ACL) y VLANs seguras',
      func: 'Beatriz Elena Restrepo Cano',
    },
  ];

  const juiciosRecords: JuicioEvaluativoRecord[] = [];

  estudiantes.forEach((est, eIdx) => {
    resultados.forEach((res, rIdx) => {
      juiciosRecords.push({
        id: `j-redes-${eIdx}-${rIdx}`,
        tipoDocumento: 'CC',
        numeroDocumento: est.numDoc,
        nombre: est.nombre,
        apellidos: est.apellidos,
        estadoAprendiz: est.estado,
        competencia: res.comp,
        resultadoAprendizaje: res.ra,
        juicioEvaluacion: 'APROBADO',
        fechaHoraJuicio: '2024-11-20 09:00:00',
        funcionarioRegistro: res.func,
      });
    });
  });

  return analyzeSenaFicha(
    juiciosMeta,
    juiciosRecords,
    instructoresMeta,
    instructorRecords,
    pdfDurations
  );
}
