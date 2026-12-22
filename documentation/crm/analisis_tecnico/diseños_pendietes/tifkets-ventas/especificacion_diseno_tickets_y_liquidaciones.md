# Especificación de Diseño UI/UX — Cultivos Operativos, Tickets de Cosecha y Liquidaciones (`CRM V4`)

> **Destinatario:** Diseño UI/UX (`CRM V4` en Figma)  
> **Prototipo de referencia (Pantallas de Muestra interactivas):** [`prototipo_tickets_liquidaciones.html`](prototipo_tickets_liquidaciones.html) — *Abrir en navegador; incluye datos mock, flujo completo navegable y ayuda contextual (`?`) en cada pantalla y campo explicando origen de datos y repercusión en otros procesos.*  
> **Alcance funcional:** [`AF 09`](../../af/09_tickets_almendra_aceituna.md) · [`AF 10`](../../af/10_tickets_cereal_otros_liquidaciones.md) · [`arquitectura_cultivos_oficiales_vs_operativos.md`](arquitectura_cultivos_oficiales_vs_operativos.md) · [`analisis_impacto.md`](../../../../contratos/cuaderno_campo/analisis_impacto.md)  
> **Principio rector:** **Cero hardcoding por cultivo.** Toda la UI de Tickets, Análisis 24h y Precio en Detalle se renderiza dinámicamente desde **Cultivos Operativos (`app_crops`)** y **Variedades (`app_crop_varieties`)**. *(No se incluye campo `DAT` por no estar exigido por el cliente).*

---

## 1. Visión General del Flujo

```mermaid
flowchart TD
    CFG["0. Configuracion Global -> Cultivos (app_crops + app_crop_varieties)<br/>Hereda crop_types/varieties oficial + define Analisis, Categorias y Overrides"] --> A["1. Alta de Ticket (/tickets/new)<br/>Pesaje bascula + Portes 104 + Validacion Plazo Seguridad"]
    A --> B{"Tiene analisis requerido?"}
    B -- "No" --> C["PENDIENTE DE ANALISIS"]
    C --> D["Completar analisis en /tickets/:id"]
    D --> E["LISTO PARA LIQUIDAR"]
    B -- "Si" --> E
    E --> F["Seleccion en lote (/tickets) — Mismo app_crop"]
    F --> G["Wizard Liquidacion (2 pasos)<br/>Precio global o categorias dinamicas + Sociedad + Factura"]
    G --> H["LIQUIDADO -> /liquidations/:id"]
    H --> I{"Acierto de precio?"}
    I -- "Sin factura acierto" --> J["Editar precios/sociedad en /liquidations/:id"]
    H --> K{"Editar ticket liquidado?"}
    K -- "Si" --> L["Desagrupa liquidacion -> vuelve a LISTO PARA LIQUIDAR"]
```

---

## 2. Estados Visuales y Reglas Transversales

| Estado | Cuándo aplica | Color sugerido | Regla UX |
| :--- | :--- | :--- | :--- |
| **`PENDIENTE DE ANÁLISIS`** | Faltan campos marcados como `required` (en `app_crops` o en el override de su `app_crop_variety`) | Ámbar / Naranja | Checkbox de liquidación deshabilitado |
| **`LISTO PARA LIQUIDAR`** | Todos los campos obligatorios de análisis completados | Azul / Info | Seleccionable para liquidar en lote |
| **`LIQUIDADO`** | Incluido en una liquidación | Verde | Editar muestra aviso de desagrupación |
| **`ANULADO`** *(Soft Delete)* | Baja lógica con motivo obligatorio (auditoría 3 años) | Gris / Rojo suave | Nunca se borra físicamente; visible con filtro |

---

## 3. Pantallas a Diseñar en `CRM V4` (Referencia a Muestra Interactiva)

### 3.1. Pantalla 0: Configuración de Cultivos Operativos (`/settings/crops` y `/settings/crops/:id`)
- **Pantalla de muestra:** En [`prototipo_tickets_liquidaciones.html`](prototipo_tickets_liquidaciones.html), menú lateral → **`Cultivos Operativos`**.
- **Objetivo:** Parametrizar cualquier número de cultivos comerciales (escalable a 100+ cultivos) mediante patrón **Listado filtrable → Ficha de Cultivo**, heredando los códigos oficiales (`crop_types` / `crop_varieties`, SIEX/EPPO) para Cuaderno de Campo y PAC.
- **Estructura UI:**
  - **Listado (`/settings/crops`):** Tabla con buscador (por nombre, código SIEX o EPPO), modo de liquidación, cuenta PYG, contadores y botón `Configurar`.
  - **Ficha (`/settings/crops/:id`) dividida en 4 sub-tabs:**
    1. *General y Herencia SIEX:* Nombre operativo, selector de Cultivo oficial heredado (`SIEX`/`EPPO`), selector de Modo de liquidación (`WEIGHT_DIRECT`, `OIL_YIELD`, `CATEGORY_SPLIT`) y Cuenta PYG.
    2. *Análisis 24h Común (`app_crop_quality_fields`):* Campos base heredados por todas las variedades.
    3. *Categorías Comunes (`app_crop_liquidation_categories`):* Categorías base heredadas por todas las variedades.
    4. *Detalle por Variedad (`app_crop_varieties` — Master-Detail):* Lista de variedades a la izquierda + ficha derecha mostrando el desglose completo (`Heredado del cultivo` vs `Propio de la variedad`) tanto de **Análisis 24h** (ej. `RD 1615/2010`) como de **Categorías Liquidables**, con edición inline y diálogos propios.

### 3.2. Pantalla 1: Listado Global de Tickets (`/tickets`)
- **Pantalla de muestra:** En [`prototipo_tickets_liquidaciones.html`](prototipo_tickets_liquidaciones.html), menú lateral → **`Tickets de Cosecha`**. *(La vista `Campañas - Tickets` `12513:7950` ya existente en `CRM V4` enlaza aquí para operar/liquidar).*
- **Bloques y requisitos UI:**
  1. **Cabecera de totales (KPI strip estilo Excel):** `Kg Finca`, `Kg Entrada Sucia`, `Kg Ticket (Base)` e `Importe Liquidado`, recalculados en tiempo real según filtros o filas seleccionadas.
  2. **Barra de filtros escalable y selector de columnas (`⚙ Columnas`):** Buscador, **Selector/Autocomplete de Cultivo (`Todos los cultivos` o un `app_crop` concreto — nunca tabs horizontales para soportar N cultivos)**, Proyecto, Cliente, Estado y toggle `Mostrar anulados`; acciones `Exportar Excel / PDF` y `+ Nuevo Ticket`.
  4. **Subtotales por columna y barra flotante de selección:** Fila fija de subtotales debajo de la cabecera de tabla. Al seleccionar filas, barra flotante con:
     - **`Anular (Soft Delete)`:** abre modal solicitando motivo obligatorio (sin borrado físico).
     - **`Liquidar seleccionados`:** bloqueado con mensaje explicativo si hay tickets `PENDIENTE` o de distinto `app_crop`.

### 3.3. Pantalla 2: Alta / Edición de Ticket (`/tickets/new` y `/tickets/:id`)
- **Pantalla de muestra:** En [`prototipo_tickets_liquidaciones.html`](prototipo_tickets_liquidaciones.html), botón **`+ Nuevo Ticket`** o **`Abrir`** en cualquier fila.
- **Bloques y requisitos UI:**
  1. **Pestañas de ficha:** `[Datos y Análisis]` y `[Historial / Auditoría]` (registro inmutable de creación, análisis, liquidación, desagrupación y anulación).
  2. **Banners de alerta:**
     - *Rojo bloqueante (Cuaderno de Campo):* si algún **Porte `104`** vinculado pertenece a una parcela con **plazo de seguridad fitosanitario activo** en la fecha del ticket (ej. Porte `P-409` en el prototipo).
     - *Ámbar informativo:* si el ticket está `LIQUIDADO`, advierte que guardar cambios **desagrupará su liquidación**.
  3. **Bloque 1 — Contexto y Cultivo:** Proyecto, Finca, Cliente, Sociedad *(opcional)*, Cultivo Operativo (`app_crop`), Variedad (`app_crop_variety`), Fecha, Nº Ticket y Observaciones.
  4. **Bloque 2 — Pesajes y Portes `104`:** `Kg Finca`, `Kg Entrada Sucia`, `Kg Ticket` y checkboxes de **Portes `104`** de esa finca (para repartir ingresos a parcelas y Entes Administrativos en el PYG).
  5. **Bloque 3 — Análisis Posterior 24h (Dinámico):** Fusiona y renderiza automáticamente `Campos del Cultivo` + `Campos propios de la Variedad` seleccionada (probado en vivo cambiando entre *Trigo duro* y *Trigo blando* en el prototipo), más el desglose por categorías liquidables si el cultivo usa `CATEGORY_SPLIT`.

### 3.4. Pantalla 3 (Wizard Modal): Liquidación de Tickets
- **Pantalla de muestra:** En [`prototipo_tickets_liquidaciones.html`](prototipo_tickets_liquidaciones.html), seleccionar tickets en estado `Listo` del mismo cultivo → **`Liquidar seleccionados`**.
- **Pasos:**
  1. **Paso 1 — Parámetros:** Precio base `€/Kg` (4 decimales), `€/Kg Rechazadas` (si existe categoría de destrío), Sociedad (cambio masivo opcional), Nº Factura (opcional) y checkbox **`Asignar precio en detalle`** (despliega dinámicamente las categorías de `app_crop_liquidation_categories` con etiquetas legibles).
  2. **Paso 2 — Previsualización y Resumen:** Tabla por ticket con subtotal estimado; si `settlement_mode == OIL_YIELD` (*Olivar Aceite*), tarjeta resumen con `Kg Aceite`, `Kg Aceituna` y `Acidez Media Ponderada`.

### 3.5. Pantallas 4 y 5: Liquidaciones Realizadas (`/liquidations` y `/liquidations/:id`)
- **Pantallas de muestra:** En [`prototipo_tickets_liquidaciones.html`](prototipo_tickets_liquidaciones.html), menú lateral → **`Liquidaciones`** y botón **`Detalle`**.
- **Requisitos UI:**
  - **Listado (`/liquidations`):** Cabecera KPI, filtros (Proyecto, Acierto `Con/Sin factura acierto`), columna `Tickets` enlazada a `/tickets` filtrado por esa liquidación y columna `Fact. Acierto`.
  - **Detalle (`/liquidations/:id`):** Pestañas `[Detalle Económico y Tickets]` y `[Historial / Auditoría]`, servicios de cliente aplicados (`app_crop_service_concepts`), documentación separada y botón **`Editar / Acierto de Precio`** (deshabilitado automáticamente cuando ya existe `Nº Factura acierto de precio`).
