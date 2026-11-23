# 11. Facturas, Incidencias y Roles

## Gestión de Albaranes
Los albaranes de proveedores permiten registrar la recepción de bienes y servicios sin esperar a la factura formal.

### Datos generales del albarán
- **Imagen del albarán** (subido desde app o CMS).
- **Estado:** En tramitación / Tramitado.
- **Proveedor asociado.**
- **Fecha de recepción**, **Fecha de facturación** (editable).
- **Acción:** Entrada / Salida / Ajuste (con motivo y usuario).

> [!IMPORTANT]
> Documento V2: "La sociedad (Ente Administrativo) se seleccionará cuando se vaya a emitir la factura, NO en el albarán."

### Sección de productos del albarán
- Nombre del producto, categoría, formato (no "tamaño"), cantidad.
- Búsqueda por: Fecha entrada, Fecha facturación, Estado (liquidado/no liquidado), Proveedor.

### Tramitación del albarán (cabecera)
- Logo de la empresa (cargado automáticamente).
- Datos del proveedor, Nº Albarán (autogenerado, editable), Fecha del albarán, Fecha de alta.
- **Datos del cliente (Ente Administrativo):** Nombre, domicilio, DNI/CIF, CP, teléfono, localidad, Finca, Almacén, Depósito.

### Descripción de la mercancía (por líneas)
Selector multiclase para definir el tipo de entrada. Campos comunes:
- Nombre Comercial, Nº Registro, Nº Lote, Tipo de Envase, Nº Bultos, Kgs/L Total, Precio.

**Para Reparaciones:** Selector tipo (neumáticos, equilibrado, pinchazo, alineado).

**Para Vehículos:**
- Código Interno (alias del sistema), Matrícula (autorrellenado), Conductor, DNI conductor, Horas viaje, Kms recorridos, Hora inicio/fin, Nº dietas, Combustible (litros si aplica).

**Para Personas:**
- Campo libre (buggy, quad, tractor...), Descripción, Cantidad/Tiempo, Observaciones.

### Reglas y trazabilidad
- Cada producto vinculado a una entrada/salida.
- Cada albarán asociado a una única sociedad (aunque el stock se reparta internamente).
- En ajustes: guardar motivo y usuario.

---

## Gestión de Facturas

### Flujo de creación de factura
1. **Selección del proveedor** (la sociedad asociada se auto-rellena, pero es editable).
2. **Carga de documentos** mediante Drag & Drop: se importa la carpeta escaneada del proveedor.
3. **Selección del documento** de la lista de previsualización.
4. **Autorelleno de cabecera:** Nº de Factura (manual o autogenerado), Fecha de emisión, Proveedor, Sociedad.
5. **Asociación de albaranes:** Selección de albaranes no asociados a ninguna factura (filtros por proveedor, proyecto, finca, fechas). Opción de "Alta rápida de albarán" si no está registrado. El sistema extrae automáticamente los artículos/servicios de los albaranes seleccionados.
6. **Detección de actividad del proveedor** para mostrar campos dinámicos por línea.
7. **Líneas en negativo** (consumos internos del proveedor, ej.: gasoil): vienen del albarán correspondiente.
8. **Gestión del IVA:** Global o editable por línea.
9. **Cálculo total:** Subtotal, Total IVA, Total con IVA.

### Datos de la factura
- **Cabecera:** Nº Factura, Fecha emisión, Proveedor, Sociedad, Proyecto, Finca.
- **Cuerpo:** Descripción, Cantidades, Precio unitario, IVA por línea, Total por línea, posibles líneas en negativo.
- **Acciones:** Añadir albaranes, ver traza por línea, descargar PDF, guardar como "Pendiente", avanzar a visado y pago.

> [!IMPORTANT]
> Documento V2: La modificación de la factura no será una edición directa sino que generará una nueva factura modificando el precio de todos los tickets que incluya.
> "OJO, porque si el nº de factura de acierto de precio es opcional, esto no nos sirve para controlarlo."

---

## Gestión de Incidencias

### Reporte desde App (flujo completo)
1. Selección en el mapa del lugar de la incidencia.
2. Formulario: Tipo, Descripción, Imágenes adjuntas, Visibilidad (General / Solo administración).
3. Vista previa del parte y confirmación.

### Gestión desde CMS
- Listado de incidencias del proyecto con filtros: Estado (Abiertas/Cerradas), Usuario, Fecha, Tipo.
- Por cada incidencia: Ubicación en mapa, imágenes, descripción, tipo, fechas apertura/cierre, usuarios.
- **Alta de incidencia desde CMS:** Selección manual en mapa + formulario idéntico al de la app.

### Coste asociado a la incidencia
- Campo `coste_estimado` (numérico con decimales).
- Permite añadir en la creación o modificar en cualquier momento.
- Útil para: Analítica PyG, asociación a centros de coste o campañas específicas.

---

## Roles y Permisos

### Roles CMS

Se pueden crear roles personalizados con checkboxes por sección:
- **Proyectos, Campañas, Tareas, Activos, Cuadrillas, Trabajadores, Almacenes, Depósitos, Tickets, Incidencias, Configuración Global, Facturación, Analítica.**
- Cada sección: Ver / Crear / Editar / Eliminar.
- **Rol Superadministrador:** Acceso completo e inalterable.

### Roles App

Permiten configurar el acceso a:
- Diario de tareas, Aplicación de tratamientos, Registro de riegos, Pluviómetros, Puntos fijos, Incidencias.
- Gestión de cuadrillas (creación, reconocimiento facial, asignación).
- Histórico de tratamientos, Regularización de stock, Repostaje y depósitos.
- Registro de asistencia, validaciones, Cierre de tratamientos.

> [!IMPORTANT]
> Los permisos de App **no se pueden editar desde la app**, solo desde el CMS por un usuario con privilegios.

### Perfil de Roles (U1 a U7)

Sistema piramidal: U1 puede hacer todo lo que hacen U2, U3, U4 y U5.

| Rol | Tipo | Web | Móvil |
|---|---|---|---|
| **U1 – Superadministrador** | CMS+App | Acceso completo (no limitable) | Solo lectura |
| **U2 – Administrador Parcial** | CMS+App | Todos los módulos filtrados por proyectos asignados | Solo lectura de sus proyectos |
| **U3 – Técnico** | CMS+App | Cuaderno electrónico + funciones de app en web | Flujo definido para técnico |
| **U4 – Encargado** | CMS+App | Sus proyectos asignados + funciones de app en web | Flujo definido para encargado |
| **U4.1 – Manijero** | Solo App | Sin acceso | Flujo de U5 + "Pasar lista" + "Diario de cuadrillas" (sin "Validar y enviar"). Solo sus cuadrillas asignadas. |
| **U5 – Trabajador** | Solo App | Sin acceso | Flujo definido para trabajador |
| **U6 – Gerencia** | CMS+App | Sus proyectos solo lectura | Sus proyectos solo lectura + reportar incidencias |
| **U7 – ETT** | Solo Web | Solo módulo Sujetos (visualizar, alta y exportar empleados temporales) | Sin acceso |

### Creación / Edición de Rol
- **Paso 1:** Nombre del rol, Tipo (CMS / App / CMS+App), Estado (Activo/Inactivo).
- **Paso 2:** Permisos CMS (checkboxes por módulo con Ver/Crear/Editar/Eliminar).
- **Paso 3:** Permisos App (checkboxes por funcionalidad móvil).
- **Paso 4:** Asignación de usuarios (opcional). Búsqueda por nombre, email, DNI.
- **Acciones:** Guardar, Cancelar, Eliminar rol (solo si no está asignado).
