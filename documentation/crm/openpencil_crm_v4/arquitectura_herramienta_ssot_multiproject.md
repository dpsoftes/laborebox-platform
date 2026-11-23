# Arquitectura Base: Herramienta SSOT Multi-Proyecto para Arquitectos

**Propósito:** Especificación base para construir una aplicación/CLI de gobernanza técnica multi-proyecto que centralice la Fuente Única de la Verdad (SSOT) y verifique de forma **100 % determinista** la alineación entre diseño, contratos y código real.

---

## 0. Contexto: Rol del Arquitecto y Problemática Actual

### Rol y Responsabilidades
- Diseño el esquema de base de datos.
- Diseño los endpoints que deberá usarse en el backend y serán usados tanto por el CRM como por la app móvil.
- Diseño la estrategia de Cubits, modelos, DTOs así como la forma de conexión con el backend, y de igual modo la forma de actuar con su base de datos local en cuanto a la app móvil.
- En cuanto al front, hago todo, junto con un programador colaborador al que le doy las tareas de maquetación y si acaso de creación. Diseño los DTOs y los stores correspondientes, así como la unión con el backend.

### El Problema
- No tengo una visión global de todo el conjunto; debo ir de un proyecto a otro y, mediante herramientas de prompting, crear `.md` que definan los procesos.
- No tengo control en tiempo real de los endpoints desarrollados.
- Mi única fuente de la verdad actual es `database_schema.dbml` y `swagger_es.yml`, y los DTOs, modelos y endpoints los voy alineando con ellos de forma manual y saltando de un proyecto a otro.
- Para comunicación con backend, me sirvo de creación de `.md` basados en el skill `clickup-publish` con los que doy la orden para que se creen las tareas correspondientes a alteración de base de datos o creación de las API.

---

## 1. Concepto Central

La aplicación gestiona **Workspaces / Proyectos Globales** (ej. *LaboreBox*). Cada Workspace apunta a una **carpeta raíz** y declara explícitamente qué **subproyectos** y **artefactos de verdad** lo componen.

Nada se infiere por "magia": toda relación y verificación se basa en configuración explícita, parsers deterministas y consultas a grafos de código (`.codegraph/`) cuando existan.

---

## 2. Estructura de Configuración (`ssot.config.json` / `.yaml`)

Cada proyecto registrado en la herramienta se define mediante un manifiesto declarativo:

```json
{
  "projectName": "LaboreBox",
  "rootPath": "D:/program/node/laborebox",
  "sourcesOfTruth": {
    "dbml": ["documentation/database_schema.dbml"],
    "openapi": ["documentation/swagger_es.yml"],
    "functionalAnalysis": [".agents/workflows/af/"],
    "processDocs": ["documentation/"],
    "design": [
      {
        "provider": "openpencil",
        "target": "CRM V4",
        "scope": "crm-web"
      },
      {
        "provider": "figma",
        "fileKey": "<FIGMA_FILE_KEY>",
        "scope": "mobile-app"
      }
    ]
  },
  "repositories": [
    {
      "id": "backend",
      "role": "api",
      "path": "api_2026",
      "tech": "node|php|python|...",
      "codegraph": "api_2026/.codegraph"
    },
    {
      "id": "crm-web",
      "role": "frontend-web",
      "path": "src",
      "documentation": "documentation",
      "tech": "angular-21",
      "stateManagement": "ngrx-signals",
      "codegraph": ".codegraph"
    },
    {
      "id": "mobile-app",
      "role": "frontend-mobile",
      "path": "agrogenil-app",
      "documentation": "agrogenil-app/documentation",
      "tech": "flutter",
      "stateManagement": "bloc-cubit",
      "codegraph": "agrogenil-app/.codegraph"
    }
  ]
}
```

---

## 3. Motores Deterministas (Sin Heurísticas Opacas)

La aplicación debe dividirse en **4 motores deterministas** independientes:

### 3.1. Motor de Ingesta de Contratos, Diseño y Procesos
- **Parser DBML:** Extrae tablas, columnas, tipos, claves primarias/foráneas y relaciones.
- **Parser OpenAPI/Swagger:** Extrae `path`, `method`, `operationId`, `requestBody` (schemas/DTOs), `responses` y tags/módulos.
- **Indexador de AF y Procesos:** Lee los `.md` del Análisis Funcional (`.agents/workflows/af/`) y de los **análisis de procesos locales** de cada subproyecto (`documentation/`, `agrogenil-app/documentation/`) para enlazar cada flujo de negocio con sus pantallas, endpoints y stores/cubits.
- **Conector de Diseño (MCP OpenPencil / MCP Figma):** Se conecta directamente al **MCP de OpenPencil** o al **MCP de Figma** (con soporte de exportación JSON como respaldo) para extraer páginas, frames (`id`, `name`) y campos visibles, permitiendo mapear `Frame -> Ruta/Componente` y detectar frames sin implementar o pantallas sin diseño.

### 3.2. Motor de Inspección de Código Real (CodeGraph-First)
- **Prioridad 1 — CodeGraph (`.codegraph/`):** Si el subproyecto dispone de base de datos CodeGraph, la herramienta consulta directamente el grafo SQLite/indexado para obtener:
  - Rutas/Controladores registrados en el Backend.
  - Clases/Interfaces/DTOs, Stores (`ngrx/signals`) y Cubits (`flutter_bloc`) en los Frontends.
  - Relaciones de dependencia reales entre servicios, DTOs y endpoints.
- **Prioridad 2 — Parsers AST / Regex deterministas:** Si un subproyecto no tiene `.codegraph/`, usa extractores específicos por stack (rutas Express/Nest/Laravel, servicios Angular, repositorios Dart).

### 3.3. Motor de Cruce y Detección de Brechas (Diff Engine)
Ejecuta comparaciones exactas y genera un informe de estado por endpoint/tabla/módulo:
1. **Swagger vs. Backend (`api_2026`):**
   - `IMPLEMENTED`: Existe en Swagger y en las rutas del Backend.
   - `MISSING_IN_BACKEND`: Definido en Swagger, no encontrado en Backend.
   - `UNDOCUMENTED_IN_SWAGGER`: Existe en Backend, falta en Swagger.
2. **DBML vs. Backend / Modelos:** Tablas o columnas modificadas en DBML que no reflejan los modelos/migraciones.
3. **Swagger vs. Frontends (`CRM` / `App Móvil`):**
   - Qué endpoints consume cada Store/Cubit.
   - Qué campos del DTO en Swagger faltan o divergen en los modelos de Angular/Flutter.

### 3.4. Motor de Salida y Trazabilidad
- **Matriz de Trazabilidad Viva (Vista Principal):**
  `Módulo / AF` → `Tabla DBML` → `Endpoint Swagger` → `Estado Backend` → `Store/DTO CRM` → `Cubit/Model App`.
- **Generador de Archivos `.md` (ClickUp, Tareas y Resúmenes):**
  Permite solicitar bajo demanda (desde la UI/Chat o CLI) la creación y guardado de archivos `.md` listos para usar:
  - **Tareas ClickUp** (formato compatible con `clickup-publish`) ante `MISSING_IN_BACKEND` o cambios en `DBML`/`Swagger`.
  - **Tareas técnicas** para Backend (alteración de BD / creación de API) o Frontend (maquetación, DTOs, Stores/Cubits).
  - **Resúmenes ejecutivos y de impacto** por módulo o proyecto.

---

## 4. Arquitectura Tecnológica y Estructura Propuesta

- **Modelo elegido:** **Cliente Web (SPA) + Servidor Local Node.js (TypeScript)**. Se descarta Electron para evitar sobrecarga de memoria y empaquetado innecesario; el servidor Node.js accede directamente al sistema de archivos, a `.codegraph/` (SQLite) y expone los resultados como **CLI + API REST local** (consumible tanto por la UI web como por agentes de IA).
- **Frontera estricta de IA:**
  - **Capa Determinista (0 % IA):** Parseo de `.dbml` (`@dbml/core`), `.yml` (`swagger-parser`), consultas a `.codegraph/` (`better-sqlite3`) y cálculo de *diffs*.
  - **Capa Asistida por IA (Opcional, sobre el JSON verificado):** Mapeo semántico inicial entre texto libre (AF / procesos / frames) y contratos, redacción de tareas (ClickUp/Markdown) y **Chat / Copiloto de Arquitectura en el Front (`web/`)** para consultar todo el proyecto y pedir informes bajo demanda (estado por módulo, brechas, impacto de cambios en BD) alimentado exclusivamente por el JSON determinista generado por `core/`.
  - **Configuración de Endpoint IA (en `web/` y config global):** Campo explícito para indicar **`URL` y `Puerto`** del proveedor de IA (compatible con APIs OpenAI/Ollama/LM Studio locales o remotas), además del modelo y `apiKey` opcional.

### Estructura de Carpetas de la Herramienta
```text
ssot-architect/
├── core/                  # Motores deterministas (ingesta, codegraph, diff) + CLI
├── server/                # API REST local (Node.js) que expone el core y lanza auditorías
├── web/                   # SPA ligera (visualización de matriz, brechas y exportador)
├── ai/                    # Adaptador opcional (mapeo semántico y redacción sobre JSON)
└── workspaces/            # Manifiestos ssot.config.json por proyecto (LaboreBox, etc.)
```

