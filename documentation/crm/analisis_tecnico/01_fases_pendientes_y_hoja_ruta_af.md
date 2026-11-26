# Hoja de Ruta y Fases Pendientes de Desarrollo (Alineación AF)

> **Tipo de Documento:** Planificación Arquitectónica y Hoja de Ruta de Módulos Pendientes  
> **Ubicación:** `documentation/analisis_tecnico/01_fases_pendientes_y_hoja_ruta_af.md`  
> **Fecha de Actualización:** Noviembre 2026  
> **Referencia Funcional:** `.agents/workflows/af/` (Módulos 01 a 13)

---

## 1. Visión Estratégica y Orden de Dependencias

Para evitar bloqueos y retrabajos en base de datos y contratos API, el avance debe seguir un orden estrictamente causal:

```mermaid
flowchart TD
    M_CORE["1. Sujetos, Entes y Contratos (AF 02, 03, 04)<br/>[Estructura Jurídica y Laboral Base]"] --> M_AGRO["2. Fincas, SIGPAC y Campañas (AF 04, 05)<br/>[Base Territorial y Ciclo Productivo]"]
    M_AGRO --> M_RECURSOS["3. Activos, Almacenes y Cuadrillas (AF 06, 07, 08)<br/>[Inventario, SIEX, Flota y Personal Operativo]"]
    M_RECURSOS --> M_OPERATIVA["4. Partes de Trabajo, Asistencia y Cosecha (AF 08, 09, 10)<br/>[Operativa Diaria en App y CRM]"]
    M_OPERATIVA --> M_LIQUIDAC["5. Liquidaciones, Facturación y Albaranes (AF 10, 11)<br/>[Cierre Económico y Regularización]"]
    M_LIQUIDAC --> M_GLOBAL["6. PYG, Cuaderno de Campo y ETT Landing (AF 12, 13)<br/>[Explotación Financiera, Normativa y Portales]"]
```

---

## 2. Detalle de Fases Pendientes por Módulo AF

---

### 🟢 Bloque A: Núcleo Jurídico, Laboral y Proyectos (Fase Inmediata)

#### 1. Consolidación de Sujetos, Empleados y Contratos ([AF 02](./../../.agents/workflows/af/02_sujetos_empleados.md))
- **Objetivo:** Completar el ciclo de vida del sujeto único multi-rol y su relación contractual con la empresa o proveedor.
- **Estado Actual:**
  - Base de datos (`subjects`, `subject_roles`, `contracts`) y Swagger 100% especificados.
  - Soporte de alta rápida en campo (`POST /api/workers/quick-create`) y reconciliación de DNI duplicado (*Merge & Attach*) diseñados.
- **Tareas Pendientes:**
  1. **Frontend CRM:** Finalizar la pantalla de edición de sujetos (`/subjects/:id`) con los campos de Seguridad Social (NUS), IBAN verificado y selector dinámico de tipos de contrato/suspensión.
  2. **Subida Polimórfica de Documentación:** Vincular la subida de contratos escaneados, DNI y carnés de conducir a la tabla `files` mediante el componente `as-file-uploader`.
  3. **App Móvil:** Integrar el consumo de `subjects` locales en Drift y la sincronización del estado `hr_validation_status`.

#### 2. Proveedores, Tarifas y Clientes ([AF 03](./../../.agents/workflows/af/03_sujetos_proveedores_clientes.md))
- **Objetivo:** Gestión de empresas proveedoras (insumos, maquinaria, ETTs) y clientes comerciales con sus respectivas tarifas pactadas.
- **Tareas Pendientes:**
  1. **Frontend CRM:** Pantalla de configuración de tarifas comerciales de compra/venta clasificadas por cultivo (Almendro, Olivar Aceite, Olivar Mesa, Cereal).
  2. **Histórico Documental:** Almacenamiento de certificados de estar al corriente de pagos en SS y Hacienda para proveedores de servicios externos.

#### 3. Proyectos y Cartografía SIGPAC ([AF 04](./../../.agents/workflows/af/04_entidades_proyectos.md) y [AF 05](./../../.agents/workflows/af/05_fincas_sigpac_campos.md))
- **Objetivo:** Wizard de creación de proyectos en 7 etapas y delimitación cartográfica de fincas, recintos y parcelas.
- **Tareas Pendientes:**
  1. **Frontend CRM (Editor de Campañas):** Finalizar el wizard de creación secuencial de proyectos y la asignación del Ente Administrativo titular.
  2. **Visor Cartográfico (Mapas):**
     - Integración del visor Leaflet/OpenLayers con la capa WFS/WMS de SIGPAC (España) y la API de IFAP (Portugal).
     - Herramienta de dibujo de polígonos para parcelas agrícolas y asignación de cultivos/variedades.
     - Superposición de la capa de riego (sectores, hidrantes, tuberías maestras).

---

### 🟡 Bloque B: Recursos e Inventario Operativo (Fase Media)

#### 4. Activos, Amortizaciones y Tenencia de Flota ([AF 06](./../../.agents/workflows/af/06_campanas_activos.md))
- **Objetivo:** Control patrimonial de maquinaria, aperos y vehículos, diferenciando activos fijos de proyectos vs flota global.
- **Tareas Pendientes:**
  1. **Ente Administrativo Global:** Implementar en configuración del sistema el selector de la *Empresa Gestora Matriz*. Sus activos (`project_id = null`) constituirán la flota central compartida disponible para todos los proyectos.
  2. **Cálculo de Amortización:** Formulario en CRM para vida útil, valor de adquisición, valor residual y cuota de amortización contable periódica.
  3. **Control de Pólizas:** Sistema de alertas preventivas para caducidad de ITVs y seguros de maquinaria.

#### 5. Almacenes, Control de Stock y Normativa SIEX ([AF 07](./../../.agents/workflows/af/07_almacenes_depositos.md))
- **Objetivo:** Trazabilidad integral de productos químicos fitosanitarios, fertilizantes, gasoil y agua.
- **Tareas Pendientes:**
  1. **Módulo de Fitosanitarios (SIEX/ROPO):**
     - Validación de número de registro fitosanitario obligatorio según normativa MAPA.
     - Registro de materias activas, plazos de seguridad y dosificaciones máximas permitidas.
  2. **Depósitos y Silos:** Pantalla de control de niveles para depósitos de gasoil (con contador de litros en repostajes) y tanques de fertilización.
  3. **Albaranes de Entrada y Consumo:** Flujo de imputación de salida de almacén asociado a partes de trabajo diarios.

#### 6. Cuadrillas, Asistencia y Pasar Lista ([AF 08](./../../.agents/workflows/af/08_tareas_cuadrillas.md))
- **Objetivo:** Pasar lista diario en campo y gestión transaccional de cuadrillas.
- **Tareas Pendientes:**
  1. **App Móvil (Fase 3 del Plan de Integración):**
     - Implementar nuevo `CrewDiaryCubit` con persistencia en Drift SQLite (siguiendo el [Protocolo de Barrido](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/protocolo_barrido_y_migracion_cubits.md)).
     - Flujo de pasar lista con detección de biometría/escáner facial asistido.
     - Smart Clone de la plantilla del día anterior (`GET /api/campaigns/{id}/crews/{id}/daily/{date}`).
     - Gestión de altas rápidas de operarios sin foto en 30s (`POST /api/workers/quick-create`).
  2. **Frontend CRM:** Vista en calendario de cuadrillas activas por proyecto y consolidación de horas imputadas.

---

### 🔴 Bloque C: Cosecha, Liquidación y Cierre Financiero (Fase Avanzada)

#### 7. Módulo de Tickets de Cosecha ([AF 09](./../../.agents/workflows/af/09_tickets_almendra_aceituna.md) y [AF 10](./../../.agents/workflows/af/10_tickets_cereal_otros_liquidaciones.md))
- **Objetivo:** Recepción y pesaje de cosecha en tiempo real con parámetros de calidad específicos por cultivo.
- **Tareas Pendientes:**
  1. **Especificación DB y Swagger:**
     - Tablas `harvest_tickets`, `ticket_qualities` y `ticket_weighings` en `database_schema.dbml`.
     - Endpoints para pesaje en báscula de finca vs báscula de almazara/fábrica.
  2. **Parámetros Técnicos por Cultivo:**
     - **Almendra:** Porcentajes de escandallo, humedad, rendimiento cáscara/pepita, grano defectuoso y calibrado.
     - **Aceituna:** Rendimiento graso sobre húmedo/seco, acidez, destino (aceite vs mesa).
     - **Cereal y Oleaginosas:** Humedad, impurezas y peso específico.
  3. **Frontend CRM & App Móvil:** Interfaz de expedición de tickets de báscula con generación de documento de transporte.

> [!IMPORTANT]
> **Trazabilidad obligatoria Ticket ↔ Portes de Campo (`is_fillings` / `104`) para PYG por Entidad Administrativa:**
> En el AF original los Tickets solo llegan a nivel de `Finca + Cultivo + Variedad`, mientras que una misma finca puede agrupar varias `layer_parcel_crops` y recintos `sigpac_plots` pertenecientes a **distintas Entidades Administrativas** (`entity_id`). Al diseñar `harvest_tickets` y su formulario en CRM:
> 1. **Incluir selector de portes `is_fillings` pendientes de ticket** (`task_logs` de tipo `104` / carga de remolques filtrados por Finca/Variedad, vía tabla pivote `ticket_task_logs`).
> 2. **Reparto determinista:** Al vincular 1 o N portes al Ticket, los kilos e ingresos liquidados se reparten proporcionalmente según el `allocated_percentage` de `task_log_plots` hasta cada `layer_parcel_crop`, bajando automáticamente por solape (`layer_parcel_crop_sigpac_plots`) a `sigpac_plots` y `administrative_entities` (`entity_id`), y marcando los portes como ya asignados a ticket.
> 3. **Respaldo:** Permitir crear el Ticket pendiente de vincular portes o con reparto manual a `layer_parcel_crops` si el Ticket llega antes que el parte de campo. *(Ver estudio en [`documentation/app/tasks/flujo_y_modelo_imputacion_tareas.md`](../../app/tasks/flujo_y_modelo_imputacion_tareas.md)).*

#### 8. Motor de Liquidaciones de Cosecha ([AF 10](./../../.agents/workflows/af/10_tickets_cereal_otros_liquidaciones.md))
- **Objetivo:** Proceso completo de cálculo económico y fijación de precios sobre los tickets emitidos.
- **Tareas Pendientes:**
  1. **Diseño de Interfaz:** Pantalla "Generador de Liquidaciones" para agrupar tickets por cliente/almazara, aplicar deducciones por merma, servicios de maquila/industria y acierto de precio final.
  2. **Histórico de Liquidaciones:** Módulo de consulta y generación del PDF de liquidación vinculable a factura proforma.

#### 9. Facturación, Albaranes e Incidencias Administrativas ([AF 11](./../../.agents/workflows/af/11_facturas_incidencias_admin.md))
- **Objetivo:** Circuito administrativo de compras/gastos y gestión de incidencias de campo con coste económico.
- **Tareas Pendientes:**
  1. **Conciliación Albarán-Factura:** Drag & Drop de albaranes de proveedores para su conversión agrupada en factura contable.
  2. **Incidencias con Repercusión Contable:** Tipificación de roturas de maquinaria, daños en cultivo o pérdidas de producto, con imputación automática al centro de coste correspondiente.

#### 10. PYG, Cuaderno de Campo y Landing ETT ([AF 12](./../../.agents/workflows/af/12_pyg_configuracion_global.md) y [AF 13](./../../.agents/workflows/af/13_alta_empleados_externos.md))
- **Objetivo:** Explotación analítica global del negocio y cumplimiento legal.
- **Tareas Pendientes:**
  1. **Módulo PYG (Pérdidas y Ganancias):** Cálculo automático de ingresos por venta de cosecha vs costes operativos (mano de obra, maquinaria, fitosanitarios, amortizaciones y gastos generales), con desagregación por Proyecto, Parcela y Campaña.
  2. **Cuaderno de Explotación Agrícola:** Generación del informe normativo oficial según el formato reglamentario exigido por la Consejería de Agricultura / MAPA.
  3. **Portal Landing ETTs:** Interfaz web simplificada para que empresas de trabajo temporal carguen masivamente las cuadrillas externas antes de su llegada a campo.

---

## 3. Matriz de Prioridades de Ejecución Inmediata

| Prioridad | Tarea / Módulo | Capa Principal | Documento de Especificación |
| :---: | :--- | :--- | :--- |
| **P1** | **Fase 3 App Móvil: Cuadrillas y Asistencia** (Nuevo Cubit Drift) | Flutter (`agrogenil-app`) | [`protocolo_barrido_y_migracion_cubits.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/protocolo_barrido_y_migracion_cubits.md) |
| **P2** | **Frontend CRM: Módulo de Sujetos y Contratación** | Angular 21 (`src/app/`) | 📁 [`contratacion/`](file:///d:/program/node/laborebox/documentation/contratacion/) |
| **P3** | **Frontend CRM: Almacenes Fitosanitarios y SIEX** | Angular 21 (`src/app/`) | 📁 [`almacenes_productos_fitosanitarios/`](file:///d:/program/node/laborebox/documentation/almacenes_productos_fitosanitarios/) |
| **P4** | **Backend & DB: Módulo de Tickets de Cosecha y Básculas** | DBML & Swagger | [AF 09](./../../.agents/workflows/af/09_tickets_almendra_aceituna.md) & [AF 10](./../../.agents/workflows/af/10_tickets_cereal_otros_liquidaciones.md) |
| **P5** | **Frontend CRM: Visor Cartográfico SIGPAC/IFAP** | Angular 21 (`src/app/`) | 📁 [`mapas/`](file:///d:/program/node/laborebox/documentation/mapas/) |

