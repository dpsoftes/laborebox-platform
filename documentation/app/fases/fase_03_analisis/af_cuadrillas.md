# Análisis Funcional: Módulo de Cuadrillas y Diario de Cuadrillas

**Documento Fuente:** *Analisis_funcional_Laborebox_Roles_Operario_Encargado_Tecnico_v4.docx* (v4 - 26/06/2026, Bluumi).  
**Ubicación en AF:** [`documentation/af/03b_rol_encargado_cuadrillas.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/af/03b_rol_encargado_cuadrillas.md), [`documentation/af/05_flujos_reglas_mensajes.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/af/05_flujos_reglas_mensajes.md), [`documentation/af/06_planificacion_premisas.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/af/06_planificacion_premisas.md) y [`documentation/af/07_anexo_capturas.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/af/07_anexo_capturas.md).  
**Rol Principal:** Encargado de Campo.

---

## 1. Alcance y Propósito Funcional

Dentro del rol **Encargado**, el módulo de cuadrillas constituye el eje de coordinación de la mano de obra en las explotaciones agrícolas. Su propósito funcional abarca:
1. **Administración de Cuadrillas:** Creación, configuración y mantenimiento de grupos de trabajo vinculados a la campaña.
2. **Pasar Lista y Asignación de Personal:** Identificación de operarios a pie de campo (mediante búsqueda en base de datos, alta manual o reconocimiento facial) y su asignación a la cuadrilla de la jornada.
3. **Diario de Cuadrilla (Parte Diario):** Registro diario de actividad que consolida operarios fijos, personal eventual, servicios externos de ETT, servicios de maquinaria/vehículos con albaranes adjuntos, parcelas trabajadas, tipo de tarea global y validación formal.

---

## 2. Matriz de Requisitos Funcionales e Identificadores (AF)

A continuación se detallan los requisitos funcionales catalogados oficialmente en el apartado **4.7** del Análisis Funcional:

| ID Requisito | Funcionalidad | Descripción Funcional | Resultado Esperado |
| :--- | :--- | :--- | :--- |
| **ENC-CUA-01** | **Listado y creación de cuadrillas** | Muestra el catálogo de cuadrillas existentes con su código identificativo y número de personas asignadas. Permite dar de alta una nueva cuadrilla. | El encargado administra y organiza los grupos de trabajo de la campaña. |
| **ENC-CUA-02** | **Reconocimiento facial / Pasar lista** | Permite reconocer e identificar a un trabajador para asignarlo ágilmente a la cuadrilla de la jornada. | La app agiliza la toma de asistencia e identificación de operarios en campo. |
| **ENC-CUA-03** | **Alta manual y búsqueda** | Flujo de contingencia si no se reconoce al trabajador o no se dispone de biometría: permite buscar al operario en base de datos o registrarlo manualmente. | El sistema garantiza la continuidad operativa sin bloqueos tecnológicos. |
| **ENC-CUA-04** | **Diario de cuadrilla** | Permite seleccionar fecha y cuadrilla, registrando el Manijero responsable, parcela/centro de coste, tipo de tarea, trabajadores eventuales, servicios externos, datos diarios y trabajadores fijos. | El parte diario de la cuadrilla queda completado y listo para su validación. |
| **ENC-CUA-05** | **Documentación adjunta** | Permite digitalizar y adjuntar albaranes, partes de horas o justificantes firmados asociados a los servicios externos o personal ETT. | La justificación documental queda vinculada y trazada en el registro de la jornada. |

---

## 3. Flujos de Negocio según el Análisis Funcional

### 3.1. Flujo A: Creación y Gestión de Cuadrillas Maestras
```
[Inicio: Diario de Cuadrillas] 
       │
       ▼
[Listado de Cuadrillas Existentes] 
       │
       ├─► Visualiza: Código de cuadrilla y n.º de personas asignadas
       │
       ▼ (Acción: "Crear nueva cuadrilla")
[Formulario de Alta de Cuadrilla]
       │
       ├─► 1. Nombre de la cuadrilla (Obligatorio)
       ├─► 2. Código alfanumérico (Obligatorio)
       ├─► 3. Selección de Manijero responsable (Obligatorio)
       │
       ▼ (Acción: "Crear / Guardar")
[Cuadrilla creada y disponible en la campaña]
```

### 3.2. Flujo B: Pasar Lista y Asignación de Trabajadores
```
[Selección de Cuadrilla y Fecha]
       │
       ▼
[Operativa de Asistencia / Pasar Lista]
       │
       ├────────────────────────┬────────────────────────┐
       ▼                        ▼                        ▼
[Reconocimiento Facial]    [Búsqueda en BBDD]       [Alta Manual en Campo]
(ENC-CUA-02)              (ENC-CUA-03)             (ENC-CUA-03)
       │                        │                        │
       ├─ Operario identificado ├─ Filtro texto/DNI      ├─ Foto obligatoria
       │                        │  (Excluye ya fichados) ├─ Datos personales/DNI
       │                        │                        ├─ Puesto y Contrato
       │                        │                        └─ Sociedad / ETT
       ▼                        ▼                        ▼
[Mensaje MSG-06: "Trabajador reconocido / asignado con éxito"]
       │
       ▼
[Operario incorporado a la cuadrilla de la jornada]
```

### 3.3. Flujo C: Confección del Diario de Cuadrilla y Rendimientos
```
[Acceso a Diario de Cuadrilla (ENC-CUA-04)]
       │
       ├─► 1. Selección de Fecha (Calendario) y Cuadrilla
       ├─► 2. Identificación del Manijero responsable
       ├─► 3. Asignación de Parcela(s) de Cultivo / Centro de Coste
       │       └─ Registro de unidades: árboles, hectáreas, camiones, remolques
       ├─► 4. Selección del Tipo de Tarea Cuadrilla (Tarea Global)
       ├─► 5. Desglose de Mano de Obra:
       │       ├─ Trabajadores Fijos: Horas globales de la cuadrilla
       │       ├─ Trabajadores Eventuales: Horas y tareas individualizadas
       │       └─ Servicios Externos ETT: Horas por proveedor y n.º personas
       ├─► 6. Servicios de Maquinaria/Vehículos de terceros (Horas y concepto)
       ├─► 7. Documentación Adjunta (ENC-CUA-05): Fotos de albaranes/partes
       │
       ▼ (Acción: "Validar / Guardar")
[Parte diario cerrado en estado VALIDATED para costes y nóminas]
```

---

## 4. Reglas Funcionales, Validaciones y Restricciones (AF)

Las siguientes reglas están estipuladas en el apartado **7 (Reglas, validaciones y estados)** del Análisis Funcional:

1. **Campos Obligatorios de Formulario:**
   - En la creación de cuadrilla: Nombre, Código y Manijero.
   - En el parte de cuadrilla: Fecha, Cuadrilla, Tipo de Tarea y Parcela.
2. **Permisos y Ámbito del Encargado:**
   - El encargado solo puede visualizar, crear o modificar cuadrillas, trabajadores, partes y validaciones que pertenezcan a los proyectos o campañas bajo su responsabilidad directa.
3. **Flujo Alternativo Obligatorio (Fallback):**
   - El reconocimiento facial nunca debe ser un cuello de botella. Si un operario no es reconocido o no tiene datos biométricos, la aplicación debe ofrecer de forma obligatoria e inmediata la **búsqueda en base de datos** o el **alta manual completa**.
4. **Trazabilidad Documental de Terceros:**
   - Todo servicio externo de personal (ETT) o maquinaria pesada subcontratada debe permitir la captura y adjunción de justificantes/albaranes digitales.
5. **Ciclo de Estados y Validación:**
   - Las tareas y partes de cuadrilla reportados permanecen en estado **pendiente de validación / borrador** (`DRAFT`) hasta que el encargado revisa los datos y ejecuta la acción de validación (`VALIDATED`), momento en el que el parte queda bloqueado para evitar modificaciones no autorizadas.

---

## 5. Catálogo de Mensajes del Sistema y Diálogos de Interacción (AF)

| ID Mensaje | Tipo | Descripción Funcional | Comportamiento en App |
| :--- | :--- | :--- | :--- |
| **MSG-06** | **Éxito / Confirmación** | **Trabajador reconocido / asignado:** Pantalla o diálogo modal de confirmación tras identificar y asignar con éxito un operario a la cuadrilla. | Muestra `CongratsDialog` con nombre del operario y nombre de la cuadrilla, permitiendo continuar pasando lista al siguiente operario. |
| **MSG-01 / MSG-02** | **Envío / Error** | **Parte enviado / Error en envío:** Confirmación de remisión correcta del diario o advertencia de reintento en caso de corte de conexión. | Informa al usuario y asegura la persistencia de los datos para reintento. |

---

## 6. Anexo de Capturas de Referencia del Análisis Funcional

Las pantallas diseñadas para el módulo de cuadrillas en la documentación oficial de Bluumi corresponden a las siguientes capturas (almacenadas en `documentation/af/capturas/`):

| Apartado AF | Archivo de Captura | Contenido de la Pantalla |
| :--- | :--- | :--- |
| **4.7** | [`capturas/encargado_08_cuadrillas_reconocimiento.png`](file:///d:/program/node/laborebox/agrogenil-app/documentation/af/capturas/encargado_08_cuadrillas_reconocimiento.png) | Pantalla de lista de cuadrillas, alta de nueva cuadrilla y cámara de reconocimiento facial. |
| **4.7** | [`capturas/encargado_09_diario_cuadrilla_seleccion.png`](file:///d:/program/node/laborebox/agrogenil-app/documentation/af/capturas/encargado_09_diario_cuadrilla_seleccion.png) | Selector de fecha en calendario, selección de cuadrilla activa y listado de personal asistente. |
| **4.7** | [`capturas/encargado_10_diario_cuadrilla_detalle.png`](file:///d:/program/node/laborebox/agrogenil-app/documentation/af/capturas/encargado_10_diario_cuadrilla_detalle.png) | Detalle del diario: manijero, tipo de tarea cuadrilla, operarios fijos y asignación de horas particulares a eventuales. |
| **4.7** | [`capturas/encargado_11_diario_cuadrilla_servicios.png`](file:///d:/program/node/laborebox/agrogenil-app/documentation/af/capturas/encargado_11_diario_cuadrilla_servicios.png) | Detalle de servicios externos (ETT y maquinaria), subida de albaranes y selección de parcelas con rendimientos. |

---

## 7. Premisas Técnicas y de Cumplimiento (AF)

1. **Privacidad y Datos Biométricos:**
   - La funcionalidad de reconocimiento facial implica tratamiento de datos sensibles. El AF estipula que debe contar con validación expresa a nivel de consentimiento informado, protección de datos (RGPD) y medidas de seguridad antes de su despliegue operativo.
2. **Organización Modular:**
   - El módulo de cuadrillas debe implementarse de forma desacoplada y con soporte para pruebas exhaustivas en dispositivos móviles a pie de campo.
