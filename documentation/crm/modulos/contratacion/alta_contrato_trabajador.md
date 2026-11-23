# Guía Funcional y Especificación de Campos: Alta de Contrato de Trabajador

Este documento detalla el análisis funcional para el proceso de **Alta de Contrato de Trabajador** en **LaboreBox CMS**, la justificación funcional de cada campo requerido y su impacto transversal en otros módulos del sistema (como Pérdidas y Ganancias, Control de Tareas/Peonadas, Liquidaciones y Gestión de Proveedores/ETT).

---

## 1. Visión General y Flujo del Proceso

El alta de contrato no ocurre de forma aislada, sino dentro del ciclo de vida del módulo de **Sujetos** y **Gestión de Empleados**.

```
[Etapa 1: Registro de Sujeto] ──► [Asignación de Rol: Empleado] ──► [Etapa 2: Pestaña Contratos]
       (Datos Identificativos)             (Habilitación de campos)          (Alta y Parámetros Laborales)
```

### Reglas de Negocio Fundamentales

1. **Rol Empleado Requerido:** Solo los sujetos clasificados con el rol de *Empleado* habilitan la pestaña y formulario de contratación laboral.
2. **Unicidad de Contrato Activo:** **Solo puede existir un contrato activo a la vez por cada trabajador.** Si se intenta crear un contrato nuevo teniendo uno previo en estado activo, el sistema finalizará automáticamente el contrato anterior (registrando la fecha de baja y enviando una notificación al administrador).
3. **Conversión Término Legacy:** Conforme al Análisis Funcional V2, el tipo de contrato anteriormente denominado *"Temporal"* pasa a nombrarse formalmente como **`Externo`** (relacionado con ETT / Subcontratas).

---

## 2. Definición Detallada de Campos, Justificación e Impacto Transversal

### 2.1. Datos Básicos del Sujeto (Fase de Pre-Contratación)

| Campo | Tipo / Formato | Obligatorio | Descripción y Justificación Funcional | Impacto / Relevancia en Otros Procesos |
| :--- | :--- | :--- | :--- | :--- |
| **Nombre y Apellidos** | Texto | **Sí** | Identificación nominal única del trabajador. | Firma de documentos, listados de partes de peonadas, exportaciones contables. |
| **Tipo y Nº Documento** | DNI, NIF, NIE, Pasaporte | **Sí** | Identificador fiscal y legal único ante la administración. | Evita la duplicidad de sujetos en el sistema. Requisito para facturación ETT e inspecciones de trabajo. |
| **Número Seguridad Social (NUS)** | Texto numérico | Condicional | Requisito legal obligatorio para contratos directos (`Fijo` / `Eventual`). | Tramitación de partes de trabajo, altas/bajas en TGSS y prevención de riesgos. |
| **Contacto (Email / Teléfono)** | Email / Teléfono | Condicional | Datos de comunicación directa. El email es **obligatorio** para contratos tipo `Fijo` que tengan rol de usuario de la App. | Permite el envío de credenciales de acceso a la App LaboreBox, avisos y notificaciones del sistema. |
| **Dirección Completa** | Dirección, Localidad, Provincia | No | Ubicación fiscal y de residencia del empleado. | Justificación de desplazamientos, cálculo de costes por coche/dietas y reporte demográfico. |

---

### 2.2. Datos Específicos del Contrato

| Campo | Tipo / Formato | Obligatorio | Descripción y Justificación Funcional | Impacto / Relevancia en Otros Procesos |
| :--- | :--- | :--- | :--- | :--- |
| **Tipo de Contrato** | Desplegable (`Fijo`, `Eventual`, `Externo`) | **Sí** | Define la naturaleza jurídica del vínculo laboral. | **Módulo PyG y Proveedores:** Determina el tratamiento del gasto. En `Fijo`/`Eventual` es coste salarial directo; en `Externo` vincula el coste a la factura del proveedor (ETT) y activa workflows de aprobación documental de terceros. |
| **Estado** | Checkbox / Toggle (`Activo` / `Inactivo`) | **Sí** | Estado operacional del contrato en el sistema. | **Imputación de Horas / Partes:** Si está `Inactivo`, el empleado queda bloqueado en la selección de partes de peonadas y cuadrillas de proyectos. |
| **Puesto** | Texto / Desplegable (ej. Operario, Capataz) | **Sí** | Categoría o función profesional desempeñada. | **Tareaje y Reportes:** Filtro y agrupación en partes diarios de trabajo y análisis de rendimiento por categoría. |
| **Actividad** | Desplegable Dinámico (ej. Producción, General) | **Sí** | Clasificación operativa del centro o línea de trabajo. | **Módulo Pérdidas y Ganancias (PyG):** Permite imputar los costes salariales a la línea analítica adecuada (ej. producción agrícola vs. gastos generales). |
| **Tipo I/G (Ingreso / Gasto)** | Desplegable Dinámico (ej. `(G) Gastos Personal`) | **Sí** | Clasificación de la naturaleza contable del registro. | **Módulo PyG:** Etiqueta el asiento analítico para que impacte correctamente en la cuenta de pérdidas y ganancias del balance analítico. |
| **Fecha de Alta** | Fecha (Automática) | **Sí** | Timestamp del momento en que se registra el contrato en el sistema. | Auditoría y trazabilidad histórica de modificaciones contractuales. |
| **Fecha de Inicio** | Fecha | **Sí** | Fecha efectiva en la que el trabajador empieza la prestación laboral. | **Calendario / Peonadas:** Define el límite inferior a partir del cual el sistema permite registrar horas o peonadas trabajadas. |
| **Fecha de Baja y Motivo** | Fecha + Desplegable Motivo | No | Registra el cese del contrato y la causa (baja voluntaria, despido, fin de obra/servicio). Sustituye y absorbe la antigua "fecha de suspensión". | **Histórico y Trazabilidad:** Inactiva el contrato y conserva la trazabilidad para la gestión contable sin borrar datos históricos (*Borrado Lógico*). |

---

### 2.3. Información Contable y de Imputación

| Campo | Tipo / Formato | Obligatorio | Descripción y Justificación Funcional | Impacto / Relevancia en Otros Procesos |
| :--- | :--- | :--- | :--- | :--- |
| **Cuenta PyG** | Código Contable | **Sí** | Código contable analítico asignado al empleado/contrato. | **Módulo PyG:** Vinculación directa con la cuenta del plan de pérdidas y ganancias. Cada peonada o tarifa imputada se computa sobre este código. |
| **Código de Sociedad** | Texto multicriterio (`IM \| TEC`) | **Sí** | Identifica a la entidad o grupo de empresas que asume el contrato. | **Consolidación Financiera:** Permite filtrar y prorratear gastos laborales entre distintas sociedades del grupo en informes consolidados. |
| **Explotación** | Texto / Desplegable (ej. `LUPITOS + ROSAL`) | **Sí** | Asignación del centro de coste o finca principal por defecto. | **Módulo de Proyectos y Fincas:** Imputación automática del coste salarial al centro de producción agrícola correspondiente. |

---

### 2.4. Vinculación a Proveedor (Exclusivo para Contratos de Tipo `Externo`)

| Campo | Tipo / Formato | Obligatorio | Descripción y Justificación Funcional | Impacto / Relevancia en Otros Procesos |
| :--- | :--- | :--- | :--- | :--- |
| **Proveedor Asociado** | Desplegable de Proveedores Activos | Condicional (`Externo`) | Vincula el contrato del trabajador a una ETT o subcontrata externa. | **Conciliación de Facturación:** Permite validar las horas trabajadas por personal externo contra las facturas presentadas por la ETT. |
| **Tipo de Relación** | ETT / Subcontrata | Condicional | Se hereda automáticamente según las capacidades configuradas en la ficha del proveedor. | Condiciona los términos de liquidación y los requisitos de homologación documental. |
| **Fechas de Vinculación** | Fecha Inicio / Fin | No | Periodo en el que el trabajador está cedido por la ETT. | Restricción temporal de imputación. Solo se permite un proveedor activo a la vez; una nueva vinculación finaliza la anterior. |

---

### 2.5. Condiciones Económicas, Jornada y Tarifas

| Campo | Tipo / Formato | Obligatorio | Descripción y Justificación Funcional | Impacto / Relevancia en Otros Procesos |
| :--- | :--- | :--- | :--- | :--- |
| **Tarifa / Precio Hora por Período** | Número decimal + Fechas de vigencia | **Sí** | Coste empresa por hora (€/h = bruto + cargas sociales) estructurado por períodos con fecha de inicio y fin opcional. No existe bruto anual. | **Cálculo de Costes por Proyecto:** Establece la tarifa hora/peonada base para la valoración económica del tiempo invertido en las tareas del proyecto. Al añadir una nueva tarifa, la anterior se cierra automáticamente el día previo. |
| **Horas Semanales e Horas/Jornada** | Configuración Lunes a Domingo | **Sí** | Distribución de la jornada laboral ordinaria por días de la semana. | **Módulo Calendario / Horas:** Utilizado por el algoritmo de cálculo para determinar horas extraordinarias (exceso sobre la jornada ordinaria diaria) y la conversión a peonadas. |
| **Tareas Asignadas** | Selección Múltiple por Proyecto | No | Lista de tareas específicas que el empleado está capacitado o autorizado a realizar. | **Partes de Trabajo / App:** Limita o prioriza las opciones desplegables al registrar peonadas o partes diarios desde el campo. |
| **Tabla de Tarifas / Pluses** | Matriz de Precios (€/h o €/unidad) | No | Define complementos salariales (Hora Extra, Plus Día, Plus Mes, Plus Coche). | **Resumen de Horas y Liquidación:** Al marcar indicadores en el parte diario (ej. "uso de vehículo" o "horas extras"), el sistema aplica estas tarifas para calcular la peonada resultante y el coste total del proyecto. |

---

## 3. Integración con el Módulo Documental y Validación de Roles

En la pestaña **Documentos del Empleado**, el alta de contrato activa reglas de validación según el origen de la documentación:

```
[Documento Cargado por Administrador (U1 / U2)] ──► Validado Automáticamente
[Documento Cargado por ETT / Subcontrata (U7)]  ──► Estado: Requiere Validación
```

* **Documentos Obligatorios:** Incluyen prevención de riesgos (PRL), reconocimiento médico y DNI. Se exige asignar una fecha de expiración en la carga.
* **Control de Acceso / Prevención:** La falta de validación de documentos obligatorios puede bloquear operativamente la asignación del trabajador a proyectos o fincas por razones normativas y de cumplimiento PRL.

---

## 4. Trazabilidad y Gestión de Bajas

* **Borrado Lógico:** Un trabajador o contrato nunca se elimina físicamente si posee registros vinculados (proyectos, tareas, tickets o liquidaciones). En su lugar, se inactiva para asegurar la integridad de los informes históricos de PyG.
* **Baja Directa:** Si no existen vinculaciones operativas previas, el sistema permite el borrado físico del registro.

---

## 5. SITUACIÓN ACTUAL

### Matriz Comparativa Integral (360°)

Cruce entre cinco fuentes: Diseño Figma (Frame 308 – CRM V3), esta Especificación Funcional (Doc), el Análisis Funcional general (AF §02 Sujetos y Empleados), los DTOs TypeScript (`contract.ts`) y la Implementación Angular (`contract-form`).

| Campo / Sección | 🎨 Figma | 📄 Doc | 📖 AF | 📦 DTO | 💻 Angular | Estado |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Proyecto** (`project_id`) | ✅ | ✅ | ✅ | ✅ | ✅ | **OK** |
| **Tipo Contrato** (`contract_type`) | ✅ | ✅ | ✅ | ✅ | ✅ | **OK** |
| **Estado Activo** (`is_active`) | ✅ | ✅ | ✅ | ✅ | ✅ | **OK** |
| **Proveedor Asociado** (`provider_id`) | ✅ | ✅ | ✅ | ✅ | ✅ | **OK** *(Solo Externo)* |
| **Tipo Relación** (`relationship_type`) | ✅ | ✅ | ✅ | ✅ | ✅ | ⚠️ **Ver nota 1** |
| **Fechas Vinculación Proveedor** | ✅ | ✅ | ✅ | ✅ | ✅ | **OK** *(Solo Externo)* |
| **Actividad** (`activity_id`) | ✅ | ✅ | ✅ | ✅ | ✅ | **OK** *(Mocked, AF dice dinámico)* |
| **Tipo I/G** (`expense_type_id`) | ✅ | ✅ | ✅ | ✅ | ✅ | **OK** *(Mocked, AF dice dinámico)* |
| **Puesto** (`position`) | ✅ | ✅ | ✅ | ✅ | ✅ | **OK** |
| **Fecha de Alta** (`created_at`) | — | ✅ | ✅ | ✅ | — | **OK** *(Automática, no en form)* |
| **Fecha Inicio** (`start_date`) | ✅ | ✅ | ✅ | ✅ | ✅ | **OK** |
| **Fecha Suspensión** (`suspension_date`) | — | ❌ | ❌ | ⚠️ | ⚠️ | ❌ **Eliminado** *(Acta 19-08-2026: redundante con baja)* |
| **Fecha Baja** (`termination_date`) | ✅ | ✅ | ✅ | ✅ | ✅ | **OK** |
| **Motivo Baja** (`termination_reason`) | ✅ | ✅ | ✅ | ✅ | ✅ | **OK** |
| **Cuenta PyG** (`pyg_account`) | — | ✅ | ✅ | ❌ | ❌ | ⚠️ **Faltante** |
| **Código Sociedad** (`company_code`) | — | ✅ | ✅ | ❌ | ❌ | ⚠️ **Faltante** |
| **Explotación / Finca** (`exploitation`) | — | ✅ | ✅ | ❌ | ❌ | ⚠️ **Faltante** |
| **Tareas G1 a G9** (`tasks`) | ✅ | ✅ | ✅ | ✅ | ✅ | **OK** |
| **Bruto Anual** (`gross_annual_salary`) | ✅ | ❌ | ❌ | ⚠️ | ⚠️ | ❌ **Eliminado** *(Acta 19-08-2026: cobran por horas / tarifas)* |
| **Horas Semanales** (`weekly_hours`) | ✅ | ✅ | ✅ | ✅ | ✅ | **OK** |
| **Precio / Hora (Tarifas)** (`hourly_rate` / `rates`) | — | ✅ | ✅ | ✅ | ✅ | **OK** |
| **Horas Jornada L-D** | — | ✅ | ✅ | ✅ | ✅ | **OK** |
| **Tabla Tarifas / Pluses** (`rates`) | — | ✅ | ✅ | ✅ | ✅ | **OK** |

### Notas de discrepancia AF ↔ Implementación

1. **Tipo Relación (AF vs Doc/Implementación):** El AF indica que el tipo de relación (ETT/Subcontrata) *"depende del proveedor seleccionado, no es algo que haya que seleccionar directamente"* y que *"un proveedor puede ser ETT y subcontrata a la vez"*. La implementación actual lo tiene como un `<d-input type="select">` independiente. **Acción:** Evaluar si debe autocompletarse desde la ficha del proveedor.
2. **Actividad y Tipo I/G (AF):** El AF especifica que estos campos *"deben poder añadirse de forma dinámica"* y referencia el módulo PyG. Actualmente están mocked con listas fijas en `contract-form.component.ts`.
3. **Restricción de Proveedor (AF):** *"Solo se puede vincular a proveedores activos. Solo un proveedor a la vez; si se crea un vínculo nuevo, el anterior queda finalizado automáticamente."* No implementado.

### Reglas de Negocio a Implementar / Validar

1. **Campos Contables Pendientes**:
   - `pyg_account`: Código contable asignado al contrato para vinculación analítica.
   - `company_code`: Identificador de la sociedad (`IM | TEC`).
   - `exploitation`: Finca o centro de coste por defecto.
2. **Unicidad de Contrato Activo (Doc §1 / AF §02)**:
   - Al crear un contrato activo para un sujeto, cualquier contrato previo activo debe finalizarse e inactivarse automáticamente (con notificación al administrador).
3. **Depuración de Campos Obsoletos (Acta 19-08-2026)**:
   - `suspension_date`: Eliminada. Las bajas se gestionan exclusivamente con `termination_date` y `termination_reason`.
   - `gross_annual_salary`: Eliminado. La remuneración es exclusivamente por horas y tarifas por período de vigencia (coste empresa = bruto + cargas sociales).
4. **Tipo Relación desde Proveedor (AF §02)**:
   - El tipo de relación debe heredarse del proveedor seleccionado, no seleccionarse manualmente.
5. **Vinculación única de Proveedor (AF §02)**:
   - Solo un proveedor activo a la vez por contrato. Vincular uno nuevo finaliza el anterior automáticamente.
6. **Actividad / Tipo I/G Dinámicos (AF §02)**:
   - Deben poder añadirse dinámicamente desde la configuración del módulo PyG, no ser listas fijas.
7. **Staging en Frontend** *(ya implementado)*:
   - Para sujetos de nueva creación (ID nulo), los contratos se conservan en memoria (*staging*) y se persisten tras crear el sujeto.

