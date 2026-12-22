## **TAREA 1: ENDPOINTS DEL MOTOR DE FÓRMULAS REUTILIZABLES (`/api/calculation-formulas`)**

**Descripción General:**
Implementar los endpoints REST en `api_2026` bajo middleware `auth:api` para gestionar el catálogo reutilizable de fórmulas de cálculo (`calculation_formulas` y `calculation_formula_steps`), consultar campos base del sistema, validar compatibilidad contra un cultivo operativo, clonar fórmulas y simular resultados en vivo sin `eval()`.

---

## **SUBTAREA 1.1: `GET /api/calculation-formulas/system-fields` (CAMPOS BASE Y OPERADORES DEL MOTOR)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** El constructor visual de fórmulas necesita conocer qué variables fijas del sistema y qué operadores soporta el evaluador del backend.
- **¿Para qué?** Devuelve la lista cerrada de campos de sistema (`system_fields`) y operadores permitidos (`operators`).
- **Método:** `GET`
- **Ruta:** `/api/calculation-formulas/system-fields`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "SYSTEM_FIELDS_RETRIEVED",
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

## **SUBTAREA 1.2: `POST /api/calculation-formulas/list` (LISTADO PAGINADO DE FÓRMULAS)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** El administrador necesita consultar todas las fórmulas registradas, filtrar por ámbito y saber qué cultivos o servicios dependen de cada una.
- **¿Para qué?** Retorna listado paginado con sus pasos ordenados (`steps[]`) y el resumen de uso (`usage_summary`).
- **Método:** `POST`
- **Ruta:** `/api/calculation-formulas/list`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`, `Content-Type: application/json`
- **Payload:**

```json
{
  "search": "rendimiento",
  "target_scope": "LIQUIDATION",
  "is_active": true,
  "page": 1,
  "per_page": 20
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "FORMULAS_LIST_RETRIEVED",
  "data": {
    "items": [
      {
        "id": 2,
        "name": "Por Rendimiento Industrial (%)",
        "target_scope": "LIQUIDATION",
        "description": "Descuenta maquila sobre rendimiento de laboratorio y calcula media ponderada.",
        "supports_categories": false,
        "is_active": true,
        "steps": [
          {
            "id": 10,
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
          }
        ],
        "usage_summary": {
          "crops": ["Olivar Aceite", "Olival Azeite (PT)"],
          "services": [],
          "quality_fields": []
        }
      }
    ],
    "pagination": { "current_page": 1, "per_page": 20, "total": 1 }
  }
}
```

---

## **SUBTAREA 1.3: `GET /api/calculation-formulas/simple-list` (DESPLEGABLE CON COMPATIBILIDAD)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Al asignar una fórmula a un cultivo operativo, solo deben ofrecerse como compatibles las fórmulas cuyos campos requeridos existen activos en ese cultivo.
- **¿Para qué?** Filtra por `target_scope` (`LIQUIDATION`, `SERVICE`, `TICKET_KPI`) y, si recibe `app_crop_id`, devuelve `compatible`, `missing_fields[]` y `missing_categories`.
- **Método:** `GET`
- **Ruta:** `/api/calculation-formulas/simple-list?target_scope=LIQUIDATION&app_crop_id=2`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "FORMULAS_SIMPLE_LIST_RETRIEVED",
  "data": [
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
}
```

---

## **SUBTAREA 1.4: `GET /api/calculation-formulas/{id}` (DETALLE DE FÓRMULA)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Al abrir una fórmula existente en el Constructor, la UI necesita todos sus pasos ordenados y saber qué cultivos o servicios la están usando para mostrar el aviso de fórmula compartida.
- **¿Para qué?** Retorna la cabecera de la fórmula, `steps[]` ordenados por `step_order` y `usage_summary`.
- **Método:** `GET`
- **Ruta:** `/api/calculation-formulas/{id}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "FORMULA_RETRIEVED",
  "data": {
    "id": 2,
    "name": "Por Rendimiento Industrial (%)",
    "target_scope": "LIQUIDATION",
    "description": "Descuenta maquila sobre rendimiento de laboratorio y calcula importe neto.",
    "supports_categories": false,
    "is_active": true,
    "steps": [
      {
        "id": 10,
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
        "id": 11,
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
    ],
    "usage_summary": {
      "crops": ["Olivar Aceite", "Olival Azeite (PT)"],
      "services": [],
      "quality_fields": []
    }
  }
}
```

---

## **SUBTAREA 1.5: `POST /api/calculation-formulas` (CREACIÓN DE FÓRMULA)**

**Reglas de Negocio y Restricciones:**

1. **Orden estricto sin ciclos:** Un paso con `step_order = N` solo puede referenciar mediante `{ "kind": "step", "stepKey": "..." }` a pasos con `step_order < N`.
2. **Validación de tokens:** Solo se permiten `kind` en `['field', 'step', 'op', 'const']` y operadores de la lista blanca del motor.

- **Método:** `POST`
- **Ruta:** `/api/calculation-formulas`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`, `Content-Type: application/json`
- **Payload:**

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

- **Respuesta `201 Created`:**

```json
{
  "error": false,
  "message": "FORMULA_CREATED",
  "data": {
    "id": 2,
    "name": "Por Rendimiento Industrial (%)",
    "target_scope": "LIQUIDATION",
    "description": "Descuenta maquila sobre rendimiento de laboratorio.",
    "supports_categories": false,
    "is_active": true,
    "steps": [
      { "id": 10, "step_order": 1, "result_key": "rend_ind", "label": "Rendimiento Industrial (%)", "scope": "TICKET", "output_role": "INTERMEDIATE" },
      { "id": 11, "step_order": 2, "result_key": "importe_ticket", "label": "Importe Ticket (€)", "scope": "TICKET", "output_role": "TICKET_SUBTOTAL" }
    ]
  }
}
```

---

## **SUBTAREA 1.6: `PATCH /api/calculation-formulas/{id}` (EDICIÓN Y ACTIVACIÓN/DESACTIVACIÓN)**

**Reglas de Negocio y Restricciones:**

1. **Actualización atómica:** Si el payload incluye `steps[]`, se reemplazan en transacción SQL validando sintaxis y orden estricto.
2. **Protección en uso:** Si se envía `is_active: false` y existen cultivos, servicios o KPIs activos usando la fórmula, responde `409 Conflict` listando los elementos afectados.

- **Método:** `PATCH`
- **Ruta:** `/api/calculation-formulas/{id}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`, `Content-Type: application/json`
- **Payload (ejemplo edición de nombre/pasos o desactivación):**

```json
{
  "name": "Por Rendimiento Industrial (%)",
  "description": "Descuenta maquila y calcula acidez media ponderada.",
  "is_active": true,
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
    }
  ]
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "FORMULA_UPDATED",
  "data": {
    "id": 2,
    "name": "Por Rendimiento Industrial (%)",
    "target_scope": "LIQUIDATION",
    "is_active": true,
    "steps": [
      {
        "id": 15,
        "step_order": 1,
        "result_key": "rend_ind",
        "label": "Rendimiento Industrial (%)",
        "scope": "TICKET",
        "output_role": "INTERMEDIATE"
      }
    ]
  }
}
```

- **Respuesta `409 Conflict` (al intentar desactivar una fórmula en uso):**

```json
{
  "error": true,
  "message": "FORMULA_IN_USE",
  "data": {
    "crops": ["Olivar Aceite", "Olival Azeite (PT)"],
    "services": [],
    "quality_fields": []
  }
}
```

---

## **SUBTAREA 1.7: `POST /api/calculation-formulas/{id}/clone` (CLONAR FÓRMULA)**

- **Método:** `POST`
- **Ruta:** `/api/calculation-formulas/{id}/clone`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`, `Content-Type: application/json`
- **Payload (opcional):**

```json
{
  "name": "Por Rendimiento Industrial (Copia)"
}
```

- **Respuesta `201 Created`:**

```json
{
  "error": false,
  "message": "FORMULA_CLONED",
  "data": {
    "id": 12,
    "name": "Por Rendimiento Industrial (Copia)",
    "target_scope": "LIQUIDATION",
    "supports_categories": false,
    "is_active": true,
    "steps": [
      {
        "id": 40,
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
      }
    ]
  }
}
```

---

## **SUBTAREA 1.8: `POST /api/calculation-formulas/simulate` (SIMULACIÓN EN VIVO)**

- **Método:** `POST`
- **Ruta:** `/api/calculation-formulas/simulate`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`, `Content-Type: application/json`
- **Payload:**

```json
{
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
    }
  ],
  "sample_values": {
    "kg_ticket": 10000,
    "price_base": 4.20,
    "rend_lab": 22.5,
    "maquila_pct": 1.5
  }
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "FORMULA_SIMULATED",
  "data": {
    "results": [
      { "step_order": 1, "result_key": "rend_ind", "ok": true, "value": 21.0 }
    ]
  }
}
```

**Criterios de Aceptación (Tarea 1):**

1. `POST/PATCH /calculation-formulas` rechaza con `422` referencias a `step_order >= actual` o tokens/operadores fuera de la lista blanca.
2. `PATCH /calculation-formulas/{id}` con `is_active: false` devuelve `409` listando cultivos/servicios/KPIs dependientes si está en uso.
3. `GET /calculation-formulas/simple-list?app_crop_id={id}` devuelve `compatible`, `missing_fields[]` y `missing_categories` reales.
4. `POST /calculation-formulas/simulate` evalúa los pasos sin `eval()` y devuelve los resultados por paso.

---

---

## **TAREA 2: ENDPOINTS DE CULTIVOS OPERATIVOS — CABECERA (`/api/app-crops`)**

**Descripción General:**
Implementar los endpoints de consulta, alta y edición de `app_crops`, garantizando la inmutabilidad de los campos estructurales tras la creación (`country_code`, `official_crop_type_id`, `pyg_account_code`, `kg_ticket_mode`).

---

## **SUBTAREA 2.1: `POST /api/app-crops/list` (LISTADO PAGINADO)**

- **Método:** `POST`
- **Ruta:** `/api/app-crops/list`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`, `Content-Type: application/json`
- **Payload:**

```json
{
  "search": "oli",
  "country_code": "es",
  "is_active": true,
  "page": 1,
  "per_page": 20
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "APP_CROPS_LIST_RETRIEVED",
  "data": {
    "items": [
      {
        "id": 2,
        "country_code": "es",
        "name": "Olivar Aceite",
        "code_internal": "OLI-AC",
        "pyg_account_code": "700",
        "kg_ticket_mode": "MANUAL",
        "is_active": true,
        "official_crop_type": { "id": 12, "code": "101", "eppo_code": "OLVEU", "name": "OLIVAR (Olea europaea)" },
        "liquidation_formula": { "id": 2, "name": "Por Rendimiento Industrial (%)", "supports_categories": false },
        "counts": { "varieties_active": 3, "varieties_total": 3, "quality_fields_active": 3, "categories_active": 0, "services_active": 2 }
      }
    ],
    "pagination": { "current_page": 1, "per_page": 20, "total": 1 }
  }
}
```

---

## **SUBTAREA 2.2: `GET /api/app-crops/simple-list` (DESPLEGABLE SIMPLE)**

- **Método:** `GET`
- **Ruta:** `/api/app-crops/simple-list?country_code=es&only_active=true`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "APP_CROPS_SIMPLE_LIST_RETRIEVED",
  "data": [
    { "id": 1, "country_code": "es", "name": "Almendro", "code_internal": "ALM-ES", "kg_ticket_mode": "MANUAL" },
    { "id": 2, "country_code": "es", "name": "Olivar Aceite", "code_internal": "OLI-AC", "kg_ticket_mode": "MANUAL" }
  ]
}
```

---

## **SUBTAREA 2.3: `GET /api/app-crops/{id}` (FICHA COMPLETA DE 6 PESTAÑAS)**

- **Método:** `GET`
- **Ruta:** `/api/app-crops/{id}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "APP_CROP_RETRIEVED",
  "data": {
    "id": 2,
    "country_code": "es",
    "name": "Olivar Aceite",
    "code_internal": "OLI-AC",
    "pyg_account_code": "700",
    "kg_ticket_mode": "MANUAL",
    "is_active": true,
    "official_crop_type": { "id": 12, "code": "101", "eppo_code": "OLVEU", "name": "OLIVAR (Olea europaea)" },
    "liquidation_formula": { "id": 2, "name": "Por Rendimiento Industrial (%)", "supports_categories": false, "steps": [] },
    "quality_fields": [
      { "id": 5, "field_key": "rend_lab", "label": "Rendimiento Lab.", "data_type": "PERCENTAGE", "unit": "%", "is_calculated": false, "formula_id": null, "required_for_liquidation": true, "show_in_table_by_default": true, "sort_order": 1, "is_active": true }
    ],
    "liquidation_categories": [],
    "service_concepts": [
      { "id": 8, "concept_key": "maquila_pct", "label": "Maquila (%)", "input_kind": "NUMBER", "decimals": 2, "formula_id": 6, "sort_order": 1, "is_active": true }
    ],
    "varieties": [
      {
        "id": 4,
        "official_crop_variety_id": 201,
        "display_name": "Picual",
        "reference_yield_pct": 22.5,
        "pyg_account_override": null,
        "is_active": true,
        "official_variety": { "code": "OLV-102", "name": "Picual", "is_associated_aid_eligible": true, "is_vinifiable": false, "is_integrated": true },
        "extra_quality_fields": [],
        "extra_categories": []
      }
    ]
  }
}
```

---

## **SUBTAREA 2.4: `POST /api/app-crops` (ALTA DE CULTIVO OPERATIVO)**

**Reglas de Negocio y Restricciones:**

1. **Coincidencia de país:** `crop_types.country_code` debe coincidir con `country_code` enviado (`422` si difiere).
2. **Fórmula válida:** `liquidation_formula_id` debe existir y tener `target_scope = 'LIQUIDATION'`.

- **Método:** `POST`
- **Ruta:** `/api/app-crops`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`, `Content-Type: application/json`
- **Payload:**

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

- **Respuesta `201 Created`:**

```json
{
  "error": false,
  "message": "APP_CROP_CREATED",
  "data": {
    "id": 2,
    "country_code": "es",
    "official_crop_type_id": 12,
    "name": "Olivar Aceite",
    "code_internal": "OLI-AC",
    "pyg_account_code": "700",
    "kg_ticket_mode": "MANUAL",
    "liquidation_formula_id": 2,
    "is_active": true
  }
}
```

---

## **SUBTAREA 2.5: `PATCH /api/app-crops/{id}` (EDICIÓN DE CABECERA Y FÓRMULA)**

**Reglas de Negocio y Restricciones:**

1. **Campos editables:** únicamente `name`, `code_internal`, `liquidation_formula_id` e `is_active`.
2. **Campos inmutables:** si el payload intenta modificar `country_code`, `official_crop_type_id`, `pyg_account_code` o `kg_ticket_mode`, responde `422 Unprocessable Entity`.
3. **Compatibilidad de fórmula:** al cambiar `liquidation_formula_id`, valida que todos los campos `quality`/`service` y categorías requeridas existan activos en el cultivo (`422` con `missing_fields[]` si faltan).

- **Método:** `PATCH`
- **Ruta:** `/api/app-crops/{id}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`, `Content-Type: application/json`
- **Payload:**

```json
{
  "name": "Olivar Aceite Premium",
  "code_internal": "OLI-PR",
  "liquidation_formula_id": 2,
  "is_active": true
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "APP_CROP_UPDATED",
  "data": {
    "id": 2,
    "name": "Olivar Aceite Premium",
    "code_internal": "OLI-PR",
    "liquidation_formula_id": 2,
    "is_active": true
  }
}
```

- **Respuesta `422 Unprocessable Entity` (intento de modificar campo inmutable):**

```json
{
  "error": true,
  "message": "IMMUTABLE_FIELD_ERROR",
  "data": {
    "immutable_fields": ["country_code", "official_crop_type_id"]
  }
}
```

**Criterios de Aceptación (Tarea 2):**

1. `POST /app-crops` valida `crop_types.country_code == country_code` (`422` si difiere) y devuelve `409` si el nombre ya existe en ese país.
2. `PATCH /app-crops/{id}` devuelve `422` si se intenta modificar `country_code`, `official_crop_type_id`, `pyg_account_code` o `kg_ticket_mode`.
3. Cambiar `liquidation_formula_id` devuelve `422` con `missing_fields[]` / `missing_categories` si la fórmula no es compatible con el cultivo.
4. `GET /app-crops/{id}` devuelve en una sola llamada toda la configuración de las 6 pestañas.

---

---

## **TAREA 3: ENDPOINTS DE PARAMETRIZACIÓN DINÁMICA Y VARIEDADES (`/api/app-crops/{cropId}/...`)**

**Descripción General:**
Implementar los endpoints CRUD y de reordenación para las 4 colecciones hijas de cada cultivo operativo.

---

## **SUBTAREA 3.1: ANÁLISIS 24H Y KPIS (`/api/app-crops/{cropId}/quality-fields`)**

- **Rutas:**
  - `POST /api/app-crops/{cropId}/quality-fields`
  - `PATCH /api/app-crops/{cropId}/quality-fields/{id}`
  - `PATCH /api/app-crops/{cropId}/quality-fields/reorder`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`, `Content-Type: application/json`
- **Reglas de Negocio:**
  1. Si `app_crop_variety_id` es `null`, aplica a todo el cultivo; si lleva ID, debe pertenecer al mismo `cropId` y aplica solo a esa variedad.
  2. El backend autogenera `field_key` (slug único en el ámbito `app_crop_id + variety_scope_id`) si no se envía; si ya existe, responde `409 Conflict`.
  3. Si `is_calculated = true`, `formula_id` es obligatorio (`target_scope = 'TICKET_KPI'`), `required_for_liquidation` se fuerza a `false` y el backend ejecuta validación DFS para rechazar ciclos entre KPIs del mismo cultivo (`422`).
- **Payload `POST`:**

```json
{
  "app_crop_variety_id": null,
  "label": "Rendimiento Pepita (%)",
  "data_type": "PERCENTAGE",
  "unit": "%",
  "is_calculated": true,
  "formula_id": 9,
  "required_for_liquidation": false,
  "show_in_table_by_default": true
}
```

- **Payload `PATCH .../reorder`:**

```json
{
  "ordered_ids": [14, 11, 12]
}
```

- **Respuesta `201 Created` (`POST`) / `200 OK` (`PATCH`):**

```json
{
  "error": false,
  "message": "QUALITY_FIELD_SAVED",
  "data": {
    "id": 14,
    "app_crop_id": 1,
    "app_crop_variety_id": null,
    "field_key": "rendimiento_pepita",
    "label": "Rendimiento Pepita (%)",
    "data_type": "PERCENTAGE",
    "unit": "%",
    "is_calculated": true,
    "formula_id": 9,
    "required_for_liquidation": false,
    "show_in_table_by_default": true,
    "sort_order": 4,
    "is_active": true
  }
}
```

---

## **SUBTAREA 3.2: CATEGORÍAS LIQUIDABLES (`/api/app-crops/{cropId}/liquidation-categories`)**

- **Rutas:**
  - `POST /api/app-crops/{cropId}/liquidation-categories`
  - `PATCH /api/app-crops/{cropId}/liquidation-categories/{id}`
  - `PATCH /api/app-crops/{cropId}/liquidation-categories/reorder`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`, `Content-Type: application/json`
- **Payload `POST`:**

```json
{
  "app_crop_variety_id": null,
  "label": "Calibre > 16 mm",
  "is_rejected_bucket": false
}
```

- **Payload `PATCH .../reorder`:**

```json
{
  "ordered_ids": [10, 12, 11]
}
```

- **Respuesta `201 Created` (`POST`) / `200 OK` (`PATCH`):**

```json
{
  "error": false,
  "message": "LIQUIDATION_CATEGORY_SAVED",
  "data": {
    "id": 10,
    "app_crop_id": 1,
    "app_crop_variety_id": null,
    "category_key": "calibre_gt_16_mm",
    "label": "Calibre > 16 mm",
    "is_rejected_bucket": false,
    "sort_order": 1,
    "is_active": true
  }
}
```

---

## **SUBTAREA 3.3: CONCEPTOS DE SERVICIO (`/api/app-crops/{cropId}/service-concepts`)**

- **Rutas:**
  - `POST /api/app-crops/{cropId}/service-concepts`
  - `PATCH /api/app-crops/{cropId}/service-concepts/{id}`
  - `PATCH /api/app-crops/{cropId}/service-concepts/reorder`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`, `Content-Type: application/json`
- **Reglas de Negocio:** Si `input_kind != 'INFO'`, `formula_id` es obligatorio y debe tener `target_scope = 'SERVICE'` (`422` en caso contrario).
- **Payload `POST`:**

```json
{
  "label": "Descapotado",
  "input_kind": "NUMBER",
  "decimals": 3,
  "formula_id": 4
}
```

- **Payload `PATCH .../reorder`:**

```json
{
  "ordered_ids": [21, 22]
}
```

- **Respuesta `201 Created` (`POST`) / `200 OK` (`PATCH`):**

```json
{
  "error": false,
  "message": "SERVICE_CONCEPT_SAVED",
  "data": {
    "id": 21,
    "app_crop_id": 1,
    "concept_key": "descapotado",
    "label": "Descapotado",
    "input_kind": "NUMBER",
    "decimals": 3,
    "formula_id": 4,
    "sort_order": 1,
    "is_active": true
  }
}
```

---

## **SUBTAREA 3.4: VARIEDADES ACTIVADAS (`/api/app-crops/{cropId}/varieties`)**

- **Rutas:**
  - `POST /api/app-crops/{cropId}/varieties`
  - `PATCH /api/app-crops/{cropId}/varieties/{id}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`, `Content-Type: application/json`
- **Reglas de Negocio:**
  1. `official_crop_variety_id` es inmutable y debe cumplir `crop_varieties.crop_type_id == app_crops.official_crop_type_id` (`422` si no coincide).
  2. Si la variedad ya está activada en ese `app_crop_id`, responde `409 Conflict`.
- **Payload `POST`:**

```json
{
  "official_crop_variety_id": 104,
  "display_name": "Guara",
  "reference_yield_pct": 29.5,
  "pyg_account_override": null
}
```

- **Respuesta `201 Created` (`POST`) / `200 OK` (`PATCH`):**

```json
{
  "error": false,
  "message": "APP_CROP_VARIETY_SAVED",
  "data": {
    "id": 3,
    "app_crop_id": 1,
    "official_crop_variety_id": 104,
    "display_name": "Guara",
    "reference_yield_pct": 29.5,
    "pyg_account_override": null,
    "is_active": true
  }
}
```

**Criterios de Aceptación (Tarea 3):**

1. `POST/PATCH .../quality-fields` rechaza con `422` dependencias circulares entre KPIs calculados (DFS) y exige fórmula `TICKET_KPI` si `is_calculated = true` (forzando `required_for_liquidation = false`).
2. `POST/PATCH .../service-concepts` exige fórmula `SERVICE` cuando `input_kind != 'INFO'` (`422` en caso contrario).
3. `POST .../varieties` valida `crop_varieties.crop_type_id == app_crops.official_crop_type_id` (`422` si difiere) y devuelve `409` si la variedad ya está activada.
4. Todos los `PATCH .../reorder` actualizan `sort_order` de forma atómica y las claves duplicadas devuelven `409`.

---

---

## **TAREA 4: ENDPOINT DE ESQUEMA EFECTIVO PARA CONSUMO OPERATIVO**

**Descripción General:**
Proveer un endpoint único de lectura consolidada que resuelva la herencia `Cultivo + Variedad` para ser consumido directamente por Tickets de Cosecha, Liquidaciones y Tarifas Comerciales de Clientes (`Proyecto -> Clientes`).

---

## **SUBTAREA 4.1: `GET /api/app-crops/{cropId}/varieties/{varietyId}/effective-schema`**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Ni Tickets ni Liquidaciones ni Tarifas de Cliente deben duplicar lógica de fusión entre campos comunes y overrides de variedad en frontend o app móvil.
- **¿Para qué?** Devuelve ya fusionados y ordenados los `quality_fields[]` activos (`CROP` + `VARIETY`), `liquidation_categories[]` activas (`CROP` + `VARIETY`), `service_concepts[]` activos, `kg_ticket_mode`, `pyg_account_effective` (aplicando `pyg_account_override` si existe) y `liquidation_formula` con sus pasos.
- **Método:** `GET`
- **Ruta:** `/api/app-crops/{cropId}/varieties/{varietyId}/effective-schema`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "EFFECTIVE_SCHEMA_RETRIEVED",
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
      "steps": [
        {
          "step_order": 1,
          "result_key": "importe_cat",
          "label": "Importe por Categoría (€)",
          "scope": "CATEGORY",
          "output_role": "INTERMEDIATE",
          "expression_tokens": [
            { "kind": "field", "group": "system", "key": "cat_kg" },
            { "kind": "op", "value": "*" },
            { "kind": "field", "group": "system", "key": "cat_price" }
          ]
        }
      ]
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
      { "id": 21, "concept_key": "descapotado", "label": "Descapotado", "input_kind": "NUMBER", "decimals": 3, "formula_id": 4 }
    ]
  }
}
```

**Criterios de Aceptación (Tarea 4):**

1. Fusiona correctamente campos/categorías comunes (`app_crop_variety_id IS NULL`) + propios de `varietyId`, ordenados por `sort_order` y filtrando `is_active = true`.
2. Resuelve `pyg_account_effective` aplicando `pyg_account_override` si existe o el `pyg_account_code` del cultivo en caso contrario.
