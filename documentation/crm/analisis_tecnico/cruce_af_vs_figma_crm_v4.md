# Cruce Funcional: `AF 01`–`AF 13` vs Diseño Figma (`CRM V4`)

> **Fuentes:** [`mapa_af_crm.md`](mapa_af_crm.md) ↔ [`mapa_figma_af_estado.md`](mapa_figma_af_estado.md)  
> **Nota:** En `mapa_figma_af_estado.md` se excluyeron `USUARIOS` y `TAREAS` por alcance de trabajo, aunque sí existen en el lienzo de `CRM V4` (`12259:95690..96149` y `12259:96230..97062`).  
> **Leyenda:** ✅ Diseñado en `CRM V4` | ⚠️ Parcial en `CRM V4` | ❌ No está en `CRM V4`

---

## 1. Cruce por Capítulo AF (`AF 01`–`AF 13`)

| Capítulo AF | Pantalla / Módulo según AF | Estado `CRM V4` | Pantallas en Figma `CRM V4` (`Identificador`) | Qué falta por diseñar en `CRM V4` |
| :---: | :--- | :---: | :--- | :--- |
| **AF 01** | Login y Recuperar Contraseña | ✅ | `LOGIN` (`12259:80109`), `LOGIN - ERROR` (`12259:80123`), `LOGIN - RECUPERAR CONTRASEÑA` (`12259:80131`) | — |
| **AF 01** | Dashboard | ✅ | `DASHBOARD` (`12259:80139`, `12259:80386`) | — |
| **AF 02** | Listado de Sujetos | ✅ | `SUJETOS` (`12259:80476`) | — |
| **AF 02** | Ficha Empleado (Info básica, Contratos, Resumen horas, Documentos + Popup) | ✅ | `AÑADIR SUJETO - ... - Empleado` (`12259:92286`, `92910`, `93369`, `93745`, `94218`) + `POPUP - Detalle Documento` (`12259:96191`) | Falta flujo explícito de Etapa 2 de asignación multi-rol y la pestaña de **Cliente** si el sujeto es cliente |
| **AF 03** | Proveedores (Ficha, Histórico de Documentos, Tarifas) | ⚠️ | `AÑADIR SUJETO - ... - Proveedor` (`12259:92601`), `Proyecto - Proveedores` (`12259:89778`) + 4 pasos `Añadir proveedor` (`12259:89970..90544`) | Faltan en ficha global de Proveedor: **Histórico de Documentos (Facturas/Albaranes)** y **Tarifas globales** |
| **AF 03** | Clientes (Ficha, Búsqueda/Export, Tarifas Comerciales por Ticket, Tickets del Cliente) | ❌ | *(Ninguna en `CRM V4`)* | Todo el módulo de **Clientes** (ficha, tarifas por cultivo y tickets del cliente) |
| **AF 04** | Entes Administrativos | ❌ | *(Ninguna en `CRM V4`)* | Ficha y gestión documental de **Entes Administrativos** |
| **AF 04 / 05** | Proyectos (Listado + Wizard 7 etapas + Fincas + SIGPAC/IFAP + Capas Cultivo/Riego) | ❌ | *(En `PROYECTO` solo hay pestañas internas: Almacenes, Depósitos, Proveedores, Albaranes, Activos)* | **Listado de Proyectos**, **Wizard 7 etapas**, **Fincas**, **Planos SIGPAC/IFAP**, **Capas Cultivo/Riego** y **Modal Ver tareas** |
| **AF 06** | Activos (Listado + Formulario Alta/Edición Fijos/Eventuales + Amortización/Seguros) | ⚠️ | `Proyecto - Activos` (`12303:18063`) + barra `ACTIVOS` vacía (`12303:5049`) | Falta listado global bajo barra `ACTIVOS` y el **Formulario Alta/Edición de Activo** (amortización, pólizas, Ente vs Proveedor) |
| **AF 07** | Almacenes (Tarjetas/Listado, Alta/Edición, Detalle/Stock, Histórico, Ajuste Manual) | ✅ | `Proyecto - Almacenes` (`12259:112536`), `Nuevo/Editar Almacén` (`12259:115033`, `12263:4227`), `Detalle Almacén` (`12259:115225`), `Histórico` (`12263:4341`), `Nuevo Ajuste Manual` (`12263:5021`) | Falta vista de **Albaranes específica del Almacén** (en `CRM V4` los albaranes están a nivel `Proyecto - Albaranes`) |
| **AF 07** | Depósitos (Tarjetas/Listado, Alta/Edición, Histórico, Albaranes) | ⚠️ | `Proyecto - Depositos` (`12263:3723`), `Nuevo deposito` (`12263:4161`) | Faltan **Detalle / Editar Depósito**, **Histórico de Movimientos de Depósitos** y **Albaranes de Depósitos** |
| **AF 08** | Tareas (Catálogo Global + Tareas en Proyecto) | ⚠️ | *(En lienzo fuera de tabla: `TAREAS` `12259:96230..97062`)* | Falta pestaña de **Configuración de Tareas dentro del Proyecto** |
| **AF 08** | Cuadrillas y Diario de Cuadrilla | ✅ | Sección `Campañas` (`12516:17143`): `Listado Campañas` (`12400:24389`), `Diario de cuadrilla` (`12401:6730`), `Cuadrillas` (`12401:7576`, `12514:13044`), `Crear siguiente campaña duplicando planos` (`12516:17007`) | Falta modal/formulario de **Creación/Edición de cuadrilla y asignación de trabajadores** |
| **AF 09 / 10** | Tickets de Cosecha (Almendra, Aceituna, Cereal, Oleaginosas, Cítricos, Frutales) | ⚠️ | `Campañas- Tickets` (`12513:7950`) | Faltan **Listado Global de Tickets**, **Formulario Creación/Edición de Ticket** y vistas/columnas específicas por cultivo |
| **AF 10** | Liquidaciones de Tickets y Liquidaciones Realizadas (Acierto de precio) | ❌ | *(Ninguna en `CRM V4`)* | Todo el flujo de **Liquidación**, **Resumen Aceituna Aceite** y módulo **Liquidaciones Realizadas** |
| **AF 11** | Albaranes (Listado, Detalle, Validar) | ✅ | `Proyecto - Albaranes` (`12289:11433`), `Detalle Albarán` (`12291:12310`), `Validar albarán` (`12303:4981`) | — |
| **AF 11** | Facturas (Creación Drag & Drop, Asociación Albaranes, Alta rápida) | ❌ | *(Ninguna en `CRM V4`)* | Todo el módulo de **Facturas a Proveedores** |
| **AF 11** | Incidencias (Listado + Alta con mapa y `coste_estimado`) | ❌ | *(Ninguna en `CRM V4`)* | Todo el módulo de **Incidencias en CMS** |
| **AF 11 / 12** | Roles y Usuarios | ⚠️ | *(En lienzo fuera de tabla: `USUARIOS` `12259:95690..96149`)* | Verificar asistente en 4 pasos de **Creación/Edición de Rol** |
| **AF 12** | Cuaderno de Campo, Configuración Económica y de País | ❌ | *(Ninguna en `CRM V4`)* | **Cuaderno de Campo**, **Configuración Económica** y **Configuración de País** |
| **AF 12** | Módulo PYG (Tabla PYG, Desglose drill-down, Resumen EBITDA) | ⚠️ | En `Campañas`: `Balance económico` (`12514:14195`, `15743`) | Falta el **Módulo PYG Global** (selector ES/PT, tabla por dimensiones, drill-down y Resumen Final EBITDA) |
| **AF 13** | Portal ETT y Validación Admin CMS | ❌ | *(Ninguna en `CRM V4`)* | **Login ETT**, **Formulario Registro ETT** y **Validación de Registros ETT en CMS** |

---

## 2. Pantallas en `CRM V4` que Amplían o Estructuran el AF

* **`PRODUCTOS` (`12265:13746..12267:10544`):** En `CRM V4` el catálogo «Universo» de productos (Fitosanitarios, Fertilizantes, Productos generales + modales de detalle/alta) aparece como módulo independiente de primer nivel, mientras que el AF 07 lo describía embebido dentro de `Stock del Almacén`.
* **`Campañas - Imputaciones y consumos` (`12514:13637`) y `Campañas - Cierre` (`12516:16297`):** Vistas operativas del ciclo de campaña diseñadas en `CRM V4` que no tenían pantalla explícita dedicada en el AF.
