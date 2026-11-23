# 03. Proveedores y Clientes

## Gestión de Proveedores
Los proveedores representan a personas físicas o jurídicas que suministran bienes o servicios (insumos, maquinaria, personal externo, etc.) a la organización.

### Datos Generales del Proveedor
Los siguientes campos son **obligatorios para crear el sujeto proveedor:**
- **Nombre (Razón Social)** y **Alias (Nombre comercial).**
- **CIF/NIF.**
- **Persona de contacto.**
- **Email y teléfono.**
- **Dirección, Localidad, Provincia, Código Postal** (Opcionales en la creación).

Los siguientes campos **no son necesarios para crear el sujeto** (se completan después):
- **Actividad:** Descripción general del servicio o producto ofrecido.
- **Tipo I/G (Ingreso/Gasto):** Ejemplo: `(G) GASTOS GENERALES`.
- **Tarea vinculada:** Relación con una tarea operativa específica.
- **Código de Almacén Asociado:** Si el proveedor entrega mercancía.
- **Producto/insumo principal:** Si aplica.
- **Cuenta PyG (Contable):** Relación con los códigos contables del módulo de Pérdidas y Ganancias (ej.: `610 | 310`).
- **Sociedad vinculada / Explotación asociada.**
- **Saldo actual (DL):** Campo de cálculo automático en base a operaciones registradas.

### Histórico de Documentos
Desde la ficha del proveedor se centraliza la trazabilidad de las transacciones:

**Facturas:**
- Número de factura, fecha de emisión, importe total, IVA aplicado.
- Estado: pendiente / pagada / vencida.
- Fecha de vencimiento, concepto y archivo adjunto (PDF).
- Proyecto asociado.

> [!NOTE]
> A la factura se le podrán asociar albaranes.

**Albaranes:**
- Número de albarán, fecha, proyecto o explotación asociada.
- Detalle de productos/servicios: unidad de medida, cantidad, precio unitario y archivo adjunto (opcional).

### Tarifas por Proveedor
- **Asignación por Proyecto:** Se pueden definir tarifas específicas por proyecto.
- **Tarifas por Tarea:** Permite asignar un precio por tarea y por periodo de fecha dentro de cada proyecto.
- **Tipo de Coste:** Las tarifas se basan en el tipo de coste asignado a la tarea vinculada. También sirve para los cálculos de trabajadores con tipo de contrato "Externo".

---

## Gestión de Clientes
Los clientes son las entidades que adquieren los productos o servicios generados en los proyectos. Su estructura funcional es similar a la de proveedores.

> [!NOTE]
> Documento V2: "Se trata igual que un proveedor".

### Datos Generales del Cliente
- **Nombre Fiscal** y **Alias.**
- **CIF/NIF (Obligatorio).**
- **Nº S/Conta:** Código contable (generado o importado desde contabilidad).
- **Contacto:** Persona de contacto, email y teléfono.
- **Actividad:** Tipo de actividad económica (ej.: VENTAS).
- **Tipo I/G:** Indicador del tipo de movimiento (`I = Ingreso`).
- **Código de Almacén:** Identificador logístico (si aplica).
- **Cuenta PyG:** Códigos contables asociados (ej.: `70 | 71`).
- **Saldo (DL):** Cálculo automático del saldo dentro del sistema.
- **Sociedad (Ente Administrativo):** Sociedad interna titular de la facturación (Obligatorio).
- **Explotación:** Unidad de explotación a la que se asocia el cliente (asignada automáticamente).

### Tarifas Comerciales por Ticket
Los clientes poseen tarifas configuradas **por proyecto**, basadas en cultivo, variedad y periodo de fechas. Puede no tener fecha de fin.

**Almendro:**
- **Servicios de industria:**
  - Descapotado (despela): número con 3 decimales.
  - Secado (secagem): número con 3 decimales.
  - Pre-secado: número con 3 decimales.

**Olivar (Aceite):**
- **Maquila (Descuento):** número con 2 decimales.
- **Acidez:** Rango entre 2 números con dos decimales. Se definirán 3 rangos de acidez personalizables por cliente. A cada rango se le asigna un tipo mediante selector: AOVE, Aceite Virgen o Aceite Lampante. Cada rango solo puede tener un tipo y no se pueden repetir.
  - Ej: `0 – 0.45 / 0.45 – 0.70 ...`

**Olivar (Mesa):**
- **Maquila (Descuento):** número con 2 decimales.
- **Calibre medio:** número entero. Determina la calidad del fruto (calibre o perdigón) medido en unidades por kilo.
  - Habrá dos campos: "Unidades por kg Calibre" y "Unidades por kg Perdigón".
  - **Este parámetro es solo informativo, no modifica ningún parámetro calculado.**

**Cereal:**
- **Maquila (Descuento):** número con 2 decimales.

### Funcionalidades de Cliente
- **Alta mediante formulario o importación desde ERP.**
- **Búsqueda Avanzada:** Filtros por nombre, CIF, cuenta contable o alias.
- **Acceso a Tickets:** Botón directo para visualizar todos los tickets relacionados con el cliente.
- **Exportación:** Generación de informes en Excel y PDF.
