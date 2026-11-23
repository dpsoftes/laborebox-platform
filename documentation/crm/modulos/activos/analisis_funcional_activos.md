# Análisis Funcional y Arquitectura de Activos (LaboreBox CMS)

Este documento detalla exhaustivamente las características, niveles de definición, casuísticas de negocio, modelos de datos técnicos y flujos operativos de los **Activos** en LaboreBox CMS, integrando el Análisis Funcional oficial (**BLUUMI_LABOREBOX_CRM_2025_V2**) y la arquitectura relacional del sistema.

---

## 1. Visión General y Concepto de Activo

En LaboreBox CMS, un **Activo** es cualquier elemento material, mecánico, técnico o recurso físico (vehículos, tractores, aperos, maquinaria pesada, básculas de pesaje, herramientas de explotación, centros operativos generales, etc.) que interviene de forma directa o indirecta en la ejecución de las labores agrícolas, logísticas, de pesaje o de comercialización.

Los activos se clasifican en dos grandes naturalezas jurídicas y funcionales estrictamente diferenciadas:

```
                               ┌──────────────────────────────────────────────┐
                               │               ACTIVOS (ASSETS)               │
                               └──────────────────────┬───────────────────────┘
                                                      │
                       ┌──────────────────────────────┴──────────────────────────────┐
                       ▼                                                             ▼
         ┌───────────────────────────┐                                 ┌───────────────────────────┐
         │       ACTIVOS FIJOS       │                                 │     ACTIVOS EVENTUALES    │
         ├───────────────────────────┤                                 ├───────────────────────────┤
         │ • Titular: Ente Admin.    │                                 │ • Titular: Proveedor      │
         │ • Sujeto con rol ADMIN_ENT│                                 │ • Sujeto con rol PROVIDER │
         │ • Ciclo de vida largo     │                                 │ • Alquiler / Uso temporal │
         │ • Amortización y Seguros  │                                 │ • Sin amortización        │
         │ • Imputación PyG directa  │                                 │ • Tarifas y Albaranes     │
         └───────────────────────────┘                                 └───────────────────────────┘
```

> [!NOTE]
> **Desacoplamiento del Operario:** El operario/conductor que maneja el activo no forma parte de la definición del activo. Su asignación se gestiona de forma dinámica en los partes de trabajo diarios o cuadrillas.

---

## 2. Clasificación Dual de Activos

### 2.1 Activos Fijos (Propiedad de Entes Administrativos)
- **Titularidad:** Pertenecen a un **Ente Administrativo** (sujeto con rol `ADMINISTRATIVE_ENTITY`).
- **Finalidad:** Bienes patrimoniales de explotación de larga duración (ej.: tractor propio de la sociedad, cosechadora, furgoneta de empresa, nave/báscula de explotación).
- **Gestión Económica:** Requieren cálculo de **amortización contable**, control y evolución de **pólizas de seguro**, y vinculación estricta con **cuentas analíticas de PyG (Pérdidas y Ganancias)**.

### 2.2 Activos Eventuales (Propiedad / Cesión de Proveedores)
- **Titularidad:** Pertenecen a un **Proveedor** (sujeto con rol `PROVIDER`) asignado al proyecto (ej.: empresa de alquiler de maquinaria, subcontrata de recolección, renting de cubas o camiones).
- **Finalidad:** Elementos de apoyo temporal o servicios externos.
- **Gestión Operativa y Económica:** No amortizan dentro de la sociedad del proyecto. Se gestionan mediante **tarifas de uso/alquiler** por tarea, hora o superficie, generando **albaranes técnicos de entrada** que consolidan en las facturas de proveedores.

---

## 3. Niveles de Definición, Ámbitos (Scope) y Casos Especiales

### 3.1 Nivel Proyecto vs. Activos Globales y Básculas de Pesaje
- **Activos de Proyecto:** La inmensa mayoría de activos se registran y operan a **nivel de Proyecto**, ya que en él se ejecutan los partes de trabajo diarios y se imputan costes directos de explotación.
- **Activos Centralizados o Compartidos (Básculas de Pesaje / Tolvas / Flotas Centrales):**
  - En el flujo de tickets de cosecha (`AF 09 / AF 10`), los pesajes se realizan en báscula de finca o en báscula de entrada a industria/almazara.
  - Cuando una báscula fija, puente o tolva pertenece a la organización pero da servicio a múltiples fincas/proyectos, se registra como **Activo Fijo del Ente Administrativo central** bajo la actividad `General` o `Producc|General`.
  - El pesaje se referencia en los tickets mediante los puntos de recepción o centros de coste, y los costes de mantenimiento/amortización de dicha báscula se distribuyen vía PyG general.

### 3.2 Actividad "Ventas" en Activos
La actividad asociada de un activo puede configurarse como `Ventas`. Sus casuísticas operativas son:
1. **Vehículos de Logística de Entrega y Distribución:** Camiones propios, furgonetas o cisternas dedicados exclusivamente al traslado de cosecha/aceite/fruta hacia los compradores o clientes finales.
2. **Vehículos de Representación Comercial:** Vehículos asignados a directores de ventas o técnicos comerciales.
3. **Imputación Contable PyG:** A diferencia de un activo de `Producción` (cuyos gastos van a cuentas de cultivo `60x/61x/62x`), los costes de un activo de `Ventas` (amortización, seguro, gasolina, reparaciones) se computan en PyG dentro de la categoría analítica de **Gastos de Comercialización / Ventas (Grupo 70/71 y subcuentas asociadas)**.

### 3.3 Relación Proveedor - Ente Administrativo (Alquiler Inter-Sociedades)
- **Flexibilidad de Sujetos:** En la arquitectura de LaboreBox, un sujeto (`subjects`) es único y puede tener simultáneamente múltiples roles (`ADMINISTRATIVE_ENTITY` y `PROVIDER`).
- **Casuística de Alquiler entre Fincas:** Una sociedad titular (Ente A) de un proyecto puede actuar perfectamente como **Proveedor de maquinaria (alquiler de cosechadora o tractor)** en otro proyecto B.
- **Regla de Consistencia en UI/Proyecto:** Lo que restringe el sistema dentro de un *mismo proyecto* es que un activo concreto no tenga ambigüedad de titularidad: en un proyecto dado, el activo se registra como **Fijo** (si es de la sociedad titular de ese proyecto) o como **Eventual** (si entra bajo la modalidad de servicio/proveedor externo contratado).

---

## 4. Estructura de Datos y Modelo Técnico

En la base de datos, el activo **no duplica IDs de entidades o proveedores**, sino que referencia directamente a la tabla unificada de `subjects`.

### 4.1 Entidad Relacional: `assets`

```
Table assets {
  id integer [primary key, increment]
  project_id integer [ref: > projects.id, not null]
  code varchar(50) [not null, note: 'Código único: V.01, GEN.00, etc.']
  name varchar(150) [not null, note: 'Nombre descriptivo']
  technical_id varchar(100) [note: 'Matrícula, nº bastidor, serial']
  activity AssetActivity [not null, default: 'PRODUCTION']
  nature AssetNature [not null, note: 'FIXED | EVENTUAL']
  
  // Titularidad unificada:
  subject_id integer [ref: > subjects.id, not null, note: 'ID del Sujeto (Ente Admin o Proveedor)']
  
  // Parámetros de Amortización y Reparto (solo para Fijos):
  start_date date [note: 'Fecha de alta o adquisición']
  end_date date [note: 'Fecha de baja o fin de vida útil']
  amortization_years integer [note: 'Años de amortización contable (ej. 10)']
  acquisition_value decimal(12,2) [note: 'Valor de adquisición inicial (€)']
  residual_value decimal(12,2) [default: 0.00, note: 'Valor residual estimado (€)']
  estimated_annual_hours integer [default: 800, note: 'Horas estándar de trabajo estimadas al año']
  hourly_amortization_rate decimal(10,2) [note: 'Tarifa horaria estándar de amortización imputable a labores (€/h)']
  pyg_account varchar [note: 'Código de cuenta analítica PyG']
  
  // Estado y auditoría:
  is_active boolean [default: true]
  notes text
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]
}
```

### 4.2 Historial de Pólizas de Seguro: `asset_insurance_policies`
Para evitar la limitación de registrar únicamente una prima fija anual, el sistema contempla un histórico de pólizas para el cálculo real de costes en PyG año a año:

```
Table asset_insurance_policies {
  id integer [primary key, increment]
  asset_id integer [ref: > assets.id, not null]
  insurance_company varchar [note: 'Compañía aseguradora']
  policy_number varchar [note: 'Número de póliza']
  start_date date [not null, note: 'Fecha de efecto']
  expiration_date date [not null, note: 'Fecha de vencimiento']
  premium_amount decimal(10,2) [not null, note: 'Importe de la prima (€)']
  is_current boolean [default: true]
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
}
```

### 4.3 Tabla de Amortizaciones Contables y Analíticas: `asset_amortizations`
Registra la evolución fiscal y el devengo contable anual/mensual de cada activo fijo:

```
Table asset_amortizations {
  id integer [primary key, increment]
  project_id integer [ref: > projects.id, not null]
  asset_id integer [ref: > assets.id, not null]
  fiscal_year integer [not null, note: 'Ejercicio fiscal (ej. 2026)']
  period_type varchar [default: 'ANNUAL', note: 'ANNUAL | MONTHLY']
  period_number integer [default: 1, note: '1 para anual, 1..12 para mensual']
  
  // Importes del ejercicio:
  annual_depreciation_quota decimal(12,2) [not null, note: 'Cuota contable fiscal total del ejercicio (€)']
  operational_absorbed_amount decimal(12,2) [default: 0.00, note: 'Importe absorbido por partes de trabajo en los cultivos (€)']
  idle_capacity_amount decimal(12,2) [default: 0.00, note: 'Coste de subactividad/inactividad no absorbido -> Gastos Estructura (€)']
  
  // Saldos acumulados:
  accumulated_amount decimal(12,2) [not null, note: 'Amortización acumulada a la fecha de cierre (€)']
  net_book_value decimal(12,2) [not null, note: 'Valor Neto Contable (VNC) residual (€)']
  
  // Estado de cierre contable en PyG:
  is_posted boolean [default: false, note: 'Indica si el ejercicio está cerrado y asentado en PyG']
  posted_at timestamp [note: 'Fecha de cierre contable']
  notes text
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]
}
```

### 4.4 Modelo de Reparto de Costes de Amortización (Tarifa Estándar + Coste de Subactividad)

Para resolver el desfase entre periodos de inactividad (fuera de campaña) y periodos de alta actividad sin distorsionar el coste real de los cultivos:

```
                                  [ Cuota Anual Contable: 12.000 €/año ]
                                  [ Horas Estimadas: 1.000 h/año      ]
                                  [ Tarifa Estándar: 12,00 €/hora     ]
                                                    │
                      ┌─────────────────────────────┴─────────────────────────────┐
                      ▼                                                           ▼
         [ Horas Trabajadas en Labores ]                              [ Desviación por Subactividad ]
         Ej: 600 h en Campaña Almazara                                400 h no trabajadas (invierno/paro)
                      │                                                           │
                      ▼                                                           ▼
         [ Amortización Operativa: 7.200 € ]                          [ Coste Inactividad: 4.800 € ]
         Imputación directa a Centros de Coste                        Imputación a Gastos Generales /
         (Parcelas de cultivo / Fincas del parte)                     Estructura de Explotación (PyG)
```

1. **Cálculo de la Tarifa Horaria Estándar:**
   $$\text{Cuota Anual Estimada} = \frac{\text{acquisition\_value} - \text{residual\_value}}{\text{amortization\_years}}$$
   $$\text{Tarifa Horaria Estándar} = \frac{\text{Cuota Anual Estimada}}{\text{estimated\_annual\_hours}}$$

2. **Coste Operativo Imputado a la Labor (Absorción Real):**
   $$\text{Amortización Imputada al Cultivo} = \text{Horas Reales de Maquinaria} \times \text{Tarifa Horaria Estándar}$$
   Se carga directamente a la parcela/cultivo en el parte diario de trabajo junto con el operario y el combustible.

3. **Coste de Subactividad / Ociosidad (Cierre del Ejercicio):**
   $$\text{Coste de Subactividad} = \text{Cuota Contable Anual} - \sum \text{Amortización Operativa Absorbida}$$
   - Si las horas reales son inferiores a las estimadas, la diferencia **no penaliza a las parcelas trabajadas**, sino que se imputa en PyG a la cuenta de **Gastos Generales de Explotación (Coste de Subactividad / Capacidad Ociosa)**.
   - Si las horas reales superan las estimadas, se genera un ajuste positivo por sobreabsorción.

### 4.5 Evolución a Futuro: Regularización y Reparto Proporcional de la Subactividad al Cierre de Campaña

Como funcionalidad planificada a futuro para análisis avanzados de rentabilidad, el sistema podrá ofrecer un asistente de **Regularización de Cierre de Campaña**. 

Si la organización prefiere que ningún coste quede en la cuenta genérica de estructura y desea que el 100% de la cuota anual quede absorbido por los cultivos reales de la campaña, el asistente permitirá aplicar un reparto proporcional de la desviación no imputada mediante dos posibles *cost drivers* (inductores de coste):

```
                  [ Desviación / Amortización No Absorbida: Ej. 1.700 € ]
                                            │
               ┌────────────────────────────┴────────────────────────────┐
               ▼                                                         ▼
     [ Opción A: Por Horas Reales ]                            [ Opción B: Por Superficie (Ha) ]
    (Según uso de máquina en campaña)                         (Según tamaño de cada parcela)
               │                                                         │
               ▼                                                         ▼
  Parcela Olivar (70% de las horas)  -> +1.190 €         Parcela Olivar (60% Ha) -> +1.020 €
  Parcela Almendro (30% de las horas)->   +510 €         Parcela Almendro (40% Ha)-> +680 €
```

1. **Criterio A — Prorrateo por Horas Reales de Uso (Recomendado para maquinaria):**
   $$\text{Factor Parcela } i = \frac{\text{Horas trabajadas por la máquina en Parcela } i}{\text{Total Horas trabajadas por la máquina en la campaña}}$$
   $$\text{Ajuste Imputado } i = \text{Desviación (Subactividad)} \times \text{Factor Parcela } i$$

2. **Criterio B — Prorrateo por Superficie (Ha cultivadas):**
   $$\text{Factor Parcela } i = \frac{\text{Superficie (Ha) de Parcela } i}{\text{Total Hectáreas productivas de la campaña}}$$
   $$\text{Ajuste Imputado } i = \text{Desviación (Subactividad)} \times \text{Factor Parcela } i$$

3. **Criterio C — Mantener en Estructura (Comportamiento por Defecto):** La desviación permanece en la cuenta de Gastos Generales / Ociosidad en PyG sin alterar el coste individual de las parcelas.

---

## 5. Tarificación de Activos de Proveedor y Circuito de Albaranes

### 5.1 ¿Dónde reside la tarifa del activo de un proveedor?
Los activos eventuales de proveedores no son gratuitos; su coste se estructura mediante dos vías complementarias:
1. **Tarifa Proveedor-Tarea (`AF 03` / `supplier_task_rates`):** El proveedor tiene pactada una tarifa dentro del proyecto por cada tarea que ejecuta con maquinaria (ej.: `G3. Labor Suelo con Tractor` = `45,00 €/hora` o `30,00 €/hectárea`).
2. **Tarifa de Alquiler de Recurso en Frío:** Si se alquila únicamente la máquina (sin operario), el proveedor tiene una tarifa fija por día o por hora máquina registrada en su catálogo de servicios.

### 5.2 Circuito Operativo: De la Tarea al Albarán y la Factura

```mermaid
sequenceDiagram
    autonumber
    actor Operario as Operario / Encargado (App/CMS)
    participant Task as Parte de Tarea (G1-G9)
    participant Asset as Activo Eventual (Proveedor)
    participant Rates as Tarifas Proveedor / Proyecto
    participant DeliveryNote as Albarán Técnico (AF 11)
    participant Invoice as Factura Proveedor

    Operario->>Task: Imputa labor (ej. 8h labor suelo con Tractor V.01 de Proveedor)
    Task->>Asset: Identifica Activo y Proveedor titular
    Task->>Rates: Obtiene Tarifa pactada (€/h o €/ha)
    Task->>DeliveryNote: Genera / Asigna línea de Albarán Técnico (Horas x Tarifa)
    Note over DeliveryNote: Albarán queda registrado con soporte documental
    DeliveryNote->>Invoice: Se asocia a Factura del Proveedor (Conciliación)
```

---

## 6. Formulario Dinámico y Validaciones

```
                                  [ Formulario de Activo ]
                                              │
                      ┌───────────────────────┴───────────────────────┐
                      ▼                                               ▼
          Naturaleza: ACTIVO FIJO                         Naturaleza: ACTIVO EVENTUAL
                      │                                               │
             ┌────────────────────────┐                      ┌────────────────────────┐
             │ Titular: Sujeto Ente   │                      │ Titular: Sujeto Prov.  │
             ├────────────────────────┤                      ├────────────────────────┤
             │ • Habilita Amortizac.  │                      │ • Bloquea Amortizac.   │
             │ • Habilita Póliza Seg. │                      │ • Bloquea Póliza Seg.  │
             │ • Habilita Cuenta PyG  │                      │ • Vincula a Tarifas    │
             │ • Actividad obligatoria│                      │ • Permite "No procede" │
             └────────────────────────┘                      └────────────────────────┘
```

### Tabla de Reglas de Validación
1. **Exclusión Mutua de Naturaleza:** Un activo solo puede tener `nature = 'FIXED'` o `nature = 'EVENTUAL'`.
2. **Titularidad mediante `subject_id`:** En backend se valida que si `nature = 'FIXED'`, el sujeto posea el rol `ADMINISTRATIVE_ENTITY`. Si `nature = 'EVENTUAL'`, debe poseer el rol `PROVIDER`.
3. **Baja Lógica:** El borrado de un activo con histórico de tareas, consumos de combustible o albaranes asociados se bloquea físicamente y se transforma en baja lógica (`is_active = false`, `end_date = CURRENT_DATE`).
