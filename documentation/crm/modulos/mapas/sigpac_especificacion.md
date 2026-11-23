# Especificación Técnica de Servicios SIGPAC

Este documento técnico detalla los endpoints disponibles para la integración de servicios SIGPAC, permitiendo la visualización de mapas, la obtención de parcelas por nivel de zoom y la consulta de información detallada al interactuar con el mapa. Estos servicios se ofrecen bajo licencia **Creative Commons Atribución 4.0 (CC BY 4.0)** y no requieren tokens de acceso.

---

### 1. Servicio de Visualización de Mapas (WMS)
Este servicio permite dibujar el mapa base y realizar operaciones de zoom mediante imágenes georreferenciadas generadas dinámicamente.

**Request:**
*   **URL:** `https://sigpac-hubcloud.es/wms`
*   **Descripción:** Servicio estándar WMS (Web Map Service) para visualizar las capas de recintos, elementos del paisaje y líneas de declaración.
*   **Tipo:** GET
*   **Tipo de conexión:** http/WMS
*   **Parámetros (QueryString):**
    *   `service`: (String) Debe ser `WMS`.
    *   `request`: (String) Operación a realizar. Valores: `GetMap` (para la imagen) o `GetCapabilities` (para metadatos).
    *   `layers`: (String) Capas a visualizar (ej. `RECINTO`, `ELEMENTOS_PAISAJE`, `CULTIVO_DECLARADO`).
    *   `srs` / `crs`: (String) Sistema de referencia. Admite `EPSG:4326`, `EPSG:4258`, `EPSG:3857`, y zonas UTM (`EPSG:25828` a `25831`).
    *   `bbox`: (String) Coordenadas de la ventana del mapa (`minx,miny,maxx,maxy`).
    *   `width` / `height`: (Integer) Tamaño de la imagen en píxeles.
    *   `format`: (String) Formato de salida. Valores comunes: `image/png`, `image/jpeg`.

**Response:**
*   **Tipos de respuestas:**
    *   `200 OK`: Devuelve un archivo binario de imagen (PNG/JPEG) con la cartografía solicitada.
    *   `40x/50x`: Error en parámetros o servicio no disponible. Devuelve un XML de excepción según el estándar OGC.

---

### 2. Servicio de Teselas Vectoriales (MVT)
Ideal para obtener las parcelas dentro de una zona determinada a niveles de zoom específicos de forma eficiente.

**Request:**
*   **URL:** `https://sigpac-hubcloud.es/mvt/{capa}@3857@{formato}/{z}/{x}/{y}.{formato}`
*   **Descripción:** Proporciona teselas vectoriales de las capas SIGPAC divididas en mosaicos para una descarga rápida.
*   **Tipo:** GET
*   **Tipo de conexión:** http/MVT
*   **Parámetros (URL Path):**
    *   `capa`: (String) Capa a consultar. Valores: `recinto`, `e_paisaje_area`, `e_paisaje_linea`, `e_paisaje_punto`, `cultivo_declarado`.
    *   `formato`: (String) Formato de los datos. Valores: `pbf` (niveles zoom 12-15) o `geojson` (nivel zoom 15).
    *   `z`: (Integer) Nivel de zoom.
    *   `x`, `y`: (Integer) Índices de la tesela según el estándar MVT.

**Response:**
*   **Tipos de respuestas:**
    *   `200 OK`: Devuelve un archivo PBF o un objeto GeoJSON.
*   **DTO (Formato GeoJSON):** El objeto contiene una colección de geometrías con atributos como `provincia`, `municipio`, `poligono`, `parcela`, `recinto`, `superficie`, `uso_sigpac`, entre otros.
*   **Ejemplo completo (GeoJSON):**
```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": {
        "provincia": 31,
        "municipio": 192,
        "poligono": 5,
        "parcela": 83,
        "recinto": 1,
        "superficie": 94722.0,
        "uso_sigpac": "FO"
      },
      "geometry": { 
        "type": "Polygon", 
        "coordinates": [...] 
      }
    }
  ]
}
```

---

### 3. Servicio de Consultas por Coordenadas (Get Info)
Este endpoint se utiliza para obtener los datos detallados de una parcela al "pulsar" sobre un punto del mapa.

**Request:**
*   **URL:** `https://sigpac-hubcloud.es/servicioconsultassigpac/query/recinfobypoint/[srid]/[x]/[y].{formato}`
*   **Descripción:** Devuelve las propiedades registradas en SIGPAC del recinto que contiene el punto enviado.
*   **Tipo:** GET
*   **Tipo de conexión:** http/REST
*   **Parámetros (URL Path):**
    *   `srid`: (Integer) Código EPSG del sistema de coordenadas enviado (ej. `4326` o `3857`).
    *   `x`: (Double) Coordenada X (longitud).
    *   `y`: (Double) Coordenada Y (latitud).
    *   `formato`: (String) Extensión del archivo. Valores: `json` o `geojson`.

**Response:**
*   **Tipos de respuestas:**
    *   `200 OK`: Devuelve una colección de objetos (JSON) o un objeto GeoJSON.
*   **DTO (JSON):** Un array de objetos con toda la información alfanumérica del recinto.
*   **Ejemplo completo (JSON):**
```json
[
  {
    "provincia": 31,
    "municipio": 192,
    "agregado": 0,
    "zona": 0,
    "poligono": 5,
    "parcela": 83,
    "recinto": 1,
    "superficie": 9.4722,
    "uso_sigpac": "FO",
    "wkt": "POLYGON(...)",
    "srid": 4258
  }
]
```
*   **Resultados vacíos:** Si no hay recinto en ese punto, devuelve un array vacío `[]`.

---

### 4. API de Objetos Geográficos (OGC API-Features / "WFS")
Este servicio es la evolución moderna del WFS para descargar y consultar objetos geográficos.

**Request:**
*   **URL:** `https://sigpac-hubcloud.es/ogcapi/collections/recintos/items`
*   **Descripción:** Permite consultar geometrías y propiedades siguiendo el estándar OGC API-Features.
*   **Tipo:** GET
*   **Tipo de conexión:** http/OGC-API
*   **Parámetros (QueryString):**
    *   `limit`: (Integer) Número máximo de objetos a devolver.
    *   `bbox`: (String) Filtro espacial mediante caja de contorno.
    *   `datetime`: (String) Filtro temporal si aplica.

**Response:**
*   **Tipos de respuestas:**
    *   `200 OK`: Lista de objetos geográficos.
    *   `404 Not Found`: Si la colección o el objeto solicitado no existe.
*   **DTO:** Por defecto devuelve GeoJSON con geometrías en WGS 84 (longitud/latitud).

---

### Posibles Errores y Consideraciones
1.  **Sin Resultados (HTTP 200 con cuerpo vacío):** En los servicios de consulta, si las coordenadas no corresponden a ningún recinto, el servidor responde un `200 OK` pero con un array `[]`.
2.  **Errores de Parámetros (HTTP 400):** Ocurre si el `srid` no es compatible o faltan componentes en la URL path.
3.  **Compresión:** Todas las respuestas de los servicios de consulta llevan compresión **GZIP** por defecto.
4.  **CORS:** Si se utiliza desde un navegador (ej. React o Angular), es posible que se requiera el manejo de políticas CORS o el uso de un proxy, especialmente con librerías cliente.
