import { jsPDF } from 'jspdf';

/**
 * Generates and triggers the download of the User Manual PDF
 * for instructors, ficha managers, and academic coordinators.
 */
export function generateManualPdf(): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;
  let y = 18;

  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 16) {
      doc.addPage();
      y = 18;
      drawPageHeader();
    }
  };

  const drawPageHeader = () => {
    // Subtle top running header on pages 2+
    doc.setFillColor(0, 50, 77); // #00324D
    doc.rect(0, 0, pageWidth, 4, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text('JE Análisis SENA — Manual de Control de Competencias y Juicios', margin, 10);
    doc.text('Guía para Instructores', pageWidth - margin, 10, { align: 'right' });
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, 12, pageWidth - margin, 12);
    y = 18;
  };

  const drawPageFooter = () => {
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);
      doc.text('Servicio Nacional de Aprendizaje - SENA | Control Académico', margin, pageHeight - 7);
      doc.text(`Página ${i} de ${totalPages}`, pageWidth - margin, pageHeight - 7, { align: 'right' });
    }
  };

  // ================= PAGE 1: COVER & HEADER =================
  // Header Banner
  doc.setFillColor(0, 50, 77); // #00324D Navy
  doc.roundedRect(margin, y, contentWidth, 38, 3, 3, 'F');

  // Green accent bar
  doc.setFillColor(57, 169, 0); // #39A900 SENA Green
  doc.rect(margin, y, 4, 38, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text('MANUAL DE USUARIO', margin + 8, y + 12);

  doc.setFontSize(12);
  doc.setTextColor(167, 243, 208); // Emerald light
  doc.text('Control de Competencias y Juicios Evaluativos', margin + 8, y + 20);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(226, 232, 240);
  doc.text('JE Análisis SENA — Guía Práctica para Instructores y Coordinación Académica', margin + 8, y + 29);

  y += 46;

  // Introduction
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(0, 50, 77);
  doc.text('1. Introducción y Propósito', margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const introText =
    'El aplicativo JE Análisis SENA es una herramienta web diseñada para automatizar y facilitar el seguimiento integral de las fichas de formación. Permite cruzar en segundos los reportes de SofiaPlus con la programación de instructores y las horas oficiales del diseño curricular (PDF), ofreciendo una vista clara del avance de cada aprendiz y de la cobertura horaria por competencia.';
  const introLines = doc.splitTextToSize(introText, contentWidth);
  doc.text(introLines, margin, y);
  y += introLines.length * 4.5 + 4;

  // Key Objectives Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, contentWidth, 28, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(0, 50, 77);
  doc.text('Objetivos Principales del Sistema:', margin + 4, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  doc.text('• Cruce automático de SofiaPlus (Juicios Evaluativos + Instructores + Diseño Curricular).', margin + 4, y + 11);
  doc.text('• Cálculo inmediato de la fecha de Inicio de Etapa Práctica (Fecha Fin - 6 meses).', margin + 4, y + 16);
  doc.text('• Identificación precisa de aprendices al día, con pendientes o con no aprobaciones.', margin + 4, y + 21);
  doc.text('• Comparativa de Horas de Diseño vs. Horas Programadas con porcentaje de cobertura.', margin + 4, y + 26);

  y += 35;

  // Section 2: Required Files
  checkPageBreak(50);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(0, 50, 77);
  doc.text('2. Archivos Requeridos y Origen de Datos', margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  doc.text('Para utilizar el prototipo se requieren hasta tres (3) fuentes de información:', margin, y);
  y += 5;

  // Table of Files
  const fileRows = [
    {
      name: '1. Juicios Evaluativos (.xlsx/.xls)',
      source: 'SofiaPlus > Gestión de Ambientes / Reportes > Juicios por Ficha',
      req: 'Obligatorio',
      desc: 'Contiene aprendices, estados, competencias y juicios (Aprobado/Por Evaluar).',
    },
    {
      name: '2. Instructores de la Ficha (.xlsx/.xls)',
      source: 'SofiaPlus > Gestión de Tiempos > Programación por Ficha',
      req: 'Recomendado',
      desc: 'Horas programadas y asignación de instructores por competencia.',
    },
    {
      name: '3. Diseño Curricular (.pdf)',
      source: 'CompromISO / Portal SENA > Programa de Formación Titulada',
      req: 'Opcional',
      desc: 'Extrae la duración máxima estimada de horas por competencia.',
    },
  ];

  fileRows.forEach((item) => {
    checkPageBreak(18);
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(margin, y, contentWidth, 16, 1.5, 1.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(0, 50, 77);
    doc.text(item.name, margin + 3, y + 5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(item.req === 'Obligatorio' ? 185 : 100, item.req === 'Obligatorio' ? 28 : 116, item.req === 'Obligatorio' ? 28 : 139);
    doc.text(`[${item.req}]`, pageWidth - margin - 3, y + 5, { align: 'right' });

    doc.setTextColor(71, 85, 105);
    doc.text(`Origen: ${item.source}`, margin + 3, y + 9.5);
    doc.text(`Detalle: ${item.desc}`, margin + 3, y + 13.5);
    y += 18;
  });

  // Section 3: Navigation structure
  checkPageBreak(40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(0, 50, 77);
  doc.text('3. Estructura de Módulos del Sistema', margin, y);
  y += 6;

  const modules = [
    { title: '1. Reportes y Cargar', desc: 'Carga de archivos Excel/PDF, listado de fichas, resumen general y exportación.' },
    { title: '2. Aprendices', desc: 'Informe individual por aprendiz, resultados por competencia y funcionarios evaluadores.' },
    { title: '3. Competencias & RAs', desc: 'Matriz cruzada tabular con encabezado en acordeón, horas de diseño y balance.' },
    { title: '4. Instructores', desc: 'Auditoría de instructores asignados, fechas de ejecución y horas pendientes.' },
  ];

  modules.forEach((mod) => {
    checkPageBreak(12);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(57, 169, 0); // SENA Green
    doc.text(`▶ ${mod.title}:`, margin + 2, y + 4);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    doc.text(mod.desc, margin + 42, y + 4);
    y += 7;
  });

  // ================= PAGE 2: STEP-BY-STEP INSTRUCTIONS =================
  checkPageBreak(80);
  y += 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(0, 50, 77);
  doc.text('4. Guía de Uso Paso a Paso', margin, y);
  y += 7;

  // Step 1
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(57, 169, 0);
  doc.text('Paso 1: Carga y Procesamiento de la Ficha', margin, y);
  y += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  const p1 = [
    '1. Diríjase a la pestaña "1. Reportes y Cargar".',
    '2. Haga clic en "1. Juicios Evaluativos (.xlsx)" y seleccione el Excel de SofiaPlus.',
    '3. Opcionalmente seleccione "2. Instructores Ficha (.xlsx)" y "3. Diseño Curricular (.pdf)".',
    '4. Presione el botón verde "Procesar y Agregar a Lista".',
    '5. La ficha se registrará en la tabla, calculando automáticamente la fecha de Inicio de Etapa Práctica (Fecha Fin - 6 meses).',
    '6. Si desea cargar el PDF más adelante, puede usar el botón "+ Subir PDF Diseño" directamente en la fila de la ficha.',
  ];
  p1.forEach((line) => {
    checkPageBreak(6);
    doc.text(line, margin + 4, y);
    y += 4.5;
  });

  y += 4;
  // Step 2
  checkPageBreak(40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(57, 169, 0);
  doc.text('Paso 2: Análisis e Informe Individual por Aprendiz', margin, y);
  y += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  const p2 = [
    '1. Diríjase a la pestaña "2. Aprendices".',
    '2. Por defecto el informe está vacío para garantizar privacidad y orden.',
    '3. Haga clic en "Seleccionar / Filtrar Aprendiz" y use el buscador por nombre o cédula.',
    '4. También puede filtrar con las pestañas rápidas: "Con Pendientes", "Con No Aprobados" o "100% Aprobados".',
    '5. Al elegir al aprendiz, verá su informe detallado: tarjetas KPI, resultados agrupados por competencia, fecha de juicio y funcionario evaluador.',
  ];
  p2.forEach((line) => {
    checkPageBreak(6);
    doc.text(line, margin + 4, y);
    y += 4.5;
  });

  y += 4;
  // Step 3: Matrix and Accordion
  checkPageBreak(50);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(57, 169, 0);
  doc.text('Paso 3: Matriz de Cruce con Encabezados en Acordeón', margin, y);
  y += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  const p3 = [
    '1. Ingrese a "3. Competencias & RAs" para ver la matriz de aprendices (filas) vs competencias (columnas).',
    '2. Encabezado en Acordeón (Por defecto contraído):',
    '   • Fila Superior: Muestra el código, sigla de competencia (C1, C2...) y nombre abreviado.',
    '   • Fila Inmediatamente Inferior: Fila fija con 3 métricas: Horas Diseño, Horas Prog. y Cobertura (%).',
    '   • Cuerpo Plegable: Al hacer clic en el encabezado se despliega la barra de balance y el Instructor Programado.',
    '3. Botón "Expandir / Contraer Encabezados": En la barra de herramientas superior permite alternar todos a la vez.',
    '4. Convenciones de colores en celdas: Verde (Aprobado), Amarillo (Pendiente), Rojo (No aprobado).',
  ];
  p3.forEach((line) => {
    checkPageBreak(6);
    doc.text(line, margin + 4, y);
    y += 4.5;
  });

  // Step 4
  y += 4;
  checkPageBreak(30);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(57, 169, 0);
  doc.text('Paso 4: Auditoría de Instructores y Carga Horaria', margin, y);
  y += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  const p4 = [
    '1. Acceda a "4. Instructores" para inspeccionar la carga horaria total por docente.',
    '2. Valide horas ejecutadas vs programadas y detecte competencias sin docente asignado.',
  ];
  p4.forEach((line) => {
    checkPageBreak(6);
    doc.text(line, margin + 4, y);
    y += 4.5;
  });

  // ================= PAGE 3: FORMULAS & FAQ =================
  y += 6;
  checkPageBreak(60);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(0, 50, 77);
  doc.text('5. Reglas de Negocio y Fórmulas del Sistema', margin, y);
  y += 6;

  // Formula box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, contentWidth, 32, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(0, 50, 77);
  doc.text('Fórmulas Automatizadas:', margin + 4, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  doc.text('• Fecha Inicio Etapa Práctica = Fecha Fin de Ficha - 6 meses (Cálculo exacto calendario).', margin + 4, y + 12);
  doc.text('• Porcentaje de Avance = (Resultados de Aprendizaje Aprobados / Total Resultados) * 100.', margin + 4, y + 18);
  doc.text('• Porcentaje de Cobertura Horas = (Horas Programadas Instructores / Horas Diseño PDF) * 100.', margin + 4, y + 24);

  y += 38;

  // FAQ
  checkPageBreak(60);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(0, 50, 77);
  doc.text('6. Preguntas Frecuentes (FAQ)', margin, y);
  y += 6;

  const faqs = [
    {
      q: '¿Qué pasa si no tengo el PDF del diseño curricular?',
      a: 'El prototipo funcionará normalmente con los datos de SofiaPlus. Podrá subir el PDF cuando lo requiera usando el botón "+ Subir PDF Diseño".',
    },
    {
      q: '¿Se pierden las fichas al cerrar el navegador?',
      a: 'No. El sistema utiliza almacenamiento seguro local (localStorage). Para mayor seguridad, use el botón "Exportar a Excel" para guardar copias en su equipo.',
    },
    {
      q: '¿Cómo actualizar una ficha con juicios nuevos?',
      a: 'Suba el nuevo reporte de juicios en la pestaña 1 con el mismo número de ficha y haga clic en "Procesar y Agregar a Lista"; el sistema la actualizará automáticamente.',
    },
  ];

  faqs.forEach((faq) => {
    checkPageBreak(18);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(0, 50, 77);
    doc.text(`P: ${faq.q}`, margin + 2, y + 4);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    const aLines = doc.splitTextToSize(`R: ${faq.a}`, contentWidth - 4);
    doc.text(aLines, margin + 2, y + 8.5);
    y += aLines.length * 4 + 7;
  });

  // Apply running footers to all pages
  drawPageFooter();

  // Save/Download
  doc.save('Manual_Control_de_Competencias_y_Juicios_Evaluativos_SENA.pdf');
}
