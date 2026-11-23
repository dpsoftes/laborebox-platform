# 06. Activos

## Gestión de Activos
El submódulo Activos permite la gestión de todos los elementos físicos o humanos que intervienen directa o indirectamente en un proyecto.

### Clasificación de Activos
1. **Activos Fijos:** Son los de los **Entes Administrativos**. Tienen ciclo de vida largo, amortización y seguros.
2. **Activos Eventuales:** Elementos en alquiler o de uso temporal, **son los de los Proveedores**. Pueden incluir personas, equipos, vehículos, etc.

---

## Formulario de Alta / Edición de Activo

### Dimensiones de configuración
- **Nº / Código del activo** (ej.: V.01, GEN.00, VH.01) → **Obligatorio y único.**
- **Nombre del activo** (ej.: "TOYOTA RAV5" o "EXPLOTACIÓN GENERAL PRODUCCIÓN").
- **Actividad asociada:** Producción / General / Ventas / Producc|General / No procede.
- **ID:** Identificador técnico (matrícula, serial, etc.).
- **Selector de Ente Administrativo:** Si se selecciona, el activo es **"Fijo"** y no se puede seleccionar Proveedor.
- **Selector de Proveedor:** Si se selecciona, el activo es **"Eventual"** y no se puede seleccionar Ente Administrativo. Se mostrarán los proveedores que **no sean entes administrativos** dentro del proyecto.
- **Persona asociada** (solo al seleccionar Proveedor, opcional —puede asignarse después—).
- **Activo:** Checkbox para indicar si está en uso activo o no.

### Datos contables y de amortización (solo para activos Fijos)
- **Fecha de alta / Fecha de baja** (si aplica).
- **Años de amortización** (si aplica).
- **Valor de adquisición.**
- **Valor residual de venta.**
- **Último día de amortización** (calculado automáticamente).
- **Vencimiento del seguro** (si aplica).
- **Prima del seguro (€).**
- **Observaciones** (campo libre).
- **Cuenta PyG:** Código contable para Pérdidas y Ganancias.
- **Ente Administrativo al que pertenece** (obligatorio).
- **Explotación vinculada** (rellenada automáticamente).

> [!NOTE]
> Documento V2: "Campos como 'No procede' deben poder seleccionarse cuando el activo no es fijo."

---

## Funcionalidades del módulo
- **CRUD completo:** Crear, modificar, dar de baja (lógica) y listar activos.
- **Distinción entre activo fijo y eventual** por tipo y ciclo de vida.
- **Asociación a proyecto, ente administrativo o proveedor, y explotación.**
- **Trazabilidad de amortización y seguros.**
- **Relación con personas** (por ejemplo, en vehículos personales o herramientas asignadas).
