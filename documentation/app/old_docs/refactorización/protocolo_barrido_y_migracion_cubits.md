# Protocolo de Barrido y Migración Segura de Cubits (Strangler Fig)

> **Tipo de Documento:** Guía de Arquitectura y Procedimiento Operativo Estándar (SOP)  
> **Proyecto:** `agrogenil-app` (Flutter / Dart)  
> **Ámbito:** Gestión de Estado (`flutter_bloc`), Desacoplamiento de Vistas ("Chapa") y Migración de Motores a `app-2025/`

---

## 1. Principio Rector: "Cambiar el Motor sin Romper la Chapa"

En la refactorización hacia el **Backend 2026** y la arquitectura **Offline-First (Drift SQLite)**, la interfaz de usuario existente (pantallas, wizards, diálogos y componentes visuales — *"la chapa"*) se reutiliza al máximo. Lo que se sustituye radicalmente es *"el motor"*:
- Los **DTOs mutables legacy** se sustituyen por DTOs inmutables tipados.
- Las **llamadas HTTP directas con Hive** se sustituyen por repositorios puros respaldados por base de datos local SQLite y sincronización bidireccional.
- Los **Cubits monolíticos legacy** se sustituyen por Cubits modernos con responsabilidades atómicas y estados inmutables.

```
       [ VISTA / PANTALLA ("La Chapa") ]
                     │
       ┌─────────────┴─────────────┐
       ▼ (Antes)                   ▼ (Después de Migrar)
[Cubit Legacy (Monolítico)]  [Cubit Moderno (Atómico)]
  (lib/core/cubits/)         (lib/core/store_cubits/)
       │                           │
[HttpService + Hive]         [Repositorio + Drift SQLite]
       │                           │
  (app-2025/)                 (lib/core/)
```

---

## 2. El Riesgo Arquitectónico: Acoplamiento de Tipo Fuerte en Flutter

A diferencia de otros patrones donde el controlador es dinámico, en Flutter y `flutter_bloc` el enlace entre un Widget y un Cubit es de **tipo fuerte en tiempo de compilación**:

```dart
// La vista declara dependencia explícita al tipo del Cubit y de su Estado
BlocBuilder<CrewsDiaryCubit, CrewsDiaryState>( ... )
context.read<CrewsDiaryCubit>().addWorkerToCrew( ... );
```

### La Trampa del Reuso Multicéntrico
Un mismo Cubit legacy suele alimentar **múltiples pantallas y componentes secundarios** (modales, dropdowns, tiles). 
Si migramos la pantalla principal $A$ a un `NewCrewDiaryCubit`, pero un selector secundario $B$ o un modal $C$ aún conservan llamadas a `CrewsDiaryCubit`:
1. Si movemos prematuramente `CrewsDiaryCubit` a `app-2025/`, romperemos las referencias de importación en $B$ y $C$, impidiendo que el proyecto compile.
2. Si alteramos `CrewsDiaryCubit` *in-place* para adaptarlo al nuevo contrato, romperemos los componentes aún no migrados.

---

## 3. Procedimiento Operativo de Transición en 4 Fases

Para garantizar **compilación continua** (la app siempre compila y arranca) aplicamos el ciclo de vida estricto:

```mermaid
flowchart TD
    Fase1["Fase 1: Creación Paralela<br/>Nuevo Cubit en lib/core/cubits/"] --> Fase2["Fase 2: Conmutación de Chapa<br/>Repunte de Vistas al Nuevo Cubit"]
    Fase2 --> Fase3{"Fase 3: Auditoría de Barrido<br/>¿Quedan dependencias en lib/?"}
    Fase3 -- "Sí (> 0 referencias)" --> Fase2
    Fase3 -- "No (0 referencias en lib/)" --> Fase4["Fase 4: Traslado Seguro<br/>git mv Cubit Legacy -> app-2025/"]
```

### Fase 1: Creación del Nuevo Cubit Paralelo (`lib/core/store_cubits/`)
- Se implementa el nuevo Cubit limpio (`CrewDailyCubit`, etc.) en `lib/core/store_cubits/`.
- Queda totalmente segregado de `lib/core/cubits/` (que permanece congelada como legacy).
- Depende exclusivamente de:
  - DTOs limpios en `lib/core/models/`.
  - Repositorios locales y base de datos `AppDatabase` (Drift).
  - Casos de uso o servicios del nuevo cliente de red (`ApiClient`).
- Se registra en el inyector de dependencias (`GetIt` / `locator.dart`) con su propio identificador.

### Fase 2: Conmutación Progresiva de "La Chapa"
- Se toma la vista o pantalla objeto de la fase actual (ej. `roll_call_crew_diary_main/`).
- Se sustituyen las referencias de tipos:
  - `BlocBuilder<CrewsDiaryCubit, CrewsDiaryState>` $\rightarrow$ `BlocBuilder<NewCrewDiaryCubit, NewCrewDiaryState>`.
  - Invocaciones a métodos viejos se reemplazan por eventos/métodos del nuevo Cubit.
- Si un componente hijo (ej. `parcel_dropdown.dart`) se comparte con otra pantalla no migrada, se aplica la **Regla de Componentes Presentacionales** (ver Sección 5).

### Fase 3: Auditoría y Barrido Determinista (Static Analysis Sweep)
Antes de tocar el Cubit legacy, se ejecuta el script de barrido estático para auditar cuántas pantallas lo siguen usando.
**Criterio de salida:** El Cubit legacy solo se considera extinto cuando el conteo de referencias en `lib/` sea **exactamente 0**.

### Fase 4: Desregistro de DI y Traslado a `app-2025/`
Una vez confirmado que ninguna pantalla en `lib/` lo referencia:
1. Se elimina su registro en `GetIt` / `locator.dart`.
2. Se traslada el archivo físico al cementerio de código legacy mediante `git mv`:
   ```bash
   git mv lib/core/cubits/crews_diary_cubit.dart app-2025/lib/core/cubits/
   ```
3. Al residir en `app-2025/`, queda automáticamente excluido del análisis estático (`analysis_options.yaml`).
4. Se verifica que `flutter analyze` y la compilación sigan 100% en verde.

---

## 4. Script y Comandos de Auditoría de Barrido

Para ejecutar el barrido de referencias de cualquier Cubit (ejemplo con `CrewsDiaryCubit`):

### Verificación Rápida en PowerShell
```powershell
# 1. Comprobar referencias en pantallas y vistas activas (lib/screens y lib/views)
rg "CrewsDiaryCubit|CrewsDiaryState" agrogenil-app/lib/screens agrogenil-app/lib/views

# 2. Comprobar si sigue inyectado en el Service Locator
rg "CrewsDiaryCubit" agrogenil-app/lib/locator.dart agrogenil-app/lib/main.dart
```

### Interpretación del Barrido
| Resultado de la Búsqueda | Diagnóstico | Acción Requerida |
| :--- | :--- | :--- |
| **Coincidencias en pantallas (`lib/screens/` o `lib/views/`)** | El Cubit aún tiene consumidores activos. | **PROHIBIDO MOVER A `app-2025/`**. Migrar esas pantallas o mantenerlo en convivencia. |
| **Solo coincidencias en `locator.dart` o `app-2025/`** | Ninguna pantalla activa depende ya de él. | Limpiar registro en `locator.dart` y proceder al traslado. |
| **0 coincidencias en todo `lib/`** | Cubit completamente desacoplado y trasladado. | ✅ Fase completada satisfactoriamente. |

---

## 5. Regla de Oro para Componentes Reutilizables Compartidos

Cuando un componente visual ("la chapa") es consumido simultáneamente por una **pantalla migrada** y por una **pantalla no migrada**:

### Opción A: Desacoplamiento a Componente Presentacional Puro (Recomendada)
El componente hijo deja de escuchar directamente al Cubit. Se convierte en un widget agnóstico (`StatelessWidget`) que:
- Recibe los datos ya calculados por parámetro (`final List<WorkerItem> workers;`).
- Emite las acciones mediante callbacks puros (`final ValueChanged<WorkerItem> onWorkerSelected;`).
- Es el padre (la pantalla contenedora) quien conecta con su Cubit correspondiente (`NewCubit` en la nueva, `OldCubit` en la legacy).

### Opción B: Adaptador Transitorio
Si el componente es demasiado complejo para extraerlo a stateless de inmediato:
- Se preserva el componente original para las pantallas legacy.
- Se crea una versión limpia en la carpeta del nuevo módulo (ej. `lib/screens/pages/manager/roll_call_crew_diary_main/widgets/`).
- Una vez migradas todas las pantallas padre, se purga la versión legacy hacia `app-2025/`.

---

## 6. Inventario de Barrido por Cubit Maestro

Basado en la auditoría de [`vistas_y_cubits.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/vistas_y_cubits.md):

| Cubit Legacy | Total Vistas Dependientes | Módulos Afectados | Condición para Traslado a `app-2025/` |
| :--- | :---: | :--- | :--- |
| `CrewsDiaryCubit` | **13** | Pasar Lista, Asistencia, Diario de Cuadrillas, Histórico mensual | Migrar las 13 vistas de `roll_call_crew_diary_main/` y `manager_worker_diary_screen.dart` |
| `TasksCubit` | **12** | Wizard de Imputación de Tareas (Steps 1-8), Validación de tareas | Migrar `impute_task_page.dart` y `validate_tasks/` a `TaskDiaryCubit` |
| `MasterCubit` | **26+** | Transversal: almacena listas cacheadas de parcelas, vehículos, aperos, tipos de tarea | Mantener como Shim de compatibilidad hasta que los Repositorios Drift asuman la provisión de maestros |
| `GlobalCubit` | **Transversal** | Sesión, usuario autenticado, conectividad, rol activo | Trasladar a `lib/core/store_cubits/global/` (manteniendo re-export transitorio en `cubits.dart`) |

---

## 7. Fase Extra: Auditoría Holística de Purga y Desacoplamiento Legacy

Para evitar la "trampa del barrel legacy complaciente" (donde una pantalla migrada sigue compilando porque importa barrels antiguos que re-exportan elementos necesarios), se establece una **Fase Extra de Auditoría Holística** como paso de certificación previo a cerrar la migración de cualquier módulo o pantalla.

### La Matriz de los 4 Vectores Legacy a Barrer:

| Vector | Lo que NO puede aparecer en código migrado | Alternativa Nueva que DEBE usar |
| :--- | :--- | :--- |
| **1. Barrels Legacy** | `package:agrogenil/core/cubits.dart`<br>`package:agrogenil/core/modelsBarrel.dart`<br>`package:agrogenil/core/httpServiceBarrel.dart` | `package:agrogenil/core/store_cubits.dart`<br>`package:agrogenil/core/models/` |
| **2. Cubits Legacy** | `CrewsDiaryCubit`, `MasterCubit`, `TasksCubit`<br>Imports de `lib/core/cubits/` | Cubits en `lib/core/store_cubits/` (`CrewDailyCubit`, etc.) |
| **3. Modelos / DTOs Legacy** | Imports de `lib/core/models-dtos/`<br>(modelos mutables con getters/setters) | DTOs inmutables de `lib/core/models/` |
| **4. Capa I/O / Red Legacy** | `HttpService`, `BaseHttpServices`<br>`SharedService`<br>Caché manual de `Hive` | Repositorios puros + `ApiClient`<br>`AppDatabase` (Drift SQLite) |

### Procedimiento Automatizado de Auditoría Holística (PowerShell)

Para auditar cualquier módulo (ejemplo con `roll_call_crew_diary_main/`):

```powershell
$target = "agrogenil-app\lib\screens\pages\manager\roll_call_crew_diary_main"

# Vector 1: Barrels y Cubits antiguos
Get-ChildItem -Path $target -Recurse -Filter "*.dart" | Select-String "core/cubits\.dart|core/cubits/"

# Vector 2: Modelos mutables y barrels de modelos viejos
Get-ChildItem -Path $target -Recurse -Filter "*.dart" | Select-String "models-dtos|modelsBarrel\.dart"

# Vector 3: Servicios I/O obsoletos y persistencia legacy
Get-ChildItem -Path $target -Recurse -Filter "*.dart" | Select-String "http_services|shared_servece|HttpService|Hive"
```

**Criterio de Aprobación DoD:** Solo cuando la salida de estos tres comandos sea **estrictamente 0 coincidencias**, la pantalla o módulo se certifica como **100% Desacoplada y Modernizada**.

---

## 8. Checklist de Aprobación de Arquitectura

Antes de autorizar el traslado de cualquier Cubit hacia `app-2025/`:

- [ ] Las nuevas pantallas consumen el nuevo Cubit tipado desde `lib/core/store_cubits/` y probado con Drift DB.
- [ ] La **Auditoría Holística (Sección 7)** devuelve **0 coincidencias** en los 4 vectores (barrels, cubits, models-dtos y http_services/hive).
- [ ] El script de barrido devuelve **0 coincidencias** de importación o uso en `lib/screens/` y `lib/views/` del Cubit legacy.
- [ ] Se ha eliminado la entrada correspondiente en `GetIt` / `locator.dart`.
- [ ] El archivo se ha movido usando `git mv` preservando el historial de commits hacia `app-2025/lib/core/cubits/`.
- [ ] `flutter analyze` finaliza sin errores (`0 errors, 0 warnings`).
- [ ] La aplicación compila y arranca en emulador/dispositivo (`flutter run`) sin crasheos en runtime.

