# Guía de Proceso: Cómo se Calcula una Liquidación a partir de un Ticket

> **Objetivo:** Explicar sin tecnicismos el proceso completo desde la definición del cultivo hasta los euros finales de una liquidación, **qué campo interviene en cada cálculo** y **de dónde sale cada dato**.  
> **Fuentes funcionales:** [`AF 03`](../../af/03_sujetos_proveedores_clientes.md) · [`AF 09`](../../af/09_tickets_almendra_aceituna.md) · [`AF 10`](../../af/10_tickets_cereal_otros_liquidaciones.md)

---

## 1. El Mapa en 1 Minuto (Las 4 Piezas del Puzle)

Para calcular una liquidación nunca se inventa nada sobre la marcha: cada dato pertenece a una fase concreta del proceso.

| Pieza del proceso | Qué define | Qué aporta al cálculo |
| :--- | :--- | :--- |
| **1. Configuración del Cultivo** | Reglas operativas del cultivo y variedad | Define **qué campos de análisis 24h**, **qué categorías** (calibres, destrío), **qué servicios** (descapotado, maquila...) y **qué fórmulas** aplican a ese cultivo. *(Sin precios).* |
| **2. Tarifas del Cliente (por Proyecto)** | Acuerdo comercial vigente por fechas | Define **cuánto cobra o descuenta ese cliente concreto** por cada servicio del cultivo en un periodo de fechas (ej. Maquila `1,50%`, Descapotado `0,045 €/kg`, Rangos de acidez). |
| **3. Ticket de Cosecha** | Registro de entrega en báscula y laboratorio | Aporta **los kilos reales** de báscula, los **Portes 104** (de qué parcela viene la mercancía) y los **datos de análisis 24h** (humedad, rendimiento, acidez, kilos por calibre...). *(Sin precios).* |
| **4. Proceso de Liquidación** | Valoración económica y facturación | Es el único momento donde se asigna **el precio de venta del fruto (`€/Kg`)**, la Sociedad y la Factura. El sistema cruza las 3 piezas anteriores y calcula los euros. |

```mermaid
flowchart LR
    A["1. Configuración del Cultivo<br/>Campos, Categorías, Servicios y Fórmulas"] --> C["3. Ticket de Cosecha<br/>Kilos + Portes 104 + Análisis 24h"]
    B["2. Tarifa del Cliente<br/>Maquila %, Descapotado, Secado, Rangos"] --> D["4. Liquidación<br/>Precio €/Kg + Sociedad + Factura"]
    C --> D
    D --> E["Resultado Final<br/>Importe € + Servicios € + Reparto a Parcelas PYG"]
```

---

## 2. Antes de Calcular: del Ticket a «Listo para Liquidar»

### Qué son los pesos previos y por qué se igualan por defecto a `Kg Ticket`
- **`Kg Finca`:** peso de la carga en la báscula propia de la finca al salir del campo.
- **`Kg Entrada Industria (Sucia)`:** peso bruto del remolque al entrar en la báscula de la industria **antes** de limpiar (incluye hojas, tierra, piedras, capota/cáscara o exceso de humedad).
- **`Kg Ticket`:** peso limpio/neto certificado por la industria sobre el que se paga el fruto.
- **Regla por defecto (`AF 09`):** si no se informa `Kg Finca` o `Kg Entrada Industria (Sucia)` (porque no hay báscula en finca o pesaje bruto separado), el sistema copia automáticamente el valor de **`Kg Ticket`**, asumiendo un `0%` de merma previa para no dejar vacíos los cálculos.

### Condiciones para poder liquidar
1. **Candado de Análisis 24h (`PENDIENTE DE ANÁLISIS` → `LISTO PARA LIQUIDAR`):**
   - Si al ticket le falta algún campo marcado como obligatorio en la configuración del cultivo (o de su variedad), el ticket permanece en **`PENDIENTE DE ANÁLISIS`** y no puede liquidarse.
   - En cuanto se completan todos los obligatorios, pasa a **`LISTO PARA LIQUIDAR`**.
2. **Regla de agrupación en lote:**
   - Una liquidación puede agrupar uno o varios tickets, pero **todos deben estar listos para liquidar** y pertenecer **al mismo Cultivo Operativo** (ej. no se mezclan tickets de `Olivar Aceite` con `Olivar Mesa` ni de `Trigo Duro` con `Almendro`).

---

## 3. Los 4 Casos Explicados Paso a Paso (con Números Reales)

### Caso 1 — Peso Directo (`Trigo Duro`, `Trigo Blando`, `Cebada`, `Oleaginosas`, `Cítricos`, `Frutales`, `Genérico`)

Es el cálculo más directo: se multiplica el peso limpio del ticket por el precio de liquidación.

#### Campos que intervienen
| Campo | De dónde sale | Para qué sirve |
| :--- | :--- | :--- |
| `Kg Ticket (limpia)` | Ticket (báscula industria) | Base en kilos sobre la que se paga. |
| `Maquila (%)` *(si aplica)* | Tarifa del Cliente en el Proyecto | % de descuento por servicio de industria. |
| `Precio Base (€/Kg)` *(4 dec.)* | Proceso de Liquidación | Precio acordado de venta por kilo. |

#### Ejemplo con números
- **Ticket T-101** de *Trigo Duro*: `Kg Ticket = 25.000 kg` (Humedad `11,2%`, Proteína `13,4%`, Peso específico `79 kg/hl`).
- **Liquidación:** se fija `Precio Base = 0,2450 €/kg`.
- **Cálculo:**
  - `Importe Ticket` = `25.000 kg × 0,2450 €/kg` = **`6.125,00 €`** *(fórmula definida en la app)*.

*(Nota: la humedad, proteína, Vitrosidad o Hagberg quedan registrados en el ticket para control de calidad, pero en el cálculo de Peso Directo no restan kilos salvo que se configure una fórmula específica que los utilice).*

---

### Caso 2 — Por Rendimiento Industrial (`Olivar Aceite`)

Aquí **no se paga por los kilos de aceituna**, sino por los **kilos de aceite neto** que resultan tras descontar la maquila pactada con el cliente.

#### Campos que intervienen
| Campo | De dónde sale | Para qué sirve |
| :--- | :--- | :--- |
| `Kg Ticket` | Ticket (báscula industria) | Kilos de aceituna entregada. |
| `Rendimiento Lab. (%)` | Ticket (análisis 24h) | % de aceite total que tenía la aceituna según laboratorio. |
| `Acidez del aceite (°)` | Ticket (análisis 24h) | Grado de acidez de esa partida. |
| `Maquila (%)` | Tarifa del Cliente en el Proyecto | Puntos porcentuales que descuenta la almazara. |
| `Rangos de Acidez` | Tarifa del Cliente en el Proyecto | 3 tramos (AOVE, Aceite Virgen, Lampante) pactados con el cliente. |
| `Precio Base (€/Kg)` *(4 dec.)* | Proceso de Liquidación | Precio por kilo de aceite (sin desglose por categorías). |

#### Ejemplo con un lote de 2 tickets juntos
Supón que el cliente (*Almazara San Isidro*) tiene una tarifa vigente con **`Maquila = 1,50%`** y rangos: `0–0,45° AOVE`, `0,45–0,70° Virgen`, `>0,70° Lampante`.

Liquidamos **2 tickets juntos** a **`4,2000 €/kg` de aceite**:

- **Ticket 1:** `10.000 kg` aceituna · `Rend. Lab = 22,50%` · `Acidez = 0,25°`
  1. `Rendimiento Industrial (%)` = `22,50% − 1,50% (Maquila)` = **`21,00%`** *(fórmula definida en la app)*
  2. `Aceite Laboratorio` *(dato informativo)* = `10.000 × (22,50 / 100)` = `2.250,00 kg` *(fórmula definida en la app)*
  3. **`Kg de Aceite Netos`** = `10.000 × (21,00 / 100)` = **`2.100,00 kg`** *(fórmula definida en la app)*
  4. **`Importe Ticket 1`** = `2.100,00 kg × 4,2000 €/kg` = **`8.820,00 €`** *(fórmula definida en la app)*

- **Ticket 2:** `8.000 kg` aceituna · `Rend. Lab = 20,50%` · `Acidez = 0,40°`
  1. `Rendimiento Industrial (%)` = `20,50% − 1,50% (Maquila)` = **`19,00%`** *(fórmula definida en la app)*
  2. **`Kg de Aceite Netos`** = `8.000 × (19,00 / 100)` = **`1.520,00 kg`** *(fórmula definida en la app)*
  3. **`Importe Ticket 2`** = `1.520,00 kg × 4,2000 €/kg` = **`6.384,00 €`** *(fórmula definida en la app)*

- **Resumen total de la Liquidación:**
  - `Total Kg Aceituna` = `10.000 + 8.000` = **`18.000 kg`** *(fórmula definida en la app)*
  - `Total Kg Aceite` = `2.100 + 1.520` = **`3.620,00 kg`** *(fórmula definida en la app)*
  - `Acidez Media Ponderada` = `(0,25 × 2.100 + 0,40 × 1.520) / 3.620` = `(525 + 608) / 3.620` = **`0,31°`** *(fórmula definida en la app)* → clasifica en el tramo **`AOVE`** del cliente.
  - **`Total Liquidación`** = `8.820,00 + 6.384,00` = **`15.204,00 €`** *(fórmula definida en la app)*

---

### Caso 3 — Por Categorías + Servicios de Industria (`Almendro`)

Combina **cálculos de calidad y mermas** dentro del ticket, **dos modalidades de precio** al liquidar y **servicios cobrados por el cliente** (descapotado y secado).

#### Campos que intervienen
| Campo | De dónde sale | Para qué sirve |
| :--- | :--- | :--- |
| `Kg Finca`, `Kg Entrada Sucia` | Ticket (báscula) | Control de mermas y base para el Descapotado. |
| `Peso Cáscara 6% (kg)` | Ticket (análisis 24h) | Base para el Secado y control de mermas. |
| `Kg Ticket (Kg Miolo)` | Ticket (báscula limpia) | Peso total de pepita limpia. |
| `Kg por cada Categoría` (`>16`, `14-16`, `12-14`, `<12`, `Mitades`, `Gemelas`, `Rasgadas`) | Ticket (análisis 24h) | Desglose del peso por calibre/calidad (emparejado por su ID único). |
| `Rechazadas rendimiento (%)`, `Amarga (%)`, `Otras var. (%)` | Ticket (análisis 24h) | Determina los kilos de pepita rechazada. |
| `Descapotado`, `Secado`, `Pre-secado` *(3 dec.)* | Tarifa del Cliente en el Proyecto | Coste de los servicios de industria. |
| `Precio Base €/Kg` + `€/Kg Rechazadas` *(o Precio en Detalle)* | Proceso de Liquidación | Precios de venta de la pepita. |

#### Paso A — Cálculos previos del Ticket (`AF 09`)
Con los datos de ejemplo: `Kg Finca = 12.500`, `Kg Entrada Sucia = 12.450`, `Peso Cáscara 6% = 11.800`, `Kg Ticket (Miolo) = 3.540`, `Mitades = 120`, `Piel rasgada = 45`, `Kg Rechazadas = 70`:
- `Diferencia finca (%)` = `((12.500 − 12.450) / 12.500) × 100` = **`0,40%`** *(fórmula definida en la app)*
- `Diferencia entrada 1 (%)` = comparación porcentual entre `Kg Entrada Sucia` y `Peso Cáscara 6%` *(fórmula definida en la app)*
- `Diferencia entrada 2 (%)` = comparación porcentual entre `Peso Cáscara 6%` y `Kg Ticket (Miolo)` *(fórmula definida en la app)*
- `Rendimiento pepita (%)` = `(3.540 / 12.450) × 100` = **`28,43%`** *(fórmula definida en la app)*
- `Peso pepitas enteras (kg)` = `3.540 − 120 − 45` = **`3.375 kg`** *(fórmula definida en la app)*
- `Peso total pepitas (kg)` = `3.540 + 70` = **`3.610 kg`** *(fórmula definida en la app)*

#### Paso B — Liquidación con «Precio Global» (sin detalle)
Se aplica `€/Kg Pepita = 4,3000 €` y `€/Kg Rechazadas = 0,9000 €`:
- `Importe Pepita` = `3.540 kg × 4,3000 €/kg` = `15.222,00 €` *(fórmula definida en la app)*
- `Importe Rechazadas` = `70 kg × 0,9000 €/kg` = `63,00 €` *(fórmula definida en la app)*
- **`Total Fruto Ticket`** = `15.222,00 + 63,00` = **`15.285,00 €`** *(fórmula definida en la app)*

#### Paso C — Liquidación con «Precio en Detalle»
Se asigna un precio individual a cada categoría. El sistema empareja cada categoría **por su ID único** (nunca por el orden) y multiplica `Kg de esa categoría × Precio de esa categoría` *(fórmula definida en la app)*:
- `Calibre > 16 mm` (ID `1`): `780 kg × 4,8000 €/kg` = `3.744,00 €`
- `Calibre 14–16 mm` (ID `2`): `1.700 kg × 4,4000 €/kg` = `7.480,00 €`
- `Calibre 12–14 mm` (ID `3`): `850 kg × 4,1000 €/kg` = `3.485,00 €`
- `Calibre < 12 mm` (ID `4`): `210 kg × 3,8000 €/kg` = `798,00 €`
- `Mitades` (ID `5`): `120 kg × 3,2000 €/kg` = `384,00 €`
- `Gemelas` (ID `6`): `80 kg × 3,0000 €/kg` = `240,00 €`
- `Piel rasgada` (ID `7`): `45 kg × 2,9000 €/kg` = `130,50 €`
- `Rechazadas` (ID `8`, destrío): `70 kg × 0,9000 €/kg` = `63,00 €`
- **`Total Fruto Ticket`** = suma de todas las categorías anteriores = **`16.324,50 €`** *(fórmula definida en la app)*

#### Paso D — Servicios de Industria (Tarifas del Cliente)
Con tarifas vigentes `Descapotado = 0,045 €/kg` y `Secado = 0,032 €/kg`:
1. `Importe Descapotado` = `Kg Entrada Sucia (12.450) × 0,045` = **`560,25 €`** *(fórmula definida en la app)*
2. `Importe Secado` = `Peso Cáscara 6% (11.800) × 0,032` = **`377,60 €`** *(fórmula definida en la app)*
3. `Total Servicios` = `560,25 + 377,60` = **`937,85 €`** *(fórmula definida en la app)*
4. Ratios unitarios de servicio (`AF 09`):
   - `Total servicio / Kg cáscara` = `937,85 / 11.800` = **`0,0795 €/kg cáscara`** *(fórmula definida en la app)*
   - `Total servicio / Kg miolo` = `937,85 / 3.540` = **`0,2649 €/kg miolo`** *(fórmula definida en la app)*
   - `Total transporte / Kg miolo` = `Coste transporte proveedor / 3.540` *(fórmula definida en la app)*

---

### Caso 4 — Por Categorías (`Olivar Mesa`)

Funciona por categorías igual que Almendro, con **3 particularidades propias (`AF 09` y `AF 03`)**:
1. **`Kg Ticket` se obtiene sumando las 3 categorías obligatorias:**
   - `Kg Ticket` = `Kg Calibre + Kg Perdigón + Kg Morada` *(fórmula definida en la app)* *(ej. `3.600 + 420 + 180` = **`4.200 kg`**)*.
2. **Cálculo de suciedad:**
   - `Suciedad (kg)` = `Kg Finca − Kg Ticket` *(fórmula definida en la app)* *(ej. `4.350 − 4.200 = 150 kg`, equivalente a un `3,45%` de suciedad)*.
3. **Liquidación:**
   - **Precio Global:** `Kg Ticket (4.200) × €/Kg` *(fórmula definida en la app)*.
   - **Precio en Detalle:** `(Kg Calibre × €/Kg Calibre) + (Kg Perdigón × €/Kg Perdigón) + (Kg Morada × €/Kg Morada)` *(fórmula definida en la app)*.
4. **Tarifa del cliente:** `Maquila (%)` y `Calibre medio (uds/kg Calibre y Perdigón)`, donde `AF 03` establece que el **Calibre medio es solo informativo** y no interviene en ningún cálculo económico.

---

## 4. Qué Pasa Después de Liquidar

### A. Acierto de Precio (Reajuste posterior)
- Si tras liquidar el cliente ajusta el precio final, se puede aplicar un **Acierto de Precio** modificando el precio global, el precio en detalle o la Sociedad asignada.
- **Condición:** solo se permite mientras **no** exista un **`Nº Factura acierto de precio`**. Una vez asignada esa factura, la liquidación queda cerrada contablemente.

### B. Edición de un Ticket ya Liquidado (Desagrupación automática)
- Si se modifica cualquier dato de un ticket que ya estaba `LIQUIDADO`, el sistema **desagrupa la liquidación completa** a la que pertenecía, elimina su precio y nº de factura, y devuelve todos los tickets de esa liquidación al estado `LISTO PARA LIQUIDAR` (o `PENDIENTE DE ANÁLISIS` si falta algún campo obligatorio) para volver a liquidarlos.

### C. Reparto del Ingreso al PYG por Parcelas y Entes (Portes `104`)
- Cada ticket lleva vinculados los **Portes `104`** procedentes de la App Móvil.
- Si una liquidación suma **`10.000,00 €`** y el Porte `104` del ticket reparte **`60% Parcela A (Ente Sur)`** y **`40% Parcela B (Ente Norte)`**:
  - `Ingreso Parcela A / Ente Sur` = `10.000,00 × 60%` = **`6.000,00 €`** *(fórmula definida en la app)* en la subcuenta `700` (ES) o `712` (PT).
  - `Ingreso Parcela B / Ente Norte` = `10.000,00 × 40%` = **`4.000,00 €`** *(fórmula definida en la app)*.

---

## 5. Cuando el Ticket NO Coincide con la Liquidación (Los 3 Casos Reales)

En la operativa diaria puede ocurrir que **el ticket de cosecha no coincida 1:1 con la factura final de la liquidación**.

> **Regla de oro:** **El Ticket original NUNCA se sobrescribe ni se borra al liquidar.** Las entregas parciales, mermas posteriores y ajustes de factura se registran en la propia liquidación, manteniendo intacto el albarán original de campo y báscula.

### Caso A — Liquidación Parcial de un Ticket (en varias fechas o precios)
*Ejemplo: entregas **10.000 kg** en un único ticket, pero el cliente te liquida una parte ahora y el resto más adelante.*

1. El Ticket arranca con: `Kg Ticket = 10.000 kg` · `Kg Liquidados = 0 kg` · **`Kg Pendientes = 10.000 kg`**.
2. **Primera liquidación (octubre):** se asignan **`Kg a liquidar = 4.000 kg`** a **`4,1000 €/kg`** = **`16.400,00 €`** *(fórmula definida en la app)*.
   - El ticket pasa al estado **`PARCIALMENTE LIQUIDADO`**, con `Kg Liquidados = 4.000 kg` y **`Kg Pendientes = 6.000 kg`**.
   - Al PYG se imputa exactamente el `40%` proporcional del ticket.
3. **Segunda liquidación (diciembre):** se liquidan los **`6.000 kg` pendientes** a **`4,5000 €/kg`** = **`27.000,00 €`** *(fórmula definida en la app)*.
   - Al quedar `Kg Pendientes = 0 kg`, el ticket pasa a **`LIQUIDADO`**.

---

### Caso B — Diferencia de Importe / Ajuste de Factura
*Ejemplo: según las fórmulas los tickets suman **15.204,00 €**, pero la factura real del cliente trae una bonificación, retención o redondeo y cierra en **15.180,50 €**.*

1. Se registra un **ajuste de factura** con concepto, importe (`-23,50 €`, positivo o negativo) y motivo obligatorio.
2. La liquidación conserva los 3 importes por separado:
   - `Subtotal Calculado`: **`15.204,00 €`**
   - `Ajustes de Factura`: **`-23,50 €`**
   - **`Total Facturado`** = `Subtotal Calculado + Ajustes de Factura` = **`15.180,50 €`** *(fórmula definida en la app)*.
3. **En PYG:** el ajuste de `-23,50 €` se prorratea automáticamente entre los tickets de la liquidación para que la contabilidad cuadre al céntimo con la factura real.

---

### Caso C — Diferencia de Kilos o Calidad al Liquidar (Merma posterior / Reclasificación)
*Ejemplo: el Ticket registraba **3.540 kg** limpios y **0,25°** de acidez en el análisis 24h, pero un mes después la industria liquida **3.510 kg** (30 kg de merma de almacén) o reclasifica la acidez.*

1. En la asignación entre Ticket y Liquidación se separan dos magnitudes *(por defecto iguales cuando todo coincide)*:
   - **`Kg cerrados del ticket` (`consumed_ticket_kg`):** **`3.540 kg`** → se descuenta de `Kg Pendientes` para cerrar el ticket a `0 kg` (`LIQUIDADO`) sin dejar kilos colgados.
   - **`Kg pagados en liquidación` (`settled_kg`):** **`3.510 kg`** → peso real sobre el que la fórmula calcula los euros (`3.510 × €/kg`) *(fórmula definida en la app)*.
2. La diferencia (`3.510 − 3.540 = −30 kg`) queda registrada como **Merma de Liquidación** con su motivo obligatorio.
3. Si existe reclasificación de calidad (ej. acidez o calibres), el ajuste se guarda en la propia asignación de la liquidación sin destruir el boletín original de 24h del ticket.

---

## 6. Chuleta Rápida de Todos los Campos

| Campo | Origen en el proceso | Qué hace en el cálculo |
| :--- | :--- | :--- |
| `Nombre Operativo` | Configuración del Cultivo | Agrupa tickets compatibles para liquidar. |
| `Cuenta PYG` (`700` / `712`) | Configuración del Cultivo | Cuenta contable donde se imputa el ingreso en PYG. |
| `Campos Análisis 24h` | Configuración del Cultivo | Bloquean o habilitan el ticket (`LISTO`); aportan variables a las fórmulas. |
| `Categorías Liquidables` | Configuración del Cultivo | Desglosan kilos en Ticket y precios individuales en Liquidación. |
| `Conceptos de Servicio` | Configuración del Cultivo | Declaran qué servicios existen y qué fórmula ejecutan. |
| `Fórmula de Liquidación` | Configuración del Cultivo | Define los pasos matemáticos exactos del cultivo. |
| `Tarifa Cliente` (`Maquila`, `Descapotado`, `Secado`, `Acidez`) | Tarifas del Cliente (Proyecto) | Aporta el valor económico vigente por fechas a los servicios del cultivo. |
| `Kg Finca` / `Kg Entrada Sucia` / `Kg Ticket` | Ticket de Cosecha | Pesos reales de entrada (bruto y limpio) y base neta original del ticket. |
| `Portes 104` | Ticket de Cosecha (vía App Móvil) | Reparte los euros liquidados entre parcelas y Entes Administrativos en PYG. |
| `Precio €/Kg` (Global o Detalle) | Proceso de Liquidación / Acierto | Convierte los kilos netos o categorías en euros (`€`). |
| `Kg cerrados` vs `Kg pagados` | Asignación Ticket ↔ Liquidación | Permite liquidaciones parciales y mermas posteriores sin alterar el ticket original. |
| `Ajustes de Factura (+/-)` | Proceso de Liquidación | Cuadra el subtotal calculado con el importe real de la factura y lo prorratea a PYG. |
