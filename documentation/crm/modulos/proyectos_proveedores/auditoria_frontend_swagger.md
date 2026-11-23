# Auditoría de Implementación Frontend — Módulo Proyectos y Proveedores

> **Alcance:** Verificación de la implementación real del dominio Proyectos + Proveedores en el frontend Angular 21, cruce de los DTOs contra el contrato OpenAPI (`swagger_es.yml`) y validación frente a las buenas prácticas definidas en `analisis_tecnico_hoja-ruta.md` (§5).
>
> **Estado:** Informe de auditoría. No implica cambios aplicados.

---

## Fuentes auditadas

| Fuente | Ubicación |
| :--- | :--- |
| Análisis funcional y técnico | `documentation/proyectos_proveedores/analisis_funcional_tecnico_proveedores_proyecto.md` |
| Contrato BE (ClickUp) | `documentation/proyectos_proveedores/clickup-publish.md` |
| Contratos DTO / Signals | `documentation/proyectos_proveedores/dtos-entitysignals.md` |
| Datos de simulación | `documentation/proyectos_proveedores/mockups.md` |
| Diseño de store | `documentation/proyectos_proveedores/store.md` |
| Contrato BE (OpenAPI) | `documentation/swagger_es.yml` — projects `4315-4459`, campañas/fincas/SIGPAC/capas `6177-7713`, contratos `7718-8085`, job-positions `8090-8364`, proveedores `9063-9741` |
| Buenas prácticas | `documentation/analisis_tecnico_hoja-ruta.md` §5 |
| Código frontend | `src/app/dtos/projects/*`, `src/app/dtos/shared/*`, `src/app/core/store/{projects,campaigns,project-providers,app}.store.ts`, `src/app/pages/projects/*`, `src/app/pages/campaigns/*`, `src/app/services/EndPoints.ts`, `src/app/mockData/mock-registry.ts` |

---

## Veredicto

**El dominio Proyectos está implementado y cableado; el dominio Proveedores solo existe como infraestructura sin UI.** Es el caso inverso y complementario al de Activos.

| Dominio | Capa de datos | UI |
| :--- | :---: | :---: |
| **Proyectos** (+ campañas, fincas, SIGPAC, capas) | ✅ Completa | ✅ Cableada (lista, ficha, editor de campaña) |
| **Proveedores** | ✅ Completa | ❌ **No existe** |

Hallazgo de gobernanza: **los 5 documentos de esta carpeta solo especifican el submódulo Proveedores.** Todo el dominio Proyectos — campañas, fincas, parcelas SIGPAC, capas de cultivo y riego, centros de coste, direcciones, asignación de usuarios, logos y estados — **no está definido en estos documentos**, aunque sí está implementado en el código. El código tiene hoy más alcance que su documentación.

---

## 1. Qué hay realmente implementado

| Capa | Estado | Evidencia |
| :--- | :---: | :--- |
| DTOs Proyectos | ✅ 9 ficheros | `src/app/dtos/projects/*`, `src/app/dtos/shared/*` |
| DTOs Proveedores | ✅ 4 ficheros | `src/app/dtos/projects/project-provider*.ts` |
| `ProjectsStore` | ✅ Cableado | `pages/projects/*`, `pages/campaigns/*` |
| `CampaignsStore` | ✅ Cableado | Editor de campaña (4 tabs) |
| `ProjectProvidersStore` | ❌ **Código muerto** | `project-providers.store.ts:45` — nunca inyectado |
| UI Proyectos | ✅ Completa | `projects.routes.ts:4-30`, lista + ficha + editor campaña |
| UI Proveedores | ❌ **No existe** | Sin página, sin ruta, sin tab |
| Mocks | ⚠️ Parciales | Solo `projectProviders*` y `tasksSimpleList` |

**Menú lateral:** Proyectos tiene entrada válida (`sidebar-menu.config.ts:48-53`). **Proveedores tiene entrada pero el enlace está roto** (`:84-89` → `/providers`), y Campañas también (`:66-71` → `/campaigns`). Ambas caen en el wildcard que redirige a login (`app.routes.ts:97-99`).

---

## 2. Cruce DTOs frontend ↔ swagger

### Proveedores — alineación alta

| # | Elemento | Swagger | Frontend | Veredicto |
| :---: | :--- | :--- | :--- | :--- |
| 1 | List item | `ProjectProviderListItemDto` (`3549-3600`) | `project-provider.ts` | ✅ Alineado |
| 2 | Detalle | `ProjectProviderDetailDto` (`3656-3705`), `subject_info` inline | `ProviderSubjectContactInfo` — mismos 5 campos | ✅ Exacto |
| 3 | Tarifa | `ProjectProviderRateDto` (`3602-3654`) | `project-provider-rate.ts` | ✅ Alineado |
| 4 | Create vínculo | `ProjectProviderCreateRequest` (`3707-3725`): `subject_id` + `is_active` + `assigned_at` | idéntico | ✅ |
| 5 | Update vínculo | `ProjectProviderUpdateRequest` (`3727-3733`): solo `is_active` | store envía `{is_active}` literal | ✅ Funcional |
| 6 | Create / Update tarifa | `3735-3765` / `3767-3786` | idénticos (update sin `task_id`) | ✅ |
| 7 | Sujetos disponibles | `ProjectAvailableProviderDto` (`3788-3811`) | `AvailableProviderSubjectDto` | ✅ |
| 8 | Catálogo de tareas | `TaskSimpleListItemDto` con `cost_units[]` | `TaskWithCostsDto` | ✅ |
| 9 | **Listado paginado** | Body inline `{search, is_active, page=1, limit=20}` (`9080-9102`); respuesta `{data[], total, page, limit}` (`9109-9129`) | `api.postList` envía `{page:0, rows, order, withTotals, filters}` y lee `totalRegs` | 🔴 **Contrato de paginación incompatible** |
| 10 | `supplier_type` | `string` (`3584`, `3809`) | `ProviderRelationType \| string` | 🟡 Enum degradado en ambos lados |
| 11 | Path param | `{id}` en detalle (`9303`) vs `{providerId}` en rates (`9527`) | `EndPoints.ts:147-152` | ⚠️ `buildUrl` debe cubrir ambos placeholders |

### Proyectos — alineación alta con dos excepciones

| # | Elemento | Swagger | Frontend | Veredicto |
| :---: | :--- | :--- | :--- | :--- |
| 12 | `Project` | (`631-651`) sin timestamps | `project.ts` añade `created_at` / `updated_at` | 🟡 Menor |
| 13 | DELETE proyecto | **ABSENT en el swagger** | `ProjectsStore.deleteProject` → DELETE `projectDetail`; la lista borra directo vía `ApiService` (`projects-list.component.ts:72-73`) | 🔴 **Endpoint inexistente en el contrato** |
| 14 | `simple-list` de proyectos | **ABSENT** | `loadSimpleProjects()` → POST `projectsList` con pageSize 200 | 🟡 Workaround |
| 15 | `Campaign` | `CampaignDto` (`1469-1501`) | `campaign.ts` | ✅ |
| 16 | `Farm` | `FarmDto` (`1624-1641`), `address: string` | `farm.ts`, `address: string` | ✅ |
| 17 | `SigpacPlot` | (`1672-1702`) | `sigpac-plot.ts` | ✅ |
| 18 | `LayerParcelCrop` | (`1765-1823`) | `layer-parcel-crop.ts` | ✅ |
| 19 | **`LayerParcelIrrigation`** | (`1944-1990`) **sin `irrigation_type`** | `layer-parcel-irrigation.ts:20` → `irrigation_type: string = 'DRIP'` | 🔴 **Campo inventado por el frontend** |
| 20 | `Address` / `GeoPolygon` | (`537-564`) / (`1556-1580`) | `dtos/shared/` | ✅ |

---

## 3. Bugs de integración que rompen

### a) Contrato de paginación de proveedores incompatible

El swagger define un contrato propio para `/api/projects/{projectId}/providers/list`: body `{search, is_active, page, limit}` con `page` por defecto **1**, y respuesta `{data[], total, page, limit}`.

El frontend usa el estándar interno `api.postList`, que envía `{page, rows, search, order, withTotals, filters}` con `page` **0-indexado** y lee `totalRegs`. La lectura del total salva el caso por el fallback `totalRegs ?? total`, pero **el offset de página y el tamaño (`rows` vs `limit`) no coinciden** → paginación desplazada y tamaño de página ignorado.

El mock devuelve **ambos** campos (`totalRegs` y `total`, `mock-registry.ts:204-209`), por lo que **el mock oculta el desajuste**.

### b) El borrado de proyecto apunta a un endpoint no documentado

`ProjectsStore.deleteProject` y el botón de borrado del listado ejecutan `DELETE` contra `projectDetail`, pero el swagger **no define DELETE para `/api/projects/{id}`** (`4381-4459` cubre solo GET y PATCH).

### c) `irrigation_type` inventado en parcelas de riego

El frontend envía `irrigation_type` con valor por defecto `'DRIP'` a endpoints cuyo schema (`LayerParcelIrrigationDto`, `CreateLayerParcelIrrigationRequest`) **no contempla ese campo**. Además, `'DRIP'` no pertenece a ningún enum del contrato: los valores documentados de riego son `IRRIGATED` / `RAINFED`, y solo aplican a parcelas de cultivo.

### d) El POST de parcela SIGPAC apunta a la URL equivocada

`CampaignsStore.createSigpacPlot` hace `POST` contra `campaignSigpacPlots` (`campaigns.store.ts:417`), pero en `EndPoints.ts` esa clave es un **GET** (`:102`); el POST documentado corresponde a `sigpacPlots = '/api/sigpac-plots'` (`:103`).

### e) Off-by-one en la sucesión de tarifas

La regla de negocio es explícita: al crear una tarifa nueva se cierra la anterior con `end_date = start_date_nueva − 1 día` (`analisis_funcional...:142`, `:558`, `:755`; `clickup-publish.md:61`). Tanto el store (`project-providers.store.ts:249-254`) como el mock (`mock-registry.ts:330`) aplican `end_date = start_date` **sin restar el día** → solape de un día entre tarifas consecutivas.

Esto no es cosmético: la tarifa del parte diario se resuelve buscando la vigencia que contiene la fecha del parte (`:143`). Con un solape, dos tarifas son válidas el mismo día y el resultado depende del orden de iteración.

### f) Los errores simulados del mock se silencian

`mock-registry.ts:766` y `:858` devuelven `{error: true, message: 'PROJECT_PROVIDER_NOT_FOUND', statusCode: 404}` sin `data`. `api.service.ts:134-148` **no lee la propiedad `error`** del mock y en la rama `else` inserta ese objeto como `data` → se construye un DTO vacío en lugar de propagar el error.

Consecuencia: ni el 404 de proveedor ni el bloqueo de borrado con histórico (`No es posible eliminar el proveedor porque contiene albaranes o imputaciones registradas`, `:553`) se reproducen nunca en desarrollo.

### g) El catálogo de tareas con costes no se mockea

El store llama a `GET tasksSimpleList?withCosts=true` (`project-providers.store.ts:61`), pero `getMockEndpoint` compara el **path completo incluyendo la query string** (`api.service.ts:66-102`) → no hay coincidencia exacta ni por plantilla. La rama `withCosts` del mock (`mock-registry.ts:630-645`) es **inalcanzable desde ese flujo**, y la petición golpea la API real.

### h) `timezone` se recalcula siempre

`project.ts:35,41,76,81` sobrescribe cualquier `timezone` enviado por el usuario derivándolo del país de la dirección (`PT → Europe/Lisbon`, resto → `Europe/Madrid`). El campo se muestra en el listado pero **no es editable en la práctica**.

### i) Mocks ausentes para el dominio Proyectos

El registro de mocks solo cubre `projectProviders*`, `tasksSimpleList` y el dominio Assets. **No están mockeados** `projects`, `projectsList`, `projectDetail`, `campaigns`, `campaignDetail`, `campaignFarms`, `campaignSigpacPlots`, `sigpacPlots`, `cropParcels`, `irrigationParcels`, `projectCampaignsList` ni `projectCampaignBases` → todas esas pantallas golpean la API real (`API_URL: 'http://localhost'`).

---

## 4. Cumplimiento del estándar §5 de la hoja de ruta

| Regla | Estado |
| :--- | :--- |
| §5.1 Headers `Authorization` + `LANG` | ✅ `core/interceptors/auth.interceptor.ts:27-40` |
| §5.3 Envelope `error/message/data/totalRegs` | ⚠️ Projects/campañas/fincas/SIGPAC/capas **sí** usan `allOf $ref BaseResponse`. **Proveedores y contratos usan envelope inline**, y el listado de proveedores **nunca devuelve `totalRegs`** (usa `total`/`page`/`limit`) |
| §5.4 `ListRequest` (page/rows/search/order/filters/withTotals) | ✅ En `/api/projects/list` y campañas. ❌ **NO en `/api/projects/{projectId}/providers/list`** — violación directa del estándar |
| §5.5 `{controlador}/simple-list/{type?}` | ✅ En crops/type, crops/variety, job-positions, campaigns, assets, tasks. ❌ **Ausente** para projects, farms, sigpac-plots, crop-parcels, irrigation-parcels, contracts. Proveedores lo sustituye por `available-subjects` |
| §5.6 Files polimórfico | ⚠️ `FileOwnerType` incluye `project`, pero el logo del proyecto viaja como **Base64 inline** en `Project.logo` / `UpdateProjectRequest.logo`, no vía `POST /api/files/upload` |
| Retorno de ID en creación | ⚠️ Inconsistente: respuestas inline `{id}` en crops y varios mutaciones, con envoltorio en otros |
| Éxito HTTP 200 | ⚠️ **201** en `crops/type`, `crops/variety`, `projects/.../providers` y `.../providers/.../rates`. Inconsistente con §5.2 |

---

## 5. Deuda en la documentación

Los 5 documentos se contradicen entre sí (25 incoherencias detectadas). Las de mayor impacto:

1. **Dos versiones incompatibles de `ProjectProvider`:** `analisis_funcional_tecnico...:244-249` usa `tax_code` / `service_type` + solo `rates`; `dtos-entitysignals.md:156-168` usa `tax_id` / `supplier_type` + `tradename`, `assigned_at`, `updated_at`, `subject_info`. **El código siguió `dtos-entitysignals.md`** — decisión correcta, coincide con el swagger.
2. **`_mappings.rates` contradictorio:** escalar `{ rates: ProjectProviderRate }` (`:258`, `:294`) vs array `[Clase]` (`dtos-entitysignals.md:173`, `:211`). **El código siguió el array** — correcto, coincide con `rates[]` del swagger.
3. **Tres contratos distintos para el listado:** `{page, rows, search, order, withTotals}` (`:379-386`) vs `{search, is_active, page, limit}` (`clickup:184-191`) vs el mock (`page, rows ?? pageSize, search, is_active` + `withTotals`). **El swagger confirma que la versión correcta es la de ClickUp** (`page`/`limit`) y el store implementó la de `:379` → aquí el código eligió la variante equivocada.
4. **`KM` no existe en `CostUnit`** (`:602`, `clickup:60` — valores `HOUR, KG, UNIT, TREES, HECTARE, METER`) pero el diseño exige `€/km` (`:102`), `:164` cita `price_km` y `:465` da `cost_units: ["KM","KG","HOUR"]`. **Conflicto sin resolver.**
5. **Endpoint de catálogo de tareas con tres formas:** `GET /api/tasks/rates-catalog` (`:441`), `GET /api/tasks/simple-list?withCosts=` (`clickup:113`), y `EndPoints.tasksSimpleList` usado por el store. El swagger respalda la segunda.
6. **`assigned_at` con doble fuente:** default `CURRENT_TIMESTAMP` en BD (`:626`) pero enviado por el cliente en el create (`dtos-entitysignals.md:360`).
7. **Envolvente de listado contradictorio:** `{error, message, totalRegs, data}` (`:361-367`) vs `{error, message, total, page, limit, data}` (`clickup:197-202`). El swagger respalda la segunda.
8. **Nombres de DTO divergentes:** `SubjectSimpleDto {id,name,tax_code,service_type}` (`:424-434`) vs `AvailableProviderSubjectDto {id,name,tradename,tax_id,supplier_type}`.
9. **Nombres de constraints FK distintos** entre `:731-741` y `clickup:44-45`.

### Alcance no documentado

Ninguno de los 5 documentos describe: wizard multi-paso de proyecto, campañas, fincas, SIGPAC, capas de cultivo/riego, centros de coste, direcciones, asignación de usuarios, logos ni estados de proyecto. Solo hay menciones incidentales de las pestañas de la ficha (`:47`) y de la tabla `projects` (`:597`, `:695-698`). **Todo lo que hay implementado en `pages/campaigns/` carece de especificación en esta carpeta.**

---

## 6. Código muerto detectado

| Elemento | Evidencia |
| :--- | :--- |
| `ProjectProvidersStore` completo | `project-providers.store.ts:45` — nunca inyectado |
| `selectedRate` / `editorRate` del estado | `:43-44`, `:57-58` — nunca leídos ni asignados |
| `ProjectWizardComponent` | Sin ruta ni import; `/projects/new` apunta a `ProjectDetailComponent` (`projects.routes.ts:12`) |
| `ProjectsStore.deleteProject` / `clearWizard` | El listado borra vía `ApiService` directo (`projects-list.component.ts:72-73`) |
| `CampaignsStore.persistEditor` | Nadie escribe la clave IndexedDB que `onInit` (`:693-720`) intenta hidratar → autosave muerto |
| `CampaignsStore.submitCampaignEditor` | Solo aparece en specs (`campaign-editor.component.spec.ts:34`) |
| `CampaignsStore.availableTasks` | Mapea `{id,name}` → `{id,concept}` (`:199-203`); sin consumidor |
| Tab `recursos` de la ficha de proyecto | Markup estático "Vista Maqueta" con datos fijos (`project-detail.component.html:58-77`) |
| Enlaces de menú `/providers` y `/campaigns` | `sidebar-menu.config.ts:69`, `:87` — sin ruta registrada |

---

## 7. Desviaciones del swagger respecto al estándar

Hallazgos que afectan al contrato, no al frontend:

- **Paginación propia en proveedores**: `page` default `1` + `limit` + `total`/`page`/`limit` en la respuesta, en lugar de `ListRequest` (`page` default `0`, `rows`) y `totalRegs` (§5.4).
- **Envelopes inline** en todos los endpoints de proveedores, contratos y mutaciones de proyectos, en vez de `allOf $ref BaseResponse`.
- `supplier_type` tipado como `string` en `ProjectProviderListItemDto` y `ProjectAvailableProviderDto` pese a existir el enum `ProviderRelationType` (`2343-2348`).
- **Sin `/api/providers` raíz**: el proveedor es un `Subject` con rol `PROVIDER` + `SupplierProfile` + el pivote `project_providers`. No hay DELETE de proyecto, ni `/api/projects/simple-list`, ni listado raíz de contratos, ni listado raíz de fincas o SIGPAC.
- **List vs detalle de proveedor desalineados**: la lista es plana (`name`, `tradename`, `tax_id`, `supplier_type`, `rates_count`); el detalle anida `subject_info` inline y **no expone** `supplier_type` ni `rates_count`.
- **Path param del mismo vínculo con dos nombres**: `{id}` (detalle) vs `{providerId}` (rates).
- **Mismo concepto con tipos distintos**: `FarmDto.address` es `string` mientras `Project.address` y `Subject.address` son `$ref Address`.
- **Schemas huérfanos**: `FarmSimpleListItem` (`1614`) y `EntityShare` (`1600`) definidos y nunca referenciados.
- **`layer_type` ABSENT** en todo el fichero pese a ser el discriminante de capa que describe la hoja de ruta (§6.3.1.F).
- **No existe entidad `CostCenter`**: solo `cost_center_name: string` libre (`1784`, `1966`), sin `cost_center_id`, mientras el contrato referencia `layer_parcel_crop_id` (`2433`).
- **404 incoherentes**: `GET /api/campaigns/{id}` devuelve `ValidationError` como 404 (`6240`); los 404 de contratos no tienen body (`7850`, `7896`).
- **`CreateContractRequest.rates` reutiliza `ContractRateDto`** (`2608`) — con campos de servidor (`id`, `contract_id`, `created_at`) — existiendo `CreateContractRateRequest`.
- `prices` es `additionalProperties: number` sin `$ref CostUnit` (`3642`, `3757`): no se valida contra `TaskDto.cost_units[]`.

---

## 8. Orden de trabajo recomendado

1. **Alinear la paginación de proveedores** con §5.4, o formalizar la excepción en el estándar. Es el desajuste de mayor impacto y hoy está enmascarado por el mock.
2. **Cerrar los desajustes de contrato:** DELETE de proyecto inexistente, `irrigation_type` inventado en parcelas de riego, y POST de SIGPAC apuntando a la URL errónea.
3. **Reparar la capa de mocks:** que propague la propiedad `error`, que `getMockEndpoint` ignore la query string, y añadir handlers para projects/campaigns/farms/SIGPAC/parcelas. Mientras los mocks cuenten otra historia, se seguirán obteniendo verdes falsos.
4. **Corregir el off-by-one del `end_date`** en la sucesión de tarifas — afecta a la resolución de la tarifa del parte diario.
5. **Decidir el conflicto `KM`**: añadirlo a `CostUnit` o eliminarlo del diseño y del ejemplo de catálogo.
6. **Reescribir `analisis_funcional_tecnico_proveedores_proyecto.md`** desde `dtos-entitysignals.md`, y **documentar el alcance real de Proyectos** (campañas, fincas, SIGPAC, capas), que hoy no vive en ninguna especificación.
7. **Construir la UI de Proveedores** (pestaña en la ficha de proyecto) y **reparar los enlaces de menú** `/providers` y `/campaigns`.

---

## Propuesta de corrección (Revisada):

A continuación se detalla la propuesta técnica revisada que subsana todas las observaciones de la auditoría y los puntos señalados en la revisión de Proveedores en Proyecto:

---

### 0. Prerrequisito — Corrección en la capa compartida (`ApiService` + `ApiResponse`)

> **Va primero y es obligatorio.** La paginación de §2 y las ramas de error de §3 no funcionan sin esto.
> **No es "fuera de alcance": es la causa de que §3.a llevara cuatro iteraciones sin resolverse.** Aplicar §2 sin §0 deja el bug intacto.

#### 0.1 `src/app/dtos/core/api-response.dto.ts` — leer también `total`

El constructor solo recoge `data.totalRegs` (`api-response.dto.ts:25`). Los endpoints de proveedores del swagger devuelven `total`, no `totalRegs`. Con esta línea, el total deja de perderse en **todos** los endpoints afectados (proveedores, contratos y cualquier otro que use `total`).

```diff
       this.throwError = data.throwError;
-      this.totalRegs = data.totalRegs ?? null;
+      this.totalRegs = data.totalRegs ?? data.total ?? null;
```

> **Caso ambiguo detectado — `/api/subjects/list`:** está registrado dos veces, y la precedencia decide cuál gana. Hoy responde la ruta genérica (`routes/api.php:20` gana a `Subjects/.../Routes/api.php:7`) y devuelve `totalRegs`; el swagger y `SubjectController.php:70` dicen `total`. Con §0.1 funciona en los dos escenarios y nunca rompe, pero **hay que decidir el contrato** antes de tocar `subjects.store.ts:47`.

#### 0.2 `src/app/services/api.service.ts` — `request` debe ser público

`request` está declarado `private` (`api.service.ts:107`). El `loadProviders` de §2 lo invoca. Basta con quitar el modificador:

```diff
-  private async request<T>(method: HttpMethod, options: ApiRequestOptions, constructorT?: new (data: any) => any, isRetry = false): Promise<ApiResponse<T>> {
+  /**
+   * MÉTODO CENTRAL: Gestiona la petición, reintentos y refresco de token.
+   * Público para los stores que necesitan un contrato de paginación distinto de
+   * ListRequest (p. ej. page/limit/total) y deben leer el envoltorio completo.
+   */
+  async request<T>(method: HttpMethod, options: ApiRequestOptions, constructorT?: new (data: any) => any, isRetry = false): Promise<ApiResponse<T>> {
```

> **Alternativa más conservadora:** mantener `request` privado y añadir un método público `postPaged<T>(options, event)` que arme `{page: event.page + 1, limit: event.pageSize, search, ...}` y devuelva `{data, total}`. Cualquiera de las dos sirve; lo que no sirve es invocar un método privado.

> **Alcance real de este cambio:** hoy `request()` **no tiene ningún consumidor externo** — solo se invoca internamente desde `get/post/put/patch/delete/postList`. §0.2 no arregla nada por sí solo: es el prerrequisito para que el `loadProviders` de §2 pueda existir. Y **no corrige el desfase de paginación** (offset 0-indexado y `rows` vs `limit`): eso lo resuelve §2.

#### 0.3 `src/app/services/api.service.ts` — propagar `error` y `total` desde el mock

Hoy la rama de mock fuerza `error: false` y descarta `rawMockResponse.total` (`api.service.ts:134-148`). Los handlers de §3 devuelven `{error: true, message: '...NOT_FOUND', statusCode: 404}`, que acaba como `data` de una respuesta **exitosa**.

> **Alcance: esto NO es solo cosa de desarrollo.** La interceptación de mocks en `api.service.ts:113-118` **no tiene guard de `environment`**: se aplica también en producción. Un endpoint mockeado responde desde `MOCK_DATA_REGISTRY` siempre, en cualquier build. Por eso §0.3 afecta al comportamiento real, no solo al simulador.

> **Métodos cuyo resultado cambia** (de "DTO vacío pero truthy" a `null` tras el `throw`): `assets.store.ts:93-118`, `:175-204`, `:359-375`; `project-providers.store.ts:148-173`, `:309-325`. Todos están dentro de `try/catch`, así que degradan a `null` — pero conviene revisar que ningún `catch` deje estado sucio.

```diff
-          let wrapped: ApiResponse<T>;
-          if (rawMockResponse && typeof rawMockResponse === 'object' && 'data' in rawMockResponse) {
-            wrapped = new ApiResponse<T>({
-              error: false,
-              message: 'SUCCESS',
-              data: rawMockResponse.data,
-              totalRegs: rawMockResponse.totalRegs
-            }, constructorT);
-          } else {
-            wrapped = new ApiResponse<T>({
-              error: false,
-              message: 'SUCCESS',
-              data: rawMockResponse
-            }, constructorT);
-          }
-
-          // Simular latencia de red (150ms)
-          await new Promise(resolve => setTimeout(resolve, 150));
-          return wrapped;
+          const isMockError = !!rawMockResponse?.error;
+          let wrapped: ApiResponse<T>;
+          if (rawMockResponse && typeof rawMockResponse === 'object' && 'data' in rawMockResponse) {
+            wrapped = new ApiResponse<T>({
+              error: rawMockResponse.error ?? false,
+              message: rawMockResponse.message ?? 'SUCCESS',
+              data: rawMockResponse.data,
+              totalRegs: rawMockResponse.totalRegs ?? rawMockResponse.total
+            }, constructorT);
+          } else {
+            wrapped = new ApiResponse<T>({
+              error: isMockError,
+              message: rawMockResponse?.message ?? 'SUCCESS',
+              data: isMockError ? null : rawMockResponse
+            }, constructorT);
+          }
+
+          // Simular latencia de red (150ms)
+          await new Promise(resolve => setTimeout(resolve, 150));
+
+          // Propaga el error simulado. El catch de request() ya lo relanza
+          // (ver `if (error instanceof ApiResponse) throw error`).
+          if (wrapped.error) throw wrapped;
+          return wrapped;
```

#### 0.4 `src/app/services/api.service.ts` — query embebida en la URL: hay que **matchearla y pasarla**

`loadTasksWithCosts()` llama a `/api/tasks/simple-list?withCosts=true` (`project-providers.store.ts:61`) con la query **dentro** de la URL, no en `queryParams`.

Quitar la query para el match es **necesario pero no suficiente**. Los handlers leen `queryParams` (`mock-registry.ts:631`), y `api.get({ url })` no lo envía. Si solo se arregla el match, la petición pasa de *no interceptarse* a *interceptarse con el dato equivocado* — que es peor: un resultado silenciosamente incorrecto en lugar de un fallo visible. Hay que hacer las dos cosas:

```diff
-    let path = urlPath.replace(this.baseUrl, '');
+    // El match va contra el path del endpoint: la query no forma parte de él
+    let path = urlPath.replace(this.baseUrl, '').split('?')[0];
```

```diff
+          // La query puede venir embebida en la URL (?withCosts=true). Se parsea y se
+          // fusiona con la de options para que el handler la reciba en queryParams.
+          const embeddedQuery = Object.fromEntries(
+            new URLSearchParams(url.split('?')[1] ?? '')
+          );
+          const effectiveQueryParams = { ...embeddedQuery, ...(options.queryParams ?? {}) };
+
           let rawMockResponse;
           try {
             rawMockResponse = mockHandler({
               body,
-              queryParams: options.queryParams,
+              queryParams: effectiveQueryParams,
               routeParams,
               method
             });
```

> **Complemento recomendado:** que el store envíe `queryParams: { withCosts: true }` en lugar de embeberlo en la URL (`project-providers.store.ts:61`). Es más limpio. Pero el parseo en la capa protege de una vez a todos los llamadores presentes y futuros.

#### 0.5 Limpieza en el mismo commit — quitar el `total` duplicado de los mocks

Tras §0.1, los handlers que hoy emiten **ambos** campos dejan el `total` redundante: `mock-registry.ts:405-406` y `:693-694`. Dejar solo `totalRegs` evita que dentro de un mes alguien vuelva a "arreglar" un store leyendo `total` a mano.

---

### 1. Corrección de DTOs (`src/app/dtos/projects/`)

#### 1.1 `project-provider.ts` (Modelado estricto con `_mappings` y preservación de `toPatch()`)
```typescript
import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';
import { ProviderRelationType } from '@core/enums';
import { ProviderSubjectContactInfo, ProviderSubjectContactInfoSignal } from './provider-subject-contact-info';
import { ProjectProviderRate, ProjectProviderRateSignal } from './project-provider-rate';

export class ProjectProvider extends BaseDto<ProjectProvider, ProjectProviderSignal> {
  id: number = 0;
  project_id: number = 0;
  subject_id: number = 0;
  name: string = '';
  tradename: string | null = null;
  tax_id: string = '';
  supplier_type: ProviderRelationType = ProviderRelationType.SUBCONTRACT;
  is_active: boolean = true;
  assigned_at: string = '';
  created_at: string = '';
  updated_at: string = '';
  rates_count: number = 0;
  subject_info: ProviderSubjectContactInfo | null = null;
  rates: ProjectProviderRate[] = [];

  constructor(data?: Partial<ProjectProvider> | ProjectProviderSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  protected override get _mappings() {
    return {
      subject_info: ProviderSubjectContactInfo,
      rates: [ProjectProviderRate],
    };
  }

  static fromDto(data: Partial<ProjectProvider> | ProjectProviderSignal): ProjectProvider {
    return new ProjectProvider(data);
  }

  override toSignal(): ProjectProviderSignal {
    return new ProjectProviderSignal(this);
  }
}

export class ProjectProviderSignal extends BaseSignal<ProjectProvider, ProjectProviderSignal> {
  id: WritableSignal<number> = signal(0);
  project_id: WritableSignal<number> = signal(0);
  subject_id: WritableSignal<number> = signal(0);
  name: WritableSignal<string> = signal('');
  tradename: WritableSignal<string | null> = signal(null);
  tax_id: WritableSignal<string> = signal('');
  supplier_type: WritableSignal<ProviderRelationType> = signal(ProviderRelationType.SUBCONTRACT);
  is_active: WritableSignal<boolean> = signal(true);
  assigned_at: WritableSignal<string> = signal('');
  created_at: WritableSignal<string> = signal('');
  updated_at: WritableSignal<string> = signal('');
  rates_count: WritableSignal<number> = signal(0);
  subject_info: WritableSignal<ProviderSubjectContactInfoSignal | null> = signal(null);
  rates: WritableSignal<ProjectProviderRateSignal[]> = signal([]);

  constructor(data?: ProjectProvider | ProjectProviderSignal | Partial<ProjectProvider>) {
    super();
    if (data) this.copyFrom(data);
  }

  protected override get _mappings() {
    return {
      subject_info: ProviderSubjectContactInfoSignal,
      rates: [ProjectProviderRateSignal],
    };
  }

  static fromDto(data: ProjectProvider | ProjectProviderSignal | Partial<ProjectProvider>): ProjectProviderSignal {
    return new ProjectProviderSignal(data);
  }

  override toDto(): ProjectProvider {
    return new ProjectProvider(this);
  }

  /**
   * Excluye campos de servidor y de solo lectura en el PATCH
   */
  override toPatch(): Partial<ProjectProvider> {
    const patch = super.toPatch();
    delete (patch as any).created_at;
    delete (patch as any).updated_at;
    delete (patch as any).subject_info;
    delete (patch as any).rates;
    delete (patch as any).rates_count;
    delete (patch as any).name;
    delete (patch as any).tradename;
    delete (patch as any).tax_id;
    return patch;
  }

  override toSignal(): ProjectProviderSignal {
    return new ProjectProviderSignal(this);
  }
}
```

#### 1.2 `project-provider-rate.ts` (Modelado estricto de `prices` con `CostUnit`)
```typescript
import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';
import { CostUnit } from '@core/enums';

export class ProjectProviderRate extends BaseDto<ProjectProviderRate, ProjectProviderRateSignal> {
  id: number = 0;
  project_provider_id: number = 0;
  task_id: number = 0;
  task_code: string = '';
  task_name: string = '';
  start_date: string = '';
  end_date: string | null = null;
  prices: Partial<Record<CostUnit, number>> = {};
  is_current: boolean = true;
  created_at: string = '';
  updated_at: string = '';

  constructor(data?: Partial<ProjectProviderRate> | ProjectProviderRateSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<ProjectProviderRate> | ProjectProviderRateSignal): ProjectProviderRate {
    return new ProjectProviderRate(data);
  }

  override toSignal(): ProjectProviderRateSignal {
    return new ProjectProviderRateSignal(this);
  }
}

export class ProjectProviderRateSignal extends BaseSignal<ProjectProviderRate, ProjectProviderRateSignal> {
  id: WritableSignal<number> = signal(0);
  project_provider_id: WritableSignal<number> = signal(0);
  task_id: WritableSignal<number> = signal(0);
  task_code: WritableSignal<string> = signal('');
  task_name: WritableSignal<string> = signal('');
  start_date: WritableSignal<string> = signal('');
  end_date: WritableSignal<string | null> = signal(null);
  prices: WritableSignal<Partial<Record<CostUnit, number>>> = signal({});
  is_current: WritableSignal<boolean> = signal(true);
  created_at: WritableSignal<string> = signal('');
  updated_at: WritableSignal<string> = signal('');

  constructor(data?: ProjectProviderRate | ProjectProviderRateSignal | Partial<ProjectProviderRate>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: ProjectProviderRate | ProjectProviderRateSignal | Partial<ProjectProviderRate>): ProjectProviderRateSignal {
    return new ProjectProviderRateSignal(data);
  }

  override toDto(): ProjectProviderRate {
    return new ProjectProviderRate(this);
  }

  override toSignal(): ProjectProviderRateSignal {
    return new ProjectProviderRateSignal(this);
  }
}
```

#### 1.3 `project-provider-dtos.ts` (Archivo completo: preserva todas las 5 clases existentes y tipado estricto `CostUnit`)
```typescript
import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';
import { CostUnit, ProviderRelationType } from '@core/enums';

// 1. Sujeto disponible para vincular (AvailableProviderSubjectDto - OpenAPI #3788)
export class AvailableProviderSubjectDto extends BaseDto<AvailableProviderSubjectDto, AvailableProviderSubjectDtoSignal> {
  id: number = 0;
  name: string = '';
  tradename: string | null = null;
  tax_id: string = '';
  supplier_type: ProviderRelationType = ProviderRelationType.SUBCONTRACT;

  constructor(data?: Partial<AvailableProviderSubjectDto> | AvailableProviderSubjectDtoSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<AvailableProviderSubjectDto> | AvailableProviderSubjectDtoSignal): AvailableProviderSubjectDto {
    return new AvailableProviderSubjectDto(data);
  }

  override toSignal(): AvailableProviderSubjectDtoSignal {
    return new AvailableProviderSubjectDtoSignal(this);
  }
}

export class AvailableProviderSubjectDtoSignal extends BaseSignal<AvailableProviderSubjectDto, AvailableProviderSubjectDtoSignal> {
  id: WritableSignal<number> = signal(0);
  name: WritableSignal<string> = signal('');
  tradename: WritableSignal<string | null> = signal(null);
  tax_id: WritableSignal<string> = signal('');
  supplier_type: WritableSignal<ProviderRelationType> = signal(ProviderRelationType.SUBCONTRACT);

  constructor(data?: AvailableProviderSubjectDto | AvailableProviderSubjectDtoSignal | Partial<AvailableProviderSubjectDto>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: AvailableProviderSubjectDto | AvailableProviderSubjectDtoSignal | Partial<AvailableProviderSubjectDto>): AvailableProviderSubjectDtoSignal {
    return new AvailableProviderSubjectDtoSignal(data);
  }

  override toDto(): AvailableProviderSubjectDto {
    return new AvailableProviderSubjectDto(this);
  }

  override toSignal(): AvailableProviderSubjectDtoSignal {
    return new AvailableProviderSubjectDtoSignal(this);
  }
}

// 2. Catálogo de tareas con soporte de unidades de coste (OpenAPI #3813)
export class TaskWithCostsDto extends BaseDto<TaskWithCostsDto, TaskWithCostsDtoSignal> {
  id: number = 0;
  code: string = '';
  name: string = '';
  type: string = '';
  cost_units: CostUnit[] = []; // Tipado estricto con Enum CostUnit

  constructor(data?: Partial<TaskWithCostsDto> | TaskWithCostsDtoSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<TaskWithCostsDto> | TaskWithCostsDtoSignal): TaskWithCostsDto {
    return new TaskWithCostsDto(data);
  }

  override toSignal(): TaskWithCostsDtoSignal {
    return new TaskWithCostsDtoSignal(this);
  }
}

export class TaskWithCostsDtoSignal extends BaseSignal<TaskWithCostsDto, TaskWithCostsDtoSignal> {
  id: WritableSignal<number> = signal(0);
  code: WritableSignal<string> = signal('');
  name: WritableSignal<string> = signal('');
  type: WritableSignal<string> = signal('');
  cost_units: WritableSignal<CostUnit[]> = signal([]);

  constructor(data?: TaskWithCostsDto | TaskWithCostsDtoSignal | Partial<TaskWithCostsDto>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: TaskWithCostsDto | TaskWithCostsDtoSignal | Partial<TaskWithCostsDto>): TaskWithCostsDtoSignal {
    return new TaskWithCostsDtoSignal(data);
  }

  override toDto(): TaskWithCostsDto {
    return new TaskWithCostsDto(this);
  }

  override toSignal(): TaskWithCostsDtoSignal {
    return new TaskWithCostsDtoSignal(this);
  }
}

// 3. Request para Vincular Proveedor al Proyecto (OpenAPI #3707)
export class ProjectProviderCreateRequest extends BaseDto<ProjectProviderCreateRequest, ProjectProviderCreateRequestSignal> {
  subject_id: number = 0;
  is_active: boolean = true;
  assigned_at?: string;

  constructor(data?: Partial<ProjectProviderCreateRequest> | ProjectProviderCreateRequestSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<ProjectProviderCreateRequest> | ProjectProviderCreateRequestSignal): ProjectProviderCreateRequest {
    return new ProjectProviderCreateRequest(data);
  }

  override toSignal(): ProjectProviderCreateRequestSignal {
    return new ProjectProviderCreateRequestSignal(this);
  }
}

export class ProjectProviderCreateRequestSignal extends BaseSignal<ProjectProviderCreateRequest, ProjectProviderCreateRequestSignal> {
  subject_id: WritableSignal<number> = signal(0);
  is_active: WritableSignal<boolean> = signal(true);
  assigned_at: WritableSignal<string | undefined> = signal(undefined);

  constructor(data?: ProjectProviderCreateRequest | ProjectProviderCreateRequestSignal | Partial<ProjectProviderCreateRequest>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: ProjectProviderCreateRequest | ProjectProviderCreateRequestSignal | Partial<ProjectProviderCreateRequest>): ProjectProviderCreateRequestSignal {
    return new ProjectProviderCreateRequestSignal(data);
  }

  override toDto(): ProjectProviderCreateRequest {
    return new ProjectProviderCreateRequest(this);
  }

  override toSignal(): ProjectProviderCreateRequestSignal {
    return new ProjectProviderCreateRequestSignal(this);
  }
}

// 4. Request para Crear Tarifa (OpenAPI #3735)
export class ProjectProviderRateCreateRequest extends BaseDto<ProjectProviderRateCreateRequest, ProjectProviderRateCreateRequestSignal> {
  task_id: number = 0;
  start_date: string = '';
  end_date?: string | null = null;
  prices: Partial<Record<CostUnit, number>> = {};

  constructor(data?: Partial<ProjectProviderRateCreateRequest> | ProjectProviderRateCreateRequestSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<ProjectProviderRateCreateRequest> | ProjectProviderRateCreateRequestSignal): ProjectProviderRateCreateRequest {
    return new ProjectProviderRateCreateRequest(data);
  }

  override toSignal(): ProjectProviderRateCreateRequestSignal {
    return new ProjectProviderRateCreateRequestSignal(this);
  }
}

export class ProjectProviderRateCreateRequestSignal extends BaseSignal<ProjectProviderRateCreateRequest, ProjectProviderRateCreateRequestSignal> {
  task_id: WritableSignal<number> = signal(0);
  start_date: WritableSignal<string> = signal('');
  end_date: WritableSignal<string | null | undefined> = signal(null);
  prices: WritableSignal<Partial<Record<CostUnit, number>>> = signal({});

  constructor(data?: ProjectProviderRateCreateRequest | ProjectProviderRateCreateRequestSignal | Partial<ProjectProviderRateCreateRequest>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: ProjectProviderRateCreateRequest | ProjectProviderRateCreateRequestSignal | Partial<ProjectProviderRateCreateRequest>): ProjectProviderRateCreateRequestSignal {
    return new ProjectProviderRateCreateRequestSignal(data);
  }

  override toDto(): ProjectProviderRateCreateRequest {
    return new ProjectProviderRateCreateRequest(this);
  }

  override toSignal(): ProjectProviderRateCreateRequestSignal {
    return new ProjectProviderRateCreateRequestSignal(this);
  }
}

// 5. Request para Actualizar Tarifa (OpenAPI #3767)
export class ProjectProviderRateUpdateRequest extends BaseDto<ProjectProviderRateUpdateRequest, ProjectProviderRateUpdateRequestSignal> {
  start_date?: string;
  end_date?: string | null;
  prices?: Partial<Record<CostUnit, number>>;

  constructor(data?: Partial<ProjectProviderRateUpdateRequest> | ProjectProviderRateUpdateRequestSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<ProjectProviderRateUpdateRequest> | ProjectProviderRateUpdateRequestSignal): ProjectProviderRateUpdateRequest {
    return new ProjectProviderRateUpdateRequest(data);
  }

  override toSignal(): ProjectProviderRateUpdateRequestSignal {
    return new ProjectProviderRateUpdateRequestSignal(this);
  }
}

export class ProjectProviderRateUpdateRequestSignal extends BaseSignal<ProjectProviderRateUpdateRequest, ProjectProviderRateUpdateRequestSignal> {
  start_date: WritableSignal<string | undefined> = signal(undefined);
  end_date: WritableSignal<string | null | undefined> = signal(undefined);
  prices: WritableSignal<Partial<Record<CostUnit, number>> | undefined> = signal(undefined);

  constructor(data?: ProjectProviderRateUpdateRequest | ProjectProviderRateUpdateRequestSignal | Partial<ProjectProviderRateUpdateRequest>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: ProjectProviderRateUpdateRequest | ProjectProviderRateUpdateRequestSignal | Partial<ProjectProviderRateUpdateRequest>): ProjectProviderRateUpdateRequestSignal {
    return new ProjectProviderRateUpdateRequestSignal(data);
  }

  override toDto(): ProjectProviderRateUpdateRequest {
    return new ProjectProviderRateUpdateRequest(this);
  }

  override toSignal(): ProjectProviderRateUpdateRequestSignal {
    return new ProjectProviderRateUpdateRequestSignal(this);
  }
}
```

---

### 2. Corrección del Store (`src/app/core/store/project-providers.store.ts`)

1. **Adaptador de Paginación Explícito OpenAPI**: Envía `{ page: event.page + 1, limit: event.pageSize, search, is_active }` y obtiene el total canónico tipado a través de `res.totalRegs`.
2. **`createRate` con `projectId` y `providerId`**: Construye la URL completa `/api/projects/{projectId}/providers/{providerId}/rates`.
3. **Sucesión de fechas (-1 día)**:

```typescript
import { EndPoints, HttpMethod, buildUrl } from '@services/EndPoints';

// ...
    /**
     * Carga el listado paginado de proveedores de proyecto adaptado al contrato OpenAPI #9080-9129
     * (Payload: { search, is_active, page=1-indexed, limit }, Respuesta: { data, total, page, limit }).
     */
    async loadProviders(projectId: number, event: LoadDataEvent): Promise<void> {
      patchState(store, { isLoading: true });
      try {
        const url = buildUrl(EndPoints.projectProvidersList, { projectId });
        const payload: Record<string, any> = {
          page: (event.page ?? 0) + 1, // Swagger es 1-indexed (page=1 por defecto)
          limit: event.pageSize ?? 20, // Swagger exige 'limit' en lugar de 'rows'
        };

        if (event.searchTerm) payload['search'] = event.searchTerm;
        if (event.filters?.['is_active']?.value !== undefined) {
          payload['is_active'] = event.filters['is_active'].value;
        }

        // Llamada tipada usando api.request público y captura de totalRegs unificado
        const res = await api.request<ProjectProvider[]>(HttpMethod.POST, { url, body: payload }, ProjectProvider);
        const list = res.data || [];
        const total = res.totalRegs ?? list.length;

        patchState(store, {
          providersList: list,
          totalProviders: total,
          isLoading: false,
        });
      } catch (error) {
        console.error('Error cargando proveedores de proyecto:', error);
        patchState(store, { isLoading: false });
      }
    },

    /**
     * Crea una nueva tarifa para el proveedor en el proyecto y cierra la tarifa previa restando 1 día (sin solape).
     */
    async createRate(projectId: number, providerId: number, req: ProjectProviderRateCreateRequest): Promise<ProjectProviderRate | null> {
      patchState(store, { isSaving: true });
      try {
        const url = buildUrl(EndPoints.projectProviderRates, { projectId, providerId });
        const newRate = await api.post<ProjectProviderRate>({ url, body: req.toDto() }, ProjectProviderRate);

        if (newRate) {
          // Cálculo de fecha de fin para la tarifa anterior: start_date_nueva - 1 día
          const newStartDate = new Date(req.start_date);
          const previousEndDate = new Date(newStartDate.getTime() - 24 * 60 * 60 * 1000)
            .toISOString()
            .split('T')[0];

          const updatedRates = store.editorRates().map(r => {
            if (r.task_id === req.task_id && r.is_current) {
              const closed = new ProjectProviderRate(r);
              closed.is_current = false;
              closed.end_date = previousEndDate;
              return closed;
            }
            return r;
          });

          patchState(store, {
            editorRates: [newRate, ...updatedRates],
            isSaving: false,
          });
        }
        return newRate;
      } catch (error) {
        console.error('Error creando tarifa de proveedor:', error);
        patchState(store, { isSaving: false });
        return null;
      }
    },
```

---

### 3. Corrección de Mocks (`src/app/mockData/mock-registry.ts`)

Ajuste compatible con `ApiService.request()` (entregando tanto `total` como `totalRegs` para garantizar funcionamiento bajo cualquier consumidor):

```typescript
  // Listado paginado de proveedores de proyecto
  [EndPoints.projectProvidersList]: ({ routeParams, body }) => {
    const projectId = Number(routeParams?.['projectId']);
    const page = body?.page ?? 0;
    const rows = body?.rows ?? body?.limit ?? 10;
    const search = (body?.search || '').toLowerCase().trim();

    let filtered = mockProjectProviders.filter(p => p.project_id === projectId);

    if (search) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(search) ||
        (p.tradename && p.tradename.toLowerCase().includes(search)) ||
        p.tax_id.toLowerCase().includes(search)
      );
    }

    if (body?.is_active !== undefined) {
      filtered = filtered.filter(p => p.is_active === body.is_active);
    }

    const enriched = filtered.map(p => {
      const activeRates = mockProjectProviderRates.filter(r => r.project_provider_id === p.id && r.is_current);
      return {
        ...p,
        rates_count: activeRates.length,
      };
    });

    const start = page * rows;
    const paged = enriched.slice(start, start + rows);

    return {
      error: false,
      message: 'SUCCESS',
      totalRegs: enriched.length,
      total: enriched.length,
      data: paged,
    };
  },

  // Crear tarifa pactada para una labor cerrando la anterior con -1 día
  [EndPoints.projectProviderRates]: ({ routeParams, body }) => {
    const providerId = Number(routeParams?.['providerId']);
    const taskId = Number(body?.task_id);
    const startDate = body?.start_date || new Date().toISOString().split('T')[0];

    // Cálculo de fin de vigencia anterior: startDate - 1 día
    const prevDate = new Date(new Date(startDate).getTime() - 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0];

    // Cerrar tarifa previa activa para la misma labor
    mockProjectProviderRates.forEach(r => {
      if (r.project_provider_id === providerId && r.task_id === taskId && r.is_current) {
        r.is_current = false;
        r.end_date = prevDate;
      }
    });

    const newRateId = Math.max(...mockProjectProviderRates.map(r => r.id), 0) + 1;
    const taskNames: Record<number, { code: string; name: string }> = {
      1: { code: '101', name: 'Poda de Olivar' },
      2: { code: '102', name: 'Recolección con Vibrador y Cubas' },
      3: { code: '103', name: 'Tratamiento Fitosanitario y Deschuponado' },
      4: { code: '104', name: 'Riego y Mantenimiento de Sectores' },
      5: { code: '105', name: 'Arada y Preparación de Terreno' },
    };

    const taskInfo = taskNames[taskId] || { code: `T.${taskId}`, name: `Labor Agrícola #${taskId}` };

    const newRate = {
      id: newRateId,
      project_provider_id: providerId,
      task_id: taskId,
      task_code: taskInfo.code,
      task_name: taskInfo.name,
      start_date: startDate,
      end_date: body?.end_date ?? null,
      prices: body?.prices ?? {},
      is_current: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    mockProjectProviderRates.unshift(newRate);

    return {
      error: false,
      message: 'RATE_CREATED_SUCCESSFULLY',
      data: newRate,
    };
  },
```

---

## Revisión Deepseek de propuesta de corrección

> **Nota de iteración:** esta revisión corresponde a la **sexta versión**. **Los dos defectos de la v5 están corregidos**: la sección duplicada se ha eliminado y el import apunta al fichero correcto.

**Veredicto:** la propuesta es coherente y **aplicable**. §0 es la única versión del cambio de infraestructura, §2 usa `api.request` con el import correcto, y el bloqueante de §3.a (paginación) queda cerrado.

### A. Corregido en esta iteración

| # | Corrección | Estado |
| :---: | :--- | :--- |
| 1 | **Import corregido**: `import { EndPoints, HttpMethod, buildUrl } from '@services/EndPoints';` | ✅ `HttpMethod` se declara en `EndPoints.ts:158`, no en `dtos/core/enums` |
| 2 | **Eliminada** la sección duplicada "Corrección Transversal de Infraestructura"; §3 es ahora solo la de Mocks | ✅ Resuelve el conflicto §0 / §3 |
| 3 | §0 se mantiene completo (0.1–0.5), incluido el discriminante `isMockError` | ✅ |
| 4 | §2: `loadProviders` con `api.request` y `res.totalRegs ?? list.length` | ✅ (ya en la v5) |

### B. Lo que queda pendiente

Nada es ya un defecto del documento. Es trabajo de implementación:

1. **Implementar §0** — es lo que hace funcionar la paginación de §2 y las ramas de error de §3. Recordatorio: la interceptación de mocks **no tiene guard de `environment`** (`api.service.ts:113-118`), así que §0 no es solo cosa de desarrollo.
2. **Los hallazgos que §0 no cubre** → ver §C.


### C. Hallazgos del informe que siguen sin tocar

- **§3.b** — DELETE de `/api/projects/{id}` inexistente en el swagger.
- **§3.c** — `irrigation_type: 'DRIP'` inventado en parcelas de riego.
- **§3.d** — POST de parcela SIGPAC contra `campaignSigpacPlots` (que es un GET) en vez de `sigpacPlots`.
- **§3.h** — `timezone` recalculado siempre desde el país.
- **§3.i** — Mocks ausentes para projects/campaigns/farms/SIGPAC/parcelas.
- **§6** — Código muerto: `ProjectProvidersStore` sin inyectar, `ProjectWizardComponent`, `persistEditor`, y los **enlaces de menú `/providers` y `/campaigns` que no llevan a ninguna parte**.
- **La UI de Proveedores.** El hallazgo principal del informe es que el módulo no tiene interfaz.
- **§5** — Las contradicciones de la documentación siguen ahí, incluida la que causó la elección equivocada del contrato de listado.

> **Ya cubiertos por §0**, y por tanto fuera de esta lista: **§3.f** (propagación de `error` del mock → §0.3) y **§3.g** (`tasksSimpleList?withCosts=true` sin mockear → §0.4). Pasan de "sin tocar" a "propuestos, pendientes de implementar".

### D. Recomendación

**El documento ya no requiere más iteraciones.** Orden de aplicación: **§0 → §1 → §2 → §3**.

1. Aplicar §0 tal cual. **No** reimplementar el manejo de errores ni la paginación en el store: §2 ya asume §0 correctamente.
2. **Construir la UI de Proveedores** y reparar los enlaces de menú `/providers` y `/campaigns`. Es el hallazgo principal del informe y sigue fuera de la propuesta.
3. Decidir el conflicto de `KM` en `CostUnit` y alinear el swagger con `$ref: ProviderRelationType` —el FE tipa `supplier_type` más estricto (`ProviderRelationType`) de lo que declara el contrato (`string`, en `3584` y `3809`).
4. Corregir los hallazgos §3.b, §3.c, §3.d, §3.h y §3.i del informe.

