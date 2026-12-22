// Auto-generated fallback seed for file:// execution
window.TIMELINE_SEED = {
  "crm": {
    "env": "crm",
    "title": "CRM Web (laborebox-crm — Angular 21)",
    "subtitle": "Maquetación tifkets-ventas en curso, Cultivos Operativos (app_crops), Tickets/Liquidaciones Genéricos, Cierre AF 02–11 y PYG/Amortizaciones",
    "updatedAt": "2026-12-03",
    "sourceRef": "documentation/crm/analisis_tecnico/estados/estado_crm.md",
    "weeks": [
      {
        "id": "S01",
        "start": "2026-12-07",
        "end": "2026-12-11",
        "label": "07/12",
        "holiday": "08/12 Inmaculada"
      },
      {
        "id": "S02",
        "start": "2026-12-14",
        "end": "2026-12-18",
        "label": "14/12",
        "holiday": null
      },
      {
        "id": "S03",
        "start": "2026-12-21",
        "end": "2026-12-25",
        "label": "21/12",
        "holiday": "25/12 Navidad"
      },
      {
        "id": "S04",
        "start": "2026-12-28",
        "end": "2027-01-01",
        "label": "28/12",
        "holiday": "01/01 Año Nuevo"
      },
      {
        "id": "S05",
        "start": "2027-01-04",
        "end": "2027-01-08",
        "label": "04/01",
        "holiday": "06/01 Reyes"
      },
      {
        "id": "S06",
        "start": "2027-01-11",
        "end": "2027-01-15",
        "label": "11/01",
        "holiday": null
      },
      {
        "id": "S07",
        "start": "2027-01-18",
        "end": "2027-01-22",
        "label": "18/01",
        "holiday": null
      },
      {
        "id": "S08",
        "start": "2027-01-25",
        "end": "2027-01-29",
        "label": "25/01",
        "holiday": null
      },
      {
        "id": "S09",
        "start": "2027-02-01",
        "end": "2027-02-05",
        "label": "01/02",
        "holiday": null
      },
      {
        "id": "S10",
        "start": "2027-02-08",
        "end": "2027-02-12",
        "label": "08/02",
        "holiday": null
      },
      {
        "id": "S11",
        "start": "2027-02-15",
        "end": "2027-02-19",
        "label": "15/02",
        "holiday": null
      },
      {
        "id": "S12",
        "start": "2027-02-22",
        "end": "2027-02-26",
        "label": "22/02",
        "holiday": null
      },
      {
        "id": "S13",
        "start": "2027-03-01",
        "end": "2027-03-05",
        "label": "01/03",
        "holiday": "01/03 Pos. 28F And."
      },
      {
        "id": "S14",
        "start": "2027-03-08",
        "end": "2027-03-12",
        "label": "08/03",
        "holiday": null
      },
      {
        "id": "S15",
        "start": "2027-03-15",
        "end": "2027-03-19",
        "label": "15/03",
        "holiday": null
      }
    ],
    "items": [
      {
        "id": "crm-tifkets-ui",
        "phase": "Bloque A",
        "code": "UI / UX",
        "domain": "Cultivos Operativos, Tickets y Liquidaciones",
        "name": "Maquetación UI/UX Paquete tifkets-ventas (EN CURSO)",
        "baseline": "EN MAQUETACIÓN AHORA · Prototipo interactivo y especificación cerrados · Cero hardcoding por cultivo (genera tareas de Backend en S02–S07)",
        "statusSummary": {
          "views": "🟡",
          "models": "🔴",
          "store": "🔴",
          "linkeds": "🔴"
        },
        "cells": {
          "S01": [
            {
              "id": "crm-tifkets-s01-arch",
              "role": "arch",
              "status": "done",
              "summary": "Esp. técnica + reglas + prototipo tifkets-ventas",
              "title": "Especificación técnica, reglas de negocio, modelo Capa 2 app_crops y prototipo UI/UX",
              "checklist": [
                {
                  "text": "Definir arquitectura Capa 1 oficial vs Capa 2 Cultivos Operativos (app_crops y 4 subtablas) con cero hardcoding por cultivo",
                  "done": true
                },
                {
                  "text": "Definir reglas de estados de Tickets, Soft Delete/auditoría 3 años, Liquidaciones (settlement_mode), Acierto de Precio y prototipo navegable",
                  "done": true
                }
              ],
              "deliverable": "Especificación UI/UX, modelo de datos y prototipo entregados para maquetación CRM y tareas Backend.",
              "refs": [
                "documentation/crm/analisis_tecnico/diseños_pendietes/tifkets-ventas/especificacion_diseno_tickets_y_liquidaciones.md",
                "documentation/crm/analisis_tecnico/diseños_pendietes/tifkets-ventas/arquitectura_cultivos_oficiales_vs_operativos.md",
                "documentation/crm/analisis_tecnico/diseños_pendietes/tifkets-ventas/prototipo_tickets_liquidaciones.html"
              ],
              "dependencies": [],
              "notes": "Base ya entregada al equipo de maquetación CRM; se acompaña con revisión de componentes atómicos e i18n."
            },
            {
              "id": "crm-tifkets-s01-dev",
              "role": "dev",
              "status": "in_progress",
              "summary": "Maquetación /settings/crops + /tickets (1/2)",
              "title": "Maquetación UI Angular 21 de Cultivos Operativos y Tickets de Cosecha",
              "checklist": [
                {
                  "text": "Maquetar Pantalla 0 (/settings/crops y /settings/crops/:id) con 4 sub-tabs (General/SIEX, Análisis 24h, Categorías y Detalle por Variedad Master-Detail)",
                  "done": false
                },
                {
                  "text": "Maquetar Pantallas 1–2 (/tickets, /tickets/new, /tickets/:id): KPI strip, selector/autocomplete de app_crop (nunca tabs fijas), subtotales, barra flotante y bloque dinámico de Análisis 24h",
                  "done": false
                }
              ],
              "deliverable": "Pantallas 0, 1 y 2 maquetadas con datos mock del prototipo y textos vía LanguageStore.",
              "refs": [
                "documentation/crm/analisis_tecnico/diseños_pendietes/tifkets-ventas/especificacion_diseno_tickets_y_liquidaciones.md",
                "documentation/crm/analisis_tecnico/diseños_pendietes/tifkets-ventas/prototipo_tickets_liquidaciones.html"
              ],
              "dependencies": [],
              "notes": "Tarea actualmente en curso en CRM. De ella derivan los bloques Backend back-app-crops (S02–S03), back-af09-tickets (S04–S05) y back-af10-liquidations (S06–S07)."
            }
          ],
          "S02": [
            {
              "id": "crm-tifkets-s02-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Maquetación /liquidations + Wizard + Modales (2/2)",
              "title": "Cierre de maquetación de Liquidaciones, Wizard 2 pasos, Acierto de Precio y Auditoría",
              "checklist": [
                {
                  "text": "Maquetar Pantalla 3 (Wizard Modal 2 pasos con precio en detalle dinámico) y Pantallas 4–5 (/liquidations y /liquidations/:id)",
                  "done": false
                },
                {
                  "text": "Maquetar pestañas de Historial/Auditoría, modal de Anulación (Soft Delete con motivo obligatorio) y alertas de desagrupación / plazo de seguridad",
                  "done": false
                }
              ],
              "deliverable": "Paquete visual completo de tifkets-ventas maquetado y listo para conectar por capas.",
              "refs": [
                "documentation/crm/analisis_tecnico/diseños_pendietes/tifkets-ventas/especificacion_diseno_tickets_y_liquidaciones.md"
              ],
              "dependencies": [],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "crm-af02",
        "phase": "Bloque A",
        "code": "AF 02",
        "domain": "Sujetos y Proveedores",
        "name": "Cierre Empleados (ROPO) y Documentación de Proveedores",
        "baseline": "AF 01 100% ✅ · Falta habilitar documents-tab para PROVIDER en subject-detail, validación ROPO e histórico docs proveedor",
        "statusSummary": {
          "views": "🟡",
          "models": "🟡",
          "store": "🟡",
          "linkeds": "🟡"
        },
        "cells": {
          "S01": [
            {
              "id": "crm-af02-s01-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Esp. técnica + reglas ROPO y docs Proveedor",
              "title": "Definición de especificaciones técnicas, modelos DTO y endpoints de AF 02/Proveedores",
              "checklist": [
                {
                  "text": "Especificar reglas de validación ROPO, habilitación de documents-tab para PROVIDER y estructura de histórico de certificados/tarifas globales",
                  "done": false
                },
                {
                  "text": "Validar modelos DTO, claves LanguageStore y endpoints en swagger_es.yml contra api_2026",
                  "done": false
                }
              ],
              "deliverable": "Especificación técnica y contrato DTO/endpoints AF 02 cerrados.",
              "refs": [
                "laborebox-crm/src/app/pages/subjects/subject-detail/subject-detail.component.html",
                "documentation/contratos/swagger_es.yml"
              ],
              "dependencies": [
                "back-af02-05-gaps"
              ],
              "notes": ""
            },
            {
              "id": "crm-af02-s01-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Validación ROPO + docs proveedor",
              "title": "Cierre de pestañas documentales en Sujetos y Proveedores",
              "checklist": [
                {
                  "text": "Habilitar documents-tab en subject-detail.component.html también para rol PROVIDER (hoy solo EMPLOYEE y ADMINISTRATIVE_ENTITY)",
                  "done": false
                },
                {
                  "text": "Añadir campos/validación estructurada ROPO en documents-tab de empleados",
                  "done": false
                },
                {
                  "text": "Completar tabs de histórico de certificados SS/Hacienda y tarifas globales de Proveedor",
                  "done": false
                }
              ],
              "deliverable": "AF 02 cerrado al 100% y ficha de Proveedor completa.",
              "refs": [
                "laborebox-crm/src/app/pages/subjects/subject-detail/subject-detail.component.html"
              ],
              "dependencies": [
                "back-af02-05-gaps"
              ],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "crm-af04-05",
        "phase": "Bloque A",
        "code": "AF 04–05",
        "domain": "Entes, Proyectos y Cartografía SIGPAC",
        "name": "Cierre Ficha Proyecto (Tabs/i18n) y Flag ZVN",
        "baseline": "project-wizard crea base y redirige a project-detail ✅ · Faltan tab workers/modal tareas, i18n en project-detail y flag ZVN",
        "statusSummary": {
          "views": "🟡",
          "models": "✅",
          "store": "✅",
          "linkeds": "🟡"
        },
        "cells": {
          "S02": [
            {
              "id": "crm-af04-s02-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Esp. técnica tabs Proyecto + modelo ZVN",
              "title": "Definición de reglas, modelos DTO, claves i18n y endpoints de AF 04–05",
              "checklist": [
                {
                  "text": "Especificar estructura de tab workers, modal Ver tareas y auditoría de claves i18n en project-detail",
                  "done": false
                },
                {
                  "text": "Definir actualización de DTO LayerParcelCrop con is_nitrate_vulnerable_zone y contrato con api_2026",
                  "done": false
                }
              ],
              "deliverable": "Especificación técnica y contrato DTO/endpoints AF 04–05 cerrados.",
              "refs": [
                "laborebox-crm/src/app/pages/projects/project-detail/project-detail.component.html",
                "documentation/contratos/swagger_es.yml"
              ],
              "dependencies": [
                "back-af02-05-gaps"
              ],
              "notes": ""
            },
            {
              "id": "crm-af04-s02-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Tab workers + i18n project-detail + flag ZVN",
              "title": "Completar project-detail (tabs/i18n) y flag is_nitrate_vulnerable_zone",
              "checklist": [
                {
                  "text": "Añadir tab workers + modal Ver tareas en project-detail y sustituir textos hardcodeados por lang.translate() en project-detail.component.html",
                  "done": false
                },
                {
                  "text": "Incorporar flag is_nitrate_vulnerable_zone (CUE) en editor de parcelas de cultivo (AF 05)",
                  "done": false
                }
              ],
              "deliverable": "AF 04 y AF 05 base cerrados (tabs facturas/incidencias de proyecto se conectan en S10–S11).",
              "refs": [
                "laborebox-crm/src/app/pages/projects/project-detail/project-detail.component.html",
                "laborebox-crm/src/app/pages/campaigns/editor/"
              ],
              "dependencies": [
                "back-af02-05-gaps"
              ],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "crm-app-crops",
        "phase": "Bloque A",
        "code": "Capa 2 / AF 03",
        "domain": "Cultivos Operativos y Tarifas Cliente",
        "name": "Conexión Real /settings/crops, Parcelas Operativas y Tarifas Cliente",
        "baseline": "Pantallas /settings/crops maquetadas en S01 · Falta conectar store, selector app_crop_variety_id en Parcelas y tab Tarifas Comerciales Cliente (AF 03)",
        "statusSummary": {
          "views": "🟡",
          "models": "🔴",
          "store": "🔴",
          "linkeds": "🔴"
        },
        "cells": {
          "S02": [
            {
              "id": "crm-crops-s02-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Esp. técnica DTOs/Store app_crops + Tarifas AF 03",
              "title": "Definición de especificaciones, reglas, DTOs y endpoints para /settings/crops y Tarifas Cliente",
              "checklist": [
                {
                  "text": "Definir DTOs TypeScript, SignalStore (app-crops.store.ts), reglas de herencia/override por variedad y endpoints CRUD contra back-app-crops",
                  "done": false
                },
                {
                  "text": "Definir contrato dinámico de Tarifas Comerciales Cliente (app_crop_service_concepts) y transición app_crop_variety_id en editor de parcelas",
                  "done": false
                }
              ],
              "deliverable": "Especificación técnica, modelos y endpoints de Capa 2 app_crops y AF 03 cerrados.",
              "refs": [
                "documentation/crm/analisis_tecnico/diseños_pendietes/tifkets-ventas/arquitectura_cultivos_oficiales_vs_operativos.md",
                "documentation/contratos/swagger_es.yml"
              ],
              "dependencies": [
                "back-app-crops"
              ],
              "notes": ""
            }
          ],
          "S03": [
            {
              "id": "crm-crops-s03-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Store /settings/crops + Tarifas Cliente (app_crop_service_concepts)",
              "title": "Conexión real de Cultivos Operativos, selector en Parcelas y Tarifas Comerciales de Cliente",
              "checklist": [
                {
                  "text": "Crear DTOs y SignalStore de app_crops + conectar /settings/crops y /settings/crops/:id (4 sub-tabs) contra back-app-crops",
                  "done": false
                },
                {
                  "text": "Conectar tab de tarifas comerciales en ficha de Cliente parametrizado dinámicamente desde app_crop_service_concepts (cero cultivos hardcodeados)",
                  "done": false
                },
                {
                  "text": "Adaptar selector de cultivos en editor de parcelas (campaigns/editor/crops) a app_crops / app_crop_varieties",
                  "done": false
                }
              ],
              "deliverable": "Capa 2 Cultivos Operativos y AF 03 (Tarifas Cliente) 100% operativos en real.",
              "refs": [
                "documentation/crm/analisis_tecnico/diseños_pendietes/tifkets-ventas/arquitectura_cultivos_oficiales_vs_operativos.md",
                "laborebox-crm/src/app/core/store/subjects.store.ts"
              ],
              "dependencies": [
                "crm-tifkets-ui",
                "back-app-crops"
              ],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "crm-af06-07",
        "phase": "Bloque B",
        "code": "AF 06–07",
        "domain": "Activos, Campañas, Almacenes y Depósitos",
        "name": "Cierre Base Activos/Campañas y Stock Real (quitar mocks)",
        "baseline": "Flota M:N y cálculo amortización en asset-form-modal ✅ · warehouseStocks y campañas base SIGUEN EN MOCK · Falta end_date, libro movimientos/albaranes y detalle depósitos",
        "statusSummary": {
          "views": "🟡",
          "models": "✅",
          "store": "✅",
          "linkeds": "🟡"
        },
        "cells": {
          "S03": [
            {
              "id": "crm-af06-07-s03-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Esp. técnica retirada mocks + stock_movements/depósitos",
              "title": "Definición de especificaciones, reglas y contrato de endpoints para AF 06 base y AF 07",
              "checklist": [
                {
                  "text": "Especificar retirada controlada de mocks en mock-registry.ts (campaigns base y warehouseStocks) y mapeo 1:1 con respuestas reales de api_2026",
                  "done": false
                },
                {
                  "text": "Definir DTOs, reglas de negocio y endpoints del libro mayor de movimientos/albaranes (stock_movements), detalle de depósitos y alertas ITV/seguros + end_date",
                  "done": false
                }
              ],
              "deliverable": "Especificación técnica y contrato DTO/endpoints AF 06–07 cerrados.",
              "refs": [
                "laborebox-crm/src/app/mockData/mock-registry.ts",
                "documentation/contratos/swagger_es.yml"
              ],
              "dependencies": [
                "back-af06-campaign-mgmt"
              ],
              "notes": ""
            }
          ],
          "S04": [
            {
              "id": "crm-af06-07-s04-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Quitar mocks campañas/stocks + end_date + movimientos/depósitos",
              "title": "Conexión real de Campañas base, Stocks, libro de movimientos y cierre operativo de Activos",
              "checklist": [
                {
                  "text": "Añadir campo end_date (fecha baja) en asset-form-modal y alertas preventivas de caducidad ITV/seguros (el plan periódico de amortizaciones entra en S13 con PYG)",
                  "done": false
                },
                {
                  "text": "Retirar mocks campaignsGlobalList, campaignToggleStatus, campaignParcels, campaignConsumptions y EndPoints.warehouseStocks de mock-registry.ts",
                  "done": false
                },
                {
                  "text": "Implementar libro mayor de movimientos/albaranes en warehouse-detail (sustituir warning onViewMovements()) y ficha de detalle/repostajes en tanks-tab",
                  "done": false
                }
              ],
              "deliverable": "AF 07 cerrado al 100% y gestión base de Activos/Campañas sin mocks.",
              "refs": [
                "laborebox-crm/src/app/mockData/mock-registry.ts",
                "laborebox-crm/src/app/pages/assets/asset-form-modal/asset-form-modal.component.html",
                "laborebox-crm/src/app/pages/projects/project-detail/warehouses-tab/warehouse-detail/warehouse-detail.component.ts"
              ],
              "dependencies": [
                "back-af06-campaign-mgmt"
              ],
              "notes": "api_2026 ya tiene /api/warehouses/{warehouseId}/stocks operativo; solo estaba interceptado por mock-registry.ts."
            }
          ]
        }
      },
      {
        "id": "crm-af08",
        "phase": "Bloque B",
        "code": "AF 08",
        "domain": "Tareas, Cuadrillas e Imputación",
        "name": "WorkLog Real (TaskLogs/104) y CRUD Cuadrillas CMS",
        "baseline": "crews-tab y work-log-tab en mock 🟡 · Sin crews.store.ts ni WorkerDiaries real",
        "statusSummary": {
          "views": "🟡",
          "models": "🟡",
          "store": "🟡",
          "linkeds": "🟡"
        },
        "cells": {
          "S04": [
            {
              "id": "crm-af08-s04-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Esp. técnica WorkLog real (104) + tareas proyecto",
              "title": "Definición de especificaciones, DTOs y endpoints de WorkLog/TaskLogs y Validaciones",
              "checklist": [
                {
                  "text": "Definir DTOs de TaskLogs, portes 104 y Validaciones, reglas de estados/imputación y retirada del mock campaignWorkDays",
                  "done": false
                },
                {
                  "text": "Especificar endpoints y reglas de asignación de tareas a proyecto",
                  "done": false
                }
              ],
              "deliverable": "Especificación técnica y contrato de WorkLog AF 08 cerrados.",
              "refs": [
                "laborebox-crm/src/app/pages/campaigns/management/tabs/work-log-tab/",
                "documentation/contratos/swagger_es.yml"
              ],
              "dependencies": [
                "back-af08-tasklogs",
                "back-af08-validations"
              ],
              "notes": ""
            }
          ],
          "S05": [
            {
              "id": "crm-af08-s05-dev",
              "role": "dev",
              "status": "pending",
              "summary": "WorkLog real (TaskLogs + 104 + Validaciones) + tareas proyecto",
              "title": "Conexión real de WorkLog (partes diarios y portes 104) y tareas en proyecto",
              "checklist": [
                {
                  "text": "Retirar EndPoints.campaignWorkDays de mock-registry.ts y conectar work-log-tab a TaskLogs/Validaciones reales",
                  "done": false
                },
                {
                  "text": "Añadir configuración de tareas asociadas a proyecto",
                  "done": false
                }
              ],
              "deliverable": "WorkLog del CRM conectado en real con los partes de la App.",
              "refs": [
                "laborebox-crm/src/app/pages/campaigns/management/tabs/work-log-tab/"
              ],
              "dependencies": [
                "back-af08-tasklogs",
                "back-af08-validations"
              ],
              "notes": ""
            }
          ],
          "S06": [
            {
              "id": "crm-af08-s06-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Esp. técnica crews.store.ts + reglas Cuadrillas",
              "title": "Definición de especificaciones, DTOs, reglas de bloqueo y endpoints de Cuadrillas CRUD",
              "checklist": [
                {
                  "text": "Definir DTOs dedicados de Cuadrillas y Diario de Cuadrillas, diseño de crews.store.ts y reglas de bloqueo administrativo (409 DIARY_LOCKED_BY_ADMIN)",
                  "done": false
                },
                {
                  "text": "Alinear endpoints reales de api_2026 y retirada del mock campaignCrews",
                  "done": false
                }
              ],
              "deliverable": "Especificación técnica y contrato de Cuadrillas CRM cerrados.",
              "refs": [
                "laborebox-crm/src/app/pages/campaigns/management/tabs/crews-tab/",
                "documentation/contratos/swagger_es.yml"
              ],
              "dependencies": [
                "back-af08-crewdiary"
              ],
              "notes": ""
            }
          ],
          "S07": [
            {
              "id": "crm-af08-s07-dev",
              "role": "dev",
              "status": "pending",
              "summary": "crews.store.ts + CRUD/ficha Cuadrillas real",
              "title": "CRUD completo, calendario y bloqueo administrativo de Cuadrillas en CRM",
              "checklist": [
                {
                  "text": "Crear crews.store.ts (SignalStore) y DTOs dedicados de Cuadrillas y Diario de Cuadrillas",
                  "done": false
                },
                {
                  "text": "Retirar EndPoints.campaignCrews de mock-registry.ts y reemplazar crews-tab mock por gestión real de cuadrillas",
                  "done": false
                }
              ],
              "deliverable": "AF 08 cerrado al 100% en CRM.",
              "refs": [
                "laborebox-crm/src/app/pages/campaigns/management/tabs/crews-tab/"
              ],
              "dependencies": [
                "back-af08-crewdiary"
              ],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "crm-af09",
        "phase": "Bloque C",
        "code": "AF 09",
        "domain": "Cosecha y Liquidaciones",
        "name": "Conexión Real Tickets de Cosecha Genéricos y Portes 104",
        "baseline": "Vistas /tickets maquetadas en S01–S02 · Falta tickets.store.ts, enlace real con back-af09-tickets y retirada de mock campaignTickets",
        "statusSummary": {
          "views": "🟡",
          "models": "🔴",
          "store": "🔴",
          "linkeds": "🔴"
        },
        "cells": {
          "S04": [
            {
              "id": "crm-af09-s04-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Esp. técnica tickets.store.ts + DTOs/endpoints 104",
              "title": "Definición de especificaciones técnicas, reglas, DTOs y endpoints para Tickets Genéricos",
              "checklist": [
                {
                  "text": "Definir DTOs harvest_tickets, arquitectura de tickets.store.ts, reglas de renderizado dinámico 24h y transición de estados (PENDIENTE/LISTO/LIQUIDADO/ANULADO)",
                  "done": false
                },
                {
                  "text": "Especificar contrato de selector Portes 104 (reparto a parcelas/entidades), auditoría 3 años, retirada mock campaignTickets y endpoints de api_2026",
                  "done": false
                }
              ],
              "deliverable": "Especificación técnica y contrato DTO/endpoints AF 09 cerrados.",
              "refs": [
                "documentation/crm/analisis_tecnico/diseños_pendietes/tifkets-ventas/especificacion_diseno_tickets_y_liquidaciones.md",
                "documentation/contratos/swagger_es.yml"
              ],
              "dependencies": [
                "crm-tifkets-ui",
                "back-af09-tickets"
              ],
              "notes": ""
            }
          ],
          "S05": [
            {
              "id": "crm-af09-s05-dev",
              "role": "dev",
              "status": "pending",
              "summary": "tickets.store.ts + conexión /tickets dinámica (1/2)",
              "title": "Conexión real de /tickets, análisis 24h dinámico, estados y auditoría",
              "checklist": [
                {
                  "text": "Crear DTOs harvest_tickets, tickets.store.ts y registrar rutas /tickets, /tickets/new y /tickets/:id en app.routes.ts",
                  "done": false
                },
                {
                  "text": "Conectar renderizado dinámico de análisis 24h y categorías desde app_crops / app_crop_varieties, estados y Soft Delete con motivo obligatorio",
                  "done": false
                }
              ],
              "deliverable": "Alta, listado y análisis dinámico de tickets operativo en real.",
              "refs": [
                "laborebox-crm/src/app/app.routes.ts",
                "documentation/crm/analisis_tecnico/diseños_pendietes/tifkets-ventas/especificacion_diseno_tickets_y_liquidaciones.md"
              ],
              "dependencies": [
                "crm-tifkets-ui",
                "crm-app-crops",
                "back-af09-tickets"
              ],
              "notes": ""
            }
          ],
          "S06": [
            {
              "id": "crm-af09-s06-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Selector Portes 104 + tab campaña/cliente + Export (2/2)",
              "title": "Vinculación de Portes 104, retirada de mock campaignTickets y exportación Excel/PDF",
              "checklist": [
                {
                  "text": "Conectar selector de Portes 104 pendientes con reparto a parcelas/Entes Administrativos y pestaña Historial/Auditoría",
                  "done": false
                },
                {
                  "text": "Retirar EndPoints.campaignTickets de mock-registry.ts, enlazar tickets-tab de campaña y ficha de Cliente + exportación Excel/PDF",
                  "done": false
                }
              ],
              "deliverable": "AF 09 operativo en real (banner bloqueante de plazo de seguridad se activa en S09 con Tratamientos).",
              "refs": [],
              "dependencies": [
                "back-af09-tickets"
              ],
              "notes": ""
            }
          ],
          "S09": [
            {
              "id": "crm-af09-s09-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Esp. contrato alerta Plazo Seguridad en /tickets",
              "title": "Definición de reglas de bloqueo y payload del hook de Plazo de Seguridad",
              "checklist": [
                {
                  "text": "Validar payload de respuesta y reglas UX del banner rojo bloqueante al vincular portes 104 con plazo fitosanitario activo",
                  "done": false
                }
              ],
              "deliverable": "Contrato de integración Tratamientos ↔ Tickets cerrado.",
              "refs": [],
              "dependencies": [
                "back-app-treatments"
              ],
              "notes": ""
            },
            {
              "id": "crm-af09-s09-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Activar banner Plazo Seguridad en /tickets",
              "title": "Activación en real de la alerta bloqueante de plazo de seguridad fitosanitario",
              "checklist": [
                {
                  "text": "Conectar el banner rojo bloqueante en /tickets/new y /tickets/:id contra la validación real de Tratamientos en api_2026",
                  "done": false
                }
              ],
              "deliverable": "Trazabilidad Cuaderno de Campo ↔ Tickets cerrada al 100%.",
              "refs": [],
              "dependencies": [
                "back-app-treatments"
              ],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "crm-af10",
        "phase": "Bloque C",
        "code": "AF 10",
        "domain": "Cosecha y Liquidaciones",
        "name": "Conexión Real Motor Genérico de Liquidaciones y Acierto de Precio",
        "baseline": "Vistas /liquidations y Wizard 2 pasos maquetados en S02 · Falta liquidations.store.ts y conexión real con back-af10-liquidations",
        "statusSummary": {
          "views": "🟡",
          "models": "🔴",
          "store": "🔴",
          "linkeds": "🔴"
        },
        "cells": {
          "S07": [
            {
              "id": "crm-af10-s07-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Esp. técnica liquidations.store.ts + reglas/endpoints",
              "title": "Definición de especificaciones, DTOs, reglas de cálculo y endpoints de Liquidaciones",
              "checklist": [
                {
                  "text": "Definir DTOs, liquidations.store.ts, reglas de agrupación en lote (mismo app_crop), settlement_mode y precio en detalle desde app_crop_liquidation_categories",
                  "done": false
                },
                {
                  "text": "Especificar reglas de desagrupación al editar ticket, bloqueo por Nº Factura acierto y endpoints de cálculo/PDF en swagger_es.yml",
                  "done": false
                }
              ],
              "deliverable": "Especificación técnica y contrato DTO/endpoints AF 10 cerrados.",
              "refs": [
                "documentation/crm/analisis_tecnico/diseños_pendietes/tifkets-ventas/especificacion_diseno_tickets_y_liquidaciones.md",
                "documentation/contratos/swagger_es.yml"
              ],
              "dependencies": [
                "back-af10-liquidations"
              ],
              "notes": ""
            }
          ],
          "S08": [
            {
              "id": "crm-af10-s08-dev",
              "role": "dev",
              "status": "pending",
              "summary": "liquidations.store.ts + Wizard + Acierto Precio + PDF",
              "title": "Conexión real de Liquidaciones genéricas, Acierto de Precio y PDF proforma",
              "checklist": [
                {
                  "text": "Crear liquidations.store.ts, DTOs y conectar Wizard 2 pasos (selección en lote mismo app_crop, settlement_mode, precio en detalle desde app_crop_liquidation_categories y servicios de cliente)",
                  "done": false
                },
                {
                  "text": "Conectar /liquidations y /liquidations/:id: Acierto de Precio (bloqueado al informar Nº Factura acierto), aviso/flujo de desagrupación al editar ticket liquidado, auditoría y descarga PDF",
                  "done": false
                }
              ],
              "deliverable": "AF 10 cerrado al 100% en CRM sin cultivos hardcodeados.",
              "refs": [
                "documentation/crm/analisis_tecnico/diseños_pendietes/tifkets-ventas/especificacion_diseno_tickets_y_liquidaciones.md"
              ],
              "dependencies": [
                "crm-tifkets-ui",
                "crm-af09",
                "back-af10-liquidations"
              ],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "crm-af11",
        "phase": "Bloque C",
        "code": "AF 11",
        "domain": "Facturación e Incidencias",
        "name": "Facturas (Albaranes), Incidencias Admin y Asistente Roles (4 pasos)",
        "baseline": "Sin vistas/rutas ni stores 🔴 (solo DTOs permission/role 🟡)",
        "statusSummary": {
          "views": "🔴",
          "models": "🟡",
          "store": "🔴",
          "linkeds": "🔴"
        },
        "cells": {
          "S09": [
            {
              "id": "crm-af11-s09-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Diseño Invoices/Incidents/Roles UI",
              "title": "Arquitectura de conciliación Drag & Drop, bandeja Incidencias y wizard Roles",
              "checklist": [
                {
                  "text": "Definir estructura de stores invoices.store.ts, incidents.store.ts y roles.store.ts",
                  "done": false
                }
              ],
              "deliverable": "Diseño AF 11 CRM cerrado.",
              "refs": [],
              "dependencies": [
                "back-af11-incidents"
              ],
              "notes": ""
            }
          ],
          "S10": [
            {
              "id": "crm-af11-s10-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Incidencias (repercusión coste) + Asistente Roles",
              "title": "Implementación de Incidencias CRM y Asistente de Roles (4 pasos)",
              "checklist": [
                {
                  "text": "Crear incidents.store.ts, bandeja global y tab incidents en project-detail con imputación a centro de coste",
                  "done": false
                },
                {
                  "text": "Implementar roles.store.ts y Asistente de Roles en 4 pasos conectado a Users/Roles",
                  "done": false
                }
              ],
              "deliverable": "Incidencias (sincronizadas con App F3) y Roles operativos.",
              "refs": [],
              "dependencies": [
                "back-af11-incidents"
              ],
              "notes": ""
            }
          ],
          "S11": [
            {
              "id": "crm-af11-s11-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Facturas + conciliación Drag & Drop albaranes",
              "title": "Implementación de Facturación y conciliación albarán-factura",
              "checklist": [
                {
                  "text": "Crear invoices.store.ts, DTOs, rutas /invoices y tab invoices en project-detail",
                  "done": false
                },
                {
                  "text": "Implementar conciliación Drag & Drop de albaranes de proveedor a factura contable",
                  "done": false
                }
              ],
              "deliverable": "AF 11 cerrado al 100% en CRM.",
              "refs": [],
              "dependencies": [
                "back-af11-incidents"
              ],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "crm-af12",
        "phase": "Bloque D",
        "code": "AF 12 / AF 06",
        "domain": "Cierre Analítico (PYG, Amortizaciones) y CUE/SIEX",
        "name": "PYG Global, Plan Amortizaciones (AF 06), Config País y Cuaderno SIEX",
        "baseline": "Users/Tasks/balance-tab parciales y cálculo €/h en asset-form-modal 🟡 · Falta PYG Global, tabla plan periódico amortizaciones, Config País y export SIEX",
        "statusSummary": {
          "views": "🟡",
          "models": "🟡",
          "store": "🟡",
          "linkeds": "🟡"
        },
        "cells": {
          "S12": [
            {
              "id": "crm-af12-s12-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Diseño PYG + Plan Amortizaciones + Cuaderno SIEX",
              "title": "Diseño de dashboards PYG Global, tabla periódica de Amortizaciones y Cuaderno SIEX",
              "checklist": [
                {
                  "text": "Definir árbol de desglose PYG (Entidad → Proyecto → Campaña → Finca → Parcela, agrupado por app_crops) y alineación con el plan periódico de amortizaciones",
                  "done": false
                },
                {
                  "text": "Definir visor y filtros del Cuaderno de Campo oficial (SIEX/CUE)",
                  "done": false
                }
              ],
              "deliverable": "Diseño de cierre analítico y Cuaderno SIEX cerrado.",
              "refs": [],
              "dependencies": [
                "back-af12-pyg-cue"
              ],
              "notes": "Las amortizaciones entran en este bloque una vez cerrado el modelo de imputación y cierre analítico."
            }
          ],
          "S13": [
            {
              "id": "crm-af12-s13-dev",
              "role": "dev",
              "status": "pending",
              "summary": "PYG Global + Plan Amortizaciones (AF 06) + Config País (1/2)",
              "title": "Implementación de PYG Global, tabla periódica de Amortizaciones y Config Económica/País",
              "checklist": [
                {
                  "text": "Crear pyg.store.ts, retirar EndPoints.campaignBalance de mock-registry.ts y conectar PYG Global + balance-tab real por campaña/entidad",
                  "done": false
                },
                {
                  "text": "Construir tabla/generación del plan periódico de amortizaciones (AF 06) conectado al controlador real de api_2026",
                  "done": false
                },
                {
                  "text": "Implementar Config Económica/País (horas estándar y cuentas PYG por país)",
                  "done": false
                }
              ],
              "deliverable": "PYG Global, Amortizaciones (AF 06) y Config País 100% operativos.",
              "refs": [
                "laborebox-crm/src/app/pages/campaigns/management/tabs/balance-tab/",
                "laborebox-crm/src/app/pages/assets/asset-form-modal/asset-form-modal.component.html"
              ],
              "dependencies": [
                "back-af12-pyg-cue"
              ],
              "notes": ""
            }
          ],
          "S14": [
            {
              "id": "crm-af12-s14-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Visor y exportación Cuaderno SIEX/SGA (2/2)",
              "title": "Implementación de visor y exportación oficial del Cuaderno de Campo (SIEX/SGA)",
              "checklist": [
                {
                  "text": "Implementar visor, auditoría CUE y exportación oficial del Cuaderno de Campo (SIEX/SGA)",
                  "done": false
                }
              ],
              "deliverable": "AF 12 cerrado al 100% en CRM.",
              "refs": [],
              "dependencies": [
                "back-af12-pyg-cue"
              ],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "crm-af13",
        "phase": "Bloque D",
        "code": "AF 13",
        "domain": "Alta Masiva ETT",
        "name": "Landing ETT y Bandeja de Validación RRHH",
        "baseline": "Sin vistas ni store 🔴 (solo base Subject DTO 🟡)",
        "statusSummary": {
          "views": "🔴",
          "models": "🟡",
          "store": "🔴",
          "linkeds": "🔴"
        },
        "cells": {
          "S13": [
            {
              "id": "crm-af13-s13-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Esp. técnica ett-onboarding.store + reglas/endpoints",
              "title": "Definición de especificaciones, DTOs, reglas de validación CSV/DNI y endpoints ETT",
              "checklist": [
                {
                  "text": "Definir DTOs de importación masiva, arquitectura de ett-onboarding.store.ts, reglas de dedup por DNI y estados PENDING_HR_REVIEW",
                  "done": false
                },
                {
                  "text": "Validar endpoints de carga masiva y bandeja de aprobación RRHH en swagger_es.yml",
                  "done": false
                }
              ],
              "deliverable": "Especificación técnica y contrato DTO/endpoints AF 13 cerrados.",
              "refs": [
                "documentation/contratos/swagger_es.yml"
              ],
              "dependencies": [
                "back-af13-ett"
              ],
              "notes": ""
            }
          ],
          "S14": [
            {
              "id": "crm-af13-s14-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Landing ETT + Bandeja validación RRHH",
              "title": "Implementación de portal de alta masiva ETT y bandeja PENDING_HR_REVIEW",
              "checklist": [
                {
                  "text": "Crear ett-onboarding.store.ts, Landing de carga masiva (CSV/Excel) y previsualización de errores/duplicados",
                  "done": false
                },
                {
                  "text": "Implementar bandeja de validación RRHH para aprobar altas de ETT y altas rápidas llegadas desde la App",
                  "done": false
                }
              ],
              "deliverable": "AF 13 cerrado al 100% en CRM.",
              "refs": [],
              "dependencies": [
                "back-af13-ett"
              ],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "crm-qa-release",
        "phase": "Cierre",
        "code": "QA-CRM",
        "domain": "Arquitectura y Release",
        "name": "Auditoría Angular 21, i18n, QA E2E y Release",
        "baseline": "Validación final integrada con api_2026 y datos de campo de App",
        "statusSummary": {
          "views": "✅",
          "models": "✅",
          "store": "✅",
          "linkeds": "✅"
        },
        "cells": {
          "S15": [
            {
              "id": "crm-qa-s15-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Auditoría invariantes Angular 21",
              "title": "Verificación de reglas CRM (Signals, cero textos hardcoded, cero mocks)",
              "checklist": [
                {
                  "text": "Verificar 0 texto hardcoded en templates (LanguageStore.translate), 0 mocks activos y ng build producción limpio",
                  "done": false
                }
              ],
              "deliverable": "Certificación técnica del CRM.",
              "refs": [],
              "dependencies": [],
              "notes": ""
            },
            {
              "id": "crm-qa-s15-qa",
              "role": "qa",
              "status": "pending",
              "summary": "QA E2E cadena App → Back → CRM + RC",
              "title": "Validación integral de la cadena de valor (campo → API → costes/PYG)",
              "checklist": [
                {
                  "text": "Probar flujo completo: Pasar lista + Parte 104 + Ticket Cosecha + Liquidación + Factura + Amortizaciones + PYG por Entidad",
                  "done": false
                },
                {
                  "text": "Corrección de defectos de cierre y despliegue Release Candidate",
                  "done": false
                }
              ],
              "deliverable": "CRM Web completo listo para producción (19/03/2027).",
              "refs": [],
              "dependencies": [],
              "notes": ""
            }
          ]
        }
      }
    ]
  },
  "app": {
    "env": "app",
    "title": "App Móvil (agrogenil-app)",
    "subtitle": "Refactorización Offline-First (Drift + Outbox + Reverb) y Módulos de Campo",
    "updatedAt": "2026-12-03",
    "sourceRef": "documentation/crm/analisis_tecnico/estados/estado_app_por_flujo.md",
    "weeks": [
      {
        "id": "S01",
        "start": "2026-12-07",
        "end": "2026-12-11",
        "label": "07/12",
        "holiday": "08/12 Inmaculada"
      },
      {
        "id": "S02",
        "start": "2026-12-14",
        "end": "2026-12-18",
        "label": "14/12",
        "holiday": null
      },
      {
        "id": "S03",
        "start": "2026-12-21",
        "end": "2026-12-25",
        "label": "21/12",
        "holiday": "25/12 Navidad"
      },
      {
        "id": "S04",
        "start": "2026-12-28",
        "end": "2027-01-01",
        "label": "28/12",
        "holiday": "01/01 Año Nuevo"
      },
      {
        "id": "S05",
        "start": "2027-01-04",
        "end": "2027-01-08",
        "label": "04/01",
        "holiday": "06/01 Reyes"
      },
      {
        "id": "S06",
        "start": "2027-01-11",
        "end": "2027-01-15",
        "label": "11/01",
        "holiday": null
      },
      {
        "id": "S07",
        "start": "2027-01-18",
        "end": "2027-01-22",
        "label": "18/01",
        "holiday": null
      },
      {
        "id": "S08",
        "start": "2027-01-25",
        "end": "2027-01-29",
        "label": "25/01",
        "holiday": null
      },
      {
        "id": "S09",
        "start": "2027-02-01",
        "end": "2027-02-05",
        "label": "01/02",
        "holiday": null
      },
      {
        "id": "S10",
        "start": "2027-02-08",
        "end": "2027-02-12",
        "label": "08/02",
        "holiday": null
      },
      {
        "id": "S11",
        "start": "2027-02-15",
        "end": "2027-02-19",
        "label": "15/02",
        "holiday": null
      },
      {
        "id": "S12",
        "start": "2027-02-22",
        "end": "2027-02-26",
        "label": "22/02",
        "holiday": null
      },
      {
        "id": "S13",
        "start": "2027-03-01",
        "end": "2027-03-05",
        "label": "01/03",
        "holiday": "01/03 Pos. 28F And."
      },
      {
        "id": "S14",
        "start": "2027-03-08",
        "end": "2027-03-12",
        "label": "08/03",
        "holiday": null
      },
      {
        "id": "S15",
        "start": "2027-03-15",
        "end": "2027-03-19",
        "label": "15/03",
        "holiday": null
      }
    ],
    "items": [
      {
        "id": "app-f2-f13",
        "phase": "Fase 2",
        "code": "F13",
        "domain": "Auth y Acceso",
        "name": "Autenticación y Perfil",
        "baseline": "Login/Recovery reales ✅ · ProfilePage aún lee legacy",
        "statusSummary": {
          "views": "✅",
          "models": "✅",
          "store": "🟡",
          "linkeds": "✅"
        },
        "cells": {
          "S01": [
            {
              "id": "app-f13-s01-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Esp. técnica migración ProfilePage a Drift + contrato Auth",
              "title": "Definición de reglas de limpieza GlobalCubit, modelos Drift y contrato /api/auth/*",
              "checklist": [
                {
                  "text": "Especificar reglas de migración de profile_page.dart (sustituir state.user legacy por authenticatedUser + proyecto/campaña en Drift) y retirada de métodos muertos en GlobalCubit",
                  "done": false
                },
                {
                  "text": "Validar contrato DTO y endpoints /api/auth/* en swagger_es.yml",
                  "done": false
                }
              ],
              "deliverable": "Especificación técnica y checklist de cierre Fase 2.",
              "refs": [
                "agrogenil-app/lib/views/pages/profile_page.dart",
                "agrogenil-app/lib/core/store_cubits/global/global_cubit.dart",
                "swagger_es.yml: /api/auth/*"
              ],
              "dependencies": [],
              "notes": ""
            },
            {
              "id": "app-f13-s01-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Reconectar ProfilePage a Drift",
              "title": "Cierre de ProfilePage y limpieza GlobalCubit",
              "checklist": [
                {
                  "text": "Migrar profile_page.dart de state.user legacy a authenticatedUser",
                  "done": false
                },
                {
                  "text": "Mostrar proyecto y campaña activos reales desde Drift (eliminar 'Sin configurar aún')",
                  "done": false
                },
                {
                  "text": "Retirar métodos muertos recovery()/changePassword() de GlobalCubit",
                  "done": false
                }
              ],
              "deliverable": "Fase 2 cerrada al 100% sin dependencias legacy en Perfil.",
              "refs": [
                "agrogenil-app/lib/views/pages/profile_page.dart",
                "agrogenil-app/lib/core/store_cubits/global/global_cubit.dart",
                "swagger_es.yml: /api/auth/*"
              ],
              "dependencies": [],
              "notes": "Login, refresh token y recuperación por código ya operan en real con mockLogin=false."
            }
          ]
        }
      },
      {
        "id": "app-f3-f7",
        "phase": "Fase 3",
        "code": "F7",
        "domain": "Cuadrillas y Asistencia",
        "name": "Pasar Lista (Alta Cuadrilla / Trabajador)",
        "baseline": "Core Drift/Cubit/Outbox ✅ · mockCrews=true en 5 endpoints",
        "statusSummary": {
          "views": "⚠️",
          "models": "✅",
          "store": "✅",
          "linkeds": "🟡"
        },
        "cells": {
          "S01": [
            {
              "id": "app-f7-s01-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Review cierre real F7",
              "title": "Validación de reconciliación Outbox real y alcance checklist",
              "checklist": [
                {
                  "text": "Auditar reconciliación de IDs temporales negativos contra respuestas reales de api_2026",
                  "done": false
                },
                {
                  "text": "Validar contrato de conflictos 409 (DIARY_LOCKED_BY_ADMIN / row_version)",
                  "done": false
                }
              ],
              "deliverable": "Sign-off técnico de Fase 3 contra backend real.",
              "refs": [
                "agrogenil-app/lib/core/sync/crews_sync_handler.dart",
                "agrogenil-app/lib/core/config/connection_config.dart"
              ],
              "dependencies": [],
              "notes": "Reconocimiento facial quedó descartado en app-2025/. Los endpoints de Pasar Lista ya existen en api_2026."
            },
            {
              "id": "app-f7-s01-dev",
              "role": "dev",
              "status": "pending",
              "summary": "mockCrews=false + QA real + checklist/docs",
              "title": "Activación de endpoints reales Pasar Lista y cierre UI",
              "checklist": [
                {
                  "text": "Cambiar ConnectionConfig.mockCrews = false y validar /daily, /daily-workers y /workers/quick-create",
                  "done": false
                },
                {
                  "text": "Implementar checklist del día anterior (Foto, Nombre, Puesto, Tipo, Proveedor)",
                  "done": false
                },
                {
                  "text": "Implementar modal de consulta de documentación del trabajador",
                  "done": false
                },
                {
                  "text": "Ejecutar tests offline/online de creación de cuadrilla, alta rápida y subida de avatar",
                  "done": false
                }
              ],
              "deliverable": "Pasar Lista 100% conectado en real a swagger_es.yml sin mocks.",
              "refs": [
                "agrogenil-app/lib/core/store_cubits/crews_diary/crews_diary_cubit.dart",
                "swagger_es.yml: /api/projects/{projectId}/crews, /daily, /workers/quick-create"
              ],
              "dependencies": [],
              "notes": "Opcional QR offline queda como mejora independiente si se solicita."
            }
          ]
        }
      },
      {
        "id": "app-f4-f11",
        "phase": "Fase 4",
        "code": "F11",
        "domain": "Contexto y Maestros SIGPAC",
        "name": "Inicio Operario (Base Fase 4.1 + MasterCubit)",
        "baseline": "HomeTab + GlobalCubit + OfflineMap ✅ · Faltan DTOs F4.1, Drift v7 y MasterCubit",
        "statusSummary": {
          "views": "✅",
          "models": "🟡",
          "store": "🟡",
          "linkeds": "🟡"
        },
        "cells": {
          "S01": [
            {
              "id": "app-f11-s01-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Review 17 DTOs F4.1",
              "title": "Revisión de alineación de DTOs maestros contra bootstrap/delta",
              "checklist": [
                {
                  "text": "Contrastar campos snake_case de los 17 DTOs frente a SyncBootstrapService y swagger_es.yml",
                  "done": false
                },
                {
                  "text": "Validar claves foráneas e índices de migración AppDatabase schemaVersion => 7",
                  "done": false
                }
              ],
              "deliverable": "Aprobación de modelos y esquema Drift v7.",
              "refs": [
                "documentation/app/fases/fase_04_1_datos_maestros_dtos_drift_sync.md"
              ],
              "dependencies": [],
              "notes": "Infraestructura compartida para todas las fases 4, 5 y 6."
            },
            {
              "id": "app-f11-s01-dev",
              "role": "dev",
              "status": "pending",
              "summary": "17 DTOs lib/core/models/master/",
              "title": "Creación de enums y DTOs inmutables de Fase 4.1",
              "checklist": [
                {
                  "text": "Crear master_enums.dart y los 17 DTOs (farms, sigpac_plots, irrigations, assets, tasks, warehouses, tanks, productos)",
                  "done": false
                },
                {
                  "text": "Generar serializadores dart_mappable y tests unitarios de parseo",
                  "done": false
                }
              ],
              "deliverable": "Paquete lib/core/models/master/ completo y testeado.",
              "refs": [
                "documentation/app/fases/fase_04_1_datos_maestros_dtos_drift_sync.md",
                "agrogenil-app/lib/core/models/sync/context_sync_dto.dart"
              ],
              "dependencies": [],
              "notes": ""
            }
          ],
          "S02": [
            {
              "id": "app-f11-s02-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Drift v7 (13 tablas) + MasterCubit + /catalogs",
              "title": "Tablas Drift v7, proyección ContextSyncStore y MasterCubit",
              "checklist": [
                {
                  "text": "Añadir 13 tablas nuevas en master_tables.dart (Farms, LayerParcelIrrigations, Assets, Tasks, Warehouses, Tanks, Productos) y migración schemaVersion => 7",
                  "done": false
                },
                {
                  "text": "Proyectar colecciones en ContextSyncStore + integrar GET /api/app/sync/catalogs",
                  "done": false
                },
                {
                  "text": "Implementar MasterCubit en lib/core/store_cubits/master/ leyendo 100% de SQLite",
                  "done": false
                },
                {
                  "text": "Limpiar dependencias legacy ProjectLittle/AppContext en HomeTab",
                  "done": false
                }
              ],
              "deliverable": "Base de datos maestra completa en Drift y MasterCubit operativo.",
              "refs": [
                "documentation/app/fases/fase_04_2_master_cubit_y_vistas.md",
                "agrogenil-app/lib/core/database/app_database.dart",
                "swagger_es.yml: /api/app/sync/bootstrap, /delta, /catalogs"
              ],
              "dependencies": [],
              "notes": "GET /api/app/sync/catalogs ya existe implementado en api_2026 (CatalogController::index); falta añadirlo a api_endpoints.dart y ContextSyncService. De las 13 tablas nuevas se alimentan F1, F5, F6 y F15."
            }
          ]
        }
      },
      {
        "id": "app-f4-f12",
        "phase": "Fase 4",
        "code": "F12",
        "domain": "Contexto y Maestros SIGPAC",
        "name": "Inicio Encargado",
        "baseline": "HomeTab + HomeManagerScreen + layout.dart ✅ · Falta conectar MasterCubit y ruta layout",
        "statusSummary": {
          "views": "✅",
          "models": "🟡",
          "store": "🟡",
          "linkeds": "🟡"
        },
        "cells": {
          "S02": [
            {
              "id": "app-f12-s02-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Review contexto multi-proyecto",
              "title": "Verificación cambio de proyecto/campaña en Encargado",
              "checklist": [
                {
                  "text": "Validar cambio de proyecto en vivo con re-suscripción Reverb y recarga de MasterCubit",
                  "done": false
                }
              ],
              "deliverable": "Validación de navegación y contexto de Encargado.",
              "refs": [
                "agrogenil-app/lib/screens/pages/manager/home_manager_screen.dart"
              ],
              "dependencies": [],
              "notes": ""
            },
            {
              "id": "app-f12-s02-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Conectar MasterCubit + ruta layout",
              "title": "Integración MasterCubit en Inicio Encargado y menú lateral",
              "checklist": [
                {
                  "text": "Conectar HomeManagerScreen y crew_diary_main_page.dart a MasterCubit",
                  "done": false
                },
                {
                  "text": "Registrar y adaptar views/pages/layout.dart en routes.dart",
                  "done": false
                }
              ],
              "deliverable": "Inicio Encargado 100% sobre core nuevo.",
              "refs": [
                "agrogenil-app/lib/views/pages/layout.dart",
                "agrogenil-app/lib/screens/routes.dart"
              ],
              "dependencies": [
                "app-f4-f11"
              ],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "app-f4-f16",
        "phase": "Fase 4",
        "code": "F16",
        "domain": "Contexto y Maestros SIGPAC",
        "name": "Inicio y Contexto Técnico",
        "baseline": "Usa Google Maps + ProjectServices legacy · Reutiliza OfflineMapComponent ya hecho",
        "statusSummary": {
          "views": "⚠️",
          "models": "🔴",
          "store": "🔴",
          "linkeds": "🔴"
        },
        "cells": {
          "S02": [
            {
              "id": "app-f16-s02-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Review migración Técnico",
              "title": "Revisión de retirada de Google Maps y ProjectServices en Técnico",
              "checklist": [
                {
                  "text": "Verificar ausencia de llamadas HTTP directas en ChooseProjectPage y HomeTechniciaTab",
                  "done": false
                }
              ],
              "deliverable": "Cierre de Fase 4 en los 3 roles.",
              "refs": [
                "agrogenil-app/lib/views/pages/home_technician_page.dart"
              ],
              "dependencies": [],
              "notes": ""
            },
            {
              "id": "app-f16-s02-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Reemplazar Google Maps por OfflineMap + 2 tabs + selector",
              "title": "Migración de Inicio Técnico a OfflineMapComponent y MasterCubit",
              "checklist": [
                {
                  "text": "Sustituir plots_maps_component.dart (Google Maps) por el OfflineMapComponent ya existente",
                  "done": false
                },
                {
                  "text": "Migrar choose_project_page.dart de ProjectServices legacy a GlobalCubit/MasterCubit",
                  "done": false
                },
                {
                  "text": "Maquetar las 2 tabs placeholder (Incidencias y Muestras) en home_technician_page.dart",
                  "done": false
                }
              ],
              "deliverable": "Fase 4 cerrada al 100% para Operario, Encargado y Técnico.",
              "refs": [
                "agrogenil-app/lib/views/pages/choose_project_page.dart",
                "agrogenil-app/lib/views/components/tabs/technician_home_tabs/home_technician_tab.dart",
                "agrogenil-app/lib/views/components/offline_map/offline_map_component.dart"
              ],
              "dependencies": [
                "app-f4-f11"
              ],
              "notes": "OfflineMapComponent ya existe y funciona; solo se reutiliza."
            }
          ]
        }
      },
      {
        "id": "app-f5-f1",
        "phase": "Fase 5",
        "code": "F1",
        "domain": "Imputación y Partes Diarios",
        "name": "Imputación Tareas y Flujo 104 (incl. Diario Trabajador)",
        "baseline": "Vistas 8 tabs + 104_flow_page ✅ · Tasks/Assets vienen de F4.1 · Falta motor task_logs*",
        "statusSummary": {
          "views": "✅",
          "models": "🔴",
          "store": "🔴",
          "linkeds": "🔴"
        },
        "cells": {
          "S02": [
            {
              "id": "app-f1-s02-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Ajuste Outbox / prorrateo 104",
              "title": "Revisión técnica final de Fase 5 (task_logs* y 104)",
              "checklist": [
                {
                  "text": "Confirmar payload POST /api/app/task-logs y GET /pending contra swagger_es.yml",
                  "done": false
                },
                {
                  "text": "Fijar regla de prorrateo de horas y captura de hora del dispositivo por porte 104 (25/50/75/100%)",
                  "done": false
                }
              ],
              "deliverable": "Especificación cerrada para ejecución inmediata en S03.",
              "refs": [
                "documentation/app/fases/fase_05_diario_tareas_imputacion_flujo_104.md",
                "swagger_es.yml: /api/app/task-logs"
              ],
              "dependencies": [
                "back-af08-tasklogs"
              ],
              "notes": ""
            }
          ],
          "S03": [
            {
              "id": "app-f1-s03-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Review Drift task_logs y Outbox",
              "title": "Auditoría de persistencia local y cola FIFO de task_logs*",
              "checklist": [
                {
                  "text": "Revisar migración Drift task_logs_tables.dart e idempotencia por client_uuid",
                  "done": false
                }
              ],
              "deliverable": "Motor task_logs* validado.",
              "refs": [
                "documentation/app/fases/fase_05_diario_tareas_imputacion_flujo_104.md"
              ],
              "dependencies": [],
              "notes": ""
            },
            {
              "id": "app-f1-s03-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Drift task_logs* + TasksCubit + Outbox",
              "title": "Implementación de DTOs, tablas Drift, Repository, SyncHandler y TasksCubit",
              "checklist": [
                {
                  "text": "Crear task_log_enums.dart, task_log_dto.dart y task_logs_tables.dart + migración Drift",
                  "done": false
                },
                {
                  "text": "Implementar TasksRepository y TasksSyncHandler (Outbox FIFO + resolución IDs)",
                  "done": false
                },
                {
                  "text": "Implementar TasksCubit en store_cubits/tasks/ con lógica 104 y tests unitarios",
                  "done": false
                }
              ],
              "deliverable": "Motor Offline-First de imputación de tareas con tests en verde.",
              "refs": [
                "documentation/app/fases/fase_05_diario_tareas_imputacion_flujo_104.md"
              ],
              "dependencies": [
                "app-f4-f11"
              ],
              "notes": "Reutiliza tablas Tasks y Assets ya creadas en Fase 4.1."
            }
          ],
          "S04": [
            {
              "id": "app-f1-s04-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Reconectar 8 tabs/104 + /app/task-logs",
              "title": "Reconexión de vistas existentes de Imputación, 104 y Diario del Trabajador",
              "checklist": [
                {
                  "text": "Reconectar impute_task_page.dart (8 tabs), 104_flow_page.dart y manager_worker_diary_screen.dart a TasksCubit",
                  "done": false
                },
                {
                  "text": "Aplicar visibilidad exclusiva DRAFT/REJECTED en operario + diálogo confirmación envío",
                  "done": false
                },
                {
                  "text": "Enlazar en real con POST /api/app/task-logs, GET /pending y GET /{id}",
                  "done": false
                }
              ],
              "deliverable": "Flujo 1 (propio, tercero y 104) operativo E2E en real.",
              "refs": [
                "agrogenil-app/lib/screens/pages/impute_task_page.dart",
                "agrogenil-app/lib/views/pages/104_flow_page.dart",
                "agrogenil-app/lib/screens/pages/manager/manager_worker_diary_screen.dart"
              ],
              "dependencies": [
                "back-af08-tasklogs"
              ],
              "notes": "OJO: /api/app/task-logs figura en swagger_es.yml, pero su módulo y migraciones en api_2026 dependen de back-af08-tasklogs (S02–S03)."
            }
          ]
        }
      },
      {
        "id": "app-f5-f8",
        "phase": "Fase 5",
        "code": "F8",
        "domain": "Imputación y Partes Diarios",
        "name": "Validaciones (Encargado)",
        "baseline": "Vistas calendar_page y validate_tasks_page ✅ · Falta contrato Swagger y reconexión",
        "statusSummary": {
          "views": "✅",
          "models": "🔴",
          "store": "🔴",
          "linkeds": "🔴"
        },
        "cells": {
          "S03": [
            {
              "id": "app-f8-s03-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Contrato Swagger Validaciones",
              "title": "Definición Contract-First de validación, rechazo y edición por Encargado",
              "checklist": [
                {
                  "text": "Especificar endpoints de listado calendario, validar/forzar, rechazar y editar (parcela, tarea, subtarea, tiempo, obs.) en swagger_es.yml",
                  "done": false
                }
              ],
              "deliverable": "Contrato de Validaciones cerrado antes de implementación.",
              "refs": [
                "documentation/contratos/swagger_es.yml",
                "documentation/app/historico_2024_2025/propuesta_anterior/03_encargado_diario_riego_muestras_validaciones.md"
              ],
              "dependencies": [],
              "notes": ""
            }
          ],
          "S05": [
            {
              "id": "app-f8-s05-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Extender TasksCubit + reconectar vistas",
              "title": "Migración de Validaciones del Encargado a TasksCubit y Swagger",
              "checklist": [
                {
                  "text": "Añadir DTOs y acciones validar/rechazar/editar/re-validar en TasksCubit",
                  "done": false
                },
                {
                  "text": "Reconectar validate_tasks/calendar/calendar_page.dart y validate_tasks_page.dart",
                  "done": false
                },
                {
                  "text": "Implementar doble confirmación, edición de campos y minimizado de operarios validados",
                  "done": false
                }
              ],
              "deliverable": "Validaciones del Encargado operativas sobre core nuevo.",
              "refs": [
                "agrogenil-app/lib/screens/pages/manager/validate_tasks/validate_task/validate_tasks_page.dart"
              ],
              "dependencies": [
                "back-af08-validations"
              ],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "app-f5-f10",
        "phase": "Fase 5",
        "code": "F10",
        "domain": "Imputación y Partes Diarios",
        "name": "Diario de Encargado",
        "baseline": "Solo menú tasks_manager_tab ⚠️ · Slots Riego/Pluv. se conectan en S13",
        "statusSummary": {
          "views": "⚠️",
          "models": "🔴",
          "store": "🔴",
          "linkeds": "🔴"
        },
        "cells": {
          "S05": [
            {
              "id": "app-f10-s05-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Contrato Diario Encargado",
              "title": "Definición de estados de calendario (5 colores) y reglas auto-validación",
              "checklist": [
                {
                  "text": "Definir DTO de resumen diario/mensual, check rápido tarea 717 y contrato de cierre de día",
                  "done": false
                }
              ],
              "deliverable": "Contrato de Diario de Encargado cerrado.",
              "refs": [
                "documentation/app/historico_2024_2025/propuesta_anterior/03_encargado_diario_riego_muestras_validaciones.md"
              ],
              "dependencies": [],
              "notes": ""
            },
            {
              "id": "app-f10-s05-dev",
              "role": "dev",
              "status": "pending",
              "summary": "UI cal. 5 col./717 + slots Riego/Pluv.",
              "title": "Implementación de vista diaria del Encargado sobre TasksCubit",
              "checklist": [
                {
                  "text": "Maquetar calendario de 5 colores + cómputo mensual de horas",
                  "done": false
                },
                {
                  "text": "Implementar vista diaria con check rápido tarea 717, otras tareas auto-validadas y slots preparados para Riego (F15) y Pluviómetro (F4)",
                  "done": false
                }
              ],
              "deliverable": "Diario de Encargado operativo; slots de Riego/Pluv. listos para S13.",
              "refs": [
                "agrogenil-app/lib/screens/pages/manager/tasks_manager_tab.dart"
              ],
              "dependencies": [
                "app-f5-f1"
              ],
              "notes": "La conexión real de los bloques obligatorios Riego y Pluviómetro se completa en S13 (Fase 6)."
            }
          ]
        }
      },
      {
        "id": "app-f5-f9",
        "phase": "Fase 5",
        "code": "F9",
        "domain": "Cuadrillas y Asistencia",
        "name": "Diario de Cuadrillas (Gestión y Cierre)",
        "baseline": "UI y core retirados a app-2025/ (❌ en lib/) · Incluye Evolutivo Externos v2",
        "statusSummary": {
          "views": "❌",
          "models": "🔴",
          "store": "🔴",
          "linkeds": "🔴"
        },
        "cells": {
          "S05": [
            {
              "id": "app-f9-s05-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Contrato Diario Cuadrillas + Externos v2 / 104",
              "title": "Definición Contract-First de Diario de Cuadrillas, Externos v2, horas por país y bloqueo 104",
              "checklist": [
                {
                  "text": "Diseñar endpoints de calendario 3 colores, asignación tarea/parcela global y líneas de eventuales/externos",
                  "done": false
                },
                {
                  "text": "Especificar cálculo automático de Servicios Externos Personas desde Pasar Lista + albarán, Servicios Externos Maquinaria y Datos diarios",
                  "done": false
                },
                {
                  "text": "Definir regla de bloqueo de validación si tarea principal es 104 hasta imputación de portes",
                  "done": false
                }
              ],
              "deliverable": "Contrato y tablas Drift del Diario de Cuadrillas cerrados (alineado con back-af08-crewdiary S05).",
              "refs": [
                "documentation/app/historico_2024_2025/propuesta_anterior/02_pasar_lista_y_cuadrillas.md",
                "documentation/app/historico_2024_2025/02_cuadrillas_y_evolutivo_externos.md"
              ],
              "dependencies": [
                "back-af08-crewdiary"
              ],
              "notes": "Módulo totalmente independiente de Pasar Lista (F7)."
            }
          ],
          "S06": [
            {
              "id": "app-f9-s06-dev",
              "role": "dev",
              "status": "pending",
              "summary": "UI nueva completa + Drift diario",
              "title": "Maquetación desde cero en lib/ y persistencia Drift del Diario de Cuadrillas",
              "checklist": [
                {
                  "text": "Maquetar calendario 3 colores, listado de cuadrillas y pantalla de confección diaria (sustituir wrappers de Pasar Lista)",
                  "done": false
                },
                {
                  "text": "Maquetar modales: añadir tareas, datos diarios, Servicios Externos Personas (por proveedor + albarán) y Maquinaria",
                  "done": false
                },
                {
                  "text": "Crear DTOs y tablas Drift propias del Diario de Cuadrillas",
                  "done": false
                }
              ],
              "deliverable": "UI completa del Diario de Cuadrillas y capa Drift listas.",
              "refs": [
                "agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/"
              ],
              "dependencies": [],
              "notes": ""
            }
          ],
          "S07": [
            {
              "id": "app-f9-s07-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Review Diario Cuadrillas",
              "title": "Revisión de cierre de Fase 5 y reglas Externos v2 / 104",
              "checklist": [
                {
                  "text": "Validar propagación de horas estándar por país desde CRM y bloqueo 104",
                  "done": false
                }
              ],
              "deliverable": "Sign-off completo de Fase 5.",
              "refs": [],
              "dependencies": [],
              "notes": ""
            },
            {
              "id": "app-f9-s07-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Cubit + horas país + bloqueo 104 + enlace",
              "title": "Lógica de negocio, Outbox y enlace real del Diario de Cuadrillas",
              "checklist": [
                {
                  "text": "Implementar Cubit dedicado de Diario de Cuadrillas, Repository y SyncHandler Outbox",
                  "done": false
                },
                {
                  "text": "Implementar cálculo automático Externos Personas desde Pasar Lista, horas por país CRM y bloqueo 104",
                  "done": false
                },
                {
                  "text": "Conectar a endpoints de guardado/validación y cierre de jornada",
                  "done": false
                }
              ],
              "deliverable": "Fase 5 100% cerrada (Imputación, Validaciones, Diario Encargado y Diario Cuadrillas).",
              "refs": [],
              "dependencies": [
                "back-af08-crewdiary"
              ],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "app-f6-f5",
        "phase": "Fase 6",
        "code": "F5",
        "domain": "Almacenes, Depósitos y Stock",
        "name": "Depósitos (Operario)",
        "baseline": "Swagger (/app/stocks/movements) + tabla Tanks (F4.1) ✅ · UI ❌",
        "statusSummary": {
          "views": "❌",
          "models": "🔴",
          "store": "🔴",
          "linkeds": "🔴"
        },
        "cells": {
          "S05": [
            {
              "id": "app-f5-s05-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Diseño Outbox repostaje + foto contador",
              "title": "Diseño de cola Outbox de movimientos de depósito con foto obligatoria",
              "checklist": [
                {
                  "text": "Definir secuencia Outbox: POST /api/files/upload (foto contador) -> POST /api/app/stocks/movements",
                  "done": false
                }
              ],
              "deliverable": "Guía técnica de StockMovement Outbox sobre tabla Tanks de F4.1.",
              "refs": [
                "swagger_es.yml: /api/app/stocks/movements, /api/files/upload",
                "documentation/app/historico_2024_2025/propuesta_anterior/05_almacenes_depositos_stock.md"
              ],
              "dependencies": [],
              "notes": "Foto = fotografía obligatoria del contador del depósito al repostar."
            }
          ],
          "S08": [
            {
              "id": "app-f5-s08-dev",
              "role": "dev",
              "status": "pending",
              "summary": "UI nueva Depósitos/Repostar + /movements",
              "title": "Implementación completa de Depósitos y Repostaje para Operario",
              "checklist": [
                {
                  "text": "Maquetar listado de depósitos (nombre, capacidad, stock actual, localización) leyendo tabla Tanks de F4.1",
                  "done": false
                },
                {
                  "text": "Maquetar modal Repostar (vehículo + litros + foto obligatoria del contador) e Histórico de depósito",
                  "done": false
                },
                {
                  "text": "Implementar StocksSyncHandler Outbox y enlazar en real a POST /api/app/stocks/movements y /api/files/upload",
                  "done": false
                }
              ],
              "deliverable": "Depósitos de Operario 100% operativo en real contra Swagger.",
              "refs": [
                "swagger_es.yml: /api/app/stocks/movements",
                "documentation/app/fases/fase_04_1_datos_maestros_dtos_drift_sync.md"
              ],
              "dependencies": [
                "app-f4-f11"
              ],
              "notes": "No duplica tabla Tanks (ya sincronizada desde Fase 4.1)."
            }
          ]
        }
      },
      {
        "id": "app-f6-f6",
        "phase": "Fase 6",
        "code": "F6",
        "domain": "Almacenes, Depósitos y Stock",
        "name": "Stock y Almacenes (Técnico/Encargado)",
        "baseline": "Swagger (/app/delivery-notes) + Warehouses (F4.1) + vistas warehouses_* ✅ · storages_page Placeholder",
        "statusSummary": {
          "views": "⚠️",
          "models": "🔴",
          "store": "🔴",
          "linkeds": "🔴"
        },
        "cells": {
          "S05": [
            {
              "id": "app-f6-s05-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Diseño WarehousesCubit y albaranes",
              "title": "Diseño de WarehousesCubit y DeliveryNoteSyncHandler (foto albarán)",
              "checklist": [
                {
                  "text": "Alinear payload POST /api/app/delivery-notes y GET/POST /api/warehouses/{id}/stocks",
                  "done": false
                }
              ],
              "deliverable": "Diseño técnico de Almacenes y Albaranes cerrado.",
              "refs": [
                "swagger_es.yml: /api/app/delivery-notes, /api/warehouses/{warehouseId}/stocks"
              ],
              "dependencies": [],
              "notes": ""
            }
          ],
          "S08": [
            {
              "id": "app-f6-s08-dev",
              "role": "dev",
              "status": "pending",
              "summary": "UI storages + WarehousesCubit + /delivery-notes",
              "title": "Implementación de Stock, Almacenes y Albaranes en real",
              "checklist": [
                {
                  "text": "Sustituir storages_page.dart (Placeholder) por selector Almacenes / Depósitos + modal Editar depósito (obs.+foto) e históricos",
                  "done": false
                },
                {
                  "text": "Implementar WarehousesCubit y DeliveryNoteSyncHandler (subida foto albarán + POST /api/app/delivery-notes)",
                  "done": false
                },
                {
                  "text": "Reconectar warehouses_page, warehouse_detail y warehouse_add_note retirando WarehousesServices legacy",
                  "done": false
                }
              ],
              "deliverable": "Módulo de Stock, Almacenes y Depósitos 100% real contra Swagger.",
              "refs": [
                "agrogenil-app/lib/views/pages/storages_page.dart",
                "agrogenil-app/lib/views/pages/warehouses_page.dart",
                "agrogenil-app/lib/views/pages/warehouse_add_note_page.dart"
              ],
              "dependencies": [
                "app-f4-f11"
              ],
              "notes": "Reutiliza tablas Warehouses y Productos ya creadas en Fase 4.1."
            }
          ]
        }
      },
      {
        "id": "app-f6-f17",
        "phase": "Fase 6",
        "code": "F17",
        "domain": "Recetas y Tratamientos",
        "name": "Enviar una Receta (Técnico)",
        "baseline": "Vistas new_recipe_page/recipes_tab ✅ · Falta fórmulas caldo/cubas, RecipesCubit y contrato",
        "statusSummary": {
          "views": "✅",
          "models": "🔴",
          "store": "🔴",
          "linkeds": "🔴"
        },
        "cells": {
          "S07": [
            {
              "id": "app-f17-s07-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Contrato Recetas + fórmulas",
              "title": "Definición Contract-First de Recetas, cálculos de cuba y validación normativa",
              "checklist": [
                {
                  "text": "Especificar endpoints de recetas (crear, listar, utilizar plantilla, validación legal normativa) en swagger_es.yml",
                  "done": false
                },
                {
                  "text": "Documentar fórmulas: Área total, Caldo L/ha, Mezcla total, Nº tanques y Resto último tanque",
                  "done": false
                }
              ],
              "deliverable": "Contrato de Recetas cerrado.",
              "refs": [
                "documentation/app/historico_2024_2025/propuesta_anterior/04_tecnico_recetas_y_tratamientos.md"
              ],
              "dependencies": [
                "back-app-recipes"
              ],
              "notes": ""
            }
          ],
          "S09": [
            {
              "id": "app-f17-s09-dev",
              "role": "dev",
              "status": "pending",
              "summary": "RecipesCubit + fórmulas/aviso + reconectar UI",
              "title": "Implementación de Recetas Técnico y reconexión de vistas existentes",
              "checklist": [
                {
                  "text": "Crear DTOs/Drift de recetas + RecipesCubit con motor de cálculos de caldo/cubas/último tanque",
                  "done": false
                },
                {
                  "text": "Adaptar new_recipe_page, recipes_tab y diálogos (multiselección ámbito, Utilizar receta y aviso validación legal)",
                  "done": false
                },
                {
                  "text": "Retirar RecipeServices legacy y conectar endpoints reales",
                  "done": false
                }
              ],
              "deliverable": "Técnico puede crear, reutilizar y enviar recetas con validación legal.",
              "refs": [
                "agrogenil-app/lib/views/pages/new_recipe_page.dart",
                "agrogenil-app/lib/views/components/tabs/technician_home_tabs/recipes_tab.dart"
              ],
              "dependencies": [
                "back-app-recipes"
              ],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "app-f6-v6-asig",
        "phase": "Fase 6",
        "code": "V6 §2.1.1",
        "domain": "Recetas y Tratamientos",
        "name": "Asignación de Tratamientos a Tractoristas (Encargado)",
        "baseline": "No existe en lib/ (❌) · Requisito Histórico V6 §2.1.1",
        "statusSummary": {
          "views": "❌",
          "models": "❌",
          "store": "❌",
          "linkeds": "❌"
        },
        "cells": {
          "S08": [
            {
              "id": "app-v6asig-s08-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Contrato + elegibilidad tractoristas",
              "title": "Definición de contrato de asignación y filtro de documentación en regla",
              "checklist": [
                {
                  "text": "Especificar endpoints de listado de tratamientos activos, asignación multiselección y auto-asignación grupo 5",
                  "done": false
                }
              ],
              "deliverable": "Contrato de asignación de tratamientos cerrado.",
              "refs": [
                "documentation/app/historico_2024_2025/propuesta_anterior/04_tecnico_recetas_y_tratamientos.md"
              ],
              "dependencies": [
                "back-app-treatments"
              ],
              "notes": ""
            }
          ],
          "S09": [
            {
              "id": "app-v6asig-s09-dev",
              "role": "dev",
              "status": "pending",
              "summary": "UI nueva asignación",
              "title": "Maquetación de vista/modal de asignación multiselección de tractoristas",
              "checklist": [
                {
                  "text": "Maquetar listado de tratamientos activos recibidos del Técnico y selector multiselección de tractoristas",
                  "done": false
                }
              ],
              "deliverable": "UI de asignación lista para conectar en S10.",
              "refs": [],
              "dependencies": [],
              "notes": ""
            }
          ],
          "S10": [
            {
              "id": "app-v6asig-s10-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Elegibilidad + badge + grp 5",
              "title": "Lógica de elegibilidad, notificaciones/badge y auto-asignación grupo 5",
              "checklist": [
                {
                  "text": "Filtrar exclusivamente tractoristas con documentación en regla para el vehículo requerido",
                  "done": false
                },
                {
                  "text": "Implementar badge numérico de tratamientos activos y alerta amarilla de auto-asignación en grupo 5",
                  "done": false
                },
                {
                  "text": "Conectar con endpoints reales",
                  "done": false
                }
              ],
              "deliverable": "Asignación de tratamientos operativa para Encargado y Tractoristas.",
              "refs": [],
              "dependencies": [
                "back-app-treatments"
              ],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "app-f6-f2",
        "phase": "Fase 6",
        "code": "F2",
        "domain": "Recetas y Tratamientos",
        "name": "Aplicar Tratamiento (Operario / Encargado)",
        "baseline": "assign_recipe_page parcial ⚠️ · Reutiliza OfflineMapComponent",
        "statusSummary": {
          "views": "⚠️",
          "models": "🔴",
          "store": "🔴",
          "linkeds": "🔴"
        },
        "cells": {
          "S08": [
            {
              "id": "app-f2-s08-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Contrato aplicación + cubas/stock",
              "title": "Definición de ejecución en campo, regularización de stock y aviso dosis máxima",
              "checklist": [
                {
                  "text": "Definir DTO/tablas Drift de partes de tratamiento (cubas, productos editados + obs. obligatorias, ha/% por parcela)",
                  "done": false
                }
              ],
              "deliverable": "Contrato y modelo Drift de Aplicar Tratamiento cerrado.",
              "refs": [
                "documentation/app/historico_2024_2025/propuesta_anterior/04_tecnico_recetas_y_tratamientos.md"
              ],
              "dependencies": [
                "back-app-treatments"
              ],
              "notes": ""
            }
          ],
          "S10": [
            {
              "id": "app-f2-s10-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Completar wizard + OfflineMap ha/% + Outbox",
              "title": "Implementación de Aplicar Tratamiento en campo sobre TreatmentsCubit",
              "checklist": [
                {
                  "text": "Completar wizard sobre assign_recipe_page.dart: vehículo/apero con recálculo dinámico de cubas",
                  "done": false
                },
                {
                  "text": "Implementar edición de productos consumidos con Observaciones obligatorias (trazables en Almacenes)",
                  "done": false
                },
                {
                  "text": "Reutilizar OfflineMapComponent para indicar ha/% aplicado por parcela + bloqueo de cierre para Operario",
                  "done": false
                },
                {
                  "text": "Conectar TreatmentsCubit + Outbox a endpoints reales",
                  "done": false
                }
              ],
              "deliverable": "Operario y Encargado pueden ejecutar tratamientos offline/online.",
              "refs": [
                "agrogenil-app/lib/views/pages/assign_recipe_page.dart"
              ],
              "dependencies": [
                "back-app-treatments"
              ],
              "notes": "El Operario nunca puede finalizar un tratamiento; solo el Encargado desde F14."
            }
          ]
        }
      },
      {
        "id": "app-f6-f14",
        "phase": "Fase 6",
        "code": "F14",
        "domain": "Recetas y Tratamientos",
        "name": "Histórico de Tratamientos (Encargado)",
        "baseline": "No existe en lib/ (❌)",
        "statusSummary": {
          "views": "❌",
          "models": "❌",
          "store": "❌",
          "linkeds": "❌"
        },
        "cells": {
          "S09": [
            {
              "id": "app-f14-s09-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Contrato Fin / Forzar / Reabrir",
              "title": "Especificación de cierre normal, cierre forzado y reapertura",
              "checklist": [
                {
                  "text": "Definir endpoints FIN TRATAMIENTO, forzar finalización (obs. obligatorias + partes faltantes) y reapertura",
                  "done": false
                }
              ],
              "deliverable": "Contrato de Histórico de Tratamientos cerrado.",
              "refs": [],
              "dependencies": [
                "back-app-treatments"
              ],
              "notes": ""
            }
          ],
          "S11": [
            {
              "id": "app-f14-s11-dev",
              "role": "dev",
              "status": "pending",
              "summary": "UI nueva Activos/Inact. + cierre/reabrir",
              "title": "Implementación de Histórico de Tratamientos para Encargado",
              "checklist": [
                {
                  "text": "Maquetar pestañas Activos/Inactivos con filtro por cultivo, usuarios aplicando, cubas totales y tiempo restante",
                  "done": false
                },
                {
                  "text": "Implementar FIN TRATAMIENTO (doble confirmación), Forzar finalización (obs. obligatorias) y Reabrir (manteniendo fechas originales)",
                  "done": false
                },
                {
                  "text": "Conectar con TreatmentsCubit y endpoints reales",
                  "done": false
                }
              ],
              "deliverable": "Cierre y reapertura de tratamientos operativos para Encargado.",
              "refs": [],
              "dependencies": [
                "back-app-treatments"
              ],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "app-f6-f18",
        "phase": "Fase 6",
        "code": "F18",
        "domain": "Recetas y Tratamientos",
        "name": "Tratamientos (Técnico)",
        "baseline": "No existe en lib/ (❌)",
        "statusSummary": {
          "views": "❌",
          "models": "❌",
          "store": "❌",
          "linkeds": "❌"
        },
        "cells": {
          "S09": [
            {
              "id": "app-f18-s09-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Contrato Diario Campo Técnico",
              "title": "Especificación de consulta de borradores de Diario de Campo y alertas",
              "checklist": [
                {
                  "text": "Definir endpoints de borradores por proyecto/receta, alertas de periodo vencido y consolidación definitiva",
                  "done": false
                }
              ],
              "deliverable": "Contrato de Tratamientos Técnico cerrado.",
              "refs": [],
              "dependencies": [
                "back-app-treatments"
              ],
              "notes": ""
            }
          ],
          "S11": [
            {
              "id": "app-f18-s11-dev",
              "role": "dev",
              "status": "pending",
              "summary": "UI nueva borradores + vencidos + cierre",
              "title": "Implementación de Tratamientos para Técnico",
              "checklist": [
                {
                  "text": "Maquetar consulta de borradores de Diario de Campo filtrables por proyecto y receta",
                  "done": false
                },
                {
                  "text": "Añadir marcas de alerta por fecha vencida + modal de validar/forzar cierre definitivo",
                  "done": false
                },
                {
                  "text": "Conectar con TreatmentsCubit y endpoints reales",
                  "done": false
                }
              ],
              "deliverable": "Circuito E2E completo de Recetas y Tratamientos cerrado.",
              "refs": [],
              "dependencies": [
                "back-app-treatments"
              ],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "app-f6-f3",
        "phase": "Fase 6",
        "code": "F3",
        "domain": "Incidencias",
        "name": "Reportar Incidencia",
        "baseline": "Vistas incidents/create/step1..5 ✅ · /api/files/upload ✅ · Falta IncidentsCubit y contrato",
        "statusSummary": {
          "views": "✅",
          "models": "🔴",
          "store": "🔴",
          "linkeds": "🔴"
        },
        "cells": {
          "S09": [
            {
              "id": "app-f3-s09-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Contrato Incidencias + fotos",
              "title": "Definición Contract-First del módulo de Incidencias y adjuntos Outbox",
              "checklist": [
                {
                  "text": "Definir endpoints CRUD/cierre de incidencias en swagger_es.yml y secuencia Outbox con /api/files/upload",
                  "done": false
                }
              ],
              "deliverable": "Contrato de Incidencias cerrado.",
              "refs": [
                "swagger_es.yml: /api/files/upload"
              ],
              "dependencies": [
                "back-af11-incidents"
              ],
              "notes": "Foto = evidencia fotográfica del parte de incidencia."
            }
          ],
          "S12": [
            {
              "id": "app-f3-s12-dev",
              "role": "dev",
              "status": "pending",
              "summary": "IncidentsCubit + reconectar vistas + fotos",
              "title": "Migración Offline-First de Incidencias desde TicketServices",
              "checklist": [
                {
                  "text": "Crear DTOs, tabla Drift incidents, IncidentsCubit e IncidentsSyncHandler (Outbox + foto adjunta)",
                  "done": false
                },
                {
                  "text": "Reconectar incidents_page, incident_page, create_incident_page, incident_map_page y steps 1..5",
                  "done": false
                },
                {
                  "text": "Retirar TicketServices legacy y conectar endpoints reales",
                  "done": false
                }
              ],
              "deliverable": "Módulo transversal de Incidencias 100% Offline-First.",
              "refs": [
                "agrogenil-app/lib/views/pages/incidents_page.dart",
                "agrogenil-app/lib/views/pages/create_incident_page.dart"
              ],
              "dependencies": [
                "back-af11-incidents"
              ],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "app-f6-f15",
        "phase": "Fase 6",
        "code": "F15",
        "domain": "Riego y Fertirrigación",
        "name": "Registrar Riego",
        "baseline": "UI ❌ · Reutiliza OfflineMapComponent y LayerParcelIrrigations (F4.1)",
        "statusSummary": {
          "views": "❌",
          "models": "❌",
          "store": "❌",
          "linkeds": "❌"
        },
        "cells": {
          "S10": [
            {
              "id": "app-f15-s10-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Contrato Riego + fertirrigación",
              "title": "Definición de partes operativos de riego (bomba m³/h + abono)",
              "checklist": [
                {
                  "text": "Especificar endpoints de riego acumulativo diario (campaña 1 oct–30 sept) y fertirrigación (25/50/75/100 o libre + regularización obs.)",
                  "done": false
                }
              ],
              "deliverable": "Contrato operativo de Riego cerrado.",
              "refs": [
                "documentation/app/historico_2024_2025/propuesta_anterior/03_encargado_diario_riego_muestras_validaciones.md"
              ],
              "dependencies": [
                "back-app-irrigations"
              ],
              "notes": ""
            }
          ],
          "S12": [
            {
              "id": "app-f15-s12-dev",
              "role": "dev",
              "status": "pending",
              "summary": "UI sectores (OfflineMap) + modal abono",
              "title": "Maquetación de Riego reutilizando OfflineMap y capa de sectores F4.1",
              "checklist": [
                {
                  "text": "Maquetar listado de riegos por parcela y selección de sector en OfflineMapComponent (tabla LayerParcelIrrigations de F4.1)",
                  "done": false
                },
                {
                  "text": "Maquetar formulario de horas + modal Añadir tratamiento abono (velocidad 25/50/75/100 o entero libre)",
                  "done": false
                }
              ],
              "deliverable": "Pantallas y modales de Riego maquetados.",
              "refs": [],
              "dependencies": [
                "app-f4-f11"
              ],
              "notes": ""
            }
          ],
          "S13": [
            {
              "id": "app-f15-s13-dev",
              "role": "dev",
              "status": "pending",
              "summary": "IrrigationCubit + enlace slot F10",
              "title": "Lógica IrrigationCubit, cálculo kg abono y conexión con Diario Encargado",
              "checklist": [
                {
                  "text": "Crear tabla Drift irrigation_logs, IrrigationCubit y Outbox",
                  "done": false
                },
                {
                  "text": "Implementar cálculo proporcional de kg de abono + edición stock con Observaciones obligatorias",
                  "done": false
                },
                {
                  "text": "Enlazar endpoints reales y conectar el bloque obligatorio de Riego en F10 (Diario de Encargado)",
                  "done": false
                }
              ],
              "deliverable": "Riego + fertirrigación operativos y conectados al Diario del Encargado.",
              "refs": [],
              "dependencies": [
                "back-app-irrigations",
                "app-f5-f10"
              ],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "app-f6-f4",
        "phase": "Fase 6",
        "code": "F4",
        "domain": "Muestreos y Puntos Fijos",
        "name": "Registrar Muestreo y Pluviómetro",
        "baseline": "sample_page (step_1..5) ✅ · samples_page placeholder · Sin Pluviómetro",
        "statusSummary": {
          "views": "⚠️",
          "models": "🔴",
          "store": "🔴",
          "linkeds": "🔴"
        },
        "cells": {
          "S11": [
            {
              "id": "app-f4-s11-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Contrato Muestreo + Pluv. 99mm",
              "title": "Definición de contratos de muestreos precosecha y pluviómetro base",
              "checklist": [
                {
                  "text": "Especificar endpoints de muestreos y pluviómetro base acumulativo diario (máx. 99 mm, campaña 1 oct–30 sept)",
                  "done": false
                }
              ],
              "deliverable": "Contrato de Muestreo y Pluviómetro cerrado.",
              "refs": [],
              "dependencies": [
                "back-app-samples"
              ],
              "notes": ""
            }
          ],
          "S13": [
            {
              "id": "app-f4-s13-dev",
              "role": "dev",
              "status": "pending",
              "summary": "UI listado/Pluv. + SamplesCubit + slot F10",
              "title": "Implementación de Muestreos y Pluviómetro base sobre SamplesCubit",
              "checklist": [
                {
                  "text": "Sustituir samples_page.dart ('sin integrar') por listado/detalle reales + maquetar modal Pluviómetro base",
                  "done": false
                },
                {
                  "text": "Crear DTOs/Drift + SamplesCubit + Outbox y migrar sample_page.dart desde Map/dynamic",
                  "done": false
                },
                {
                  "text": "Enlazar endpoints reales y conectar bloque obligatorio de Pluviómetro en F10 (Diario de Encargado)",
                  "done": false
                }
              ],
              "deliverable": "Muestreos y Pluviómetro base operativos y conectados a F10.",
              "refs": [
                "agrogenil-app/lib/views/pages/samples_page.dart",
                "agrogenil-app/lib/views/pages/sample_page.dart"
              ],
              "dependencies": [
                "back-app-samples",
                "app-f5-f10"
              ],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "app-f6-v6-pf",
        "phase": "Fase 6",
        "code": "V6 §2.1.2.3",
        "domain": "Muestreos y Puntos Fijos",
        "name": "Puntos Fijos y Resumen de Muestras (Encargado)",
        "baseline": "No existe en lib/ (❌) · 4 tipos + Resumen 24h/sem/mes/campaña",
        "statusSummary": {
          "views": "❌",
          "models": "❌",
          "store": "❌",
          "linkeds": "❌"
        },
        "cells": {
          "S12": [
            {
              "id": "app-v6pf-s12-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Contrato 4 tipos Puntos Fijos",
              "title": "Definición de contratos para Puntos Fijos y Resumen de Muestras",
              "checklist": [
                {
                  "text": "Especificar esquema de los 4 tipos (Contador Agua m³, Pluviometría, Insectos media 3 días, Otros) + foto y geo",
                  "done": false
                },
                {
                  "text": "Definir endpoint de Resumen agrupado por 24h/semana/mes y campaña",
                  "done": false
                }
              ],
              "deliverable": "Contrato de Puntos Fijos y Resumen cerrado.",
              "refs": [
                "documentation/app/historico_2024_2025/fuentes_md/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6.md"
              ],
              "dependencies": [
                "back-app-samples"
              ],
              "notes": "Foto = fotografía de la lectura/muestra en campo."
            }
          ],
          "S14": [
            {
              "id": "app-v6pf-s14-dev",
              "role": "dev",
              "status": "pending",
              "summary": "UI nueva 4 tipos (geo+foto) + Resumen",
              "title": "Implementación de Puntos Fijos y Resumen de Muestras",
              "checklist": [
                {
                  "text": "Maquetar selector y formularios de Contador Agua, Pluviometría, Insectos y Otros (reutilizando OfflineMap/geo + cámara)",
                  "done": false
                },
                {
                  "text": "Maquetar pantalla Resumen de Muestras (24h, semana, mes y campaña)",
                  "done": false
                },
                {
                  "text": "Ampliar SamplesCubit + Drift + Outbox y conectar endpoints reales",
                  "done": false
                }
              ],
              "deliverable": "Fase 6 100% cerrada.",
              "refs": [],
              "dependencies": [
                "back-app-samples"
              ],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "app-f7-cierre",
        "phase": "Fase 7",
        "code": "F7-Cierre",
        "domain": "Arquitectura y Release",
        "name": "Purga app-2025/, Limpieza DI, QA y Release",
        "baseline": "Pendiente de cierre tras migrar todos los módulos",
        "statusSummary": {
          "views": "—",
          "models": "—",
          "store": "—",
          "linkeds": "—"
        },
        "cells": {
          "S13": [
            {
              "id": "app-f7c-s13-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Checklist purga app-2025/",
              "title": "Auditoría de barrido final de los 4 vectores legacy",
              "checklist": [
                {
                  "text": "Listar entidades, servicios HTTP, cubits y barrels residuales para traslado definitivo a app-2025/",
                  "done": false
                }
              ],
              "deliverable": "Plan determinista de purga Fase 7.",
              "refs": [
                "documentation/app/fases/fase_07_traslado_final_app_2025_cierre.md"
              ],
              "dependencies": [],
              "notes": ""
            }
          ],
          "S14": [
            {
              "id": "app-f7c-s14-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Review purga y DI",
              "title": "Revisión de eliminación de cubits.dart y limpieza de GetIt",
              "checklist": [
                {
                  "text": "Verificar 0 imports a app-2025/ y 0 referencias a HttpService/BaseHttpServices",
                  "done": false
                }
              ],
              "deliverable": "Arquitectura certificada sin deuda legacy.",
              "refs": [],
              "dependencies": [],
              "notes": ""
            },
            {
              "id": "app-f7c-s14-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Purga app-2025/ + DI limpia",
              "title": "Traslado final a app-2025/, extinción de cubits.dart e InjectionContainer limpio",
              "checklist": [
                {
                  "text": "Mover entidades y servicios residuales a app-2025/ y extinguir lib/core/cubits.dart",
                  "done": false
                },
                {
                  "text": "Limpiar injection_container.dart y configurar ConnectionConfig.useApiMocks = false",
                  "done": false
                }
              ],
              "deliverable": "Código fuente limpio de legacy.",
              "refs": [
                "agrogenil-app/lib/core/di/injection_container.dart"
              ],
              "dependencies": [],
              "notes": ""
            }
          ],
          "S15": [
            {
              "id": "app-f7c-s15-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Sign-off arquitectura",
              "title": "Certificación final de arquitectura y aprobación de Release Candidate",
              "checklist": [
                {
                  "text": "Verificar flutter analyze 0 errores/warnings y trazabilidad 100% con swagger_es.yml",
                  "done": false
                }
              ],
              "deliverable": "Aprobación de Release Candidate.",
              "refs": [],
              "dependencies": [],
              "notes": ""
            },
            {
              "id": "app-f7c-s15-qa",
              "role": "qa",
              "status": "pending",
              "summary": "QA E2E Android/iOS + RC",
              "title": "Pruebas integrales offline/online en dispositivo y generación de Release",
              "checklist": [
                {
                  "text": "Pruebas E2E en Android e iOS: modo avión, cola Outbox, conflictos 409, reconexión Reverb y subida de fotos",
                  "done": false
                },
                {
                  "text": "Corrección de defectos de cierre y empaquetado de Release Candidate",
                  "done": false
                }
              ],
              "deliverable": "App Móvil completa lista para despliegue en campo (19/03/2027).",
              "refs": [],
              "dependencies": [],
              "notes": ""
            }
          ]
        }
      }
    ]
  },
  "backend": {
    "env": "backend",
    "title": "Backend (api_2026 — Laravel + Reverb)",
    "subtitle": "Flujo causal AF 02–13, Cultivos Operativos (app_crops), Tickets/Liquidaciones Genéricos y Campo",
    "updatedAt": "2026-12-03",
    "sourceRef": "documentation/crm/analisis_tecnico/estados/estado_backend.md",
    "weeks": [
      {
        "id": "S01",
        "start": "2026-12-07",
        "end": "2026-12-11",
        "label": "07/12",
        "holiday": "08/12 Inmaculada"
      },
      {
        "id": "S02",
        "start": "2026-12-14",
        "end": "2026-12-18",
        "label": "14/12",
        "holiday": null
      },
      {
        "id": "S03",
        "start": "2026-12-21",
        "end": "2026-12-25",
        "label": "21/12",
        "holiday": "25/12 Navidad"
      },
      {
        "id": "S04",
        "start": "2026-12-28",
        "end": "2027-01-01",
        "label": "28/12",
        "holiday": "01/01 Año Nuevo"
      },
      {
        "id": "S05",
        "start": "2027-01-04",
        "end": "2027-01-08",
        "label": "04/01",
        "holiday": "06/01 Reyes"
      },
      {
        "id": "S06",
        "start": "2027-01-11",
        "end": "2027-01-15",
        "label": "11/01",
        "holiday": null
      },
      {
        "id": "S07",
        "start": "2027-01-18",
        "end": "2027-01-22",
        "label": "18/01",
        "holiday": null
      },
      {
        "id": "S08",
        "start": "2027-01-25",
        "end": "2027-01-29",
        "label": "25/01",
        "holiday": null
      },
      {
        "id": "S09",
        "start": "2027-02-01",
        "end": "2027-02-05",
        "label": "01/02",
        "holiday": null
      },
      {
        "id": "S10",
        "start": "2027-02-08",
        "end": "2027-02-12",
        "label": "08/02",
        "holiday": null
      },
      {
        "id": "S11",
        "start": "2027-02-15",
        "end": "2027-02-19",
        "label": "15/02",
        "holiday": null
      },
      {
        "id": "S12",
        "start": "2027-02-22",
        "end": "2027-02-26",
        "label": "22/02",
        "holiday": null
      },
      {
        "id": "S13",
        "start": "2027-03-01",
        "end": "2027-03-05",
        "label": "01/03",
        "holiday": "01/03 Pos. 28F And."
      },
      {
        "id": "S14",
        "start": "2027-03-08",
        "end": "2027-03-12",
        "label": "08/03",
        "holiday": null
      },
      {
        "id": "S15",
        "start": "2027-03-15",
        "end": "2027-03-19",
        "label": "15/03",
        "holiday": null
      }
    ],
    "items": [
      {
        "id": "back-af02-05-gaps",
        "phase": "Bloque A",
        "code": "AF 02 / AF 05",
        "domain": "Núcleo Maestro (Sujetos y SIGPAC)",
        "name": "Cierre de brechas base: ROPO estructurado y Flag ZVN",
        "baseline": "AF 01/04/07/Sync (incl. /sync/catalogs) 100% ✅ · Assets ya es global M:N con end_date ✅ · Faltan ROPO estructurado (AF 02) y flag ZVN (AF 05)",
        "statusSummary": {
          "tablas": "🟡",
          "modulos": "🟡",
          "sync": "✅",
          "estado": "~95%"
        },
        "cells": {
          "S01": [
            {
              "id": "back-af02-05-s01-arch",
              "role": "arch",
              "status": "pending",
              "summary": "DDL + Swagger ROPO (AF 02) y ZVN (AF 05)",
              "title": "Ajustes DBML y Swagger para brechas base sin dependencias analíticas",
              "checklist": [
                {
                  "text": "Definir campos estructurados de validación ROPO en documentos de empleados (AF 02)",
                  "done": false
                },
                {
                  "text": "Añadir flag is_nitrate_vulnerable_zone en LayerParcelCrops (AF 05 / CUE)",
                  "done": false
                }
              ],
              "deliverable": "DBML y swagger_es.yml actualizados para AF 02 y AF 05.",
              "refs": [
                "documentation/contratos/database_schema.dbml",
                "documentation/contratos/swagger_es.yml"
              ],
              "dependencies": [],
              "notes": "Tarifas Cliente (AF 03) pasan al bloque Cultivos Operativos (app_crops) y Amortizaciones (AF 06) al bloque de cierre analítico PYG (S12–S13)."
            },
            {
              "id": "back-af02-05-s01-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Migración ZVN + validación ROPO",
              "title": "Implementación de is_nitrate_vulnerable_zone y validación ROPO",
              "checklist": [
                {
                  "text": "Añadir migración y campo is_nitrate_vulnerable_zone en LayerParcelCrops",
                  "done": false
                },
                {
                  "text": "Implementar estructura y validación de carnet ROPO en documentos de empleados",
                  "done": false
                }
              ],
              "deliverable": "AF 02 y AF 05 cerrados en api_2026.",
              "refs": [
                "api_2026/app/LayerParcelCrops/"
              ],
              "dependencies": [],
              "notes": "Confirmado en código: assets ya es flota global M:N vía project_assets y tiene end_date."
            }
          ]
        }
      },
      {
        "id": "back-af08-tasklogs",
        "phase": "Bloque B",
        "code": "AF 08 (Partes)",
        "domain": "Imputación y Partes Diarios",
        "name": "Módulo WorkerDiaries / TaskLogs y Flujo Portes 104",
        "baseline": "Tablas task_logs* en DBML pero SIN migración en api_2026/database/migrations/ · Prerrequisito directo de App F1, CRM WorkLog y enlace 104 en Tickets",
        "statusSummary": {
          "tablas": "🟡",
          "modulos": "🔴",
          "sync": "🟡",
          "estado": "~45%"
        },
        "cells": {
          "S01": [
            {
              "id": "back-tl-s01-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Validar contrato /app/task-logs + 104",
              "title": "Congelación de especificación de partes diarios, idempotencia y portes 104",
              "checklist": [
                {
                  "text": "Validar endpoints POST /api/app/task-logs, GET /pending, GET /{id} y modelo is_fillings (104)",
                  "done": false
                }
              ],
              "deliverable": "Contrato TaskLogs congelado para App (S02–S04), CRM WorkLog y Tickets (S04).",
              "refs": [
                "documentation/contratos/swagger_es.yml",
                "documentation/app/tasks/flujo_y_modelo_imputacion_tareas.md"
              ],
              "dependencies": [],
              "notes": "Adelantado a S01 por ser dependencia raíz de App F1, Validaciones, WorkLog y Portes 104 en Tickets."
            },
            {
              "id": "back-tl-s01-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Migraciones + Módulo TaskLogs / 104 (1/2)",
              "title": "Creación de migraciones y servicio core de WorkerDiaries/TaskLogs",
              "checklist": [
                {
                  "text": "Crear migraciones, modelos y servicios para task_logs y task_log_plots con client_uuid",
                  "done": false
                },
                {
                  "text": "Implementar lógica de portes 104 (is_fillings) y prorrateo proporcional de horas",
                  "done": false
                }
              ],
              "deliverable": "POST /api/app/task-logs y persistencia 104 operativos.",
              "refs": [
                "api_2026/app/Tasks/"
              ],
              "dependencies": [],
              "notes": ""
            }
          ],
          "S02": [
            {
              "id": "back-tl-s02-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Endpoints /pending + consultas CRM + tests (2/2)",
              "title": "Cierre de endpoints TaskLogs, listado CRM WorkLog y tests Feature",
              "checklist": [
                {
                  "text": "Implementar GET /api/app/task-logs/pending, GET /{id}, listado para WorkLog CRM y consulta de portes 104 pendientes",
                  "done": false
                },
                {
                  "text": "Añadir tests Feature de idempotencia, permisos y prorrateo 104",
                  "done": false
                }
              ],
              "deliverable": "Módulo TaskLogs/104 100% listo antes de App S03–S04 y Tickets S04.",
              "refs": [],
              "dependencies": [],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "back-app-crops",
        "phase": "Bloque A",
        "code": "Capa 2 / AF 03",
        "domain": "Cultivos Operativos y Tarifas Cliente",
        "name": "Capa 2 Cultivos Operativos (app_crops) y Tarifas Comerciales de Cliente",
        "baseline": "Capa 1 oficial (crop_types/crop_varieties) ya existe ✅ · Sale de la maquetación tifkets-ventas (Pantalla 0) · Cimiento obligatorio de Tickets, Liquidaciones y Tarifas Cliente",
        "statusSummary": {
          "tablas": "🔴",
          "modulos": "🔴",
          "sync": "—",
          "estado": "0%"
        },
        "cells": {
          "S02": [
            {
              "id": "back-crops-s02-arch",
              "role": "arch",
              "status": "pending",
              "summary": "DDL + Swagger Capa 2 app_crops + Tarifas AF 03",
              "title": "Diseño DBML/Swagger de Cultivos Operativos (5 tablas) y Tarifas Cliente",
              "checklist": [
                {
                  "text": "Formalizar en DBML y swagger_es.yml las 5 tablas de Capa 2: app_crops (settlement_mode, pyg_account_code), app_crop_varieties (herencia + extra_config), app_crop_quality_fields, app_crop_liquidation_categories y app_crop_service_concepts",
                  "done": false
                },
                {
                  "text": "Definir transición app_crop_variety_id (nullable compatible) en layer_parcel_crops y tabla de tarifas comerciales de Cliente vinculada a app_crop_service_concepts",
                  "done": false
                }
              ],
              "deliverable": "Contratos cerrados para Pantalla 0 (/settings/crops) y AF 03 Tarifas Cliente.",
              "refs": [
                "documentation/crm/analisis_tecnico/diseños_pendietes/tifkets-ventas/arquitectura_cultivos_oficiales_vs_operativos.md",
                "documentation/crm/analisis_tecnico/diseños_pendietes/tifkets-ventas/especificacion_diseno_tickets_y_liquidaciones.md"
              ],
              "dependencies": [],
              "notes": "Cero hardcoding por cultivo: hereda códigos oficiales (SIEX/EPPO/UPOV) de Capa 1 (crop_types/crop_varieties)."
            },
            {
              "id": "back-crops-s02-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Migraciones 5 tablas app_crops + CRUD base (1/2)",
              "title": "Implementación de Capa 2 Cultivos Operativos y enlace en layer_parcel_crops",
              "checklist": [
                {
                  "text": "Crear migraciones y modelos de app_crops, app_crop_varieties, app_crop_quality_fields, app_crop_liquidation_categories y app_crop_service_concepts",
                  "done": false
                },
                {
                  "text": "Añadir app_crop_variety_id en layer_parcel_crops manteniendo compatibilidad con variety_id oficial",
                  "done": false
                }
              ],
              "deliverable": "Persistencia de Cultivos Operativos operativa en api_2026.",
              "refs": [
                "api_2026/app/CropTypes/",
                "api_2026/app/CropVarieties/"
              ],
              "dependencies": [],
              "notes": ""
            }
          ],
          "S03": [
            {
              "id": "back-crops-s03-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Endpoints /app-crops + CRUD Tarifas Cliente (2/2)",
              "title": "Cierre CRUD Cultivos Operativos (herencia + overrides) y Tarifas Comerciales Cliente",
              "checklist": [
                {
                  "text": "Implementar endpoints completos de /settings/crops (general, herencia SIEX, análisis 24h, categorías y detalle por variedad con overrides)",
                  "done": false
                },
                {
                  "text": "Implementar CRUD de tarifas comerciales de Cliente parametrizadas contra app_crop_service_concepts (EUR_PER_KG_DIRTY, EUR_PER_KG_CLEAN, PERCENTAGE_DISCOUNT, RANGE_CLASSIFICATION)",
                  "done": false
                }
              ],
              "deliverable": "Capa 2 app_crops y Tarifas Cliente (AF 03) listos para conexión real en CRM S03–S04.",
              "refs": [
                "api_2026/app/CustomerProfiles/"
              ],
              "dependencies": [],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "back-af06-campaign-mgmt",
        "phase": "Bloque A",
        "code": "AF 06 (Camp.)",
        "domain": "Activos y Campañas",
        "name": "Endpoints Base Gestión de Campañas (retirada mocks CRM)",
        "baseline": "Endpoints de gestión de campaña solo existen en mock-registry.ts del CRM (0% en api_2026)",
        "statusSummary": {
          "tablas": "✅",
          "modulos": "🔴",
          "sync": "—",
          "estado": "0%"
        },
        "cells": {
          "S03": [
            {
              "id": "back-camp-s03-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Contrato Swagger gestión campañas CRM",
              "title": "Formalización en swagger_es.yml de los endpoints de gestión operativa de campaña",
              "checklist": [
                {
                  "text": "Especificar POST /api/campaigns/list (global + KPIs), PATCH /campaigns/{id}/toggle-status, GET /campaigns/{id}/parcels y /consumptions",
                  "done": false
                },
                {
                  "text": "Alinear contratos de agregación /work-days, /crews, /tickets y /balance con AF 08, AF 09 y AF 12",
                  "done": false
                }
              ],
              "deliverable": "Contratos de gestión de campaña cerrados en swagger_es.yml.",
              "refs": [
                "laborebox-crm/src/app/services/EndPoints.ts",
                "laborebox-crm/src/app/mockData/mock-registry.ts"
              ],
              "dependencies": [],
              "notes": ""
            },
            {
              "id": "back-camp-s03-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Endpoints /campaigns/list, /toggle-status, /parcels, /consumptions",
              "title": "Implementación de endpoints base de campaña sobre tablas existentes",
              "checklist": [
                {
                  "text": "Implementar POST /api/campaigns/list y PATCH /api/campaigns/{id}/toggle-status",
                  "done": false
                },
                {
                  "text": "Implementar GET /api/campaigns/{id}/parcels y GET /api/campaigns/{id}/consumptions (sobre stock_movements)",
                  "done": false
                }
              ],
              "deliverable": "Base de gestión de campañas operativa en api_2026 para retirar mocks en CRM S04.",
              "refs": [
                "api_2026/app/Campaigns/"
              ],
              "dependencies": [],
              "notes": "/work-days, /crews, /tickets y /balance se conectan al entregar sus módulos."
            }
          ]
        }
      },
      {
        "id": "back-af08-validations",
        "phase": "Bloque B",
        "code": "AF 08 (Valid.)",
        "domain": "Imputación y Partes Diarios",
        "name": "Validaciones de Encargado y Diario del Encargado",
        "baseline": "Sin endpoints de validación, rechazo ni cierre diario en api_2026",
        "statusSummary": {
          "tablas": "🟡",
          "modulos": "🔴",
          "sync": "🔴",
          "estado": "0%"
        },
        "cells": {
          "S03": [
            {
              "id": "back-val-s03-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Contrato Validaciones + Diario Encargado",
              "title": "Diseño de endpoints de validación, rechazo, edición y calendario",
              "checklist": [
                {
                  "text": "Publicar en swagger_es.yml endpoints de calendario de validaciones, validar/forzar, rechazar y editar",
                  "done": false
                },
                {
                  "text": "Definir reglas de inmutabilidad post-validación y auto-validación de tareas del Encargado",
                  "done": false
                }
              ],
              "deliverable": "Contratos F8 y F10 cerrados.",
              "refs": [
                "documentation/contratos/swagger_es.yml"
              ],
              "dependencies": [
                "back-af08-tasklogs"
              ],
              "notes": ""
            }
          ],
          "S04": [
            {
              "id": "back-val-s04-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Endpoints Validaciones + Diario Encargado",
              "title": "Implementación de validación, rechazo y resumen de calendario en api_2026",
              "checklist": [
                {
                  "text": "Implementar transición de estados (DRAFT/SUBMITTED/VALIDATED/REJECTED) y edición de parcela/tarea/subtarea/tiempo",
                  "done": false
                },
                {
                  "text": "Implementar endpoint de resumen de calendario por colores y cómputo mensual + tests Feature",
                  "done": false
                }
              ],
              "deliverable": "Endpoints F8 y F10 listos antes de App S05 y CRM WorkLog S05.",
              "refs": [],
              "dependencies": [
                "back-af08-tasklogs"
              ],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "back-af09-tickets",
        "phase": "Bloque C",
        "code": "AF 09",
        "domain": "Cosecha y Liquidaciones",
        "name": "Motor Genérico de Tickets de Cosecha y Portes 104",
        "baseline": "Sin tablas harvest_tickets ni módulo en api_2026 (0%) · Sale de tifkets-ventas (Pantallas 1–2) · 100% dinámico por app_crops",
        "statusSummary": {
          "tablas": "🔴",
          "modulos": "🔴",
          "sync": "—",
          "estado": "0%"
        },
        "cells": {
          "S04": [
            {
              "id": "back-af09-s04-arch",
              "role": "arch",
              "status": "pending",
              "summary": "DDL + Swagger Motor Genérico harvest_tickets",
              "title": "Diseño DBML/Swagger de Tickets dinámicos (app_crops), Portes 104 y Auditoría 3 años",
              "checklist": [
                {
                  "text": "Diseñar harvest_tickets, valores dinámicos de análisis 24h (app_crop_quality_fields + overrides de app_crop_varieties), desglose por app_crop_liquidation_categories y pivote ticket_task_logs (reparto 104 hasta layer_parcel_crops / entity_id)",
                  "done": false
                },
                {
                  "text": "Definir máquina de estados (PENDIENTE_ANALISIS, LISTO_LIQUIDAR, LIQUIDADO, ANULADO con Soft Delete y motivo obligatorio), historial/auditoría inmutable 3 años y hook de validación de plazo de seguridad",
                  "done": false
                }
              ],
              "deliverable": "Contrato genérico de Tickets cerrado sin hardcoding por cultivo.",
              "refs": [
                "documentation/crm/analisis_tecnico/diseños_pendietes/tifkets-ventas/especificacion_diseno_tickets_y_liquidaciones.md",
                "documentation/crm/analisis_tecnico/diseños_pendietes/tifkets-ventas/arquitectura_cultivos_oficiales_vs_operativos.md"
              ],
              "dependencies": [
                "back-app-crops",
                "back-af08-tasklogs"
              ],
              "notes": "No incluye campo DAT (descartado). El hook de plazo de seguridad se enlaza en real cuando entre Tratamientos en S09."
            },
            {
              "id": "back-af09-s04-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Migraciones + CRUD Genérico HarvestTickets (1/2)",
              "title": "Implementación de persistencia, validación dinámica 24h y máquina de estados",
              "checklist": [
                {
                  "text": "Crear migraciones, modelos y alta/edición de harvest_tickets con validación de campos required según app_crop y override de variedad",
                  "done": false
                },
                {
                  "text": "Implementar Soft Delete (ANULADO con motivo obligatorio) y tabla/registro inmutable de auditoría",
                  "done": false
                }
              ],
              "deliverable": "Core de Tickets genéricos operativo en api_2026.",
              "refs": [],
              "dependencies": [
                "back-app-crops",
                "back-af08-tasklogs"
              ],
              "notes": ""
            }
          ],
          "S05": [
            {
              "id": "back-af09-s05-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Portes 104 + KPIs/filtros + /campaigns/tickets + Export (2/2)",
              "title": "Cierre de enlace Portes 104, totales en tiempo real y exportación Excel/PDF",
              "checklist": [
                {
                  "text": "Implementar vinculación de portes 104 pendientes y reparto determinista de kilos a layer_parcel_crops / administrative_entities",
                  "done": false
                },
                {
                  "text": "Implementar listado global paginado con KPIs/subtotales (Kg Finca, Entrada Sucia, Ticket, Importe), GET /api/campaigns/{id}/tickets y exportación Excel/PDF",
                  "done": false
                }
              ],
              "deliverable": "Motor Genérico de Tickets listo para conectar las vistas ya maquetadas en CRM (S05–S06).",
              "refs": [],
              "dependencies": [
                "back-app-crops",
                "back-af08-tasklogs"
              ],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "back-af08-crewdiary",
        "phase": "Bloque B",
        "code": "AF 08 (Cuadr.)",
        "domain": "Cuadrillas y Asistencia",
        "name": "Diario de Cuadrillas, Externos v2 y CRUD CRM",
        "baseline": "Crews/CrewDaily solo cubre Pasar Lista · Falta Diario de Cuadrillas y cierre",
        "statusSummary": {
          "tablas": "🟡",
          "modulos": "🟡",
          "sync": "🟡",
          "estado": "~40%"
        },
        "cells": {
          "S05": [
            {
              "id": "back-cd-s05-arch",
              "role": "arch",
              "status": "pending",
              "summary": "DDL + Contrato Diario Cuadrillas / Externos v2",
              "title": "Diseño de tablas y endpoints de Diario de Cuadrillas y horas por país",
              "checklist": [
                {
                  "text": "Definir tablas para líneas de tareas de cuadrilla, servicios externos personas/maquinaria y datos diarios",
                  "done": false
                },
                {
                  "text": "Definir validación cruzada con portes 104 y configuración de horas estándar por país/proyecto",
                  "done": false
                }
              ],
              "deliverable": "DBML y swagger_es.yml de Diario de Cuadrillas cerrados.",
              "refs": [
                "documentation/app/historico_2024_2025/02_cuadrillas_y_evolutivo_externos.md"
              ],
              "dependencies": [
                "back-af08-tasklogs"
              ],
              "notes": ""
            },
            {
              "id": "back-cd-s05-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Migraciones + servicios Diario Cuadrillas (1/2)",
              "title": "Implementación de persistencia, cálculo Externos v2 y CRUD CRM",
              "checklist": [
                {
                  "text": "Crear migraciones, modelos y cálculo automático de Servicios Externos Personas desde crew_daily_workers",
                  "done": false
                },
                {
                  "text": "Implementar CRUD completo de Cuadrillas para CRM + horas estándar por país",
                  "done": false
                }
              ],
              "deliverable": "Base de Diario de Cuadrillas y CRUD CRM operativa.",
              "refs": [
                "api_2026/app/Crews/"
              ],
              "dependencies": [
                "back-af08-tasklogs"
              ],
              "notes": ""
            }
          ],
          "S06": [
            {
              "id": "back-cd-s06-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Cierre diario + bloqueo 104 + Sync Reverb (2/2)",
              "title": "Endpoints de cierre/validación de Diario de Cuadrillas y eventos Reverb",
              "checklist": [
                {
                  "text": "Implementar bloqueo de validación si tarea principal es 104 sin portes imputados",
                  "done": false
                },
                {
                  "text": "Emitir eventos changelog/Reverb para App y CRM + tests Feature",
                  "done": false
                }
              ],
              "deliverable": "Diario de Cuadrillas 100% operativo antes de App S06–S07 y CRM S07.",
              "refs": [],
              "dependencies": [
                "back-af08-tasklogs"
              ],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "back-af10-liquidations",
        "phase": "Bloque C",
        "code": "AF 10",
        "domain": "Cosecha y Liquidaciones",
        "name": "Motor Genérico de Liquidaciones y Acierto de Precio",
        "baseline": "Sin tablas liquidations ni módulo en api_2026 (0%) · Sale de tifkets-ventas (Pantallas 3–5) · 100% dinámico por settlement_mode",
        "statusSummary": {
          "tablas": "🔴",
          "modulos": "🔴",
          "sync": "—",
          "estado": "0%"
        },
        "cells": {
          "S06": [
            {
              "id": "back-af10-s06-arch",
              "role": "arch",
              "status": "pending",
              "summary": "DDL + Swagger Liquidaciones Genéricas + Acierto",
              "title": "Diseño de tablas y motor económico por settlement_mode y Acierto de Precio",
              "checklist": [
                {
                  "text": "Definir liquidations, liquidation_tickets, cálculo dinámico por settlement_mode (WEIGHT_DIRECT, OIL_YIELD, CATEGORY_SPLIT) y precio en detalle desde app_crop_liquidation_categories",
                  "done": false
                },
                {
                  "text": "Especificar aplicación automática de servicios de cliente (app_crop_service_concepts), desagrupación al editar ticket liquidado y bloqueo al informar Nº Factura acierto de precio",
                  "done": false
                }
              ],
              "deliverable": "Contrato genérico de Liquidaciones cerrado.",
              "refs": [
                "documentation/crm/analisis_tecnico/diseños_pendietes/tifkets-ventas/especificacion_diseno_tickets_y_liquidaciones.md"
              ],
              "dependencies": [
                "back-af09-tickets",
                "back-app-crops"
              ],
              "notes": ""
            },
            {
              "id": "back-af10-s06-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Migraciones + cálculo settlement_mode + servicios (1/2)",
              "title": "Implementación de agrupación en lote, cálculo dinámico y servicios de cliente",
              "checklist": [
                {
                  "text": "Crear migraciones, modelos y validación de lote (todos los tickets en LISTO_LIQUIDAR y del mismo app_crop)",
                  "done": false
                },
                {
                  "text": "Implementar motor de cálculo por settlement_mode, precio en detalle por categoría y aplicación de conceptos de servicio del cliente",
                  "done": false
                }
              ],
              "deliverable": "Previsualización y alta de liquidaciones operativa.",
              "refs": [],
              "dependencies": [
                "back-af09-tickets",
                "back-app-crops"
              ],
              "notes": ""
            }
          ],
          "S07": [
            {
              "id": "back-af10-s07-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Acierto Precio + desagrupación + auditoría + PDF (2/2)",
              "title": "Implementación de Acierto de Precio, desagrupación, historial inmutable y PDF proforma",
              "checklist": [
                {
                  "text": "Implementar edición/Acierto de Precio con bloqueo automático al informar Nº Factura acierto y desagrupación automática al editar un ticket liquidado",
                  "done": false
                },
                {
                  "text": "Implementar historial/auditoría inmutable y generación de documento PDF proforma + tests Feature",
                  "done": false
                }
              ],
              "deliverable": "Motor Genérico de Liquidaciones 100% operativo para conectar vistas maquetadas en CRM S08.",
              "refs": [],
              "dependencies": [
                "back-af09-tickets"
              ],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "back-app-recipes",
        "phase": "Bloque B",
        "code": "App F17",
        "domain": "Recetas y Tratamientos",
        "name": "Módulo Recetas y Validación Normativa",
        "baseline": "treatment_recipes y task_log_treatments* diseñadas en DBML (sin migración) · Sin módulo Recipes en api_2026",
        "statusSummary": {
          "tablas": "🟡",
          "modulos": "🔴",
          "sync": "🔴",
          "estado": "0%"
        },
        "cells": {
          "S07": [
            {
              "id": "back-rec-s07-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Contrato Recetas sobre treatment_recipes DBML",
              "title": "Alineación de treatment_recipes, tareas internas SIGPAC y validación MAPA/SIEX",
              "checklist": [
                {
                  "text": "Completar esquema treatment_recipes + ingredientes/parcelas en DBML y publicar endpoints en swagger_es.yml con validación de dosis máximas SIEX",
                  "done": false
                }
              ],
              "deliverable": "DBML y Swagger de Recetas cerrados.",
              "refs": [
                "documentation/contratos/database_schema.dbml",
                "api_2026/app/Phytosanitary/"
              ],
              "dependencies": [],
              "notes": ""
            },
            {
              "id": "back-rec-s07-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Migración treatment_recipes + módulo Recipes",
              "title": "Implementación de migraciones y módulo Recipes en api_2026",
              "checklist": [
                {
                  "text": "Crear migraciones para treatment_recipes y tablas hijas + CRUD de recetas, duplicación (Utilizar receta) y validación normativa",
                  "done": false
                },
                {
                  "text": "Generar automáticamente tareas internas de tratamiento por parcela/recinto SIGPAC al confirmar receta",
                  "done": false
                }
              ],
              "deliverable": "Endpoints de Recetas listos antes de App S09.",
              "refs": [],
              "dependencies": [],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "back-app-treatments",
        "phase": "Bloque B",
        "code": "App F2/F14/F18",
        "domain": "Recetas y Tratamientos",
        "name": "Módulo Tratamientos (Asignación, Aplicación, Cierre y Plazo Seguridad)",
        "baseline": "Sin módulo Treatments en api_2026 · Al cerrarse activa en real el bloqueo de plazo de seguridad en Tickets",
        "statusSummary": {
          "tablas": "🟡",
          "modulos": "🔴",
          "sync": "🔴",
          "estado": "0%"
        },
        "cells": {
          "S08": [
            {
              "id": "back-tr-s08-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Contrato Tratamientos (Asig./Apl./Cierre)",
              "title": "Especificación de ciclo completo de Tratamientos y regularización de stock",
              "checklist": [
                {
                  "text": "Definir endpoints de asignación a tractoristas elegibles, aplicación en campo, FIN/Forzar/Reabrir y borradores Diario de Campo",
                  "done": false
                }
              ],
              "deliverable": "Contrato completo de Tratamientos cerrado.",
              "refs": [],
              "dependencies": [
                "back-app-recipes"
              ],
              "notes": ""
            },
            {
              "id": "back-tr-s08-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Asignación + Aplicación + descuento stock (1/2)",
              "title": "Implementación de asignación a tractoristas y ejecución de tratamientos",
              "checklist": [
                {
                  "text": "Implementar elegibilidad de tractoristas con documentación en regla + auto-asignación grupo 5",
                  "done": false
                },
                {
                  "text": "Implementar partes de aplicación (cubas, ha/% por parcela) con descuento automático y regularización con obs. en WarehouseStocks",
                  "done": false
                }
              ],
              "deliverable": "Endpoints de asignación y aplicación listos antes de App S09–S10.",
              "refs": [],
              "dependencies": [
                "back-app-recipes"
              ],
              "notes": ""
            }
          ],
          "S09": [
            {
              "id": "back-tr-s09-dev",
              "role": "dev",
              "status": "pending",
              "summary": "FIN/Forzar/Reabrir + Diario Campo + Hook Plazo Seguridad (2/2)",
              "title": "Cierre de Tratamientos, borradores Diario de Campo y enlace real de Plazo de Seguridad en Tickets",
              "checklist": [
                {
                  "text": "Implementar FIN TRATAMIENTO, Forzar finalización (generando partes faltantes) y Reapertura",
                  "done": false
                },
                {
                  "text": "Implementar consulta de borradores de Diario de Campo con alerta de periodo vencido",
                  "done": false
                },
                {
                  "text": "Conectar en real el hook de validación de plazo de seguridad fitosanitario en HarvestTickets (alerta bloqueante si algún porte 104 viene de parcela con plazo activo)",
                  "done": false
                }
              ],
              "deliverable": "Módulo Tratamientos 100% operativo + plazo de seguridad activo en Tickets.",
              "refs": [],
              "dependencies": [
                "back-af09-tickets"
              ],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "back-af11-incidents",
        "phase": "Bloque C",
        "code": "AF 11",
        "domain": "Facturación e Incidencias",
        "name": "Módulos Invoices (Facturas) e Incidents (Incidencias)",
        "baseline": "DeliveryNotes y Roles ✅ · Sin tablas ni módulos invoices ni incidents (~40%)",
        "statusSummary": {
          "tablas": "🟡",
          "modulos": "🟡",
          "sync": "🔴",
          "estado": "~40%"
        },
        "cells": {
          "S09": [
            {
              "id": "back-af11-s09-arch",
              "role": "arch",
              "status": "pending",
              "summary": "DDL + Contrato Invoices e Incidents",
              "title": "Diseño DBML/Swagger de Facturación (conciliación albaranes) e Incidencias",
              "checklist": [
                {
                  "text": "Definir tablas invoices, invoice_delivery_notes y endpoints de conciliación albarán-factura",
                  "done": false
                },
                {
                  "text": "Definir tablas incidents, incident_comments e imputación de coste a centro de coste (para App F3 y CRM)",
                  "done": false
                }
              ],
              "deliverable": "Contratos AF 11 cerrados.",
              "refs": [],
              "dependencies": [],
              "notes": ""
            }
          ],
          "S10": [
            {
              "id": "back-af11-s10-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Módulo Incidents + Módulo Invoices",
              "title": "Implementación de Incidencias (App+CRM) y Facturación en api_2026",
              "checklist": [
                {
                  "text": "Implementar CRUD/cierre/comentarios/fotos de Incidents para desbloquear CRM S10–S11 y App F3 (S12)",
                  "done": false
                },
                {
                  "text": "Implementar Invoices con agrupación y conciliación de delivery_notes de proveedores",
                  "done": false
                }
              ],
              "deliverable": "AF 11 operativo en api_2026 antes de CRM S10–S11 y App S12.",
              "refs": [],
              "dependencies": [],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "back-app-irrigations",
        "phase": "Bloque C",
        "code": "App F15",
        "domain": "Riego y Fertirrigación",
        "name": "Módulo Operativo de Riego y Fertirrigación",
        "baseline": "Capa LayerParcelIrrigations (con columnas de caudal flow) ✅ · Sin partes diarios de riego en api_2026",
        "statusSummary": {
          "tablas": "🟡",
          "modulos": "🔴",
          "sync": "🔴",
          "estado": "0%"
        },
        "cells": {
          "S10": [
            {
              "id": "back-irr-s10-arch",
              "role": "arch",
              "status": "pending",
              "summary": "DDL + Contrato irrigation_logs",
              "title": "Diseño de partes operativos de riego (bomba m³/h + abono + stock)",
              "checklist": [
                {
                  "text": "Definir tablas irrigation_logs, irrigation_fertilizers y descuento/regularización en WarehouseStocks",
                  "done": false
                }
              ],
              "deliverable": "Contrato operativo de Riego cerrado.",
              "refs": [],
              "dependencies": [],
              "notes": ""
            }
          ],
          "S11": [
            {
              "id": "back-irr-s11-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Módulo IrrigationLogs + abono",
              "title": "Implementación de partes de riego y fertirrigación en api_2026",
              "checklist": [
                {
                  "text": "Implementar endpoints de registro acumulativo diario (campaña 1 oct–30 sept), cálculo kg abono y regularización",
                  "done": false
                }
              ],
              "deliverable": "Endpoints de Riego listos antes de App S12–S13.",
              "refs": [],
              "dependencies": [],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "back-app-samples",
        "phase": "Bloque C",
        "code": "App F4 / PF",
        "domain": "Muestreos y Puntos Fijos",
        "name": "Módulo Muestreos, Pluviómetro y Puntos Fijos",
        "baseline": "Sin tablas ni módulos en api_2026 (0%)",
        "statusSummary": {
          "tablas": "🔴",
          "modulos": "🔴",
          "sync": "🔴",
          "estado": "0%"
        },
        "cells": {
          "S11": [
            {
              "id": "back-smp-s11-arch",
              "role": "arch",
              "status": "pending",
              "summary": "DDL + Contrato Muestreos y Puntos Fijos",
              "title": "Diseño de muestreos precosecha, pluviómetro base y 4 tipos de Puntos Fijos",
              "checklist": [
                {
                  "text": "Definir tablas samples, fixed_points, fixed_point_readings y endpoint Resumen (24h/sem/mes/campaña)",
                  "done": false
                }
              ],
              "deliverable": "Contratos F4 y Puntos Fijos cerrados.",
              "refs": [],
              "dependencies": [],
              "notes": ""
            }
          ],
          "S12": [
            {
              "id": "back-smp-s12-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Módulo Samples + Pluviómetro + Puntos Fijos",
              "title": "Implementación de Muestreos, Pluviómetro y Puntos Fijos en api_2026",
              "checklist": [
                {
                  "text": "Implementar endpoints de muestreos y pluviómetro base acumulativo (máx. 99 mm)",
                  "done": false
                },
                {
                  "text": "Implementar los 4 tipos de Puntos Fijos (Agua m³, Pluviometría, Insectos media 3 días, Otros) y Resumen",
                  "done": false
                }
              ],
              "deliverable": "Endpoints listos antes de App S13–S14.",
              "refs": [],
              "dependencies": [],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "back-af12-pyg-cue",
        "phase": "Bloque D",
        "code": "AF 12 / AF 06",
        "domain": "Cierre Analítico (PYG, Amortizaciones) y CUE/SIEX",
        "name": "Modelo Imputación PYG, Amortizaciones (AF 06), Config País y Cuaderno SIEX",
        "baseline": "Users/Tasks y modelo AssetAmortization existen 🟡 · Sin modelo de cierre/imputación PYG, rutas de amortización ni exportador SIEX (~35%)",
        "statusSummary": {
          "tablas": "🟡",
          "modulos": "🟡",
          "sync": "—",
          "estado": "~35%"
        },
        "cells": {
          "S12": [
            {
              "id": "back-af12-s12-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Modelo Imputación/Cierre PYG + Amortizaciones + SIEX",
              "title": "Arquitectura de imputación analítica PYG, cierre de Amortizaciones y Cuaderno de Campo",
              "checklist": [
                {
                  "text": "Definir modelo de imputación y cierre analítico PYG (costes mano de obra, maquinaria/amortizaciones por horas reales, insumos, incidencias e ingresos liquidados agrupados por app_crops vía Portes 104)",
                  "done": false
                },
                {
                  "text": "Cerrar contrato definitivo de /api/assets/{assetId}/amortizations* y /amortization-summary alineado al cierre analítico",
                  "done": false
                },
                {
                  "text": "Especificar Config Económica/País y estructura de exportador SIEX/SGA (leyendo códigos oficiales heredados de Capa 1 crop_types/crop_varieties) + audit_log CUE",
                  "done": false
                }
              ],
              "deliverable": "Diseño de cierre analítico (PYG + Amortizaciones) y Cuaderno SIEX cerrado.",
              "refs": [
                "api_2026/app/Assets/Asset/Models/AssetAmortization.php",
                "documentation/crm/analisis_tecnico/diseños_pendietes/tifkets-ventas/arquitectura_cultivos_oficiales_vs_operativos.md"
              ],
              "dependencies": [
                "back-af10-liquidations",
                "back-af11-incidents",
                "back-app-crops"
              ],
              "notes": "Amortizaciones (AF 06) entra aquí por causalidad: depende del modelo de imputación y cierre de costes."
            }
          ],
          "S13": [
            {
              "id": "back-af12-s13-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Motor PYG + Controlador Amortizaciones + Config País (1/2)",
              "title": "Implementación de motor PYG, rutas de Amortizaciones (AF 06) y Config Económica/País",
              "checklist": [
                {
                  "text": "Implementar endpoints analíticos de PYG global y GET /api/campaigns/{id}/balance (agrupación por app_crops, finca, parcela y Entidad Administrativa)",
                  "done": false
                },
                {
                  "text": "Crear controlador y rutas de Amortizaciones (/api/assets/{assetId}/amortizations*, /amortization-summary) sobre AssetAmortization acopladas al modelo de imputación",
                  "done": false
                },
                {
                  "text": "Implementar Config Económica/País (horas estándar y cuentas PYG por país)",
                  "done": false
                }
              ],
              "deliverable": "PYG, Amortizaciones y Config País operativos para CRM S13–S14.",
              "refs": [
                "api_2026/app/Assets/"
              ],
              "dependencies": [
                "back-af10-liquidations",
                "back-af11-incidents"
              ],
              "notes": ""
            }
          ],
          "S14": [
            {
              "id": "back-af12-s14-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Exportador Cuaderno SIEX/SGA + audit_log CUE (2/2)",
              "title": "Implementación de Cuaderno de Campo oficial (Capa 1 SIEX/EPPO) y trazabilidad CUE",
              "checklist": [
                {
                  "text": "Implementar audit_log CUE y exportación oficial de Cuaderno de Campo (SIEX/SGA) leyendo códigos oficiales heredados desde crop_types/crop_varieties",
                  "done": false
                }
              ],
              "deliverable": "AF 12 completo en api_2026.",
              "refs": [],
              "dependencies": [
                "back-app-treatments",
                "back-app-crops"
              ],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "back-af13-ett",
        "phase": "Bloque D",
        "code": "AF 13",
        "domain": "Alta Masiva ETT",
        "name": "Portal / Bandeja de Validación RRHH para ETTs",
        "baseline": "Base subjects/Workers quick-create ✅ · Sin bandeja dedicada ETT (~50%)",
        "statusSummary": {
          "tablas": "🟡",
          "modulos": "🟡",
          "sync": "—",
          "estado": "~50%"
        },
        "cells": {
          "S13": [
            {
              "id": "back-af13-s13-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Contrato Portal ETT + carga masiva",
              "title": "Definición de endpoints de importación masiva ETT y bandeja PENDING_HR_REVIEW",
              "checklist": [
                {
                  "text": "Especificar importación masiva (CSV/Excel), dedup por DNI y flujo de aprobación/rechazo RRHH",
                  "done": false
                }
              ],
              "deliverable": "Contrato AF 13 cerrado.",
              "refs": [],
              "dependencies": [],
              "notes": ""
            }
          ],
          "S14": [
            {
              "id": "back-af13-s14-dev",
              "role": "dev",
              "status": "pending",
              "summary": "Endpoints importación ETT + bandeja RRHH",
              "title": "Implementación de endpoints de alta masiva ETT y validación RRHH",
              "checklist": [
                {
                  "text": "Implementar importación masiva con Merge & Attach por DNI y bandeja de validación RRHH",
                  "done": false
                }
              ],
              "deliverable": "AF 13 operativo para CRM S14.",
              "refs": [],
              "dependencies": [],
              "notes": ""
            }
          ]
        }
      },
      {
        "id": "back-qa-release",
        "phase": "Cierre",
        "code": "QA-Back",
        "domain": "Arquitectura y Release",
        "name": "Suite E2E, OpenAPI/Swagger final y Estabilización",
        "baseline": "Sync/Reverb base 100% ✅ · Validación final con App y CRM",
        "statusSummary": {
          "tablas": "✅",
          "modulos": "✅",
          "sync": "✅",
          "estado": "Cierre"
        },
        "cells": {
          "S15": [
            {
              "id": "back-qa-s15-arch",
              "role": "arch",
              "status": "pending",
              "summary": "Certificación OpenAPI y DBML",
              "title": "Auditoría final 1:1 entre api_2026, swagger_es.yml y database_schema.dbml",
              "checklist": [
                {
                  "text": "Verificar paridad exacta de contratos y eventos Reverb en todos los módulos",
                  "done": false
                }
              ],
              "deliverable": "Documentación de contratos certificada.",
              "refs": [
                "documentation/contratos/swagger_es.yml",
                "documentation/contratos/database_schema.dbml"
              ],
              "dependencies": [],
              "notes": ""
            },
            {
              "id": "back-qa-s15-qa",
              "role": "qa",
              "status": "pending",
              "summary": "Tests E2E + Carga Sync + Release",
              "title": "Ejecución suite PHPUnit/E2E, pruebas de concurrencia y despliegue",
              "checklist": [
                {
                  "text": "Ejecutar suite completa tests/Feature y e2e-api-tests.sh contra entorno staging",
                  "done": false
                },
                {
                  "text": "Validar pruebas de carga de /app/sync/bootstrap, /delta y Reverb con App y CRM",
                  "done": false
                }
              ],
              "deliverable": "Backend api_2026 listo para producción (19/03/2027).",
              "refs": [
                "api_2026/tests/e2e-api-tests.sh"
              ],
              "dependencies": [],
              "notes": ""
            }
          ]
        }
      }
    ]
  }
};
