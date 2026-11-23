# Fuente de Control de la Verdad y Mapeo del Sistema vs AF

> **Tipo de Documento:** Guía Maestra de Arquitectura, Estado Actual y Navegación Documental
> **Ubicación:** `documentation/analisis_tecnico/00_fuente_verdad_y_estado_sistema.md`
> **Fecha de Actualización:** Noviembre 2026
> **Proyecto:** LaboreBox CMS / CRM & agrogenil-app

---

## 1. El Núcleo: Fuente Única de la Verdad Técnica (SSoT)

Para evitar desincronizaciones entre código, diseño y especificaciones, se establece de manera categórica la jerarquía de fuentes de verdad:

```text
┌─────────────────────────────────────────────────────────────┐
│          1. Análisis Funcional (AF)                         │
│  (.agents/workflows/af/ - Módulos 01 a 13)                  │
│  Gobierna las reglas de negocio, entidades y flujos.        │
└──────────────────────────────┬──────────────────────────────┘
                               ▼
┌─────────────────────────────────────────────────────────────┐
│          2. Esquema Físico y Contratos API                  │
│  • database_schema.dbml (Persistencia Relacional)           │
│  • swagger_es.yml       (Especificación OpenAPI REST)       │
│  Constituyen la VERDAD TÉCNICA VIVA del sistema.            │
└──────────────────────────────┬──────────────────────────────┘
                               ▼
┌─────────────────────────────────────────────────────────────┐
│          3. Implementaciones de Clientes                    │
│  • CRM Web (Angular 21 + Signals + ngrx/signals)            │
│  • App Móvil (Flutter / agrogenil-app + Offline Drift)      │
└─────────────────────────────────────────────────────────────┘
```

### Enlaces Directos a los Documentos Vivos:

- 🗄️ **Base de Datos Maestra:** [`database_schema.dbml`](file:///d:/program/node/laborebox/documentation/database_schema.dbml) *(74+ tablas, 25+ enums, relaciones y restricciones de integridad).*
- 🌐 **Contratos de API REST:** [`swagger_es.yml`](file:///d:/program/node/laborebox/documentation/swagger_es.yml) *(Documentación OpenAPI 3.0 con 100+ endpoints y esquemas DTO).*
- 🗺️ **Diagrama Relacional DB:** [`database_schema.dbdiagram`](file:///d:/program/node/laborebox/documentation/database_schema.dbdiagram).

---

## 2. Matriz de Estado Global: Mapeo AF vs Implementación Técnica

Cruce completo de los 13 capítulos del **Análisis Funcional (AF)** con las definiciones de base de datos, API y carpetas técnicas de detalle.

| Capítulo AF                                                                            | Descripción Funcional                                                                                                         | DB (`dbml`) | API (`swagger`) | CRM Web | App Móvil | Documentación Temática de Respaldo                                                                                                                                                                                                                                                       |
| :-------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------- | :-----------: | :---------------: | :-----: | :--------: | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **[AF 01](./../../.agents/workflows/af/01_introduccion_acceso.md)**                | **Introducción y Acceso:** Auth JWT, Refresh token, Reset de contraseña, Dashboard.                                    |    🟢 100%    |      🟢 100%      | 🟢 100% |  🟢 100%  | [`analisis_tecnico_hoja-ruta.md`](file:///d:/program/node/laborebox/documentation/analisis_tecnico_hoja-ruta.md#L50-L70)                                                                                                                                                                  |
| **[AF 02](./../../.agents/workflows/af/02_sujetos_empleados.md)**                  | **Sujetos y Empleados:** Sujeto multi-rol, Ficha empleado, Contratos laborales, Suspensión/Actividad, NUS, IBAN.        |    🟢 100%    |      🟢 100%      | 🟡 70% |   🟡 50%   | 📁 [`contratacion/`](file:///d:/program/node/laborebox/documentation/contratacion/)📁 [`subjects/`](file:///d:/program/node/laborebox/documentation/subjects/)📄 [`reuniones/01-10-2026/`](file:///d:/program/node/laborebox/documentation/reuniones/01-10-2026/)                       |
| **[AF 03](./../../.agents/workflows/af/03_sujetos_proveedores_clientes.md)**       | **Proveedores y Clientes:** Servicios ETT/insumos, tarifas comerciales por cultivo (Almendra, Aceite, Mesa, Cereal).     |    🟢 100%    |      🟢 90%      | 🟡 60% |   ⚪ N/A   | 📁 [`proyectos_proveedores/`](file:///d:/program/node/laborebox/documentation/proyectos_proveedores/)📄 [`reuniones/19-08-2026/proveedores.md`](file:///d:/program/node/laborebox/documentation/reuniones/19-08-2026/proveedores.md)                                                     |
| **[AF 04](./../../.agents/workflows/af/04_entidades_proyectos.md)**                | **Entes Administrativos y Proyectos:** Wizard de creación de proyectos (7 etapas), Entes matrices y filiales.           |    🟢 100%    |      🟢 95%      | 🟡 65% |   🟡 40%   | 📁 [`proyectos_campañas/`](file:///d:/program/node/laborebox/documentation/proyectos_campa%C3%B1as/)📁 [`subjects/administrativy_entities/`](file:///d:/program/node/laborebox/documentation/subjects/administrativy_entities/)                                                         |
| **[AF 05](./../../.agents/workflows/af/05_fincas_sigpac_campos.md)**               | **Fincas, Parcelas y Cartografía SIGPAC:** Delimitaciones geográficas (GeoJSON), España (SIGPAC) y Portugal (IFAP).   |    🟢 95%    |      🟢 90%      | 🟡 40% |   🟡 30%   | 📁 [`mapas/`](file:///d:/program/node/laborebox/documentation/mapas/)📄 [`proyectos_campañas/fase3_fincas_sigpac.md`](file:///d:/program/node/laborebox/documentation/proyectos_campa%C3%B1as/fase3_fincas_sigpac.md)                                                                   |
| **[AF 06](./../../.agents/workflows/af/06_campanas_activos.md)**                   | **Activos y Campañas:** Activos fijos (Entes Admin) vs eventuales (Proveedores), amortizaciones, pólizas de seguros.   |    🟢 100%    |      🟢 100%      | 🟡 75% |   🟡 40%   | 📁 [`activos/`](file:///d:/program/node/laborebox/documentation/activos/)📁 [`gestion_campañas/`](file:///d:/program/node/laborebox/documentation/gestion_campa%C3%B1as/)                                                                                                               |
| **[AF 07](./../../.agents/workflows/af/07_almacenes_depositos.md)**                | **Almacenes y Depósitos:** Stock fitosanitarios (ROPO/SIEX), depósitos de gasoil/fertilizantes/agua, albaranes.        |    🟢 100%    |      🟢 100%      | 🟡 50% |   🔴 10%   | 📁 [`almacenes_productos_fitosanitarios/`](file:///d:/program/node/laborebox/documentation/almacenes_productos_fitosanitarios/)                                                                                                                                                           |
| **[AF 08](./../../.agents/workflows/af/08_tareas_cuadrillas.md)**                  | **Tareas y Cuadrillas:** Catálogo G1-G9, Cuadrillas maestras (Proyecto), Diarios de Cuadrilla y Pasar Lista.            |    🟢 100%    |      🟢 100%      | 🟡 60% |   🟡 65%   | 📁 [`agrogenil-app/documentation/refactorización/cuadrillas/`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/cuadrillas/)📄 [`reuniones/diseño/campañas/`](file:///d:/program/node/laborebox/documentation/reuniones/dise%C3%B1o/campa%C3%B1as/) |
| **[AF 09](./../../.agents/workflows/af/09_tickets_almendra_aceituna.md)**          | **Tickets: Almendra y Aceituna:** Calibres, rendimientos grasos, servicios industriales, báscula finca vs fábrica.     |    🟢 85%    |      🟡 60%      | 🔴 20% |   🔴 10%   | 📄 [`analisis_tecnico_hoja-ruta.md`](file:///d:/program/node/laborebox/documentation/analisis_tecnico_hoja-ruta.md#L450-L550)                                                                                                                                                             |
| **[AF 10](./../../.agents/workflows/af/10_tickets_cereal_otros_liquidaciones.md)** | **Tickets Cereal y Liquidaciones:** Liquidaciones con acierto de precio, otros cultivos (cítricos, frutales).           |    🟢 80%    |      🟡 50%      | 🔴 15% |   🔴 0%   | 📄 [`analisis_tecnico_hoja-ruta.md`](file:///d:/program/node/laborebox/documentation/analisis_tecnico_hoja-ruta.md#L551-L620)                                                                                                                                                             |
| **[AF 11](./../../.agents/workflows/af/11_facturas_incidencias_admin.md)**         | **Albaranes, Facturación e Incidencias:** Asociación albarán-factura, incidencias con coste, roles U1-U7.             |    🟢 90%    |      🟢 80%      | 🟡 40% |   🟡 40%   | 📄 [`correcciones/last_updated_daniel_20-10.md`](file:///d:/program/node/laborebox/documentation/correcciones/last_updated_daniel_20-10.md)                                                                                                                                               |
| **[AF 12](./../../.agents/workflows/af/12_pyg_configuracion_global.md)**           | **PYG, Configuración Global y Cuaderno de Campo:** Ente Admin Global (flota central), EBITDA, cuaderno de campo.        |    🟢 85%    |      🟡 60%      | 🟡 30% |   ⚪ N/A   | 📄 [`analisis_tecnico_hoja-ruta.md`](file:///d:/program/node/laborebox/documentation/analisis_tecnico_hoja-ruta.md#L68-L77)                                                                                                                                                               |
| **[AF 13](./../../.agents/workflows/af/13_alta_empleados_externos.md)**            | **Alta Masiva de Empleados Externos:** Landing ETT, alta rápida temporal, validación en RRHH (`PENDING_VALIDATION`). |    🟢 100%    |      🟢 100%      | 🟡 30% |   🟢 80%   | 📄 [`cuadrillas/analisis_pasar_lista_y_trabajadores_offline.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/cuadrillas/analisis_pasar_lista_y_trabajadores_offline.md)                                                                            |

---

## 3. Índice Estructurado de Carpetas Temáticas

A continuación se detalla el contenido especializado y el rol de cada carpeta técnica en `documentation/`:

### 🚜 1. `activos/` (Activos y Maquinaria)

- [`analisis_funcional_activos.md`](file:///d:/program/node/laborebox/documentation/activos/analisis_funcional_activos.md): Alcance funcional de maquinaria y vehículos según AF 06.
- [`analisis_tecnico_activos.md`](file:///d:/program/node/laborebox/documentation/activos/analisis_tecnico_activos.md): Especificación técnica de la tabla `assets`, pólizas y amortizaciones.
- [`dtos-entitysignals.md`](file:///d:/program/node/laborebox/documentation/activos/dtos-entitysignals.md): Contratos DTO y Signals para Angular 21.
- [`rediseño_desacoplamiento_activos.md`](file:///d:/program/node/laborebox/documentation/activos/redise%C3%B1o_desacoplamiento_activos.md): Separación de activos propios vs de proveedores.

### 📦 2. `almacenes_productos_fitosanitarios/` (Stock y Normativa SIEX)

- [`arquitectura_fitosanitarios_siex.md`](file:///d:/program/node/laborebox/documentation/almacenes_productos_fitosanitarios/arquitectura_fitosanitarios_siex.md): Adaptación normativa SIEX/ROPO, materias activas y dosis autorizadas.
- [`almacenes_depositos_control_stock.md`](file:///d:/program/node/laborebox/documentation/almacenes_productos_fitosanitarios/almacenes_depositos_control_stock.md): Gestión de silos, depósitos de gasoil y fertilizantes.
- [`db_clickup.md`](file:///d:/program/node/laborebox/documentation/almacenes_productos_fitosanitarios/db_clickup.md) y [`clickup-endpoints.md`](file:///d:/program/node/laborebox/documentation/almacenes_productos_fitosanitarios/clickup-endpoints.md): Especificación detallada de base de datos y endpoints REST.

### 📝 3. `contratacion/` (Laboral y Documentación de Empleados)

- [`alta_contrato_trabajador.md`](file:///d:/program/node/laborebox/documentation/contratacion/alta_contrato_trabajador.md): Máquina de estados de contratos (`contracts`), convenios y categorías.
- [`propuesta_integracion_avatar_files_sujetos.md`](file:///d:/program/node/laborebox/documentation/contratacion/propuesta_integracion_avatar_files_sujetos.md): Gestión polimórfica de documentación y avatares en `files`.
- [`propuesta_alineacion_dtos_swagger.md`](file:///d:/program/node/laborebox/documentation/contratacion/propuesta_alineacion_dtos_swagger.md): DTOs sincronizados con Swagger.

### 🌾 4. `crops_types_varieties/` (Catálogo Agronómico)

- [`crops_types_varieties.md`](file:///d:/program/node/laborebox/documentation/crops_types_varieties/crops_types_varieties.md): Jerarquía Tipo de Cultivo $\rightarrow$ Variedad.
- [`crop_types.json`](file:///d:/program/node/laborebox/documentation/crops_types_varieties/crop_types.json) y [`crop_varieties.json`](file:///d:/program/node/laborebox/documentation/crops_types_varieties/crop_varieties.json): Datos maestros precargados.

### 📅 5. `gestion_campañas/` (Operativa y Planificación)

- [`analisis_gestion_vs_definicion_campanas.md`](file:///d:/program/node/laborebox/documentation/gestion_campa%C3%B1as/analisis_gestion_vs_definicion_campanas.md): Separación conceptual entre la definición agronómica de una campaña y su ejecución operativa diaria.
- [`esquema_navegacion_campanas.png`](file:///d:/program/node/laborebox/documentation/gestion_campa%C3%B1as/esquema_navegacion_campanas.png): Flujo visual de pantallas en CRM.

### 🗺️ 6. `mapas/` (SIGPAC e IFAP)

- [`sigpac_especificacion.md`](file:///d:/program/node/laborebox/documentation/mapas/sigpac_especificacion.md): Consumo del WFS/WMS de SIGPAC (España) y parcelario.
- [`ifap_especificacion.md`](file:///d:/program/node/laborebox/documentation/mapas/ifap_especificacion.md): Integración con el catastro agrícola portugués (IFAP).

### 📁 7. `proyectos_campañas/` (Desglose Fase a Fase de Proyectos)

- [`fase1_dtos_signals_store.md`](file:///d:/program/node/laborebox/documentation/proyectos_campa%C3%B1as/fase1_dtos_signals_store.md): Estado y Store de Proyectos.
- [`fase2_flujo_campanas_editor.md`](file:///d:/program/node/laborebox/documentation/proyectos_campa%C3%B1as/fase2_flujo_campanas_editor.md): Editor reactivo de campañas.
- [`fase3_fincas_sigpac.md`](file:///d:/program/node/laborebox/documentation/proyectos_campa%C3%B1as/fase3_fincas_sigpac.md) a [`fase5_capa_riego.md`](file:///d:/program/node/laborebox/documentation/proyectos_campa%C3%B1as/fase5_capa_riego.md): Fincas, recintos, parcelas y capas vectoriales de cultivo y riego.

### 🤝 8. `proyectos_proveedores/` (Cartera de Proveedores y Servicios)

- [`analisis_funcional_tecnico_proveedores_proyecto.md`](file:///d:/program/node/laborebox/documentation/proyectos_proveedores/analisis_funcional_tecnico_proveedores_proyecto.md): Asignación de proveedores a proyectos y tarifas pactadas.
- [`auditoria_frontend_swagger.md`](file:///d:/program/node/laborebox/documentation/proyectos_proveedores/auditoria_frontend_swagger.md): Cruce de endpoints y modelos de frontend.

### 🏢 9. `subjects/` (Entidades Administrativas y Documental)

- [`administrativy_entities/informe_situacion.md`](file:///d:/program/node/laborebox/documentation/subjects/administrativy_entities/informe_situacion.md): Estado de implantación de Entes Administrativos.
- [`docuents/subject_documents_specification.md`](file:///d:/program/node/laborebox/documentation/subjects/docuents/subject_documents_specification.md): Especificación de custodia documental por sujeto.

### 👥 10. `reuniones/` (Actas y Decisiones Consolidadas)

- [`01-10-2026/`](file:///d:/program/node/laborebox/documentation/reuniones/01-10-2026/): Revisión de sujetos y contratación.
- [`27-10-2026/`](file:///d:/program/node/laborebox/documentation/reuniones/27-10-2026/): Consolidación de activos, fitosanitarios, fertilizantes y depósitos.
- [`diseño/campañas/`](file:///d:/program/node/laborebox/documentation/reuniones/dise%C3%B1o/campa%C3%B1as/): Consolidación de cuadrillas, pase de lista, diario de cuadrilla y modelo offline (Noviembre 2026).

---

## 4. Conexión con la App Móvil (`agrogenil-app`)

El diseño y refactorización del cliente móvil no discurre en paralelo, sino como una implementación estricta del backend común:

- 📖 **Índice y Hoja de Ruta Móvil:** [`agrogenil-app/documentation/refactorización/index.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/index.md)
- 🗄️ **Persistencia Local y Sincronización:** [`estrategia_offline_first.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/estrategia_offline_first.md) (Drift SQLite, Outbox Pattern, UUID $\rightarrow$ ID).
- 👥 **Especificación de Cuadrillas y Asistencia:** [`cuadrillas/flujo_cuadrillas_y_pasar_lista.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/cuadrillas/flujo_cuadrillas_y_pasar_lista.md)
- 🔄 **Protocolo Strangler Fig de Cubits:** [`protocolo_barrido_y_migracion_cubits.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/protocolo_barrido_y_migracion_cubits.md)6
