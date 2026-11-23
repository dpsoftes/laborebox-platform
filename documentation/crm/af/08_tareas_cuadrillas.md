# 08. Tareas y Cuadrillas

## Gestión de Tareas (en el Proyecto)
El módulo de Tareas dentro del proyecto permite gestionar todas las actividades operativas asignables a trabajadores o cuadrillas, vinculadas a parcelas y centros de coste.

### Clasificación de Tareas Globales (G1 a G9)
Las tareas se clasifican en grupos globales y dentro de estos, en subtareas concretas:

- **G1. Recolección**
- **G2. Poda y Desvareto**
- **G3. Labores de suelo**
- **G4. Plantación y Reposición**
- **G5. Aplicación Fito y Fertilizantes**
- **G6. Riego**
- **G7. Varios**

> [!IMPORTANT]
> Documento V2: La tarea predefinida **706** se rellena desde la app móvil. Se debe habilitar un campo de observaciones. Si un trabajador asignado a un proyecto realiza la tarea en otro proyecto, usa el campo observaciones para indicar sobre qué proyecto trabajó. Esto generará una incidencia (AÚN POR DEFINIR) o se gestionará mediante albarán de categoría "Tarea 706", permitiendo seleccionar proyecto, finca, parcela y tarea para obtener la tarifa asignada.

- **G8. Transporte**
- **G9. Maquila (Industria)**
- **G9. Ir a otra explotación:** Aquí se incluirán las tareas necesarias. El trabajador puede seleccionar cualquier tarea disponible dentro del proyecto, finca y parcela que seleccione. Misma lógica de albarán que la tarea 706.

Cada proyecto puede personalizar qué grupos y subtareas estarán habilitados.

---

## Estructura de una Tarea (Configuración Global → Tareas)

Al crear una nueva tarea se completa el siguiente formulario:

| Campo | Descripción |
|---|---|
| **Código** | Autogenerado por fecha o manual |
| **Nombre** | Nombre libre descriptivo |
| **Tipo de tarea** | Desplegable G1-G9 |
| **Tipo de coste** | €/hora, €/kg, €/Unidad, €/Hectárea. Puede llevar varios tipos. |
| **Tratamiento** | Sí / No |
| **Externos** | Sí / No |
| **Genera albarán** | Sí / No |
| **Activo** | Sí / No |
| **Requiere apero/combustible** | Booleano |
| **Requiere pantalla complementaria** | Booleano |
| **Solo improductiva** | Booleano: restricción de zona |
| **Campaña siguiente** | Flag si se ejecutará en campaña siguiente |
| **Reparto por parcelas** | Flag si requiere reparto |
| **Repartir entre cuadrillas** | Flag si se reparte entre cuadrillas ese día |

> [!NOTE]
> **Cuadrilla asignada** y **Duración estimada de la cuadrilla** se configuran desde el proyecto, no a nivel global.

### Relación con los proyectos
- Desde el proyecto, solo se pueden seleccionar tareas activas registradas en este catálogo global.
- **No se pueden crear nuevas tareas desde un proyecto**; deben venir de la Configuración Global.
- Las tareas se asignan a campañas, maquinaria o partes según lo definido aquí.

---

## Gestión de Cuadrillas

Las cuadrillas son agrupaciones de trabajadores supervisadas por un responsable técnico (manijero o encargado).

### Características generales
- **CRUD completo solo desde CMS** (crear, editar, eliminar y asignar trabajadores).
- **No están ligadas a campañas.**
- Se visualizarán todas las cuadrillas del proyecto, tanto las creadas desde la app como desde el CMS.

### Datos estructurales de una cuadrilla
- **Nombre:** Campo libre definido por el usuario.
- **Código:** Generado automáticamente por el sistema (no editable ni visible por defecto).
- **Encargado / Manijero:** Seleccionable desde lista de empleados con rol de manijero.
- **Nº de personas asignadas:** Contador.

### Creación de cuadrilla
- **Desde App:** Solo creación (nombre, código, manijero, buscador de trabajadores por reconocimiento facial o nombre, alta de nuevos trabajadores).
- **Desde CMS:** Creación + asignación de trabajadores (buscador o alta directa).

### Asignación de trabajadores
- Se pueden añadir empleados ya dados de alta o crearlos directamente.
- Asignación mediante selector múltiple.
- **Cada trabajador solo puede estar en una cuadrilla activa a la vez.**
- Listado visible en la cuadrilla: nombre completo, DNI, puesto, fecha de asignación y botón de "quitar".

### Cuadrillas creadas desde la app
- Se integran automáticamente en el CMS.
- Solo se pueden editar desde el CMS.
- Visible en ficha: Manijero, lista de operarios, fecha de creación, número de personas, historial de modificaciones.
