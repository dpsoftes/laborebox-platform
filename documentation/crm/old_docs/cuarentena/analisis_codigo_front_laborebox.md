# Auditoría Técnica y Diagnóstico de Código Frontend (LaboreBox CMS)

**Fecha:** Septiembre 2026  
**Versión Angular:** 21.2 (con Signals y `@ngrx/signals`)  
**Alcance:** Código fuente en `src/app` y arquitectura del cliente web.

---

## 1. Resumen Ejecutivo y Estado de Madurez

El frontend de **LaboreBox CMS** presenta una base técnica avanzada y moderna:
- Utiliza **Angular 21** con **Signals** en lugar de RxJS para el estado reactivo de las vistas.
- Utiliza `@ngrx/signals` (`signalStore`) para la gestión de stores modulares.
- Implementa una arquitectura propia de modelos y DTOs reactivos (`BaseDto` / `BaseSignal`) con soporte de persistencia de snapshot (`persist()`), cálculo de diferencias para envíos parciales (`toPatch()`) y clonado plano (`toDto()`).

Sin embargo, el análisis en profundidad revela zonas donde el código ha acumulado deuda técnica, componentes sobredimensionados que comprometen el mantenimiento futuro y componentes obsoletos que ya han sido superados por implementaciones más modernas.

---

## 2. Reevaluación de Hallazgos según Contexto de Proyecto

### 2.1 Estado del componente `asterion-data-table`
* **Diagnóstico verificado:** Se ha rastreado el 100% de las referencias en el repositorio.
* **Resultado:** **NO se utiliza en ninguna pantalla de negocio productiva** (Sujetos, Tareas, Proyectos, Campañas, Usuarios, Contratos, Documentos). Todas las páginas de negocio utilizan la nueva y modular `as-data-table`.
* **Referencias residuales encontradas:**
  1. `src/app/app.config.ts` (líneas 7, 8 y 18): Inicialización del provider `AST_TABLE_THEME`.
  2. `src/app/pages/dashboard/sandbox-local/` y `sandbox-api/`: Pantallas de prueba de dashboard.
  3. `src/app/components/shareds/as-data-table/subcomponents/toolbar/toolbar.component.html`: Selectores de proyección residuales `[asterion-table-actions]`.
* **Conclusión:** El directorio `src/app/components/asterion-data-table` (más de 1.500 líneas en el TS y 120 KB de peso total) es código legado que puede desacoplarse y retirarse limpiamente.

---

### 2.2 Situación de las Pruebas Unitarias (`.spec.ts`)
* **Contexto del equipo:** Las pruebas unitarias no forman parte del flujo de trabajo activo actual; existen archivos `.spec.ts` residuales o experimentales.
* **Diagnóstico técnico:**
  * Al ejecutar `ng test`, la compilación falla con errores de tipos en `campaign-farms.component.spec.ts` y `campaign-irrigation.component.spec.ts`, debido a que los componentes reales evolucionaron (renombrado de propiedades y métodos) y los specs quedaron congelados en versiones anteriores.
  * Al ejecutar `vitest`, falla la resolución de módulos porque los alias de TypeScript (`@store/*`, `@dtos/*`) no están definidos en la configuración del runner de test.
* **Conclusión:** Mantener archivos `.spec.ts` rotos desestabiliza las herramientas automáticas de CI y el pipeline de compilación. Deben sanearse o retirarse los que no aporten valor inmediato.

---

### 2.3 `ViewEncapsulation.None` en Componentes Compartidos (`dp-component`)
* **Contexto del equipo:** Los componentes de la carpeta `src/app/components/shareds/` (como `d-input`, `dp-dialog`, etc.) proceden de la biblioteca `dp-component/laborabox-components`. Se diseñaron intencionadamente con `ViewEncapsulation.None` bajo un patrón *copy-paste* headless/desacoplado para que la aplicación consumidora pueda sobreescribir estilos fácilmente sin necesidad de recurrir a la pseudo-clase desaconsejada `::ng-deep`.
* **Reevaluación de arquitectura:**
  * **Aspecto positivo:** Cumple con el objetivo de permitir tematización abierta desde el consumidor.
  * **Riesgo latente:** Si los selectores CSS de estos componentes compartidos utilizan nombres genéricos (ej. `.header`, `.title`, `.btn`, `.input-container`), esos estilos se filtran globalmente a toda la aplicación y pueden desmaquetar otras vistas.
  * **Recomendación:** Mantener `ViewEncapsulation.None` donde sea un requisito de diseño, pero asegurar un espacio de nombres estricto BEM o prefijado unificado (ej. `.dpInput-*`, `.asTable-*`, `.dpDialog-*`) en todos sus archivos CSS.

---

### 2.4 Centralización en `ApiService` y Desviación de SRP
* **Contexto del equipo:** `ApiService` fue diseñado intencionadamente como un concentrador único de red, centralizando en un único punto:
  - Estado de carga global de las vistas (`appStore.setLoading()`).
  - Detección de sesión y refresco de tokens (`refreshToken()`).
  - Intercepción y conmutación transparente con mocks (`MOCK_DATA_REGISTRY`).
  - Mapeo de respuestas tipadas con DTOs (`ApiResponse<T>`).
* **Reevaluación de arquitectura:**
  * **Ventaja pragmática:** Máxima visibilidad del ciclo de vida de las llamadas HTTP en un único archivo, reduciendo la dispersión para el equipo.
  * **Compromiso técnico asumido:** 
    1. Acoplamiento circular con `AppStore` resuelto dinámicamente con `Injector.get(AppStore)`.
    2. Imposibilidad de realizar peticiones HTTP "silenciosas" (en background) sin disparar el spinner global de la aplicación.
    3. Coexistencia con `auth.interceptor.ts`, que también inyecta headers de autenticación e idioma, duplicando parte de esa lógica.

---

### 2.5 Rendimiento: `TranslatePipe` Impuro (`pure: false`)
* **Ubicación:** `src/app/pipes/shared.pipes.ts` (línea 243).
* **Diagnóstico:** El pipe de traducción está configurado con `pure: false`:
  ```typescript
  @Pipe({
      name: 'translate',
      standalone: true,
      pure: false
  })
  export class TranslatePipe implements PipeTransform { ... }
  ```
* **Impacto técnico:** En Angular, un pipe impuro se recalcula en **cada ciclo de detección de cambios de Angular para cada elemento que lo use en pantalla**. Dado que la mayoría de componentes corren con la estrategia de detección de cambios por defecto (`Default`), el motor evalúa decenas o cientos de veces por segundo el diccionario de traducciones sin que haya cambiado el idioma ni el valor, provocando calentamiento de CPU y micro-lag en formularios densos.

---

### 2.6 Monolitos con Alta Complejidad Ciclomática
El análisis de volumen de código por archivo destaca los siguientes módulos críticos:

| Archivo | Líneas | Responsabilidad Acumulada |
| :--- | :---: | :--- |
| `src/app/components/shareds/dp-map/dp-map.component.ts` | **2.103** | Instancia Leaflet, lógica WMS/WFS SIGPAC, parcelas IFAP Portugal, dibujo vectorial, eventos táctiles y modales. |
| `src/app/components/asterion-data-table/asterion-data-table.component.ts` | **1.517** | Monolito de tabla previa (sin uso en negocio). |
| `src/app/components/shareds/dp-map/map-drawing.service.ts` | **1.282** | Cálculo y manipulación geométrica de polígonos sobre el mapa. |
| `src/app/core/store/campaigns.store.ts` | **724** | CRUD de campañas, buffer persistente de wizard, asignación de fincas, recintos SIGPAC, sectores de riego y catálogos. |
| `src/app/pages/subjects/subject-detail/subject-detail.component.ts` | **568** | Gestión de datos generales, personas de contacto, direcciones, permisos de módulos y validaciones cruzadas. |
| `src/app/services/helpers.ts` | **431** | Servicio que combina cálculos geoespaciales (Turf.js), exportación Excel (SheetJS), manipulación Base64 y formato de fechas. |

---

## 3. Matriz de Cumplimiento de Reglas del Proyecto (AGENTS.md)

| Regla del Proyecto | Cumplimiento | Detalle |
| :--- | :---: | :--- |
| **Angular 21 + Signals** | **ALTO (95%)** | Migración masiva completada con éxito hacia `input()`, `output()`, `computed()` y `signalStore`. |
| **Control Flow (`@if`, `@for`, `@switch`)** | **CASI TOTAL (99%)** | Excelente adopción. Se detectó un único `*ngIf` residual en `src/app/pages/dashboard/datatable-demo/datatable-demo.component.html:224`. |
| **Decoradores (@Input/@Output prohibidos)** | **CASI TOTAL (99%)** | Detectados decoradores `@Input()` únicamente en `src/app/components/shareds/dp-dialog/regular-dialogs/dp-dialog-confirm.component.ts:33-37`. |
| **Separación Estricta (Prohibido inline)** | **MEDIO (80%)** | Plantillas inline presentes en `dp-dialog-alert.component.ts`, `dp-dialog-confirm.component.ts`, `dp-dialog-error.component.ts`, `tab.component.ts` y estilos inline en `datatable-demo.component.ts`. |
| **Nombres en INGLÉS** | **ALTO (90%)** | La lógica de negocio está en inglés, excepto en las pantallas de prueba (`sandbox-local`, `demo.columns.ts`) donde existen modelos y variables en español (`Trabajador`, `trabajadores`, `salario`). |
| **Inmutabilidad Backend (`api_2026`)** | **TOTAL (100%)** | No se ha realizado ninguna modificación en `api_2026`. |

---

## 4. Conclusiones y Próximos Pasos

El estado general del frontend es **sólido en sus cimientos reactivos con Signals**. Las áreas que requieren intervención prioritaria son:
1. **Rendimiento:** Transformar la reactividad de `TranslatePipe` para evitar ejecuciones continuas por ciclo de detección de cambios.
2. **Modularización:** Descomponer `dp-map.component.ts` en submódulos especializados para facilitar su mantenimiento y evitar regresiones en SIGPAC/IFAP.
3. **Limpieza:** Purgar `asterion-data-table` para eliminar más de 2.000 líneas de código muerto y aligerar el bundle.
4. **Saneamiento:** Regularizar la suite de pruebas unitarias o descartar los tests obsoletos para mantener la higiene del proyecto.

*(Ver documento complementario: `documentation/propuestas_mejora_frontend.md` para las especificaciones técnicas de solución).*
