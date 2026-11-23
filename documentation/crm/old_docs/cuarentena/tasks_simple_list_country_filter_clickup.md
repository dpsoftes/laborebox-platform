## **TAREA: SOPORTE DE FILTRO POR PAÍS (QUERYSTRING `country`) EN ENDPOINTS SIMPLE-LIST DE TAREAS Y TIPOS DE TAREA**

**Descripción General:**
Añadir el parámetro de consulta (querystring) `country` a los endpoints de `simple-list` del catálogo de tareas y tipos de tarea (`/api/tasks/simple-list` y `/api/task-types/simple-list`). 

Este parámetro permite filtrar los catálogos simples según el país operativo del proyecto/empresa. Es un parámetro opcional; si no se especifica en la URL, el backend debe aplicar por defecto el valor `es`. En esta primera fase, los países soportados son España (`es`) y Portugal (`pt`), debiendo ser case-insensitive (admitir `es`, `ES`, `pt`, `PT`).

---

## **SUBTAREA 1: ENDPOINT `GET /api/task-types/simple-list`**

**Objetivo:** Permitir filtrar el catálogo maestro simplificado de tipos de tarea por país.

- **Método:** `GET`
- **Ruta:** `/api/task-types/simple-list`
- **Autenticación:** `BearerAuth` (JWT)

| **Parámetro** | **Ubicación** | **Tipo** | **Obligatorio** | **Default** | **Valores Permitidos** | **Descripción** |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `Accept-Language` | `Header` | `string` | NO | `es` | `es`, `en`, `pt` | Idioma de las traducciones |
| `country` | `Query` | `string` | NO | `es` | `es`, `pt` | Código ISO del país para filtrar los tipos de tarea aplicables |

### **Comportamiento esperado:**
1. Si no se envía `country`, la consulta filtra internamente por `country = 'es'`.
2. Si se envía `?country=pt`, la consulta filtra los tipos de tarea asociados/vigentes para Portugal (`country = 'pt'`).
3. Si se envía un valor no soportado (distinto de `es` o `pt`), retornar error de validación `422 Unprocessable Entity` o `400 Bad Request` con mensaje indicando los países soportados.

### **Ejemplo de Petición:**
```http
GET /api/task-types/simple-list?country=es HTTP/1.1
Host: api.laborebox.com
Authorization: Bearer <token>
Accept-Language: es
```

### **Ejemplo de Respuesta (`200 OK`):**
```json
{
  "error": false,
  "message": "SUCCESS",
  "data": [
    {
      "id": 1,
      "code": "G1",
      "name": "Preparación del terreno y siembra/plantación",
      "is_active": true
    },
    {
      "id": 2,
      "code": "G2",
      "name": "Riego y fertirrigación",
      "is_active": true
    },
    {
      "id": 3,
      "code": "G3",
      "name": "Poda y conducción",
      "is_active": true
    }
  ]
}
```

---

## **SUBTAREA 2: ENDPOINT `GET /api/tasks/simple-list`**

**Objetivo:** Permitir filtrar el catálogo maestro simplificado de tareas por país, manteniendo la compatibilidad con el parámetro `withCosts`.

- **Método:** `GET`
- **Ruta:** `/api/tasks/simple-list`
- **Autenticación:** `BearerAuth` (JWT)

| **Parámetro** | **Ubicación** | **Tipo** | **Obligatorio** | **Default** | **Valores Permitidos** | **Descripción** |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `Accept-Language` | `Header` | `string` | NO | `es` | `es`, `en`, `pt` | Idioma de las traducciones |
| `withCosts` | `Query` | `boolean` | NO | `false` | `true`, `false` | Si es `true`, incluye `code` y el array `cost_units` |
| `country` | `Query` | `string` | NO | `es` | `es`, `pt` | Código ISO del país para filtrar las tareas aplicables |

### **Comportamiento esperado:**
1. Si no se envía `country`, la consulta filtra internamente por `country = 'es'`.
2. Si se envía `?country=pt`, la consulta filtra las tareas asociadas/vigentes para Portugal (`country = 'pt'`).
3. Es combinable con `withCosts`:
   - `GET /api/tasks/simple-list?country=pt` -> Devuelve lista simple para Portugal.
   - `GET /api/tasks/simple-list?country=pt&withCosts=true` -> Devuelve lista con `code` y `cost_units` para Portugal.
4. Si se envía un país no soportado, retornar `422 Unprocessable Entity` o `400 Bad Request`.

### **Ejemplo de Petición:**
```http
GET /api/tasks/simple-list?country=es&withCosts=true HTTP/1.1
Host: api.laborebox.com
Authorization: Bearer <token>
Accept-Language: es
```

### **Ejemplo de Respuesta (`200 OK` - `withCosts=true`):**
```json
{
  "error": false,
  "message": "SUCCESS",
  "data": [
    {
      "id": 10,
      "name": "Recolección con Vibrador",
      "code": "101",
      "type": "Recolección",
      "cost_units": [
        "HOUR",
        "KG"
      ]
    },
    {
      "id": 11,
      "name": "Poda Manual",
      "code": "102",
      "type": "Poda",
      "cost_units": [
        "HOUR",
        "TREES"
      ]
    },
    {
      "id": 12,
      "name": "Tratamiento Fitosanitario",
      "code": "103",
      "type": "Tratamientos",
      "cost_units": [
        "HOUR",
        "HECTARE"
      ]
    }
  ]
}
```

---

## **SUBTAREA 3 (OPCIONAL / DERIVADOS): VARIANTES FILTRADAS DE TAREAS**

**Objetivo:** Aplicar el filtro `country` (por defecto `es`) en las rutas secundarias de `simple-list` de tareas si procede:

1. `GET /api/tasks/simple-list/{type}` (Filtro por grupo/tipo + `?country=es`)
2. `GET /api/tasks/simple-list/project/{project}` (Filtro por proyecto + `?country=es`)
3. `GET /api/tasks/simple-list/project/{project}/{taskTypeId}` (Filtro por proyecto y tipo + `?country=es`)

---

## **CRITERIOS DE ACEPTACIÓN**

1. **Retrocompatibilidad:** Cualquier llamada previa sin el parámetro `country` (ej. `GET /api/tasks/simple-list` o `GET /api/task-types/simple-list`) sigue funcionando exactamente igual que antes, asumiendo `country=es` por defecto.
2. **Filtro efectivo:** Las llamadas con `?country=pt` retornan exclusivamente los registros configurados para Portugal.
3. **Normalización:** El backend normaliza a minúsculas el valor recibido (`ES` -> `es`, `PT` -> `pt`).
4. **Validación:** Si se pasa un país no permitido (ej. `?country=fr`), se devuelve un código HTTP `422` o `400` con mensaje descriptivo de los países admitidos (`es`, `pt`).
5. **Documentación Swagger:** Actualizar las especificaciones en `swagger.yml` / `swagger_es.yml` añadiendo el parámetro `country` en los endpoints indicados.
