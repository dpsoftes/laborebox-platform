# Documentación Técnica Exhaustiva: Agrogenil App (Flutter)

---

## 1. Introducción y Propósito del Sistema

**Agrogenil App** es la solución móvil (Android/iOS) desarrollada en Flutter para la gestión agronómica en campo y control operativo integrado en el ecosistema **LaboreBox**. La aplicación está diseñada para operar en fincas agrícolas, plantas de procesado y centrales logísticas, ofreciendo soporte para trabajo en campo y sincronización con el servidor.

### Perfiles de Usuario Operativos
1. **Trabajador (`Worker`)**: Consulta sus tareas asignadas, registros de jornada y perfil.
2. **Capataz / Encargado / Manijero (`Manager`)**:
   - Pasar lista diario y gestión del Diario de Cuadrillas (*Crew Diary*) con asignación de personal fijo y subcontratado.
   - Imputación de partes de trabajo y tratamientos fitosanitarios (**Flujo 104**).
   - Validación y ajuste de horas y partes imputados por los trabajadores.
3. **Técnico Agrícola (`Technician`)**:
   - Creación y asignación de recetas fitosanitarias.
   - Gestión de muestras de campo y consulta de parcelas en mapa GIS.
   - Control de almacenes y notas de stock.

---

## 2. Arquitectura General del Proyecto

El proyecto sigue una arquitectura limpia basada en **Clean Architecture** adaptada al ecosistema Flutter, con separación clara entre las capas de presentación, lógica de negocio (*BLoC/Cubit*), modelos/DTOs, servicios de infraestructura y comunicación HTTP.

### Estructura de Directorios (`lib/`)

```
lib/
├── app_config.dart               # Constantes de configuración global y llaves de almacenamiento
├── main.dart                     # Punto de entrada, inicialización de Hive, i18n, dependencias y MultiBlocProvider
│
├── core/                         # Núcleo de la arquitectura
│   ├── cubits.dart               # Registro e inyección de dependencias de Cubits con GetIt (BlocDependency)
│   ├── shared_servece.dart       # Fachada estática estandarizada (SharedService) para acceder a Cubits, Hive y utilidades
│   ├── cubits/                   # Gestores de estado (Cubit + State)
│   │   ├── global/               # GlobalCubit & GlobalState (Sesión, AppContext, Red, Suscripciones temporales)
│   │   ├── masters/              # MasterCubit & MasterState (Catálogos maestros: Proyectos, Parcelas, Maquinaria, etc.)
│   │   ├── tasks/                # TasksCubit & TasksState (Gestión de Tareas, Calendarios e Imputaciones)
│   │   └── crews/                # CrewsDiaryCubit & CrewsDiaryState (Diario de Cuadrillas y Pasar Lista)
│   ├── models-dtos/              # Definición de DTOs y Modelos de datos del negocio
│   └── http_services/            # Cliente HTTP base, peticiones estandarizadas e interceptores
│
├── services/                     # Servicios de infraestructura y comunicación con Backend
│   ├── http_services/            # Servicios HTTP especializados por dominio (Auth, Proyectos, Cuadrillas, Recetas, etc.)
│   ├── data_services.dart        # Persistencia local asíncrona (Hive + SharedPreferences)
│   ├── location_services.dart    # Posicionamiento GPS con Geolocator
│   ├── navigation_servides.dart  # Navegación global mediante NavigatorKey
│   ├── Translate.dart            # Sistema de internacionalización (i18n)
│   └── format_services.dart     # Formateadores de fecha, hora y números
│
├── states/                       # Manejadores de lógica reactiva mediante Streams
│   ├── map_logic.dart            # Lógica e interacción con mapas (Google Maps)
│   ├── ml_logic.dart             # Lógica auxiliar de escaneo y trabajadores
│   └── tasks_logic.dart          # Lógica auxiliar de tareas
│
├── views/                        # Capa de Presentación Base / Componentes Reutilizables
│   ├── buttons/                  # Botones personalizados
│   ├── cards/                    # Tarjetas de UI (Proyectos, Parcelas, Recetas, Tareas)
│   ├── inputs/                   # Campos de texto y selectores estilizados
│   ├── dialogs/                  # Diálogos modales del sistema
│   ├── tiles/                    # Componentes de lista y rejilla (Tiles)
│   ├── tabs/                     # Wizards y vistas paso a paso (Toma de muestras, Flujo 104, Asistencia)
│   ├── forms/                    # Formularios completos (Login, Registro Incidencias)
│   └── pages/                    # Páginas base de la aplicación (Perfil, Mapa Incidencias, Almacenes)
│
├── screens/                      # Capa de Presentación Modularizada (Nuevos Módulos)
│   ├── routes.dart               # Mapa de rutas declarativas de la aplicación (`approutes`)
│   ├── screenBarrel.dart         # Exportador unificado de pantallas
│   └── pages/
│       ├── manager/
│       │   ├── roll_call_crew_diary_main/ # Módulo de Pasar Lista y Diario de Cuadrillas
│       │   └── validate_tasks/           # Módulo de Validación de Tareas
│       └── impute_task_page.dart         # Página principal de Imputación de Tareas
│
└── utils/                        # Constantes y utilidades auxiliares de UI
```

---

## 3. Gestión de Estado y Arquitectura de Cubits

La aplicación utiliza la librería **`flutter_bloc`** basada en **Cubits** en combinación con **`get_it`** como contenedor de Inyección de Dependencias.

### Contenedor de Inyección de Dependencias (`BlocDependency`)
Definido en `lib/core/cubits.dart`, registra las instancias de los Cubits globales como Singletons/LazySingletons en `GetIt` y los inyecta en la raíz del árbol de Widgets mediante `MultiBlocProvider` en `main.dart`.

```
                  ┌────────────────────────┐
                  │      MyApp (main)      │
                  └───────────┬────────────┘
                              │ MultiBlocProvider
             ┌────────────────┼────────────────┬────────────────┐
             ▼                ▼                ▼                ▼
     ┌───────────────┐┌───────────────┐┌───────────────┐┌───────────────┐
     │  GlobalCubit  ││  MasterCubit  ││  TasksCubit   ││CrewsDiaryCubit│
     └───────────────┘└───────────────┘└───────────────┘└───────────────┘
```

---

### Detalle de Cubits y sus Responsabilidades

#### 1. `GlobalCubit` & `GlobalState`
* **Fichero**: `lib/core/cubits/global/global_cubit.dart` & `global_state.dart`
* **Alcance**: Global (Singleton precargado en el arranque).
* **Responsabilidades**:
  - Control de sesión del usuario (`UserLogin`).
  - Mantenimiento del **Contexto Activo de la Aplicación** (`AppContext`): proyecto seleccionado, campaña agrícola, fecha operativa de trabajo y trabajador activo.
  - Monitorización del estado de la conexión a Internet mediante `connectivity_plus`.
  - **Sistema de Suscripciones Reactivas de Fecha/Mes/Año**: Permite a otros componentes o Cubits suscribirse a cambios en la fecha activa (`subscriptionDate`, `subscriptionMonthYear`) para recargar datos automáticamente.

#### 2. `MasterCubit` & `MasterState`
* **Fichero**: `lib/core/cubits/masters/master_cubit.dart` & `master_state.dart`
* **Alcance**: Global (LazySingleton inicializado tras la autenticación).
* **Responsabilidades**:
  - Descarga, almacenamiento en memoria y filtrado de los **Catálogos Maestros** de la finca (`loadInit()`).
  - Catálogos gestionados: Proyectos (`ProjectLittle`), Maquinaria (`Active`), Polígonos GIS (`Poligon`), Definición de Tareas (`TaskDefinition`), Trabajadores (`WorkerLittle`), Cuadrillas, Contratos, Sociedades y Proveedores.

#### 3. `TasksCubit` & `TasksState`
* **Fichero**: `lib/core/cubits/tasks/tasks_cubit.dart` & `tasks_state.dart`
* **Alcance**: Global (LazySingleton).
* **Responsabilidades**:
  - Gestión del ciclo de vida de los **Partes de Trabajo / Tareas Imputadas**.
  - Recarga automática al cambiar la fecha en `GlobalCubit`.
  - Carga de calendario mensual (`loadCalendar`), imputaciones del día (`loadDay`), creación/actualización de partes (`saveTask`) y cambio de estado (`changeState`).

#### 4. `CrewsDiaryCubit` & `CrewsDiaryState`
* **Fichero**: `lib/core/cubits/crews/crews_diary_cubit.dart` & `crews_diary_state.dart`
* **Alcance**: Global (LazySingleton).
* **Responsabilidades**:
  - Gestión del **Diario de Cuadrillas y Asistencia**.
  - Asignación de cuadrillas a fechas (`setCrewToDiary`) y vinculación de trabajadores fijos/eventuales (`addWorkerToCrew`).
  - Registro de **Servicios Externos** y **Trabajadores Subcontratados**.
  - Reparto e imputación de horas por tarea entre miembros de la cuadrilla.

---

## 4. La Fachada Estática: `SharedService`

Para simplificar el acceso a los Cubits, almacenamiento y servicios compartidos sin requerir `BuildContext` en clases lógicas o de servicio, la aplicación utiliza la clase fachada **`SharedService`** (`lib/core/shared_servece.dart`).

```
                    ┌─────────────────────────┐
                    │      SharedService      │
                    └────────────┬────────────┘
         ┌───────────────────────┼───────────────────────┐
         ▼                       ▼                       ▼
┌────────────────┐      ┌────────────────┐      ┌────────────────┐
│ SharedService. │      │ SharedService. │      │ SharedService. │
│     global     │      │     master     │      │     tasks      │
└────────────────┘      └────────────────┘      └────────────────┘
```

---

## 5. Servicio de Red e Integración HTTP

La comunicación con el backend de LaboreBox está centralizada en `lib/services/http_services/base_http_services.dart` e `http_service.dart`.

### Manejo Reactivo de Red
El cliente HTTP verifica la conectividad mediante la señal reactiva asíncrona:
```dart
if (!SharedService.global.state.hasNet) {
  throw ("no_inet_connection");
}
```
Esto garantiza peticiones sin latencia previa ni dependencias de pings externos, funcionando eficientemente tanto en campo como en redes locales.

---

## 6. Distribución de Componentes de Interfaz (UI)

### Vistas y Pantallas Principales (`lib/screens/pages/` y `lib/views/pages/`)

| Ruta (`routes.dart`) | Componente Principal | Perfil Destino | Descripción |
| :--- | :--- | :--- | :--- |
| `/` | `LoginPage` | Todos | Pantalla de login e inicio de sesión |
| `/home_manager_page` | `HomeManagerScreen` | Capataz | Panel principal con pestañas de tareas, incidencias y cuadrillas |
| `/home_technician_page`| `HomeTechnicianPage` | Técnico | Panel principal técnico (recetas, muestras, fincas) |
| `/home_worker_page` | `HomeWorkerPage` | Trabajador | Panel del trabajador para consultar su diario |
| `/crew_diary_main` | `RollCallCrewDiaryMainPage`| Capataz | Hub para Pasar Lista y Diario de Cuadrillas |
| `/crews_list` | `CrewsListPage` | Capataz | Listado y selección de cuadrillas para pasar lista |
| `/crews_diary_calendar`| `CrewCalendarPage` | Capataz | Calendario para seleccionar fecha del diario de cuadrilla |
| `/crew` | `CrewPage` | Capataz | Detalle de cuadrilla, trabajadores, servicios externos y tareas |
| `/impute_task_page` | `ImputeTaskPage` | Capataz/Técnico | Wizard para imputación de partes de trabajo |
| `/flow_104` | `Flow104Page` | Capataz/Técnico | Flujo de tratamiento fitosanitario y litros/horas |
| `/validate_tasks` | `ValidateTasksPage` | Capataz | Pantalla de validación de horas/partes imputados |
| `/create_incident` | `CreateIncidentPage` | Todos | Formulario de reporte de incidencias en finca |
| `/incident_map` | `IncidentMapPage` | Todos | Visualizador de incidencias sobre mapa GIS |
| `/new_recipe` | `NewRecipePage` | Técnico | Creación de orden/receta de tratamiento fitosanitario |
| `/warehouses` | `WareHousesPage` | Técnico | Gestión de estocaje y almacenes agrícolas |

---

## 7. Flujos de Trabajo Principales (*Workflows*)

### 1. Flujo de Autenticación e Inicialización de Datos

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant V as LoginPage
    participant GC as GlobalCubit
    participant MC as MasterCubit
    participant SS as SharedService
    participant API as HttpService / Backend

    U->>V: Introduce Credenciales (Email / Password)
    V->>GC: login(email, password)
    GC->>API: POST /login
    API-->>GC: Token + Datos de Usuario (UserLogin)
    GC->>SS: Guardar "user" en Hive / Storage local
    GC->>GC: emit(isLogued: true)
    GC->>MC: initMasterData()
    par Carga de Maestros en Paralelo
        MC->>API: GET Proyectos, Parcelas GIS, Maquinaria, Tareas, Trabajadores
    end
    API-->>MC: Respuesta de Catálogos
    MC->>MC: emit(MasterState actualizado)
    GC-->>V: Redirección según rol (HomeManager / HomeTechnician / HomeWorker)
```

---

### 2. Flujo de Imputación de Parte de Trabajo y Fitosanitarios (Flujo 104)

```mermaid
sequenceDiagram
    autonumber
    actor C as Capataz / Técnico
    participant V as ImputeTaskPage / Task104
    participant TC as TasksCubit
    participant MC as MasterCubit
    participant API as Backend

    C->>V: Inicia Imputación de Tarea (ej. Tratamiento Fitosanitario)
    V->>MC: Solicita Lista de Parcelas, Maquinaria e Ingredientes
    C->>V: Paso 1: Selecciona Parcela / Cultivo
    C->>V: Paso 2: Selecciona Aperos / Vehículo (Maquinaria)
    C->>V: Paso 3: Define Horas de Trabajo y Litros Aplicados
    C->>V: Paso 4: Asigna Trabajadores participantes
    V->>TC: saveTask()
    TC->>API: POST /taskUpdate (Payload TaskCompleted)
    API-->>TC: Confirmación con ID asignado
    TC-->>V: Muestra Resumen de Imputación Correcta
```

---

### 3. Flujo de Validación de Partes de Trabajo por Capataz

```mermaid
sequenceDiagram
    autonumber
    actor C as Capataz
    participant V as ValidateTasksPage
    participant TC as TasksCubit
    participant API as Backend

    C->>V: Accede al Módulo de Validación
    V->>TC: loadDay(fechaSeleccionada)
    TC->>API: POST /calendarTask
    API-->>TC: Listado de tareas imputadas por los trabajadores
    V->>C: Muestra tareas clasificadas (Pendientes, Modificadas, Validadas)
    C->>V: Revisa u ordena ajuste de horas de una tarea
    C->>V: Pulsa "Validar Tarea"
    V->>TC: changeState([taskId], TaskStatus.VALIDATED)
    TC->>API: POST /taskChangeStatus
    API-->>TC: OK
    TC->>TC: Actualiza estado localmente y emite cambio
    TC-->>V: Refresca lista de tareas validadas
```

---

## 8. Persistencia Local y Caché

1. **`Hive`**: Base de datos NoSQL clave-valor en disco usada mediante la caja `agrogenil` para almacenar preferencias y datos de sesión (`user`).
2. **`SharedPreferences`**: Almacenamiento nativo para la configuración de idioma (`AppConfig.LANG_SELECTED_KEY`).

---

## 9. Resumen de Modelos y DTOs Clave (`lib/core/models-dtos/`)

- **`UserLogin`**: DTO de sesión con datos del usuario, tokens de acceso y permisos.
- **`AppContext`**: Contexto activo (Proyecto, Campaña, Cultivo, Fecha y Trabajador).
- **`Poligon`**: Polígono GIS catastral o de cultivo con coordenadas, tipo (`PARCEL`, `CROP`, `IRRIGATION`, `FUMIGATION`) y metadatos agrícolas.
- **`TaskDefinition`** / **`TaskType`**: Definición y categoría de tarea agrícola.
- **`TaskCompleted`**: Parte de trabajo imputado (horas, litros, maquinaria, trabajadores e insumos).
- **`CrewDiaryToList`** / **`CrewDiary`**: Diario de cuadrilla para asistencia, horas trabajadas y servicios externos.
- **`Active`**: Maquinaria o apero agrícola (Tipo `VEHICULO` o `APERO`).
- **`WorkerLittle`**: Datos resumidos del trabajador.
