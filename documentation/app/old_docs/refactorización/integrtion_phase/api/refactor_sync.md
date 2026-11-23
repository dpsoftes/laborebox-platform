## **TAREA: INCLUIR `avatar_url` EN `WorkerSyncResource` (`bootstrap` Y `delta`)**

**Descripción General:**
Ampliar `WorkerSyncResource` en `api_2026` para que tanto la carga inicial (`POST /api/app/sync/bootstrap`) como la sincronización incremental (`GET /api/app/sync/delta`) incluyan el campo opcional `avatar_url` en cada trabajador (`data.workers`), evitando que la app móvil tenga que hacer peticiones N+1 al módulo de `Files` para mostrar avatares.

---

## **SUBTAREA 1.1: EXPONER `avatar_url` EN `WorkerSyncResource`**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Actualmente el avatar de un sujeto se almacena en la tabla `files` (`owner_type = 'subject'`, `owner_id = subject_id`, `custom_type = 'AVATAR'`) y `WorkerSyncResource` no lo incluye. En móvil, hacer una petición por cada trabajador de la cuadrilla para obtener su URL penaliza el rendimiento y rompe el uso sin conexión.
- **¿Para qué?** Entregar `avatar_url` (`string | null`) directamente en `data.workers` durante `bootstrap` y `delta` para que `agrogenil-app` lo persista en `LocalWorkers.avatarUrl` y pinte la imagen por URL cuando haya cobertura.

**Reglas de Negocio y Restricciones:**

1. **Campo opcional:** Si el sujeto no tiene fichero `AVATAR` activo, devolver `null`.
2. **Sin descarga binaria en Sync:** Solo se devuelve la URL pública/firmada (`files.url`), nunca base64.
3. **Evitar N+1:** Precargar la relación de avatar en la consulta de `SyncBootstrapService` / `SyncDeltaService` (o resolverlo con eager loading).

- **Endpoints afectados:**

  - `POST /api/app/sync/bootstrap`
  - `GET /api/app/sync/delta`
- **Ejemplo de item en `data.workers`:**

```json
{
  "id": 142,
  "subject_id": 315,
  "name": "Ahmed El Mansouri",
  "last_names": null,
  "national_id": "Y1234567K",
  "avatar_url": "https://cdn.laborebox.com/files/subjects/315/avatar.jpg",
  "supplier_id": null,
  "supplier_name": null,
  "position_id": 4,
  "position_name": "Peón agrícola",
  "contract_start_date": "2026-10-09",
  "contract_end_date": null,
  "is_active": true
}
```

### **Propuesta Orientativa Eloquent (Backend)**

> **Aviso:** Los siguientes fragmentos son **estrictamente propuestas orientativas**. Corresponde exclusivamente al **equipo de backend** decidir si aplicarlos o utilizar otro criterio arquitectónico o técnico que consideren oportuno.

```php
<?php

// En App\Sync\Pull\Resources\WorkerSyncResource::toArray()
'avatar_url' => $this->subject?->avatarFile?->url,
```

---

## **Criterios de Aceptación**

- [ ] `POST /api/app/sync/bootstrap` y `GET /api/app/sync/delta` devuelven `avatar_url` (`string | null`) en cada elemento de `data.workers`.
- [ ] Sin consultas N+1 al construir la colección de trabajadores.
