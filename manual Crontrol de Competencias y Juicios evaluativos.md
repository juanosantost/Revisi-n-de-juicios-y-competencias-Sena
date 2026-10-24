# Manual de Usuario: Control de Competencias y Juicios Evaluativos

**Sistema de Análisis y Seguimiento Académico SENA**  
*Guía integral para Instructores, Gestores de Ficha y Coordinación Académica*

---

## 1. Introducción y Propósito del Prototipo

El aplicativo **JE Análisis SENA** es una herramienta web diseñada específicamente para facilitar y automatizar el seguimiento curricular y evaluativo de las fichas de formación del Servicio Nacional de Aprendizaje (SENA).

### Objetivos Clave:
1. **Unificar la información:** Realiza el cruce automático entre los juicios evaluativos registrados en SofiaPlus, la programación horaria de los instructores y las horas oficiales del diseño curricular (PDF).
2. **Monitoreo en tiempo real de aprendices:** Visualizar el avance individual de cada aprendiz, identificando quiénes están al día, quiénes tienen juicios pendientes y quiénes presentan no aprobaciones.
3. **Control de Etapa Práctica:** Calcular de forma automática la fecha estimada para el inicio de la etapa práctica (Fecha Fin − 6 meses) y validar si el aprendiz cumple los requisitos para iniciarla.
4. **Auditoría de Horas:** Comparar las horas curriculares exigidas por el diseño con las horas efectivamente programadas a los instructores.

---

## 2. Archivos Requeridos y Preparación de Datos

Para aprovechar al máximo todas las funciones del prototipo, se utilizan hasta tres (3) fuentes de información:

| # | Documento | Formato | Origen en SENA / SofiaPlus | Obligatorio |
|---|---|---|---|---|
| **1** | **Juicios Evaluativos de la Ficha** | `.xlsx` o `.xls` | SofiaPlus > Gestión de Ambientes / Reportes > Reporte de Juicios Evaluativos por Ficha | **Sí** |
| **2** | **Programación de Instructores** | `.xlsx` o `.xls` | SofiaPlus > Gestión de Tiempos / Programación de Instructores por Ficha | Opcional (Recomendado) |
| **3** | **Diseño Curricular del Programa** | `.pdf` | CompromISO / Portal SENA > "Informe Programa de Formación Titulada" | Opcional |

> **Nota:** La herramienta procesa todos los archivos de manera local en su navegador. Ningún dato confidencial de los aprendices o instructores se envía a servidores externos.

---

## 3. Estructura y Navegación del Sistema

El prototipo cuenta con un menú lateral organizado en 4 módulos numerados para seguir un flujo lógico de trabajo:

```
┌────────────────────────────────────────────────────────┐
│  JE ANÁLISIS SENA                                      │
├────────────────────────────────────────────────────────┤
│  [1] Reportes y Cargar      (Carga de datos y resumen) │
│  [2] Aprendices             (Informe individual)       │
│  [3] Competencias & RAs     (Matriz de cruce tabular)  │
│  [4] Instructores           (Seguimiento de horas)     │
└────────────────────────────────────────────────────────┘
```

---

## 4. Guía Paso a Paso de Uso

### Paso 1: Carga y Procesamiento de la Ficha (Módulo 1. Reportes y Cargar)

1. Ingrese a la pestaña **`1. Reportes y Cargar`**.
2. En el panel superior **Carga Directa de Archivos e Inclusión en Reportes**:
   - **Botón 1 (`Juicios Evaluativos .xlsx`):** Haga clic y seleccione el archivo Excel descargado de SofiaPlus con los juicios de la ficha. Al cargarlo, verá una confirmación en verde indicando el código y nombre del programa, número de ficha y total de evaluaciones.
   - **Botón 2 (`Instructores Ficha .xlsx`):** *(Opcional)* Seleccione el reporte de instructores asignados a la ficha para cruzar horas programadas y nombres de los docentes.
   - **Botón 3 (`Diseño Curricular .pdf`):** *(Opcional)* Seleccione el PDF oficial del programa de formación. El sistema leerá automáticamente la duración en horas de cada competencia (por ejemplo: 160h, 240h, 480h, etc.).
3. Haga clic en el botón verde **`Procesar y Agregar a Lista`**.
4. La ficha aparecerá registrada en la tabla de **Fichas Almacenadas en Reportes**, donde podrá visualizar:
   - N° de Ficha, Programa, Versión y Estado.
   - Centro de Formación y Regional.
   - Fecha de Inicio y Fecha de Fin de la ficha.
   - **Inicio Etapa Práctica:** Fecha calculada automáticamente descontando 6 meses a la fecha de finalización.
   - Total de aprendices y porcentaje general de aprobación.
   - **Acciones:** Botón **Ver** para abrir los análisis, botón **Exportar a Excel** y botón **Descargar JSON**.
5. *¿Olvidó subir el PDF al inicio?* No se preocupe: en la misma fila de la tabla puede hacer clic en **`+ Subir PDF Diseño`** en cualquier momento para vincular las horas del diseño a esa ficha.

---

### Paso 2: Análisis e Informe Individual por Aprendiz (Módulo 2. Aprendices)

Este módulo permite auditar el expediente completo de cada aprendiz para comités de evaluación, planes de mejoramiento o avales de etapa productiva.

1. Seleccione la pestaña **`2. Aprendices`**.
2. **Estado inicial:** Por defecto, el área de informe se encuentra vacía hasta que usted elija un aprendiz, evitando confusiones con datos preseleccionados.
3. **Selección del aprendiz:**
   - Haga clic en el selector superior **`Seleccionar / Filtrar Aprendiz`**.
   - Se abrirá un menú desplegable con buscador integrado en tiempo real.
   - Escriba el nombre, apellido o número de documento (Cédula o Tarjeta de Identidad).
   - Utilice los filtros rápidos si lo desea:
     * **Todos:** Lista completa de aprendices matriculados.
     * **Con Pendientes:** Aprendices que adeudan uno o más resultados.
     * **Con No Aprobados:** Aprendices con juicios deficientes o no aprobados.
     * **100% Aprobados:** Aprendices al día con todos sus resultados evaluados y aprobados.
4. **Lectura del Informe Generado:**
   - **Tarjetas KPI Superiores:** Resumen de RAs Aprobados (verde), Pendientes (amarillo), No Aprobados (rojo) y porcentaje de avance.
   - **Agrupación por Competencias:** El sistema clasifica los resultados de aprendizaje bajo su respectiva competencia.
   - **Métricas de la Competencia:** Muestra el instructor programado, las horas del diseño vs. horas programadas y la barra de cobertura.
   - **Detalle de Resultados de Aprendizaje:** Para cada resultado muestra el código, descripción, juicio (`APROBADO` o `PENDIENTE`), fecha de juicio y funcionario evaluador.

---

### Paso 3: Matriz de Cruce de Competencias y Resultados (Módulo 3. Competencias & RAs)

Esta es la vista transversal más potente de la herramienta, donde se cruzan todos los aprendices (filas) contra todas las competencias (columnas).

#### Encabezado de la Matriz (Diseño en Acordeón):
Cada columna de competencia cuenta con un encabezado estructurado para no saturar la pantalla:
1. **Fila Superior:** Muestra el número de competencia (`C1`, `C2`...), código técnico SofiaPlus, nombre de la competencia y flecha de acordeón.
2. **Fila Inmediatamente Inferior (Métricas Clave):**
   - **Horas Diseño:** Horas totales establecidas en el PDF curricular.
   - **Horas Prog.:** Horas que los instructores tienen programadas.
   - **Cobertura:** Porcentaje de cumplimiento horario (ej. `100%`, `85%`, etc.) con distintivo verde o ámbar.
3. **Cuerpo Desplegable del Acordeón:**
   - Al hacer clic sobre el encabezado (o al pulsar el botón **`Contraer / Expandir Encabezados`** en la barra superior), se despliega:
     - La barra gráfica de balance horario (`100% Cubierto` o `Faltan X horas`).
     - El nombre completo del **Instructor Programado**.

#### Convenciones de la Matriz:
- **Verde con Check (✓):** Resultado Aprobado (indica funcionario evaluador y fecha).
- **Amarillo con Reloj (⏳):** Resultado Pendiente por evaluar.
- **Rojo con Equis (✗):** Resultado No Aprobado / Deficiente.
- **Selector de Densidad:** Alterne entre vista **Compacta** (para ver más datos a la vez) o **Detallada**.
- **Filtro de Competencia:** Permite aislar una sola competencia para revisar qué aprendices tienen pendiente específicamente esa área formativa.

---

### Paso 4: Análisis de Instructores (Módulo 4. Instructores)

Permite a los coordinadores y gestores de ficha:
1. Conocer qué instructores tienen horas asignadas a la ficha.
2. Verificar las fechas de inicio y fin de la programación de cada instructor.
3. Identificar competencias que aún no cuentan con un instructor formalmente asignado.
4. Auditar horas programadas vs. horas ejecutadas.

---

## 5. Cálculos y Reglas de Negocio Implementadas

- **Cálculo de Etapa Práctica:**
  $$\text{Fecha Inicio Etapa Práctica} = \text{Fecha Fin de Ficha} - 6 \text{ meses}$$
  *Esta fecha se calcula considerando días calendario y años bisiestos.*

- **Porcentaje de Avance del Aprendiz:**
  $$\% \text{ Avance} = \left(\frac{\text{Resultados Aprobados}}{\text{Total de Resultados de la Ficha}}\right) \times 100$$

- **Porcentaje de Cobertura Curricular:**
  $$\% \text{ Cobertura} = \left(\frac{\text{Horas Programadas Instructores}}{\text{Horas del Diseño Curricular PDF}}\right) \times 100$$
  - Si es $\ge 100\%$: Estado en verde (`100% Cubierto`).
  - Si es $< 100\%$: Estado en ámbar con el cálculo exacto de horas faltantes.

---

## 6. Preguntas Frecuentes (FAQ)

### ¿Qué ocurre si no dispongo del archivo PDF del diseño curricular?
El sistema procesará normalmente los juicios evaluativos y la programación de instructores. En la columna de horas de diseño se indicará *"Sin dato PDF"*, y podrá cargarlo posteriormente cuando lo consiga.

### ¿Se pierden los datos si recargo la página o cierro el navegador?
No. El aplicativo cuenta con almacenamiento local seguro (`localStorage`), de modo que sus fichas procesadas se mantendrán disponibles en su equipo. Aun así, se recomienda utilizar el botón **Exportar a Excel** o **JSON** para tener copias de seguridad de sus consolidados.

### ¿Cómo actualizo la información si se emitieron nuevos juicios evaluativos?
Descargue el nuevo reporte de juicios de SofiaPlus, súbalo en la pestaña `1. Reportes y Cargar` y presione **Procesar y Agregar a Lista**. El sistema actualizará automáticamente la ficha con los juicios más recientes.

### ¿Puedo exportar los resultados a Excel?
Sí. En la pestaña `1. Reportes y Cargar`, cada ficha cuenta con el botón **Exportar a Excel (.xlsx)** que genera un libro con:
1. Hoja de Resumen General de la Ficha.
2. Hoja con el listado detallado de Aprendices y avances.
3. Hoja de Competencias con balance de horas y estado evaluativo.

---

*Manual elaborado para el prototipo de Control de Competencias y Juicios Evaluativos SENA.*
