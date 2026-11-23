## **TAREA 1: MODELO DE PERSISTENCIA Y MIGRACIONES DE BASE DE DATOS (PROVEEDORES DE PROYECTO Y TARIFAS)**

**Descripción General:**
Implementar las migraciones de base de datos MySQL para el subsistema de Proveedores de Proyecto y su catálogo histórico de tarifas pactadas por tarea en LaboreBox CRM. La vinculación se realiza directamente contra la tabla madre `subjects` (filtrando por rol `PROVIDER`), permitiendo a cada proveedor operar en múltiples proyectos y disponer de tarifas específicas con importes desglosados en JSON según las unidades de coste (`CostUnit`) admitidas por cada labor.

---

## **SUBTAREA 1.1: TABLA `project_providers` (VINCULACIÓN DE PROVEEDORES A PROYECTO)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** En el sector agropecuario, los proveedores de mano de obra (ETT) y subcontratas de servicios prestan servicios en explotaciones y proyectos específicos, pudiendo estar activos en unos proyectos mientras están inactivos en otros. Por principios arquitectónicos de LaboreBox, todos los actores son **Sujetos** (tabla `subjects`), por lo que la vinculación se realiza directamente contra el ID del Sujeto (con rol `PROVIDER`), sin acoplarlo innecesariamente a perfiles auxiliares.
- **¿Para qué?** Sirve para delimitar el alcance operativo de cada proveedor dentro de una finca/proyecto concreto, permitiendo consultar únicamente los proveedores asignados al gestionar cuadrillas, partes de trabajo o imputaciones de costes de esa explotación, además de permitir activar o suspender temporalmente a un proveedor en un proyecto sin afectar su relación en otros proyectos de la empresa.

**Reglas de Negocio y Restricciones:**

1. **Unicidad:** Un mismo proveedor (`subject_id`) no puede estar duplicado en el mismo proyecto (`project_id`). Se implementa restricción única `idx_proj_prov_unique`.
2. **Integridad:** Las claves foráneas protegen la integridad relacional impidiendo borrar proyectos o sujetos que tengan vinculaciones activas (`ON DELETE RESTRICT`).

| **Campo** | **Tipo MySQL** | **Nulo** | **Default**                                 | **Descripción**                                                            |
| :-------------- | :------------------- | :------------- | :------------------------------------------------ | :-------------------------------------------------------------------------------- |
| `id`          | `BIGINT UNSIGNED`  | NO             | AUTO_INCREMENT                                    | Clave primaria autoincremental                                                    |
| `project_id`  | `BIGINT UNSIGNED`  | NO             | -                                                 | FK ->`projects.id` (Proyecto agrícola en el que opera el proveedor)            |
| `subject_id`  | `BIGINT UNSIGNED`  | NO             | -                                                 | FK ->`subjects.id` (Enlace directo a tabla madre `subjects` con rol PROVIDER) |
| `is_active`   | `TINYINT(1)`       | NO             | `1`                                             | Estado operativo del proveedor en este proyecto (1 = Activo, 0 = Inactivo)        |
| `assigned_at` | `TIMESTAMP`        | NO             | `CURRENT_TIMESTAMP`                             | Fecha y hora de vinculación al proyecto                                          |
| `created_at`  | `TIMESTAMP`        | NO             | `CURRENT_TIMESTAMP`                             | Fecha de creación del registro                                                   |
| `updated_at`  | `TIMESTAMP`        | NO             | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Fecha de última modificación                                                    |

```sql
CREATE TABLE `project_providers` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `project_id` BIGINT UNSIGNED NOT NULL,
  `subject_id` BIGINT UNSIGNED NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `assigned_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_proj_prov_unique` (`project_id`, `subject_id`),
  KEY `idx_proj_prov_project` (`project_id`),
  KEY `idx_proj_prov_subject` (`subject_id`),
  KEY `idx_proj_prov_status` (`is_active`),
  CONSTRAINT `fk_project_providers_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_project_providers_subject` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## **SUBTAREA 1.2: TABLA `project_provider_rates` (HISTÓRICO DE TARIFAS Y PRECIOS PACTADOS POR TAREA)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Los acuerdos económicos con empresas de trabajo temporal y subcontratistas varían según la labor realizada (recolección, poda, tratamientos, etc.) y sufren revisiones periódicas (convenios anuales, cambios de temporada o campañas). Además, una misma tarea puede liquidarse bajo múltiples unidades métricas simultáneas (por ejemplo, la recolección puede tener precio por hora `HOUR` y precio por kilo recolectado `KG`).
- **¿Para qué?** Esta tabla almacena el histórico completo de tarifas pactadas por proveedor y tarea con sus fechas de inicio y fin de vigencia. El campo `prices JSON` permite flexibilizar la estructura de importes adaptándose de forma dinámica a las unidades de coste (`CostUnit`) definidas en la tarea maestra, sin necesidad de crear columnas fijas por cada unidad existente o futura.

**Reglas de Negocio y Restricciones:**

1. **Estructura JSON de Precios:** El campo `prices` debe almacenar un objeto clave-valor donde cada clave es un enum válido de `CostUnit` (`HOUR`, `KG`, `UNIT`, `TREES`, `HECTARE`, `METER`) y el valor es el importe numérico pactado en euros (ej. `{"HOUR": 12.50, "KG": 0.15}`).
2. **Vigencia Temporal:** `end_date = NULL` identifica la tarifa que se encuentra actualmente en vigor. Cuando se pacta una nueva tarifa para la misma tarea, la tarifa anterior debe cerrarse seteando su `end_date` al día previo al nuevo `start_date`.
3. **Casacada:** Si se elimina la vinculación `project_providers`, sus tarifas históricas se eliminan en cascada (`ON DELETE CASCADE`). La tarea maestra no puede eliminarse si tiene tarifas asignadas (`ON DELETE RESTRICT`).

| **Campo**         | **Tipo MySQL** | **Nulo** | **Default**                                 | **Descripción**                                                                |
| :---------------------- | :------------------- | :------------- | :------------------------------------------------ | :------------------------------------------------------------------------------------ |
| `id`                  | `BIGINT UNSIGNED`  | NO             | AUTO_INCREMENT                                    | Clave primaria autoincremental                                                        |
| `project_provider_id` | `BIGINT UNSIGNED`  | NO             | -                                                 | FK ->`project_providers.id` (Proveedor vinculado al proyecto)                       |
| `task_id`             | `BIGINT UNSIGNED`  | NO             | -                                                 | FK ->`tasks.id` (Tarea o labor agrícola a la que aplica el cuadro de precios)      |
| `start_date`          | `DATE`             | NO             | -                                                 | Fecha de inicio de vigencia de la tarifa pactada                                      |
| `end_date`            | `DATE`             | SÍ            | `NULL`                                          | Fecha de fin de vigencia (`NULL` indica tarifa actualmente en vigor)                |
| `prices`              | `JSON`             | NO             | -                                                 | Diccionario JSON con los importes según`CostUnit`: `{"HOUR": 12.50, "KG": 0.15}` |
| `created_at`          | `TIMESTAMP`        | NO             | `CURRENT_TIMESTAMP`                             | Fecha de creación del registro                                                       |
| `updated_at`          | `TIMESTAMP`        | NO             | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Fecha de última modificación                                                        |

```sql
CREATE TABLE `project_provider_rates` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `project_provider_id` BIGINT UNSIGNED NOT NULL,
  `task_id` BIGINT UNSIGNED NOT NULL,
  `start_date` DATE NOT NULL,
  `end_date` DATE NULL DEFAULT NULL,
  `prices` JSON NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_ppr_provider` (`project_provider_id`),
  KEY `idx_ppr_task` (`task_id`),
  KEY `idx_ppr_prov_task` (`project_provider_id`, `task_id`),
  KEY `idx_ppr_prov_task_start` (`project_provider_id`, `task_id`, `start_date`),
  CONSTRAINT `fk_ppr_provider` FOREIGN KEY (`project_provider_id`) REFERENCES `project_providers` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_ppr_task` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

---

## **TAREA 2: ENDPOINTS DEL MÓDULO DE PROVEEDORES DE PROYECTO Y TARIFAS**

**Descripción General:**
Implementar los controladores, requests, validaciones y servicios REST para gestionar la vinculación de proveedores a proyectos, consulta de catálogos y mantenimiento del cuadro histórico de tarifas por labor agrícola.

---

## **SUBTAREA 2.1: `GET /api/tasks/simple-list` (AMPLIACIÓN CON PARÁMETRO WITHCOSTS)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** En la interfaz de configuración de tarifas de un proveedor (tanto en modales de alta como en tablas de edición), al seleccionar una tarea es obligatorio conocer de antemano qué unidades de coste admite (`cost_units`, por ej: Horas, Kilos, Árboles) para renderizar dinámicamente los campos de input de precio correspondientes. Sin este parámetro, el frontend tendría que hacer peticiones pesadas al catálogo completo de tareas (`TaskDto`).
- **¿Para qué?** Permite que un único endpoint ultrarrápido sirva tanto a los desplegables simples habituales (`withCosts=false`, devolviendo solo `id` y `name`) como a los editores de tarifas avanzadas (`withCosts=true`, devolviendo además `code` y el array `cost_units: CostUnit[]`), optimizando el ancho de banda y la velocidad de carga en la aplicación.
- **Método:** `GET`
- **Ruta:** `/api/tasks/simple-list?withCosts={true|false}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Query:**

  - `withCosts` (`boolean`, opcional, por defecto `false`): Si es `true`, la respuesta incluye el código de la labor (`code`) y el array de unidades de coste permitidas (`cost_units: CostUnit[]`).
- **Respuesta `200 OK` (Por defecto, `withCosts=false`):**

```json
{
  "error": false,
  "message": "SUCCESS",
  "data": [
    {
      "id": 10,
      "name": "101 - Recolección con Vibrador",
      "type": "Recolección"
    },
    {
      "id": 11,
      "name": "102 - Poda Manual",
      "type": "Poda"
    }
  ]
}
```

- **Respuesta `200 OK` (Con costes, `withCosts=true`):**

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
    }
  ]
}
```

---

## **SUBTAREA 2.2: `POST /api/projects/{projectId}/providers/list` (LISTADO PAGINADO DE PROVEEDORES DEL PROYECTO)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** La pestaña de proveedores dentro del detalle del proyecto requiere una vista tabular paginada que permita a los gestores de finca buscar rápidamente proveedores por razón social, CIF o nombre comercial, filtrar por estado operativo (activos/inactivos) y visualizar de un vistazo cuántas tarifas tienen configuradas.
- **¿Para qué?** Retorna la lista paginada de proveedores vinculados en `project_providers` enriquecida con los datos fiscales de la tabla `subjects` (nombre, CIF, tipo de proveedor ETT/Subcontrata) y el conteo computado de tarifas (`rates_count`), facilitando la navegación y la toma de decisiones.
- **Método:** `POST`
- **Ruta:** `/api/projects/{projectId}/providers/list`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:** `projectId` (`integer`, obligatorio)
- **Payload (`ProjectProviderListRequest`):**

```json
{
  "search": "AgroSur",
  "is_active": true,
  "page": 1,
  "limit": 20
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "SUCCESS",
  "total": 2,
  "page": 1,
  "limit": 20,
  "data": [
    {
      "id": 1,
      "project_id": 5,
      "subject_id": 102,
      "name": "Servicios Agrícolas del Sur S.L.",
      "tradename": "AgroSur Servicios",
      "tax_id": "B12345678",
      "supplier_type": "ETT",
      "is_active": true,
      "assigned_at": "2026-03-01T08:00:00Z",
      "rates_count": 3
    },
    {
      "id": 2,
      "project_id": 5,
      "subject_id": 108,
      "name": "Maquinaria y Cuadrillas Levantinas S.A.",
      "tradename": "Levante Agro",
      "tax_id": "A87654321",
      "supplier_type": "SUBCONTRACT",
      "is_active": true,
      "assigned_at": "2026-03-10T09:30:00Z",
      "rates_count": 1
    }
  ]
}
```

---

## **SUBTAREA 2.3: `GET /api/projects/{projectId}/providers/available-subjects` (CATÁLOGO DE PROVEEDORES DISPONIBLES)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Cuando el usuario pulsa en el botón "Añadir Proveedor" dentro de un proyecto, se abre un modal con un selector de búsqueda. No se deben mostrar proveedores que ya están vinculados a ese proyecto para evitar errores de duplicidad.
- **¿Para qué?** Consulta la base de datos de Sujetos globales filtrando por aquellos que tengan asignado el rol `PROVIDER` y ejecutando un `LEFT JOIN` / `NOT IN` contra `project_providers` para el `projectId` dado, retornando únicamente los candidatos elegibles para su vinculación.
- **Método:** `GET`
- **Ruta:** `/api/projects/{projectId}/providers/available-subjects`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:** `projectId` (`integer`, obligatorio)
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "SUCCESS",
  "data": [
    {
      "id": 115,
      "name": "Cuadrillas del Guadalquivir S.L.",
      "tradename": "Guadalquivir ETT",
      "tax_id": "B99887766",
      "supplier_type": "ETT"
    },
    {
      "id": 120,
      "name": "Tratamientos y Recolecciones Mancha S.L.",
      "tradename": "ManchaAgro",
      "tax_id": "B44556677",
      "supplier_type": "SUBCONTRACT"
    }
  ]
}
```

---

## **SUBTAREA 2.4: `POST /api/projects/{projectId}/providers` (VINCULAR PROVEEDOR AL PROYECTO)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Es la acción transaccional que formaliza la incorporación de un proveedor a la explotación agrícola seleccionada.
- **¿Para qué?** Inserta un nuevo registro en la tabla `project_providers`, validando previamente que el sujeto exista, posea el rol `PROVIDER` y no esté ya registrado en ese proyecto. Retorna el DTO completo del proveedor vinculado listo para ser insertado en la tabla de la vista sin necesidad de recargar la página.
- **Método:** `POST`
- **Ruta:** `/api/projects/{projectId}/providers`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:** `projectId` (`integer`, obligatorio)
- **Payload (`ProjectProviderCreateRequest`):**

```json
{
  "subject_id": 115,
  "is_active": true,
  "assigned_at": "2026-03-15T10:00:00Z"
}
```

- **Respuesta `201 Created`:**

```json
{
  "error": false,
  "message": "PROVIDER_ASSIGNED_SUCCESSFULLY",
  "data": {
    "id": 3,
    "project_id": 5,
    "subject_id": 115,
    "name": "Cuadrillas del Guadalquivir S.L.",
    "tradename": "Guadalquivir ETT",
    "tax_id": "B99887766",
    "supplier_type": "ETT",
    "is_active": true,
    "assigned_at": "2026-03-15T10:00:00Z",
    "rates_count": 0
  }
}
```

---

## **SUBTAREA 2.5: `GET /api/projects/{projectId}/providers/{id}` (DETALLE DE PROVEEDOR Y TARIFAS)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Al entrar al modo de edición o consulta detallada de un proveedor de proyecto, el usuario necesita ver en una sola pantalla los datos identificativos y de contacto de la empresa (email, teléfono, CIF) junto con el desglose íntegro de su histórico de tarifas y precios pactados por tarea.
- **¿Para qué?** Agrega los datos del Sujeto vinculado (`subject_info`) y realiza un join con `project_provider_rates` y `tasks` para resolver los nombres de las tareas (`task_name`), códigos (`task_code`) y el estado de vigencia actual (`is_current`), proporcionando toda la información requerida para la UI.
- **Método:** `GET`
- **Ruta:** `/api/projects/{projectId}/providers/{id}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:**

  - `projectId` (`integer`, obligatorio): ID del proyecto
  - `id` (`integer`, obligatorio): ID de la vinculación (`project_providers.id`)
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "SUCCESS",
  "data": {
    "id": 1,
    "project_id": 5,
    "subject_id": 102,
    "is_active": true,
    "assigned_at": "2026-03-01T08:00:00Z",
    "subject_info": {
      "name": "Servicios Agrícolas del Sur S.L.",
      "tradename": "AgroSur Servicios",
      "tax_id": "B12345678",
      "email": "contacto@agrosur.com",
      "phone": "+34 954 000 111"
    },
    "rates": [
      {
        "id": 1,
        "project_provider_id": 1,
        "task_id": 10,
        "task_code": "101",
        "task_name": "Recolección con Vibrador",
        "start_date": "2026-01-01",
        "end_date": null,
        "prices": {
          "HOUR": 12.50,
          "KG": 0.15
        },
        "is_current": true
      },
      {
        "id": 2,
        "project_provider_id": 1,
        "task_id": 11,
        "task_code": "102",
        "task_name": "Poda Manual",
        "start_date": "2026-01-01",
        "end_date": null,
        "prices": {
          "HOUR": 11.00,
          "TREES": 1.25
        },
        "is_current": true
      }
    ]
  }
}
```

---

## **SUBTAREA 2.6: `PUT /api/projects/{projectId}/providers/{id}` (ACTUALIZAR ESTADO DEL PROVEEDOR)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Un proveedor puede dejar de operar temporalmente en un proyecto (por ejemplo, al finalizar la temporada de recogida de aceituna o fruta) sin que ello implique tener que borrar su registro histórico o desvincularlo permanentemente.
- **¿Para qué?** Permite alternar de manera rápida el flag `is_active` desde un interruptor/switch en la tabla o desde el formulario de edición, inhabilitando su selección en nuevos partes de trabajo pero preservando la integridad de las imputaciones ya registradas.
- **Método:** `PUT`
- **Ruta:** `/api/projects/{projectId}/providers/{id}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:**

  - `projectId` (`integer`, obligatorio)
  - `id` (`integer`, obligatorio): ID de la vinculación (`project_providers.id`)
- **Payload (`ProjectProviderUpdateRequest`):**

```json
{
  "is_active": false
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "PROVIDER_UPDATED_SUCCESSFULLY",
  "data": {
    "id": 1,
    "project_id": 5,
    "subject_id": 102,
    "name": "Servicios Agrícolas del Sur S.L.",
    "tradename": "AgroSur Servicios",
    "tax_id": "B12345678",
    "supplier_type": "ETT",
    "is_active": false,
    "assigned_at": "2026-03-01T08:00:00Z",
    "rates_count": 2
  }
}
```

---

## **SUBTAREA 2.7: `DELETE /api/projects/{projectId}/providers/{id}` (DESVINCULAR PROVEEDOR DEL PROYECTO)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Si un usuario vinculó por error un proveedor a un proyecto o si se desea cancelar la relación antes de que haya comenzado la actividad operativa, debe ser posible eliminar la vinculación.
- **¿Para qué?** Elimina el registro de `project_providers` y todas sus tarifas asociadas en `project_provider_rates`. Si el proveedor ya tiene partes de trabajo u operaciones vinculadas en el backend, el servicio debe rechazar el borrado físico (`400 Bad Request`) sugiriendo desactivar el proveedor mediante `PUT` para preservar la trazabilidad contable.
- **Método:** `DELETE`
- **Ruta:** `/api/projects/{projectId}/providers/{id}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:**

  - `projectId` (`integer`, obligatorio)
  - `id` (`integer`, obligatorio): ID de la vinculación (`project_providers.id`)
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "PROVIDER_UNLINKED_SUCCESSFULLY",
  "data": true
}
```

---

## **SUBTAREA 2.8: `POST /api/projects/{projectId}/providers/{providerId}/rates` (CREAR TARIFA PARA TAREA)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Cada vez que se acuerda el precio de una nueva tarea con el proveedor o se renegocia un cuadro de precios para una nueva campaña, se debe dar de alta una nueva tarifa con su fecha de inicio.
- **¿Para qué?** Inserta el registro en `project_provider_rates` guardando el diccionario JSON de importes pactados. Si ya existía una tarifa activa (`end_date IS NULL`) para la misma tarea, el backend automáticamente actualiza la fecha fin de la tarifa anterior al día anterior a `start_date`, garantizando la continuidad histórica sin solapamientos indebidos.
- **Método:** `POST`
- **Ruta:** `/api/projects/{projectId}/providers/{providerId}/rates`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:**

  - `projectId` (`integer`, obligatorio)
  - `providerId` (`integer`, obligatorio): ID de la vinculación (`project_providers.id`)
- **Payload (`ProjectProviderRateCreateRequest`):**

```json
{
  "task_id": 10,
  "start_date": "2026-03-01",
  "end_date": null,
  "prices": {
    "HOUR": 14.00,
    "KG": 0.18
  }
}
```

- **Respuesta `201 Created`:**

```json
{
  "error": false,
  "message": "RATE_CREATED_SUCCESSFULLY",
  "data": {
    "id": 4,
    "project_provider_id": 1,
    "task_id": 10,
    "task_code": "101",
    "task_name": "Recolección con Vibrador",
    "start_date": "2026-03-01",
    "end_date": null,
    "prices": {
      "HOUR": 14.00,
      "KG": 0.18
    },
    "is_current": true
  }
}
```

---

## **SUBTAREA 2.9: `PUT /api/projects/{projectId}/providers/{providerId}/rates/{rateId}` (ACTUALIZAR TARIFA DE PROVEEDOR)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Permite subsanar errores en la introducción de los importes acordados o ajustar manualmente las fechas de vigencia pactadas (por ejemplo, adelantar o retrasar el inicio de una tarifa o asignar una fecha de fin de vigencia).
- **¿Para qué?** Actualiza los campos de fecha e importes del registro `project_provider_rates` especificado por `rateId`, validando que los precios sigan correspondiendo a unidades válidas de `CostUnit` permitidas por la labor.
- **Método:** `PUT`
- **Ruta:** `/api/projects/{projectId}/providers/{providerId}/rates/{rateId}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:**

  - `projectId` (`integer`, obligatorio)
  - `providerId` (`integer`, obligatorio): ID de la vinculación (`project_providers.id`)
  - `rateId` (`integer`, obligatorio): ID de la tarifa (`project_provider_rates.id`)
- **Payload (`ProjectProviderRateUpdateRequest`):**

```json
{
  "start_date": "2026-03-01",
  "end_date": "2026-12-31",
  "prices": {
    "HOUR": 15.00,
    "KG": 0.20
  }
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "RATE_UPDATED_SUCCESSFULLY",
  "data": {
    "id": 4,
    "project_provider_id": 1,
    "task_id": 10,
    "task_code": "101",
    "task_name": "Recolección con Vibrador",
    "start_date": "2026-03-01",
    "end_date": "2026-12-31",
    "prices": {
      "HOUR": 15.00,
      "KG": 0.20
    },
    "is_current": true
  }
}
```

---

## **SUBTAREA 2.10: `DELETE /api/projects/{projectId}/providers/{providerId}/rates/{rateId}` (ELIMINAR TARIFA)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Si se creó una tarifa por equivocación o se canceló un acuerdo comercial antes de imputar jornadas en los partes de trabajo, el gestor debe poder suprimir dicha tarifa del catálogo del proveedor.
- **¿Para qué?** Realiza el borrado físico del registro en `project_provider_rates` impidiendo que sea utilizada para liquidar partes futuros.
- **Método:** `DELETE`
- **Ruta:** `/api/projects/{projectId}/providers/{providerId}/rates/{rateId}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Path:**

  - `projectId` (`integer`, obligatorio)
  - `providerId` (`integer`, obligatorio): ID de la vinculación (`project_providers.id`)
  - `rateId` (`integer`, obligatorio): ID de la tarifa (`project_provider_rates.id`)
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "RATE_DELETED_SUCCESSFULLY",
  "data": true
}
```
---