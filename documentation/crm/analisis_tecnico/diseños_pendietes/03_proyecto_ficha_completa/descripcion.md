# 03. Proyecto — Ficha Completa (`/projects/:id`)

- **Ruta funcional:** `Proyectos → Ficha de Proyecto (/projects/:id)`
- **Alcance funcional:** `AF 03` · `AF 04` · `AF 07` · `AF 08` · `AF 11`
- **Barra completa unificada de Proyecto:**
  - **Existentes (solo referencia visual):** `Ficha General`, `Proveedores`, `Recursos / Activos`, `Albaranes` *(diseñada en `CRM V4` `12289:11433`)*
  - **Modificadas con nuevas acciones / drill-down:** `Campañas (+ Ver tareas)`, `Almacenes (+ Detalle 2 pestañas)`, `Depósitos (+ Detalle 2 pestañas)`
  - **Nuevas pestañas a diseñar:** `Entes Administrativos`, `Cuadrillas`, `Clientes`, `Facturas`

---

## 1. `Campañas` → Modal `Ver tareas` (`AF 04`, `AF 08`)
- **Flujo paso a paso:**
  1. En la tabla de `Campañas` del proyecto, el usuario pulsa **`Ver tareas`** en la fila de la campaña deseada.
  2. Se abre un modal de solo lectura con las subtareas autorizadas en esa campaña (`layer_parcel_crop_tasks` y `layer_parcel_irrigation_tasks`).
  3. El usuario filtra por grupo (`G1`–`G9`) o busca por nombre de tarea / parcela.
  4. Si necesita añadir o quitar tareas, pulsa el enlace directo al editor de campaña (`/projects/:id/campaigns/:campaignId`).
- **Repercusión:** Las tareas habilitadas aquí son exactamente las que pueden imputarse desde la **App Móvil** y en **Campaña → Diario de cuadrilla**.

---

## 2. `Almacenes` y `Depósitos` → Drill-down a Pantalla Detalle (`AF 07`)
- **Flujo paso a paso:**
  1. Desde `Proyecto → Almacenes` o `Proyecto → Depósitos`, el usuario pulsa **`Ver`** sobre un registro.
  2. Se navega a la sub-ruta dedicada (`/projects/:id/warehouses/:wid` o `/projects/:id/tanks/:tid`), **ocultando la barra de pestañas de Proyecto** para evitar pestañas anidadas y mostrando **breadcrumb** + **`← Volver a Almacenes / Depósitos`** (restaura `?tab=warehouses` o `?tab=tanks`).
  3. **Tab 1 (`Datos generales y Stock` / `Datos generales y Nivel`):** permite editar datos generales; en Almacén muestra `+ Añadir producto` y la tabla de stock con doble medida (envases + stock neto base), `Lote` y `Caducidad`; en Depósito muestra la barra visual de nivel `%` y valoración.
  4. **Tab 2 (`Movimientos` — libro mayor `stock_movements`):** permite filtrar por operación (`Entrada`, `Salida`, `Ajuste`), origen (`Albarán`, `Tarea`, `Manual`) y buscador; registrar **`+ Nuevo ajuste manual`** con motivo obligatorio; y al administrador pulsar **`Validar ajuste`** sobre regularizaciones del encargado.
- **Repercusión:** Trazabilidad 1:1 de entradas por albarán, salidas por parte/tratamiento (`G5`/`G6`/repostaje) y ajustes manuales sobre el inventario y el coste medio en **PYG**.

---

## 3. `Entes Administrativos` (`NUEVA` — `AF 04`)
- **Flujo paso a paso:**
  1. Muestra los Entes Administrativos titulares del proyecto y el nº de parcelas SIGPAC asociadas a cada uno.
  2. Al pulsar **`+ Vincular / Nuevo Ente`**, el modal filtra **exclusivamente entes libres** sin proyecto asignado (regla 1:N: un ente solo puede pertenecer a un proyecto).
  3. Al vincular (o crear), el ente queda disponible inmediatamente para asignación en SIGPAC, contratos y facturación; `Desvincular` solo se permite si no tiene dependencias bloqueantes.
- **Repercusión:** Determina las sociedades facturadoras y el reparto porcentual de ingresos/costes por recinto SIGPAC en **PYG Global**.

---

## 4. `Cuadrillas` (`NUEVA — CRUD CMS` — `AF 08`)
- **Flujo paso a paso:**
  1. Lista todas las cuadrillas permanentes del proyecto (`crews.project_id`, no ligadas a campañas), incluyendo las creadas desde la App Móvil.
  2. Al pulsar **`+ Nueva cuadrilla`** o **`Ver / Editar`**, el modal genera el `Código automático`, permite nombrar la cuadrilla, elegir `Manijero *` y marcar operarios.
  3. **Validación estricta:** un trabajador ya asignado a otra cuadrilla activa aparece bloqueado (máximo 1 cuadrilla activa por trabajador).
  4. Si falta un operario, **`+ Alta rápida de trabajador`** lo crea y asigna al instante; la tabla inferior muestra `Operario`, `Puesto`, `Fecha asignación` y **`Quitar`**, registrando todo en **Historial de modificaciones**.
- **Repercusión:** Se sincroniza con la **App Móvil** (`Pasar lista` y `Diario de cuadrillas`) y alimenta el seguimiento de horas/costes en **Campaña → Cuadrillas**.

---

## 5. `Clientes` y Tarifas Comerciales (`NUEVA` — `AF 03`, `AF 04`)
- **Flujo paso a paso (simétrico a `Proyecto → Proveedores`):**
  1. Lista los clientes vinculados al proyecto, su Ente facturador, tarifas activas y saldo.
  2. Al pulsar **`+ Añadir cliente / tarifa`** o **`Configurar tarifas`**, el usuario selecciona `Cliente *`, `Cultivo *` (desde **Cultivos Operativos** `app_crop_service_concepts`), `Variedad` y vigencia (`Fecha inicio *`, `Fecha fin` opcional).
  3. El formulario renderiza dinámicamente los parámetros del cultivo:
     - **Almendro:** `Descapotado`, `Secado`, `Pre-secado` (3 decimales).
     - **Olivar (Aceite):** `Maquila (%)` (2 dec.) + **3 rangos editables de Acidez** (`Desde–Hasta` 2 dec.) con selector de tipo único sin repetir (`AOVE`, `Aceite Virgen`, `Aceite Lampante`).
     - **Olivar (Mesa):** `Maquila (%)` (2 dec.) + `Calibre medio` (**solo informativo**: `Uds/kg Calibre` y `Perdigón`).
     - **Cereal:** `Maquila (%)` (2 dec.).
- **Repercusión:** Al liquidar tickets en **Liquidaciones / Acierto de Precio**, el sistema aplica automáticamente estas tarifas vigentes.

---

## 6. `Facturas` (`NUEVA` — `AF 11`)
- **Flujo paso a paso:**
  1. Muestra KPIs (`Total Facturado`, `Pendiente pago`, `Pagado`, `Vencido`) y el listado de facturas del proyecto.
  2. Al pulsar **`+ Nueva factura`**, el usuario arrastra el **PDF** escaneado (Drag & Drop), selecciona `Proveedor *`, **`Ente Administrativo *`** *(regla V2: la sociedad se elige al facturar, nunca en el albarán)*, `Finca` *(opcional)*, `Nº Factura *`, `Fecha emisión *`, `Visado` y `Estado de pago`.
  3. Asocia **albaranes pendientes** del proveedor (o crea uno al vuelo con **`+ Alta rápida de albarán`**) cargando sus líneas automáticamente.
  4. En la tabla editable de líneas puede añadir líneas positivas, **líneas en negativo** (consumos internos del proveedor, ej. gasoil) e IVA por línea, recalculando Base, IVA y Total en vivo.
- **Repercusión:** Marca los albaranes como facturados, actualiza el `Saldo (DL)` del proveedor e imputa el gasto al proyecto/ente en **PYG Global**.
