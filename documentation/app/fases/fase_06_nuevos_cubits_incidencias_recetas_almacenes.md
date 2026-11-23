# Fase 6: Nuevos Cubits de Campo (Adaptación In-Place y Archivo en app-2025)

**Objetivo:** Adaptar las pantallas existentes de Incidencias, Recetas, Almacenes y Muestras para conectarlas a 3 nuevos Cubits dedicados (`IncidentsCubit`, `RecipesCubit`, `WarehousesCubit`), **trasladando los servicios y 26 entidades legacy de campo al directorio `app-2025/`** con su misma estructura de carpetas.

**Endpoints Backend 2026 Involucrados:**
- `GET/POST /api/incidents` (Mock Local / OpenAPI 2026)
- `GET/POST /api/recipes` (Mock Local / OpenAPI 2026)
- `GET /api/warehouses/campaign/{id}` (Mock Local / OpenAPI 2026)
- `GET /api/warehouses/{id}/products` (Mock Local / OpenAPI 2026)
- `POST /api/warehouses/{id}/adjust-stock` (Mock Local / OpenAPI 2026)

---

## 1. Traslado de Archivos Obsoletos a `app-2025/` (Fin de Fase 6)

En lugar de borrar el código antiguo, **se mueve a `app-2025/` conservando la ruta idéntica**:

```bash
# Crear directorios de destino
mkdir -p app-2025/lib/services/http_services
mkdir -p app-2025/lib/entities

# Traslado de servicios
git mv lib/services/http_services/ticket_services.dart app-2025/lib/services/http_services/ticket_services.dart
git mv lib/services/http_services/ticket_comment_services.dart app-2025/lib/services/http_services/ticket_comment_services.dart
git mv lib/services/http_services/ticket_files_services.dart app-2025/lib/services/http_services/ticket_files_services.dart
git mv lib/services/http_services/recipe_services.dart app-2025/lib/services/http_services/recipe_services.dart
git mv lib/services/http_services/warehouses_services.dart app-2025/lib/services/http_services/warehouses_services.dart

# Traslado de entidades (26 archivos)
git mv lib/entities/ticket.dart app-2025/lib/entities/ticket.dart
git mv lib/entities/ticket_comment.dart app-2025/lib/entities/ticket_comment.dart
git mv lib/entities/ticket_type.dart app-2025/lib/entities/ticket_type.dart
git mv lib/entities/recipe.dart app-2025/lib/entities/recipe.dart
git mv lib/entities/recipe_product.dart app-2025/lib/entities/recipe_product.dart
git mv lib/entities/treatment.dart app-2025/lib/entities/treatment.dart
git mv lib/entities/warehouse.dart app-2025/lib/entities/warehouse.dart
git mv lib/entities/product.dart app-2025/lib/entities/product.dart
git mv lib/entities/product_category.dart app-2025/lib/entities/product_category.dart
git mv lib/entities/familia_producto.dart app-2025/lib/entities/familia_producto.dart
git mv lib/entities/deposito.dart app-2025/lib/entities/deposito.dart
git mv lib/entities/deposito_fichero.dart app-2025/lib/entities/deposito_fichero.dart
git mv lib/entities/almacen_fichero.dart app-2025/lib/entities/almacen_fichero.dart
git mv lib/entities/analitica_precosecha.dart app-2025/lib/entities/analitica_precosecha.dart
git mv lib/entities/diario_riego.dart app-2025/lib/entities/diario_riego.dart
git mv lib/entities/diario_riegos_tratamiento.dart app-2025/lib/entities/diario_riegos_tratamiento.dart
git mv lib/entities/gastos_tratamiento_riego.dart app-2025/lib/entities/gastos_tratamiento_riego.dart
git mv lib/entities/sector_riego.dart app-2025/lib/entities/sector_riego.dart
git mv lib/entities/tipo_riego.dart app-2025/lib/entities/tipo_riego.dart
git mv lib/entities/fertirrigacion_tipo.dart app-2025/lib/entities/fertirrigacion_tipo.dart
git mv lib/entities/sistema_cultivo.dart app-2025/lib/entities/sistema_cultivo.dart
git mv lib/entities/grupo_cultivo.dart app-2025/lib/entities/grupo_cultivo.dart
git mv lib/entities/cultivo.dart app-2025/lib/entities/cultivo.dart
git mv lib/entities/cultivo_campana.dart app-2025/lib/entities/cultivo_campana.dart
git mv lib/entities/variedad_cultivo.dart app-2025/lib/entities/variedad_cultivo.dart
git mv lib/entities/temporalidad_tarea_cultivo.dart app-2025/lib/entities/temporalidad_tarea_cultivo.dart
```

---

## 2. Criterio de Verificación

- [ ] Todas las pantallas existentes de Incidencias, Recetas y Almacenes conservan su diseño exacto.
- [ ] Creación de tickets y ajuste de stock funcionando con persistencia SQLite.
- [ ] Código histórico de incidencias, recetas y almacenes preservado en `app-2025/` fuera de compilación.
