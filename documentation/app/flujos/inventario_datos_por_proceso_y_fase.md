# Inventario de Campos de Entrada y Selectores por Proceso y Fase (`agrogenil-app`)

> Inventario extraído directamente del código vigente y legacy en `agrogenil-app/lib/`.  
> **Objetivo:** Distinguir qué recursos/tablas se necesitan en **datos maestros / carga inicial** (para alimentar selectores y listados) y qué **datos se envían** (inputs, checkboxes, fechas, IDs seleccionados).

---

## Resumen Consolidado: Tablas Maestras y Carga Inicial Necesarias

| Tabla / Recurso Maestro | Usado en (Flujos) | Campos mostrados en UI | Valor capturado (ID / clave enviada) |
| :--- | :--- | :--- | :--- |
| **Proyectos** (`projects` / `ProjectLittle`) | Flujos 11, 12, 16, 7, 9, 2 | `name`, `updated` | `project.id` |
| **Campañas** (`campaigns` / `Campaign`) | Flujos 7, 9, 2, 16 | `name` / `nombre` (filtrada por `project_id`) | `campaign.id` |
| **Parcelas / Cultivos / Polígonos SIGPAC** (`crop_parcels`, `cropsMap`, `MapaDao`) | Flujos 11, 12, 16, 1, 9, 2, 3 | `name`, `surface`, `crop`, `cropVariety`, geometría GeoJSON | `parcel.id` / `poligon.id` (o `LatLng` en incidencias/muestreos) |
| **Trabajadores** (`workers`, `pending_workers`, `MasterState.fixed`) | Flujos 7, 9, 1, 8 | `fullName` / `displayName`, `vatNumber`, `workerType` | `worker.id` / `subjectId` / `clientUuid` |
| **Cuadrillas** (`crews`, `MasterState.workerCrews`) | Flujos 7, 9, 1 | `name`, `code`, `workers` | `crew.id` / `localId` |
| **Tipos de Tarea y Definiciones de Labor** (`taskTypes`, `tasks`, `eventualsTasks`) | Flujos 1, 9 | `name`, `mapType`, `NeedType` | `taskTypeId` / `taskDefinition.id` |
| **Activos: Aperos y Vehículos/Maquinaria** (`MasterState.aperos`, `MasterState.vehicles`) | Flujo 1 | `code`, `name` | `implementId`, `vehicleId` |
| **Proveedores** (`suppliers` / `MasterState.providers`) | Flujo 9 | `name` | `providerId` |
| **Tipos de Incidencia** (`TicketType`) | Flujo 3 | `name` | `ticket_tipo_id` (`TicketType.id`) |
| **Productos Fitosanitarios / Recetas** (`Product`, `Recipe`) | Flujos 2, 17 | `name`, `quantity`, `measurementType` | `product.id`, `recipe.id` |
| **Almacenes y Categorías de Producto** (`Warehouse`, `ProductCategory`, `Product`) | Flujos 5, 6 | `warehouse.name`, `stock`, `category.name`, `product.name`, `type_size` | `warehouse.id`, `familia_producto_id`, `product.id` |

---

## Fase 2 — Autenticación, Roles, Perfil y Bootstrap

### Flujo 13: `AUTENTICACIÓN Y PERFIL`

#### `login_page.dart` + `login_form_component.dart`
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Usuario / Email | Entrada | `CustomField` (`TextField`) | `String` | — | `email` → `POST /api/auth/login` |
| Contraseña | Entrada | `PasswordField` (`TextField`) | `String` | — | `password` → `POST /api/auth/login` |
| Acceso biométrico | Acción | `AuthServices.authWithFace()` | `bool` | Credenciales locales (`DataServices`) | Reutiliza `email`, `password` → `POST /api/auth/login` |

#### `restore_password_page.dart` + `restore_password_form_component.dart`
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Email | Entrada | `TextFormField` | `String` | — | `email` → `POST /api/auth/forgot-password` |
| Código verificación (8 dígitos) | Entrada | `TextFormField` (numérico) | `String` | — | `email`, `code` → `POST /api/auth/verify-code` |
| Nueva contraseña | Entrada | `TextFormField` (obscure) | `String` | — | `email`, `code`, `new_password` → `POST /api/auth/reset-password` |
| Confirmar contraseña | Entrada | `TextFormField` (obscure) | `String` | — | Validación local (no se envía) |

#### `profile_page.dart`
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Email, Rol, Campaña, Avatar | Lectura | `ListTile` | `String` | `GlobalState.user` (`auth_users`) | — |

---

## Fase 3 — Cuadrillas, Asistencia y Pase de Lista

### Flujo 7: `PASAR LISTA`

#### `crews_list_page.dart` / `crews_list_component.dart`
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Fecha de pase de lista | Entrada | `showDatePicker` | `String` (`YYYY-MM-DD`) | — | Filtra/carga diario por `date` |
| Cuadrilla | Selector | `ListView` (`ListTile`) | `int` / `String` | `crews_table` (`GET /api/projects/{projectId}/crews`) | `crew.id` / `crew.localId` → carga diario |

#### `new_crew_page.dart` / `new_crew_component.dart`
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Nombre | Entrada | `TextFormField` | `String` | — | `name` → `POST /api/projects/{projectId}/crews` |
| Descripción | Entrada | `TextFormField` | `String?` | — | `description` → `POST /api/projects/{projectId}/crews` |

#### `new_worker_page.dart` / `new_worker_component.dart`
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Nombre | Entrada | `TextFormField` | `String` | — | `name` → `POST /api/workers/quick-create` |
| Apellidos | Entrada | `TextFormField` | `String` | — | `last_names` → `POST /api/workers/quick-create` |
| DNI / NIE | Entrada | `TextFormField` | `String` | — | `national_id` → `POST /api/workers/quick-create` |
| Teléfono | Entrada | `TextFormField` (tel) | `String?` | — | `phone` → `POST /api/workers/quick-create` |
| Tipo de trabajador | Selector | `DropdownButtonFormField` | `String` | Enum fijo (`FIXED`, `EVENTUAL`, `EXTERNAL`) | `worker_type` → `POST /api/workers/quick-create` |

#### `search_worker_page.dart` / `search_worker_component.dart`
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Filtro de búsqueda | Entrada | `TextField` | `String` | — | Filtro local por `displayName` |
| Trabajador disponible | Selector | `ListView` (`ListTile`) | `int` / `String` | `workers` + `pending_workers` (contratos activos en `projectId`) | `subjectId` / `subjectClientUuid` → `POST .../daily` |

#### `auto_face_scanner_page.dart` *(Legacy)*
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Captura facial | Entrada | Cámara (`CameraController`) | Imagen (`XFile`) | Embeddings/fotos en `SharedService.allWorkersImages` | `workerId` emparejado → `addWorkerToCrew` |

#### `crew_documents_dialog.dart` *(Legacy)*
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Albaranes / Documentos | Listado lectura | Lista URLs | `String` (URL) | `LegacyCrewsDiaryState.crewDiary.documents` | — (abre URL) |

---

## Fase 4 — Contexto Operativo y Datos Maestros (SIGPAC)

### Flujos 11 y 12: `INICIO OPERARIO` (`home_woker_page.dart`) e `INICIO ENCARGADO` (`home_manager_screen.dart`) → `HomeTab`
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Proyecto activo | Selector | `DropdownButton<String>` | `String` | `GlobalState.assignedProjects` (`ProjectLittle`) | `project.id` en contexto global |
| Parcela / Finca en mapa | Selector | `OfflineParcelMap` | `String` | `MapaDao` (MBTiles + polígonos locales) | `MapItem.id` seleccionado |

### Flujo 12 (Hub Cuadrillas): `crew_diary_main_page.dart` / `crew_diary_main_component.dart`
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Proyecto | Selector | `DropdownButtonFormField<int>` | `int` | `db.projects` (`active == true`) | `projectId` → carga campañas y cuadrillas |
| Campaña | Selector | `DropdownButtonFormField<int>` | `int` | `db.campaigns` (filtrada por `projectId`) | `campaignId` → contexto de cuadrillas |

### Flujo 16: `INICIO Y CONTEXTO TÉCNICO`

#### `choose_project_page.dart`
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Proyecto | Selector | Lista de `ProjectLittleTile` | `String` + `List<String>` | `ProjectServices.getAll()` (`api/app/proyectos`) | `projectId` y `campaigns` guardados en `DataServices` |

#### `home_technician_page.dart` + `home_technician_tab.dart`
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Mapa de parcelas | Selector | `MapComponent` (`MapDto`) | — *(no pasa polígonos aún)* | `WorkerDiaryServices.getCropPlot(proyectoId)` | — |

---

## Fase 5 — Diario de Tareas, Imputación y Validaciones

### Flujo 1: `IMPUTACIÓN TAREAS`

#### Paso 0 (Encargado): `manager_worker_diary_screen.dart`
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Operario | Selector | `ListView` (`WorkerLittle`) | `String` | `MasterCubit.state.fixed` | `worker.id` → contexto global |

#### Paso 1: `calendar_tab_one.dart`
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Fecha de imputación | Entrada / Selector | `Calendar` (`CalendarCarousel`) | `DateTime` | `TasksState.currentCalendar` (`TaskCalendarItem`) | `date` → `GlobalCubit.setCurrentDate` |

#### Paso 2: `tasks_day_tab_two.dart`
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Tareas del día a enviar | Selector múltiple | `TaskTile` (tap) | `List<String>` | `TasksState.workerWithTasks` (por fecha y operario) | `dailyWorkerId`s → `taskChangeStatus` (`SENDED`) |

#### Paso 3: `choose_task_tab_three.dart`
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Tipo de tarea | Selector | Grid 2 cols (`TaskType`) | `String` | `MasterState.taskTypes` | `taskType.id` → filtra `MasterState.tasks` |
| Labor / Subtarea | Selector | `ListView` (`TaskDefinition`) | `String` | `MasterState.tasks` (`api/app/task-definitions`) | `taskTypeId` (`task.id`) → `TaskCompleted` |

#### Paso 4: `need_tackle_step_four.dart`
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Apero | Selector | `TackleDropdown(APERO)` | `String` | `MasterState.aperos` (`List<Active>`) | `implementId` → `TaskCompleted` |
| Vehículo / Maquinaria | Selector | `TackleDropdown(VEHICULO)` | `String` | `MasterState.vehicles` (`List<Active>`) | `vehicleId` → `TaskCompleted` |
| Combustible (litros) | Entrada *(deshabilitada)* | *(comentado; envía `"0"`)* | `String` | — | `fuel: "0"` → `TaskCompleted` |

#### Paso 5: `refilling_tab_five.dart`
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Cuadrilla de origen | Selector | `CrewSelectorDropDrown` | `String` | `MasterState.workerCrews` | `filling.workersCrewId` |
| Cultivo / Parcela origen | Selector | `MapSelector(CROP)` | `String` | `MasterState.cropsMap` (`List<Poligon>`) | `filling.plot` (`Poligon.id`) |
| Porcentaje de llenado | Entrada | Botones `25%`, `50%`, `75%`, `100%` | `double` | — | `filling.fillPercentage` |

#### Paso 6: `register_time_step_six.dart`
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Horas | Entrada | `TextField` + botones `+/-` | `int` | — | Convertido a `time.minutes` totales |
| Minutos | Entrada | `TextField` + botones `+/-` | `int` | — | Convertido a `time.minutes` totales |

#### Paso 7: `choose_plot_step_seven.dart`
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Parcela / Zona | Selector | `MapComponent` (polígono único) | `String` | `MasterState.poligonsByType(mapType)` | `parcelId` (`Poligon.id`) + `status` (`SENDED`) |

#### Paso Alt / Fin: `impute_task_page.dart` + `all_ok_step_eight_tab.dart`
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Resumen / Confirmación | Lectura | `ListTile` | — | `TaskCompleted` | Dispara `TasksCubit.saveTask()` |

---

### Flujo 8: `VALIDACIONES`

#### `validate_tasks/calendar/calendar_page.dart`
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Fecha con tareas | Selector | `Calendar` (`VALIDATE_TASKS_CONTEXT`) | `DateTime` | `TasksState.calendar` (`TaskCalendarItem`) | `date` → abre `/validate_tasks` |

#### `validate_tasks/validate_task/validate_tasks_page.dart`
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Tareas imputadas por trabajador | Selector / Acción | `WorkerWithTaskCard` + botones Validar / Cancelar | `List<String>` | `TasksState.workerWithTasks` (por fecha) | `dailyWorkerId` + `status` (`VALIDATED` / `REFUSED`) |

---

### Flujo 10: `DIARIO DE ENCARGADO` (`tasks_manager_tab.dart`)
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Sección de gestión | Selector menú | 4 `ButtonWithWarning` | — | Navegación fija (Diario propio, Trabajador, Cuadrillas, Validaciones) | Navega a ruta destino |

---

### Flujo 9: `DIARIO DE CUADRILLAS`

#### `crew_calendar_page.dart` & `crews_diary_crews_list_page.dart`
Delegan directamente en `CrewsListComponent` (mismo selector de fecha `YYYY-MM-DD` y listado `crews_table` que Flujo 7).

#### `crew_page.dart` + `crew_component.dart` + `worker_with_task_card.dart` (`CrewDailyWorkerCard`)
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Observaciones del diario | Entrada | `TextFormField` (`maxLines: 3`) | `String` | — | `notes` → `POST /api/campaigns/{c}/crews/{crew}/daily` |
| Asistencia del trabajador | Selector | `DropdownButtonFormField<String>` | `String` | Enum fijo (`PRESENT`, `ABSENT`, `JUSTIFIED`, `LATE`) | `attendanceStatus` + `actualHours` → `POST .../daily` |
| Horas trabajadas (modal) | Entrada | `TextFormField` numérico | `double` | — | `actualHours` → `POST .../daily` |
| Horas extra (modal) | Entrada | `TextFormField` numérico | `double` | — | `extraHours` → `POST .../daily` |
| Desasignar trabajador | Acción | `IconButton` | `int` / `String` | `currentDaily.workers` | `DELETE /api/crews/daily-workers/{id}` (`rowVersion`) |

#### `parcel_dropdown.dart` *(Legacy)*
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Parcela sobre mapa | Selector | `showMapDialog` (`MapDto`) | `String` | `MasterState.cropsMap` (`List<Poligon>`) | `CrewDiaryParcel.id` |
| ¿Árboles? | Entrada | `Checkbox` | `bool` | — | `parcel.isTrees` |
| Plantas *(si `isTrees`)* | Entrada | `TextField` decimal | `double` | — | `parcel.trees` |
| Hectáreas *(si `!isTrees`)* | Entrada | `TextField` decimal | `double` | — | `parcel.hectares` |

#### `external_service_person_dialog.dart` *(Legacy)*
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Proveedor | Selector | `SimpleDataDropDown` | `String` | `MasterState.providers` | `providerId` |
| Horas | Entrada | `MyTextField` | `String` | — | `hours` *(solo UI, modelo usa suma de workers)* |
| Personas | Entrada | `MyTextField` | `String` | — | `persons` *(solo UI)* |
| Albarán | Entrada | `DocumentButton` (Cámara/Galería/PDF) | Archivo | — | Sube fichero → `file.id`, `file.url` |

#### `external_service_vehicle_dialog.dart` *(Legacy)*
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Nombre servicio | Entrada | `MyTextField` | `String` | — | `service.name` |
| Proveedor | Selector | `SimpleDataDropDown` | `String` | `MasterState.providers` | `service.providerId` |
| Trabajador *(opcional)* | Selector | `SimpleDataDropDown` | `String` | `crewDiary.dailyCrewExternals` (filtrado por proveedor) | `service.workerId` |
| Horas | Entrada | `MyTextField` | `int` | — | `service.hours` |
| Gasoil (L) | Entrada | `MyTextField` | `int` | — | `service.liters` |
| Combustible de almacén | Entrada | `Checkbox` | `bool` | — | `service.isStore` |
| Albarán | Entrada | `DocumentButton` | Archivo | — | Sube fichero → `file.id`, `file.url` |

#### `diary_data_dialog.dart` *(Legacy / Incompleto)*
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Nº Olivos | Entrada | `MyTextField` | `String` | — | *(sin envío conectado en código)* |
| Nº Remolques | Entrada | `MyTextField` | `String` | — | *(sin envío conectado en código)* |
| Nº Camiones | Entrada | `MyTextField` | `String` | — | *(sin envío conectado en código)* |

#### `choose_task_dialog.dart` *(Legacy)*
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Tarea / Subtarea | Selector | `Accordion` + `Checkbox` | `String` | `MasterState.eventualsTasks` (`TaskTypeWithTasks`) | `selectedTask` (`task.id`) |
| Horas *(si `showTime`)* | Entrada | `AddQuantityFloatingsInput` (`+/-`) | `int` | — | `hours` |

---

## Fase 6 — Módulos de Campo

### Flujo 2: `APLICAR TRATAMIENTO` (`assign_recipe_page.dart` + `assign_recipe_tabs/`)
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Campaña | Selector | `CampaignDropDown` | `String` | `ProjectLittle.activeCampaings` | `campaign_id` |
| Cultivo | Selector | `CropsDropDown` | `String` | `CropPlot.crop` (`getCropPlot`) | `idCrop` (filtra variedades) |
| Variedad | Selector | `CropsDropDown` | `String` | `CropPlot.cropVariety` | `idVariety` (filtra parcelas) |
| Parcelas / Toda explotación | Selector | `MapComponent` / Botón `"Toda la explotación"` | `List<String>` | `CropPlot` filtrados por variedad | `crop_plots` (IDs separados por coma) |
| Rango de fechas | Entrada | `SfDateRangePicker` (range) | `DateTime` (x2) | — | `date_from`, `date_to` (`YYYY-MM-DD`) |
| Receta | Selector / Creación | `NewRecipeDialog` | `String` (`Recipe.id`) | `Recipe` creada o seleccionada | `recipe_id` → `submitRecipe` |

---

### Flujo 3: `REPORTAR INCIDENCIA`

#### `incidents_page.dart` & `incident_page.dart`
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Listado de partes | Selector | `IncidenceTile` / `ListTile` | `String` | `TicketServices.getTicketList()` | `id_ticket` → `/create_incident` (ver/editar) |
| Detalle (`incident_page.dart`) | Lectura *(mock)* | Texto estático | — | Mock local | — |

#### `create_incident_page.dart` + `incident_form_step1..5_component.dart` + `incident_map_page.dart`
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Ubicación en mapa (Paso 1) | Entrada / Selector | `MapComponent` (tap) | `double` (`lat`, `lng`) | `getCropPlot(proyectoId)` | `latitud`, `longitud` → `postTicket` / `updateTicket` |
| Tipo de incidencia (Paso 2) | Selector | `CustomDropDownWithValues` | `String` | `TicketServices.getTicketTypesList()` (`TicketType`) | `ticket_tipo_id` |
| Descripción (Paso 2) | Entrada | `TextField` | `String` | — | `descripcion` |
| Imagen (Paso 2) | Entrada | `AddPhotoButton` (`/photo`) | `String` (path `XFile`) | — | `image` → `TicketFilesServices.post` |
| Destinatario (Paso 3) | Entrada / Selector | `CustomCheckBox` (`GENERAL` / `ADMINISTRATION`) | `String` | Opciones fijas | `asunto` |
| Zona SIGPAC (`incident_map_page.dart`) | Selector | `GoogleMap` (`Polygon` tap) | `String` | `assets/sigpac_demo.geojson` | `zoneInMap["id"]` |

---

### Flujo 4: `REGISTRAR MUESTREO Y PLUVIÓMETRO`

#### `samples_page.dart` *(Placeholder)* + `sample_page.dart` (`sample_tab_step_1..5.dart`)
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Tipo de muestreo (Paso 2) | Selector | Botones (`Moscas`, `Humedad`, `Lluvia`) | `String` | Datos mock locales (`getFakeData()`) | `_sample["type"]` *(sin API)* |
| Cantidad registrada (Paso 3) | Entrada | `AppTextField` (numérico) | `String` | — | `_sample["quantity"]` *(sin API)* |
| Ubicación GPS/Mapa (Paso 3) | Entrada | `GoogleMap` modal (`LatLng`) | `LatLng` | GPS + mapa | `_sample["location"]` *(sin API)* |

---

### Flujos 5 y 6: `DEPÓSITOS`, `STOCK Y ALMACENES`

#### `warehouses_page.dart` + `warehouse_detail_page.dart` + `warehouse_add_note_page.dart` + `storages_page.dart`
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Almacén / Depósito | Selector | Cards `Warehouse` | `String` | `WarehousesServices.getProjectWarehousesList` | `warehouse.id` → `/warehouse_detail` |
| Producto existente | Selector | `DropDownWithDetails` | `String` | `getWarehouseProductsList(warehouse.id)` | `product.id` |
| Nombre artículo *(CreateModal)* | Entrada | `TextField` | `String` | — | `nombre` → `createWarehouseProduct` |
| Categoría *(CreateModal)* | Selector | `ProductCategoriesDropDown` | `String` | `getProductsCategoriesList(warehouse.id)` | `familia_producto_id` |
| Tamaño / Medida *(Create/Edit)* | Entrada | `TextField` | `String` | — | `tipo_medida` |
| Cantidad *(Create/Edit)* | Entrada | Stepper `+/-` | `double` | — | `cantidad` *(EditModal aún no llama API)* |
| Descripción *(CreateModal)* | Entrada | `TextField` | `String` | — | *(no se asigna al DTO)* |
| Albarán / Foto (`warehouse_add_note_page.dart`) | Entrada | Botón `/photo` | `String` (path) | — | *(botón continuar sin acción)* |
| `storages_page.dart` | — | `Placeholder()` | — | — | Sin implementar |

---

### Flujo 17: `ENVIAR UNA RECETA`

#### `recipes_tab.dart` + `new_recipe_page.dart` + `new_recipe_dialog.dart` + `product_recipe_dialog.dart`
| Campo / Elemento | Categoría | Tipo / Widget | Tipo de Dato | Recurso / Tabla Origen | Dato Enviado / Destino |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Listado de recetas (`recipes_tab`) | Listado lectura | `Accordion` (`Recipe`) | — | `RecipeServices.getRecipes()` | — |
| Nombre de la receta | Entrada | `TextField` | `String` | — | `name` → `postRecipe` |
| Guardar como favorita | Entrada | `Checkbox` (`IsFavoriteCheckbox`) | `bool` | — | `favorite` (`"1"` / `"0"`) → `postRecipe` |
| Buscar producto *(modal)* | Entrada | `TextField` (`>= 2` chars) | `String` | — | `search` → `RecipeServices.getProducts` |
| Producto *(modal)* | Selector | `ListView` (`Product`) | `String` | `RecipeServices.getProducts(query)` | `products[i][id]` |
| Dosis ML / 1000L *(modal)* | Entrada | `TextField` (solo dígitos) | `int` | — | `products[i][qty]` |

---

### Flujos 14, 15 y 18 *(Sin pantalla en `lib/`)*
- **Flujo 14 (`HISTÓRICO DE TRATAMIENTOS`)**: Sin pantalla implementada en `agrogenil-app/lib/`.
- **Flujo 15 (`REGISTRAR RIEGO`)**: Sin pantalla implementada en `agrogenil-app/lib/`.
- **Flujo 18 (`TRATAMIENTOS (TÉCNICO)`)**: Sin pantalla implementada en `agrogenil-app/lib/`.

---

## Cruce con Capturas (`documentation/app/af/capturas/`)

Al cruzar las 37 capturas funcionales contra el código real en `agrogenil-app/lib/`, **las capturas reflejan diseños más completos/antiguos en varios módulos**, mientras que el código actual está parcial o refactorizado:

| Módulo / Captura | Qué aparece en Captura (y NO en `lib/`) | Qué tiene el Código (`lib/`) hoy |
| :--- | :--- | :--- |
| **Flujo 12/10: Inicio y Tareas Encargado** (`encargado_01`, `encargado_03`) | Acordeón **Aplicar tratamiento** + modal **Seleccionar operario** (multiselección), accesos directos a **Registro de Riego**, **Pluviómetro** (`ESCRIBE CANTIDAD (ML)`), **Puntos Fijos** | `tasks_manager_tab.dart` solo tiene 4 botones (Diario propio, Trabajador, Cuadrillas, Validaciones) |
| **Flujo 7: Crear Cuadrilla / Alta Trabajador** (`encargado_08`) | Crear cuadrilla pide `Nombre`, `Código`, `Añadir manijero`. Alta trabajador pide `Nombre y apellidos`, `Tipo de contrato`, `DNI`, `Puesto`, `Sociedad` + foto | `new_crew_component.dart` pide `Nombre` + `Descripción` (código `TMP-` auto). `new_worker_component.dart` pide `Nombre`, `Apellidos`, `DNI/NIE`, `Teléfono`, `Tipo` (`FIXED`/`EVENTUAL`/`EXTERNAL`) |
| **Flujo 1: Imputación Tareas** (`encargado_12`..`16`) | Input `Combustible (Litros gasoil)` visible; porcentajes `50%`, `70%`, `100%`; botón `Añadir horas extra`; pantalla de error con `Volver a enviar` | `need_tackle_step_four.dart` tiene combustible comentado (manda `"0"`); `unloading_percent_buton_list.dart` usa `25%`, `50%`, `75%`, `100%`; `register_time_step_six.dart` solo pide Horas y Minutos |
| **Flujo 8: Validaciones** (`encargado_17`) | Pantalla `Modificar datos` con selectores de **Parcela**, **Tarea**, **Subtarea**, **Horas** y **Horas extra** | `validate_tasks_page.dart` tiene la edición comentada (solo Validar / Cancelar) |
| **Flujo 2: Aplicar Tratamiento** (`encargado_05`) | Flujo de **campo**: seleccionar **Apero**, **Vehículo**, **Nº tanques**, **Productos (L)**, **Observaciones**, **Parcelas** y **Hectáreas trabajadas** | `assign_recipe_page.dart` en realidad implementa el flujo de **asignar receta del Técnico** (campaña, cultivo, variedad, fechas, receta), no la aplicación en campo |
| **Flujo 17: Enviar Receta (Técnico)** (`tecnico_02`, `03`, `05`, `06`) | Multiselección de **Proyectos**, **Motivo** (`Favoritos`, `Malas Hierbas`, `Plagas`, `Enfermedades`), **Volumen de caldo (L/ha)**, **Capacidad tanque** (`Litros` / `Apero`), modal `Más información` | `assign_recipe_page.dart` y `new_recipe_page.dart` no tienen Motivo, Volumen de caldo ni Capacidad de tanque/apero |
| **Flujo 4: Muestreo y Pluviómetro** (`encargado_02`, `04`) | Listado **Puntos Fijos** (`Más recientes` / `Por campaña`, filtro `Últimas 24 h`, `Humedad`, `Viento`, `Lluvia`), mapa de sensores (`Tipo de sensor` / `Pluviómetro`), fecha | `samples_page.dart` es placeholder; `sample_page.dart` usa 3 botones mock (`Moscas`, `Humedad`, `Lluvia`), input `Cantidad` y mapa `LatLng` sin API |
| **Flujos 5 y 6: Stock, Almacenes, Depósitos** (`encargado_18`, `tecnico_07`) | `Añadir producto` con buscador + recientes + cantidades + albarán; `Directo a oficina` (albarán + **Proveedor**); `Editar depósito` (`LITROS`, `OBSERVACIONES`, docs); `Repostar` (**Vehículo**, `LITROS`, docs); históricos | `CreateProductModal` pide `Nombre`, `Categoría`, `Tamaño`, `Cantidad`, `Descripción`; `EditProductModal` no llama API; `warehouse_add_note_page.dart` solo saca foto sin envío; `storages_page.dart` es `Placeholder()` |
| **Flujo 3: Incidencias** (`encargado_19`, `20`) | Coincide casi 1:1 con código, salvo pestañas `Abiertas` / `Cerradas` y botón `Cerrar parte` en listado | `incidents_page.dart` solo lista partes sin pestañas Abiertas/Cerradas ni acción de cierre |
| **Flujos 14, 15, 18** (`encargado_06`, `07`, `tecnico_01`) | `Histórico de tratamientos` (Activos/Inactivos, checkbox forzar fin), `Registrar riego` (sector riego mapa, horas/extra, `Lista de abonos`, velocidad `25/50/70/100%`, campo personalizado, obs.) | Sin pantallas implementadas en `lib/` |


