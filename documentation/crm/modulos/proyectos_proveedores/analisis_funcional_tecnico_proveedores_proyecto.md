# Análisis Funcional y Técnico — Proveedores en Proyectos (LaboreBox CMS)

**Fecha:** 15 de septiembre de 2026  
**Documento Fuente:** Figma `LABOREBOX - AGROGENIL` (`page: CRM V3`)  
**Módulo:** Proyectos / Submódulo Proveedores y Tarifas  
**Ubicación en Frontend:** `src/app/pages/projects/editor/providers/` (o pestaña `Proveedores` en ficha de Proyecto)  

---

## 1. Resumen Ejecutivo y Ámbito del Módulo

Dentro de la arquitectura de **LaboreBox CMS**, los **Proveedores** (especialmente empresas de servicios agrícolas externos y ETTs) tienen una relación directa y desacoplada de las campañas agronómicas:
- **Ámbito por Proyecto:** Los proveedores, sus tarifas asociadas y los albaranes generados se gestionan **a nivel de Proyecto**, manteniéndose independientes del ciclo anual de campañas y capas SIGPAC/IFAP.
- **Relación con Sujetos:** El proveedor se da de alta globalmente en el maestro de **Sujetos** (con sus datos fiscales, tipo de servicio `ETT` / `SUBCONTRACT` y condiciones de pago).
- **Asociación en Proyecto:** En el módulo de Proyecto se vincula el proveedor, se configuran sus **tarifas por tarea y unidad de coste**, y se registran los **albaranes** generados a partir de los diarios de cuadrilla.

---

## 2. Levantamiento y Mapeo de Nodos Figma

A continuación se detalla la correspondencia exacta de cada pantalla y nodo en el archivo de diseño Figma `LABOREBOX - AGROGENIL`:

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                             PROYECTO: PROVEEDORES                                │
├───────────────────────────────┬──────────────────────────────────────────────────┤
│ Nodo Figma                    │ Pantalla / Estado                                │
├───────────────────────────────┼──────────────────────────────────────────────────┤
│ 12186:10750 (Frame 618)       │ 1. Listado Principal de Proveedores del Proyecto │
│ 12187:11143 (Frame 618)       │ 2. Formulario Añadir Proveedor (Estado Inicial)  │
│ 12189:10617 (Frame 618)       │ 3. Alta/Edición de Tarifa con Unidades de Coste  │
│ 12189:11358 (Frame 618)       │ 4. Gestión Completa de Tarifas + Tabla Histórico │
└───────────────────────────────┴──────────────────────────────────────────────────┘
```

---

### Pantalla 1: Listado de Proveedores del Proyecto
- **ID de Nodo Figma:** `12186:10750`
- **Dimensiones:** 1321 × 934 px | **Fondo:** `#FAFAFC`
- **Categoría:** Vista maestra / Data Table

#### Componentes y Estructura Visual:
1. **Encabezado y Navegación:**
   - Título del proyecto activo: `Proyecto Olivo 2023 “Dos Hermanas”`.
   - Botón `Volver` (Property: `Secondary`).
   - Pestañas secundarias de proyecto: `Ficha General`, `Campañas`, `Proveedores` *(activa)*, `Recursos/Activos`.
2. **Barra de Herramientas de Proveedores:**
   - Título: `Proveedores`.
   - Botón principal de acción: `+ Añadir proveedor` (Primary icon con `PlusCircleWhite`).
   - Buscador: `Buscar en proveedores` (Input con icono `Lupa`).
   - Contador de registros: `Total: 20 proveedores`.
3. **Tabla de Datos (`as-data-table`):**
   - **Columna Nombre:** Razón social del proveedor (ej. `Oleícola Genil S.A`).
   - **Columna Tarifas:** Número/badge de tarifas configuradas para este proyecto (ej. `4`).
   - **Columna Estado:** Badge de estado (`Activo` / `Inactivo`).
   - **Columna Acciones:** Botones de acción rápida por fila:
     - `Editar` (Property: `editar`).
     - `Borrar` (Property: `borrar`).

---

### Pantalla 2: Formulario "Añadir Proveedor" (Estado Inicial)
- **ID de Nodo Figma:** `12187:11143`
- **Dimensiones:** 1321 × 934 px | **Fondo:** `#FAFAFC`
- **Categoría:** Formulario Maestro-Detalle

#### Componentes y Estructura Visual:
1. **Cabecera de Formulario:**
   - Título de sección: `Añadir proveedor`.
2. **Selección de Proveedor Global:**
   - Campo obligatorio `proveedor*`: Desplegable con placeholder `Seleccionar proveedor`.
   - Fuente de datos: Listado de sujetos con rol `PROVIDER` que aún no estén vinculados al proyecto.
3. **Bloque "Tarifas por Tarea":**
   - Subtítulo: `Agregar nueva tarifa 1`.
   - Campo `Tarea*`: Desplegable con placeholder `Selecciona una tarea` (Catálogo de tareas maestras del sistema).
   - Selector de fechas de vigencia:
     - `inicio de vigencia*` (Datepicker `DD/MM/YYYY` - Obligatorio).
     - `fin de vigencia` (Datepicker `DD/MM/YYYY` - Opcional / Vigencia abierta).
   - Botón `Guardar tarifa` (Property: `Primary icon`).
4. **Zona de Tarifas Registradas:**
   - Título: `Listado de tarifas creadas`.
   - Estado vacío (*Empty State*): Texto descriptivo *"Aquí se podrán ver la lista de las tarifas creadas para este proveedor"*.
5. **Acciones de Guardado:**
   - Botón `Guardar proveedor` (Deshabilitado hasta que haya proveedor seleccionado y al menos una tarifa válida).

---

### Pantalla 3: Definición de Costes y Unidades de Tarifa
- **ID de Nodo Figma:** `12189:10617`
- **Dimensiones:** 1321 × 934 px | **Fondo:** `#FAFAFC`
- **Categoría:** Formulario de Tarifa Desplegado

#### Componentes y Estructura Visual:
1. **Datos Seleccionados:**
   - Proveedor: `Oleícola Genil S.A`.
   - Tarea seleccionada: `101. Poda Lorem ipsum`.
   - Vigencia: `12/04/2005` al `12/04/2006`.
2. **Matriz de Unidades de Coste / Precio por Tarea:**
   - La tarifa permite configurar precios específicos según la unidad de medida de imputación de la tarea:
     - `€/kg*`: Precio por kilogramo (ej. `12.34`).
     - `€/km*`: Precio por kilómetro / desplazamiento (ej. `12.34`).
     - `€/hora*`: Precio por hora de mano de obra (ej. `12.34`).
     - `€/und*`: Precio por unidad realizada (ej. `12.34`).
3. **Acción de Tarifa:**
   - Botón `Guardar tarifa`: Añade o actualiza la tarifa en la lista temporal del proveedor en edición.

---

### Pantalla 4: Gestión Completa de Tarifas e Histórico
- **ID de Nodo Figma:** `12189:11358`
- **Dimensiones:** 1321 × 1222 px | **Fondo:** `#FAFAFC`
- **Categoría:** Ficha Completa con Histórico y Exportación

#### Componentes y Estructura Visual:
1. **Modo Edición de Tarifa:**
   - Encabezado: `Editando tarifa` (formulario con tarea, fechas y los 4 inputs de coste).
2. **Listado / Grid de Tarifas Creadas:**
   - Barra de herramientas:
     - Buscador: `Buscar tarea` (Input con icono `Lupa`).
     - Acción: `Exportar histórico` (Botón con icono `DownloadSimple`).
   - Tabla de Tarifas:
     - **Tarea:** Código y denominación de la tarea (ej. `101. Poda Lorem ipsum`).
     - **Vigencia:** Rango temporal formateado (ej. `13/04/2005 al 12/04/2006`).
     - **kg/€:** Valor numérico asignado.
     - **km/€:** Valor numérico asignado.
     - **hora/€:** Valor numérico asignado.
     - **unidad/€:** Valor numérico asignado.
3. **Persistencia Final:**
   - Botón `Guardar proveedor`: Persiste la vinculación del proveedor con todas sus tarifas asociadas en el proyecto.

---

## 3. Reglas de Negocio y Comportamiento Funcional

### 3.1. Alcance y Desacoplamiento
- Los proveedores y sus tarifas se configuran **a nivel de Proyecto**, no a nivel global de empresa ni por campaña anual.
- Un mismo proveedor (ej. ETT externa) puede tener costes y acuerdos tarifarios distintos en dos proyectos diferentes (ej. Proyecto Olivo Dos Hermanas vs Proyecto Almendro Antequera).

### 3.2. Histórico y Solapamiento de Tarifas
- **Vigencia Temporal:** Cada tarifa para una misma tarea tiene una `fecha_inicio` y `fecha_fin` opcional.
- **Cierre Automático:** Al ingresar una nueva tarifa para una tarea con fecha posterior, el sistema cierra automáticamente la vigencia de la tarifa previa (`fecha_fin = fecha_inicio_nueva - 1 día`).
- **Determinación del Precio:** Cuando el encargado registra un parte diario en el diario de cuadrilla, el sistema determina el precio/coste unitario consultando la tarifa cuya vigencia incluya la fecha del parte.

### 3.3. Reglas de Borrado y Desactivación (Integridad Referencial)
1. **Borrado Permitido:** Únicamente si el proveedor **no tiene ningún parte de trabajo, trabajador ni albarán registrado** en este proyecto.
2. **Borrado Bloqueado:** Si el proveedor ya tiene imputaciones o histórico:
   - El botón `Borrar` o la acción en backend rechaza la eliminación física.
   - Se ofrece la opción de **Desactivar** (`is_active = false`), preservando intacta la auditoría histórica.

### 3.5. Dependencia Estricta con la Tarea (`Task.cost_units`)
- Cada **Tarea maestra** (`Task`) tiene definido en el sistema un conjunto de unidades de coste permitidas: `cost_units: CostUnit[]` (ej. `[CostUnit.HOUR, CostUnit.KG]`, `[CostUnit.HOUR, CostUnit.TREES]`, etc.).
- **Comportamiento Dinámico del Formulario:**
  - Al seleccionar una tarea en el desplegable de tarifas, el frontend consulta `task.cost_units`.
  - El formulario despliega **únicamente** los inputs correspondientes a las unidades admitidas por esa tarea (evitando que el usuario introduzca unidades no aplicables, como €/km en una poda).
  - En Figma (Nodo `12189:10617` y `12189:11358`) se muestran a modo de ejemplo `€/kg`, `€/km`, `€/hora` y `€/und`, pero en la aplicación real se renderizan dinámicamente según la parametrización de la tarea elegida.

---

## 4. Arquitectura Técnica Propuesta (Angular 21 + Signals)

### 4.1. Decisión Arquitectónica: Modelo JSON Dinámico para Precios (`prices`)

En lugar de crear columnas fijas en base de datos (`price_kg`, `price_km`, `price_hour`, `price_unit`, `price_hectare`, `price_trees`, `price_meter`) donde el 80% quedarían como `null` y requerirían migraciones ante nuevas unidades:
- **Estructura JSON / Diccionario Tipado:** Se engloban los precios en un objeto JSON `prices: Partial<Record<CostUnit, number>>`.
- **Ventajas:**
  1. **Alineación con el catálogo de tareas:** Se persisten exactamente los valores de las unidades que la tarea admite (ej. `{"HOUR": 12.50, "KG": 0.15}`).
  2. **Escalabilidad:** Si se añaden nuevas unidades de coste al enum `CostUnit` (`HECTARE`, `METER`, etc.), no se requiere alterar el esquema de base de datos ni los DTOs base.
  3. **Tipado estricto en Frontend:** Mediante TypeScript `Partial<Record<CostUnit, number>>` se garantiza total robustez tanto en formularios reactivos como en tablas.

```typescript
import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';
import { CostUnit } from '@core/enums';

// ════════════════════════════════════════════════════════════════════════════
// 1. PROJECT PROVIDER RATE (Clase DTO y Espejo Signal)
// ════════════════════════════════════════════════════════════════════════════

export class ProjectProviderRate extends BaseDto<ProjectProviderRate, ProjectProviderRateSignal> {
  id: number = 0;
  project_provider_id: number = 0;
  task_id: number = 0;
  start_date: string = '';
  end_date: string | null = null;
  prices: Partial<Record<CostUnit, number>> = {};

  constructor(data?: Partial<ProjectProviderRate> | ProjectProviderRateSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  override copyFrom(data: Partial<ProjectProviderRate> | ProjectProviderRateSignal | any): ProjectProviderRate {
    super.copyFrom(data);
    if (this.id != null) this.id = Number(this.id);
    if (this.project_provider_id != null) this.project_provider_id = Number(this.project_provider_id);
    if (this.task_id != null) this.task_id = Number(this.task_id);
    if (this.prices == null) this.prices = {};
    return this;
  }

  override toSignal(): ProjectProviderRateSignal {
    return new ProjectProviderRateSignal(this);
  }
}

export class ProjectProviderRateSignal extends BaseSignal<ProjectProviderRate, ProjectProviderRateSignal> {
  id: WritableSignal<number> = signal(0);
  project_provider_id: WritableSignal<number> = signal(0);
  task_id: WritableSignal<number> = signal(0);
  start_date: WritableSignal<string> = signal('');
  end_date: WritableSignal<string | null> = signal(null);
  prices: WritableSignal<Partial<Record<CostUnit, number>>> = signal({});

  constructor(data?: ProjectProviderRate | ProjectProviderRateSignal | Partial<ProjectProviderRate>) {
    super();
    if (data) this.copyFrom(data);
  }

  override toDto(): ProjectProviderRate {
    const dto = new ProjectProviderRate();
    dto.id = this.id();
    dto.project_provider_id = this.project_provider_id();
    dto.task_id = this.task_id();
    dto.start_date = this.start_date();
    dto.end_date = this.end_date();
    dto.prices = { ...this.prices() };
    return dto;
  }

  override toSignal(): ProjectProviderRateSignal {
    return new ProjectProviderRateSignal(this);
  }
}

// ════════════════════════════════════════════════════════════════════════════
// 2. PROJECT PROVIDER (Clase DTO y Espejo Signal)
// ════════════════════════════════════════════════════════════════════════════

export class ProjectProvider extends BaseDto<ProjectProvider, ProjectProviderSignal> {
  id: number = 0;
  project_id: number = 0;
  subject_id: number = 0;
  name: string = '';
  tax_code: string = '';
  service_type: string = '';
  rates_count: number = 0;
  is_active: boolean = true;
  rates: ProjectProviderRate[] = [];
  created_at: string = '';

  constructor(data?: Partial<ProjectProvider> | ProjectProviderSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  protected override get _mappings() {
    return { rates: ProjectProviderRate };
  }

  override copyFrom(data: Partial<ProjectProvider> | ProjectProviderSignal | any): ProjectProvider {
    super.copyFrom(data);
    if (this.id != null) this.id = Number(this.id);
    if (this.project_id != null) this.project_id = Number(this.project_id);
    if (this.subject_id != null) this.subject_id = Number(this.subject_id);
    if (this.rates_count != null) this.rates_count = Number(this.rates_count);
    this.is_active = Boolean(this.is_active);
    return this;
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
  tax_code: WritableSignal<string> = signal('');
  service_type: WritableSignal<string> = signal('');
  rates_count: WritableSignal<number> = signal(0);
  is_active: WritableSignal<boolean> = signal(true);
  rates: WritableSignal<ProjectProviderRateSignal[]> = signal([]);
  created_at: WritableSignal<string> = signal('');

  constructor(data?: ProjectProvider | ProjectProviderSignal | Partial<ProjectProvider>) {
    super();
    if (data) this.copyFrom(data);
  }

  protected override get _mappings() {
    return { rates: ProjectProviderRateSignal };
  }

  override toDto(): ProjectProvider {
    const dto = new ProjectProvider();
    dto.id = this.id();
    dto.project_id = this.project_id();
    dto.subject_id = this.subject_id();
    dto.name = this.name();
    dto.tax_code = this.tax_code();
    dto.service_type = this.service_type();
    dto.rates_count = this.rates_count();
    dto.is_active = this.is_active();
    dto.rates = this.rates().map((r) => r.toDto());
    dto.created_at = this.created_at();
    return dto;
  }

  override toSignal(): ProjectProviderSignal {
    return new ProjectProviderSignal(this);
  }
}
```

### 4.2. Endpoints Backend (`src/app/services/EndPoints.ts`)

```typescript
// EndPoints de Proveedores en Proyecto
projectProvidersList = '/api/projects/{projectId}/providers',            // GET -> ProjectProviderDto[]
projectProviderDetail = '/api/projects/{projectId}/providers/{id}',      // GET -> ProjectProviderDto
projectProviderCreate = '/api/projects/{projectId}/providers',           // POST -> ProjectProviderDto
projectProviderUpdate = '/api/projects/{projectId}/providers/{id}',      // PUT -> ProjectProviderDto
projectProviderDelete = '/api/projects/{projectId}/providers/{id}',      // DELETE -> { error: false }

// Tarifas de Proveedor
projectProviderRates = '/api/projects/{projectId}/providers/{id}/rates', // GET, POST
projectProviderRateDetail = '/api/projects/{projectId}/providers/{id}/rates/{rateId}', // PUT, DELETE
```

### 4.3. Estructura de Componentes en Frontend

```
src/app/pages/projects/editor/providers/
├── project-providers.component.ts       # Contenedor principal con Signal Store
├── project-providers.component.html     # Template con separación de zonas (ZONA 1 Listado, ZONA 2 Editor)
├── project-providers.component.css      # Estilos independientes
├── components/
│   ├── provider-rates-editor/           # Subcomponente reactivo para el alta/edición de tarifas
│   └── provider-rates-table/            # Tabla de tarifas con buscador y exportación
```

---

## 5. Tabla de Trazabilidad Figma vs Código

| Pantalla Figma | Nodo Figma | Componente Angular | Responsabilidad |
|---|---|---|---|
| Listado Proveedores | `12186:10750` | `ProjectProvidersListComponent` | Tabla `as-data-table` con lista de proveedores, badge de tarifas y estado. |
| Añadir Proveedor | `12187:11143` | `ProjectProviderEditorComponent` | Selector de sujeto `PROVIDER` y formulario inicial de tarifas. |
| Edición Tarifa | `12189:10617` | `ProviderRatesEditorComponent` | Inputs numéricos para `€/kg`, `€/km`, `€/hora`, `€/und` y vigencia. |
| Histórico Tarifas | `12189:11358` | `ProviderRatesTableComponent` | Data table de tarifas asignadas, buscador y exportación. |

---

## 6. Propuesta Formal de Endpoints y DTOs (Estándar Hoja de Ruta LABOREBOX)

Siguiendo las directrices del documento de referencia [`analisis_tecnico_hoja-ruta.md`](file:///d:/program/node/laborebox/documentation/analisis_tecnico_hoja-ruta.md), todas las respuestas del servidor responden a la envolvente inmutable:
```json
{
  "error": false,
  "message": null,
  "totalRegs": 20,
  "data": ...
}
```

---

### 6.1. Endpoints para Tiempo de Listado y Consulta (Pantalla Principal `12186:10750`)

#### 1. Listado Paginado de Proveedores en el Proyecto
- **Método y Ruta:** `POST /api/projects/{projectId}/providers/list`
- **Descripción:** Obtiene los proveedores vinculados al proyecto especificado, soportando paginación, ordenación y buscador rápido de texto.
- **Request Payload:**
```json
{
  "page": 0,
  "rows": 10,
  "search": "oleicola",
  "order": "name",
  "withTotals": true
}
```
- **Response Data (`data: ProjectProviderListItemDto[]`):**
```json
{
  "error": false,
  "message": null,
  "totalRegs": 1,
  "data": [
    {
      "id": 14,
      "project_id": 5,
      "subject_id": 102,
      "name": "Oleícola Genil S.A.",
      "tax_code": "A14285714",
      "service_type": "ETT",
      "rates_count": 4,
      "is_active": true,
      "created_at": "2026-03-10 09:30:00"
    }
  ]
}
```

---

### 6.2. Endpoints de Contexto para Tiempo de Creación y Edición

Para inicializar y alimentar las pantallas de alta y edición sin dependencias rígidas:

#### 2. Proveedores Globales Disponibles para Vincular
- **Método y Ruta:** `GET /api/projects/{projectId}/providers/available-subjects`
- **Descripción:** Retorna el catálogo de sujetos con perfil `PROVIDER` que **aún no han sido añadidos** al proyecto actual, para alimentar el desplegable `proveedor*` (Nodo Figma `12187:11143`).
- **Response Data (`data: SubjectSimpleDto[]`):**
```json
{
  "error": false,
  "message": null,
  "data": [
    {
      "id": 102,
      "name": "Oleícola Genil S.A.",
      "tax_code": "A14285714",
      "service_type": "ETT"
    },
    {
      "id": 108,
      "name": "AgroServicios Campiña S.L.",
      "tax_code": "B41982341",
      "service_type": "SUBCONTRACT"
    }
  ]
}
```

#### 3. Catálogo de Tareas con sus Unidades de Coste (`cost_units`)
- **Método y Ruta:** `GET /api/tasks/rates-catalog`
- **Descripción:** Devuelve el maestro de tareas activas incluyendo el array `cost_units: CostUnit[]` admitido por cada una. El frontend utiliza este endpoint para saber qué inputs de coste (`€/hora`, `€/kg`, `€/km`, `€/und`, etc.) debe desplegar dinámicamente al seleccionar una tarea (Nodos Figma `12189:10617` y `12189:11358`).
- **Response Data (`data: TaskRateCatalogItemDto[]`):**
```json
{
  "error": false,
  "message": null,
  "data": [
    {
      "id": 101,
      "code": "101",
      "name": "Poda",
      "cost_units": ["HOUR", "TREES", "UNIT"]
    },
    {
      "id": 102,
      "code": "102",
      "name": "Recolección Mecánica",
      "cost_units": ["HOUR", "KG"]
    },
    {
      "id": 201,
      "code": "201",
      "name": "Transporte de Cosecha",
      "cost_units": ["KM", "KG", "HOUR"]
    }
  ]
}
```

#### 4. Detalle Completo de Proveedor en Proyecto (Ficha / Edición)
- **Método y Ruta:** `GET /api/projects/{projectId}/providers/{providerId}`
- **Descripción:** Devuelve la información del proveedor en el proyecto junto con su historial completo de tarifas registradas.
- **Response Data (`data: ProjectProviderDetailDto`):**
```json
{
  "error": false,
  "message": null,
  "data": {
    "id": 14,
    "project_id": 5,
    "subject_id": 102,
    "name": "Oleícola Genil S.A.",
    "tax_code": "A14285714",
    "service_type": "ETT",
    "is_active": true,
    "rates": [
      {
        "id": 45,
        "project_provider_id": 14,
        "task_id": 101,
        "start_date": "2026-01-01",
        "end_date": "2026-12-31",
        "prices": {
          "HOUR": 12.50,
          "UNIT": 1.20
        }
      },
      {
        "id": 46,
        "project_provider_id": 14,
        "task_id": 102,
        "start_date": "2026-01-01",
        "end_date": null,
        "prices": {
          "HOUR": 14.00,
          "KG": 0.08
        }
      }
    ]
  }
}
```

---

### 6.3. Endpoints de Mutación (Creación, Modificación y Eliminación)

#### 5. Vincular Proveedor en Proyecto (con Tarifas Iniciales opcionales)
- **Método y Ruta:** `POST /api/projects/{projectId}/providers`
- **Request Payload (`ProjectProviderCreateRequestDto`):**
```json
{
  "subject_id": 102,
  "is_active": true,
  "rates": [
    {
      "task_id": 101,
      "start_date": "2026-01-01",
      "end_date": "2026-12-31",
      "prices": {
        "HOUR": 12.50,
        "UNIT": 1.20
      }
    }
  ]
}
```
- **Response Data:** Devuelve el objeto `ProjectProviderDetailDto` con el `id` asignado.

#### 6. Actualizar Proveedor en Proyecto
- **Método y Ruta:** `PUT /api/projects/{projectId}/providers/{providerId}`
- **Request Payload:**
```json
{
  "is_active": false
}
```

#### 7. Desvincular / Eliminar Proveedor del Proyecto
- **Método y Ruta:** `DELETE /api/projects/{projectId}/providers/{providerId}`
- **Validación de Negocio:**
  - Si el proveedor tiene partes de cuadrilla, horas o albaranes imputados -> `HTTP 400 Bad Request` con mensaje `"No es posible eliminar el proveedor porque contiene albaranes o imputaciones registradas. Desactívelo en su lugar."`.
  - Si no tiene movimientos -> `HTTP 200 OK` con eliminación lógica/física.

#### 8. Gestión Unitaria de Tarifas (Endpoints Atómicos)
- `POST /api/projects/{projectId}/providers/{providerId}/rates` -> Crea una nueva tarifa para el proveedor.
  - **Efecto lateral automático:** Cierra la vigencia de la tarifa previa que coincida con el mismo `task_id` (`end_date = start_date_nueva - 1 día`).
- `PUT /api/projects/{projectId}/providers/{providerId}/rates/{rateId}` -> Edita la vigencia o precios de una tarifa.
- `DELETE /api/projects/{projectId}/providers/{providerId}/rates/{rateId}` -> Elimina una tarifa que no haya sido utilizada en albaranes congelados.

---

### 6.4. Definición Exhaustiva de Clases DTO y Signals Espejo (`src/app/dtos/projects/`)

Siguiendo la arquitectura obligatoria de LaboreBox CMS (`BaseDto` y `BaseSignal`), los modelos se organizan en clases de datos y sus correspondientes espejos reactivos para Signal Store y componentes:

#### 1. Archivo `src/app/dtos/projects/project-provider-rate.ts`
Contiene la clase `ProjectProviderRate` (hereda de `BaseDto<ProjectProviderRate, ProjectProviderRateSignal>`) y su clase espejo reactiva `ProjectProviderRateSignal` (hereda de `BaseSignal<ProjectProviderRate, ProjectProviderRateSignal>`).

- **Propiedades DTO:** `id`, `project_provider_id`, `task_id`, `start_date`, `end_date`, `prices: Partial<Record<CostUnit, number>>`.
- **Propiedades Signal:** `id()`, `project_provider_id()`, `task_id()`, `start_date()`, `end_date()`, `prices()`.
- **Métodos:** `copyFrom()`, `toDto()`, `toSignal()`, `persist()`, `toPatch()`, `clear()`.

#### 2. Archivo `src/app/dtos/projects/project-provider.ts`
Contiene la clase `ProjectProvider` (hereda de `BaseDto<ProjectProvider, ProjectProviderSignal>`) y su clase espejo reactiva `ProjectProviderSignal` (hereda de `BaseSignal<ProjectProvider, ProjectProviderSignal>`).

- **Propiedades DTO:** `id`, `project_id`, `subject_id`, `name`, `tax_code`, `service_type`, `rates_count`, `is_active`, `rates: ProjectProviderRate[]`, `created_at`.
- **Propiedades Signal:** `id()`, `project_id()`, `subject_id()`, `name()`, `tax_code()`, `service_type()`, `rates_count()`, `is_active()`, `rates: WritableSignal<ProjectProviderRateSignal[]>`, `created_at()`.
- **Mapeos Anidados (`_mappings`):** `{ rates: ProjectProviderRate }` y `{ rates: ProjectProviderRateSignal }`.
- **Métodos:** `copyFrom()`, `toDto()`, `toSignal()`, `persist()`, `toPatch()`, `clear()`.

#### 3. DTO Auxiliar de Catálogo de Tareas (`src/app/dtos/tasks/task-rate-catalog.ts` o `Task`)
Utiliza la clase `Task` / `TaskSignal` existente en `src/app/dtos/tasks/task.ts` que ya expone `id`, `code`, `name` y `cost_units: CostUnit[]` para el selector dinámico de unidades de coste.

---

## 7. Análisis del Esquema de Base de Datos (`database_schema.dbml`) y Tablas / Relaciones Necesarias

Tras auditar exhaustivamente el archivo [`database_schema.dbml`](file:///d:/program/node/laborebox/documentation/database_schema.dbml), se analiza la situación actual de las entidades de base de datos y se definen las tablas y relaciones exactas requeridas para soportar el módulo de **Proveedores y Tarifas en Proyectos**.

---

### 7.1. Diagnóstico del Esquema Existente

El esquema actual ya cuenta con las siguientes tablas base:
1. **`projects` (Líneas 128-142):** Entidad central del proyecto con `id`, `name`, `address_id`, `is_active`, etc.
2. **`subjects` (Líneas 187-210):** Entidad unificada de sujetos con `id`, `tax_name`, `commercial_name`, `tax_code`, `address_id`, `phone`, `email`, `iban`, `is_active`.
3. **`subject_roles` (Líneas 212-220):** Relación M:N de roles (`EMPLOYEE`, `ADMINISTRATIVE_ENTITY`, `CUSTOMER`, `PROVIDER`).
4. **`supplier_profiles` (Líneas 268-281):** Perfil especializado 1:1 de proveedores con `subject_id`, `activity`, `income_expense_type`, `pyg_account`, `warehouse_code`.
5. **`tasks` (Líneas 506-538):** Catálogo maestro de tareas agrícolas globales.
6. **`CostUnit` Enum (Líneas 37-44):** Unidades base de medición (`HOUR`, `KG`, `UNIT`, `TREES`, `HECTARE`, `METER`).
7. **`contracts` (Líneas 311-343):** Contratos laborales donde ya existen las claves `provider_subject_id` y `relationship_type` (`ETT` o `SUBCONTRACT`) para empleados externos.

**Brecha detectada en el DBML actual:**  
Actualmente existe `project_administrative_entities` (Línea 298) para vincular Entes Administrativos a Proyectos, pero **no existe la tabla pivot para vincular Proveedores a Proyectos (`project_providers`) ni la tabla para almacenar las tarifas pactadas por tarea (`project_provider_rates`)**.

---

### 7.2. Nuevas Tablas Necesarias y Especificación DBML

Para cubrir el diseño de Figma y las reglas de negocio, se definen las dos siguientes tablas:

#### 1. Tabla `project_providers` (Pivot M:N Proyecto ↔ Proveedor)
Formaliza la asignación de un proveedor a un proyecto específico, gestionando su estado operativo dentro del mismo.

> [!IMPORTANT]
> **Regla de Enlace Universal a `subjects`:** En la arquitectura de LaboreBox, todas las relaciones foráneas de negocio enlazan **directamente contra la tabla madre `subjects.id`** (filtrando por su rol en `subject_roles` = `PROVIDER`), **NUNCA** contra las subtablas o perfiles accesorios como `supplier_profiles`. `supplier_profiles` es únicamente una extensión 1:1 de datos tributarios/contables del sujeto.

```dbml
Table project_providers {
  id integer [primary key, increment]
  project_id integer [ref: > projects.id, not null, note: 'Proyecto en el que opera el proveedor']
  subject_id integer [ref: > subjects.id, not null, note: 'Enlace directo al Sujeto (tabla madre subjects) con rol PROVIDER']
  is_active boolean [default: true, note: 'Estado operativo del proveedor en este proyecto']
  assigned_at timestamp [default: `CURRENT_TIMESTAMP`, note: 'Fecha de vinculación al proyecto']
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    (project_id, subject_id) [name: 'idx_proj_prov_unique', unique]
    project_id [name: 'idx_proj_prov_project']
    subject_id [name: 'idx_proj_prov_subject']
    is_active [name: 'idx_proj_prov_status']
  }
  note: 'Vinculación de Proveedores (Sujetos con rol PROVIDER) a Proyectos específicos'
}
```

#### 2. Tabla `project_provider_rates` (Tarifas y Vigencias por Tarea)
Almacena el histórico de precios acordados con el proveedor para cada tarea agrícola dentro de ese proyecto:

```dbml
Table project_provider_rates {
  id integer [primary key, increment]
  project_provider_id integer [ref: > project_providers.id, not null, note: 'Proveedor vinculado al proyecto']
  task_id integer [ref: > tasks.id, not null, note: 'Tarea a la que aplica el cuadro de precios']
  start_date date [not null, note: 'Fecha de inicio de vigencia de la tarifa']
  end_date date [null, note: 'Fecha de fin de vigencia (NULL = tarifa activa en vigor)']
  prices json [not null, note: 'Diccionario JSON con los importes según CostUnit: {"HOUR": 12.50, "KG": 0.15}']
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    project_provider_id [name: 'idx_ppr_provider']
    task_id [name: 'idx_ppr_task']
    (project_provider_id, task_id) [name: 'idx_ppr_prov_task']
    (project_provider_id, task_id, start_date) [name: 'idx_ppr_prov_task_start']
  }
  note: 'Histórico de tarifas y precios pactados por tarea y periodo de vigencia para cada proveedor en el proyecto'
}
```

---

### 7.3. Diagrama Entidad-Relación (Alcance del Módulo: 2 Tablas Nuevas)

Para la implementación de este módulo **únicamente es necesario crear 2 tablas nuevas** (`project_providers` y `project_provider_rates`), ya que `projects`, `subjects` y `tasks` ya existen en el sistema, mientras que los contratos, activos y albaranes pertenecen a otros módulos o fases posteriores:

```mermaid
erDiagram
    PROJECTS ||--o{ PROJECT_PROVIDERS : "vincula a (1:N)"
    SUBJECTS ||--o{ PROJECT_PROVIDERS : "es vinculado (1:N)"
    
    PROJECT_PROVIDERS ||--o{ PROJECT_PROVIDER_RATES : "posee tarifas (1:N)"
    TASKS ||--o{ PROJECT_PROVIDER_RATES : "tarifa por tarea (1:N)"

    PROJECT_PROVIDERS {
        int id PK "Nueva tabla"
        int project_id FK "projects.id (Existente)"
        int subject_id FK "subjects.id [rol PROVIDER] (Existente)"
        boolean is_active "Estado en proyecto"
        timestamp assigned_at
    }

    PROJECT_PROVIDER_RATES {
        int id PK "Nueva tabla"
        int project_provider_id FK "project_providers.id (Nueva)"
        int task_id FK "tasks.id (Existente)"
        date start_date "Inicio vigencia"
        date end_date "Fin vigencia (null = en vigor)"
        json prices "Precios por CostUnit: {HOUR: 12.50, KG: 0.15}"
    }

    PROJECTS {
        int id PK "Existente"
        string name
    }

    SUBJECTS {
        int id PK "Existente"
        string tax_name
        string tax_code
    }

    TASKS {
        int id PK "Existente"
        string code
        string concept
    }
```

---

### 7.4. Especificación Detallada de Foreign Keys (Claves Foráneas)

A continuación se detalla la matriz completa de claves foráneas requeridas entre las 2 nuevas tablas y las tablas maestras existentes:

| Tabla Origen (Hija) | Columna FK | Tabla Destino (Padre) | Columna PK | Acción `ON DELETE` | Acción `ON UPDATE` | Justificación de Integridad |
|---|---|---|---|---|---|---|
| `project_providers` | `project_id` | `projects` | `id` | `RESTRICT` | `CASCADE` | No se puede eliminar un proyecto si tiene proveedores vinculados con histórico. |
| `project_providers` | `subject_id` | `subjects` | `id` | `RESTRICT` | `CASCADE` | El proveedor debe existir en la tabla madre `subjects` (rol `PROVIDER`). Borrado restringido. |
| `project_provider_rates` | `project_provider_id` | `project_providers` | `id` | `CASCADE` | `CASCADE` | Si se elimina la vinculación del proveedor (solo si no tiene albaranes), sus tarifas configuradas se eliminan en cascada. |
| `project_provider_rates` | `task_id` | `tasks` | `id` | `RESTRICT` | `CASCADE` | No se puede eliminar una tarea del catálogo maestro si tiene tarifas asociadas a proveedores. |

#### Definición DDL / SQL de las Claves Foráneas:

```sql
-- 1. Foreign Keys para project_providers
ALTER TABLE project_providers
  ADD CONSTRAINT fk_proj_prov_project
    FOREIGN KEY (project_id) REFERENCES projects(id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT fk_proj_prov_subject
    FOREIGN KEY (subject_id) REFERENCES subjects(id)
    ON DELETE RESTRICT ON UPDATE CASCADE;

-- 2. Foreign Keys para project_provider_rates
ALTER TABLE project_provider_rates
  ADD CONSTRAINT fk_ppr_project_provider
    FOREIGN KEY (project_provider_id) REFERENCES project_providers(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT fk_ppr_task
    FOREIGN KEY (task_id) REFERENCES tasks(id)
    ON DELETE RESTRICT ON UPDATE CASCADE;
```

---

### 7.5. Reglas de Negocio e Integridad en Base de Datos

1. **Restricción de Unicidad (`Unique Constraint`):**
   - En `project_providers`: `UNIQUE(project_id, subject_id)` impide vincular dos veces al mismo proveedor en un mismo proyecto.
2. **Restricción de Solapamiento Temporal:**
   - Para un mismo par `(project_provider_id, task_id)` no pueden coexistir tarifas activas con rangos de fechas solapados. Al registrar una nueva tarifa con fecha de inicio, la anterior se cierra automáticamente (`end_date = nueva_start_date - 1`).
3. **Protección de Histórico:**
   - La restricción `RESTRICT` garantiza que la integridad referencial impida borrar sujetos o tareas que formen parte de tarifas de proyectos activos.
4. **Desacoplamiento con Fases Posteriores:**
   - La clave primaria de `project_providers.id` queda lista para ser referenciada como clave foránea en futuros módulos (partes de cuadrilla, horas de personal ETT y albaranes de proveedor).




