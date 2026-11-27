---
description: Documento formal para el cliente con el flujo completo de entrada de datos de coste (App y CRM), cierre diario y periódico, metodología de cálculo, salvedades y cuestionario de decisiones pendientes.
---

# Propuesta de Flujo de Imputación, Cálculo y Cierre de Costes Analíticos (LaboreBox)

**Fecha:** 26 de noviembre de 2026  
**Documento:** Propuesta funcional y de criterios de cálculo para validación con el cliente  

---

## 1. Visión General y Principio de Funcionamiento

El modelo económico de LaboreBox separa estrictamente la **captura operativa en campo** (sin importes ni tarifas en la aplicación móvil) de la **valoración y cierre contable en oficina** (CRM Web):

1. **App Móvil (Campo):** Operarios, Encargados y Técnicos registran exclusivamente cantidades físicas (horas, hectáreas trabajadas, número de tanques, litros de gasoil, kilos de abono, porcentajes de porte y albaranes de entrada).
2. **Pre-cierre Diario en App (Encargado):** El Encargado revisa y valida los partes diarios y confecciona el **Diario de Cuadrillas** (por fecha, cuadrilla, tarea y parcela/centro de coste).
3. **CRM Web (Oficina — Contabilidad Analítica):** Consolida todas las imputaciones en un **Diario Analítico Unificado** mediante dos niveles de cierre más la gestión de apuntes manuales:
   - **Validación Diaria:** Cierre definitivo de Diarios de Cuadrilla y de partes individuales fuera de cuadrilla.
   - **Apuntes Manuales y Facturación:** Alta manual de ajustes, facturas directas y gastos generales.
   - **Cierre Periódico (Mensual o bajo demanda):** Cálculo y reparto de costes fijos del periodo (amortizaciones y seguros de activos propios).

```mermaid
flowchart TD
    subgraph APP["1. Captura en Campo (App Móvil — Solo Cantidades)"]
        A1["Partes Individuales<br/>(Operario / Encargado / Diario Trabajador)"]
        A2["Aplicar Tratamiento<br/>(+ salto a Horas + Hectáreas trabajadas)"]
        A3["Registro de Riego<br/>(Multi-sector + Horas + Abono kg)"]
        A4["Pase de Lista + Diario de Cuadrillas<br/>(Pre-carga + Eventuales + Bloques ETT)"]
        A5["Stock y Depósitos<br/>(Entradas con Albarán / Repostajes)"]
    end

    subgraph CRM_VAL["2. Validación y Valoración en CRM"]
        B1["Validación Definitiva:<br/>Diarios de Cuadrilla"]
        B2["Validación Definitiva:<br/>Partes Sueltos (fuera de cuadrilla)"]
        B3["Valoración de Albaranes<br/>(Precios de compra → Coste Medio)"]
        B4["Apuntes Manuales / Facturas<br/>(Gastos directos sin parte)"]
    end

    subgraph LEDGER["3. Diario Analítico Unificado"]
        C1["Apuntes Directos Validados<br/>(MO, ETT, Alquileres, Insumos, Combustible)"]
        C2["Cierre Periódico (Mensual / Demanda)<br/>(Reparto de Amortización y Seguros)"]
    end

    A1 & A2 & A3 --> A4
    A1 & A2 & A3 --> B2
    A4 --> B1
    A5 --> B3
    B1 & B2 & B3 & B4 --> C1
    C1 --> C2
```

---

## 2. Vías de Entrada de Datos de Coste

### 2.1. Partes de Trabajo Individuales (App Móvil)
- **Partes estándar (Operario, Encargado propio y Diario del Trabajador):** Cada parte imputa horas normales y extraordinarias, tarea realizada, maquinaria/apero utilizado y combustible reportado, asignado a **una única parcela / centro de coste** (con la excepción del riego, tratamientos multi-parcela y portes de remolque a tolva).
- **Aplicación de Tratamientos:** El operario selecciona los tanques aplicados, los productos consumidos, las parcelas en el mapa y las **hectáreas trabajadas en cada parcela**, saltando a continuación a registrar sus **horas de trabajo** dentro del mismo parte.
- **Portes a Tolva (`is_fillings`):** El tractorista/transportista registra cada descarga indicando la cuadrilla de origen, la parcela y el **porcentaje de llenado** (`25%`, `50%`, `75%`, `100%`), además de sus horas y maquinaria.

### 2.2. Pase de Lista y Diario de Cuadrillas (App Móvil — Encargado)
El Diario de Cuadrillas actúa como eje de consolidación diaria:
1. **Pase de Lista (inicio de jornada):** Registra la asistencia de trabajadores propios, eventuales y externos en la cuadrilla.
2. **Confección del Diario de Cuadrillas (cierre diario):** El encargado selecciona **Fecha + Cuadrilla + Tarea + Parcela/Centro de Coste**:
   - **Pre-carga automática:** Aparecen cargados los trabajadores de la cuadrilla que ya hayan imputado un parte para esa misma combinación de fecha, tarea y parcela.
   - **Eventuales sin parte previo:** Se pueden añadir manualmente en la propia pantalla (bloqueándose si el trabajador ya tiene un parte registrado por otra vía ese día). Al cerrarse, el sistema genera automáticamente su parte estándar de imputación de horas sin requerir tratamientos especiales.
   - **Trabajadores ETT / Externos:** Se registran de forma **agrupada por proveedor** indicando **número de personas y horas por persona** (ej. *Randstad: 30 personas × 7 horas*). Internamente se materializa como un parte agrupado vinculado al proveedor y a la tarea/parcela.
   - **Trabajadores fuera de la selección:** Si un trabajador pasó lista por la mañana pero trabajó en otra tarea o parcela distinta a las cerradas en el diario de cuadrilla, queda excluido de ese diario y sus horas se gestionan mediante su parte individual correspondiente.

### 2.3. Riego, Stock y Entradas Directas en CRM
- **Registro de Riego (App — Encargado):** Permite seleccionar uno o varios sectores de riego (con su caudal en `m³/h`), horas normales/extra, velocidad de aplicación y **kilos de abono aplicados**.
- **Almacenes y Depósitos (App + CRM):** En la App móvil solo se registran entradas físicas adjuntando fotografía/número de albarán (*Directo a oficina*) y salidas/repostajes. Los **precios de compra** se introducen en el CRM al validar los albaranes.
- **Apuntes Manuales y Facturación Directa (CRM):** El Diario Analítico incorporará la opción de introducir **apuntes manuales** para reflejar gastos que no pasan por partes de campo (facturas de suministros, reparaciones, incidencias con coste, regularizaciones o gastos generales).

---

## 3. Flujo de Cierre en el CRM

### 3.1. Cierre Operativo Diario (Validación Definitiva)
En el CRM existen dos bandejas de validación definitiva antes de generar apuntes contables:
1. **Cierre de Diarios de Cuadrilla:** Al aprobar definitivamente un diario de cuadrilla en el CRM, se calculan y asientan de forma atómica todos los apuntes analíticos correspondientes a esa cuadrilla, tarea y parcela.
2. **Cierre de Partes Individuales (fuera de cuadrilla):** Los partes validados que no pertenecen a ningún diario de cuadrilla se revisan y aprueban en el CRM para asentar sus respectivos apuntes analíticos.

> **Control de errores y reversibilidad:** Si se detecta un error tras validar una jornada en el CRM, el administrador puede anular la validación; el sistema revierte/elimina automáticamente los apuntes analíticos asociados a esa jornada para permitir su corrección y revalidación.

### 3.2. Cierre Periódico (Mensual o bajo demanda)
Determinados costes de estructura y activos propios no son consumos horarios exactos de un parte diario, sino costes fijos del periodo:
- **Amortización de activos propios** y **Pólizas de seguros**.
- En el cierre periódico (mensual o cuando lo indique la empresa), el CRM calcula la cuota correspondiente al periodo y la **reparte entre los centros de coste** según el criterio que se acuerde (por ejemplo, proporcionalmente a las horas reales de uso de cada activo en cada parcela durante el periodo).

---

## 4. Análisis de Cálculo de Costes por Concepto

| Concepto | Dato de Entrada (Cantidad) | Base de Valoración (Tarifa / Coste Unitario) | Imputación a Centro de Coste (Parcela) |
| :--- | :--- | :--- | :--- |
| **Mano de Obra Propia (Fijos)** | Horas normales y horas extra del parte | Tarifa de hora normal y hora extra vigente en el contrato del trabajador | **Directa (1 parte = 1 parcela)**. |
| **Mano de Obra Propia (Eventuales)** | Horas normales y horas extra (parte directo o añadido desde cuadrilla) | Tarifa de hora normal y hora extra vigente en el contrato del trabajador | **Directa (1 parte = 1 parcela)**. |
| **Mano de Obra ETT / Externa** | `N.º de personas × Horas` (o unidades medidas si aplica) | Tarifa pactada en el CRM para el **Proyecto + Proveedor + Tarea** vigente en la fecha | Parcela seleccionada en el Diario de Cuadrillas o parte. |
| **Maquinaria / Vehículos Propios** | Horas reales trabajadas por el activo en el periodo | **Cierre Periódico en CRM:** Cuota de amortización + prima de seguro | Reparto periódico entre las parcelas trabajadas por ese activo *(criterio por confirmar)*. |
| **Maquinaria / Vehículos Alquilados** | Horas de uso registradas en parte o en diario de cuadrilla | **Enfoque recomendado:** Precio/hora asignado al activo en el proyecto *(ver Salvedad 4)* | Parcela del parte o de la cuadrilla. |
| **Productos de Tratamiento y Abonos** | Cantidad consumida por cuba o kilos de abono en riego | Coste medio ponderado del almacén/depósito (calculado desde albaranes valorados en CRM) | **Tratamientos:** Prorrateo proporcional a las **hectáreas trabajadas** en cada parcela.<br>**Riego:** Prorrateo automático por el `%` de superficie de cada parcela dentro del sector de riego. |
| **Combustible (Gasoil)** | Litros imputados en parte o repostados en depósito | Coste medio por litro del depósito (actualizado con albaranes en CRM) | Parcela del parte *(ver Salvedad 1 sobre repostajes independientes)*. |
| **Portes a Tolva (`is_fillings`)** | Horas del porte, máquina y combustible | Tarifas de trabajador + máquina + combustible | Prorrateo según el **porcentaje de llenado (`%`)** de cada parcela en la descarga. |
| **Apuntes Manuales / Facturas CRM** | Importe introducido manualmente o desde factura | Importe directo del documento / factura | Asignado manualmente al proyecto, campaña o parcela correspondiente. |

---

## 5. Salvedades Operativas y Riesgos Detectados

1. **Riesgo de doble cómputo en combustible:** Actualmente existen dos puntos donde se pueden registrar litros de gasoil: el módulo de **Depósitos (Repostar)** y el campo **Combustible dentro del parte de trabajo**. Si un trabajador reposta y además anota litros en su parte, podría descontarse y contabilizarse el gasto dos veces.

   | Fig. 1a — Combustible en parte (`TAREAS - 4`) | Fig. 1b — Repostaje en Depósitos (`DEP-02`) |
   | :---: | :---: |
   | <img src="../../app/tasks/capturas/04_tareas_apero_maquinaria.png" width="160" /> | <img src="../../app/af_deducido/capturas/operario_06_depositos.png" width="220" /> |

2. **Origen de productos en campo (Almacén / Depósito):** En los diseños actuales de *Aplicar Tratamiento* y *Registro de Riego* (kilos de abono) no se solicita seleccionar de qué almacén o depósito concreto sale el producto. En explotaciones con más de un almacén/depósito, es imprescindible saber el origen para aplicar el coste medio correcto.

   | Fig. 2a — Tratamiento sin almacén/depósito origen | Fig. 2b — Riego: sectores `m³/h` y abono (`kg`) |
   | :---: | :---: |
   | <img src="../../app/tasks/capturas/14_tratamiento_paso4.png" width="160" /> | <img src="../../app/af_deducido/capturas/encargado_07_registrar_riego.png" width="220" /> |

3. **Desfase temporal entre consumo en campo y precio del albarán:** Como la App móvil no pide precios, si se consume un producto recién recibido antes de que oficina introduzca el precio en el albarán del CRM, su coste medio temporal sería `0 €`. Debe definirse si el CRM bloquea la validación analítica hasta valorar el albarán o si regulariza posteriormente.
4. **Tarifas de alquiler de maquinaria de proveedor:** La propuesta inicial de crear tareas genéricas en las tarifas del proveedor (ej. *"Alquiler de vehículo"*) mezcla la labor agrícola con el equipo e impide diferenciar precios entre máquinas distintas del mismo proveedor (ej. tractor grande vs. buggy). Es más consistente asignar las tareas habilitadas y el **precio/hora directamente sobre cada activo alquilado dentro del proyecto**.
5. **Trazabilidad agrupada vs. nominal en ETT:** Registrar ETT como *Proveedor + N.º Personas + Horas* simplifica la operativa diaria y cuadra con la facturación mensual de la ETT, pero impide la trazabilidad individual por operario (p. ej. si se requiriese control nominal de asistencia o PRL).

   | Fig. 3 — Diario de Cuadrillas: bloques ETT agrupados (`Horas + Personas`) vs. nominales |
   | :---: |
   | <img src="../../app/af_deducido/capturas/encargado_10_diario_cuadrilla_detalle.png" width="320" /> |

6. **Desviaciones Receta (Técnico) vs. Aplicación Real (Campo):** Las recetas del Técnico son prescripciones teóricas (pueden aplicarse en varios días o cerrarse/reabrirse). El coste real siempre debe nacer de los partes ejecutados y validados, utilizando la receta únicamente como comparativa *Presupuestado vs. Real*.

   | Fig. 4 — Aplicar tratamiento: reparto real por hectáreas trabajadas |
   | :---: |
   | <img src="../../app/tasks/capturas/13_tratamiento_paso3.png" width="160" /> |
7. **Conciliación entre Pase de Lista y Partes fuera de Cuadrilla:** Un trabajador que pasó lista por la mañana pero trabajó fuera del diario de cuadrilla generará un parte individual. Es necesario definir en el CRM la bandeja donde se validan esos partes sueltos y alertar si alguien pasó lista pero terminó el día sin imputación en cuadrilla ni parte propio.

---

## 6. Cuestionario de Decisiones para el Cliente

Para cerrar el diseño técnico y comenzar la implementación del Diario Analítico, necesitamos confirmar los siguientes puntos:

1. **Combustible (Repostaje vs. Parte de Trabajo):**
   - ¿Cómo se registrará el gasoil en el día a día: solo al **repostar en el depósito**, solo en el **parte de la tarea**, o en ambos?
   - Si se hace un repostaje independiente sin tarea asociada (p. ej. llenar un tractor al inicio/fin del día), ¿a qué centro de coste (vehículo, proyecto o gasto general) debe imputarse ese gasto?
2. **Almacenes, Depósitos y Valoración de Stock:**
   - En proyectos con varios almacenes o depósitos, ¿quién indica de qué almacén/depósito sale el producto de un tratamiento o el abono de un riego: el usuario en la **App** o administración al validar en el **CRM**?
   - Si un parte consume un producto cuyo albarán de compra aún no tiene precio introducido en el CRM, ¿se debe **impedir la validación analítica** hasta que esté valorado o permitir un apunte provisional?
   - Si en un almacén conviven varios lotes de un mismo producto con distinto coste, ¿qué criterio se aplica al descontar (FIFO/FEFO por fecha de caducidad o selección manual)?
3. **Partes fuera del Diario de Cuadrillas:**
   - Cuando un trabajador imputa un parte propio fuera del diario de cuadrillas, ¿debe validarlo previamente un **encargado en la App** o pasa directamente a revisión en el **CRM**?
4. **Maquinaria Alquilada de Proveedores:**
   - ¿Se confirma el modelo de asignar el **precio/hora directamente al activo del proveedor dentro del proyecto** (en lugar de crear tareas genéricas de alquiler)?
   - Ese precio/hora de alquiler, ¿es único por máquina dentro del proyecto o puede variar según la tarea que realice la máquina?
   - Si en campo se añade un vehículo externo que aún no estaba dado de alta en el catálogo de activos, ¿se vincula/valora posteriormente en el CRM antes de liquidar?
5. **Coste del Agua de Riego:**
   - En los registros de riego (`m³/h × horas`), además de las horas del operario y los kilos de abono, ¿el **volumen de agua consumido** tiene un coste unitario (`€/m³`) a repercutir a las parcelas o los costes de agua/luz entrarán mediante facturas/apuntes manuales en el CRM?
6. **Cierre Periódico (Amortización y Seguros):**
   - En el cierre mensual/periódico, ¿se reparte la cuota de amortización y seguro de cada activo propio **proporcionalmente a las horas reales trabajadas** en cada parcela durante ese periodo?
   - ¿Qué destino contable se aplica si un activo propio no ha trabajado horas en un mes o es de uso general?
   - Una vez ejecutado un cierre periódico sobre un mes, ¿debe **bloquearse** la anulación/edición de partes y reapertura de tratamientos de ese periodo?
7. **Tareas Improductivas y Unidades de Destajo:**
   - Las tareas improductivas (sin parcela asignada, p. ej. limpieza de naves o talleres), ¿se imputan a una cuenta de **gastos generales del proyecto** o se prorratean entre parcelas?
   - Cuando un proveedor ETT trabaja por unidad distinta a la hora (`KG`, `UNIT`, `TREES`), ¿cómo se enlaza con los **Tickets de Báscula** (en recolección) o con los datos diarios de cuadrilla?
