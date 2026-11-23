# Especificación Funcional de UI/UX: Gestión de Campañas

**Fecha**: 3 de Noviembre de 2026  
**Proyecto**: LaboreBox CMS / CRM  
**Destinatarios**: Equipo de Diseño (UI/UX) y Arquitectura Frontend  
**Ubicación**: `documentation/gestion_campañas/analisis_gestion_vs_definicion_campanas.md`  
**Base Documental Estricta**: `BLUUMI_LABOREBOX_CRM_2025_V2` e índice funcional `.agents/workflows/af/` (AF 01 a AF 13)

---

## 1. Resumen: La Definición de Campaña (Lo ya Desarrollado)

La **Definición de Campaña** es la configuración agronómica y catastral previa. No contiene transacciones diarias ni registros de horas o kilos.

Actualmente está desarrollada en el editor de 4 etapas dentro de Proyecto (`/projects/:id/campaigns/:campaignId`):

| Etapa / Pestaña | Propósito Funcional Estricto | Elementos Configurados |
|---|---|---|
| **1. Datos Generales** | Identificación y temporalidad | Nombre de campaña, fechas (inicio/fin) y `campaign_base` (agrupador multianual para informes consolidados, ej.: *"2026"*). |
| **2. Fincas y SIGPAC** | Perímetro catastral | Selección de fincas, recintos SIGPAC (España) o IFAP (Portugal) y asignación obligatoria de Ente Administrativo (Sociedad titular). |
| **3. Parcelas Cultivo** | Centros de Coste y Tareas autorizadas | Delimitación poligonal de parcelas de cultivo sobre mapa satelital y **asignación del catálogo de tareas autorizadas** (`layer_parcel_crop_tasks`) que se podrán imputar en esa parcela. |
| **4. Parcelas Riego** | Infraestructura hidráulica | Sectores de riego, caudal (m³/h), velocidad de inyección (kg/L) y tareas de mantenimiento hidráulico (`layer_parcel_irrigation_tasks`). |

> **Regla de oro de separación:** La definición crea el perímetro y habilita qué tareas se pueden hacer. Todo lo demás (el trabajo diario de cuadrillas, los consumos de producto, la cosecha y la rentabilidad) pertenece a la **Gestión de la Campaña**.

---

## 2. Arquitectura de Navegación del Módulo de Campañas

El acceso a la Gestión de Campañas se realiza de forma directa desde el menú principal (Sidebar):

```mermaid
flowchart TD
    SIDE["Sidebar: Menú 'Campañas'"] --> P1["Pantalla 1: Listado de Campañas (Grid de Tarjetas)"]
    P1 -->|"Filtros: Proyecto / Campaña Base / Solo Activas"| P1
    P1 -->|"Clic en Tarjeta de Campaña"| P2["Pantalla 2: Gestión Operativa de la Campaña"]
    
    subgraph P2["Pantalla 2: Detalle y Operativa (Pestañas)"]
        T1["Tab 1: Diario de Labores y Cuaderno de Campo"]
        T2["Tab 2: Seguimiento de Cuadrillas y Mano de Obra"]
        T3["Tab 3: Producción y Cosecha (Tickets)"]
        T4["Tab 4: Imputaciones y Consumos (Insumos y Maquinaria)"]
        T5["Tab 5: Balance Económico (Extracto PYG de Campaña)"]
        T6["Tab 6: Cierre y Duplicación de Planos"]
    end
```

---

## 3. Pantalla 1: Listado de Campañas (Grid de Tarjetas)

### 3.1. Objetivo
Ofrecer un punto de entrada visual para localizar rápidamente las campañas operativas o históricas sin tener que navegar previamente por la ficha del Proyecto.

### 3.2. Barra de Filtros Superior
La parte superior de la pantalla dispondrá de los siguientes controles:
1. **Filtro por Proyecto:** Desplegable con buscador para filtrar por un proyecto concreto o ver `Todos los proyectos`.
2. **Filtro por Campaña Base (`campaign_base`):** Desplegable que agrupa campañas bajo un mismo ejercicio (ej.: *"2025"*, *"2026"*).
3. **Checkbox de Estado:** `[X] Mostrar solo campañas activas` (marcado por defecto, filtra por `is_active = true`).
4. **Buscador de texto:** Búsqueda libre por nombre de campaña o finca.
5. **Botón Principal:** `+ Nueva Campaña` (inicia el flujo de definición).

### 3.3. Anatomía de la Tarjeta de Campaña (Card Component)
Diseño denso y estructurado, orientado a datos reales según el AF:

```
+----------------------------------------------------------------------+
| [Badge: ACTIVA / INACTIVA]           [Proyecto: Finca Los Llanos - ES] |
|                                                                      |
|  Campaña Olivar Picual 2025/2026                                     |
|  Campaña Base: 2026   |   Vigencia: 01/10/2025 - 31/03/2026          |
|----------------------------------------------------------------------|
|  Superficie neta: 120,40 ha (4 Parcelas)    Cultivo: Olivar Aceite   |
|  Jornales acumulados: 980 h                 Cosecha: 342.100 kg      |
+----------------------------------------------------------------------+
```

- **Badge de Estado:** Activa (verde) / Inactiva (gris).
- **Identificación:** Proyecto al que pertenece y país (España / Portugal).
- **Datos Temporales:** Fechas de inicio y fin, y valor de `campaign_base`.
- **Datos Agrícolas:** Hectáreas netas, número de parcelas de cultivo y tipo de cultivo principal.
- **Acumulados de Campo:** Horas de mano de obra imputadas y kilos cosechados registrados hasta la fecha.
- **Acción:** Al hacer clic en la tarjeta se navega a la **Pantalla 2: Gestión Operativa**.

---

## 4. Pantalla 2: Gestión Operativa de Campaña (Pestañas)

### 4.1. Cabecera Contextual de Campaña
Siempre visible en la parte superior:
- **Título:** Nombre de la Campaña + Badge de Campaña Base.
- **Breadcrumb:** `Campañas > [Proyecto] > [Campaña]`.
- **Metadatos rápidos:** Rango de fechas, Hectáreas totales, Estado (`Activa` / `Inactiva`).
- **Acciones directas:**
  - `Editar Definición`: Abre el editor cartográfico y agronómico previo.
  - `Desactivar / Activar Campaña`: Conmuta el flag `is_active`.

---

### 4.2. Tab 1: Diario de Labores y Cuaderno de Campo

#### Fundamento en el Análisis Funcional
- **AF 08 (L3-L24):** Registro de labores operativas (G1 Recolección, G2 Poda, G3 Suelo, G4 Plantación, G5 Tratamientos, G6 Riego, G7 Varios, G8 Transporte, G9 Maquila/Ir a otra explotación).
- **AF 11 (L98-L117):** Roles y responsabilidades: El Manijero (U4.1) pasa lista e imputa el *"Diario de cuadrillas"*, y el Encargado (U4) o Técnico (U3) revisa y valida.
- **AF 12 (L75):** **Cuaderno de Campo oficial:**
  > *"Cuaderno de Campo (Normativa Junta de Andalucía / SIEX, pendiente de definición)."*

#### Lógica Operativa Clave
El **Diario de Cuadrillas / Labores** actúa como el **borrador continuo del Cuaderno de Campo**. Todas las aplicaciones fitosanitarias (G5), riegos (G6) y abonados imputados por los trabajadores en las parcelas de la campaña deben ser auditados y validados. **Al validar el diario de labores de un periodo, se genera y consolida el Cuaderno de Campo oficial**, cerrando la posibilidad de alterar esas anotaciones agronómicas.

#### Elementos a Diseñar para UI/UX:
1. **Grilla / Tabla del Diario de Labores:**
   - **Filtros:** Por fecha, parcela de cultivo, grupo de tarea (G1-G9), cuadrilla y estado (`Borrador / Pendiente`, `Validado / En Cuaderno`).
   - **Columnas de la tabla:**
     - Fecha y hora de labor.
     - Parcela de cultivo (Centro de Coste).
     - Tarea realizada (Grupo G1-G9 y subtarea).
     - Cuadrilla y Manijero que reportó.
     - Operarios que intervinieron y total horas trabajadas.
     - Tratamiento fitosanitario / Abono aplicado (Producto, Nº Registro oficial, Dosis aplicada - *AF 07, L24-L26*).
     - Maquinaria / Apero utilizado y litros de combustible (si la tarea lo requirió - *AF 08, L42*).
     - Observaciones (imprescindible para incidencias o Tarea 706 - *AF 08, L18*).
     - Estado de validación.
2. **Acciones de Validación y Cuaderno de Campo:**
   - Botón `Validar Diario y Generar Cuaderno de Campo`: Selecciona un rango temporal de labores y genera el informe consolidado oficial conforme a normativa, bloqueando modificaciones sobre los tratamientos incluidos.
   - Botón `+ Imputar Parte Manual`: Permite al técnico (U3) o encargado (U4) registrar una labor directamente en el CMS.

---

### 4.3. Tab 2: Seguimiento de Cuadrillas y Mano de Obra

#### Fundamento en el Análisis Funcional
- **AF 08 (L61-L66):**
  > *"Las cuadrillas son agrupaciones de trabajadores supervisadas por un manijero o encargado... CRUD completo solo desde CMS. **No están ligadas a campañas**. Se visualizarán todas las cuadrillas del proyecto..."*
- **AF 08 (L80):** Cada trabajador solo puede pertenecer a una cuadrilla activa a la vez.

#### Lógica Operativa Clave
**En la Campaña NO se crean cuadrillas** (la creación de la cuadrilla y la asignación de sus miembros fijos se realiza en el Proyecto). En la Campaña se realiza el **seguimiento del consumo de mano de obra**: qué cuadrillas han trabajado en sus parcelas, qué tareas han ejecutado y qué coste en horas han generado.

#### Elementos a Diseñar para UI/UX:
1. **Tabla de Cuadrillas Intervinientes en la Campaña:**
   - Nombre de la cuadrilla y Manijero responsable.
   - Número de operarios que han participado.
   - Tareas en las que ha intervenido (ej.: *G2 Poda, G1 Recolección*).
   - Total de jornadas y horas imputadas en esta campaña.
   - Coste total acumulado de mano de obra (€).
2. **Desglose por Trabajador (Al expandir fila de cuadrilla):**
   - Nombre del operario y DNI.
   - Horas ordinarias y horas complementarias/extra registradas en la campaña.
   - Rendimiento operativo básico (horas empleadas por hectárea en cada labor).

---

### 4.4. Tab 3: Producción y Cosecha (Tickets de Campaña)

#### Fundamento en el Análisis Funcional
- **AF 09 (L3-L18):**
  > *"El acceso al módulo de Tickets se realiza directamente desde el menú principal... Se muestran los tickets de todos los proyectos..."*  
  > *"QUE SE VEAN LOS SUBTOTALES SOBRE CADA COLUMNA Y QUE SE VEAN LOS TOTALES COMPLETOS (CABECERA DEL EXCEL)."*
- **AF 09 (L39-L44):** *"Análisis posterior (normalmente a las 24h)"*: Humedad, rendimiento graso (aceituna), calibres (almendra), impurezas. Indispensable para poder liquidar.
- **AF 10 (L81-L97):** Proceso de Liquidación con precio (€/kg hasta 4 decimales), asignación de factura y cambio de estado a `LIQUIDADO`.
- **AF 10 (L128-L137):** Modificación de liquidación mediante **Acierto de Precio** (ajuste de cotización final mediante nueva factura sin romper la traza).

#### Lógica Operativa Clave
La báscula rápida de entrada sigue en el menú global de Tickets. Esta pestaña es la **vista especializada de cosecha de la campaña**: muestra todos los tickets generados en sus centros de coste, recopila sus datos analíticos y gestiona las liquidaciones de producción de esta campaña.

#### Elementos a Diseñar para UI/UX:
1. **Cabecera de Totales Estilo Excel (Directiva V2 - AF 09):**
   - Bloque superior con subtotales y totales globales: Kilos finca totales, Kilos limpios totales, Promedio ponderado de rendimiento/acidez, Total € liquidado.
2. **Tabla de Tickets de la Campaña:**
   - **Columnas obligatorias (AF 09/10):** Nº Ticket, Fecha, Parcela de Cultivo de origen, Cliente / Destino, Kilos entrada industria, Kilos ticket (limpios), Rendimiento (%) / Parámetros de calidad, Estado (`Pendiente Análisis`, `Listo para Liquidar`, `Liquidado`), Nº Factura asociada.
   - Selector de columnas visible para adaptar la vista según cultivo (Almendra, Aceituna, Cereal).
3. **Acciones Operativas:**
   - Botón `Registrar Análisis Posterior`: Para introducir los resultados de laboratorio (grasa, humedad, acidez, calibres).
   - Botón `Liquidar Tickets Seleccionados`: Selector con checkboxes para fijar precio (€/kg) y asociar factura de venta.
   - Botón `Acierto de Precio`: Permite ajustar el precio definitivo cuando la industria liquida diferencias de cotización al final de la cosecha.

---

### 4.5. Tab 4: Imputaciones y Consumos (Insumos y Maquinaria)

#### Fundamento en el Análisis Funcional
- **AF 07 (L38-L45):**
  > *"Histórico de movimientos del almacén... Acción: Salida (se utilizan productos)... Origen: Manual, **Tarea**, Albarán."*
- **AF 07 (L24-L32):** Fitosanitarios con Nº de Registro ministerial y dosis obligatoria.
- **AF 11 (L3-L15 y L51-L54):** Albaranes técnicos de proveedores, asociación a facturas y consumos internos en negativo (combustible/gasoil).
- **AF 11 (L80-L84):** Incidencias con `coste_estimado` asociadas a centros de coste de la campaña.

#### Lógica Operativa Clave
**En la Campaña NO se gestiona el almacén ni las compras generales**. Esta pestaña recoge únicamente los **consumos reales que han tenido lugar en las parcelas de la campaña**: producto fitosanitario gastado al ejecutar tareas, gasoil consumido por tractores y albaranes de servicios externos (maquila de recolección, podadoras alquiladas).

#### Elementos a Diseñar para UI/UX:
1. **Consumo de Insumos Materiales (Salidas de Stock por Tarea):**
   - Tabla de productos aplicados en la campaña:
     - Nombre comercial y Nº de Registro del Ministerio.
     - Parcela de cultivo donde se aplicó.
     - Tarea de aplicación (G5) y fecha.
     - Cantidad total consumida (litros/kilos) y dosis media por hectárea.
     - Coste del producto imputado a la campaña (€).
2. **Consumo de Carburante y Recursos Hídricos:**
   - Litros de gasoil consumidos por maquinaria asignada a tareas de la campaña.
   - Metros cúbicos (m³) de agua de riego consumidos según las horas de inyección registradas en los sectores de riego (G6).
3. **Albaranes de Servicios y Maquila Externa Repercutidos:**
   - Tabla de albaranes de terceros imputados directamente a labores de la campaña (cosechadoras externas, transporte a cooperativa G8).
   - Incidencias de campo con coste económico registrado en las parcelas de la campaña.

---

### 4.6. Tab 5: Balance Económico (Extracto PYG de Campaña)

#### Fundamento en el Análisis Funcional
- **AF 12 (L75-L100):** Pérdidas y Ganancias agrupado por **Campaña** y `campaign_base`. EBITDA, Resultado antes de impuestos y Resultado Neto.
- **AF 12 (L122-L131):**
  > *"Recálculo en tiempo real según se modifiquen campañas, tareas o cualquier dimensión.*  
  > *Cálculo de importe basado en: Bolsa de mano de obra, Bolsa de horas máquina, Albaranes asignados, Tickets liquidados, Gastos generales prorrateados."*
- **AF 12 (L138-L140):**
  > *"Trazabilidad (Drill-down): Desde una celda del PYG hasta el documento origen (factura, ticket o parte de horas).*  
  > *Exportación a Excel para análisis externo."*

#### Lógica Operativa Clave
No es una pantalla contable genérica del ERP; es el **extracto económico analítico de la campaña**. La Campaña muestra en tiempo real su margen bruto cruzando los ingresos reales por venta de cosecha (Tickets liquidados) contra los tres costes directos de campo: Personal (partes de horas), Insumos (salidas de almacén) y Maquinaria/Servicios (albaranes).

#### Elementos a Diseñar para UI/UX:
1. **Tabla Analítica de Ingresos y Gastos:**
   - **Estructura jerárquica colapsable:**
     - **(+) INGRESOS DE CAMPAÑA:** Liquidaciones de tickets por cultivo/variedad.
     - **(-) GASTOS DE MANO DE OBRA:** Bolsa de horas de cuadrillas imputadas en partes de trabajo.
     - **(-) GASTOS DE INSUMOS:** Fitosanitarios, fertilizantes, semillas y agua consumidos.
     - **(-) GASTOS DE MAQUINARIA Y SERVICIOS:** Horas máquina, combustible y albaranes de maquila.
     - **(=) MARGEN BRUTO Y RESULTADO OPERATIVO DE LA CAMPAÑA.**
2. **Interacción Drill-Down (Navegabilidad obligatoria por AF 12):**
   - Al pulsar sobre cualquier cifra de gasto (ej.: *Gasto Mano de Obra en Parcela El Soto: 8.420 €*), se despliega un panel lateral (*drawer*) que lista los partes de horas concretos que componen esa suma.
3. **Exportación:**
   - Botón `Descargar Balance en Excel` con formato contable conforme a normativa española (cuentas 70/6xx) o portuguesa (71/6xx).

---

### 4.7. Tab 6: Cierre y Duplicación de Planos

#### Fundamento en el Análisis Funcional
- **AF 04 (L98):** Regla de no solape temporal:
  > *"Una misma parcela puede tener varias campañas simultáneamente. Una parcela solo puede pertenecer a una campaña en un intervalo de tiempo, a excepción de la tarea de 'Poda'."*
- **AF 04 (L104):**
  > *"Documento V2: 'AL CREAR UNA NUEVA CAMPAÑA SE DARÁ LA OPCIÓN DE DUPLICAR LOS PLANOS DE LA ÚLTIMA CAMPAÑA REGISTRADA EN EL PROYECTO'."*
- **AF 08 (L45):** Flag `Campaña siguiente` en tareas de preparación de suelo o poda tardía.

#### Lógica Operativa Clave
Controla el fin del ciclo de la campaña y el traspaso agronómico al año siguiente.

#### Elementos a Diseñar para UI/UX:
1. **Acción de Cierre de Campaña:**
   - Botón `Cerrar Ejercicio de Campaña`:
     - Valida que el Cuaderno de Campo esté generado.
     - Valida que no queden tickets de cosecha sin liquidar.
     - Cambia el estado a `Inactiva` (`is_active = false`), bloqueando nuevas imputaciones en sus centros de coste para salvaguardar el histórico contable.
2. **Asistente de "Duplicar Planos para Nueva Campaña" (AF 04, L104):**
   - Botón destacado: `Crear siguiente campaña duplicando planos`.
   - Abre un modal que:
     - Copia automáticamente todas las fincas, parcelas SIGPAC, parcelas de cultivo y sectores de riego de esta campaña.
     - Hereda el catálogo de tareas autorizadas por parcela.
     - Solicita únicamente: Nombre de la nueva campaña, nuevo rango de fechas y nuevo `campaign_base` (ej. "2027").

---

## 5. Resumen de Pantallas y Componentes para el Diseñador UI/UX

Para implementar esta especificación estricta sin inventar pantallas innecesarias, el diseñador debe elaborar:

1. **Pantalla 1 — Grid de Tarjetas de Campañas:**
   - Barra superior con selector de Proyecto, selector de `campaign_base`, checkbox `Solo activas` y buscador.
   - Componente Tarjeta de Campaña (datos agrícolas y acumulados reales).
2. **Pantalla 2 — Detalle y Gestión Operativa (6 Tabs):**
   - Cabecera fija con datos del proyecto, campaña y estado `is_active`.
   - **Tab 1 Diario y Cuaderno:** Grilla de labores con fitosanitarios/dosis y botón de generación oficial de Cuaderno de Campo.
   - **Tab 2 Cuadrillas:** Tabla de cuadrillas intervinientes con desglose de operarios y horas (sin CRUD de cuadrillas).
   - **Tab 3 Cosecha:** Tabla de tickets con cabecera de totales estilo Excel, análisis posterior a 24h, modal de liquidación y acierto de precio.
   - **Tab 4 Insumos:** Tabla de salidas de producto fitosanitario (`Origen: Tarea`), combustible y albaranes de maquila.
   - **Tab 5 Balance PYG:** Tabla de ingresos vs costes directos de campaña con panel lateral de *drill-down*.
   - **Tab 6 Cierre y Duplicación:** Botón de cierre inmutable y modal de duplicación de planos para el ejercicio siguiente.
