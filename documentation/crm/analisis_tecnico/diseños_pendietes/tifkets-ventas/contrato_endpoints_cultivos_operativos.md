# Contrato de Endpoints REST — Cultivos Operativos y Motor de Fórmulas (`api_2026`)

> **Estado:** Contrato funcional y técnico listo para implementar en `api_2026` y consumir desde `laborebox-crm`.  
> **Modelo de datos asociado:** [`modelo_bd_cultivos_operativos_y_formulas.md`](modelo_bd_cultivos_operativos_y_formulas.md)  
> **Convenciones verificadas en `api_2026`:** rutas bajo `/api`, middleware `auth:api`, listados paginados con `POST .../list`, desplegables con `GET .../simple-list`, actualizaciones parciales con `PATCH .../{id}` y sobre estándar `{ "error": false, "message": "...", "data": ... }`.

---

## 0. Convenciones Globales

- **Autenticación:** Todas las rutas requieren `Authorization: Bearer <token>` (`auth:api`).
- **Formato de respuesta estándar:**
```json
{
  "error": false,
  "message": "OK",
  "data": {}
}
```
- **Códigos HTTP:**
  - `200 OK` (consultas, listados, `PATCH`, `simulate`)
  - `201 Created` (`POST` de alta o clonado)
  - `404 Not Found` (recurso inexistente)
  - `409 Conflict` (clave duplicada o intento de borrado/desactivación conflictiva)
  - `422 Unprocessable Entity` (regla de negocio o validación fallida: campo inmutable, incompatibilidad de fórmula, referencia circular, país distinto)
- **Borrado lógico:** Ningún registro en uso se elimina físicamente; se desactiva con `PATCH .../{id}` enviando `{ "is_active": false }`.

---

## 1. Bloque 0 — Catálogos de Apoyo (Capa 1 Existente + Motor)

| Método y Ruta | Estado | Parámetros Query | Uso |
| :--- | :--- | :--- | :--- |
| `GET /api/crops/type/simple-list` | **Ya existe** | `?country_code=es&search=oliv` | Desplegable de **Cultivo Oficial** al crear un Cultivo Operativo |
| `GET /api/crops/variety/simple-list/{cropTypeId}` | **Ya existe** | `?search=pic` | Buscador del modal **+ Activar Variedad** en Pestaña 6 |
| `GET /api/calculation-formulas/system-fields` | **Nuevo** | — | Panel derecho del Constructor de Fórmulas (campos base del sistema y operadores permitidos) |

### Respuesta `GET /api/calculation-formulas/system-fields`
```json
{
  "error": false,
  "message": "OK",
  "data": {
    "system_fields": [
      { "key": "kg_finca", "label": "Kg Finca", "group": "system" },
      { "key": "kg_entrada", "label": "Kg Entrada Sucia", "group": "system" },
      { "key": "kg_ticket", "label": "Kg Ticket", "group": "system" },
      { "key": "price_base", "label": "Precio Base (€/Kg)", "group": "system" },
      { "key": "price_rejected", "label": "Precio Rechazadas (€/Kg)", "group": "system" },
      { "key": "cat_kg", "label": "Categoría: Kg", "group": "system" },
      { "key": "cat_price", "label": "Categoría: Precio (€/Kg)", "group": "system" },
      { "key": "client_rate", "label": "Tarifa Cliente (Valor servicio)", "group": "system" }
    ],
    "operators": ["+", "-", "*", "/", "(", ")", ",", "SUM(", "MEDIA_POND(", "TRAMO("]
  }
}
```

---

## 2. Bloque 1 — Fórmulas de Cálculo (`/api/calculation-formulas`)

### 2.1. Listado paginado (`POST /api/calculation-formulas/list`)
- **Request:**
```json
{
  "search": "rendimiento",
  "target_scope": "LIQUIDATION",
  "is_active": true,
  "page": 1,
  "per_page": 20
}
```
- **Response `data`:** lista paginada donde cada fórmula incluye `steps[]` y `usage_summary`:
```json
{
  "items": [
    {
      "id": 2,
      "name": "Por Rendimiento Industrial (%)",
      "target_scope": "LIQUIDATION",
      "description": "Descuenta el % de maquila sobre el rendimiento de laboratorio...",
      "supports_categories": false,
      "is_active": true,
      "steps": [ ... ],
      "usage_summary": {
        "crops": ["Olivar Aceite", "Olival Azeite (PT)"],
        "services": [],
        "quality_fields": []
      }
    }
  ],
  "pagination": { "current_page": 1, "per_page": 20, "total": 8 }
}
```

### 2.2. Desplegable con compatibilidad (`GET /api/calculation-formulas/simple-list`)
- **Query:** `?target_scope=LIQUIDATION&app_crop_id=2` *(el parámetro `app_crop_id` es opcional; cuando se envía, el backend calcula compatibilidad real contra los campos activos de ese cultivo)*.
- **Response `data`:**
```json
[
  {
    "id": 2,
    "name": "Por Rendimiento Industrial (%)",
    "target_scope": "LIQUIDATION",
    "supports_categories": false,
    "compatible": true,
    "missing_fields": [],
    "missing_categories": false
  },
  {
    "id": 1,
    "name": "Desglose por Categorías",
    "target_scope": "LIQUIDATION",
    "supports_categories": true,
    "compatible": false,
    "missing_fields": [],
    "missing_categories": true
  }
]
```

### 2.3. Detalle para Constructor (`GET /api/calculation-formulas/{id}`)
Devuelve la fórmula completa con `steps[]` ordenados por `step_order` y `usage_summary` (para mostrar el aviso de fórmula compartida antes de guardar).

### 2.4. Crear fórmula (`POST /api/calculation-formulas`)
- **Request:**
```json
{
  "name": "Por Rendimiento Industrial (%)",
  "target_scope": "LIQUIDATION",
  "description": "Descuenta maquila sobre rendimiento de laboratorio.",
  "supports_categories": false,
  "steps": [
    {
      "step_order": 1,
      "result_key": "rend_ind",
      "label": "Rendimiento Industrial (%)",
      "scope": "TICKET",
      "output_role": "INTERMEDIATE",
      "expression_tokens": [
        { "kind": "field", "group": "quality", "key": "rend_lab" },
        { "kind": "op", "value": "-" },
        { "kind": "field", "group": "service", "key": "maquila_pct" }
      ]
    },
    {
      "step_order": 2,
      "result_key": "importe_ticket",
      "label": "Importe Ticket (€)",
      "scope": "TICKET",
      "output_role": "TICKET_SUBTOTAL",
      "expression_tokens": [
        { "kind": "field", "group": "system", "key": "kg_ticket" },
        { "kind": "op", "value": "*" },
        { "kind": "op", "value": "(" },
        { "kind": "step", "stepKey": "rend_ind" },
        { "kind": "op", "value": "/" },
        { "kind": "const", "value": 100 },
        { "kind": "op", "value": ")" },
        { "kind": "op", "value": "*" },
        { "kind": "field", "group": "system", "key": "price_base" }
      ]
    }
  ]
}
```
- **Response `201 Created`:** devuelve la fórmula creada con sus `id`.

### 2.5. Editar / Activar-Desactivar (`PATCH /api/calculation-formulas/{id}`)
- Reemplaza atómicamente `steps[]` dentro de transacción SQL si se envían en el payload.
- Si se cambia `is_active: false`, valida que ningún cultivo/servicio activo dependa de ella (si depende, devuelve `409 Conflict` listando los cultivos afectados).

### 2.6. Clonar fórmula (`POST /api/calculation-formulas/{id}/clone`)
- **Request:** `{ "name": "Por Rendimiento Industrial (Copia)" }` *(si se omite `name`, el backend añade `" (Copia)"`)*.
- **Response `201 Created`:** devuelve la nueva fórmula duplicada con todos sus pasos.

### 2.7. Simulación en vivo (`POST /api/calculation-formulas/simulate`)
Permite probar la fórmula desde el modal **antes de guardarla** usando el evaluador real del backend.
- **Request:**
```json
{
  "steps": [ ... ],
  "sample_values": {
    "kg_ticket": 10000,
    "price_base": 4.20,
    "rend_lab": 22.5,
    "maquila_pct": 1.5
  }
}
```
- **Response `200 OK`:**
```json
{
  "error": false,
  "message": "OK",
  "data": {
    "results": [
      { "step_order": 1, "result_key": "rend_ind", "ok": true, "value": 21.0 },
      { "step_order": 2, "result_key": "importe_ticket", "ok": true, "value": 8820.0 }
    ]
  }
}
```

---

## 3. Bloque 2 — Cultivos Operativos Cabecera (`/api/app-crops`)

### 3.1. Listado paginado (`POST /api/app-crops/list`)
- **Request:** `{ "search": "oli", "country_code": "es", "is_active": true, "page": 1, "per_page": 20 }`
- **Response `data.items[]`:** cada elemento incluye `id`, `country_code`, `name`, `code_internal`, `pyg_account_code`, `kg_ticket_mode`, `is_active`, `official_crop_type { id, code, eppo_code, name }`, `liquidation_formula { id, name, supports_categories }` y `counts { varieties_active, varieties_total, quality_fields_active, categories_active, services_active }`.

### 3.2. Desplegable simple (`GET /api/app-crops/simple-list`)
- **Query:** `?country_code=es&only_active=true`
- **Uso:** selectores en Parcelas de Cultivo, Tickets de Cosecha y Tarifas Comerciales de Clientes (`Proyecto → Clientes`).

### 3.3. Ficha completa (`GET /api/app-crops/{id}`)
Devuelve en una sola llamada toda la información necesaria para pintar las **6 pestañas** de la ficha:
- Cabecera `app_crop` + `official_crop_type` (solo lectura)
- `liquidation_formula` (con sus `steps[]`)
- `quality_fields[]` (donde `app_crop_variety_id IS NULL`, ordenados por `sort_order`)
- `liquidation_categories[]` (donde `app_crop_variety_id IS NULL`, ordenados por `sort_order`)
- `service_concepts[]` (ordenados por `sort_order`, con su `formula` resumida)
- `varieties[]` (cada variedad con `official_variety { code, name, is_associated_aid_eligible, is_vinifiable, is_integrated }` + sus propios `extra_quality_fields[]` y `extra_categories[]` donde `app_crop_variety_id = variety.id`).

### 3.4. Alta de Cultivo Operativo (`POST /api/app-crops`)
- **Request:**
```json
{
  "country_code": "es",
  "official_crop_type_id": 12,
  "name": "Olivar Aceite",
  "code_internal": "OLI-AC",
  "pyg_account_code": "700",
  "kg_ticket_mode": "MANUAL",
  "liquidation_formula_id": 2
}
```
- **Response `201 Created`:** devuelve la ficha creada.

### 3.5. Edición de Cabecera / Cambio de Fórmula (`PATCH /api/app-crops/{id}`)
- **Campos permitidos:** `name`, `code_internal`, `liquidation_formula_id`, `is_active`.
- **Campos bloqueados (inmutables tras alta):** `country_code`, `official_crop_type_id`, `pyg_account_code`, `kg_ticket_mode`. Si el payload intenta alterarlos, el backend responde `422`.

---

## 4. Bloque 3 — Sub-recursos de la Ficha (Pestañas 2, 3, 4 y 6)

Todos los sub-recursos siguen la misma estructura bajo `/api/app-crops/{cropId}`:

| Recurso | Crear (`POST`) | Editar / Activar-Desactivar (`PATCH`) | Reordenar (`PATCH`) |
| :--- | :--- | :--- | :--- |
| **Análisis 24h / KPI** *(Pestañas 2 y 6)* | `/api/app-crops/{cropId}/quality-fields` | `/api/app-crops/{cropId}/quality-fields/{id}` | `/api/app-crops/{cropId}/quality-fields/reorder` |
| **Categorías** *(Pestañas 3 y 6)* | `/api/app-crops/{cropId}/liquidation-categories` | `/api/app-crops/{cropId}/liquidation-categories/{id}` | `/api/app-crops/{cropId}/liquidation-categories/reorder` |
| **Conceptos Servicio** *(Pestaña 4)* | `/api/app-crops/{cropId}/service-concepts` | `/api/app-crops/{cropId}/service-concepts/{id}` | `/api/app-crops/{cropId}/service-concepts/reorder` |
| **Variedades activas** *(Pestaña 6)* | `/api/app-crops/{cropId}/varieties` | `/api/app-crops/{cropId}/varieties/{id}` | — |

### Payloads clave de creación (`POST`)
- **Quality Field (`POST .../quality-fields`):**
  `{ "app_crop_variety_id": null, "label": "Rendimiento Pepita (%)", "data_type": "PERCENTAGE", "unit": "%", "is_calculated": true, "formula_id": 9, "required_for_liquidation": false, "show_in_table_by_default": true }` *(el backend genera `field_key` como slug único si no se envía; si `app_crop_variety_id` viene con ID, queda como campo propio de esa variedad)*.
- **Liquidation Category (`POST .../liquidation-categories`):**
  `{ "app_crop_variety_id": null, "label": "Calibre > 16 mm", "is_rejected_bucket": false }` *(el backend genera `category_key`)*.
- **Service Concept (`POST .../service-concepts`):**
  `{ "label": "Descapotado", "input_kind": "NUMBER", "decimals": 3, "formula_id": 4 }` *(el backend genera `concept_key`)*.
- **Variety (`POST .../varieties`):**
  `{ "official_crop_variety_id": 104, "display_name": "Guara", "reference_yield_pct": 29.5, "pyg_account_override": null }`.
- **Reorder (`PATCH .../reorder`):**
  `{ "ordered_ids": [14, 11, 12, 15] }`.

---

## 5. Bloque 4 — Endpoint Extra de Consumo Efectivo

### `GET /api/app-crops/{cropId}/varieties/{varietyId}/effective-schema`
Endpoint de lectura única pensado para **Tickets de Cosecha**, **Liquidaciones** y **Tarifas Comerciales de Clientes (`Proyecto → Clientes`)**. Fusiona en el servidor las reglas comunes del cultivo + los overrides de la variedad elegida.

- **Response `200 OK`:**
```json
{
  "error": false,
  "message": "OK",
  "data": {
    "app_crop_id": 1,
    "app_crop_name": "Almendro",
    "app_crop_variety_id": 3,
    "variety_display_name": "Guara",
    "country_code": "es",
    "kg_ticket_mode": "MANUAL",
    "pyg_account_effective": "700",
    "liquidation_formula": {
      "id": 1,
      "name": "Desglose por Categorías",
      "supports_categories": true,
      "steps": [ ... ]
    },
    "quality_fields": [
      { "id": 1, "field_key": "cascara6", "label": "Peso Cáscara 6% (kg)", "data_type": "DECIMAL", "unit": "kg", "is_calculated": false, "formula_id": null, "required_for_liquidation": true, "show_in_table_by_default": true, "origin": "CROP" },
      { "id": 4, "field_key": "rend_pepita", "label": "Rendimiento Pepita (%)", "data_type": "PERCENTAGE", "unit": "%", "is_calculated": true, "formula_id": 9, "required_for_liquidation": false, "show_in_table_by_default": true, "origin": "CROP" }
    ],
    "liquidation_categories": [
      { "id": 10, "category_key": "cal_gt_16", "label": "Calibre > 16 mm", "is_rejected_bucket": false, "origin": "CROP" },
      { "id": 17, "category_key": "rechazadas", "label": "Rechazadas", "is_rejected_bucket": true, "origin": "CROP" }
    ],
    "service_concepts": [
      { "id": 21, "concept_key": "descapotado", "label": "Descapotado", "input_kind": "NUMBER", "decimals": 3, "formula_id": 4 },
      { "id": 22, "concept_key": "secado", "label": "Secado", "input_kind": "NUMBER", "decimals": 3, "formula_id": 5 }
    ]
  }
}
```

---

## 6. Matriz de Validaciones y Errores de Backend

| Regla / Invariante | Endpoint(s) | Código | Mensaje / Motivo |
| :--- | :--- | :---: | :--- |
| Modificar `country_code`, `official_crop_type_id`, `pyg_account_code` o `kg_ticket_mode` tras el alta | `PATCH /app-crops/{id}` | `422` | Campo estructural inmutable tras la creación |
| `crop_types.country_code != app_crops.country_code` | `POST /app-crops` | `422` | El cultivo oficial no pertenece al país seleccionado |
| `crop_varieties.crop_type_id != app_crops.official_crop_type_id` | `POST /app-crops/{id}/varieties` | `422` | La variedad oficial no pertenece a la especie del cultivo |
| Fórmula incompatible (faltan campos `quality`/`service` o categorías requeridas) | `POST/PATCH /app-crops`, `PATCH /calculation-formulas/{id}` | `422` | Devuelve `missing_fields[]` / `missing_categories` |
| Referencia a paso igual o posterior (`step_order >= actual`) | `POST/PATCH /calculation-formulas` | `422` | Un paso solo puede referenciar pasos anteriores |
| Ciclo entre campos KPI calculados del cultivo | `POST/PATCH .../quality-fields` | `422` | Dependencia circular detectada entre KPIs calculados |
| `is_calculated = true` sin `formula_id` (o con `target_scope != TICKET_KPI`) | `POST/PATCH .../quality-fields` | `422` | Los campos calculados requieren fórmula `TICKET_KPI` |
| `input_kind != INFO` sin `formula_id` (o con `target_scope != SERVICE`) | `POST/PATCH .../service-concepts` | `422` | Los servicios calculables requieren fórmula `SERVICE` |
| Clave duplicada en el mismo ámbito (`name`, `field_key`, `category_key`, `concept_key`) | `POST/PATCH` | `409` | Ya existe un registro con esa clave o nombre |
