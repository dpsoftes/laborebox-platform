## Landing Page para ETTs
Módulo diseñado para facilitar la carga masiva de personal externalizado (temporales) por parte del proveedor sin intervención directa inicial de la administración.

> [!IMPORTANT]
> **Comentario de Ivan Castillo Calle (2025-05-27):**
> MODIFICAR CONCEPTO TEMPORAL POR EXTERNO EN TODAS LAS DEFINICIONES.

### Flujo de Acceso Seleccionado
1.  **Proveedor (ETT):** El cliente de LaboreBox proporciona una URL y credenciales de acceso al proveedor externo.
2.  **Identificación Automática:** Al iniciar sesión, la plataforma identifica al proveedor de forma unívoca y vincula sus acciones a su ficha en el sistema.

### Formulario de Registro de Personal
El proveedor completa un formulario simplificado para cada trabajador temporal:
- **Nombre y Apellidos (Obligatorio).**
- **DNI / NIE / Pasaporte (Obligatorio).**
- **Fotografía del Rostro:** Formato estándar (JPG/PNG), tamaño máximo configurado en el CMS.
- **Certificado de Riesgos Laborales (PDF):** No es obligatorio para enviar el alta, pero el sistema genera una alerta visual de "Documentación Incompleta" si se omite.

### Proceso de Validación (Admin CMS)
Una vez que la ETT envía las solicitudes:
- **Estado Inicial:** "Pendiente de Revisión".
- **Rol U1 / U2:** Reciben una notificación en el Dashboard de nuevos registros pendientes.
- **Acción del Administrador:**
    - Revisión de datos y documentos.
    - **Aprobar:** El sujeto se convierte automáticamente en un **Sujeto de tipo Empleado**, vinculado al proveedor ETT, listo para ser asignado a cuadrillas.
    - **Rechazar:** Notificación a la ETT con los motivos para su corrección.

### Beneficios Funcionales
- **Agilidad:** Elimina la carga administrativa manual de datos masivos durante picos de cosecha (campañas).
- **Control de Documentación:** Asegura que todo el personal en campo posee la documentación mínima requerida antes de estar operativo.
- **Trazabilidad:** Los empleados externos heredan los costes y tarifas pactados con la ETT proveedora.
