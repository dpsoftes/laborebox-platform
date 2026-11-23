# 07. Almacenes y Depósitos

## Gestión de Almacenes

El módulo de Almacenes centraliza el inventario físico de insumos, herramientas y repuestos de cada proyecto. Cada almacén pertenece a una explotación concreta dentro del proyecto.

### Pantalla principal de Almacenes (tarjetas por almacén)
- **Nombre del Almacén.**
- **Ubicación** (referencia a sector o mapa).
- **Capacidad (m²)** (opcional).
- **Indicador visual** si hay albaranes pendientes de validar.
- **Acciones:** Ver (detalle del stock), Editar, Borrar (solo si no tiene movimientos; si no, se desactiva), Albaranes, Histórico de movimientos.

### Formulario Alta / Edición de Almacén
- Nombre, Ubicación/sector, Capacidad, Activo (Sí/No).

---

## Stock del Almacén

### Listado de productos (tabla)
- **Categoría** (a definir: combustible, fitosanitario, consumible, herramienta, otros, etc.).
- **Nombre del producto.**
- **Nº de Referencia:** Obligatorio para fitosanitarios (vienen del ministerio).
- **Dosis:** Obligatorio para fitosanitarios.
- **Formato** (antes "Tamaño"): ej. Garrafa 5L, Caja 10kg.
- **Unidades disponibles.**
- Acciones: Editar, Eliminar.

> [!NOTE]
> Documento V2: "Parte de los productos vendrán dados del ministerio para la categoría de fitosanitarios. De estos productos solo se podría actualizar el stock, no editar ningún otro dato."

### Alta de productos en stock (dos formas)
1. **Alta nueva:** Con todos los datos. El producto pasa a estar disponible a nivel "Universo" para otros almacenes.
2. **Alta mediante buscador:** Selección de productos ya dados de alta a nivel universo.

### Histórico de movimientos del almacén
Cada movimiento registra:
- Fecha y hora, usuario responsable, producto y cantidad.
- **Acción:**
  - **Entrada:** Llega stock → requiere registrar albarán.
  - **Salida:** Se utilizan productos.
  - **Ajuste:** Regularización de stock (sin albarán). Guardar motivo y usuario.
- **Origen:** Manual, Tarea, Albarán.

---

## Albaranes del Almacén

Cada albarán del almacén contiene:
- Imagen del albarán (desde app o CMS).
- Estado: En tramitación / Tramitado.
- Proveedor asociado.
- Fecha de recepción, Fecha de facturación (editable).
- **Acción:** Entrada / Salida / Ajuste (con motivo y usuario).

**Sección de productos del albarán:**
- Nombre del producto, Categoría, Formato, Cantidad.

> [!IMPORTANT]
> Documento V2: "La sociedad (Ente Administrativo) se seleccionará cuando se vaya a emitir la factura, no en este paso."

---

## Gestión de Depósitos

Los depósitos almacenan líquidos o materiales a granel consumibles (Gasoil, Agua, Fertilizante, Fitosanitario, Abono, Nutriente, etc.).

### Pantalla principal (tarjetas por depósito)
- Nombre, Tipo de producto, Stock actual, Capacidad total, Coste medio por litro/kg.
- Estado (activo/inactivo), Ubicación (enlace a mapa).
- **Gráfico de nivel visual** (% del depósito ocupado).
- **Acciones:** Ver, Editar, Borrar (lógico), Albaranes, Histórico de movimientos.

### Formulario Alta / Edición de Depósito
- Nombre, Tipo de producto (selector: Agua, Gasoil, Fitosanitario, Abono, Nutriente, etc.).
- Litros / Kg actuales (stock inicial), Capacidad total.
- Coste medio por unidad (editable), Activo/Inactivo.
- Ubicación (seleccionable en mapa).

---

## Albaranes de Depósitos

Misma estructura que los albaranes de almacén. Cada albarán contiene:
- Imagen, Proveedor (obligatorio), Fecha de entrada, Estado.
- **Acción:** Entrada / Salida / Ajuste (con motivo y usuario).
- Por línea: Producto, Categoría, Formato, Descripción, Cantidad, Fecha, Usuario.

> [!IMPORTANT]
> Documento V2: "La sociedad se seleccionará cuando se vaya a emitir la factura, no en este paso."

Una vez tramitado, actualiza automáticamente la cantidad en el depósito y queda en el histórico.

---

## Histórico de Movimientos de Depósitos

Cada acción que modifica el stock queda registrada con:
- Fecha y hora, Tipo de operación (Entrada/Salida/Ajuste), Cantidad modificada (+/-).
- Usuario responsable, Motivo o contexto.

> [!NOTE]
> Documento V2: El contexto (tarea que originó el movimiento) solo se conoce si alguna tarea regulariza automáticamente el stock (riego, aplicación de fitosanitario, abono en riego, etc.).

### Funcionalidades clave
- **Ajuste manual:** El administrador puede "Validar" ajustes del encargado desde el histórico.
- **Trazabilidad obligatoria** en cada modificación.
- Consumo de un depósito vinculable a tarea/usuario (ej.: 100L de agua en riego → se descuenta automáticamente).
