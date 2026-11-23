# Especificación Técnica de Integración: Visor de Mapas y Extracción de Parcelas IFAP (iSIP)

Esta es la especificación técnica definitiva e integrada, basada exclusivamente en la documentación oficial del **IFAP** (Instituto de Financiación de la Agricultura y Pescas), para implementar un visor de mapas con **zoom dinámico** y **extracción de parcelas** del sistema **iSIP** utilizando los estándares **WMS** (Web Map Service) y **WFS** (Web Feature Service).

---

### 1. Punto de Conexión y Acceso (Endpoint)
El IFAP centraliza sus servicios geográficos en un único punto de acceso.
*   **URL Base:** `https://www.ifap.pt/isip/ows/isip.data/ows`
*   **Acceso:** **Público sin restricciones** para las capas básicas de parcelario, ocupación y cultivos. No requiere cabeceras de autenticación (Bearer Token) para estos servicios OGC específicos.
*   **Método de envío:** **GET** mediante parámetros en la URL (**QueryString**).

---

### 2. Capas de Datos Disponibles (`LAYERS` / `TYPENAMES`)
Debes usar estos nombres técnicos en los parámetros de las llamadas para especificar qué información quieres extraer:
*   **`isip:Parcelas`**: Capa de parcelas de referencia (límites estables agronómicos).
*   **`isip:Ocupacoes_Solo`**: Capa de subparcelas con el tipo de revestimiento físico actual.
*   **`isip:Culturas`**: Capa con los cultivos específicos declarados en el Pedido Único (PU).

---

### 3. Servicio de Visualización: WMS (Zoom Bajo)
Utilízalo para mostrar el mapa de Portugal de forma fluida. El servidor devuelve una imagen (raster).

**Parámetros de llamada (`GetMap`):**
| Parámetro | Opciones / Valores Posibles | Descripción |
| :--- | :--- | :--- |
| `SERVICE` | `WMS` | **Obligatorio**. Define el protocolo de mapas. |
| `VERSION` | `1.3.0` | **Obligatorio**. Versión del protocolo soportada. |
| `REQUEST` | `GetMap` | **Obligatorio**. Solicita la generación de una imagen de mapa. |
| `LAYERS` | `isip:Parcelas`, `isip:Ocupacoes_Solo` | Lista de capas a renderizar (separadas por comas). |
| `CRS` | `EPSG:3763`, `EPSG:4326` | Sistema de coordenadas (3763 es el oficial de Portugal). |
| **`BBOX`** | `minx,miny,maxx,maxy` | **Crítico**. Define el área geográfica visible que el mapa debe pintar. |
| `WIDTH` | *Integer* (ej: `1024`) | Ancho de la imagen devuelta en píxeles. |
| `HEIGHT` | *Integer* (ej: `768`) | Alto de la imagen devuelta en píxeles. |
| `FORMAT` | `image/png`, `image/tiff` | Formato de la imagen. **PNG** es el recomendado para web. |

---

### 4. Servicio de Extracción: WFS (Zoom Alto y Selección)
Utilízalo cuando el zoom sea lo suficientemente cercano para obtener los polígonos vectoriales y sus metadatos.

**Parámetros de llamada (`GetFeature`):**
| Parámetro | Opciones / Valores Posibles | Descripción |
| :--- | :--- | :--- |
| `SERVICE` | `WFS` | **Obligatorio**. Define el protocolo de descarga vectorial. |
| `VERSION` | `2.0.0` | **Obligatorio**. Versión del protocolo soportada. |
| `REQUEST` | `GetFeature` | **Obligatorio**. Solicita los objetos (parcelas) con sus atributos. |
| **`TYPENAMES`** | `isip:Parcelas` | El nombre de la capa de la cual extraer los vectores. |
| `SRSNAME` | `EPSG:3763`, `EPSG:4326` | Sistema de referencia de las coordenadas devueltas. |
| **`BBOX`** | `minx,miny,maxx,maxy` | **Filtro Espacial**. Extrae solo las parcelas dentro de la vista actual del usuario. |
| **`OUTPUTFORMAT`** | `GML` | Formato de respuesta. El estándar del IFAP es **GML 2.0**. |

---

### 5. Lógica de Implementación (Zoom y Movimiento)
Para que el visor sea eficiente y no se bloquee por la carga de datos (existen unos **3 millones de parcelas** en total):
*   **Movimiento (Pan) y Zoom:** Al terminar un movimiento (`moveend` en Leaflet/OpenLayers), debes capturar el Bounding Box (BBOX) actual de la pantalla en las coordenadas del sistema elegido (ej: `EPSG:4326`).
*   **Umbral de Zoom:**
    *   **Zoom < 15:** Mantén activas las peticiones WMS. El usuario ve una imagen estática rápida de las parcelas de la zona sin descargar datos pesados.
    *   **Zoom >= 15:** Desactiva el WMS (o ponlo de fondo) y lanza la petición WFS `GetFeature` usando el `BBOX` de la pantalla.
*   **Pintado y Selección:**
    *   Los polígonos devueltos por el WFS se dibujan sobre el mapa.
    *   Como ya tienes el objeto con sus atributos descargados, al pinchar en una parcela, extraes directamente el `id`, `area_gis` e `iqfp` del objeto en memoria para mostrarlo en tu panel informativo.

---

### 6. DTO de Respuesta (Metadatos de Parcela)
Al llamar al WFS, recibirás un archivo **XML (GML 2.0)**. Cada objeto "Parcela" contiene la siguiente información oficial para tu aplicación:

| Campo (Atributo) | Tipo de Dato | Descripción Oficial |
| :--- | :--- | :--- |
| `id` | `string` | Identificador único de la PAC (Common Agricultural Policy). |
| `num_parcelario` | `string` | Número único de identificación en el iSIP. |
| `area_gis` | `numeric` | Superficie geométrica en **hectáreas** (2 o 3 decimales). |
| `iqfp` | `integer` | Índice de Cualificación Fisiográfica (riesgo de erosión, 1 a 5). |
| `ocupacao_solo` | `string` | Categoría de uso (Superficie agrícola, forestal, etc.). |
| `data_principio` | `string` | Fecha de inicio de validez (Formato: `yyyyMMddHHmmss`). |
| `geometria` | `Polygon` | El polígono vectorial (coordenadas) para "pintar" en pantalla. |

---

### 7. Gestión de Errores
El servidor utiliza códigos HTTP estándar y mensajes específicos:
*   **HTTP 204 (No Content):** La llamada es correcta pero no hay parcelas en el `BBOX` enviado.
*   **HTTP 400 (Bad Request):** Error de sintaxis en los parámetros o formato del `BBOX` incorrecto.
*   **ExceptionReport (XML):** Si el servidor falla internamente, devolverá un XML con el detalle técnico del error.
