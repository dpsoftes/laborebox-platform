# 10. Cereal, Oleaginosas, Cítricos, Frutales y Liquidaciones

## 3.3 Cereal

### Campos específicos del ticket de Cereal
- **Cultivo específico** (obligatorio): Trigo, Cebada, Triticale, Garbanzo, Avena.
- **Variedad** (obligatorio, según cultivo):
  - Trigo: Trigo blando, Trigo duro.
  - Cebada: Piuter, Maltera.
  - Triticale: Bondadoso, Imperioso, Forrajero.
  - Avena: Ágata, Turquesa, Cuauhtémoc.
- **Kilos ticket (kg báscula industria limpia)** (obligatorio).
- **Humedad inicial (%).**
- **Proteína (%).**
- **Hagberg:** Dato numérico con decimales.
- **Vitrosidad:** Dato numérico con decimales.
- **Maculado:** Campo de texto abierto.
- **Peso específico (kg/hl).**
- **Impurezas (%).**
- **Trigo rechazado del rendimiento:** Trigo con defecto (%), Trigo dañado por plagas (%), Otras variedades (%).

### Listado y liquidación - Cereal
- Columnas: Proyecto, Finca, Fechas, Nº Factura, Nº Factura acierto de precio, Cliente, Nº Ticket, Kilos finca, Kilos entrada industria, Sociedad, Cultivo específico, Variedad, Kg ticket, Humedad, Proteína, Hagberg, Vitrosidad, Maculado.
- **Liquidación:** €/Kg hasta 4 decimales. Sin precio en detalle.

---

## 3.4 Oleaginosas

### Campos específicos del ticket de Oleaginosa
- **Cultivo específico:** *[A definir los cultivos específicos de oleaginosa].*
- **Variedad** (según cultivo).
- **Kilos ticket (kg báscula industria limpia).**

> [!NOTE]
> Documento V2: "PONER AQUÍ LOS CULTIVOS ESPECÍFICOS DE OLEAGINOSA"

### Listado y liquidación - Oleaginosa
- Columnas similares a Cereal. Precio: €/Kg hasta 4 decimales.

---

## 3.5 Cítricos / Subtropicales

### Campos específicos del ticket de Cítricos
- **Cultivo específico:** *[A definir los cultivos específicos de Cítricos/Subtropicales].*
- **Variedad** (según cultivo).
- **Kilos ticket (kg báscula industria limpia).**

> [!NOTE]
> Documento V2: "PONER AQUÍ LOS CULTIVOS ESPECÍFICOS DE CITRICOS/SUBTROPICALES"

### Listado y liquidación - Cítricos/Subtropicales
- Columnas similares. Precio: €/Kg hasta 4 decimales.

---

## 3.6 Frutales de Hueso

### Campos específicos del ticket de Frutales de hueso
- **Cultivo específico:** *[A definir los cultivos específicos de Frutales de hueso].*
- **Variedad** (según cultivo).
- **Kilos ticket (kg báscula industria limpia).**

> [!NOTE]
> Documento V2: "PONER AQUÍ LOS CULTIVOS ESPECÍFICOS DE FRUTALES DE HUESO"

### Listado y liquidación - Frutales de hueso
- Columnas similares. Precio: €/Kg hasta 4 decimales.

---

## 3.7 Genérico

- **Kilos ticket (kg báscula industria limpia)** (obligatorio).
- **Cultivo específico:** Valorar campo abierto vs selector.
- **Variedad** (según cultivo).

---

## Proceso Global de Liquidación

### Flujo principal
1. **Selección de tickets** mediante filtros y/o checkbox.
2. **Validación:** Solo se pueden liquidar tickets con datos del análisis posterior completados.
3. **Parámetros de liquidación:**
   - Precio de liquidación (por tipo de cultivo, con o sin detalle).
   - Nº de factura (opcional).
   - Ficheros adjuntos (opcionales).
   - Selector de sociedad (cambio masivo de sociedad a los tickets seleccionados).
4. **Previsualización en tiempo real** de los precios por ticket y subtotales en cabecera de columna.
5. **Al liquidar:**
   - El sistema genera un resumen completo.
   - Se asocia el ticket a una factura (generada automáticamente o seleccionada).
   - Estado del ticket → ✅ **LIQUIDADO**.
   - Trazabilidad completa: Kg originales, Kg finales tras rendimiento, Sociedad, Finca, Cliente.

### Resumen final antes de liquidar (Aceituna Aceite)
Se muestra:
- Kilos totales de aceite.
- Kilos totales de aceitunas.
- Promedio de acidez ponderado.

---

## Liquidaciones Realizadas

Módulo que muestra todas las liquidaciones con sus tickets incluidos.

### Listado de liquidaciones
Columnas (mostrables/ocultables con selector):
- Proyecto, Finca, Fecha liquidación.
- Nº Factura, Nº Factura acierto de precio (solo si modificada).
- Cliente.
- **Número total de tickets incluidos** (con enlace a la página de tickets filtrados por esa liquidación).
- **Kilos ticket total** (subtotal en cabecera).
- **Precio total** (subtotal en cabecera).
- Sociedad, Grupo de cultivo, Tipo de cultivo, Cultivo específico, Variedad de cultivo.

### Detalle de una liquidación
- Datos completos de la tabla.
- Ficheros de la primera liquidación y del acierto de precio.
- Tabla de tickets incluidos: Fecha creación, Nº Ticket, Kg ticket.
- Sección de precios del servicio:
  - **Almendra:** Descapotado, Secado, Pre-secado.
  - **Olivar / Cereal:** Descuento (Maquila).

### Modificación de liquidación (Acierto de precio)
- Se puede modificar el precio de liquidación **solo si no tiene ya un "Nº Factura acierto de precio"** asignado.
- Se puede cambiar entre precio global y precio en detalle.
- Secciones para añadir/eliminar ficheros de la primera liquidación y del acierto de precio.
- Se puede modificar la sociedad: selector de proyecto (por defecto el actual), selector de finca, selector de sociedad.

**Campos editables por tipo de cultivo:**
- **Almendra:** €/Kg pepita + €/Kg rechazadas + opción detalle por calibres/mitades/gemelas/rasgadas.
- **Aceituna Mesa:** €/Kg + opción detalle por calibre/perdigón.
- **Aceituna Aceite, Cereal, Genérico:** Solo €/Kg.
