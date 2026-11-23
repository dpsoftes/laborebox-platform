# Pantallas por Flujo — Ordenado por Fases (`agrogenil-app`)

> **Leyenda:** ✅ Migrado | 📐 Maquetado (Arq. hecha, pend. motor) | ⏳ Maquetado (pend. Arq. + motor) | ⚠️ Parcial (completar UI + motor) | ❌ Faltante (UI + Arq. + motor)
> **Columna `v` (Vigencia vs `routes.dart`):** ✅ Vigente | ⚠️ Incluye ref. antigua/sin uso | ❌ Obsoleto/sin uso | — Sin pantalla asignada

## Árbol de Fases y Flujos

```text
├── Fase 2 — Autenticación, Roles, Perfil y Bootstrap
│   └── Flujo 13: AUTENTICACIÓN Y PERFIL (Común)
├── Fase 3 — Cuadrillas, Asistencia y Pase de Lista
│   └── Flujo 7: PASAR LISTA (Encargado)
├── Fase 4 — Contexto Operativo y Datos Maestros (SIGPAC)
│   ├── Flujo 11: INICIO OPERARIO (Operario)
│   ├── Flujo 12: INICIO ENCARGADO (Encargado)
│   └── Flujo 16: INICIO Y CONTEXTO TÉCNICO (Técnico)
├── Fase 5 — Diario de Tareas, Imputación y Validaciones
│   ├── Flujo 1: IMPUTACIÓN TAREAS (Común)
│   ├── Flujo 8: VALIDACIONES (Encargado)
│   ├── Flujo 10: DIARIO DE ENCARGADO (Encargado)
│   └── Flujo 9: DIARIO DE CUADRILLAS (Encargado)
└── Fase 6 — Módulos de Campo
    ├── Flujo 2: APLICAR TRATAMIENTO (Común)
    ├── Flujo 3: REPORTAR INCIDENCIA (Común)
    ├── Flujo 4: REGISTRAR MUESTREO Y PLUVIÓMETRO (Encargado)
    ├── Flujo 5: DEPÓSITOS (Operario)
    ├── Flujo 6: STOCK Y ALMACENES (Común)
    ├── Flujo 14: HISTÓRICO DE TRATAMIENTOS (Encargado)
    ├── Flujo 15: REGISTRAR RIEGO (Encargado)
    ├── Flujo 17: ENVIAR UNA RECETA (Técnico)
    └── Flujo 18: TRATAMIENTOS (TÉCNICO) (Técnico)
```

---

## Fase 2 — Autenticación, Roles, Perfil y Bootstrap

### Flujo 13: `AUTENTICACIÓN Y PERFIL` *(Común — Fase 2)*

|       Fase       |       Paso       |    Tipo    | Diseño de referencia (`APP`) | ID            | Descripción                                                  | Archivo Flutter (`lib/`)                                          | Estado |  v  |
| :--------------: | :--------------: | :--------: | :------------------------------ | :------------ | :------------------------------------------------------------ | :------------------------------------------------------------------ | :----: | :--: |
| **Fase 2** |   **1**   | 📄 Página | `01 - LOGIN`                  | `fig_65420` | Formulario de inicio de sesión (email/usuario y contraseña) | `lib/views/pages/login_page.dart` + `login_form_component.dart` |   ✅   |  ✅  |
| **Fase 2** |   **2**   | 📄 Página | `01 - NO TIENE ACCESO`        | `fig_65399` | Aviso de usuario sin permisos o sin contrato activo           | `lib/views/pages/login_page.dart` / `session_listener.dart`     |   ✅   |  ✅  |
| **Fase 2** |   **3**   | 📄 Página | `RECUPERAR PASSWORD - 1`      | `fig_65406` | Solicitud de recuperación de contraseña por email           | `lib/views/pages/restore_password_page.dart`                      |   ✅   |  ✅  |
| **Fase 2** |   **4**   | 📄 Página | `RECUPERAR PASSWORD - 2`      | `fig_65403` | Confirmación / restablecimiento de nueva contraseña         | `lib/views/forms/restore_password_form_component.dart`            |   ✅   |  ✅  |
| **Fase 2** | **Perfil** | 📄 Página | `INFORMACIÓN PERSONAL`       | `fig_63940` | Perfil de usuario, datos personales y foto                    | `lib/views/pages/profile_page.dart` + `profile_picture.dart`    |   ✅   | ⚠️ |

---

## Fase 3 — Cuadrillas, Asistencia y Pase de Lista

### Flujo 7: `PASAR LISTA` *(Encargado — Fase 3: Cuadrillas y Asignación de Trabajadores)*

|       Fase       |      Paso      |    Tipo    | Diseño de referencia (`APP`) | ID                                                                                                                            | Descripción                                                               | Archivo Flutter (`lib/`)                                                                                                                                                    | Estado |  v  |
| :--------------: | :-------------: | :--------: | :------------------------------ | :---------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----: | :--: |
| **Fase 3** |   **1**   | 📄 Página | `REC. FACIAL - 1` / `2`     | `fig_58251` / `fig_62998` / `fig_62903` / `fig_58158`                                                                 | Listado de cuadrillas para pasar lista                                     | `lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/crews_list/crews_list_page.dart`                                                                             |   📐   |  ✅  |
| **Fase 3** |   **2**   | 📄 Página | `REC. FACIAL - 4` / `5`     | `fig_60135` / `fig_63078` / `fig_62780` / `fig_60365`                                                                 | Creación de cuadrilla (Manijero) / búsqueda y alta rápida de trabajador | `lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/new_crew/new_crew_page.dart`, `new_worker/new_worker_page.dart`, `search_worker/search_worker_page.dart` |   📐   |  ✅  |
| **Fase 3** |   **3**   | 📄 Página | `REC. FACIAL - 7..15`         | `fig_60440` / `fig_62717` / `fig_62335` / `fig_58063` / `fig_60299` / `fig_58239` / `fig_58000` / `fig_60233` | Pase de lista (manual / reconocimiento facial) y asignación inicial       | `lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/scan/face_scanner_page.dart`, `auto_face_scanner_page.dart`                                                |   📐   | ⚠️ |
| **Fase 3** | **Modal** |  💬 Modal  | `Documentación - modal`      | `fig_62825`                                                                                                                 | Consulta/validación de documentación del trabajador                      | `lib/views/components/dialogs/crew/crew_documents_dialog.dart`                                                                                                              |   📐   |  ✅  |

---

## Fase 4 — Contexto Operativo y Datos Maestros (SIGPAC)

### Flujo 11: `INICIO OPERARIO` *(Operario — Fase 4)*

|       Fase       |    Paso    |    Tipo    | Diseño de referencia (`APP`)             | ID                                            | Descripción                                                 | Archivo Flutter (`lib/`)               | Estado | v |
| :--------------: | :---------: | :--------: | :------------------------------------------ | :-------------------------------------------- | :----------------------------------------------------------- | :--------------------------------------- | :----: | :-: |
| **Fase 4** | **1** | 📄 Página | `HOME - OPERARIO` / `HOME - OPERARIo-2` | `fig_57599` / `fig_50985` / `fig_65522` | Dashboard principal del operario con accesos y mapa/parcelas | `lib/views/pages/home_woker_page.dart` |   ⏳   | ✅ |

### Flujo 12: `INICIO ENCARGADO` *(Encargado — Fase 4)*

|       Fase       |     Paso     |    Tipo    | Diseño de referencia (`APP`) | ID                            | Descripción                                         | Archivo Flutter (`lib/`)                                                        | Estado | v |
| :--------------: | :-----------: | :--------: | :------------------------------ | :---------------------------- | :--------------------------------------------------- | :-------------------------------------------------------------------------------- | :----: | :-: |
| **Fase 4** |  **1**  | 📄 Página | `HOME ENCARGADO`              | `fig_57179` / `fig_63941` | Dashboard principal del encargado                    | `lib/screens/pages/manager/home_manager_screen.dart`                            |   ⏳   | ✅ |
| **Fase 4** |  **2**  | 📄 Página | `INICIO ENCARGADO - TAREAS`   | `fig_65280` / `fig_63890` | Acceso rápido del encargado a gestión de tareas    | `lib/screens/pages/manager/home_manager_screen.dart`                            |   ⏳   | ✅ |
| **Fase 4** |  **3**  | 📄 Página | `TAREAS-DIARIO CUADRILLAS`    | `fig_61557` / `fig_63800` | Selector entre tareas propias y diario de cuadrillas | `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary_main_page.dart` |   ⏳   | ✅ |
| **Fase 4** | **Nav** | 📄 Página | `Menu Hamburguesa - 2`        | `fig_57014` / `fig_63925` | Menú lateral de navegación y cambio de contexto    | `lib/views/pages/layout.dart`                                                   |   ⏳   | ❌ |

### Flujo 16: `INICIO Y CONTEXTO TÉCNICO` *(Técnico — Fase 4)*

|       Fase       |    Paso    |    Tipo    | Diseño de referencia (`APP`)  | ID                            | Descripción                                           | Archivo Flutter (`lib/`)                                                   | Estado |  v  |
| :--------------: | :---------: | :--------: | :------------------------------- | :---------------------------- | :----------------------------------------------------- | :--------------------------------------------------------------------------- | :----: | :--: |
| **Fase 4** | **1** | 📄 Página | `Mapa interactivo - proyectos` | `fig_54361`                 | Selector de proyecto/campaña sobre mapa interactivo   | `lib/views/pages/choose_project_page.dart` + `plots_maps_component.dart` |   ⏳   | ⚠️ |
| **Fase 4** | **2** | 📄 Página | `HOME - TECNICO-1` / `2`     | `fig_54212` / `fig_54050` | Dashboard del técnico con vista de parcelas y accesos | `lib/views/pages/home_technician_page.dart` (`home_technician_tab.dart`) |   ⏳   |  ✅  |

---

## Fase 5 — Diario de Tareas, Imputación y Validaciones

### Flujo 1: `IMPUTACIÓN TAREAS` *(Común: Operario, Encargado propio y Diario de Trabajador)*

|       Fase       |            Paso            |    Tipo    | Diseño de referencia (`APP`)                           | ID                                                                                                                            | Descripción                                                        | Archivo Flutter (`lib/`)                                                                         | Estado | v |
| :--------------: | :------------------------: | :--------: | :-------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------- | :----: | :-: |
| **Fase 5** | **0** *(opcional)* | 📄 Página | `DIARIO DE TRABAJADOR - SELECCIONAR TRABAJADOR`         | `fig_60003` / `fig_61108`                                                                                                 | Selección de trabajador (solo cuando el encargado imputa por otro) | `lib/screens/pages/manager/manager_worker_diary_screen.dart`                                     |   ⏳   | ✅ |
| **Fase 5** |        **1**        | 📄 Página | `TAREAS - 1` / `15` / `22`                          | `fig_65005` / `fig_65269` / `fig_52569` / `fig_64760`                                                                 | Selección de fecha en calendario                                   | `lib/screens/components/task-proccess/calendar_tab_one.dart`                                     |   ⏳   | ✅ |
| **Fase 5** |        **2**        | 📄 Página | `TAREAS - 2` / `16` / `23`                          | `fig_56845` / `fig_65213` / `fig_52487` / `fig_62609`                                                                 | Tareas del día / selección de parcela                             | `lib/screens/components/task-proccess/tasks_day_tab_two.dart`                                    |   ⏳   | ✅ |
| **Fase 5** |        **3**        | 📄 Página | `TAREAS - 3` / `17` / `24`                          | `fig_62690` / `fig_65180` / `fig_62534` / `fig_62349` / `fig_52339` / `fig_62451` / `fig_62239` / `fig_58870` | Selección de tipo de tarea / labor                                 | `lib/screens/components/task-proccess/choose_task_tab_three.dart`                                |   ⏳   | ✅ |
| **Fase 5** |        **4**        | 📄 Página | `TAREAS - 4` / `18` / `25`                          | `fig_58946` / `fig_65150` / `fig_52143` / `fig_58498`                                                                 | Selección de apero / maquinaria                                    | `lib/screens/components/task-proccess/need_tackle_step_four.dart`                                |   ⏳   | ✅ |
| **Fase 5** |        **5**        | 📄 Página | `TAREAS - 6` / `19` / `26`                          | `fig_58579` / `fig_65090` / `fig_52055` / `fig_58332`                                                                 | Recargas / registro de horas o tiempo                               | `lib/screens/components/task-proccess/refilling_tab_five.dart` + `register_time_step_six.dart` |   ⏳   | ✅ |
| **Fase 5** |        **6**        | 📄 Página | `TAREAS - 7` / `20` / `27`                          | `fig_58419` / `fig_65065` / `fig_51955` / `fig_57419`                                                                 | Selección de parcelas sobre mapa                                   | `lib/screens/components/task-proccess/choose_plot_step_seven.dart`                               |   ⏳   | ✅ |
| **Fase 5** |        **7**        | 📄 Página | `TAREAS - 8` / `14` / `21` / `28`                 | `fig_57513` / `fig_65041` / `fig_51798` / `fig_56689`                                                                 | Confirmación y resumen previo al envío                            | `lib/screens/components/task-proccess/all_ok_step_eight_tab.dart`                                |   ⏳   | ✅ |
| **Fase 5** |       **Alt**       | 📄 Página | `TAREAS - alternativa`                                  | `fig_52225`                                                                                                                 | Vista alternativa de detalle/resumen de tarea                       | `lib/screens/pages/impute_task_page.dart`                                                        |   ⏳   | ✅ |
| **Fase 5** |       **Fin**       | 📄 Página | `RESUMEN DE TAREAS REPORTADAS - 2- 9` / `10` / `11` | `fig_59536` / `fig_64974` / `fig_59322` / `fig_52416` / `fig_59466` / `fig_59264`                                 | Confirmación de tareas reportadas enviadas                         | `lib/screens/pages/impute_task_page.dart`                                                        |   ⏳   | ✅ |

### Flujo 8: `VALIDACIONES` *(Encargado — Fase 5)*

|       Fase       |      Paso      |    Tipo    | Diseño de referencia (`APP`)        | ID                                                                                                            | Descripción                                                           | Archivo Flutter (`lib/`)                                                          | Estado | v |
| :--------------: | :-------------: | :--------: | :------------------------------------- | :------------------------------------------------------------------------------------------------------------ | :--------------------------------------------------------------------- | :---------------------------------------------------------------------------------- | :----: | :-: |
| **Fase 5** |   **1**   | 📄 Página | `VALIDAR TAREAS - 1`                 | `fig_59837` / `fig_65005` / `fig_62027`                                                                 | Calendario de días con tareas pendientes de validar                   | `lib/screens/pages/manager/validate_tasks/calendar/calendar_page.dart`            |   ⏳   | ✅ |
| **Fase 5** |   **2**   | 📄 Página | `VALIDAR TAREAS - 2` / `3` / `4` | `fig_56845` / `fig_57734` / `fig_61982` / `fig_62024` / `fig_61875` / `fig_59598` / `fig_60499` | Revisión, edición y validación de tareas imputadas por trabajadores | `lib/screens/pages/manager/validate_tasks/validate_task/validate_tasks_page.dart` |   ⏳   | ✅ |
| **Fase 5** | **Modal** |  💬 Modal  | `Validar - forzar - modal`           | `fig_62805` / `fig_61909`                                                                                 | Confirmación de validación forzada                                   | `lib/screens/pages/manager/validate_tasks/validate_task/validate_tasks_page.dart` |   ⏳   | ✅ |
| **Fase 5** | **Modal** |  💬 Modal  | `Modificar horas trabajador - modal` | `fig_63321` / `fig_61927`                                                                                 | Edición de horas imputadas de un trabajador                           | `lib/screens/pages/manager/validate_tasks/validate_task/validate_tasks_page.dart` |   ⏳   | ✅ |

### Flujo 10: `DIARIO DE ENCARGADO` *(Encargado — Fase 5)*

|       Fase       |    Paso    |    Tipo    | Diseño de referencia (`APP`) | ID                                            | Descripción                                               | Archivo Flutter (`lib/`)                           | Estado | v |
| :--------------: | :---------: | :--------: | :------------------------------ | :-------------------------------------------- | :--------------------------------------------------------- | :--------------------------------------------------- | :----: | :-: |
| **Fase 5** | **1** | 📄 Página | `TAREAS - 8`                  | `fig_57513` / `fig_65041`                 | Resumen y gestión del diario propio del encargado         | `lib/screens/pages/manager/tasks_manager_tab.dart` |   ⏳   | ✅ |
| **Fase 5** | **2** | 📄 Página | `TAREAS - 14`                 | `fig_56462` / `fig_65005` / `fig_63741` | Detalle / confirmación de tareas del diario del encargado | `lib/screens/pages/manager/tasks_manager_tab.dart` |   ⏳   | ✅ |

### Flujo 9: `DIARIO DE CUADRILLAS` *(Encargado — Fase 5: Gestión y Cierre del Diario)*

|       Fase       |      Paso      |    Tipo    | Diseño de referencia (`APP`)                           | ID                            | Descripción                                                                                   | Archivo Flutter (`lib/`)                                                                                                    | Estado | v |
| :--------------: | :-------------: | :--------: | :-------------------------------------------------------- | :---------------------------- | :--------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------- | :----: | :-: |
| **Fase 5** |   **1**   | 📄 Página | `Diario de cuadrillas - 2`                              | `fig_64274` / `fig_62649` | Calendario de selección de fecha del diario                                                   | `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/calendar/crew_calendar_page.dart`                           |   ⏳   | ✅ |
| **Fase 5** |   **2**   | 📄 Página | `Diario de cuadrillas - 3`                              | `fig_63722` / `fig_62614` | Listado de cuadrillas para abrir/gestionar diario                                              | `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crews_list/crews_diary_crews_list_page.dart`                |   ⏳   | ✅ |
| **Fase 5** |   **3**   | 📄 Página | `Diario de cuadrillas - 1`                              | `fig_64149` / `fig_62331` | Confección completa del diario (eventuales, externos, datos diarios, fijos, validar y enviar) | `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/crew_page.dart` + `crew_component.dart`              |   ⏳   | ✅ |
| **Fase 5** |   **4**   | 📄 Página | `Diario de cuadrillas - 4`                              | `fig_55521` / `fig_62121` | Selección de parcela o centro de coste sobre mapa                                             | `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/widgets/parcel_dropdown.dart`                          |   ⏳   | ✅ |
| **Fase 5** | **Modal** |  💬 Modal  | `Modificar horas trabajador - modal`                    | `fig_63321` / `fig_61927` | Edición de horas imputadas de un trabajador                                                   | `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/widgets/workers_list_tasks/worker_with_task_card.dart` |   ⏳   | ✅ |
| **Fase 5** | **Modal** |  💬 Modal  | `Documentación - modal`                                | `fig_62825`                 | Consulta/gestión de documentación del trabajador                                             | `lib/views/components/dialogs/crew/crew_documents_dialog.dart`                                                              |   ⏳   | ✅ |
| **Fase 5** | **Modal** |  💬 Modal  | `Servicio externo - modal` *(Personas / Veh. y Maq.)* | `fig_62921` / `fig_62256` | Alta/edición de personal externo, vehículos y maquinaria                                     | `external_service_person_dialog.dart`, `external_service_vehicle_dialog.dart`                                             |   ⏳   | ✅ |
| **Fase 5** | **Modal** |  💬 Modal  | `Datos diarios - modal`                                 | `fig_62891` / `fig_62196` | Registro de datos diarios / rendimientos físicos                                              | `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/dialogs/diary_data_dialog.dart`                        |   ⏳   | ✅ |
| **Fase 5** | **Modal** |  💬 Modal  | `Añadir mas tareas - modal` *(Cuadrilla / Eventual)* | `fig_62171`                 | Selección de tareas adicionales para cuadrilla o eventuales                                   | `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/dialogs/choose_task_dialog.dart`                       |   ⏳   | ✅ |
| **Fase 5** | **Modal** |  💬 Modal  | `parcela o centro coste-modal`                          | `fig_51183`                 | Selector rápido de parcela o centro de coste                                                  | `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/widgets/parcel_dropdown.dart`                          |   ⏳   | ✅ |

---

## Fase 6 — Módulos de Campo

### Flujo 2: `APLICAR TRATAMIENTO` *(Común: Operario y Encargado)*

|       Fase       |      Paso      |    Tipo    | Diseño de referencia (`APP`)          | ID                                            | Descripción                                          | Archivo Flutter (`lib/`)                            | Estado | v |
| :--------------: | :-------------: | :--------: | :--------------------------------------- | :-------------------------------------------- | :---------------------------------------------------- | :---------------------------------------------------- | :----: | :-: |
| **Fase 6** |   **1**   | 📄 Página | `aplicar tratamiento -1`               | `fig_52972`                                 | Selección de tratamiento / receta asignada a aplicar | `lib/views/pages/assign_recipe_page.dart` (parcial) |  ⚠️  | ✅ |
| **Fase 6** |   **2**   | 📄 Página | `aplicar tratamiento - 2` / `5`      | `fig_61785` / `fig_63727` / `fig_53104` | Selección de parcela / ubicación de aplicación     | `lib/views/pages/assign_recipe_page.dart` (parcial) |  ⚠️  | ✅ |
| **Fase 6** |   **3**   | 📄 Página | `aplicar tratamiento - 3` / `6`      | `fig_53278` / `fig_52893`                 | Registro de dosis, producto y depósito/maquinaria    | `lib/views/pages/assign_recipe_page.dart` (parcial) |  ⚠️  | ✅ |
| **Fase 6** |   **4**   | 📄 Página | `aplicar tratamiento - 4` / `7`      | `fig_53179` / `fig_52815`                 | Confirmación de cantidades y cierre de aplicación   | `lib/views/pages/assign_recipe_page.dart` (parcial) |  ⚠️  | ✅ |
| **Fase 6** | **Modal** |  💬 Modal  | `Aplicación tratamiento-modal`        | `fig_58504`                                 | Detalle / confirmación de aplicación de tratamiento | `lib/views/pages/assign_recipe_page.dart` (parcial) |  ⚠️  | ✅ |
| **Fase 6** | **Modal** |  💬 Modal  | `fin tratamiento - modal` / `forzar` | `fig_62853` / `fig_58486` / `fig_62831` | Cierre de tratamiento (normal o forzado)              | `lib/views/pages/assign_recipe_page.dart` (parcial) |  ⚠️  | ✅ |
| **Fase 6** | **Modal** |  💬 Modal  | `Directo oficina - modal`              | `fig_49782`                                 | Envío directo a oficina                              | `lib/views/pages/assign_recipe_page.dart` (parcial) |  ⚠️  | ✅ |
| **Fase 6** | **Modal** |  💬 Modal  | `registro correcto - modal`            | `fig_53365`                                 | Confirmación de registro correcto                    | `lib/views/pages/assign_recipe_page.dart` (parcial) |  ⚠️  | ✅ |

### Flujo 3: `REPORTAR INCIDENCIA` *(Común: Operario y Encargado)*

|       Fase       |       Paso       |    Tipo    | Diseño de referencia (`APP`)        | ID                                                                                                            | Descripción                               | Archivo Flutter (`lib/`)                                                             | Estado | v |
| :--------------: | :---------------: | :--------: | :------------------------------------- | :------------------------------------------------------------------------------------------------------------ | :----------------------------------------- | :------------------------------------------------------------------------------------- | :----: | :-: |
| **Fase 6** | **Listado** | 📄 Página | `PARTES`                             | `fig_59014` / `fig_65465`                                                                                 | Listado de incidencias / partes abiertos   | `lib/views/pages/incidents_page.dart` + `incident_page.dart`                       |   ⏳   | ✅ |
| **Fase 6** |    **1**    | 📄 Página | `REPORTAR PARTES 1` / `7`          | `fig_59014` / `fig_62178` / `fig_65334` / `fig_60475` / `fig_62109`                                 | Paso 1: Tipo / categoría de incidencia    | `lib/views/forms/incident_form_step1_component.dart`                                 |   ⏳   | ✅ |
| **Fase 6** |    **2**    | 📄 Página | `REPORTAR PARTES 2` / `8`          | `fig_59014` / `fig_62043` / `fig_65359` / `fig_60452` / `fig_61969`                                 | Paso 2: Ubicación / parcela en mapa       | `lib/views/forms/incident_form_step2_component.dart` + `incident_map_page.dart`    |   ⏳   | ✅ |
| **Fase 6** |    **3**    | 📄 Página | `REPORTAR PARTES 3` / `9`          | `fig_60963` / `fig_59014` / `fig_65382` / `fig_60425` / `fig_60882`                                 | Paso 3: Descripción y detalles del parte  | `lib/views/forms/incident_form_step3_component.dart`                                 |   ⏳   | ✅ |
| **Fase 6** |    **4**    | 📄 Página | `REPORTAR PARTES 4` / `10`         | `fig_60808` / `fig_59014` / `fig_65400` / `fig_60398` / `fig_60726`                                 | Paso 4: Adjuntar fotografías / evidencias | `lib/views/forms/incident_form_step4_component.dart`                                 |   ⏳   | ✅ |
| **Fase 6** |    **5**    | 📄 Página | `REPORTAR PARTES 5` / `6` / `11` | `fig_59014` / `fig_59423` / `fig_65424` / `fig_65450` / `fig_60370` / `fig_60659` / `fig_59372` | Paso 5: Resumen y confirmación de envío  | `lib/views/forms/incident_form_step5_component.dart` (`create_incident_page.dart`) |   ⏳   | ✅ |

### Flujo 4: `REGISTRAR MUESTREO Y PLUVIÓMETRO` *(Encargado)*

|       Fase       |       Paso       |    Tipo    | Diseño de referencia (`APP`)          | ID                                                                                            | Descripción                                    | Archivo Flutter (`lib/`)                                           | Estado | v |
| :--------------: | :---------------: | :--------: | :--------------------------------------- | :-------------------------------------------------------------------------------------------- | :---------------------------------------------- | :------------------------------------------------------------------- | :----: | :-: |
| **Fase 6** | **Listado** | 📄 Página | `LISTADO REGISTRO MUESTREO-1` / `2`  | `fig_56187` / `fig_63177` / `fig_63218` / `fig_56322`                                 | Listado de muestreos precosecha registrados     | `lib/views/pages/samples_page.dart`                                |   ⏳   | ✅ |
| **Fase 6** | **Detalle** | 📄 Página | `DETALLE REGISTRO MUESTREO`            | `fig_55782` / `fig_63259`                                                                 | Detalle de un muestreo precosecha               | `lib/views/pages/samples_page.dart`                                |   ⏳   | ✅ |
| **Fase 6** |  **1–3**  | 📄 Página | `REGISTRO MUESTREO -1` / `2` / `3` | `fig_61868` / `fig_63414` / `fig_63390` / `fig_63360` / `fig_55947` / `fig_55865` | Pasos del formulario de registro de muestreo    | `lib/views/pages/sample_page.dart` (`sample_tab_step_1..5.dart`) |   ⏳   | ✅ |
| **Fase 6** |  **Pluv.**  | 📄 Página | `REGISTRO MUESTREO -Pluviometro`       | `fig_61681` / `fig_63324`                                                                 | Listado/registro de lecturas de pluviómetro    | `lib/views/pages/sample_page.dart`                                 |   ⏳   | ✅ |
| **Fase 6** |  **Modal**  |  💬 Modal  | `registro pluviometro - modal`         | `fig_54033`                                                                                 | Diálogo de registro de lectura de pluviómetro | `lib/views/pages/sample_page.dart`                                 |   ⏳   | ✅ |

### Flujo 5: `DEPÓSITOS` *(Operario)*

|       Fase       |      Paso      |    Tipo    | Diseño de referencia (`APP`) | ID            | Descripción                                                | Archivo Flutter (`lib/`)                                               | Estado | v |
| :--------------: | :-------------: | :--------: | :------------------------------ | :------------ | :---------------------------------------------------------- | :----------------------------------------------------------------------- | :----: | :-: |
| **Fase 6** |   **1**   | 📄 Página | `DEPOSITOS - operario - 1`    | `fig_50648` | Listado y estado de depósitos disponibles para el operario | `lib/views/pages/warehouses_page.dart`, `warehouse_detail_page.dart` |   ⏳   | ✅ |
| **Fase 6** | **Modal** |  💬 Modal  | `Repostar - modal`            | `fig_50470` | Registro de repostaje en depósito                          | `lib/views/pages/warehouse_add_note_page.dart`                         |   ⏳   | ✅ |
| **Fase 6** | **Modal** |  💬 Modal  | `Histórico deposito - modal` | `fig_50334` | Consulta de histórico de movimientos del depósito         | `lib/views/pages/warehouse_detail_page.dart`                           |   ⏳   | ✅ |
| **Fase 6** | **Modal** |  💬 Modal  | `Directo oficina - modal`     | `fig_49782` | Envío directo a oficina                                    | `lib/views/pages/warehouse_add_note_page.dart`                         |   ⏳   | ✅ |

### Flujo 6: `STOCK Y ALMACENES` *(Común: Técnico y Encargado)*

|       Fase       |      Paso      |    Tipo    | Diseño de referencia (`APP`)              | ID                                                                                            | Descripción                               | Archivo Flutter (`lib/`)                                               | Estado | v |
| :--------------: | :-------------: | :--------: | :------------------------------------------- | :-------------------------------------------------------------------------------------------- | :----------------------------------------- | :----------------------------------------------------------------------- | :----: | :-: |
| **Fase 6** |   **1**   | 📄 Página | `STOCK - 1` / `STOCK- Tecnico- - 2`      | `fig_61619` / `fig_50274` / `fig_61734`                                                 | Resumen general de stock disponible        | `lib/views/pages/storages_page.dart`, `warehouses_page.dart`         |   ⏳   | ✅ |
| **Fase 6** |   **2**   | 📄 Página | `ALMACENES - 2..4` / `5..6`              | `fig_61464` / `fig_61693` / `fig_50109` / `fig_61168` / `fig_61036` / `fig_49848` | Listado y detalle de almacenes y productos | `lib/views/pages/warehouses_page.dart`, `warehouse_detail_page.dart` |   ⏳   | ✅ |
| **Fase 6** |   **3**   | 📄 Página | `DEPOSITOS - 1` / `2`                    | `fig_61331` / `fig_61369` / `fig_49997`                                                 | Listado y gestión de depósitos           | `lib/views/pages/warehouses_page.dart`, `warehouse_detail_page.dart` |   ⏳   | ✅ |
| **Fase 6** | **Modal** |  💬 Modal  | `Editar depósito - modal` *(Encargado)* | `fig_61311`                                                                                 | Edición de depósito                      | `lib/views/pages/warehouse_detail_page.dart`                           |   ⏳   | ✅ |
| **Fase 6** | **Modal** |  💬 Modal  | `Repostar - modal`                         | `fig_50470`                                                                                 | Registro de repostaje                      | `lib/views/pages/warehouse_add_note_page.dart`                         |   ⏳   | ✅ |
| **Fase 6** | **Modal** |  💬 Modal  | `Histórico deposito - modal`              | `fig_50334`                                                                                 | Histórico de movimientos del depósito    | `lib/views/pages/warehouse_detail_page.dart`                           |   ⏳   | ✅ |
| **Fase 6** | **Modal** |  💬 Modal  | `Histórico producto - modal`              | `fig_50402`                                                                                 | Histórico de movimientos del producto     | `lib/views/pages/warehouse_detail_page.dart`                           |   ⏳   | ✅ |
| **Fase 6** | **Modal** |  💬 Modal  | `Directo oficina - modal` *(Técnico)*   | `fig_49782`                                                                                 | Envío directo a oficina                   | `lib/views/pages/warehouse_add_note_page.dart`                         |   ⏳   | ✅ |

### Flujo 14: `HISTÓRICO DE TRATAMIENTOS` *(Encargado — Fase 6)*

|       Fase       |    Paso    |    Tipo    | Diseño de referencia (`APP`) | ID            | Descripción                                      | Archivo Flutter (`lib/`)                    | Estado | v |
| :--------------: | :---------: | :--------: | :------------------------------ | :------------ | :------------------------------------------------ | :-------------------------------------------- | :----: | :-: |
| **Fase 6** | **1** | 📄 Página | `historico de tratamientos-1` | `fig_51596` | Listado de histórico de tratamientos aplicados   | Sin pantalla dedicada equivalente en `lib/` |   ❌   | — |
| **Fase 6** | **2** | 📄 Página | `historico de tratamientos-2` | `fig_51335` | Detalle / filtrado del histórico de tratamientos | Sin pantalla dedicada equivalente en `lib/` |   ❌   | — |

### Flujo 15: `REGISTRAR RIEGO` *(Encargado — Fase 6)*

|       Fase       |      Paso      |    Tipo    | Diseño de referencia (`APP`)     | ID                            | Descripción                                       | Archivo Flutter (`lib/`)                    | Estado | v |
| :--------------: | :-------------: | :--------: | :---------------------------------- | :---------------------------- | :------------------------------------------------- | :-------------------------------------------- | :----: | :-: |
| **Fase 6** |   **1**   | 📄 Página | `Registro de riego-1`             | `fig_55410` / `fig_63315` | Listado / inicio de registro de riegos por parcela | Sin pantalla dedicada equivalente en `lib/` |   ❌   | — |
| **Fase 6** |   **2**   | 📄 Página | `Registro de riego-2`             | `fig_53381`                 | Formulario de registro de riego                    | Sin pantalla dedicada equivalente en `lib/` |   ❌   | — |
| **Fase 6** | **Modal** |  💬 Modal  | `Añadir tratamiento riego-modal` | `fig_51198`                 | Diálogo para añadir tratamiento al riego         | Sin pantalla dedicada equivalente en `lib/` |   ❌   | — |
| **Fase 6** | **Modal** |  💬 Modal  | `parcela o centro coste-modal`    | `fig_51183`                 | Selector rápido de parcela o centro de coste      | Sin pantalla dedicada equivalente en `lib/` |   ❌   | — |
| **Fase 6** | **Modal** |  💬 Modal  | `registro correcto - modal`       | `fig_53365` / `fig_53373` | Confirmación de registro de riego correcto        | Sin pantalla dedicada equivalente en `lib/` |   ❌   | — |

### Flujo 17: `ENVIAR UNA RECETA` *(Técnico — Fase 6)*

|       Fase       |      Paso      |    Tipo    | Diseño de referencia (`APP`)  | ID                                                                                                            | Descripción                                                | Archivo Flutter (`lib/`)                                            | Estado | v |
| :--------------: | :-------------: | :--------: | :------------------------------- | :------------------------------------------------------------------------------------------------------------ | :---------------------------------------------------------- | :-------------------------------------------------------------------- | :----: | :-: |
| **Fase 6** |   **1**   | 📄 Página | `RECETAS`                      | `fig_54981`                                                                                                 | Listado principal de recetas                                | `lib/views/pages/new_recipe_page.dart` + `recipes_tab.dart`       |   ⏳   | ✅ |
| **Fase 6** |   **2**   | 📄 Página | `RECETAS - 1..3`, `6..8`     | `fig_54804` / `fig_54981` / `fig_54610` / `fig_57323` / `fig_53799` / `fig_54546` / `fig_54441` | Pasos de selección, parcelas, productos y envío de receta | `lib/views/pages/new_recipe_page.dart`                              |   ⏳   | ✅ |
| **Fase 6** |   **3**   | 📄 Página | `Crear nueva receta/modificar` | `fig_53647`                                                                                                 | Formulario de creación/edición de receta                  | `lib/views/pages/new_recipe_page.dart` + `new_recipe_dialog.dart` |   ⏳   | ✅ |
| **Fase 6** | **Modal** |  💬 Modal  | `Modificar tareas - modal`     | `fig_53624`                                                                                                 | Edición de tareas asociadas a la receta                    | `lib/views/components/dialogs/product_recipe_dialog.dart`           |   ⏳   | ✅ |
| **Fase 6** | **Modal** |  💬 Modal  | `mas informacion - modal`      | `fig_53605`                                                                                                 | Detalle adicional de receta                                 | `lib/views/components/dialogs/product_recipe_dialog.dart`           |   ⏳   | ✅ |

### Flujo 18: `TRATAMIENTOS (TÉCNICO)` *(Técnico — Fase 6)*

|       Fase       |    Paso    |    Tipo    | Diseño de referencia (`APP`) | ID            | Descripción                                  | Archivo Flutter (`lib/`)                    | Estado | v |
| :--------------: | :---------: | :--------: | :------------------------------ | :------------ | :-------------------------------------------- | :-------------------------------------------- | :----: | :-: |
| **Fase 6** | **1** | 📄 Página | `Tratamientos-tecnico-1`      | `fig_51458` | Listado y estado de tratamientos del técnico | Sin pantalla dedicada equivalente en `lib/` |   ❌   | — |
| **Fase 6** | **2** | 📄 Página | `Tratamientos-tecnico-2`      | `fig_51213` | Detalle y seguimiento de tratamiento          | Sin pantalla dedicada equivalente en `lib/` |   ❌   | — |
