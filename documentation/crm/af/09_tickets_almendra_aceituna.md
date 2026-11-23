# 09. Tickets: Almendra y Aceituna

## Módulo de Tickets (Cosecha)
El acceso al módulo de Tickets se realiza **directamente desde el menú principal** al iniciar sesión. Se muestran los tickets de **todos los proyectos** de forma global, con posibilidad de filtrar.

### Funcionalidades comunes a todos los tickets
- **Exportar:** Excel o PDF.
- **Importación de tickets liquidados** mediante CSV (formato a definir).
- **Selector de columnas:** El usuario puede mostrar/ocultar campos de la tabla, filtros y subtotales.
- **Eliminar ticket/s:** Con confirmación antes de borrar.
- **Liquidar ticket/s:**
  - Selección mediante checkbox y/o filtros.
  - Se asigna: precio de liquidación, nº de factura (opcional), ficheros opcionales, selector de sociedad (para cambio masivo).
  - **Solo se pueden liquidar tickets que tengan los datos del análisis posterior incluidos.**
- **Cabecera de página:** Totalizados de los tickets seleccionados/filtrados (similar a la cabecera del Excel de liquidación).

> [!IMPORTANT]
> Documento V2: "QUE SE VEAN LOS SUBTOTALES SOBRE CADA COLUMNA Y QUE SE VEAN LOS TOTALES COMPLETOS (CABECERA DEL EXCEL)"

---

## Creación de un Ticket

### Campos comunes obligatorios
- Selector de **proyecto** (obligatorio).
- Selector de **finca** (obligatorio).
- Selector/Buscador de **Cliente** (obligatorio).
- **Fecha** (obligatorio).
- **Número del Ticket** (obligatorio).
- **Tipo de Cultivo:** Olivar, Almendro, Cereal, Oleaginosa, Cítrico (obligatorio).
- **Kilos finca** (kg báscula finca): Si no se introduce, tomará el valor de "Kg ticket".
- **Kilos entrada industria (Sucia):** Si no se introduce, tomará el valor de "Kg ticket".
- **Observaciones** (opcional).
- Selector/Buscador de **Sociedad** (opcional).

> [!IMPORTANT]
> Documento V2: Los campos Prioridad, Estado en la creación, Fecha/Hora inicio y fin **NO los lleva el ticket en creación** (se gestionan después).

### Análisis posterior (normalmente a las 24h)
Una vez creado el ticket, se pueden añadir datos analíticos en cualquier momento (incluso durante la misma creación).

### Edición de un Ticket
- Se puede modificar cualquier campo, incluyendo los de análisis.
- **Si el ticket ya está liquidado**, la liquidación se "desagruparía": se quita el precio asignado, se elimina la factura y el nº de factura, volviendo los tickets a estar disponibles para liquidar de nuevo.

---

## 3.1 Almendra

### Campos específicos del ticket de Almendra
- **Variedad** (obligatorio): Lauranne, Guara, Marcona, etc.
- **Peso de almendra con cáscara al 6% de humedad (kg).**
- **Humedad inicial (%).**
- **Rendimiento en almendra descapotada (base 6% de humedad) (%).**
- **Kilos ticket (kg báscula industria limpia / "Kg Miolo")** (obligatorio): Peso de la pepita de la almendra.
- **Peso de mitades/partidas (kg).**
- **Peso con piel rasgada (kg).**
- **Peso de exceso de dobles/gemelas (kg).**
- **Almendra con defecto (%):** Incluyen amargas y otras variedades.
- **Almendra rechazada del rendimiento (%):** Se obtienen Kg calculados a través del "Peso de almendra con cáscara al 6%".
- **Calibre (% por cada valor):**
  - < 12 mm
  - 12 – 14 mm
  - 14 – 16 mm
  - > 16 mm

### Datos autocalculados - Almendra
- **Diferencia finca (%):** "Kilos finca" vs "Kg entrada industria (Sucia)".
- **Diferencia entrada 1 (%):** "Kg entrada industria" vs "Peso con cáscara al 6%".
- **Diferencia entrada 2 (%):** "Peso con cáscara al 6%" vs "Kg ticket limpia".
- **Rendimiento pepita (%):** "Kg ticket limpia" vs "Kg entrada industria".
- **Peso pepitas enteras (kg):** Kg Miolo menos Peso mitades menos Peso piel rasgada.
- **Diferencia (%):** Kg Miolo vs Peso pepitas enteras.
- **Peso total pepitas (kg):** Kg Miolo + Peso pepitas rechazadas.
- **Peso de pepitas de almendras rechazadas (kg):** Suma de kg de: Rechazadas del rendimiento + Dobles/gemelas (%) + Mitades (%) + Amarga (%) + Otras variedades (%).

### Campos de servicios de industria autocalculados
- **Importe descapotado:** Kg entrada industria × Descapotado (tarifa cliente).
- **Importe secado:** Peso cáscara al 6% × Secado (tarifa cliente).
- **Total servicio Kg cáscara:** (Descapotado + Secado) / Peso cáscara al 6%.
- **Total servicio Kg miolo:** (Descapotado + Secado) / Kg Miolo.
- **Total transporte Kg miolo:** Coste de transporte asignado al proveedor / Kg Miolo.

### Listado de tickets de Almendra (columnas)
Sobre cada columna aparece el subtotal de todas las filas:
- Proyecto, Finca, Fecha creación, Fecha liquidación.
- Nº Factura (solo si liquidado), Nº Factura acierto de precio.
- **Kilos ticket (Kg Miolo).**
- **Importe total ticket** (solo si liquidado): Kg Miolo × €/Kg Pepita.
- **Peso cáscara al 6%**, **€/Kg Cáscara** (autocalculado).
- Por cada calibre (>16, 14-16, 12-14, <12): Kg, €/Kg e Importe (estos solo si liquidado).
- Kg y €/Kg e Importe para: Mitades, Gemelas, Rasgadas, Rechazadas.
- Cliente, Número del Ticket, Kilos finca, Kilos entrada industria, Sociedad.
- Variedad, Humedad inicial, Rendimiento descapotado.
- Peso pepitas enteras, Almendra con defecto (%).
- Diferencia finca (%), Diferencia entrada 1 (%), Diferencia entrada 2 (%), Rendimiento pepita (%).

### Parámetros de liquidación - Almendra
- **€/Kg pepita:** Hasta 4 decimales.
- **€/Kg rechazadas:** Hasta 4 decimales.
- Checkbox **"Asignar precio en detalle"**: Sustituye €/Kg pepita por precios individuales para cada calibre + mitades + gemelas + rasgadas (7 campos). Si no se marca, todos toman el valor de €/Kg pepita.

---

## 3.2 Aceituna (Mesa y Aceite)

> [!IMPORTANT]
> Documento V2: "Para liquidar los tickets filtrados/seleccionados solo se podrá hacer para destino 'Mesa' O destino 'Aceite', no para ambos al mismo tiempo."

### Si destino = Mesa
- **Variedad** (obligatorio): Manzanilla, Gordal, Hojiblanca, etc.
- **Kilos ticket** (autocalculado): = Kilos calibre + Kilos perdigón + Kilos morada.
- **Kilos aceitunas con calibre (kg)** (obligatorio).
- **Kilos perdigón (kg)** (obligatorio).
- **Kilos morada (kg)** (obligatorio).
- **Calidad:** Campo de texto (opcional).
- **Humedad inicial (%).**
- **Aceituna con defecto (%)**, **Dañada por plagas (%)**, **Otras variedades (%).**

**Datos autocalculados - Aceituna Mesa:**
- **Diferencia finca (%).**
- **% aceitunas con calibre**, **% aceitunas perdigón.**
- **Suciedad:** Kilos finca - Kg ticket limpia.
- **% suciedad**, **% media suciedad.**

**Liquidación Mesa:**
- **€/Kg:** Hasta 4 decimales.
- Checkbox **"Asignar precio en detalle"**: Sustituye €/Kg por: €/Kg calibre, €/Kg perdigón, €/Kg morada.

### Si destino = Aceite
- **Variedad** (obligatorio): Picual, Arbequina, Cornicabra, etc.
- **Kilos ticket** (obligatorio).
- **Calidad:** Campo de texto (opcional).
- **Humedad inicial (%).**
- **Rendimiento de laboratorio (%).**
- **Acidez del aceite:** Numérico con decimales.

> [!IMPORTANT]
> Documento V2: Los campos "Aceituna rechazada del rendimiento" y sus derivados **quedan fuera** del ticket de aceite.

**Datos autocalculados - Aceituna Aceite:**
- **Diferencia finca (%).**
- **Rendimiento industrial (%):** Rendimiento laboratorio - Descuento Maquila (tarifa del cliente).
- **Aceite laboratorio:** Kg ticket × Rendimiento laboratorio.
- **Kilos de aceite:** Rendimiento industrial × Kg ticket.

**Liquidación Aceite:**
- **€/Kg:** Hasta 4 decimales. No hay opción de asignar precio en detalle.

### Listado de tickets de Aceituna (columnas comunes Mesa y Aceite)
- Proyecto, Finca, Fecha creación, Fecha liquidación.
- Nº Factura (solo si liquidado), Nº Factura acierto de precio.
- Cliente, Número del Ticket, Kilos finca, Kilos entrada industria, Sociedad.
- Variedad, **Destino (Aceite/Mesa)**, Kilos ticket.
- *Columnas específicas por destino según los campos descritos arriba.*
