# Especificaciones de Backend y Contratos API (`api_2026`)

Este directorio contiene las especificaciones técnicas y contratos de backend necesarios para la integración de `agrogenil-app`:

| Documento | Descripción y Contenido | Estado |
| :--- | :--- | :---: |
| 📄 [`cambios_iniciales_backend.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/integrtion_phase/api/cambios_iniciales_backend.md) | **Cimientos Iniciales de Backend:**<br>• Servidor WebSockets (Laravel Reverb, canales privados, heartbeat e invalidación).<br>• Incorporación de `client_uuid` para idempotencia y correlación offline.<br>• Tablas de sincronización (`sync_changelog`, `sync_audit_logs`, `sync_conflicts`). | ✅ Completado |
| 📄 [`db_sync_clickup.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/integrtion_phase/api/db_sync_clickup.md) | **Tareas de BD Formato ClickUp (Sync & client_uuid):**<br>• Migraciones DDL completas (`sync_changelog`, `sync_audit_logs`, `sync_conflicts`).<br>• `ALTER TABLE` para `client_uuid` en tablas existentes (`stock_movements`, `delivery_notes`).<br>• Trait `Syncable` para Eloquent y política de purga de logs. | ✅ Completado |
| 📄 [`endpoints_sync_clickup.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/integrtion_phase/api/endpoints_sync_clickup.md) | **Endpoints Formato ClickUp (Sockets & Sync Tablas Existentes):**<br>• Autenticación Reverb (`POST /api/broadcasting/auth`) y protocolo Heartbeat.<br>• Sincronización de maestros existentes (`POST /api/app/sync/bootstrap`, `GET /api/app/sync/delta`).<br>• Mutaciones de almacén (`POST /api/app/stocks/movements`, `POST /api/app/delivery-notes`) y telemetría. | ✅ Completado |
| 📄 `endpoints_operativos_faltantes.md` | **Contratos OpenAPI y DTOs de los Endpoints de Campo Faltantes:**<br>• Diario de Cuadrillas, Imputación de Tareas, Incidencias y Flujo 104. | ⏳ Siguiente Paso |
