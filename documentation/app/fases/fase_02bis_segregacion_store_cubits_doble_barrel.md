# Fase 2bis: Segregación Arquitectónica de Cubits (`store_cubits/`) y Doble Barrel

**Objetivo:** Aplicar la segregación física entre los Cubits legacy (`lib/core/cubits/`) y los Cubits modernos (`lib/core/store_cubits/`), reubicando `GlobalCubit` como primer habitante de `store_cubits/` y creando el nuevo archivo de barril moderno sin romper la retrocompatibilidad con las pantallas legacy no migradas.

---

## 1. Fundamento de Arquitectura

Para evitar que el código nuevo conviva con la deuda técnica en el mismo directorio:
- **`lib/core/cubits/`**: Queda **congelada** como carpeta legacy en proceso de extinción. No se añaden cubits nuevos aquí.
- **`lib/core/store_cubits/`**: Es la carpeta oficial de la **nueva arquitectura limpia**, donde residirán exclusivamente los Cubits modernos respaldados por Repositorios y Drift SQLite.
- **`lib/core/store_cubits.dart`**: Nace como el **barrel moderno** oficial.
- **`lib/core/cubits.dart`**: Se mantiene como **barrel legacy transitorio**, re-exportando temporalmente `GlobalCubit` para que las pantallas legacy sigan compilando y arrancando.

```text
lib/core/
├── cubits/               <-- LEGACY (En extinción: crews, masters, tasks)
│
├── store_cubits/         <-- NUEVA ARQUITECTURA (global, y futuros crews, tasks)
│   └── global/
│       ├── global_cubit.dart
│       └── global_state.dart
│
├── cubits.dart           <-- BARREL LEGACY (Re-exporta store_cubits/global para retrocompatibilidad)
└── store_cubits.dart     <-- BARREL MODERNO (Exporta exclusivamente lo nuevo)
```

---

## 2. Tareas Técnicas Paso a Paso

### 1. Creación del Directorio y del Barrel Moderno
- Crear `lib/core/store_cubits/global/`.
- Crear `lib/core/store_cubits.dart` con los exports oficiales:
  ```dart
  export 'store_cubits/global/global_cubit.dart';
  export 'store_cubits/global/global_state.dart';
  ```

### 2. Reubicación Física de `GlobalCubit`
- Mover mediante `git mv`:
  ```bash
  git mv lib/core/cubits/global/ lib/core/store_cubits/global/
  ```

### 3. Mantenimiento del Barrel Legacy (`lib/core/cubits.dart`)
- Actualizar el re-export en `lib/core/cubits.dart`:
  ```dart
  // Re-export transitorio hacia la nueva ubicación:
  export 'store_cubits/global/global_cubit.dart';
  export 'cubits/masters/master_cubit.dart';
  ```

### 4. Actualización Quirúrgica de Referencias Directas
Actualizar los 5 archivos de código y 2 tests que importaban la ruta física antigua:
- 📄 `lib/core/di/injection_container.dart`
- 📄 `lib/screens/components/task-proccess/calendar_tab_one.dart`
- 📄 `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/calendar/views/crew_calendar_component.dart`
- 📄 `lib/views/components/session_listener.dart`
- 📄 `test/core/auth/login_navigation_test.dart`
- 📄 `test/core/auth/login_session_test.dart`

---

## 3. Criterio de Aprobación y Certificación

1. `flutter analyze` finaliza con **0 errores y 0 advertencias**.
2. Los tests unitarios de sesión (`test/core/auth/`) pasan al 100%.
3. La aplicación compila y arranca.
4. Las pantallas legacy siguen consumiendo `GlobalCubit` a través de `cubits.dart` sin interrupción.
5. La estructura queda lista para que la Fase 3 cree `CrewDailyCubit` directamente en `lib/core/store_cubits/crews/`.

