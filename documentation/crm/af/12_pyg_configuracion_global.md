# 12. Usuarios, Configuración Global y PYG

## Gestión de Usuarios (CMS y App)
Módulo para el control de accesos, perfiles y estados de los usuarios del sistema (CRUD completo).

### Ficha de Usuario
- **Datos Básicos:** Nombre, apellidos, email (identificador), contraseña (con confirmación).
- **Imagen de Perfil.**
- **Idioma preferido.**
- **Estado:** Activo / Inactivo.
- **Asignación de Rol:** Vinculación con un rol predefinido (U1-U7).
- **Acceso:** Web / Móvil / Ambas.
- **Proyectos Asignados:** Definición del ámbito de visibilidad del usuario.

### Acciones Administrativas
- **Confirmación de Email:** Estado de validación del registro.
- **Filtrado y búsqueda:** Por nombre, email o rol.
- **Acceso directo a Sujetos:** Para creación/edición del usuario vinculado.
- **Sistema piramidal de herencia:** U1 puede hacer todo lo que hacen U2, U3, U4 y U5. Y así sucesivamente hasta U5.

---

## Configuración Global
Secciones maestras que alimentan los catálogos de todo el sistema y definen su comportamiento.

### Tareas Globales (Catálogo)
Gestión del catálogo de tareas que afecta a todos los proyectos.

**Estructura:** Hay que distinguir entre los **grupos de tareas** (G1-G9) y las **tareas dentro de cada grupo** (ej.: G1 → 101. Recolección cuadrilla).

**CRUD completo:**
- Crear tarea nueva.
- Editar tarea existente.
- Eliminar tareas (con validación de que no esté en uso).
- Listar y buscar tareas.

**Estructura de una tarea (ver tabla en 08_tareas_cuadrillas.md).**

**Relación con proyectos:**
- Solo se pueden seleccionar tareas activas de este catálogo global desde los proyectos.
- No se pueden crear tareas directamente desde un proyecto.

### Cuaderno de Campo (Normativa)

> [!NOTE]
> Documento V2: "La estructura definitiva del cuaderno de campo está pendiente de ser publicada por la Junta de Andalucía. Este módulo se encuentra en fase de definición técnica sujeta a futuras adaptaciones normativas."

El sistema generará automáticamente un informe estructurado por proyecto con los datos requeridos por la normativa, construido a partir de: Campañas, Actividades/tareas, Fincas/parcelas (SIGPAC), Tratamientos, Riegos, Cosechas.

**Contenidos típicos del cuaderno:**

1. **Información general de la explotación:** Titular (nombre, NIF), ubicación, parcelas con superficie y coordenadas, cultivo y códigos SIGPAC.

2. **Tratamientos fitosanitarios:** Fecha, producto (nombre comercial y materia activa), dosis/volumen, parcela tratada, plaga objetivo, identificación del aplicador, número de registro.

3. **Fertilización:** Fecha, tipo (orgánico/mineral), producto, dosis, parcela.

4. **Riegos:** Fecha, volumen, método (goteo, aspersión, gravedad...).

5. **Cosechas:** Fecha por cultivo/parcela, rendimiento (kg/ha), destino de producción.

**Integración:** Datos generados automáticamente sin duplicar registros. Cuando se complete la definición normativa, se añadirá exportación oficial (PDF / XML).

### Configuración Económica
- Parámetros base para cálculos de costes por país (España / Portugal).

### País
- Configuración específica por país para la lógica de SIGPAC, plan contable, etc.

---

## Módulo PYG (Pérdidas y Ganancias)

### Objetivo del módulo
Proporciona una visión detallada y desglosada de:
- **INGRESOS**
- **GASTOS**
- **RESULTADO FINAL:** EBITDA, Resultado antes de impuestos, Resultado Neto.

Todo agrupado por: Campaña, Actividad, Categoría contable, Subcategoría, Dimensiones imputables (persona, proveedor, cliente, parcela, variedad, insumo).

### Funcionamiento Global
Al entrar al módulo, el usuario:
1. **Selecciona el país:** España o Portugal.
2. El sistema muestra:
   - **Ingresos** → agrupados por categorías (Ventas Olivar, Prestación de servicios, Subvenciones, etc.).
   - **Gastos** → agrupados por tipo (Gastos Anuales Cultivo, Recolección, Transformación, Gastos Generales, etc.).
3. Cada categoría se desglosa por subtipo (MO, Maquinaria, Compras, Suministros) y columnas con dimensiones asociadas.

### Datos que se muestran automáticamente
- **Plan contable:** Columna G para ESP, F para PT.
- **Campaña:** Del proyecto, editable mediante desplegable.
- **Actividad:** Producción, General, Transformación, etc.
- **Activos fijos / Naturaleza:** Bolsa MO, Suministros, Maquinaria, etc.
- **Tipo I/G:** Gastos Personal, Suministros, Compras, Ingresos Venta, etc.
- **Tarea:** G2. Poda, G3. Labor suelo, etc.
- **Centro de coste / Parcela.**
- **Persona / Proveedor / Cliente / Variedad / Insumo.**
- Todos los campos son **filtrables y exportables a Excel**.

### Dimensiones del PYG

**Dimensión País:** España (codificación 70/6xx) y Portugal (71/6xx con diferencias en subplanes).

**Dimensión Tipo de Ingreso:** VENTAS, GENERALES, INGRESO.

**Categorías:**
- OLIVAR: ACEITE o MESA.
- CEREAL, ALMENDRA, PRESTACIÓN SERVICIO.
- ARRENDAMIENTOS, SUBVENCIONES, EXTRAORDINARIA, FINANCIACIÓN.

**Plan contable:**
- Olivar Aceite (España): `70 → subplan 700`.
- Portugal: `71 → subplan 712`.
- Ingresos extraordinarios/financiación: rango `76/79`.

**Actividad:**
- PRODUCCIÓN: por recolección o venta directa.
- SERVICIO: prestación de un servicio.
- GENERAL: otros ingresos no ligados a producto.

### Funciones automáticas del módulo
- Recálculo en tiempo real según se modifiquen campañas, tareas o cualquier dimensión.
- Líneas precargadas por categoría contable.
- **Cálculo de importe basado en:**
  - Bolsa de mano de obra.
  - Bolsa de horas máquina.
  - Albaranes asignados.
  - Tickets liquidados.
  - Gastos generales prorrateados.
- Vista de detalle por línea contable (modo desglose).

### Vista Resumen Final
- **EBITDA**
- **Resultado antes de Impuestos.**
- **Impuesto de Sociedades.**
- **Resultado Neto.**
- Todo desglosado por campaña y actividad.
- **Trazabilidad (Drill-down):** Desde una celda del PYG hasta el documento origen (factura, ticket o parte de horas).
- **Exportación** a Excel para análisis externo.
