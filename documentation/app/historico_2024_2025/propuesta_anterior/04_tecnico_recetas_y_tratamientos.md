---
description: Evolución y definición consolidada de Recetas y Tratamientos (Técnico, Encargado y Operario) — abril 2025
---

# 04. Técnico, Recetas y Tratamientos

**Fuentes:** [`18_2025-04-22_recetas_y_tratamientos_v_ivan.md`](../fuentes_md/18_2025-04-22_recetas_y_tratamientos_v_ivan.md), [`20_2025-04-30_recetas_y_tratamientos_v2_reunion_22_04_2025.md`](../fuentes_md/20_2025-04-30_recetas_y_tratamientos_v2_reunion_22_04_2025.md) y [`19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6.md`](../fuentes_md/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6.md).

---

## 1. Rol Técnico — Contexto y navegación

- Al entrar selecciona **Proyecto** y pasa al mapa informativo de parcelas/cultivos.
- **Barra inferior:** `Inicio` (selector de proyectos), `Incidencias`, `Muestras` *(pendiente de definir en diseño, ya que las existentes son climatológicas de encargado)*, `Stock` y `Tareas` (da acceso a **Recetas** y **Tratamientos**).

---

## 2. Creación y reutilización de Recetas (Técnico)

### Evolución de criterio (22-04-2025 → 30-04-2025)
- En el diseño inicial (`V IVAN`), se detectó ambigüedad entre *Receta* como **plantilla reutilizable** (sin fecha fija) vs *Tratamiento* por proyecto único (multiselección de proyectos complicaba los cálculos por área y aperos).
- En la reunión definitiva (`V2 30-04-2025`), se cerró el flujo operativo:

1. **Selección de ámbito:** Proyecto(s), cultivo(s), variedad(es), parcela(s) en mapa y **rango de fechas de aplicación**. *(Botón **Utilizar receta** reutiliza los componentes de una receta existente como nueva)*.
2. **Cálculos automáticos de mezcla y cubas:**
   - `Área total` (solo lectura) = suma de áreas de las parcelas seleccionadas.
   - `Volumen de caldo (L/ha)` = indicado explícitamente por el Técnico (base para las dosis de ingredientes).
   - `Cantidad total de mezcla` = `Área total × Volumen de caldo (L/ha)`.
   - `Capacidad del remolque (L)` = introducida manualmente o tomada del **apero** seleccionado.
   - `Número de tanques` = `Cantidad total de mezcla / Capacidad del remolque`.
   - `Cantidad del último tanque` = resto de la división (ej. `12.51` tanques $\rightarrow$ 12 tanques completos + 13º tanque con el resto).
3. **Componentes:** Dosis por cada volumen base de caldo (ej. `300 ml` por cada `800 L/ha`), con nombre de receta y alta/edición de ingredientes.
4. **Validación normativa y generación de Diario de Campo:**
   - Al pulsar **Crear**, el servidor valida el cumplimiento legal (normativa Junta / fitosanitarios). Si incumple, muestra aviso permitiendo **volver y corregir** o **enviar de todas formas**.
   - Al confirmar, crea **tareas internas de tratamiento por cada parcela/cultivo** enlazadas a recintos **SIGPAC** (base para el **Diario de Campo oficial**) y notifica a los encargados.

| Listado recetas | Creación / Ámbito | Cálculos cuba | Ingredientes |
| :---: | :---: | :---: | :---: |
| <img src="../fuentes_md/imagenes/20_2025-04-30_recetas_y_tratamientos_v2_reunion_22_04_2025/image1.png" width="160" /> | <img src="../fuentes_md/imagenes/20_2025-04-30_recetas_y_tratamientos_v2_reunion_22_04_2025/image3.png" width="160" /> | <img src="../fuentes_md/imagenes/20_2025-04-30_recetas_y_tratamientos_v2_reunion_22_04_2025/image4.png" width="160" /> | <img src="../fuentes_md/imagenes/20_2025-04-30_recetas_y_tratamientos_v2_reunion_22_04_2025/image5.png" width="160" /> |

---

## 3. Asignación, Ejecución y Cierre de Tratamientos

1. **Notificación y asignación (Encargado):**
   - El encargado recibe notificación en Home/Diario y un badge numérico en el icono **Tratamientos** mientras existan tratamientos **Activos**.
   - Puede asignar cada tratamiento a uno o varios **tractoristas** (exclusivamente operarios con **documentación en regla** para conducir el vehículo necesario), incluido él mismo.
2. **Ejecución (Operario / Encargado — Grupo 5):**
   - Selecciona **vehículo y apero** (recalcula dinámicamente cubas y dosis por cuba).
   - Indica **nº de cubas aplicadas**; las cantidades calculadas por producto son editables para regularizar stock, pero exige rellenar **Observaciones obligatorias** (trazables en Almacenes con el usuario).
   - Selecciona **parcelas en mapa** e informa **hectáreas trabajadas / % de aplicación por parcela** para controlar el estado de cada tarea interna del borrador de diario de campo.
   - El servidor advierte si se supera la dosis máxima legal de caldo/ha.
   - **El operario nunca puede finalizar un tratamiento.**
3. **Histórico, Cierre y Reapertura (Encargado / Técnico):**
   - Muestra pestañas **Activos** e **Inactivos** (con filtro por cultivo, usuarios aplicando, suma total de cubas y tiempo restante; alerta visual si venció el rango de fechas sin completarse).
   - **FIN TRATAMIENTO** (doble confirmación): solo habilitado cuando las cubas aplicadas igualan las prescritas.
   - **Forzar finalización** (check + doble confirmación + **Observaciones obligatorias**): crea los partes faltantes, valida tareas internas y pasa el diario de campo a definitivo (**Inactivos**).
   - **Reapertura:** Desde *Inactivos*, el encargado puede reabrir un tratamiento manteniendo las fechas originales del técnico (aparece como desfasado si venció).

---

## 4. Funcional y Flujo Definitivo Consolidado (Post-cambios 2024–2025)

### Decisiones tomadas vs. descartadas
- **Descartado:** Permitir que el rol Operario cierre/finalice un tratamiento; ocultar el incumplimiento legal al técnico sin opción de corrección; editar stock consumido en campo sin dejar justificación escrita; calcular cubas sin tener en cuenta la capacidad real del apero/vehículo elegido en campo.
- **Consolidado:** Recetas como plantillas reutilizables (*Utilizar receta*) que al enviarse crean **tareas internas por parcela SIGPAC** para el Diario de Campo oficial; fórmulas exactas de caldo total, tanques y resto del último tanque; validación normativa previa al envío; asignación exclusiva a **tractoristas con documentación en regla**; ejecución por operario/encargado con edición de stock + observaciones obligatorias y `%`/hectáreas por parcela; y cierre (normal o forzado con observaciones) o reapertura exclusivamente por el Encargado desde Histórico.

### Descripción funcional definitiva
El **Técnico** prescribe recetas/tratamientos seleccionando ámbito, fechas, volumen de caldo (`L/ha`), capacidad de remolque/apero e ingredientes, pasando validación legal antes de generar las tareas internas por parcela SIGPAC y notificar al **Encargado**. El encargado asigna el tratamiento a tractoristas habilitados; estos registran en campo vehículo/apero, tanques aplicados, productos reales (con observaciones si regularizan stock) y hectáreas tratadas por parcela. Finalmente, solo el encargado cierra el tratamiento (normal o forzado) consolidando el **Diario de Campo definitivo**.

### Flujo de trabajo definitivo

```mermaid
flowchart TD
    A["1. Técnico: Crear o Utilizar Receta<br/>Ámbito + Fechas + Caldo (L/ha) + Apero/Capacidad + Ingredientes"] --> B["2. Validación normativa en servidor<br/>Aviso si incumple (corregir o continuar)"]
    B --> C["3. Genera tareas internas por parcela SIGPAC<br/>+ Notifica a Encargado (badge Activos)"]
    C --> D["4. Encargado: Asigna a Tractoristas con doc. en regla"]
    D --> E["5. Operario/Encargado (Grupo 5): Aplicar Tratamiento<br/>Vehículo/Apero → Cubas y Productos (editables con Obs.) → Mapa parcelas → ha / % aplicado"]
    E --> F["6. Encargado: Histórico de Tratamientos<br/>• Activos: FIN TRATAMIENTO (si cubas = prescritas) o Forzar fin (Obs. obligatorias)<br/>• Inactivos: Diario de Campo definitivo (permite Reabrir)"]
```
