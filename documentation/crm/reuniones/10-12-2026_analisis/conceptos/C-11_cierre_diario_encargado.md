# C-11. Cierre del día por parte del encargado

## 1. Regla vigente (SSoT)
- **Alcance del cierre del encargado:** el cierre en la app móvil es un **cierre operativo parcial** (sin euros, sin precios de albarán y sin kilos de tickets de almazara).
- **Flujos que cierra o valida el encargado:**
  1. **Cuadrillas (eventuales en cuadrilla + ETT):** partiendo del borrador generado en *Pasar lista* (por el propio encargado o por un encargado limitado en fincas grandes), cierra por **parcela (centro de coste)** con tarea global editable por trabajador, añade parcelas si cambiaron de tajo y adjunta 1 albarán ETT por cuadrilla.
  2. **Fijos y fijos discontinuos:** el encargado **no** los pasa por lista ni los edita en cuadrilla; **valida** los partes que cada fijo envió desde su propia app (*Diario de Trabajador*).
  3. **Eventuales fuera de cuadrilla / sin app:** el encargado les **crea y valida** directamente su *Diario de Trabajador*.
  4. **Servicios externos de maquinaria:** selecciona proveedor, máquina del proveedor, tarea (predefinida desde oficina) y **horas operativas** (nunca elige unidad de cobro ni introduce kilos).
- **Simplicidad operativa ("precocinado" desde oficina):** la relación `Proveedor + Máquina + Persona + Tarea + Tarifa` debe llegar preconfigurada desde oficina para no sobrecargar al encargado en campo.
- **Límites por desconexión (offline):** si fijos o encargados limitados siguen sin cobertura al final del día, el encargado cierra sus cuadrillas locales y completa la validación de los partes pendientes de forma diferida al sincronizar.

## 2. Situaciones y casuísticas
| Situación / Escenario | Regla aplicada | Excepción / Edge case |
| :--- | :--- | :--- |
| Trabajador dado de alta rápida en campo | El encargado puede cerrar operativamente la cuadrilla en la app. | En CRM queda como pendiente y bloquea el cierre económico hasta completar Personal (`[C-08]`). |
| Finca grande con encargado limitado | Encargado limitado pasa lista por la mañana; encargado principal valida/cierra al final del día. | Si el limitado sigue offline, el principal no ve el pase de lista hasta sincronizar. |
| Maquinaria externa cobrada por kilo | El encargado solo registra las horas operativas trabajadas. | Los kilos se enlazan después en CRM con el ticket (`[C-10]`). |

## 3. Correcciones durante la reunión
- `[01:15:02 – 01:30:54]` Se delimita qué cierra el encargado en Diario de Cuadrilla (solo cuadrillas) frente a lo que valida o crea en Diario de Trabajador (fijos y eventuales individuales).
- `[01:46:47 – 02:13:56]` Debate UX vs. determinismo: José Ramón exige que los datos de maquinaria externa vengan precocinados de oficina para no hacer pesada la app al encargado, delegando en Paco la solución técnica determinista.

## 4. Trazabilidad y cruces
- **Relacionados:** `[C-01]`, `[C-03]`, `[C-04]`, `[C-05]`, `[C-08]`, `[C-09]`, `[C-10]`
- **Líneas en transcripción literal (`../Laborebox - Lógica de negocio de diario de cuadrillas y PyG.md`):** L1913–1945 (`1:03:14 – 1:04:42`), L2181–2249 (`1:13:56 – 1:16:28`), L2661–2733 (`1:30:06 – 1:32:18`), L2933–3077 (`1:37:48 – 1:42:57`), L4653–4773 (`2:31:09 – 2:34:40`).
