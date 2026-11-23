# 02. Sujetos y Empleados

## Módulo INFO GLOBAL
El módulo Info Global, y específicamente la sección de **Sujetos**, está diseñado para gestionar todas las personas físicas o entidades que interactúan con el sistema LaboreBox de forma centralizada.

### 2.3 Definición de Sujeto
Se define como **sujeto** a cualquier persona o entidad con relación directa o indirecta con el sistema. LaboreBox permite que un mismo sujeto posea **múltiples roles simultáneamente** (por ejemplo, ser empleado y proveedor a la vez) sin duplicar registros.

**Roles principales del sistema:**
- Empleado.
- Proveedor.
- Cliente.
- Ente Administrativo (anteriormente "Sociedad").

### Funcionalidades del módulo Sujetos
- **Alta:** Registro con datos personales, contacto, rol y otra información relevante.
- **Modificación:** Edición de datos existentes.
- **Listado:** Vista tabular filtrable por tipo (persona, proveedor, cliente), estado (activo/inactivo) y buscador.
- **Baja:**
  - Si no tiene relaciones activas → borrado lógico.
  - Si existen vinculaciones → se marca como **inactivo** manteniendo trazabilidad histórica.

---

## Flujo de Creación de un Sujeto
La creación consta de dos etapas principales:

### Etapa 1: Información Básica (Común)
- **Imagen de perfil** (opcional).
- **Nombre y apellidos**.
- **Género, fecha de nacimiento, nacionalidad**.
- **Tipo de documento** (DNI, NIF, NIE, PASAPORTE) y número.
- **Número de Seguridad Social (NUS)** (si aplica).
- **Contacto:** Email y teléfono.
- **Dirección completa:** Incluye localidad y provincia.

### Etapa 2: Asignación de Roles y Datos Específicos
Tras guardar los datos básicos, el sistema solicita los roles aplicables:
- Si se marca como **Empleado**, se habilitan datos de contratación (puesto, fecha de incorporación, tipo de contrato, roles en el sistema).
- Si se marca como **Proveedor**, se habilitan razón social, tipo de servicios, condiciones de pago, datos fiscales.
- Si se marca como **Cliente**, se configuran razón social, sector, persona de contacto y condiciones comerciales.

---

## Gestión de Empleados
Cada empleado debe completar un conjunto de datos laborales, contables y organizativos.

### Pestaña: Información Básica
Contiene los datos comunes a cualquier sujeto: nombre, documento, género, nacionalidad, dirección, etc.

### Pestaña: Contratos
Aquí se introduce toda la información laboral y organizativa del empleado.

**Datos del empleado:**
- **Tipo de contrato:** Fijo, Eventual, Externo (ETT).

> [!IMPORTANT]
> **Comentario del AF V2:** Cambiar el concepto "Temporal" por "Externo" en todas las definiciones.

- **Estado:** Activo / Inactivo (checkbox).
- **Actividad:** Producción, General, etc. Deben poder **añadirse de forma dinámica**. Referencia: ver documento PyG.
- **Tipo I/G:** Clasificación del gasto asociado (ej: `(G) Gastos Personal`). También dinámico. Referencia: ver documento PyG.
- **Fecha de alta** (automática) / **Fecha de baja** (manual, no obligatoria en el alta).
- **Fecha de suspensión:** Indica que el usuario ha sido "baneado" del contrato. La fecha de baja se modifica automáticamente si se añade suspensión.
- **Motivo de baja:** Desplegable que aparece si se asigna fecha de baja o suspensión.
- **NIF, email, teléfono** (email obligatorio solo para empleados con contrato tipo "Fijo" que sean usuarios de la aplicación).

**Información contable:**
- **Cuenta PyG:** Código contable vinculado al módulo PYG.
- **Código de sociedad:** Puede incluir varias sociedades separadas por `|` (ej.: `IM | TEC`).
- **Explotación:** Nombre o código de la explotación (ej.: `LUPITOS + ROSAL`).

**Vinculación a proveedor (solo si el contrato es tipo "Externo"):**
- **Proveedor asociado:** Desplegable con búsqueda entre proveedores activos.
- **Tipo de relación:** ETT, subcontrata. Esto depende del proveedor seleccionado, no es algo que haya que seleccionar directamente. Un proveedor puede ser ETT y subcontrata a la vez.
- **Fechas de vinculación:** Inicio y fin (opcionales).
- **Restricciones:** Solo se puede vincular a proveedores activos. Solo un proveedor a la vez; si se crea un vínculo nuevo, el anterior queda finalizado automáticamente.

**Datos específicos del contrato:**
- **Puesto:** Rol o categoría profesional (ej.: Operario).
- **Fechas:** Inicio / Suspensión / Baja.
- **Bruto anual y Precio/hora.**
- **Horas semanales** y **horas por jornada** (lunes a domingo, configurables).
- **Tareas asignadas:** Selección múltiple personalizable por proyecto.

### Tabla de Tarifas por Contrato
Permite definir complementos salariales con periodo de validez:
- **Hora extra** (€/h).
- **Plus día / mes / coche** (€/h).
- Soporta múltiples tarifas por cada contrato.
- **Solo puede haber un contrato activo a la vez.** Si se intenta crear otro, el sistema finaliza el anterior automáticamente (con notificación).

### Pestaña: Resumen de Horas (Calendario)
- Vista visual con selector de mes y día.
- **Cálculo automático:** Total trabajado (hora normal + extra), uso de coche y conversión de horas a peonadas.
- Tabla mensual con: fecha, duración de jornada, nº de peonadas, indicador de coche.

### Pestaña: Documentos del Empleado
Gestión de documentación obligatoria y opcional:
- **Documentos Obligatorios:** Tabla con fecha de expiración asignada en la carga.
- **Validación Automática:** Si los sube un administrador (U1 o U2).
- **Validación Requerida:** Si los sube una ETT (U7), deben ser validados por un administrador.
- **Documentos opcionales:** En tabla separada.

### Gestión de Bajas de Sujeto
- **Borrado Lógico:** Si el sujeto no tiene relaciones con proyectos, tickets o tareas.
- **Inactivación:** Si existen relaciones vigentes, el sujeto se bloquea para futuras asignaciones pero se mantiene por su trazabilidad histórica.
