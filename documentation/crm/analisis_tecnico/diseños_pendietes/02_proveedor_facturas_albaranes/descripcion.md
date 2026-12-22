# 02. Proveedor — Pestaña `Facturas y Albaranes`

- **Ruta funcional:** `Sujetos → Proveedores → Ficha de Proveedor (/providers/:id) → Pestaña: Facturas y Albaranes`
- **Alcance funcional:** `AF 03` (`03_sujetos_proveedores_clientes.md`) · `AF 11` (`11_facturas_incidencias_admin.md`)
- **Pestañas existentes (solo referencia visual):** `Información básica` *(completar `Datos proveedor` con `Tarea vinculada`, `Producto principal`, `Sociedad/Explotación` y `Saldo actual DL`)*, `Contactos`, `Documentos` *(habilitar `PROVIDER` en `hasDocumentsTab` para compliance SS/Hacienda)*.
- **Pestaña nueva:** **`Facturas y Albaranes`**

---

## 1. Flujo Completo Paso a Paso

1. **Acceso desde Sujetos / Proveedores:** El usuario abre la ficha de un proveedor (`/providers/:id`). En cabecera se muestra el **`Saldo actual (DL)`** calculado automáticamente.
2. **Selección de la pestaña `Facturas y Albaranes`:** Visible en modo edición (`isEdit()`) cuando el sujeto tiene rol `PROVIDER`. *(El nombre evita colisionar con la pestaña `Documentos` de certificados SS/Hacienda)*.
3. **Conmutación de sub-vista `[Facturas | Albaranes]`:**
   - **En `Facturas`:** lista todas las facturas recibidas de ese proveedor en cualquier proyecto, permitiendo filtrar por buscador (`nº` o `concepto`), `Proyecto` y `Estado` (`Pendiente`, `Pagada`, `Vencida`). Desde cada fila se abre el detalle rápido (`Ver`) o se descarga el **`PDF`** original.
   - **En `Albaranes`:** lista los albaranes (`delivery_notes`) del proveedor en todos los proyectos con su detalle de líneas (`producto`, `unidad`, `cantidad`, `precio`), la factura a la que están vinculados (`Sin facturar` si aún está pendiente) y el acceso al **`Adjunto`** escaneado (`Ver detalle` / `Descargar`).
4. **Exportación:** Botón `Exportar` para descargar el extracto filtrado de facturas o albaranes.

---

## 2. Estados y Reglas de Negocio

| Documento | Estado | Badge | Regla UX / Origen |
| :--- | :--- | :---: | :--- |
| **Factura** | `Pendiente` / `Pagada` / `Vencida` | Ámbar / Verde / Rojo | Alimenta automáticamente el `Saldo actual (DL)` de cabecera |
| **Albarán** | `Pendiente` / `Validado` | Ámbar / Azul | Si ya está asociado a factura, muestra el `Nº Factura` enlazado; si no, figura como *Sin facturar* |

- **Tarifas del proveedor:** No existe tarifa global en Sujetos; las tarifas por tarea y vigencia (`project_provider_rates`) se gestionan por proyecto dentro de **`Proyecto → Proveedores`**.
- **Altas operativas:** Las recepciones de albaranes y registro de facturas se realizan en `Proyecto → Albaranes` y `Proyecto → Facturas`; esta pestaña es la vista consolidada multi-proyecto del proveedor.

---

## 3. Repercusión en Otros Procesos
- **Proyecto → Facturas / Albaranes:** Cualquier albarán validado o factura emitida/pagada en un proyecto actualiza en tiempo real esta vista y el `Saldo actual (DL)`.
- **PYG Global:** Mantiene la trazabilidad completa entre el documento del proveedor y el gasto imputado por proyecto y Ente Administrativo.
