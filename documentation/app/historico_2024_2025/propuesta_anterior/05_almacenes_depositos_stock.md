---
description: Definición funcional consolidada de Almacenes, Stock y Depósitos (V6, abril 2025)
---

# 05. Almacenes, Stock y Depósitos

**Fuente:** [`19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6.md`](../fuentes_md/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6.md).

---

## 1. Almacenes

- **Listado:** Muestra todos los almacenes vinculados al proyecto con nombre y número total de productos almacenados.
- **Detalle de productos:** Lista los artículos con `Nombre del producto`, `Tamaño` (ej. *Garrafa de 20 L*) y `Cantidad` (campos editables).
- **Histórico de movimientos:** Cada modificación registra `Fecha modificación`, `Tamaño/Formato`, `Cantidad` y `Usuario` responsable (incluyendo regularizaciones de tratamientos con sus observaciones).
- **Alta y entradas por albarán:**
  - **Nuevo artículo:** modal con `nombre`, `categoría`, `tamaño`, `cantidad`, `comentarios` y fotografía del albarán físico.
  - **Actualización de stock:** permite incrementar stock de artículos existentes adjuntando fotografía del albarán.

---

## 2. Depósitos

- **Listado:** Muestra `Nombre`, `Capacidad`, `Stock actual` y `Localización`.
- **Acciones disponibles:**
  - **Editar stock** *(Encargado)*: permite ajustar el stock actual indicando obligatoriamente el motivo en **Observaciones** y adjuntando una **fotografía**.
  - **Repostar** *(Operario / Encargado)*: modal que solicita `vehículo`, `cantidad en litros` y **fotografía obligatoria del contador del depósito** mostrando el stock.
  - **Histórico:** muestra `usuario`, `cantidad movida`, `fecha` y `vehículo` implicado.

---

## 3. Funcional y Flujo Definitivo Consolidado (Post-cambios 2024–2025)

### Decisiones tomadas vs. descartadas
- **Descartado:** Ajustar stock de depósitos o almacenes sin dejar trazabilidad de usuario/motivo; repostar combustible sin evidencia fotográfica del contador.
- **Consolidado:** Separación clara entre **Almacenes** (productos envasados, altas y entradas por albarán con foto, regularizaciones automáticas desde tratamientos) y **Depósitos** (fluidos a granel con repostaje por vehículo + foto obligatoria del contador y edición manual restringida con observaciones + foto).

### Descripción funcional definitiva
El módulo de **Stock** permite al Operario consultar depósitos y registrar repostajes con evidencia fotográfica del contador, mientras que Encargado y Técnico gestionan tanto el inventario de **Almacenes** (altas, entradas de albarán con foto, edición de formatos/cantidades e histórico con regularizaciones de tratamientos) como la regularización de **Depósitos**.

### Flujo de trabajo definitivo

```mermaid
flowchart TD
    A["Stock / Depósitos"] --> B["Almacenes (Encargado / Técnico)"]
    A --> C["Depósitos (Operario / Encargado / Técnico)"]
    B --> B1["Ver almacén y productos (tamaño/cantidad)"]
    B1 --> B2["Alta artículo o Entrada por albarán (+ foto albarán)"]
    B1 --> B3["Consultar histórico (incluye regularizaciones de tratamientos)"]
    C --> C1["Repostar: Vehículo + Litros + Foto obligatoria del contador"]
    C --> C2["Editar stock (Encargado): Nuevo stock + Observaciones + Foto"]
    C --> C3["Consultar histórico de movimientos"]
```
