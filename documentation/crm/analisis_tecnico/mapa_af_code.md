# Mapa Funcional vs Código Real (`laborebox-crm`) — `AF 01`–`AF 13`

> **Fuentes:** [`mapa_af_crm.md`](mapa_af_crm.md) ↔ Código real verificado en `laborebox-crm/src/app/` (`app.routes.ts` y `src/app/pages/`) ↔ [`mapa_figma_af_estado.md`](mapa_figma_af_estado.md).  
> **Fecha:** 2026-11-23  
> **Criterio:** Cada módulo se desglosa en sus subpartes completas (`100%` en código, donde el diseño ya no aplica) y sus subpartes pendientes (`0%` en código, indicando su estado en diseño `CRM V4`).

<table>
  <thead>
    <tr>
      <th>Subparte</th>
      <th align="center">% Código</th>
      <th>Estado en Código (<code>laborebox-crm</code>)</th>
      <th>Estado en Diseño (<code>CRM V4</code>) de lo pendiente</th>
    </tr>
  </thead>
  <tbody>
    <tr><th colspan="4" align="left">🟩 AF 01 — ACCESO Y AUTENTICACIÓN</th></tr>
    <tr>
      <td>Login y Recuperar Contraseña</td>
      <td align="center"><strong>100%</strong></td>
      <td><code>login.component</code>, <code>forgot-password.component</code></td>
      <td><em>(No aplica)</em></td>
    </tr>
    <tr><th colspan="4" align="left">🟦 AF 01 — DASHBOARD</th></tr>
    <tr>
      <td>Estructura base</td>
      <td align="center"><strong>100%</strong></td>
      <td>Cascarón base (<code>dashboard.ts</code> / <code>dashboard.html</code>)</td>
      <td><em>(No aplica)</em></td>
    </tr>
    <tr>
      <td>Gráficas KPIs, Atajos y Notificaciones</td>
      <td align="center"><strong>0%</strong></td>
      <td>Pendiente de implementar</td>
      <td>✅ <strong>Diseñado</strong> (<code>DASHBOARD</code> <code>12259:80139</code>, <code>80386</code>)</td>
    </tr>
    <tr><th colspan="4" align="left">🟩 AF 02 — SUJETOS Y EMPLEADOS</th></tr>
    <tr>
      <td>Listado y Ficha Empleado (Base, Contactos, Contratos, Horas, Documentos)</td>
      <td align="center"><strong>100%</strong></td>
      <td><code>subjects-list</code>, <code>subject-detail</code> (<code>contacts-tab</code>, <code>contracts-tab</code>, <code>hours-summary-tab</code>, <code>documents-tab</code>)</td>
      <td><em>(No aplica)</em></td>
    </tr>
    <tr>
      <td>Validación final NUS / IBAN y Selector de Suspensión</td>
      <td align="center"><strong>0%</strong></td>
      <td>Pendiente de verificar/completar en <code>subject-detail</code></td>
      <td>✅ <strong>Diseñado</strong> (<code>AÑADIR SUJETO - Empleado</code>)</td>
    </tr>
    <tr><th colspan="4" align="left">🟦 AF 03 — PROVEEDORES</th></tr>
    <tr>
      <td>Alta genérica y Asignación a Proyecto</td>
      <td align="center"><strong>100%</strong></td>
      <td><code>Subjects</code> (<code>roleScope: PROVIDER</code>) + <code>providers-tab</code> / <code>provider-form</code></td>
      <td><em>(No aplica)</em></td>
    </tr>
    <tr>
      <td>Histórico de Documentos (Facturas/Albaranes)</td>
      <td align="center"><strong>0%</strong></td>
      <td>Pendiente en ficha global de proveedor</td>
      <td>❌ <strong>Falta en diseño</strong></td>
    </tr>
    <tr>
      <td>Tarifas globales por Proveedor</td>
      <td align="center"><strong>0%</strong></td>
      <td>Pendiente en ficha global (solo hay tarifas en proyecto)</td>
      <td>❌ <strong>Falta en diseño</strong></td>
    </tr>
    <tr><th colspan="4" align="left">🟩 AF 03 — CLIENTES</th></tr>
    <tr>
      <td>Listado y Ficha básica (reutilizando Sujetos)</td>
      <td align="center"><strong>100%</strong></td>
      <td><code>SubjectsList</code> / <code>SubjectDetail</code> (<code>roleScope: CUSTOMER</code>)</td>
      <td><em>(No aplica)</em></td>
    </tr>
    <tr>
      <td>Tarifas comerciales por cultivo/ticket</td>
      <td align="center"><strong>0%</strong></td>
      <td>Pendiente de implementar</td>
      <td>❌ <strong>Falta en diseño</strong></td>
    </tr>
    <tr>
      <td>Búsqueda avanzada, Exportación Excel/PDF y Tickets del cliente</td>
      <td align="center"><strong>0%</strong></td>
      <td>Pendiente de implementar</td>
      <td>❌ <strong>Falta en diseño</strong></td>
    </tr>
    <tr><th colspan="4" align="left">🟦 AF 04 — ENTES ADMINISTRATIVOS <em>(ver Nota 1)</em></th></tr>
    <tr>
      <td>Listado y Ficha básica (reutilizando Sujetos)</td>
      <td align="center"><strong>100%</strong></td>
      <td><code>SubjectsList</code> / <code>SubjectDetail</code> (<code>roleScope: ADMINISTRATIVE_ENTITY</code>)</td>
      <td><em>(Ver Nota 1)</em></td>
    </tr>
    <tr>
      <td>Ficha específica, Documentos del Ente y Ente Global</td>
      <td align="center"><strong>0%</strong></td>
      <td>Pendiente de implementar</td>
      <td><em>(Ver Nota 1)</em></td>
    </tr>
    <tr><th colspan="4" align="left">🟩 AF 04 — PROYECTOS <em>(ver Nota 1)</em></th></tr>
    <tr>
      <td>Listado y Ficha básica (4 tabs: Proveedores, Recursos, Depósitos, Almacenes)</td>
      <td align="center"><strong>100%</strong></td>
      <td><code>projects-list</code>, <code>project-detail</code></td>
      <td><em>(Ver Nota 1)</em></td>
    </tr>
    <tr>
      <td>Conectar Wizard 7 etapas en <code>/projects/new</code></td>
      <td align="center"><strong>0%</strong></td>
      <td><code>project-wizard</code> existe pero <code>/projects/new</code> apunta a <code>ProjectDetailComponent</code></td>
      <td><em>(Ver Nota 1)</em></td>
    </tr>
    <tr>
      <td>8 pestañas restantes (<code>project-detail</code>: Trabajadores, Entes, Albaranes, Facturas, Clientes, Incidencias, Cuadrillas, Tickets)</td>
      <td align="center"><strong>0%</strong></td>
      <td>Pendiente de implementar</td>
      <td><em>(Ver Nota 1)</em></td>
    </tr>
    <tr><th colspan="4" align="left">🟦 AF 05 — FINCAS Y CARTOGRAFÍA <em>(ver Nota 1)</em></th></tr>
    <tr>
      <td>Editor de Campaña (<code>general</code>, <code>farms</code>, <code>crops</code>, <code>irrigation</code>)</td>
      <td align="center"><strong>100%</strong></td>
      <td><code>campaigns/editor/</code> implementado</td>
      <td><em>(Ver Nota 1)</em></td>
    </tr>
    <tr>
      <td>Cierre integración SIGPAC/IFAP y Edición avanzada de polígonos/improductivos</td>
      <td align="center"><strong>0%</strong></td>
      <td>Pendiente de completar sobre mapa</td>
      <td><em>(Ver Nota 1)</em></td>
    </tr>
    <tr><th colspan="4" align="left">🟩 AF 06 — ACTIVOS</th></tr>
    <tr>
      <td>Listado, Alta/Edición, Pólizas y Asignación a Proyecto</td>
      <td align="center"><strong>100%</strong></td>
      <td><code>assets-list</code>, <code>asset-form-modal</code>, <code>asset-policies-section</code>, <code>resources-tab</code>, <code>asset-link-modal</code></td>
      <td><em>(No aplica)</em></td>
    </tr>
    <tr>
      <td>Fecha de baja según <code>is_active</code> (ficha y tabla) y Selector Flota Global (<code>project_id = null</code>)</td>
      <td align="center"><strong>0%</strong></td>
      <td>Pendiente de implementar</td>
      <td>⚠️ <strong>Parcial en diseño</strong> (solo <code>Proyecto - Activos</code>; barra <code>ACTIVOS</code> vacía)</td>
    </tr>
    <tr><th colspan="4" align="left">🟦 AF 07 — ALMACENES Y PRODUCTOS</th></tr>
    <tr>
      <td>Listado, Alta/Edición, Stock y Catálogo Productos (Fito, Fert, General)</td>
      <td align="center"><strong>100%</strong></td>
      <td><code>warehouses-tab</code>, <code>warehouse-detail</code>, <code>add-stock-modal</code>, <code>warehouse-form-modal</code>, <code>products/</code></td>
      <td><em>(No aplica)</em></td>
    </tr>
    <tr>
      <td>Histórico de movimientos y Ajuste manual de stock</td>
      <td align="center"><strong>0%</strong></td>
      <td>Pendiente de implementar</td>
      <td>✅ <strong>Diseñado</strong> (<code>Histórico de movimientos</code>, <code>Nuevo Ajuste Manual</code>)</td>
    </tr>
    <tr>
      <td>Albaranes de Almacén y Validación SIEX/ROPO completa</td>
      <td align="center"><strong>0%</strong></td>
      <td>Pendiente de implementar</td>
      <td>❌ <strong>Falta en diseño</strong> (en <code>CRM V4</code> los albaranes son de Proyecto, no por almacén)</td>
    </tr>
    <tr><th colspan="4" align="left">🟩 AF 07 — DEPÓSITOS</th></tr>
    <tr>
      <td>Listado y Modal Alta</td>
      <td align="center"><strong>100%</strong></td>
      <td><code>tanks-tab</code>, <code>tank-form-modal</code></td>
      <td><em>(No aplica)</em></td>
    </tr>
    <tr>
      <td>Detalle/Edición, Histórico de movimientos (validación) y Albaranes de Depósito</td>
      <td align="center"><strong>0%</strong></td>
      <td>Pendiente de implementar</td>
      <td>❌ <strong>Falta en diseño</strong></td>
    </tr>
    <tr><th colspan="4" align="left">🟦 AF 08 — TAREAS</th></tr>
    <tr>
      <td>Catálogo Global de Tareas y Tipos de Tarea</td>
      <td align="center"><strong>100%</strong></td>
      <td><code>task-globals-list</code>, <code>task-global-detail-dialog</code>, <code>task-types-list</code>, <code>task-type-detail-dialog</code></td>
      <td><em>(No aplica)</em></td>
    </tr>
    <tr>
      <td>Tareas en Proyecto (habilitar grupos G1–G9 y subtareas por proyecto)</td>
      <td align="center"><strong>0%</strong></td>
      <td>Pendiente de implementar</td>
      <td>❌ <strong>Falta en diseño</strong></td>
    </tr>
    <tr><th colspan="4" align="left">🟩 AF 08 — CAMPAÑAS Y CUADRILLAS</th></tr>
    <tr>
      <td>Listado y Estructura de 6 pestañas (<code>campaign-management</code>)</td>
      <td align="center"><strong>100%</strong></td>
      <td><code>campaigns-list</code>, <code>campaign-management</code> (<code>work-log-tab</code>, <code>crews-tab</code>, <code>parcels-tab</code>, <code>consumptions-tab</code>, <code>tickets-tab</code>, <code>balance-tab</code>)</td>
      <td><em>(No aplica)</em></td>
    </tr>
    <tr>
      <td>Consolidar Diario de cuadrilla (<code>work-log-tab</code>) y CRUD Cuadrillas (<code>crews-tab</code>)</td>
      <td align="center"><strong>0%</strong></td>
      <td>Falta lógica completa y modal/CRUD de cuadrillas y asignación de operarios</td>
      <td>✅ <strong>Diseñado</strong> (<code>Diario de cuadrilla</code>, <code>Cuadrillas</code>; falta modal CRUD cuadrilla)</td>
    </tr>
    <tr><th colspan="4" align="left">🟦 AF 09 — TICKETS ALMENDRA Y ACEITUNA</th></tr>
    <tr>
      <td>Pestaña base dentro de Campaña</td>
      <td align="center"><strong>100%</strong></td>
      <td><code>campaigns/management/tabs/tickets-tab</code></td>
      <td><em>(No aplica)</em></td>
    </tr>
    <tr>
      <td>Módulo Global de Tickets, Formulario Alta/Edición y Columnas Almendra/Aceituna</td>
      <td align="center"><strong>0%</strong></td>
      <td>Pendiente de implementar</td>
      <td>❌ <strong>Falta en diseño</strong></td>
    </tr>
    <tr><th colspan="4" align="left">🟩 AF 10 — TICKETS CEREAL/OTROS Y LIQUIDACIONES</th></tr>
    <tr>
      <td>Listados por cultivo, Flujo de Liquidación, Liquidaciones Realizadas y Acierto de precio</td>
      <td align="center"><strong>0%</strong></td>
      <td>Pendiente de implementar</td>
      <td>❌ <strong>Falta en diseño</strong></td>
    </tr>
    <tr><th colspan="4" align="left">🟦 AF 11 — ALBARANES</th></tr>
    <tr>
      <td>Listado, Detalle, Validación y Líneas multiclase</td>
      <td align="center"><strong>0%</strong></td>
      <td>Pendiente de implementar</td>
      <td>✅ <strong>100% Diseñado</strong> (<code>Proyecto - Albaranes</code>, <code>Detalle Albarán</code>, <code>Validar albarán</code>)</td>
    </tr>
    <tr><th colspan="4" align="left">🟩 AF 11 — FACTURAS</th></tr>
    <tr>
      <td>Facturas a Proveedores (Drag &amp; Drop, Asociación albaranes, Alta rápida)</td>
      <td align="center"><strong>0%</strong></td>
      <td>Pendiente de implementar</td>
      <td>❌ <strong>Falta en diseño</strong></td>
    </tr>
    <tr><th colspan="4" align="left">🟦 AF 11 — INCIDENCIAS CMS</th></tr>
    <tr>
      <td>Listado, Alta con mapa y <code>coste_estimado</code></td>
      <td align="center"><strong>0%</strong></td>
      <td>Pendiente de implementar</td>
      <td>❌ <strong>Falta en diseño</strong></td>
    </tr>
    <tr><th colspan="4" align="left">🟩 AF 11–12 — USUARIOS Y ROLES (U1–U7)</th></tr>
    <tr>
      <td>Listado y Ficha CRUD de Usuarios</td>
      <td align="center"><strong>100%</strong></td>
      <td><code>users-list</code>, <code>user-detail</code></td>
      <td><em>(No aplica)</em></td>
    </tr>
    <tr>
      <td>Roles y Permisos — Asistente en 4 pasos (CMS + App)</td>
      <td align="center"><strong>0%</strong></td>
      <td>Pendiente de implementar</td>
      <td>✅ <strong>Diseñado en lienzo</strong> (<code>USUARIOS</code> → <code>Pop up - Añadir rol</code>)</td>
    </tr>
    <tr><th colspan="4" align="left">🟦 AF 12 — PYG</th></tr>
    <tr>
      <td>Pestaña base <code>Balance económico</code> en Campaña</td>
      <td align="center"><strong>100%</strong></td>
      <td><code>campaigns/management/tabs/balance-tab</code></td>
      <td><em>(No aplica)</em></td>
    </tr>
    <tr>
      <td>PYG Global (ES/PT, Dimensiones, Drill-down, EBITDA)</td>
      <td align="center"><strong>0%</strong></td>
      <td>Pendiente de implementar</td>
      <td>❌ <strong>Falta en diseño</strong></td>
    </tr>
    <tr><th colspan="4" align="left">🟩 AF 12 — CONFIGURACIÓN GLOBAL Y NORMATIVA</th></tr>
    <tr>
      <td>Cuaderno de Campo, Configuración Económica y Configuración de País</td>
      <td align="center"><strong>0%</strong></td>
      <td>Pendiente de implementar</td>
      <td>❌ <strong>Falta en diseño</strong></td>
    </tr>
    <tr><th colspan="4" align="left">🟦 AF 13 — PERSONAL EXTERNO (ETTS)</th></tr>
    <tr>
      <td>Portal ETT (Login + Registro personal) y Validación ETT en CMS</td>
      <td align="center"><strong>0%</strong></td>
      <td>Pendiente de implementar</td>
      <td>❌ <strong>Falta en diseño</strong></td>
    </tr>
  </tbody>
</table>

> **Nota 1 — Deuda Técnica de Diseño (fuera del cálculo de avance):**
> * **`AF 04` (Entes Administrativos)** y **`AF 04 / AF 05` (Proyectos, Fincas y Cartografía SIGPAC/IFAP)** tienen sus partes implementadas/pendientes en código, pero **no tienen pantallas en Figma `CRM V4`** (deuda técnica de la diseñadora).
