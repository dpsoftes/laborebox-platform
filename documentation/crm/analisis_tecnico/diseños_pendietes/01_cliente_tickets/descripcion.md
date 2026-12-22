# 01. Cliente — Pestaña `Tickets`

- **Ruta funcional:** `Sujetos → Clientes → Ficha de Cliente (/customers/:id) → Pestaña: Tickets`
- **Alcance funcional:** `AF 03` (`03_sujetos_proveedores_clientes.md`) · `AF 09` (`09_tickets_almendra_aceituna.md`) · `AF 10` (`10_tickets_cereal_otros_liquidaciones.md`)
- **Pestañas existentes (solo referencia visual):** `Información básica` *(renderiza el bloque `Datos cliente` con el mismo patrón que `Datos proveedor`)*, `Contactos`, `Documentos` *(habilitar rol `CUSTOMER` en `hasDocumentsTab`)*.
- **Pestaña nueva:** **`Tickets`**

---

## 1. Flujo Completo Paso a Paso

1. **Acceso desde Sujetos / Clientes:** El usuario entra en `/customers`, localiza un cliente existente y abre su ficha (`/customers/:id`).
2. **Selección de la pestaña `Tickets`:** La pestaña solo se muestra en modo edición (`isEdit()`) cuando el sujeto tiene el rol `CUSTOMER`.
3. **Carga y cálculo de cabecera KPI:** El sistema consulta `harvest_tickets` y `liquidations` filtrados por `customer_subject_id`, excluyendo los tickets `ANULADO` del cálculo de totales (`Nº Tickets`, `Kg Finca`, `Kg Entrada Sucia`, `Kg Ticket (Base)` e `Importe Liquidado`).
4. **Filtrado dinámico:** El usuario puede acotar por buscador (`nº ticket` o `finca`), `Proyecto`, `Cultivo Operativo` (`app_crop`) y `Estado`. Los KPIs de cabecera se recalculan en tiempo real sobre las filas filtradas.
5. **Trazabilidad y navegación:**
   - Pulsar **`Abrir ticket`** navega al detalle del ticket (`/tickets/:id`) para consultar o completar su análisis 24h y portes `104`.
   - Pulsar el enlace de **Liquidación** (o botón `Liquidación`) navega a `/liquidations/:id` para revisar el desglose económico o aplicar *Acierto de Precio*.
   - Pulsar **`Abrir en módulo Tickets ↗`** salta a `/tickets?customerId=:id` para crear nuevos tickets o ejecutar liquidaciones en lote.
   - Pulsar **`Exportar Excel / PDF`** genera el informe comercial del cliente con los filtros activos.

---

## 2. Estados del Ticket y Reglas UX

| Estado | Cuándo aplica | Badge | Regla UX / Comportamiento |
| :--- | :--- | :---: | :--- |
| **`Pendiente análisis`** | Faltan campos obligatorios de análisis 24h según `app_crops` | Ámbar | Suma kilos en KPIs, pero no tiene liquidación ni importe |
| **`Listo para liquidar`** | Análisis 24h completo, pendiente de agrupar | Azul | Disponible para liquidar desde `/tickets` |
| **`Liquidado`** | Incluido en una liquidación cerrada | Verde | Muestra enlace clicable a `/liquidations/:id` e importe liquidado |
| **`Anulado`** | Baja lógica con motivo obligatorio (auditoría 3 años) | Rojo suave | Nunca se borra físicamente; **excluido de sumatorios de kilos e importes** |

---

## 3. Especificación de Pantalla y Reglas de Negocio
- **Tarifas comerciales:** No se configuran ni editan en esta ficha global; su alcance es **por proyecto** y se gestionan en **`Proyecto → Clientes`**.
- **Columnas de tabla:** `Nº Ticket`, `Fecha`, `Proyecto / Finca`, `Cultivo / Variedad`, `Kg Finca`, `Kg Entrada`, `Kg Ticket`, `Estado`, `Liquidación`, `Importe (€)`, `Acciones`.

---

## 4. Repercusión en Otros Procesos
- **Módulo Tickets y Liquidaciones (`/tickets`, `/liquidations`):** Toda alta, análisis o liquidación ejecutada allí se refleja inmediatamente en esta pestaña.
- **PYG Global:** Los importes liquidados mostrados coinciden 1:1 con los ingresos imputados al cliente y a los Entes Administrativos en el PYG.
