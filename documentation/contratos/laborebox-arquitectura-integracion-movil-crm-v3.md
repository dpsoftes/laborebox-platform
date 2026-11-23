LaboreBox: Arquitectura Técnica de Integración Móvil-CRM

Especificación Funcional y Modelo DDL: Cierre de Cuadrillas Multitarea/Multiparcela, Desglose ETT por Proveedor, Doble Validación y Liquidación Contable en Libro Mayor Analítico (v3 Definitiva)

| Alcance de la Versión 3: Este documento subsana de raíz las asunciones de tarea única por cuadrilla y normaliza fielmente el flujo visible en las pantallas de la app móvil. Documenta cómo una cuadrilla puede operar en múltiples tareas y parcelas en un mismo día, cómo los operarios de ETT (dados de alta previamente o al vuelo) se desglosan por proveedor en cada cierre de labor, la eliminación de tablas intermedias redundantes y la consolidación de costes en el libro mayor analítico ('analytical_cost_ledger'). |
| --- |

# 1. Principios de Arquitectura y Aislamiento de Capas

La arquitectura de LaboreBox se fundamenta en un desacoplamiento estricto entre la Captura Operativa en Campo (App Móvil) y la Gestión Contable-Financiera (CRM Web). En el sector agroindustrial, los partes de trabajo se realizan en fincas remotas con conectividad nula o intermitente, por lo que la aplicación móvil debe ser ligera, autónoma y absolutamente ciega a las reglas de costes salariales y tarifas de proveedores.

| Capa y Entorno | Tecnología / Motor | Responsabilidades y Alcance Funcional |
| --- | --- | --- |
| App Móvil (Campo) | SQLite Local (Offline)<br>Flutter / React Native | Captura exclusiva de magnitudes físicas: pase de lista matinal, registro nominal de horas por tarea/parcela, combustible repostado en depósitos, maquinaria usada e incidencias. Sin visibilidad de salarios ni tarifas. |
| Capa de Sincronización | REST API / JSON<br>Sync Changelog / UUID v4 | Garantiza ingesta idempotente por client_uuid. Canaliza mutaciones pendientes ('sync_status' PENDING -> SYNCED) y gestiona conflictos concurrentes sin alterar la integridad referencial. |
| CRM Web (Servidor) | MySQL Central / Node.js<br>Módulo PyG y Analítica | Torre de control administrativo. Almacena maestros, convenios, contratos y tarifas de ETT. Tras la validación definitiva, calcula costes y asienta las partidas en el libro mayor analítico. |

# 2. Flujo Operativo Real del Diario de Cuadrillas

Un error frecuente en el modelado consiste en asumir que una cuadrilla ejecuta una única tarea diaria en una sola parcela. En la explotación agrícola real y tal como reflejan las pantallas de la app móvil (ENC-CUA-01 a ENC-CUA-05), la jornada de una cuadrilla es dinámica, multitarea y multiparcela:

• Fase 1: Alta y Pase de Lista Matinal (Incorporación a Cuadrilla): Al inicio de la jornada, el encargado o manijero abre la cuadrilla activa (tabla 'crews') para el día en curso en la tabla 'crew_daily'. En este momento pasa lista mediante reconocimiento facial o alta/búsqueda manual en campo. Todos los trabajadores presentes quedan registrados en 'crew_daily_workers' con estado PRESENT. En este punto solo se sabe que los operarios han entrado a la cuadrilla; NO se asignan aún las horas finales por labor.

• Fase 2: Ejecución Agronómica Dinámica (Multitarea y Multiparcela): A lo largo del día, una cuadrilla de 20 trabajadores puede dividirse o trasladarse: por ejemplo, en la mañana 14 operarios recolectan en la Parcela A mientras 6 desbrozan en la Parcela B; o toda la cuadrilla realiza 4 horas de poda en el sector norte y 4 horas de labor de suelo en el sector sur. Por tanto, cada hito productivo define una combinación específica de Tarea y Parcela.

• Fase 3: Cierre Diario de Cuadrilla por Tarea y Parcela (Selector de Cierre): Al finalizar el día o cada bloque de labor, el encargado accede a la pantalla de finalización del diario de cuadrilla. La pantalla dispone de un Selector de Tarea y Parcela (Centro de Coste). Para esa labor concreta, el encargado registra qué trabajadores participaron y qué horas efectivas dedicaron a esa tarea y parcela.

• Fase 4: Desglose por Proveedor en Mano de Obra Externa (ETT): Los trabajadores de ETT ya han sido dados de alta previamente (mediante la pasarela web del CMS para ETTs o por alta rápida en campo) y tienen asignado su proveedor. En la pantalla de cierre de la tarea, la app agrupa visualmente a los trabajadores de ETT por Proveedor (ej. Grupo Nortempo, Grupo Randstad). El encargado indica o valida las horas de jornada de cada uno de ellos para esa labor concreta. Algunos operarios de la ETT que entraron por la mañana pueden haber estado en esta labor y otros en una labor distinta.

• Fase 5: Reporte de Maquinaria Externa (Alquileres): En la misma pantalla de cierre de esa tarea/parcela, el encargado añade las máquinas alquiladas utilizadas (ej. retroexcavadora, tractor externo), indicando el proveedor, las horas de trabajo del horómetro y si repostaron combustible del depósito de la finca.

# 3. El Circuito de Doble Validación (Campo vs. CRM)

Para blindar la contabilidad analítica frente a errores operativos y desconexiones, el sistema articula un procedimiento de doble validación:

| Fase de Validación | Actor y Entorno | Acciones y Operativa | Estado y Repercusión BD |
| --- | --- | --- | --- |
| Apertura y Jornada | Encargado / Manijero<br>(App Móvil) | Pase de lista matinal facial/manual. Se registran operarios presentes en 'crew_daily_workers'. | status = 'OPEN'<br>Permite modificaciones locales en SQLite. |
| 1ª Validación:<br>Cierre Operativo | Encargado de Campo<br>(App Móvil) | Cierre de cada sesión de trabajo (Tarea y Parcela). Indica horas de fijos, eventuales, ETT por proveedor y maquinaria. | status = 'CLOSED'<br>Bloqueo en móvil. Se sube al servidor vía sync. CERO cálculo de costes. |
| 2ª Validación:<br>Aprobación Definitiva | Administración / Técnico<br>(CRM Web) | Revisión en oficina: cotejo de horas, verificación de parcelas y albaranes externos. Posibilidad de corregir antes de liquidar. | status = 'VALIDATED'<br>DISPARO DEL MOTOR FINANCIERO: genera apuntes en 'analytical_cost_ledger'. |

# 4. Especificación DDL del Modelo Relacional Corregido

Se eliminan de raíz las tablas artificiales y redundantes ('crew_daily_log_ett', 'crew_daily_log_tasks') y los campos desnormalizados de eventuales. La estructura se apoya en el maestro existente ('database_schema.md') y añade únicamente las entidades que reflejan las sesiones reales de trabajo.

## 4.1. Ampliación de 'crew_daily' (Cabecera de Jornada de Cuadrilla)

Registra la jornada diaria del grupo de trabajo y los sellos de auditoría de la doble validación:

| Nombre del Campo | Tipo de Dato | Restricción / Default | Descripción Funcional y Relación |
| --- | --- | --- | --- |
| id | BIGINT | PK, AUTO_INCREMENT | Identificador secuencial de la jornada diaria. |
| client_uuid | CHAR(36) | UNIQUE, NOT NULL | UUID v4 generado en la App móvil para sincronización offline. |
| crew_id | BIGINT | NOT NULL, FK | Cuadrilla asignada (FK -> crews.id). |
| campaign_id | INT | NOT NULL, FK | Campaña agronómica activa (FK -> campaigns.id). |
| date | DATE | NOT NULL | Fecha natural de la jornada agrícola. |
| foreman_subject_id | INT | NULLABLE, FK | Encargado o manijero que abre la jornada (FK -> subjects.id). |
| status | ENUM | NOT NULL, DEFAULT 'OPEN' | Valores: 'OPEN', 'CLOSED', 'VALIDATED'. |
| foreman_closed_at | TIMESTAMP | NULLABLE | 1ª Validación: Fecha y hora exacta del cierre en la app móvil. |
| crm_validated_by_user_id | INT | NULLABLE, FK | 2ª Validación: Usuario del CRM que aprueba (FK -> users.id). |
| crm_validated_at | TIMESTAMP | NULLABLE | 2ª Validación: Fecha y hora del asiento contable definitivo. |

## 4.2. Tabla 'crew_daily_workers' (Pase de Lista Matinal e Incorporación)

Registra la presencia nominal de los operarios que entran en la cuadrilla en la mañana (fijos, eventuales y externos de ETT):

| Nombre del Campo | Tipo de Dato | Restricción / Default | Descripción Funcional y Relación |
| --- | --- | --- | --- |
| id | BIGINT | PK, AUTO_INCREMENT | Identificador único de la línea de asistencia. |
| client_uuid | CHAR(36) | UNIQUE, NULLABLE | UUID v4 generado en terminal móvil. |
| crew_daily_id | BIGINT | NOT NULL, FK | Jornada diaria padre (FK -> crew_daily.id). |
| subject_id | INT | NOT NULL, FK | Operario asignado (FK -> subjects.id). |
| contract_id | INT | NULLABLE, FK | Contrato laboral vinculado (FK -> contracts.id). |
| worker_type | ENUM | NOT NULL, DEFAULT 'EVENTUAL' | Modalidad contractual: 'FIXED', 'EVENTUAL', 'EXTERNAL'. |
| attendance_status | ENUM | NOT NULL, DEFAULT 'PRESENT' | Estado de presencia: 'PRESENT', 'ABSENT', 'JUSTIFIED', 'LATE'. |
| standard_hours | DECIMAL(4,2) | NOT NULL, DEFAULT 8.00 | Jornada laboral estándar pactada (horas). |
| notes | VARCHAR(255) | NULLABLE | Observaciones del pase de lista (ej. llegada tardía). |

## 4.3. Tabla 'crew_daily_work_logs' (Cierres por Tarea y Parcela)

Entidad fundamental que modela el selector de Tarea y Parcela en la app móvil. Cada registro representa una labor concreta ejecutada por la cuadrilla en una parcela específica (permitiendo múltiples cierres en el mismo día):

| Nombre del Campo | Tipo de Dato | Restricción / Default | Descripción Funcional y Relación |
| --- | --- | --- | --- |
| id | BIGINT | PK, AUTO_INCREMENT | Identificador único de la sesión de trabajo / cierre de labor. |
| client_uuid | CHAR(36) | UNIQUE, NOT NULL | UUID v4 móvil para sincronización offline e idempotencia. |
| crew_daily_id | BIGINT | NOT NULL, FK | Jornada diaria padre de la cuadrilla (FK -> crew_daily.id). |
| task_id | INT | NOT NULL, FK | Selector de Tarea: labor ejecutada (FK -> tasks.id, ej. 101 Recolección). |
| layer_parcel_crop_id | INT | NOT NULL, FK | Selector de Parcela: Centro de Coste agrícola (FK -> layer_parcel_crops.id). |
| closure_sequence | INT | NOT NULL, DEFAULT 1 | Número de sesión en el día (1 para la 1ª labor, 2 para la 2ª labor...). |
| status | ENUM | NOT NULL, DEFAULT 'SUBMITTED' | Estado: 'SUBMITTED' (cerrado por encargado), 'VALIDATED'. |
| units_completed | DECIMAL(10,2) | NULLABLE | Avance físico alcanzado (kilos recogidos, árboles podados, etc.). |
| notes | TEXT | NULLABLE | Observaciones del encargado sobre esta labor concreta. |
| row_version | INT | NOT NULL, DEFAULT 1 | Control optimista de versiones para concurrencia. |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Marca temporal de creación. |

## 4.4. Tabla 'crew_daily_work_log_workers' (Detalle Nominal de Horas por Labor)

Detalla las horas reales que cada trabajador de la cuadrilla dedicó a esa Tarea y Parcela específica. Para operarios de ETT, incluye el puntero directo al proveedor para permitir la agrupación en pantalla:

| Nombre del Campo | Tipo de Dato | Restricción / Default | Descripción Funcional y Relación |
| --- | --- | --- | --- |
| id | BIGINT | PK, AUTO_INCREMENT | Identificador único de la imputación laboral a la sesión. |
| client_uuid | CHAR(36) | UNIQUE, NOT NULL | UUID v4 móvil de la línea de imputación. |
| crew_daily_work_log_id | BIGINT | NOT NULL, FK | Sesión de trabajo padre (FK -> crew_daily_work_logs.id). |
| subject_id | INT | NOT NULL, FK | Trabajador asignado (FK -> subjects.id). |
| worker_type | ENUM | NOT NULL | Valores: 'FIXED', 'EVENTUAL', 'EXTERNAL'. |
| provider_id | INT | NULLABLE, FK | Solo en EXTERNAL: Proveedor ETT al que pertenece (FK -> subjects.id). |
| actual_hours | DECIMAL(4,2) | NOT NULL, DEFAULT 0.00 | Horas ordinarias dedicadas por este operario a esta labor/parcela. |
| extra_hours | DECIMAL(4,2) | NOT NULL, DEFAULT 0.00 | Horas extraordinarias dedicadas a esta labor/parcela. |
| hourly_rate_applied | DECIMAL(10,2) | NULLABLE | Tarifa horaria congelada tras la 2ª validación en el CRM. |
| notes | VARCHAR(255) | NULLABLE | Observaciones del operario en esta sesión. |

## 4.5. Tabla 'crew_daily_work_log_machinery' (Maquinaria Alquilada en la Labor)

Registra la maquinaria contratada a terceros utilizada en esa tarea y parcela concreta:

| Nombre del Campo | Tipo de Dato | Restricción / Default | Descripción Funcional y Relación |
| --- | --- | --- | --- |
| id | BIGINT | PK, AUTO_INCREMENT | Identificador único de la imputación de máquina externa. |
| client_uuid | CHAR(36) | UNIQUE, NOT NULL | UUID v4 móvil para sincronización. |
| crew_daily_work_log_id | BIGINT | NOT NULL, FK | Sesión de trabajo padre (FK -> crew_daily_work_logs.id). |
| provider_id | INT | NOT NULL, FK | Proveedor titular de la maquinaria en alquiler (FK -> subjects.id). |
| concept | VARCHAR(150) | NOT NULL | Descripción del equipo (ej. 'Retroexcavadora Mixta JCB 4CX'). |
| hours_worked | DECIMAL(5,2) | NOT NULL | Horas reales trabajadas según horómetro de la máquina. |
| fuel_provided_liters | DECIMAL(8,2) | DEFAULT 0.00 | Litros de gasoil suministrados por la finca (para deducción). |
| tank_id | INT | NULLABLE, FK | Depósito de la finca de donde repostó (FK -> tanks.id). |
| hourly_rate_applied | DECIMAL(10,2) | NULLABLE | Precio/hora pactado congelado al validar en CRM. |
| delivery_note_file_id | UUID | NULLABLE, FK | Fotografía del parte/albarán del maquinista (FK -> files.id). |

## 4.6. Tabla 'task_work_logs' (Partes de Trabajo Propios / Individuales)

Almacena la imputación individual de labores de operarios y encargados cuando no operan bajo dinámica de cuadrilla (pantallas TAR-01 a TAR-07 y ENC-PRO-01 a ENC-PRO-04):

| Nombre del Campo | Tipo de Dato | Restricción / Default | Descripción Funcional y Relación |
| --- | --- | --- | --- |
| id | BIGINT | PK, AUTO_INCREMENT | Identificador único del parte individual. |
| client_uuid | CHAR(36) | UNIQUE, NOT NULL | UUID v4 móvil para sincronización offline e idempotencia. |
| project_id | INT | NOT NULL, FK | Proyecto de la labor (FK -> projects.id). |
| campaign_id | INT | NOT NULL, FK | Campaña activa (FK -> campaigns.id). |
| subject_id | INT | NOT NULL, FK | Operario o encargado ejecutor (FK -> subjects.id). |
| contract_id | INT | NULLABLE, FK | Contrato laboral vigente (FK -> contracts.id). |
| date | DATE | NOT NULL | Fecha de realización del trabajo. |
| task_id | INT | NOT NULL, FK | Labor agrícola ejecutada (FK -> tasks.id). |
| layer_parcel_crop_id | INT | NOT NULL, FK | Parcela / Centro de Coste de imputación (FK -> layer_parcel_crops.id). |
| asset_vehicle_id | INT | NULLABLE, FK | Vehículo o tractor utilizado (FK -> assets.id). |
| asset_implement_id | INT | NULLABLE, FK | Apero acoplado al vehículo (FK -> assets.id). |
| fuel_liters | DECIMAL(8,2) | DEFAULT 0.00 | Litros de combustible consumidos o repostados. |
| tank_id | INT | NULLABLE, FK | Depósito de procedencia del combustible (FK -> tanks.id). |
| standard_hours | DECIMAL(4,2) | NOT NULL, DEFAULT 0.00 | Horas ordinarias dedicadas. |
| minutes | INT | NOT NULL, DEFAULT 0 | Minutos complementarios. |
| overtime_hours | DECIMAL(4,2) | DEFAULT 0.00 | Horas extraordinarias. |
| progress_units | DECIMAL(10,2) | NULLABLE | Unidades físicas de avance (kilos, árboles podados, etc.). |
| is_cross_project | BOOLEAN | DEFAULT FALSE | Indicador de Tarea 706 (trabajo en otra explotación). |
| destination_project_id | INT | NULLABLE, FK | Proyecto destino para refacturación inter-sociedad (FK -> projects.id). |

## 4.7. Tabla 'analytical_cost_ledger' (Libro Mayor Analítico Unificado)

Tabla centralizada plana donde el CRM Web asienta todos los costes económicos calculados tras la validación definitiva, eliminando la dispersión y permitiendo consultas instantáneas en el módulo de Pérdidas y Ganancias (PyG):

| Nombre del Campo | Tipo de Dato | Restricción / Default | Descripción Funcional y Relación |
| --- | --- | --- | --- |
| id | BIGINT | PK, AUTO_INCREMENT | Identificador único del apunte analítico. |
| project_id | INT | NOT NULL, FK | Proyecto económico titular (FK -> projects.id). |
| campaign_id | INT | NOT NULL, FK | Campaña agronómica de imputación (FK -> campaigns.id). |
| date | DATE | NOT NULL | Fecha natural del devengo del gasto. |
| layer_parcel_crop_id | INT | NOT NULL, FK | Centro de Coste / Parcela beneficiaria (FK -> layer_parcel_crops.id). |
| farm_id | INT | NOT NULL, FK | Finca agrícola (FK -> farms.id). |
| pyg_account | VARCHAR(50) | NOT NULL | Código de cuenta contable analítica (ej. 640001 Mano de Obra). |
| cost_category | ENUM | NOT NULL | 'LABOR_OWN', 'LABOR_ETT', 'MACHINERY_INTERNAL', 'MACHINERY_EXTERNAL', 'FUEL'. |
| task_id | INT | NOT NULL, FK | Labor agrícola causante del gasto (FK -> tasks.id). |
| quantity | DECIMAL(10,2) | NOT NULL | Volumen físico aplicado (Horas trabajadas, litros de gasoil...). |
| unit_cost | DECIMAL(10,4) | NOT NULL | Tarifa horaria o coste medio unitario aplicado (€/h, €/L). |
| total_cost | DECIMAL(12,2) | NOT NULL | Importe total del apunte (quantity * unit_cost). |
| subject_id | INT | NULLABLE, FK | Trabajador involucrado si es personal propio (FK -> subjects.id). |
| provider_id | INT | NULLABLE, FK | Proveedor involucrado si es ETT o alquiler (FK -> subjects.id). |
| origin_type | ENUM | NOT NULL | Origen trazable: 'CREW_WORK_LOG', 'TASK_WORK_LOG', 'STOCK_MOVEMENT'. |
| origin_id | BIGINT | NOT NULL | ID canónico en la tabla de origen para trazabilidad drill-down. |

# 5. Uso y Comportamiento en la App Móvil (SQLite Local)

• Cero Lógica Financiera en Local: El terminal móvil nunca almacena precios por hora, tarifas de convenios ni costes de proveedores. La app se limita estrictamente a registrar horas, operarios, tareas, parcelas, litros y máquinas.

• Dinámica de Pantalla en el Cierre: Al entrar a cerrar el diario de cuadrilla, la app muestra en cabecera los selectores de Tarea y Parcela. Al seleccionar la labor, se presentan tres bloques claramente delimitados:

• 1. Bloque de Trabajadores Fijos: Listado de operarios fijos presentes en la cuadrilla con sus campos de horas ordinarias y extras dedicadas a esta labor.

• 2. Bloque de Trabajadores Eventuales: Listado nominal de peonadas y horas individuales de los trabajadores eventuales asignados a esta labor.

• 3. Bloque de Trabajadores de ETT (Agrupados por Proveedor): La interfaz agrupa automáticamente a los trabajadores de ETT presentes según su proveedor (ej. 'Nortempo: 8 trabajadores'). El encargado revisa o introduce las horas de jornada individuales de cada operario de esa ETT para esta tarea y parcela.

• 4. Bloque de Maquinaria Externa: Selector de proveedor de alquiler, concepto del equipo, horómetro e indicador de litros de gasoil suministrados por la finca.

• Posibilidad de Múltiples Cierres en el Día: Si la cuadrilla realizó dos tareas distintas en dos parcelas, el encargado completa el flujo para la Tarea A en Parcela A, y posteriormente repite el proceso para la Tarea B en Parcela B. Cada cierre genera un registro independiente en 'crew_daily_work_logs' con su propio 'client_uuid'.

• Bloqueo de Edición y Cola de Sincronización: Al pulsar 'Finalizar Cuadrilla', los registros cambian su estado local a 'SUBMITTED', la interfaz bloquea su edición y la cola de sincronización marca el paquete como 'PENDING' para su envío en cuanto exista conectividad.

# 6. Uso y Gobernanza en el CRM Web

• Bandeja de Diarios Pendientes de Liquidación: En el CRM Web, el módulo de operaciones lista todas las sesiones de cuadrilla recibidas en estado 'SUBMITTED', desglosadas por fecha, cuadrilla, tarea y parcela.

• Auditoría y Corrección Pre-Liquidación: El técnico o administrativo puede inspeccionar el desglose: si el encargado asignó por error una parcela incorrecta o imputó horas extra indebidas, el CRM permite editar los datos antes de aprobar. Esto evita tener que rectificar asientos contables a posteriori.

• Ejecución Atómica de la Validación Definitiva: Al pulsar 'Aprobar y Liquidar Cuadrilla', el sistema cambia el estado a 'VALIDATED', estampa el usuario y la fecha en 'crm_validated_at' y ejecuta en una única transacción SQL el motor de cálculo económico.

• Reversibilidad y Control de Errores: Si se detecta un error en una cuadrilla ya validada, el administrador puede anular la validación: el sistema elimina atómicamente los registros de 'analytical_cost_ledger' cuyo 'origin_id' coincida con esa sesión de trabajo y revierte el estado a 'SUBMITTED' para su corrección.

# 7. Reglas de Negocio y Motor de Cálculo Económico

Al validarse definitivamente la sesión en el CRM, el motor aplica las siguientes fórmulas matemáticas exactas:

## 7.1. Cálculo de Mano de Obra Propia (Fijos y Eventuales)

Para cada trabajador con contrato propio, se localiza su tarifa vigente en 'contract_rates' en la fecha de la labor:

| Coste_MO_Propia = (actual_hours × hourly_rate) + (extra_hours × overtime_rate) + Pluses_Convenio |
| --- |

Se genera una fila en 'analytical_cost_ledger' con cost_category = 'LABOR_OWN', imputando el gasto a la cuenta contable 'contracts.pyg_account' en la parcela seleccionada.

## 7.2. Cálculo de Mano de Obra Externa (ETTs por Proveedor y Tarea)

Para cada trabajador externo reportado en el bloque del proveedor ETT, el CRM busca en 'project_provider_rates' el precio acordado para esa tarea específica (extrayendo el valor 'HOUR' del campo JSON 'prices'):

| Coste_ETT_Proveedor = ∑ [ (actual_hours_i × Tarifa_Hora_ETT) + (extra_hours_i × Tarifa_Extra_ETT) ] |
| --- |

Se asienta en 'analytical_cost_ledger' con cost_category = 'LABOR_ETT', vinculado al 'provider_id' de la ETT. Alimenta en tiempo real la 'Bolsa de Mano de Obra Externa' para conciliar la factura mensual que remita la ETT.

## 7.3. Cálculo de Maquinaria Externa y Compensación de Gasoil

Para cada máquina alquilada, se calcula el alquiler devengado y se descuenta el combustible que la máquina haya consumido de los depósitos de la explotación:

| Coste_Alquiler = hours_worked × Tarifa_Hora_Alquiler<br>Compensacion_Gasoil = fuel_provided_liters × tanks.average_unit_cost |
| --- |

Si 'fuel_provided_liters' > 0, el sistema descuenta los litros del stock del depósito en 'tanks', genera un registro de salida en 'stock_movements' ('OUT_TASK') y crea una línea en negativo en la factura del proveedor de la máquina para descontárselo del pago.

## 7.4. Refacturación Inter-Empresas (Tarea 706)

Si la labor ejecutada es la Tarea 706 ('Trabajar en otra explotación'):

El sumatorio de costes (mano de obra + máquina + combustible) no se carga a la sociedad titular de la finca donde reside el operario, sino que genera automáticamente un apunte de refacturación interna en 'analytical_cost_ledger' ('CROSS_PROJECT_RECHARGE') contra la sociedad propietaria de la parcela destino ('destination_project_id').

# 8. Matriz de Integración Operativa vs. Financiera

La siguiente matriz sintetiza el viaje completo de cada dato desde la app móvil hasta el CRM:

| Recurso Capturado | Origen en App Móvil | Tabla Operativa | Regla de Valoración CRM | Destino Analítico PyG |
| --- | --- | --- | --- | --- |
| Trabajador Fijo<br>(Nominal) | Cierre Cuadrilla<br>(Selector Tarea/Parcela) | crew_daily_work_log_workers | Cruza horas con 'contracts' y 'contract_rates' del operario. | Coste MO Propia en Parcela<br>(Cta. contracts.pyg_account) |
| Trabajador Eventual<br>(Nominal) | Cierre Cuadrilla<br>(Selector Tarea/Parcela) | crew_daily_work_log_workers | Cruza horas con convenio agrícola o contrato eventual. | Coste Personal Eventual en Parcela<br>(Cta. 640 Personal Campaña) |
| Trabajador ETT<br>(Agrupado Proveedor) | Cierre Cuadrilla<br>(Cuadro Proveedor ETT) | crew_daily_work_log_workers<br>(provider_id informado) | Cruza horas con 'project_provider_rates' de esa ETT y Tarea. | Bolsa Mano de Obra ETT<br>(Gasto Servicios Externos ETT) |
| Maquinaria Alquilada<br>(Horas efectivas) | Cierre Cuadrilla<br>(Bloque Maquinaria) | crew_daily_work_log_machinery | Multiplica horas por tarifa horaria acordada. | Alquiler de Maquinaria<br>(Bolsa de Horas Máquina) |
| Gasoil Suministrado<br>a Máquina Externa | Cierre Cuadrilla<br>(Campo Litros Gasoil) | crew_daily_work_log_machinery<br>(fuel_provided_liters) | Multiplica litros por 'tanks.average_unit_cost'. | Línea en negativo en albarán ETT<br>y salida física en tanks |

Conclusión de Implementación: Con la normalización de las sesiones de trabajo ('crew_daily_work_logs') y la imputación nominal de operarios agrupable por proveedor ETT, el modelo de datos soporta con total naturalidad la realidad multitarea y multiparcela de campo, respeta al 100% las pantallas diseñadas en el Análisis Funcional y consolida de forma impecable toda la analítica de costes en el CRM Web.
