# Análisis de Frames de Campañas — OpenPencil (`CRM V4`)

Fecha de análisis: 2026-11-15
Fuente: OpenPencil, página **CRM V4** (`figma-page-1`)
Carpeta base de documentación: `documentation/gestion_campañas/`

---

## 1. Resumen Ejecutivo

En la página **CRM V4** de OpenPencil existen **3 frames principales** dedicados al módulo de **Campañas**:

| Frame                             | Node ID      | Dimensiones      | Propósito principal                                                                                                                                  |
| :-------------------------------- | :----------- | :--------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Campañas-Listado Campañas`   | `fig_2450` | `1512 × 1128` | Vista índice/listado global de campañas agrícolas, agrupables por campaña base y filtrables por proyecto/estado.                                  |
| `Campañas-Diario de cuadrilla` | `fig_1937` | `1512 × 1120` | Vista operativa diaria dentro de una campaña concreta: partes de trabajo, tareas, recursos (personal, maquinaria, insumos) y estados de validación. |
| `Campañas- Cuadrillas`         | `fig_1287` | `1512 × 1740` | Vista analítica y de control de costes/rendimiento por cuadrilla, incluyendo desglose por tarea, personal externo (ETT) y trabajador individual.     |

---

## 2. Análisis por Frame

### 2.1. `Campañas-Listado Campañas` (`fig_2450`)

#### Estructura observada

- **Cabecera de módulo**:
  - Título: `Campañas`.
  - Acción primaria: botón `Añadir Campaña`.
- **Barra de filtros y controles**:
  - Selector `Proyecto` (por defecto: `Todos los proyectos`).
  - Selector `Campaña base` (por defecto: `Todas`).
  - Selector `Agrupar por` (opciones visibles: `Campaña base`, `Sin agrupar`).
  - Buscador de texto: `Buscar en campañas` + botón `Buscar`.
  - Toggle/checkbox: `Mostrar solo campañas activas`.
  - Contador resumen: `Total: 7 campañas`.
- **Listado agrupado por Campaña Base**:
  - **Grupo `Campaña base 2028`** (`1 campaña`):
    - `Olivar 2028` · `Finca La Vega` (`ES`) · Estado: `Planificada` · Fechas: `01/10/2027 – 30/09/2028` · Cultivo/Variedad: `Olivo · Picual` · `Base 2028`.
    - KPIs: `86,20 ha` (Hectáreas netas), `6` (Parcelas), `sin actividad` (Mano de obra), `sin cosecha aún` (Cosechado).
    - Acciones: `Ver proyecto`, `Editar definición`.
  - **Grupo `Campaña base 2027`** (`3 campañas`):
    - `Olivar 2027` · `Finca La Vega` (`ES`) · Estado: `En curso` · `01/10/2026 – 30/09/2027` · `Olivo · Picual` · `86,20 ha` · `6 parcelas` · `2.684,5 h` · `168.420 kg`.
    - `Almendro 2027` · `Finca La Vega` (`ES`) · Estado: `En curso` · `01/10/2026 – 30/09/2027` · `Almendro · Guara` · `41,60 ha` · `4 parcelas` · `1.126,0 h` · `sin cosecha aún`.
    - `Olival 2027` · `Herdade Monte Novo` (`PT`) · Estado: `En curso` · `01/10/2026 – 30/09/2027` · `Olivo · Cobrançosa` · `63,40 ha` · `5 parcelas` · `1.452,5 h` · `96.280 kg`.

#### Conclusiones sobre `Campañas-Listado Campañas`

1. **Separación clara entre definición y ejecución**: cada fila distingue `Editar definición` (configuración de la campaña) de `Ver proyecto` (acceso a la ficha/proyecto o detalle operativo).
2. **Modelo multi-país y multi-finca**: aparecen fincas en `ES` y `PT`, con cultivos y variedades específicas (`Olivo · Picual`, `Almendro · Guara`, `Olivo · Cobrançosa`).
3. **Agrupación por Campaña Base**: la campaña base actúa como contenedor temporal/presupuestario (`Base 2027`, `Base 2028`) que agrupa campañas de distintos proyectos/cultivos.
4. **Estados explícitos y métricas agregadas en vivo**: soporta estados como `Planificada` y `En curso` (con textos vacíos semánticos como `sin actividad` o `sin cosecha aún` cuando no hay imputaciones).

---

### 2.2. `Campañas-Diario de cuadrilla` (`fig_1937`)

#### Estructura observada

- **Cabecera contextual de campaña**:
  - Botón `Volver` + `Editar definición`.
  - Título: `Olivar 2027` + badge `En curso` + `Campaña activa`.
  - Metadatos: `Campaña base 2027` · `Finca La Vega` (`ES`) · `01/10/2026 – 30/09/2027` · `Olivo · Picual` · `86,20 ha · 6 parcelas`.
- **Navegación interna por pestañas (6 secciones)**:
  1. `Diario de cuadrilla` *(activa)*
  2. `Cuadrillas` (`4`)
  3. `Parcelas` (`6`)
  4. `Producción y cosecha` (`8`)
  5. `Consumos de stock`
  6. `Balance económico`
- **Barra de título y acción**:
  - Título `Diario de cuadrilla` + botón `Imputar parte manual`.
- **Barra de filtros**:
  - `Vista`: selector segmentado `Por jornada` | `Por tarea`.
  - `Fechas`: rango (`28/10/2026 – 12/11/2026`).
  - `Cuadrilla`: `Todas`.
  - `Parcela`: `Todas`.
  - `Grupo de tarea`: `Todos (G1–G9)`.
  - `Estado`: `Todos`.
- **Tabla de jornadas**:
  - Columnas: `Fecha`, `Cuadrilla · manijero`, `Parcela`, `Tarea`, `Personas`, `Horas`, `Producto y dosis`, `Maquinaria · combustible`, `Estado`.
  - **Filas con detalle jerárquico (`↳ detalle`)**: una jornada puede agrupar varias tareas (ej. `Recolección · Acarreo` en `La Hoya` el `11/11/2026` con `11 + 18 ETT` personas y `214,0 h` se desglosa en `Recolección` `198,0 h` y `Acarreo a báscula` `16,0 h` con `Tractor JD 6120 + remolque · 38 L`).
  - **Recursos integrados en la misma fila**:
    - Mano de obra mixta: propio + ETT (ej. `9 + 14 ETT`, `11 + 18 ETT`).
    - Productos y dosis: `NPK 15-15-15` (`100 kg/ha · 2.210 kg`), `Oxicloruro de cobre 50 %` (`2,0 kg/ha · Reg. 18.345`).
    - Maquinaria y combustible: `Tractor + remolque · 41 L`, `Atomizador · 31 L`, `Riego · 120 m³`.
  - **Estados de jornada**: `Abierta`, `Cerrada`, `Validada`.
  - **Paginación**: `Mostrando 7 de 48 jornadas` (`Anterior` / `Siguiente`).

#### Conclusiones sobre `Campañas-Diario de cuadrilla`

1. **Arquitectura de detalle de campaña unificada**: este frame define la navegación completa de una campaña en 6 pestañas, de las cuales en `CRM V4` están diseñadas `Diario de cuadrilla` y `Cuadrillas` (quedando pendientes de diseño o en otras vistas: `Parcelas`, `Producción y cosecha`, `Consumos de stock`, `Balance económico`).
2. **Doble granularidad (`Por jornada` vs `Por tarea`)**: el diseño contempla que una misma jornada de cuadrilla pueda dividirse en múltiples sub-tareas (`↳ detalle`) con imputación independiente de horas, parcela y maquinaria.
3. **Flujo de aprobación en 3 estados**: `Abierta` → `Cerrada` → `Validada`, lo que implica reglas de negocio sobre quién puede editar/cerrar/validar partes y cuándo impactan en nómina/stock/contabilidad.
4. **Trazabilidad fitosanitaria y de consumos**: incluye número de registro (`Reg. 18.345`), dosis por hectárea y consumo de combustible/agua en el propio parte diario.

---

### 2.3. `Campañas- Cuadrillas` (`fig_1287`)

#### Estructura observada

- **Cabecera y pestañas**: idéntica a `Campañas-Diario de cuadrilla`, con la pestaña `Cuadrillas (4)` activa.
- **Tabla maestra de cuadrillas**:
  - Columnas: `Cuadrilla`, `Manijero`, `Operarios`, `Tareas intervenidas`, `Horas`, `Coste salarial`, `h/ha`, `€/ha`.
  - Filas:
    - `C-01 · Recolección 1` | `Antonio Ruiz` | `11 + 18 ETT` | `Recolección, Acarreo` | `1.062,0 h` | `14.920,40 €` | `20,2` | `283`
    - `C-02 · Recolección 2` | `Mª Carmen Pérez` | `9 + 14 ETT` | `Recolección` | `1.122,5 h` | `15.254,80 €` | `23,8` | `323`
    - `C-03 · Tratamientos` | `Joaquín Mena` | `4` | `Tratamiento fitosanitario, Abonado` | `218,0 h` | `3.870,60 €` | `2,5` | `45`
    - `C-04 · Riego y mantenimiento` | `Luis Barrios` | `5` | `Riego, Desbroce` | `282,0 h` | `4.058,35 €` | `4,6` | `66`
  - Fila resumen: `Total campaña` | `2.684,5 h` | `38.104,15 €` | `31,1 h/ha` | `442 €/ha`.
- **Panel de detalle de cuadrilla seleccionada (`Recolección 1 · C-01`)**:
  - Subtítulo: `Manijero: Antonio Ruiz · 21 jornadas en esta campaña`.
  - Enlace de navegación cruzada: `Ver sus jornadas en el diario`.
  - **4 tarjetas KPI**:
    1. `Horas totales`: `1.062,0 h` (`702,0 propias + 360,0 ETT`)
    2. `Coste salarial`: `14.920,40 €` (`10.312,40 propio + 4.608,00 ETT`)
    3. `Rendimiento`: `20,2 h/ha` (`283 €/ha · 52,70 ha trabajadas`)
    4. `Personas`: `29` (`11 propias + 18 ETT`)
  - **Sub-tabla `HORAS POR TAREA`**:
    - `Recolección`: `912,0 h` (`85,9 %`)
    - `Acarreo a báscula`: `150,0 h` (`14,1 %`)
  - **Sub-tabla `PERSONAL EXTERNO (ETT)`**:
    - `Agroempleo Sur ETT` | `Recolección` | `360,0 h` | `12,80 €/h` | `4.608,00 €`
  - **Sub-tabla `DESGLOSE POR TRABAJADOR` (Personal propio)**:
    - Columnas: `Trabajador`, `DNI` (enmascarado `•••• 417T`), `Categoría` (`Manijero`, `Peón agrícola`, `Tractorista`), `Contrato` (`Fijo`, `Fijo discontinuo`, `Eventual`), `H. ordinarias`, `H. extra`, `Total`, `kg/h` (rendimiento individual, `—` para manijero/tractorista).
    - Fila de totales: `Total personal propio · 11` | `664,0` | `38,0` | `702,0`.

#### Conclusiones sobre `Campañas- Cuadrillas`

1. **Patrón Master-Detail**: la tabla superior permite seleccionar una cuadrilla y el panel inferior muestra su radiografía completa sin salir de la pestaña.
2. **Navegación cruzada con el Diario**: el enlace `Ver sus jornadas en el diario` debe navegar a `Diario de cuadrilla` aplicando automáticamente el filtro de la cuadrilla seleccionada (`C-01`).
3. **Diferenciación contable Propio vs. ETT**: el sistema separa estrictamente horas y costes de personal propio (desglosado por trabajador, categoría, tipo de contrato y horas ordinarias/extra) frente a personal externo ETT (agregado por proveedor y tarifa horaria).
4. **Métricas de rendimiento por superficie y por trabajador**: combina ratios agronómicos (`h/ha`, `€/ha` sobre hectáreas trabajadas) con productividad individual en recolección (`kg/h`).

---

## 3. Conclusiones Transversales

1. **Cobertura de diseño en `CRM V4`**:
   - Están definidos con alto nivel de detalle el **Listado de Campañas**, el **Diario de Cuadrilla** y **Cuadrillas**.
   - Quedan **4 pestañas** referenciadas en la navegación interna sin frame propio en `CRM V4`: `Parcelas`, `Producción y cosecha`, `Consumos de stock` y `Balance económico`.
2. **Consistencia de datos entre vistas**:
   - Los totales coinciden entre frames: en `Olivar 2027`, el listado muestra `2.684,5 h` de mano de obra, exactamente igual que el `Total campaña` de la tabla de cuadrillas (`2.684,5 h`).
3. **Implicaciones técnicas para el CRM (Angular 21)**:
   - La ficha de campaña debe estructurarse con un layout contenedor (cabecera contextual + barra de pestañas con lazy routes) y vistas hijas independientes.
   - El `Diario de cuadrilla` requiere soporte de tabla jerárquica (filas expandibles), filtros combinados en URL/store y un modal/drawer para `Imputar parte manual`.
   - `Cuadrillas` requiere estado de selección de cuadrilla, tablas con agregaciones y enlace parametrizado hacia el diario.

---

## 4. Correspondencia con el Análisis Funcional (`.agents/workflows/af/00_index.md`)

El Análisis Funcional (`BLUUMI_LABOREBOX_CRM_2025_V2`) **no contempla aún** los conceptos nuevos introducidos en `CRM V4` (`Campaña base`, `Diario de cuadrilla`, `Imputar parte manual`, ni las pestañas `Producción y cosecha` / `Balance económico` dentro de la ficha de campaña). Sin embargo, los elementos de los 3 frames se mapean con los siguientes módulos del AF:

| Elemento en `CRM V4` (OpenPencil)                          | Documento AF correspondiente                                                                                                                                                  | Nivel de cobertura en el AF                                                                                                                                                              |
| :----------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Campañas (definición, proyecto, fincas/parcelas)** | [`04_entidades_proyectos.md`](../../.agents/workflows/af/04_entidades_proyectos.md) / [`05_fincas_sigpac_campos.md`](../../.agents/workflows/af/05_fincas_sigpac_campos.md) | **Parcial**: cubre proyectos, fincas y parcelas SIGPAC, pero no el concepto de `Campaña base` ni el listado agrupado de `fig_2450`.                                           |
| **Cuadrillas, Manijeros y Grupos de tareas (G1–G9)**  | [`08_tareas_cuadrillas.md`](../../.agents/workflows/af/08_tareas_cuadrillas.md)                                                                                              | **Alto**: define cuadrillas, manijero (`U4.1`), operarios y clasificación `G1–G9`. No incluye la vista analítica de costes (`h/ha`, `€/ha`, `kg/h`) de `fig_1287`. |
| **Personal externo (ETT)**                             | [`13_alta_empleados_externos.md`](../../.agents/workflows/af/13_alta_empleados_externos.md)                                                                                  | **Parcial**: cubre el alta masiva y aprobación de personal ETT, pero no su imputación por tarifa horaria en cuadrillas (`fig_1287`).                                           |
| **Consumos de stock, fitosanitarios y combustible**    | [`07_almacenes_depositos.md`](../../.agents/workflows/af/07_almacenes_depositos.md)                                                                                          | **Parcial**: cubre almacenes, depósitos y movimientos, pero no su integración en el `Diario de cuadrilla` (`fig_1937`).                                                      |
| **Balance económico / PyG**                           | [`12_pyg_configuracion_global.md`](../../.agents/workflows/af/12_pyg_configuracion_global.md)                                                                                | **Conceptual**: el AF define el módulo global de `PyG` y el Cuaderno de Campo, pero no la pestaña `Balance económico` por campaña.                                         |
| **Roles y permisos (Manijero U4.1, validación)**      | [`11_facturas_incidencias_admin.md`](../../.agents/workflows/af/11_facturas_incidencias_admin.md)                                                                            | **Parcial**: define `U4.1 – Manijero` (solo App), pero no el flujo `Abierta → Cerrada → Validada` del diario en CMS (`fig_1937`).                                         |

### Conclusión de la comparativa

`CRM V4` representa una **evolución funcional** respecto a `BLUUMI_LABOREBOX_CRM_2025_V2`: consolida bajo un único espacio de **Campaña** la operativa diaria (`Diario de cuadrilla`), el control laboral/económico (`Cuadrillas` con propio + ETT) y la analítica de costes, elementos que en el AF V2 estaban dispersos o sin definir a nivel de vista.

---

## 5. Conclusiones y Avisos (Control de Alcance)

1. **`Diario de cuadrilla` → Cuaderno de Campo (Matización y aviso de alcance):**

   - **Lógica validada:** El `Diario de cuadrilla` (`fig_1937`) actúa como compuerta previa de revisión/validación para que solo los datos confirmados alimenten el **Cuaderno de Campo** oficial (`12_pyg_configuracion_global.md`).
   - **Aviso PM:** La máquina de estados `Abierta → Cerrada → Validada` y la UI de validación en CRM **no están especificadas en el AF V2**; su implementación supone **alcance nuevo** a presupuestar/aprobar.
2. **Botón `Imputar parte manual` en `fig_1937` (Corrección a Parte de Incidencia):**

   - **Auditoría AF:** El alta manual de partes desde el CMS en el AF V2 existe únicamente para **Incidencias de campo** (`11_facturas_incidencias_admin.md`, L68–84: selección en mapa + formulario + `coste_estimado`).
   - **Origen del error:** En [`analisis_gestion_vs_definicion_campanas.md`](./analisis_gestion_vs_definicion_campanas.md) (L126) se produjo un error de interpretación al definir ese botón como registro de una labor, trasladándose así a `CRM V4`.
   - **Aviso PM / Diseño:** El botón `Imputar parte manual` de `fig_1937` debe **renombrarse y reconducirse a `Parte de incidencia` (o `Añadir incidencia`)**, alineándolo con el flujo de incidencias del AF V2.
3. **`Producción y cosecha` y `Balance económico` (Reutilización sin lógica nueva de dominio):**

   - **Decisión técnica:** Ambos módulos ya existen en el AF (`09_tickets_almendra_aceituna.md`, `10_tickets_cereal_otros_liquidaciones.md` y `12_pyg_configuracion_global.md`).
   - **Directriz de arquitectura:** Se implementarán como **componentes totalmente aislados y reutilizables** (siendo exactamente el mismo componente utilizado en **PyG** y **Analítica**), conectados a un **store global (`ngrx/signals`)** que admita filtros internos por campaña/proyecto.
4. **Pestañas sin diseño en `CRM V4`:**

   - En `fig_1937` / `fig_1287` figuran las pestañas `Parcelas`, `Producción y cosecha`, `Consumos de stock` y `Balance económico`, pero **no tienen frame propio en `CRM V4`**. Se requiere confirmación del PM/Diseño sobre su diseño visual antes de maquetarlas.
