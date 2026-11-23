# Índice y Contexto del Proceso de Refactorización (`agrogenil-app`)

> [!IMPORTANT]
> **REGLA DE FASE: MODO SOLO LECTURA (READ-ONLY ANALYSIS)**  
> Nos encontramos en una fase de **análisis previo, auditoría exhaustiva y diseño de contratos**.  
> **ESTÁ ESTRICTAMENTE PROHIBIDO MODIFICAR, REFACTORIZAR O ELIMINAR CÓDIGO FUENTE** de la aplicación en esta fase.  
> Toda la actividad debe limitarse a la inspección estática, lectura de código, cruce de dependencias y generación de informes dentro de este directorio (`documentation/refactorización/`). Las decisiones de implementación se tomarán una vez completados todos los documentos de análisis.

---

## 1. Propósito y Contexto del Proyecto

La aplicación `agrogenil-app` (Flutter) es el cliente móvil de gestión agrícola para operarios, técnicos y encargados. El backend asociado se encuentra en un proceso de **reforma y modernización integral (Backend 2026)**. Adicionalmente, la aplicación requiere una **estrategia robusta y completa para el funcionamiento 100% desconectado (Offline-First)** con sincronización bidireccional resiliente.

Este directorio centraliza toda la documentación técnica generada durante el análisis para permitir que cualquier sesión de trabajo continúe exactamente en el punto donde se dejó.

---

## 2. Índice de Documentos de Análisis Generados

| Documento | Descripción y Contenido Clave | Estado |
| :--- | :--- | :---: |
| 📄 [`situacion_actual.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/situacion_actual.md) | **Inventario Completo de Red, Endpoints y DTOs:**<br>• Identificación de la dualidad de capas HTTP (`HttpService` con Hive vs `BaseHttpServices` legacy).<br>• Catálogo exhaustivo de endpoints con firmas JSON completas (Request/Response) y QueryStrings.<br>• Mapeo de conexión con Cubits (`GlobalCubit`, `MasterCubit`, `TasksCubit`, `CrewsDiaryCubit`).<br>• Diagnóstico del estado actual de persistencia y caché offline en Hive. | ✅ Completado |
| 📄 [`vistas_y_cubits.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/vistas_y_cubits.md) | **Mapeo del 100% de Archivos de UI (118 archivos Dart):**<br>• 40 archivos en `lib/screens/` plenamente integrados en Cubits.<br>• 78 archivos en `lib/views/` operando fuera de la arquitectura de Cubits.<br>• Matriz detallada de pantallas, tabs, wizards y componentes visuales. | ✅ Completado |
| 📄 [`analisis_responsabilidad_vistas.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/analisis_responsabilidad_vistas.md) | **Auditoría de Responsabilidad (SRP) de los 78 Archivos Legacy:**<br>• **26 Componentes Coherentes (33%)**: Componentes presentacionales puros (botones, inputs, dialogs, tiles) que deben mantenerse agnósticos.<br>• **38 Vistas con Mala Práctica (49%)**: Módulos de Incidencias, Recetas, Almacenes, Flujo 104 y Muestras acoplados a llamadas I/O directas.<br>• **14 Archivos de Código Muerto (18%)**: Pantallas obsoletas del prototipo original identificadas para su purga. | ✅ Completado |
| 📄 [`cruce_backend_2026_vs_app.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/cruce_backend_2026_vs_app.md) | **Cruce Exhaustivo entre Backend 2026 (Swagger) y agrogenil-app:**<br>• **12 Endpoints Existentes (32%)**: Login, Proyectos, Campañas, Parcelas, Activos, Contratos, Puestos, Tareas y Archivos con análisis de cambios en DTOs, Envelopes, JWT dual y URLs.<br>• **26 Endpoints Faltantes (68%)**: Identificación detallada de los módulos pendientes en Backend 2026 (Diario Cuadrillas, Diario Tareas/Imputación, Almacenes, Recetas, Incidencias y Biometría). | ✅ Completado |

| 📄 [`estrategia_offline_first.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/estrategia_offline_first.md) | **Estrategia Offline-First, BD Local, WebSockets y Observabilidad:**<br>• Comparativa técnica y arquitectura SSoT con Drift (SQLite).<br>• Compatibilidad con IDs autoincrementales de Laravel (`client_uuid` $\rightarrow$ `server_id`) y ciclo de vida multi-rol (Operario $\leftrightarrow$ Encargado).<br>• Sincronización contextual particionada por Proyecto/Campaña (Contrato Activo únicamente).<br>• WebSockets (Laravel Reverb) para Heartbeat e invalidación reactiva.<br>• **Observabilidad y Mini-Grafana**: Logs locales/backend (`sync_audit_logs`), matriz de conciliación de conflictos y dashboard de telemetría en el CRM. | ✅ Completado |
| 📄 [`estrategia_sincronizacion_concurrencia_y_conflictos.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/estrategia_sincronizacion_concurrencia_y_conflictos.md) | **Estrategia de Sincronización, Concurrencia y Resolución de Conflictos:**<br>• Debate de fondo: Endpoints de Dominio (Outbox) vs Replicación Directa de Tablas (Deltas crudos).<br>• Análisis de 5 casuísticas reales de colisión (asistencia vs baja médica, borrado con tareas 409, jornada validada en CRM, DNI duplicado, déficit de stock).<br>• Propuesta de Arquitectura Asimétrica (Bajada Delta / Subida REST Outbox) y guion de decisión para la próxima sesión. | ✅ Completado |
| 📄 [`analisis_visual/pantallas_endpoints_reutilizables.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/analisis_visual/pantallas_endpoints_reutilizables.md) | **Mapeo Visual Figma vs Endpoints Reutilizables de Backend 2026:**<br>• Nodos y pantallas de Figma asociadas a los 12 endpoints existentes.<br>• Mapeo de contratos (URLs, métodos, envelopes `{ error, message, data }`).<br>• Reformas en DTOs y serialización `snake_case`.<br>• Impacto en la gestión de estado (`GlobalCubit`, `MasterCubit`, `TasksCubit`). | ✅ Completado |
| 📄 [`analisis_visual/cruce_figma_vs_codigo_real.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/analisis_visual/cruce_figma_vs_codigo_real.md) | **Cruce Exhaustivo: Nodos Figma vs Código Real en Flutter:**<br>• Mapeo 1:1 de cada nodo de Figma con los archivos `.dart` en `lib/screens/` y `lib/views/`.<br>• Identificación de 28 componentes modernos, 34 legacy, 5 faltantes y 12 obsoletos.<br>• Guía de refactorización y purga de código legacy para la fase 1. | ✅ Completado |
| 📄 [`plan_migracion_fase_a_fase.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/plan_migracion_fase_a_fase.md) | **Plan Maestro de Refactorización Progresiva (8 Fases):**<br>• Estrategia Strangler Fig con traslado a `app-2025/` en cada fase.<br>• Garantía de compilación continua y cero deuda técnica acumulada.<br>• Definición de DTOs, Cubits, base de datos Drift SQLite y checklists por fase. | ✅ Completado |
| 📄 [`protocolo_barrido_y_migracion_cubits.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/protocolo_barrido_y_migracion_cubits.md) | **Protocolo de Barrido y Migración Segura de Cubits:**<br>• Preservación de "la chapa" (UI) y reemplazo de "el motor" (Cubit).<br>• Procedimiento determinista de barrido estático (0 referencias en `lib/`).<br>• Gestión de componentes compartidos (presentacionales puros vs adaptadores).<br>• Desregistro seguro en `GetIt` y traslado con `git mv` a `app-2025/lib/core/cubits/`. | ✅ Completado |
| 📄 [`analisis_tecnico/estrategia_refactorizacion_y_plan_cuadrillas.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/analisis_tecnico/estrategia_refactorizacion_y_plan_cuadrillas.md) | **Estrategia Flutter y Plan de Implementación de Cuadrillas:**<br>• Diagnóstico real de Fases 0-2 (Red, Drift, Auth) vs deuda pendiente (modelos mutables, `app-2025/` vacío).<br>• Nacimiento de `CrewDailyCubit` paralelo y desacoplamiento de `CrewsDiaryCubit`.<br>• Plan de 6 pasos para Cuadrillas y Pasar Lista (Tablas Drift, DTOs inmutables, Smart Clone, Alta rápida). | ✅ Completado |
| 📁 [`integrtion_phase/index.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/integrtion_phase/index.md) | **Guías de Implementación Técnica por Fases (0 a 7):**<br>• 8 archivos técnicos con código Dart completo, DTOs, Cubits y comandos de traslado `git mv`.<br>• Preparado para ejecución autónoma por un programador o agente de IA. | ✅ Completado |
| 📄 [`verificacion_no_rotura_entre_fases.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/verificacion_no_rotura_entre_fases.md) | **Auditoría de No-Rotura y Compilación Continua:**<br>• Demostración técnica de que la app compila y arranca al finalizar cada una de las 8 fases.<br>• Resolución de dependencias cruzadas, shims de compatibilidad y desacoplamiento. | ✅ Completado |
| 📄 [`plan_eliminacion_mocks_e_integracion_final.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/plan_eliminacion_mocks_e_integracion_final.md) | **Plan de Eliminación de Mocks e Integración Backend Real:**<br>• Feature Flags granulares (`ApiMockConfig`) para conmutar endpoints de mock a real sin tocar código.<br>• Protocolo de transición, pruebas de humo y validación de contratos OpenAPI.<br>• Retirada y archivo final de `MockInterceptor` al alcanzar el 100% de endpoints en producción. | ✅ Completado |
| 📄 [`cuadrillas/flujo_cuadrillas_y_pasar_lista.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/cuadrillas/flujo_cuadrillas_y_pasar_lista.md) | **Flujo Integral de Cuadrillas y Pasar Lista (Roll Call):**<br>• Dualidad conceptual Cuadrilla Maestra (`CrewNew`) vs Diario de Cuadrilla (`CrewDiary`).<br>• Flujo de creación de cuadrilla con Manijero obligatorio.<br>• Pasar lista manual con regla anti-duplicidad y alta rápida en campo de operarios (`WorkerNew`).<br>• Gestión de operarios eventuales, servicios externos ETT y maquinaria. | ✅ Completado |
| 📄 [`cuadrillas/af_cuadrillas.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/cuadrillas/af_cuadrillas.md) | **Análisis Funcional Exclusivo de Cuadrillas (AF v4):**<br>• Requisitos funcionales `ENC-CUA-01` a `ENC-CUA-05`.<br>• Flujos de creación, asistencia/reconocimiento facial y confección del diario.<br>• Reglas de negocio, mensajes de interacción (`MSG-06`) y anexo de capturas de referencia. | ✅ Completado |
| 📄 [`cuadrillas/cruce_af_vs_flujo_cuadrillas.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/cuadrillas/cruce_af_vs_flujo_cuadrillas.md) | **Cruce Exhaustivo: AF v4 vs Código Real en Flutter:**<br>• Matriz de cobertura de los 5 requisitos del AF frente a Cubits/UI.<br>• Identificación de mejoras agrícolas en código (anti-duplicidad, tarea masiva, rendimientos físicos).<br>• Catálogo de brechas técnicas (To-Dos en eventuales y externos) y tabla de 12 endpoints para Backend 2026. | ✅ Completado |
| 📄 [`cuadrillas/analisis_pasar_lista_y_trabajadores_offline.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/cuadrillas/analisis_pasar_lista_y_trabajadores_offline.md) | **Análisis Técnico: Pasar Lista y Alta de Trabajadores Online/Offline:**<br>• Especificación de los 4 endpoints de backend requeridos (maestros, asistencias, fichaje y alta rápida).<br>• Dinámica Single Source of Truth con SQLite (Drift) y Outbox Pattern.<br>• Casuísticas límite: colisiones de DNI duplicado (Merge & Attach), doble asignación concurrente y dependencias causales `client_uuid` $\rightarrow$ `server_id`. | ✅ Completado |
| 📄 [`cuadrillas/cruce_af_app_vs_af_crm.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/cuadrillas/cruce_af_app_vs_af_crm.md) | **Cruce Arquitectónico: AF App Móvil vs AF CRM (Reglas Globales):**<br>• Detección y resolución de 4 incongruencias mayores (ámbito de cuadrilla en Proyecto vs Campaña, código manual vs autogenerado, plantilla base vs asistencia diaria, y modelo Sujetos/Entes Administrativos).<br>• Matriz consolidada de reglas de negocio y catálogo canónico de 7 endpoints para Backend 2026. | ✅ Completado |
| 📄 [`cuadrillas/analisis_arquitectura_cuadrillas_y_sujetos_offline.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/cuadrillas/analisis_arquitectura_cuadrillas_y_sujetos_offline.md) | **Arquitectura Técnica: Cuadrillas, Asistencia Diaria y Sujetos Offline:**<br>• Separación `crews` (Proyecto) vs `crew_daily` (Jornada / Campaña).<br>• Mecanismo de Reconciliación en Cascada con IDs negativos y `client_uuid` para evitar errores de claves foráneas.<br>• Modelo ágil sin plantilla rígida: Smart Clone del día anterior en App + Histórico ponderado en CRM.<br>• Alta rápida de sujetos en campo con flag `PENDING_HR_REVIEW` sin bloqueo operativo. | ✅ Completado |
| 📄 [`cuadrillas/db_clickup.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/cuadrillas/db_clickup.md) | **Especificación DDL para ClickUp (Cuadrillas, Jornada y Sujetos):**<br>• Tablas `crews`, `crew_daily` y `crew_daily_workers` con `client_uuid` e índices únicos.<br>• Extensión de `subjects` con `hr_validation_status`, `created_from_app` y `created_by_user_id`. | ✅ Completado |
| 📄 [`cuadrillas/endpoints_clickup.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/cuadrillas/endpoints_clickup.md) | **Especificación de Endpoints REST para ClickUp (Cuadrillas y Pasar Lista):**<br>• Endpoints de cuadrillas de proyecto (`GET`/`POST /api/projects/{id}/crews`).<br>• Endpoints de jornada diaria / Smart Clone (`GET`/`POST /api/campaigns/{id}/crews/{id}/daily`).<br>• Endpoint de alta rápida en campo (`POST /api/workers/quick-create`) con soporte Merge & Attach de DNI duplicado. | ✅ Completado |

---

## 3. Resumen Ejecutivo del Estado del Sistema

```mermaid
graph TD
    subgraph ARQUITECTURA_ACTUAL["Estado de agrogenil-app"]
        direction TB
        subgraph MODERNO["Capa Moderna (lib/screens + lib/core) - 60%"]
            C_GLOBAL[GlobalCubit]
            C_MASTER[MasterCubit]
            C_TASKS[TasksCubit]
            C_CREWS[CrewsDiaryCubit]
            HTTP_MOD[HttpService + Hive Cache]
            C_GLOBAL --> HTTP_MOD
            C_MASTER --> HTTP_MOD
            C_TASKS --> HTTP_MOD
            C_CREWS --> HTTP_MOD
        end

        subgraph LEGACY["Capa Legacy (lib/views + lib/services) - 40%"]
            V_INC[Incidencias / Tickets]
            V_REC[Recetas / Tratamientos]
            V_WH[Almacenes / Stock]
            V_104[Flujo 104 Descargas]
            V_SAMP[Muestras Precosecha]
            HTTP_LEG[BaseHttpServices + SharedPreferences]
            V_INC --> HTTP_LEG
            V_REC --> HTTP_LEG
            V_WH --> HTTP_LEG
            V_104 --> HTTP_LEG
            V_SAMP --> HTTP_LEG
        end
    end
```

### Principales Conclusiones Técnicas:
1. **Brecha de Backend 2026**: El nuevo backend tiene cubierta la gestión estructural y maestros (Sujetos, Fincas, Sigpac, Activos, Contratos, Roles), pero **faltan por implementar los 26 endpoints operativos de campo** (Cuadrillas, Tareas, Almacenes, Recetas, Tickets).
2. **Cambio de Contrato en Existentes**: Se requiere adaptar la app al Envelope Estándar (`{ error, message, data }`), tokens duales JWT (`access_token` + `refresh_token`), formato `snake_case` y endpoints POST paginados (`ListRequest`).
3. **Punto Ciego Offline y Propuesta SSoT**: `TasksCubit.saveTask()` guarda peticiones en cola de Hive (`ApiOptions.sync`), pero el despachador de sincronización en background (`GlobalCubit.ctrolNetChange()`) no está implementado. Se propone la migración a **Single Source of Truth con Drift (SQLite) + Outbox Pattern**, correlación `client_uuid` $\rightarrow$ `server_id` y WebSockets con **Laravel Reverb**.
4. **Deuda Técnica Acumulada**: 14 archivos de código huérfano/muerto que deben eliminarse en la fase de refactorización para aligerar y ordenar el proyecto.

---

## 4. Hoja de Ruta de Análisis Pendientes (Próximos Documentos)

Antes de iniciar la fase de modificación de código, se elaborarán los siguientes análisis técnicos complementarios:

- [x] **Documento 5: `estrategia_offline_first.md`** (Completado)
- [ ] **Documento 6: `nuevo_contrato_api_2026.md`**  
  *Objetivo:* Diseñar la propuesta formal de especificación OpenAPI para los 26 endpoints operativos faltantes, contratos DTO unificados y cabeceras de autorización.
- [ ] **Documento 7: `plan_migracion_y_nuevos_cubits.md`**  
  *Objetivo:* Diseñar la especificación de los 3 nuevos Cubits (`IncidentsCubit`, `RecipesCubit`, `WarehousesCubit`), la integración de flujos especializados (104 y Muestras) en `TasksCubit`, y la lista de eliminación de archivos obsoletos.

---

## 5. Instrucciones para Continuar en Futuras Sesiones

Al iniciar una nueva sesión de análisis con el asistente o por un desarrollador:
1. **Leer primero este archivo (`index.md`)** para cargar el estado consolidado de la investigación.
2. **Consultar los enlaces directos a los `.md` específicos** según el aspecto técnico a profundizar.
3. **Mantener la regla de solo lectura** hasta completar el cruce de todos los documentos y acordar el plan de ejecución definitivo.
