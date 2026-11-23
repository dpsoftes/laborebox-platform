## **TAREA 1: ENDPOINTS DE ALMACENES DE PROYECTO (WAREHOUSES)**

**Descripción General:**
Implementar los controladores, validaciones, requests y recursos REST para la gestión de almacenes físicos vinculados a proyectos agrícolas, sus ubicaciones geográficas (`addresses`), selección de finca de la campaña activa y el inventario de existencias (`warehouse_stocks`) con soporte de doble pesaje (unidades de envase y volumen neto base).

---

## **SUBTAREA 1.1: `POST /api/projects/{projectId}/warehouses/list` (LISTADO PAGINADO DE ALMACENES DEL PROYECTO)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** La pestaña de almacenes dentro de la ficha de detalle de proyecto requiere una vista tabular paginada que permita a los encargados buscar instalaciones por nombre, localidad o dirección, filtrar por estado operativo (activos/inactivos) y conocer la superficie y finca asignada.
- **¿Para qué?** Retorna la lista paginada de registros de la tabla `warehouses` filtrando por el `projectId`, enriquecida con la dirección física (`addresses`) y el nombre de la finca vinculada (`farm`), con soporte de ordenación y cálculo de totales (`total` / `totalRegs`).
- **Método:** `POST`
- **Ruta:** `/api/projects/{projectId}/warehouses/list`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:** `projectId` (`integer`, obligatorio)
- **Payload (`LoadDataEvent` / `ListRequest`):**

```json
{
  "page": 0,
  "rows": 10,
  "search": "Principal",
  "filters": {
    "is_active": {
      "value": true
    }
  },
  "withTotals": true
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "SUCCESS",
  "total": 1,
  "totalRegs": 1,
  "data": [
    {
      "id": 1,
      "project_id": 1,
      "address": {
        "id": 101,
        "address": "Camino de las Huertas s/n",
        "postal_code": "14005",
        "city": "Córdoba",
        "province": "Córdoba",
        "country": "España",
        "latitude": 37.8882,
        "longitude": -4.7794
      },
      "farm_id": 1,
      "farm": {
        "id": 1,
        "name": "Finca Los Álamos"
      },
      "name": "Almacén Central Sector Norte",
      "capacity_m2": 450.50,
      "is_active": true,
      "created_at": "2026-03-01T08:00:00Z",
      "updated_at": "2026-03-01T08:00:00Z"
    }
  ]
}
```

---

## **SUBTAREA 1.2: `POST /api/projects/{projectId}/warehouses` (CREAR ALMACÉN EN PROYECTO)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Permite dar de alta una nueva nave, cobertizo o instalación física de almacenaje dentro del proyecto agrícola seleccionado.
- **¿Para qué?** Inserta de forma transaccional el registro en `addresses` (ubicación postal y coordenadas GPS) y en `warehouses` vinculado al `projectId`. Valida que el nombre no esté duplicado en el proyecto y que `farm_id` pertenezca a la campaña activa.
- **Método:** `POST`
- **Ruta:** `/api/projects/{projectId}/warehouses`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:** `projectId` (`integer`, obligatorio)
- **Payload (`WarehouseCreateRequest`):**

```json
{
  "name": "Almacén de Fitosanitarios Finca Sur",
  "address": {
    "address": "Carretera A-431, km 14",
    "postal_code": "14700",
    "city": "Palma del Río",
    "province": "Córdoba",
    "country": "España",
    "latitude": 37.7012,
    "longitude": -5.2815
  },
  "farm_id": 2,
  "capacity_m2": 220.00,
  "is_active": true
}
```

- **Respuesta `201 Created`:**

```json
{
  "error": false,
  "message": "WAREHOUSE_CREATED_SUCCESSFULLY",
  "data": {
    "id": 2,
    "project_id": 1,
    "address": {
      "id": 102,
      "address": "Carretera A-431, km 14",
      "postal_code": "14700",
      "city": "Palma del Río",
      "province": "Córdoba",
      "country": "España",
      "latitude": 37.7012,
      "longitude": -5.2815
    },
    "farm_id": 2,
    "farm": {
      "id": 2,
      "name": "Finca La Esperanza"
    },
    "name": "Almacén de Fitosanitarios Finca Sur",
    "capacity_m2": 220.00,
    "is_active": true,
    "created_at": "2026-03-15T10:00:00Z",
    "updated_at": "2026-03-15T10:00:00Z"
  }
}
```

---

## **SUBTAREA 1.3: `GET /api/warehouses/{id}` (DETALLE DE ALMACÉN)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Requerido al abrir el modal de edición o la ficha detallada de un almacén existente.
- **¿Para qué?** Recupera la información canónica de la instalación física, su dirección completa, la finca vinculada y su capacidad para inicializar el formulario reactivo (`WarehouseSignal`).
- **Método:** `GET`
- **Ruta:** `/api/warehouses/{id}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:** `id` (`integer`, obligatorio)
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "SUCCESS",
  "data": {
    "id": 1,
    "project_id": 1,
    "address": {
      "id": 101,
      "address": "Camino de las Huertas s/n",
      "postal_code": "14005",
      "city": "Córdoba",
      "province": "Córdoba",
      "country": "España",
      "latitude": 37.8882,
      "longitude": -4.7794
    },
    "farm_id": 1,
    "farm": {
      "id": 1,
      "name": "Finca Los Álamos"
    },
    "name": "Almacén Central Sector Norte",
    "capacity_m2": 450.50,
    "is_active": true,
    "created_at": "2026-03-01T08:00:00Z",
    "updated_at": "2026-03-01T08:00:00Z"
  }
}
```

---

## **SUBTAREA 1.4: `PATCH /api/warehouses/{id}` (ACTUALIZAR ALMACÉN)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Permite modificar los datos descriptivos, superficie, finca asignada o dirección física del almacén.
- **¿Para qué?** Aplica cambios parciales (`toPatch()`). Si se envían datos de dirección, actualiza el registro en `addresses`; si cambia `farm_id`, valida que siga perteneciendo a la campaña activa.
- **Método:** `PATCH`
- **Ruta:** `/api/warehouses/{id}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:** `id` (`integer`, obligatorio)
- **Payload (`WarehouseUpdateRequest`):**

```json
{
  "name": "Almacén Central Sector Norte (Reformado)",
  "capacity_m2": 520.00,
  "address": {
    "address": "Camino de las Huertas s/n, Nave A"
  }
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "WAREHOUSE_UPDATED_SUCCESSFULLY",
  "data": {
    "id": 1,
    "project_id": 1,
    "name": "Almacén Central Sector Norte (Reformado)",
    "capacity_m2": 520.00,
    "is_active": true,
    "farm_id": 1,
    "farm": {
      "id": 1,
      "name": "Finca Los Álamos"
    },
    "address": {
      "id": 101,
      "address": "Camino de las Huertas s/n, Nave A",
      "postal_code": "14005",
      "city": "Córdoba",
      "province": "Córdoba",
      "country": "España",
      "latitude": 37.8882,
      "longitude": -4.7794
    },
    "updated_at": "2026-03-16T11:20:00Z"
  }
}
```

---

## **SUBTAREA 1.5: `DELETE /api/warehouses/{id}` (BAJA LÓGICA DE ALMACÉN)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Un almacén que deja de operar o que ha sido clausurado debe desactivarse sin romper la integridad referencial de albaranes y movimientos de stock históricos.
- **¿Para qué?** Ejecuta un borrado lógico estableciendo `is_active = false`. No se permite eliminar físicamente si contiene existencias activas con `total_stock_net > 0`.
- **Método:** `DELETE`
- **Ruta:** `/api/warehouses/{id}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:** `id` (`integer`, obligatorio)
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "WAREHOUSE_DEACTIVATED_SUCCESSFULLY",
  "data": true
}
```

---

## **SUBTAREA 1.6: `GET /api/projects/{projectId}/active-campaign/farms/simple-list` (FINCAS DE CAMPAÑA ACTIVA)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Tanto en el modal de alta de almacén como en el de depósitos, el usuario debe seleccionar a qué finca de la campaña actual pertenece físicamente la instalación.
- **¿Para qué?** Consulta la campaña activa (`is_active = true` o fecha actual dentro del rango) del proyecto y devuelve la lista ligera de fincas (`id`, `name`) para poblar los selectores desplegables de la interfaz.
- **Método:** `GET`
- **Ruta:** `/api/projects/{projectId}/active-campaign/farms/simple-list`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:** `projectId` (`integer`, obligatorio)
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "SUCCESS",
  "data": [
    {
      "id": 1,
      "name": "Finca Los Álamos"
    },
    {
      "id": 2,
      "name": "Finca La Esperanza"
    },
    {
      "id": 3,
      "name": "Finca El Retiro"
    }
  ]
}
```

---

## **SUBTAREA 1.7: `GET /api/warehouses/{warehouseId}/stocks` (EXISTENCIAS FÍSICAS Y NETAS DEL ALMACÉN)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** El encargado de almacén necesita consultar en tiempo real qué productos hay en la estantería, cuántos envases comerciales quedan (`units_available`) y cuál es el volumen neto disponible (`total_stock_net`) para la prescripción de tareas en campo.
- **¿Para qué?** Consulta la tabla `warehouse_stocks` del almacén, unificando en una vista plana los insumos de fitosanitarios, fertilizantes y productos generales con su formato de envase, trazabilidad de lote, fecha de caducidad y coste medio unitario.
- **Método:** `GET`
- **Ruta:** `/api/warehouses/{warehouseId}/stocks`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:** `warehouseId` (`integer`, obligatorio)
- **Parámetros Query:**
  - `product_type` (`string`, opcional): Filtra por `'PHYTOSANITARY'`, `'FERTILIZER'` o `'GENERAL'`.
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "SUCCESS",
  "data": [
    {
      "id": 1,
      "warehouse_id": 1,
      "product_type": "PHYTOSANITARY",
      "product_name": "Herbicida Glifosato 36%",
      "package_label": "Garrafa · 5L",
      "units_available": 8.50,
      "units_label": "Garrafa",
      "total_stock_net": 42.5000,
      "net_unit_label": "L",
      "batch_number": "LOTE-2026-X8",
      "expiry_date": "2027-06-30",
      "average_unit_cost": 24.5000
    },
    {
      "id": 2,
      "warehouse_id": 1,
      "product_type": "FERTILIZER",
      "product_name": "Fertilizante NPK 15-15-15",
      "package_label": "Saco · 25 kg",
      "units_available": 40.00,
      "units_label": "Saco",
      "total_stock_net": 1000.0000,
      "net_unit_label": "KG",
      "batch_number": "FT-88321",
      "expiry_date": "2028-01-15",
      "average_unit_cost": 18.2000
    },
    {
      "id": 3,
      "warehouse_id": 1,
      "product_type": "GENERAL",
      "product_name": "Tijera de Poda Felco 2",
      "package_label": "Unidad",
      "units_available": 12.00,
      "units_label": "Unidades",
      "total_stock_net": 12.0000,
      "net_unit_label": "UD",
      "batch_number": null,
      "expiry_date": null,
      "average_unit_cost": 45.0000
    }
  ]
}
```

---

## **SUBTAREA 1.8: `POST /api/warehouses/{warehouseId}/stocks` (REGISTRO / AJUSTE INICIAL DE EXISTENCIAS)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Permite realizar la carga inicial de inventario o regularizaciones manuales de stock en un almacén.
- **¿Para qué?** Inserta un registro en `warehouse_stocks` calculando matemáticamente `total_stock_net = units_available * unit_capacity` y generando la auditoría en `stock_movements` con origen `MANUAL_OPERATION`.
- **Método:** `POST`
- **Ruta:** `/api/warehouses/{warehouseId}/stocks`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:** `warehouseId` (`integer`, obligatorio)
- **Payload (`CreateWarehouseStockRequest`):**

```json
{
  "product_type": "PHYTOSANITARY",
  "phytosanitary_product_id": 1,
  "package_type": "GARRAFA",
  "package_format": "Garrafa 5L",
  "unit_capacity": 5.0000,
  "base_unit": "L",
  "units_available": 10.00,
  "batch_number": "LOTE-2026-X8",
  "expiry_date": "2027-06-30",
  "average_unit_cost": 24.5000
}
```

- **Respuesta `201 Created`:**

```json
{
  "error": false,
  "message": "STOCK_CREATED_SUCCESSFULLY",
  "data": {
    "id": 4,
    "warehouse_id": 1,
    "product_type": "PHYTOSANITARY",
    "product_name": "Herbicida Glifosato 36%",
    "package_label": "Garrafa · 5L",
    "units_available": 10.00,
    "units_label": "Garrafa",
    "total_stock_net": 50.0000,
    "net_unit_label": "L",
    "batch_number": "LOTE-2026-X8",
    "expiry_date": "2027-06-30",
    "average_unit_cost": 24.5000
  }
}
```

---

---

## **TAREA 2: ENDPOINTS DE DEPÓSITOS Y TANQUES DE PROYECTO (TANKS)**

**Descripción General:**
Implementar las operaciones REST para tanques y silos de fluidos a granel (Gasoil A/B, Agua, Fertirriego, Mezclas de Caldo), gestionando capacidad total, existencias volumétricas netas y costes medios ponderados.

---

## **SUBTAREA 2.1: `POST /api/projects/{projectId}/tanks/list` (LISTADO PAGINADO DE DEPÓSITOS DEL PROYECTO)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** La pestaña de depósitos en el detalle de proyecto necesita listar los tanques existentes, visualizando de inmediato el tipo de fluido almacenado, la capacidad máxima y el nivel actual de llenado.
- **¿Para qué?** Consulta la tabla `tanks` filtrando por `projectId`, con soporte para búsqueda por nombre o dirección y filtrado por `product_type` (`GASOIL`, `WATER`, `FERTILIZER_LIQUID`, etc.).
- **Método:** `POST`
- **Ruta:** `/api/projects/{projectId}/tanks/list`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:** `projectId` (`integer`, obligatorio)
- **Payload (`LoadDataEvent` / `ListRequest`):**

```json
{
  "page": 0,
  "rows": 10,
  "search": "Gasoil",
  "filters": {
    "product_type": {
      "value": "GASOIL"
    },
    "is_active": {
      "value": true
    }
  },
  "withTotals": true
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "SUCCESS",
  "total": 1,
  "totalRegs": 1,
  "data": [
    {
      "id": 1,
      "project_id": 1,
      "address": {
        "id": 103,
        "address": "Camino de las Huertas s/n",
        "postal_code": "14005",
        "city": "Córdoba",
        "province": "Córdoba",
        "country": "España",
        "latitude": 37.8882,
        "longitude": -4.7794
      },
      "farm_id": 1,
      "farm": {
        "id": 1,
        "name": "Finca Los Álamos"
      },
      "name": "Depósito Gasoil B - Nave Central",
      "product_type": "GASOIL",
      "capacity_liters": 15000.00,
      "current_stock_liters": 8420.50,
      "average_unit_cost": 0.9500,
      "is_active": true,
      "created_at": "2026-03-01T08:00:00Z",
      "updated_at": "2026-03-01T08:00:00Z"
    }
  ]
}
```

---

## **SUBTAREA 2.2: `POST /api/projects/{projectId}/tanks` (CREAR DEPÓSITO EN PROYECTO)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Permite registrar un nuevo tanque o balsa en la explotación indicando su tipo de producto, capacidad geométrica máxima y coste inicial.
- **¿Para qué?** Inserta el registro en `addresses` y `tanks`. Inicializa `current_stock_liters = 0.00`, ya que el combustible o líquido solo puede incrementarse mediante albaranes de entrada de proveedor.
- **Método:** `POST`
- **Ruta:** `/api/projects/{projectId}/tanks`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:** `projectId` (`integer`, obligatorio)
- **Payload (`TankCreateRequest`):**

```json
{
  "name": "Tanque Fertirriego Sector Este",
  "address": {
    "address": "Carretera Palma km 3",
    "postal_code": "14700",
    "city": "Palma del Río",
    "province": "Córdoba",
    "country": "España",
    "latitude": 37.7123,
    "longitude": -5.2711
  },
  "farm_id": 2,
  "product_type": "FERTILIZER_LIQUID",
  "capacity_liters": 5000.00,
  "average_unit_cost": 0.4500,
  "is_active": true
}
```

- **Respuesta `201 Created`:**

```json
{
  "error": false,
  "message": "TANK_CREATED_SUCCESSFULLY",
  "data": {
    "id": 2,
    "project_id": 1,
    "address": {
      "id": 104,
      "address": "Carretera Palma km 3",
      "postal_code": "14700",
      "city": "Palma del Río",
      "province": "Córdoba",
      "country": "España",
      "latitude": 37.7123,
      "longitude": -5.2711
    },
    "farm_id": 2,
    "farm": {
      "id": 2,
      "name": "Finca La Esperanza"
    },
    "name": "Tanque Fertirriego Sector Este",
    "product_type": "FERTILIZER_LIQUID",
    "capacity_liters": 5000.00,
    "current_stock_liters": 0.00,
    "average_unit_cost": 0.4500,
    "is_active": true,
    "created_at": "2026-03-15T11:00:00Z",
    "updated_at": "2026-03-15T11:00:00Z"
  }
}
```

---

## **SUBTAREA 2.3: `GET /api/tanks/{id}` (DETALLE DE DEPÓSITO)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Requerido al cargar el modal de edición o inspeccionar la ficha técnica del tanque.
- **¿Para qué?** Retorna la capacidad, stock en litros, coste unitario y ubicación del depósito para alimentar el formulario reactivo `TankSignal`.
- **Método:** `GET`
- **Ruta:** `/api/tanks/{id}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:** `id` (`integer`, obligatorio)
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "SUCCESS",
  "data": {
    "id": 1,
    "project_id": 1,
    "address": {
      "id": 103,
      "address": "Camino de las Huertas s/n",
      "postal_code": "14005",
      "city": "Córdoba",
      "province": "Córdoba",
      "country": "España",
      "latitude": 37.8882,
      "longitude": -4.7794
    },
    "farm_id": 1,
    "farm": {
      "id": 1,
      "name": "Finca Los Álamos"
    },
    "name": "Depósito Gasoil B - Nave Central",
    "product_type": "GASOIL",
    "capacity_liters": 15000.00,
    "current_stock_liters": 8420.50,
    "average_unit_cost": 0.9500,
    "is_active": true,
    "created_at": "2026-03-01T08:00:00Z",
    "updated_at": "2026-03-01T08:00:00Z"
  }
}
```

---

## **SUBTAREA 2.4: `PATCH /api/tanks/{id}` (ACTUALIZAR DEPÓSITO)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Permite actualizar el nombre, la capacidad máxima, el coste medio estimado o la ubicación del depósito.
- **¿Para qué?** Aplica cambios parciales excluyendo `current_stock_liters` (que nunca puede mutar directamente por edición de ficha para evitar inconsistencias de inventario).
- **Método:** `PATCH`
- **Ruta:** `/api/tanks/{id}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:** `id` (`integer`, obligatorio)
- **Payload (`TankUpdateRequest`):**

```json
{
  "name": "Depósito Gasoil B - Nave Central (Aforado)",
  "capacity_liters": 16000.00,
  "average_unit_cost": 0.9800
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "TANK_UPDATED_SUCCESSFULLY",
  "data": {
    "id": 1,
    "project_id": 1,
    "name": "Depósito Gasoil B - Nave Central (Aforado)",
    "product_type": "GASOIL",
    "capacity_liters": 16000.00,
    "current_stock_liters": 8420.50,
    "average_unit_cost": 0.9800,
    "is_active": true,
    "updated_at": "2026-03-16T12:00:00Z"
  }
}
```

---

## **SUBTAREA 2.5: `DELETE /api/tanks/{id}` (BAJA LÓGICA DE DEPÓSITO)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Permite desactivar depósitos dados de baja o en desuso.
- **¿Para qué?** Realiza una baja lógica seteando `is_active = false`. Valida que el depósito no tenga remanente de líquido (`current_stock_liters == 0.00`).
- **Método:** `DELETE`
- **Ruta:** `/api/tanks/{id}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:** `id` (`integer`, obligatorio)
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "TANK_DEACTIVATED_SUCCESSFULLY",
  "data": true
}
```

---

---

## **TAREA 3: ENDPOINTS DE CATÁLOGO DE FITOSANITARIOS OFICIALES (PHYTOSANITARY PRODUCTS)**

**Descripción General:**
Implementar los endpoints de consulta del catálogo ministerial oficial (MAPA/SIEX) para su uso en la biblioteca de productos y en la prescripción de recetas técnicas, incluyendo la matriz de autorizaciones por cultivo y plaga.

---

## **SUBTAREA 3.1: `POST /api/phytosanitary-products/list` (LISTADO DEL CATÁLOGO OFICIAL)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** La pestaña de Fitosanitarios en `/products` requiere buscar productos por nombre comercial, número de registro oficial o sustancia activa, además de filtrar por estado.
- **¿Para qué?** Retorna el listado paginado de la tabla `phytosanitary_products`, incluyendo la matriz anidada de autorizaciones oficiales (`authorizations`), dosis máximas y plazos de seguridad.
- **Método:** `POST`
- **Ruta:** `/api/phytosanitary-products/list`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Payload (`LoadDataEvent` / `ListRequest`):**

```json
{
  "page": 0,
  "rows": 10,
  "search": "Glifosato",
  "filters": {
    "is_active": {
      "value": true
    }
  },
  "withTotals": true
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "SUCCESS",
  "total": 1,
  "totalRegs": 1,
  "data": [
    {
      "id": 1,
      "country_code": "es",
      "official_register_number": "ES-2019-0342",
      "commercial_name": "Herbicida Glifosato 36%",
      "product_type": "Herbicida",
      "holder": "AgroQuímica Ibérica S.A.",
      "active_substances": "Glifosato (360 g/L)",
      "formulation_type": "SL — Concentrado soluble",
      "base_unit": "L",
      "is_official": true,
      "is_active": true,
      "registration_expiry_date": "2028-12-31",
      "authorizations": [
        {
          "id": 1,
          "crop_name": "Olivo",
          "pest_name": "Malas hierbas anuales",
          "max_dose": 4.0000,
          "dose_unit": "L/ha",
          "withdrawal_period_days": 15,
          "max_applications": 3
        },
        {
          "id": 2,
          "crop_name": "Cítricos",
          "pest_name": "Malas hierbas anuales",
          "max_dose": 4.0000,
          "dose_unit": "L/ha",
          "withdrawal_period_days": 15,
          "max_applications": 2
        }
      ]
    }
  ]
}
```

---

## **SUBTAREA 3.2: `GET /api/phytosanitary-products/{id}` (DETALLE DE FITOSANITARIO)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Permite abrir el modal de ficha técnica completa de un fitosanitario oficial (`phytosanitary-detail-modal`).
- **¿Para qué?** Recupera todas las autorizaciones agronómicas vigentes para verificar dosis máximas legales y plazos de seguridad antes de confeccionar una orden de tratamiento.
- **Método:** `GET`
- **Ruta:** `/api/phytosanitary-products/{id}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:** `id` (`integer`, obligatorio)
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "SUCCESS",
  "data": {
    "id": 1,
    "country_code": "es",
    "official_register_number": "ES-2019-0342",
    "commercial_name": "Herbicida Glifosato 36%",
    "product_type": "Herbicida",
    "holder": "AgroQuímica Ibérica S.A.",
    "active_substances": "Glifosato (360 g/L)",
    "formulation_type": "SL — Concentrado soluble",
    "base_unit": "L",
    "is_official": true,
    "is_active": true,
    "registration_expiry_date": "2028-12-31",
    "authorizations": [
      {
        "id": 1,
        "crop_name": "Olivo",
        "pest_name": "Malas hierbas anuales",
        "max_dose": 4.0000,
        "dose_unit": "L/ha",
        "withdrawal_period_days": 15,
        "max_applications": 3
      }
    ]
  }
}
```

---

## **SUBTAREA 3.3: `PATCH /api/phytosanitary-products/{id}` (ACTIVAR / DESACTIVAR FITOSANITARIO OFICIAL)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Los productos oficiales SIEX no pueden borrarse ni alterarse en sus sustancias activas o dosis, pero la empresa agrícola puede decidir no permitir su uso interno en sus fincas.
- **¿Para qué?** Conmuta exclusivamente el flag `is_active`.
- **Método:** `PATCH`
- **Ruta:** `/api/phytosanitary-products/{id}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:** `id` (`integer`, obligatorio)
- **Payload:**

```json
{
  "is_active": false
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "PRODUCT_UPDATED_SUCCESSFULLY",
  "data": {
    "id": 1,
    "is_active": false,
    "updated_at": "2026-03-16T14:00:00Z"
  }
}
```

---

---

## **TAREA 4: ENDPOINTS DE FERTILIZANTES Y ENMIENDAS ORGÁNICAS (FERTILIZER PRODUCTS)**

**Descripción General:**
Implementar las operaciones REST para el catálogo de abonos, enmiendas y compost, tanto de procedencia oficial SIEX como de producción propia, soportando el registro de riquezas nutricionales (N-P-K y materia orgánica).

---

## **SUBTAREA 4.1: `POST /api/fertilizer-products/list` (LISTADO PAGINADO DE FERTILIZANTES)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Permite listar los fertilizantes disponibles en la pestaña de Fertilizantes de `/products` para planificar planes de abonado y registrar compras.
- **¿Para qué?** Consulta la tabla `fertilizer_products`, permitiendo buscar por nombre comercial o fabricante y filtrar por procedencia (`is_official`) o estado.
- **Método:** `POST`
- **Ruta:** `/api/fertilizer-products/list`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Payload (`LoadDataEvent` / `ListRequest`):**

```json
{
  "page": 0,
  "rows": 10,
  "search": "NPK",
  "filters": {
    "is_active": {
      "value": true
    }
  },
  "withTotals": true
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "SUCCESS",
  "total": 1,
  "totalRegs": 1,
  "data": [
    {
      "id": 1,
      "country_code": "es",
      "is_official": true,
      "siex_code": "SIEX-F-00112",
      "commercial_name": "Fertilizante NPK 15-15-15",
      "manufacturer": "Fertiberia S.A.",
      "fertilizer_type": "MINERAL",
      "physical_state": "SOLID",
      "base_unit": "KG",
      "nitrogen_pct": 15.00,
      "phosphorus_pct": 15.00,
      "potassium_pct": 15.00,
      "organic_matter_pct": 0.00,
      "is_active": true
    }
  ]
}
```

---

## **SUBTAREA 4.2: `POST /api/fertilizer-products` (ALTA DE FERTILIZANTE O ENMIENDA PROPIA)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Las explotaciones agrícolas elaboran compost propio, purines o compran enmiendas de formulación a medida que no figuran en el catálogo ministerial SIEX.
- **¿Para qué?** Da de alta un nuevo fertilizante propio (`is_official = false`, `siex_code = null`) con sus riquezas nutricionales para el cuaderno de campo digital.
- **Método:** `POST`
- **Ruta:** `/api/fertilizer-products`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Payload (`FertilizerRequest`):**

```json
{
  "commercial_name": "Compost Vacuno Madurado Finca Norte",
  "manufacturer": "Producción propia / Finca Los Álamos",
  "country_code": "es",
  "fertilizer_type": "ORGANIC",
  "physical_state": "SOLID",
  "base_unit": "KG",
  "nitrogen_pct": 2.10,
  "phosphorus_pct": 1.40,
  "potassium_pct": 2.80,
  "organic_matter_pct": 65.50,
  "is_active": true
}
```

- **Respuesta `201 Created`:**

```json
{
  "error": false,
  "message": "PRODUCT_CREATED_SUCCESSFULLY",
  "data": {
    "id": 2,
    "country_code": "es",
    "is_official": false,
    "siex_code": null,
    "commercial_name": "Compost Vacuno Madurado Finca Norte",
    "manufacturer": "Producción propia / Finca Los Álamos",
    "fertilizer_type": "ORGANIC",
    "physical_state": "SOLID",
    "base_unit": "KG",
    "nitrogen_pct": 2.10,
    "phosphorus_pct": 1.40,
    "potassium_pct": 2.80,
    "organic_matter_pct": 65.50,
    "is_active": true
  }
}
```

---

## **SUBTAREA 4.3: `GET /api/fertilizer-products/{id}` (DETALLE DE FERTILIZANTE)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Permite cargar los datos del fertilizante en el formulario de edición `fertilizer-form-modal`.
- **¿Para qué?** Recupera los porcentajes nutricionales y propiedades físicas para inicializar `FertilizerRequestSignal`.
- **Método:** `GET`
- **Ruta:** `/api/fertilizer-products/{id}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:** `id` (`integer`, obligatorio)
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "SUCCESS",
  "data": {
    "id": 2,
    "country_code": "es",
    "is_official": false,
    "siex_code": null,
    "commercial_name": "Compost Vacuno Madurado Finca Norte",
    "manufacturer": "Producción propia / Finca Los Álamos",
    "fertilizer_type": "ORGANIC",
    "physical_state": "SOLID",
    "base_unit": "KG",
    "nitrogen_pct": 2.10,
    "phosphorus_pct": 1.40,
    "potassium_pct": 2.80,
    "organic_matter_pct": 65.50,
    "is_active": true
  }
}
```

---

## **SUBTAREA 4.4: `PATCH /api/fertilizer-products/{id}` (ACTUALIZAR FERTILIZANTE)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Permite corregir riquezas nutricionales de formulaciones propias o desactivar fertilizantes que ya no se utilizan.
- **¿Para qué?** Si el producto es oficial (`is_official = true`), solo permite mutar `is_active`. Si es propio (`is_official = false`), permite actualizar todos los campos de composición.
- **Método:** `PATCH`
- **Ruta:** `/api/fertilizer-products/{id}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:** `id` (`integer`, obligatorio)
- **Payload:**

```json
{
  "nitrogen_pct": 2.30,
  "organic_matter_pct": 68.00
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "PRODUCT_UPDATED_SUCCESSFULLY",
  "data": {
    "id": 2,
    "commercial_name": "Compost Vacuno Madurado Finca Norte",
    "nitrogen_pct": 2.30,
    "organic_matter_pct": 68.00,
    "is_active": true,
    "updated_at": "2026-03-16T15:00:00Z"
  }
}
```

---

---

## **TAREA 5: ENDPOINTS DE PRODUCTOS GENERALES, HERRAMIENTAS Y REPUESTOS (GENERAL PRODUCTS)**

**Descripción General:**
Implementar las operaciones REST para el catálogo de consumibles, herramientas manuales o mecánicas, repuestos de riego y maquinaria, combustibles y equipos de protección individual (EPIs).

---

## **SUBTAREA 5.1: `POST /api/general-products/list` (LISTADO PAGINADO DE PRODUCTOS GENERALES)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Permite explorar el inventario de herramientas, consumibles y repuestos en la pestaña de Otros Insumos de `/products`.
- **¿Para qué?** Consulta la tabla `general_products`, con soporte para búsqueda por código, marca o nombre y filtrado por categoría (`category: GeneralProductCategory`).
- **Método:** `POST`
- **Ruta:** `/api/general-products/list`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Payload (`LoadDataEvent` / `ListRequest`):**

```json
{
  "page": 0,
  "rows": 10,
  "search": "Felco",
  "filters": {
    "category": {
      "value": "TOOL"
    },
    "is_active": {
      "value": true
    }
  },
  "withTotals": true
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "SUCCESS",
  "total": 1,
  "totalRegs": 1,
  "data": [
    {
      "id": 1,
      "category": "TOOL",
      "code": "TOOL-FEL-002",
      "name": "Tijera de Poda Manual Clásica",
      "brand": "Felco",
      "base_unit": "UD",
      "description": "Tijera suiza de una mano para poda de sarmiento y ramas finas.",
      "is_active": true
    }
  ]
}
```

---

## **SUBTAREA 5.2: `POST /api/general-products` (ALTA DE PRODUCTO GENERAL)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Permite incorporar nuevos insumos y herramientas al catálogo de la empresa.
- **¿Para qué?** Inserta un registro en `general_products` validando la unicidad del código de referencia (`code`) y asignando la categoría y unidad de medida base correspondiente (`UD`, `L`, `KG`, `M`).
- **Método:** `POST`
- **Ruta:** `/api/general-products`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Payload (`GeneralProductRequest`):**

```json
{
  "name": "Gotero Autocompensante 4 L/h Netafim",
  "category": "IRRIGATION_MATERIAL",
  "brand": "Netafim",
  "code": "RIEGO-GOT-04",
  "description": "Gotero botón autocompensante y antidrenante para tubería de 16mm.",
  "base_unit": "UD",
  "is_active": true
}
```

- **Respuesta `201 Created`:**

```json
{
  "error": false,
  "message": "PRODUCT_CREATED_SUCCESSFULLY",
  "data": {
    "id": 2,
    "category": "IRRIGATION_MATERIAL",
    "code": "RIEGO-GOT-04",
    "name": "Gotero Autocompensante 4 L/h Netafim",
    "brand": "Netafim",
    "base_unit": "UD",
    "description": "Gotero botón autocompensante y antidrenante para tubería de 16mm.",
    "is_active": true
  }
}
```

---

## **SUBTAREA 5.3: `GET /api/general-products/{id}` (DETALLE DE PRODUCTO GENERAL)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Para qué?** Retorna la información completa de la herramienta o insumo para alimentar el modal de edición `general-product-form-modal`.
- **Método:** `GET`
- **Ruta:** `/api/general-products/{id}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:** `id` (`integer`, obligatorio)
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "SUCCESS",
  "data": {
    "id": 1,
    "category": "TOOL",
    "code": "TOOL-FEL-002",
    "name": "Tijera de Poda Manual Clásica",
    "brand": "Felco",
    "base_unit": "UD",
    "description": "Tijera suiza de una mano para poda de sarmiento y ramas finas.",
    "is_active": true
  }
}
```

---

## **SUBTAREA 5.4: `PATCH /api/general-products/{id}` (ACTUALIZAR PRODUCTO GENERAL)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Permite actualizar la descripción, marca o desactivar un insumo.
- **¿Para qué?** Aplica cambios parciales (`GeneralProductRequestSignal.toPatch()`). Como todo producto, nunca se elimina físicamente para preservar el historial de movimientos de stock.
- **Método:** `PATCH`
- **Ruta:** `/api/general-products/{id}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:** `id` (`integer`, obligatorio)
- **Payload:**

```json
{
  "description": "Tijera suiza de una mano para poda de sarmiento (Revisión 2026).",
  "is_active": true
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "PRODUCT_UPDATED_SUCCESSFULLY",
  "data": {
    "id": 1,
    "category": "TOOL",
    "code": "TOOL-FEL-002",
    "name": "Tijera de Poda Manual Clásica",
    "brand": "Felco",
    "base_unit": "UD",
    "description": "Tijera suiza de una mano para poda de sarmiento (Revisión 2026).",
    "is_active": true
  }
}
```
