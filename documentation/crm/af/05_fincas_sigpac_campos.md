## Gestión de Fincas
Una finca es la agrupación lógica de terreno dentro de un proyecto. Un proyecto en LaboreBox puede contener múltiples fincas, cada una con su nombre y dirección.

> [!IMPORTANT]
> **Comentario de Ivan Castillo Calle (2025-12-02):**
> Esto de las fincas ha aparecido como algo nuevo (Un proyecto tiene fincas y una finca tiene varios planos de explotación).

---

## Integración SIGPAC (Planos de Explotación)
La delimitación geográfica se realiza mediante la integración con el **SIGPAC** (España) o su equivalente en Portugal (**IFAP/ISAP**).

### Funcionalidades Geográficas
1.  **Subida de Archivos GeoJSON:** Importación de parcelas oficiales directamente al sistema.
2.  **Dibujo Manual:** En caso de que la parcela no figure en el SIGPAC u oficialidad, el usuario puede delimitar el perímetro interactuando sobre el mapa satelital.
3.  **Listado de Parcelas Cargadas:**
    - **Nombre de Parcela**.
    - **Tipo (SIGPAC)**.
    - **Dimensiones (Hectáreas)**: Autocalculadas en función de la superficie delimitada.
    - **Sociedad Vinculada:** Es obligatorio asignar una única sociedad por parcela. Una sociedad puede tener múltiples parcelas asociadas.

---

## Configuración de Capas
Las capas definen el uso real del terreno dentro del sistema, diferenciando entre lo que es productivo e improductivo.

### 5.1 Capa de Cultivo (Obligatoria)
Se dibuja directamente sobre el mapa a partir de las parcelas SIGPAC vinculadas.

**Datos por cada parcela de cultivo:**
- **Nombre del Centro de Coste:** Ejemplo: `40/38 - HOJ`.
- **Tipo de Cultivo y Variedad:** Seleccionables del catálogo global.
- **Hectáreas Reales:** Autocalculadas por el dibujo.
- **Naturaleza:** Productivo o Improductivo.
- **Sistema de Cultivo:** Intensivo, Superintensivo, Tradicional.
- **Tipo de Riego:** Riego o Secano.
- **Detalle de Plantación:** Número de olivos/árboles, marco de plantación (ej.: 7,00 x 4,80) y año de plantación.

**Reparto por Sociedades:**
- Una parcela de cultivo puede abarcar varias parcelas SIGPAC de distintas sociedades.
- En este caso, el sistema aplica un **reparto porcentual igualado** entre las sociedades involucradas (ej.: 50%-50%), independientemente de la superficie física de cada una dentro de la capa.

### 5.2 Capa de Riego (Opcional)
Se visualiza como una transparencia sobre la capa de cultivo para delimitar áreas con infraestructura de riego.

**Parámetros de configuración:**
- **Nombre del Sector de Riego**.
- **Caudal:** Metros cúbicos por hora (m³/h).

> [!IMPORTANT]
> **Comentario de Ivan Castillo Calle (2026-02-19):**
> Ver esto, porque si un trabajador imputa la tarea sobre la parcela cultivo y la parcela cultivo está regada por tres parcelas riego diferente, cómo se podría saber de que parcela riego a tirado el trabajador para realizar la tarea.
- **Velocidad de Inyección:** Kilos por litro (kg/L) de fertilizante. Se define el valor equivalente al 100% para cálculos operativos en la aplicación móvil.
- **Reparto:** Al igual que en cultivo, se aplica un reparto equilibrado si intervienen varias sociedades.

---

## Operaciones sobre el Mapa
- **Vista Previa Satelital:** Soporte para capas de mapa de alta resolución.
- **Edición de Polígonos:** Herramientas de edición para ajustar perímetros de parcelas cargadas o dibujadas manualmente.
- **Identificación de Áreas Improductivas:** Permite asignar costes generales (Campaña General) a zonas que no generan producción directa.
