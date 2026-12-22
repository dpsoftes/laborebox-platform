# 04. Campaña — Pestaña `Incidencias`

- **Ruta funcional:** `Campañas → Gestión Operativa de Campaña (/campaigns/:id) → Pestaña: Incidencias`
- **Alcance funcional:** `AF 11` (`11_facturas_incidencias_admin.md`) · `01-12-2026.md`
- **Pestañas existentes de Campaña (solo referencia visual):** `Diario de cuadrilla`, `Cuadrillas`, `Tickets`, `Imputaciones y consumos`, `Balance económico`, `Cierre`
- **Pestaña nueva:** **`Incidencias`**

---

## 1. Flujo Completo Paso a Paso

1. **Origen de las incidencias:**
   - **Desde App Móvil:** El trabajador, manijero o encargado selecciona el punto en el mapa de la parcela, indica tipo, descripción, adjunta fotografías y define visibilidad (`General` o `Solo administración`), entrando en estado `Abierta`.
   - **Desde CMS (esta pestaña):** El técnico o administrador pulsa **`+ Nueva incidencia`**, hace clic sobre el plano de la campaña para fijar el pin manualmente y completa `Tipo *`, `Visibilidad *`, `Descripción *`, `Coste estimado (€)` e `Imágenes adjuntas`.
2. **Seguimiento en `[Tabla | Mapa]`:**
   - En vista **`Tabla`**, el usuario filtra por `Estado` (`Abierta` / `Cerrada`) y `Visibilidad` (`General` / `Solo admin`), consulta `Fecha`, `Fecha cierre`, `Parcela`, `Usuario` e `Imágenes`.
   - En vista **`Mapa`**, visualiza los pines codificados por color (`Rojo` = Abierta, `Verde` = Cerrada) sobre las parcelas de la campaña.
3. **Valoración económica (`coste_estimado`):** El administrador o técnico puede introducir o editar en cualquier momento el campo **`Coste estimado (€)`** directamente en la tabla (para roturas de maquinaria, daños en cultivo o pérdidas).
4. **Cierre y reapertura:** Al pulsar **`Cerrar`**, la incidencia pasa a `Cerrada` y registra automáticamente su **`Fecha cierre`**; si requiere seguimiento adicional, puede reabrirse (`Reabrir`, limpiando `Fecha cierre`).

---

## 2. Estados y Visibilidad

| Atributo | Valores | Regla UX / Negocio |
| :--- | :--- | :--- |
| **Estado** | `Abierta` / `Cerrada` | Al cerrar se registra `Fecha cierre`; en mapa cambia el color del pin |
| **Visibilidad** | `General` / `Solo admin` | Las marcadas como `Solo admin` quedan ocultas para perfiles de campo (`U4.1`, `U5`) |

---

## 3. Repercusión en Otros Procesos
- **Balance Económico de Campaña y PYG Global:** El `coste_estimado` imputa directamente al centro de coste / parcela / campaña afectada.
- **App Móvil:** Sincronización bidireccional de incidencias abiertas y su estado (respetando la restricción de `Solo admin`).
