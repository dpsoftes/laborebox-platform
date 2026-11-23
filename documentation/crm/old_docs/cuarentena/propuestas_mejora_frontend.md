# Propuestas de Mejora y Arquitectura Frontend (LaboreBox CMS)

**Fecha:** Septiembre 2026
**Documento Relacionado:** [`documentation/analisis_codigo_front_laborebox.md`](file:///d:/program/node/laborebox/documentation/analisis_codigo_front_laborebox.md)

---

## Índice de Propuestas

1. [Propuesta 1: Sistema de Traducción Reactivo de Alto Rendimiento (Solución a TranslatePipe)](#propuesta-1-sistema-de-traducción-reactivo-de-alto-rendimiento)
2. [Propuesta 2: Plan de Descomposición Modular de `dp-map.component.ts`](#propuesta-2-plan-de-descomposición-modular-de-dp-mapcomponentts)
3. [Propuesta 3: Protocolo de Retirada y Desacoplamiento de `asterion-data-table`](#propuesta-3-protocolo-de-retirada-y-desacoplamiento-de-asterion-data-table)
4. [Propuesta 4: Estrategia y Saneamiento de Pruebas Unitarias (`.spec.ts`)](#propuesta-4-estrategia-y-saneamiento-de-pruebas-unitarias-spects)

---

## Propuesta 1: Sistema de Traducción Reactivo de Alto Rendimiento

### 1.1 El Problema Actual

Actualmente, el pipe de traducción en `src/app/pipes/shared.pipes.ts`:

```typescript
@Pipe({
    name: 'translate',
    standalone: true,
    pure: false // <-- Causa de sobrecarga
})
export class TranslatePipe implements PipeTransform {
    private languageStore = inject(LanguageStore);

    transform(value: string | null, params?: any): string {
        if (!value) return '';
        return this.languageStore.translate(value, params);
    }
}
```

**Impacto:** Al ser `pure: false`, Angular lo ejecuta en **cada ciclo de detección de cambios**, para **cada string traducido** en pantalla, incluso si el usuario solo está escribiendo en un input no relacionado o moviendo el ratón. En pantallas densas con tablas y formularios, esto supone miles de ejecuciones innecesarias por segundo.

### 1.2 Soluciones Evaluadas

#### Opción A (Recomendada): Pipe Puro con dependencia del Signal de Idioma

Angular permite que un Pipe sea `pure: true` (comportamiento por defecto) si le pasamos como argumento el signal del idioma actual. Al cambiar el idioma, Angular invalida la caché del pipe y recalcula automáticamente.

**Implementación del Pipe Puro:**

```typescript
// src/app/pipes/translate.pipe.ts
import { inject, Pipe, PipeTransform } from '@angular/core';
import { LanguageStore } from '@store/language.store';

@Pipe({
  name: 'translate',
  standalone: true,
  pure: true // <-- Pureza garantizada: solo corre cuando 'key' o 'lang' cambian
})
export class TranslatePipe implements PipeTransform {
  private readonly languageStore = inject(LanguageStore);

  transform(key: string | null, lang?: string, params?: Record<string, any>): string {
    if (!key) return '';
    return this.languageStore.translate(key, params);
  }
}
```

**Uso en Plantilla:**

```html
<!-- Se pasa lang.currentLang() como trigger reactivo -->
<h1>{{ 'USERS.TITLE' | translate: lang.currentLang() }}</h1>
```

* **Ventaja:** Cero recalculo mientras no cambie el idioma o la clave. Rendimiento máximo nativo de Angular.

---

#### Opción B: Signal Helper / Directiva de Traducción Reactiva en Store

Aprovechando que Angular 21 permite invocar funciones y Signals directamente en el template de forma muy eficiente, el propio `LanguageStore` puede exponer un método reactivo memorizado:

```typescript
// Dentro de LanguageStore withMethods:
t: (key: string, params?: Record<string, any>) => computed(() => {
  store.currentLang(); // Registra dependencia reactiva
  return store.translate(key, params);
})
```

O directamente una directiva atómica:

```html
<span [dpTranslate]="'USERS.TITLE'"></span>
```

### 1.3 Recomendación de Adopción

Implementar la **Opción A** como sustituto directo en `src/app/pipes/`:

1. Separar `TranslatePipe` a su propio archivo `translate.pipe.ts`.
2. Establecer `pure: true`.
3. Ofrecer sobrecarga para que si no se pasa `lang`, use el `currentLang` inyectado, pero asegurando pureza en los renders concurrentes.

---

## Propuesta 2: Plan de Descomposición Modular de `dp-map.component.ts`

### 2.1 Diagnóstico de Complejidad

El componente [dp-map.component.ts](file:///d:/program/node/laborebox/src/app/components/shareds/dp-map/dp-map.component.ts) acumula **2.103 líneas de código**, combinando en un único artefacto:

1. Ciclo de vida e inicialización de la instancia Leaflet.
2. Carga y renderizado de teselas base (satélite, ortofoto, híbrido, catastro).
3. Conexión y parseo de peticiones WMS/WFS SIGPAC (España).
4. Conexión y parseo de parcelas y ocupaciones IFAP (Portugal).
5. Motor de dibujo interactivo de polígonos, edición de vértices y cálculo de hectáreas.
6. Gestión de eventos DOM, capas superpuestas, marcadores y diálogos modales.

### 2.2 Arquitectura Hexagonal Propuesta para el Módulo de Mapa

```
src/app/components/shareds/dp-map/
├── dp-map.component.ts                (Shell orquestador < 200 líneas)
├── dp-map.component.html
├── dp-map.component.css
├── services/
│   ├── map-instance.service.ts       (Gestión de Leaflet Map, zoom, center, viewports)
│   ├── map-layers.service.ts         (Control de capas base WMS/WMTS, opacidades y orden z-index)
│   ├── map-sigpac.service.ts         (Consultas catastrales SIGPAC España, parsing GML/JSON)
│   ├── map-ifap.service.ts           (Consultas parcelarias IFAP Portugal)
│   └── map-drawing.service.ts        (Herramientas vectoriales, snapping, edición de polígonos)
└── subcomponents/
    ├── map-toolbar/                  (Barra flotante: satélite/mapa, zoom, capas)
    ├── map-layer-selector/           (Panel lateral de visibilidad de capas)
    ├── map-feature-info-dialog/      (Popup con datos de la parcela/recinto seleccionado)
    └── map-coords-search/            (Buscador rápido por referencia catastral o coordenadas)
```

### 2.3 Especificación de Responsabilidades de los Sub-servicios

#### 1. `MapInstanceService`

- **Responsabilidad:** Instanciar el mapa Leaflet en el contenedor `#map`, configurar proyecciones CRS (EPSG:4326 / EPSG:3857), controlar eventos de movimiento (`zoomend`, `moveend`) y exponer un `Signal<L.Map | null>` reactivo.
- **Ventaja:** Ningún otro servicio interactúa directamente con el DOM; consumen la instancia a través de este servicio.

#### 2. `MapLayersService`

- **Responsabilidad:** Gestionar la colección de capas raster (IGN, Catastro, PNOA, Ortofoto Portugal). Maneja activación, desactivación y nivel de transparencia de cada capa.
- **Inputs reactivos:** Se sincroniza directamente con el input `layers()` del componente shell.

#### 3. `MapSigpacService` & `MapIfapService`

- **Responsabilidad:** Consultas especializadas por clic sobre coordenadas o referencia.
- Desacopla la lógica de negocio catastral española de la portuguesa.
- Transforma los datos crudos devueltos por el WFS/WMS en DTOs geoespaciales unificados (`GeoPolygon`, `SigpacPlot`).

#### 4. `MapDrawingService` (ya iniciado pero por desacoplar)

- **Responsabilidad:** Modos de dibujo (`polygon`, `marker`, `circle`, `measure`).
- Cálculo reactivo del área en hectáreas mediante Turf.js en tiempo real mientras el usuario añade vértices.

### 2.4 Plan de Transición sin Regresiones

1. **Fase 1:** Mantener exactamente la misma API pública de `dp-map` (los mismos `input()` y `output()` que hoy consumen `campaign-farms`, `campaign-irrigation`, `campaign-crops` y `coords-map-dialog`).
2. **Fase 2:** Extraer `MapLayersService` y `MapInstanceService` para vaciar las primeras 800 líneas de `dp-map.component.ts`.
3. **Fase 3:** Conectar `MapSigpacService` y `MapIfapService` como servicios inyectables en el inyector del componente (`providers: [MapInstanceService, MapLayersService, ...]`) para que cada instancia de mapa tenga su propio ciclo de vida aislado.

---

## Propuesta 3: Protocolo de Retirada y Desacoplamiento de `asterion-data-table`

Habiendo verificado que **no existe consumo en pantallas de negocio**, la retirada de este artefacto legacy se realizará bajo el siguiente procedimiento seguro:

### Pasos de Ejecución

1. **Paso 1: Limpieza del Root Application Config**
   En [src/app/app.config.ts](file:///d:/program/node/laborebox/src/app/app.config.ts):

   - Eliminar las importaciones de `AST_TABLE_THEME` y `AST_LABOREBOX_THEME`.
   - Eliminar el provider `{ provide: AST_TABLE_THEME, useValue: AST_LABOREBOX_THEME }`.
2. **Paso 2: Migración o Aislamiento de Sandbox de Pruebas**
   En `src/app/pages/dashboard/`:

   - En [sandbox-local](file:///d:/program/node/laborebox/src/app/pages/dashboard/sandbox-local) y [sandbox-api](file:///d:/program/node/laborebox/src/app/pages/dashboard/sandbox-api): sustituir la etiqueta `<asterion-data-table>` por `<as-data-table>` (la cual ya cuenta con su propia demo operativa en `datatable-demo`).
   - O bien, eliminar ambas rutas de prueba si `datatable-demo` ya cubre las necesidades del equipo.
3. **Paso 3: Limpieza de Proyecciones de Contenido en `as-data-table`**
   En `src/app/components/shareds/as-data-table/subcomponents/toolbar/toolbar.component.html`:

   - Renombrar o consolidar selectores residuales `[asterion-table-actions]` a `[as-table-actions]`.
4. **Paso 4: Eliminación Física del Directorio**

   - Eliminar la carpeta `src/app/components/asterion-data-table/`.
   - **Beneficio directo:** Reducción de **más de 2.000 líneas de TypeScript y SCSS**, aligeramiento inmediato del tiempo de compilación y bundle de producción.

---

## Propuesta 4: Estrategia y Saneamiento de Pruebas Unitarias (`.spec.ts`)

### 4.1 Situación

El equipo no utiliza activamente pruebas unitarias en su ciclo de desarrollo diario. Sin embargo, la presencia de archivos `.spec.ts` rotos:

- Provoca fallos en comandos automáticos de compilación/test de Angular (`ng test`).
- Ensucia los reportes de calidad del código.

### 4.2 Opciones de Acción

| Opción                                                                   | Descripción                                                                                                                                                                                                                                                               |     Esfuerzo     |                                            Recomendación                                            |
| :------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------: | :--------------------------------------------------------------------------------------------------: |
| **Opción 1: Purgado / Desactivación de Specs rotos**              | Eliminar los`.spec.ts` de componentes desatendidos (`campaign-farms.component.spec.ts`, `campaign-irrigation.component.spec.ts`, etc.) y mantener únicamente los de utilidades puras y validadores (`campaign-validators.spec.ts`, que pasa 13/13 tests limpios). |  Mínimo (< 1h)  |        **Recomendada** si el equipo no va a mantener TDD/tests en componentes visuales.        |
| **Opción 2: Configuración de Vitest + Cobertura de Lógica Core** | 1. Configurar`vite.config.ts` con soporte de alias `@store`, `@dtos`.2. Corregir los tests de campañas para adecuarlos a las propiedades actuales.3. Añadir tests unitarios a la capa crítica: `BaseDto`, `BaseSignal`, `StorageService`.                   | Medio (1-2 días) | **Recomendada** si se desea formalizar un pipeline CI/CD robusto antes de pasar a producción. |

### 4.3 Recomendación Inmediata

Aplicar la **Opción 1**:

- Conservar los tests que funcionan perfectamente y prueban lógica matemática/validación pura ([campaign-validators.spec.ts](file:///d:/program/node/laborebox/src/app/pages/campaigns/editor/validators/campaign-validators.spec.ts)).
- Retirar o renombrar temporalmente a `.spec.disabled` los tests de integración visual de componentes que quedaron desfasados, garantizando que el comando `npm test` termine en estado verde (0 errores).
