# Fase 5-2bis: Filtro de Activos Propios (`FIXED`) y de Proveedor (`EVENTUAL`) en `TasksRepository`

> **Documento delta ultra-acotado sobre [5.3 Repositorio y SyncHandler](fase_05_entrega/5_3_repositorio_y_sync_handler.md).**
>
> **Qué NO se toca:** cero cambios en Fase 4 (`MasterCubit`), cero migraciones Drift (se mantiene `schemaVersion => 9`), cero cambios en DTOs, cero cambios en `TasksCubit` (`5_4`) y cero cambios en vistas UI (`TAREAS - 4`).

---

## 1. Por qué cambia esto

Según la regla funcional acordada con el cliente (**reunión 10-12-2026**), **los activos no tienen tareas asignables manualmente** desde el CRM:

- **Activos propios (`nature = FIXED`):** pertenecen a un Ente Administrativo y están disponibles para **cualquier tarea** del proyecto que requiera su categoría (`VEHICLE` o `IMPLEMENT`), sin necesidad de filas en `ProjectAssetTasks`.
- **Activos de proveedor (`nature = EVENTUAL`):** solo están disponibles en las tareas que **su proveedor tenga asignadas en el proyecto** (`project_provider_rates`), que el backend proyecta en `assets[].task_ids` $\rightarrow$ tabla Drift `ProjectAssetTasks`.

En la guía original `5_3`, `getAllowedAssets` hacía un filtro estricto sobre `ProjectAssetTasks`, lo que dejaba vacíos los desplegables de maquinaria propia (`FIXED`) cuando `ProjectAssetTasks` no tenía filas.

---

## 2. Único cambio de código (`5_3`)

**Archivo:** `lib/core/repositories/tasks/tasks_repository.dart`
**Reemplaza** el método `getAllowedAssets` (líneas 295–330 de [`5_3_repositorio_y_sync_handler.md`](fase_05_entrega/5_3_repositorio_y_sync_handler.md#L295-L330)) por este bloque completo:

```dart
  /// Filtra activos habilitados por `(projectId, taskId, category)`:
  /// - `FIXED` (propios): disponibles siempre que coincidan proyecto/universal, categoría y `isActive`.
  /// - `EVENTUAL` (proveedor): requieren fila `(projectId, assetId, taskId)` en `ProjectAssetTasks`.
  Future<List<AssetDto>> getAllowedAssets({
    required int projectId,
    required int taskId,
    required AssetCategory category,
  }) async {
    final patRows = await (db.select(db.projectAssetTasks)
          ..where((p) => p.projectId.equals(projectId) & p.taskId.equals(taskId)))
        .get();
    final eventualAllowedIds = patRows.map((p) => p.assetId).toSet();

    final assetRows = await (db.select(db.assets)
          ..where((a) {
            final baseFilter = (a.projectId.equals(projectId) | a.projectId.isNull()) &
                a.category.equals(category.apiValue) &
                a.isActive.equals(true);

            final fixedFilter = a.nature.equals(AssetNature.fixed.apiValue);
            if (eventualAllowedIds.isEmpty) {
              return baseFilter & fixedFilter;
            }

            final eventualFilter = a.nature.equals(AssetNature.eventual.apiValue) &
                a.id.isIn(eventualAllowedIds);

            return baseFilter & (fixedFilter | eventualFilter);
          }))
        .get();

    return assetRows
        .map(
          (a) => AssetDto(
            id: a.id,
            projectId: a.projectId,
            subjectId: a.subjectId,
            code: a.code,
            name: a.name,
            technicalId: a.technicalId,
            activity: a.activity == null ? null : AssetActivity.fromApi(a.activity!),
            nature: a.nature == null ? null : AssetNature.fromApi(a.nature!),
            category: a.category == null ? null : AssetCategory.fromApi(a.category!),
            capacityLiters: a.capacityLiters,
            taskIds: eventualAllowedIds.contains(a.id) ? [taskId] : const [],
            isActive: a.isActive,
          ),
        )
        .toList();
  }
```

> **Detalle clave en SQLite/Drift:** cuando `eventualAllowedIds` está vacío, se omite `a.id.isIn(...)` para evitar una cláusula `IN ()` vacía y devolver directamente los `FIXED`. La firma pública (`projectId`, `taskId`, `category`) no cambia, así que `TasksCubit.loadAllowedAssets` (`5_4`) funciona sin modificaciones.

---

## 3. Tests unitarios a añadir (`5_5`)

Añadir en `test/core/repositories/tasks_repository_test.dart` (ver [`5_5_vistas_ui_cierre_legacy_y_verificacion.md`](fase_05_entrega/5_5_vistas_ui_cierre_legacy_y_verificacion.md)) usando `AppDatabase(NativeDatabase.memory())`.

### 3.1. Matriz de casos cubiertos

| Caso | Datos en Drift (`Assets` + `ProjectAssetTasks`) | Llamada `getAllowedAssets` | Resultado esperado |
| :--- | :--- | :--- | :--- |
| **1. `FIXED` de proyecto sin `ProjectAssetTasks`** | `id: 1`, `projectId: 1`, `nature: 'FIXED'`, `category: 'VEHICLE'`, `isActive: true`, `0` filas en `ProjectAssetTasks` | `projectId: 1, taskId: 10, category: vehicle` | **Aparece** (`taskIds == []`) |
| **2. `FIXED` universal (`projectId = null`)** | `id: 2`, `projectId: null`, `nature: 'FIXED'`, `category: 'VEHICLE'`, `isActive: true`, `0` filas en `ProjectAssetTasks` | `projectId: 1, taskId: 10, category: vehicle` | **Aparece** |
| **3. `FIXED` de otro proyecto** | `id: 3`, `projectId: 2`, `nature: 'FIXED'`, `category: 'VEHICLE'`, `isActive: true` | `projectId: 1, taskId: 10, category: vehicle` | **No aparece** |
| **4. `EVENTUAL` sin fila para la tarea** | `id: 4`, `projectId: 1`, `nature: 'EVENTUAL'`, `category: 'IMPLEMENT'`, `isActive: true`, sin fila para `(1, 4, 10)` | `projectId: 1, taskId: 10, category: implement` | **No aparece** (`[]` sin error `IN ()` vacío) |
| **5. `EVENTUAL` con fila `(projectId, assetId, taskId)`** | `id: 5`, `projectId: 1`, `nature: 'EVENTUAL'`, `category: 'IMPLEMENT'`, fila `(1, 5, 10)` en `ProjectAssetTasks` | `projectId: 1, taskId: 10, category: implement` y luego `taskId: 4` | **Aparece** en `taskId: 10` (`taskIds == [10]`); **no aparece** en `taskId: 4` |
| **6. `category = OTHER` o `isActive = false`** | `FIXED` con `category: 'OTHER'` y `FIXED`/`EVENTUAL` con `isActive: false` | `projectId: 1, taskId: 10, category: vehicle` | **Nunca aparecen** |

### 3.2. Bloque de tests listo para copiar y pegar

```dart
group('getAllowedAssets (Fase 5-2bis: FIXED vs EVENTUAL)', () {
  Future<void> seedTasks(AppDatabase db) async {
    await db.into(db.taskTypes).insert(
          TaskTypesCompanion.insert(
            id: const Value(1),
            name: const Value('G1. Recolección'),
          ),
        );
    for (final taskId in [4, 10]) {
      await db.into(db.tasks).insert(
            TasksCompanion.insert(
              id: Value(taskId),
              taskTypeId: const Value(1),
              code: Value('$taskId'),
              concept: Value('Tarea $taskId'),
            ),
          );
    }
  }

  test('incluye FIXED de proyecto y universales sin filas en ProjectAssetTasks', () async {
    await seedTasks(db);
    await db.batch((b) {
      b.insertAll(db.assets, [
        AssetsCompanion.insert(
          id: const Value(1),
          projectId: const Value(1),
          code: const Value('V-01'),
          name: const Value('Tractor Propio'),
          nature: const Value('FIXED'),
          category: const Value('VEHICLE'),
          isActive: const Value(true),
        ),
        AssetsCompanion.insert(
          id: const Value(2),
          projectId: const Value(null),
          code: const Value('V-UNIV'),
          name: const Value('Tractor Universal'),
          nature: const Value('FIXED'),
          category: const Value('VEHICLE'),
          isActive: const Value(true),
        ),
        AssetsCompanion.insert(
          id: const Value(3),
          projectId: const Value(2),
          code: const Value('V-OTRO'),
          name: const Value('Tractor Otro Proyecto'),
          nature: const Value('FIXED'),
          category: const Value('VEHICLE'),
          isActive: const Value(true),
        ),
      ]);
    });

    final result = await repository.getAllowedAssets(
      projectId: 1,
      taskId: 10,
      category: AssetCategory.vehicle,
    );

    expect(result.map((a) => a.id).toList(), equals([1, 2]));
    expect(result.first.taskIds, isEmpty);
  });

  test('excluye EVENTUAL sin fila en ProjectAssetTasks incluso si está vacío', () async {
    await seedTasks(db);
    await db.into(db.assets).insert(
          AssetsCompanion.insert(
            id: const Value(4),
            projectId: const Value(1),
            code: const Value('IMP-EXT'),
            name: const Value('Remolque Proveedor'),
            nature: const Value('EVENTUAL'),
            category: const Value('IMPLEMENT'),
            isActive: const Value(true),
          ),
        );

    final result = await repository.getAllowedAssets(
      projectId: 1,
      taskId: 10,
      category: AssetCategory.implement,
    );

    expect(result, isEmpty);
  });

  test('incluye EVENTUAL solo cuando tiene fila (projectId, assetId, taskId)', () async {
    await seedTasks(db);
    await db.into(db.assets).insert(
          AssetsCompanion.insert(
            id: const Value(5),
            projectId: const Value(1),
            code: const Value('IMP-PROV'),
            name: const Value('Cuba Proveedor'),
            nature: const Value('EVENTUAL'),
            category: const Value('IMPLEMENT'),
            isActive: const Value(true),
          ),
        );
    await db.into(db.projectAssetTasks).insert(
          ProjectAssetTasksCompanion.insert(
            projectId: 1,
            assetId: 5,
            taskId: 10,
          ),
        );

    final allowedFor10 = await repository.getAllowedAssets(
      projectId: 1,
      taskId: 10,
      category: AssetCategory.implement,
    );
    final allowedFor4 = await repository.getAllowedAssets(
      projectId: 1,
      taskId: 4,
      category: AssetCategory.implement,
    );

    expect(allowedFor10.map((a) => a.id).toList(), equals([5]));
    expect(allowedFor10.single.taskIds, equals([10]));
    expect(allowedFor4, isEmpty);
  });

  test('excluye siempre activos OTHER o con isActive = false', () async {
    await seedTasks(db);
    await db.batch((b) {
      b.insertAll(db.assets, [
        AssetsCompanion.insert(
          id: const Value(6),
          projectId: const Value(1),
          code: const Value('OTH-01'),
          name: const Value('Otro Activo'),
          nature: const Value('FIXED'),
          category: const Value('OTHER'),
          isActive: const Value(true),
        ),
        AssetsCompanion.insert(
          id: const Value(7),
          projectId: const Value(1),
          code: const Value('V-OFF'),
          name: const Value('Tractor Inactivo'),
          nature: const Value('FIXED'),
          category: const Value('VEHICLE'),
          isActive: const Value(false),
        ),
        AssetsCompanion.insert(
          id: const Value(8),
          projectId: const Value(1),
          code: const Value('V-EXT-OFF'),
          name: const Value('Tractor Proveedor Inactivo'),
          nature: const Value('EVENTUAL'),
          category: const Value('VEHICLE'),
          isActive: const Value(false),
        ),
      ]);
    });
    await db.into(db.projectAssetTasks).insert(
          ProjectAssetTasksCompanion.insert(
            projectId: 1,
            assetId: 8,
            taskId: 10,
          ),
        );

    final result = await repository.getAllowedAssets(
      projectId: 1,
      taskId: 10,
      category: AssetCategory.vehicle,
    );

    expect(result, isEmpty);
  });
});
```

---

## 4. Verificación rápida

- [ ] `flutter test test/core/repositories/tasks_repository_test.dart` en verde con los 4 casos.
- [ ] `flutter analyze` con 0 errores ni warnings en `tasks_repository.dart`.
