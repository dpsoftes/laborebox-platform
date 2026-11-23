## **TAREA 1: CONCURRENCIA OPTIMISTA (`row_version`) EN TABLAS DE CUADRILLAS**

**Descripción General:**
Añadir el campo `row_version` a las tablas de cuadrillas (`crews`, `crew_daily`, `crew_daily_workers`) en MySQL (`api_2026`) para habilitar bloqueo optimista en ediciones y borrados concurrentes entre la App Móvil (`agrogenil-app`) y el CRM.

---

## **SUBTAREA 1.1: `ALTER TABLE` PARA `crews`, `crew_daily` Y `crew_daily_workers`**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** El `client_uuid` protege las creaciones (`POST`) frente a duplicados, pero no impide que una edición (`PATCH`/`PUT`) o borrado (`DELETE`) offline pise cambios realizados previamente en el CRM.
- **¿Para qué?** Disponer de un contador entero por fila (`row_version`) que se inicializa en `1` al crear y sube `+1` únicamente cuando hay cambios reales (`isDirty()`).

| **Tabla**        | **Campo** | **Tipo MySQL** | **Nulo** | **Default** | **Descripción**                                                  |
| :--------------------- | :-------------- | :------------------- | :------------- | :---------------- | :---------------------------------------------------------------------- |
| `crews`              | `row_version` | `INT UNSIGNED`     | NO             | `1`             | Versión de fila para edición de cuadrilla *(si se edita desde App)* |
| `crew_daily`         | `row_version` | `INT UNSIGNED`     | NO             | `1`             | Versión de fila para concurrencia en diario de cuadrilla               |
| `crew_daily_workers` | `row_version` | `INT UNSIGNED`     | NO             | `1`             | Versión de fila para concurrencia en líneas de asistencia             |

```sql
ALTER TABLE `crews`
  ADD COLUMN `row_version` INT UNSIGNED NOT NULL DEFAULT 1 AFTER `is_active`;

ALTER TABLE `crew_daily`
  ADD COLUMN `row_version` INT UNSIGNED NOT NULL DEFAULT 1 AFTER `status`;

ALTER TABLE `crew_daily_workers`
  ADD COLUMN `row_version` INT UNSIGNED NOT NULL DEFAULT 1 AFTER `observations`;
```

---

## **TAREA 2: VALIDACIÓN DE CONCURRENCIA Y `error_code` EN ENDPOINTS DE CUADRILLAS**

**Descripción General:**
Actualizar los endpoints de escritura (`PATCH`/`PUT`/`DELETE`) y respuesta de Cuadrillas en `api_2026` para validar `row_version` y devolver `409 Conflict` cuando exista colisión o bloqueo administrativo.

---

## **SUBTAREA 2.1: VALIDACIÓN DE `row_version` Y RESPUESTA `409 Conflict`**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Si un registro de cuadrilla o diario fue modificado o validado en el CRM mientras el encargado estaba offline, una actualización posterior desde la App sobrescribiría los datos del CRM.
- **¿Para qué?** Validar `row_version` en el servidor antes de aplicar cambios y rechazar con `409 Conflict` (`ROW_VERSION_CONFLICT` / `DIARY_LOCKED_BY_ADMIN`) para que el Outbox detenga los reintentos.

**Reglas de Negocio y Restricciones:**

1. **Incremento condicional (`isDirty()`):** El Trait/Observer en Eloquent solo incrementa `row_version` si `$model->isDirty()` es `true`. Un `PATCH` sin cambios reales no altera la versión.
2. **Validación optimista:** En `PATCH`/`PUT`/`DELETE` desde App, si `request.row_version != model.row_version`, rechazar con `409 Conflict` y `error_code: "ROW_VERSION_CONFLICT"`.
3. **Diario validado:** Si `crew_daily.status == 'VALIDATED'`, rechazar cualquier modificación con `409 Conflict` y `error_code: "DIARY_LOCKED_BY_ADMIN"`.
4. **Serialización:** Incluir `row_version` en los `*Resource` y `*SyncResource` (`bootstrap` / `delta`).

- **Respuesta `409 Conflict`:**

```json
{
  "error": true,
  "message": "El registro ha sido modificado por otro usuario en el CRM.",
  "error_code": "ROW_VERSION_CONFLICT",
  "data": null
}
```

### **Propuesta Orientativa Eloquent (Backend)**

> **Aviso:** Los siguientes fragmentos son **estrictamente propuestas orientativas**. Corresponde exclusivamente al **equipo de backend** decidir si aplicarlos o utilizar otro criterio arquitectónico o técnico que consideren oportuno.

```php
<?php

namespace App\Common\Traits;

use Illuminate\Database\Eloquent\Model;

trait HasRowVersion
{
    public static function bootHasRowVersion(): void
    {
        static::updating(function (Model $model): void {
            if ($model->isDirty()) {
                $model->row_version = ((int) $model->getOriginal('row_version', 1)) + 1;
            }
        });
    }
}
```
