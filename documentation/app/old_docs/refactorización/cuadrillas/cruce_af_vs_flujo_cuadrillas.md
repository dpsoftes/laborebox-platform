# Cruce Técnico: Análisis Funcional (AF v4) vs Flujo Real en Código (Cuadrillas)

**Fecha:** 9 de Octubre de 2026  
**Documentos Cruzados:**
- **Especificación Funcional:** [`documentation/refactorización/cuadrillas/af_cuadrillas.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/cuadrillas/af_cuadrillas.md) *(AF v4 Bluumi)*.
- **Implementación Técnica Real:** [`documentation/refactorización/cuadrillas/flujo_cuadrillas_y_pasar_lista.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/cuadrillas/flujo_cuadrillas_y_pasar_lista.md) *(Código Flutter / Cubits)*.

---

## 1. Resumen Ejecutivo del Cruce

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                   BALANCE DE COBERTURA: ANÁLISIS FUNCIONAL vs CÓDIGO REAL                        │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. Requisitos Plenamente Alineados (AF ↔ Código Flutter)                       │ 4 de 5 (80%)    │
│ 2. Extensiones Operativas en Código (Mejoras Agrícolas no detalladas en AF)    │ 4 módulos clave │
│ 3. Puntos de Fricción / Brechas Identificadas (Gaps & To-Dos en Código)         │ 3 puntos        │
│ 4. Brecha de Backend (Endpoints Pendientes en Backend 2026)                    │ 11 endpoints    │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Matriz Comparativa Requisito a Requisito

| ID (AF) | Requisito en Análisis Funcional (AF v4) | Implementación Real en Código (`agrogenil-app`) | Grado de Cobertura | Diagnóstico Técnico y Brechas |
| :--- | :--- | :--- | :---: | :--- |
| **ENC-CUA-01** | **Listado y creación de cuadrillas:**<br>Mostrar cuadrillas con código y personas. Crear nueva con nombre, código y responsable. | [`NewCrewComponent`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/new_crew/views/new_crew_component.dart)<br>[`MasterCubit.newCrew()`](file:///d:/program/node/laborebox/agrogenil-app/lib/core/cubits/masters/master_cubit.dart#L388)<br>[`CrewSelectorDropDrown`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/components/dropdowns/crew_selector_drop_drown.dart) | 🟢 **100% Alineado** | El código valida obligatoriedad de nombre, código y selección de Manijero (filtrado por `position.name == "MANIJERO"`). |
| **ENC-CUA-02** | **Reconocimiento facial (Pasar lista):**<br>Identificar y asignar trabajadores a la cuadrilla de la jornada mediante biometría. | `FaceScannerPage`<br>`AutoFaceScannerPage`<br>`FaceCamera` | 🟡 **Parcial / Pendiente Refactor** | Implementado en frontend mediante TensorFlow Lite / MLKit local. Pendiente de resolución legal/RGPD y descarga de embeddings desde Backend 2026. |
| **ENC-CUA-03** | **Alta manual y búsqueda en BBDD:**<br>Flujo alternativo obligatorio cuando no hay reconocimiento facial. | [`SearchWorkerComponent`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/search_worker/views/search_worker_component.dart)<br>[`NewWorkerComponent`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/new_worker/views/new_worker_component.dart)<br>[`MasterCubit.newWorker()`](file:///d:/program/node/laborebox/agrogenil-app/lib/core/cubits/masters/master_cubit.dart#L409) | 🟢 **Supera el AF** | El código implementa un buscador en tiempo real (>2 caracteres) con **exclusión anti-duplicidad** y un formulario de **alta rápida en campo** con captura de foto, DNI, puesto, tipo de contrato (indefinido/eventual) y sociedad/ETT. |
| **ENC-CUA-04** | **Diario de cuadrilla (Parte diario):**<br>Seleccionar fecha/cuadrilla, registrar manijero, parcela, tarea, eventuales, servicios externos y fijos. | [`CrewDiary`](file:///d:/program/node/laborebox/agrogenil-app/lib/core/models-dtos/crewDiary/crew_diary.dart)<br>[`CrewComponent`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/views/crew_component.dart)<br>[`CrewsDiaryCubit`](file:///d:/program/node/laborebox/agrogenil-app/lib/core/cubits/crews/crews_diary_cubit.dart) | 🟢 **100% Alineado** | Modelo de datos completo que soporta asignación de tarea global, desglose por parcelas, cálculo de horas estándar y ciclo de vida de estados (`EMPTY` $\rightarrow$ `INITIALIZED` $\rightarrow$ `DRAFT` $\rightarrow$ `VALIDATED`). |
| **ENC-CUA-05** | **Documentación adjunta de servicios:**<br>Adjuntar albaranes y justificantes firmados para servicios externos y ETT. | [`CrewDiaryExternalWorkers.file`](file:///d:/program/node/laborebox/agrogenil-app/lib/core/models-dtos/crewDiary/crew_diary.dart#L201)<br>[`CrewDiaryExternalService.file`](file:///d:/program/node/laborebox/agrogenil-app/lib/core/models-dtos/crewDiary/crew_diary.dart#L217)<br>[`CrewsDiaryCubit.updateExternalWorkerDocument()`](file:///d:/program/node/laborebox/agrogenil-app/lib/core/cubits/crews/crews_diary_cubit.dart#L213) | 🟢 **100% Alineado** | El código permite capturar y asociar archivos digitales (`FileInfo`) a cada servicio de maquinaria o cuadrilla externa de ETT. |

---

## 3. Extensiones Agrícolas Implementadas en Código (No descritas en detalle en el AF)

Durante el análisis del código Dart se han identificado **mecanismos avanzados de negocio** que enriquecen y completan la operativa descrita en el Análisis Funcional:

```mermaid
graph TD
    subgraph MEJORAS_CODIGO["Extensiones y Robustez en Código Real"]
        direction TB
        E1["1. Regla Anti-Duplicidad Diaria (filterWorkers)<br>Excluye operarios ya asignados a otra cuadrilla hoy"]
        E2["2. Asignación Masiva de Tarea Global (setGlobalTask)<br>Propaga labor y jornada estándar (ej. 7h) a todo el grupo"]
        E3["3. Rendimientos Agrícolas Físicos (CrewDiaryParcel)<br>Conteo de árboles podados/cogidos, hectáreas, camiones y remolques"]
        E4["4. Tipología Heterogénea de Mano de Obra<br>Fijos (Global) vs Eventuales (Horas Propias) vs ETT (Albarán Agrupado)"]
    end
```

1. **Regla de Exclusión Anti-Duplicidad Diaria (`filterWorkers`):**
   - El AF indica que se busca en base de datos, pero el código implementa un filtro matemático estricto: ningún operario puede aparecer en el buscador de altas si ya ha sido fichado en otra cuadrilla en la misma fecha.
2. **Asignación Masiva de Tarea Global (`setGlobalTask` / `bindDiary`):**
   - El código solventa la usabilidad en campo: el encargado no tiene que asignar la tarea uno a uno a 30 operarios; selecciona la tarea general y las horas de campaña (ej. 7h) y se propaga automáticamente a todos los integrantes fijos y eventuales por defecto.
3. **Métricas Físicas de Rendimiento en Parcela (`CrewDiaryParcel`):**
   - En lugar de limitarse a indicar la parcela, el código registra variables agronómicas clave: `trees` (árboles trabajados), `trucks` (camiones cargados), `trailers` (remolques) y `hectares` (superficie neta).
4. **Desacoplamiento Salarial/Laboral:**
   - Permite que dentro de la misma cuadrilla coexistan operarios fijos (a jornada estándar), operarios eventuales (con desglose de horas extra o tareas secundarias) y personal de ETT (facturado por horas de proveedor).

---

## 4. Brechas y Puntos de Deuda Técnica Detectados en el Código Real

Al cruzar la implementación con el AF y el nuevo Backend 2026, se detectan los siguientes puntos pendientes de resolución en la refactorización:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                   BRECHAS TÉCNICAS A RESOLVER EN LA REFACTORIZACIÓN                              │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. To-Do en Eventuales (`crews_diary_cubit.dart:248`):                                           │
│    El método `setEventualWorker()` tiene un comentario `// TODO falta el servicio`.              │
│    Requiere formalizar el endpoint `POST /api/crew-diaries/{id}/eventual-workers`.               │
│                                                                                                  │
│ 2. Asignación de Tareas a Personal Externo (`crew_diary.dart:237`):                              │
│    El método `bind()` contiene `// TODO: v2 Tener en cuenta a los externos`.                     │
│    La propagación de la tarea global a los operarios anidados en ETT debe blindarse.             │
│                                                                                                  │
│ 3. Borrado de Servicios Externos (`crew_component.dart:152`):                                    │
│    El método `removeExternalPersonService()` está vacío en el código legacy.                     │
│    Debe conectarse con la acción de eliminación en el Cubit y backend.                          │
│                                                                                                  │
│ 4. Brecha de Contratos de Backend:                                                               │
│    El nuevo Backend 2026 no tiene aún implementados los 11 endpoints del diario de cuadrillas.   │
│    La app actualmente depende de endpoints legacy (`/api/app/diario-cuadrillas/...`).            │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 5. Tabla de Correspondencia: AF ↔ Código Flutter ↔ Backend 2026

| Funcionalidad (AF v4) | Pantalla y Componente Flutter | Método y Cubit | Endpoint Backend 2026 Propuesto |
| :--- | :--- | :--- | :--- |
| **Alta Cuadrilla (ENC-CUA-01)** | `NewCrewComponent` (`/new_crew`) | `MasterCubit.newCrew()` | `POST /api/crews` |
| **Listar Cuadrillas (ENC-CUA-01)** | `CrewsListComponent` (`/crews_list`) | `MasterCubit.getWorkerCrews()` | `GET /api/campaigns/{id}/crews` |
| **Pasar Lista Diaria (ENC-CUA-03)** | `CrewsDiaryCrewsListComponent` | `CrewsDiaryCubit.loadWorkersDiary()` | `GET /api/crew-diaries/campaign/{id}/{date}` |
| **Activar Cuadrilla en Día** | `CrewSelectorDropDrown` | `CrewsDiaryCubit.setCrewToDiary()` | `POST /api/crew-diaries/assign-date` |
| **Asignar Operario a Cuadrilla** | `SearchWorkerComponent` (`/search_worker`) | `CrewsDiaryCubit.addWorkerToCrew()` | `POST /api/crew-diaries/{id}/workers` |
| **Alta Rápida Operario (ENC-CUA-03)** | `NewWorkerComponent` (`/new_worker`) | `MasterCubit.newWorker()` | `POST /api/workers/quick-create` |
| **Detalle del Parte (ENC-CUA-04)** | `CrewComponent` (`/crew_page`) | `CrewsDiaryCubit.loadDiary()` | `GET /api/crew-diaries/{id}` |
| **Tarea Global Cuadrilla** | `ChooseTaskDialog` | `CrewsDiaryCubit.setGlobalTask()` | `POST /api/crew-diaries/{id}/global-task` |
| **Horas Personal Eventual** | `ChooseTaskDialog` (showTime: true) | `CrewsDiaryCubit.setDiaryEventualWorkerTask()` | `POST /api/crew-diaries/{id}/eventual-workers` |
| **Personal Externo ETT (ENC-CUA-05)**| `ExternalServicePersonDialog` | `CrewsDiaryCubit.setExternalWorker()` | `POST /api/crew-diaries/{id}/external-workers` |
| **Servicios Maquinaria (ENC-CUA-05)**| `ExternalServiceVehicleDialog` | `CrewsDiaryCubit.setExternalService()` | `POST /api/crew-diaries/{id}/services` |
| **Validar y Guardar (ENC-CUA-04)** | `CrewComponent` (Botón Guardar/Validar) | `CrewsDiaryCubit.saveCrewDiary()` | `POST /api/crew-diaries/{id}/save` |

---

## 6. Conclusiones y Plan de Acción para la Refactorización

1. **Fidelidad Funcional Excelente (80%+):** El código Dart existente cubre y en varios aspectos supera la especificación del AF v4 (especialmente en control de duplicidades y rendimientos agronómicos).
2. **Cierre de Deuda Técnica:** Resolver los 3 métodos con `TODO` (`setEventualWorker`, `bind` para externos y `removeExternalPersonService`).
3. **Estandarización de DTOs y Envelope:** Adaptar la deserialización a `snake_case` y envelopes `{ error, message, data }` para cuando Backend 2026 despliegue los 11 endpoints del módulo de cuadrillas.
