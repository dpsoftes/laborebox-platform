# 04. Entidades y Proyectos

## Entes Administrativos (antes "Sociedades")

> [!IMPORTANT]
> **Cambio de nomenclatura V2:** El término "Sociedad" debe reemplazarse por **"Ente Administrativo"** en toda la aplicación.

Las Entidades Administrativas ocupan un lugar central en LaboreBox, ya que son las responsables de la gestión contable, administrativa y operativa de los proyectos.

### Regla de negocio clave
- Un ente administrativo **solo puede estar en un proyecto**.
- Un proyecto **puede estar compuesto por varios entes administrativos**.

### Datos del Ente Administrativo
- **Nombre Fiscal** y **Nombre Comercial / Alias.**
- **CIF/NIF.**
- **Dirección Fiscal Completa:** Dirección, localidad, provincia, país.
- **Código Interno de Sociedad:** Identificador alfanumérico para integración con externalidades (ERP, contabilidad).
- **Contacto:** Teléfono y correo electrónico.
- **IBAN / Cuenta Bancaria** (opcional).
- **Estado:** Activa / Inactiva.
- **Documentos:** Se podrán subir documentos asignando nombre, fichero y tipo de documento.

### Relaciones Funcionales del Ente
- **Proyectos:** Puede ser titular o responsable económico. Un proyecto puede tener varios entes, pero un ente solo pertenece a un proyecto.
- **Empleados:** Define a qué CIF está adscrito el personal operativo.
- **Fincas/Parcelas:** Una parcela SIGPAC solo puede estar asociada a una única entidad.
- **Operaciones:** Albaranes y facturas se vinculan a una entidad para gestionar el IVA y los apuntes contables.

---

## Gestión de Proyectos
El módulo Proyecto permite gestionar integralmente las unidades productivas agrarias. Cada proyecto agrupa fincas, parcelas, activos, personal y campañas.

### Estructura del Proyecto
Cada proyecto puede incluir:
- Múltiples **fincas**.
- Cada finca puede tener varias **parcelas SIGPAC**.
- Cada parcela SIGPAC puede dividirse en varias **parcelas cultivo** y varias **parcelas riego**.
- Cada parcela SIGPAC puede tener varias **campañas**.

### Creación de Proyecto: Flujo por Pestañas (Secuencial)
El proceso de creación es **secuencial** y guiado por pestañas. No se permite el avance a la siguiente si la anterior no está completa.

**El flujo de creación de proyectos llega hasta "Tareas". El resto de pestañas se completan después:**

#### Etapa 1: Zona de Actuación
- Selección del país: **España** o **Portugal**.
- **España:** Lógica SIGPAC habilitada (Integración XML/JSON). Si SIGPAC no está disponible, se permite dibujar manualmente.
- **Portugal:** Integración IFAP / ISAP prevista (similar a SIGPAC). Si no está disponible, se permite dibujar manualmente.

> [!NOTE]
> Documento V2: "VER COMO FUNCIONA CROPWISE PARA PORTUGAL. DEBERÍA SER PARECIDO A SIGPAC PARA PODER FORMAR LA PARCELA COMPLETA MEDIANTE LOS JSON"

#### Etapa 2: Datos Generales
- **Nombre del proyecto.**
- **Localización:** Dirección, código postal, ciudad, región.
- **Coordenadas:** Latitud y Longitud (autocalculadas por dirección o manuales).
- **Uso Horario.**
- **Logo del proyecto.**

#### Etapa 3: Fincas
- **Nombre** de la finca.
- **Dirección** (campo abierto).

#### Etapa 4: Planos de Explotación (SIGPAC)
- **Carga de GeoJSON:** Subida de archivos SIGPAC con perímetros de parcelas.
- **Vista Satelital:** Previsualización dinámica sobre mapa satelital.
- **Listado de parcelas:** Con nombre, tipo (SIGPAC), dimensiones (HA) y acción (ver mapa).
- **Asignación de Entidades:** Cada parcela SIGPAC debe tener asignada obligatoriamente una Entidad Administrativa. Una entidad puede tener varias parcelas dentro de una misma finca.

#### Etapa 5: Capas (Módulo Cartográfico)

**Capa de Cultivo (obligatoria):**
- Dibujo sobre el mapa a partir de parcelas SIGPAC.
- Por cada parcela de cultivo:
  - Nombre del centro de coste.
  - Tipo de cultivo y variedad (seleccionables).
  - Hectáreas autocalculadas.
  - Naturaleza: productivo / improductivo.
  - Sistema: intensivo / superintensivo / tradicional.
  - Tipo: riego / secano.
  - Número de olivos.
  - Marco de plantación.
  - Año de plantación.
- **Distribución por entes:** Una parcela de cultivo puede incluir varias parcelas SIGPAC con distintas entidades. Se aplica un reparto porcentual igualado entre ellas.

**Capa de Riego (opcional pero sugerida):**
- Se crea sobre la capa de cultivo como una transparencia.
- Permite dibujar zonas con acceso a riego y asignar: nombre, metros cúbicos/hora y velocidad de inyección (kg/L, equivalente al 100%).
- También con reparto porcentual igualado entre entidades.

#### Etapa 6: Campañas
- Selección de centro de coste (desplegable).
- **Selector de campaña:** Se muestran todas las campañas disponibles a nivel "universo". Si no existe la que se necesita, se puede crear (sugerencia: `[cultivo] + [año]`).
- Cultivo (rellenado automático desde el centro de coste). Si es improductivo, el campo cultivo se bloquea.
- Una misma parcela puede tener **varias campañas simultáneamente**.
- Una parcela solo puede pertenecer a una campaña en un intervalo de tiempo, a excepción de la tarea de "Poda".
- Tareas asignadas a la campaña (una o varias).
- Fechas: inicio (automática o editable), fin (manual y opcional).
- Acción adicional: **"Ver tareas"** mostrará en un modal todas las tareas asignadas a la campaña.

> [!NOTE]
> Documento V2: "AL CREAR UNA NUEVA CAMPAÑA SE DARÁ LA OPCIÓN DE DUPLICAR LOS PLANOS DE LA ÚLTIMA CAMPAÑA REGISTRADA EN EL PROYECTO."

#### Etapa 7: Tareas
- Configuración final de las tareas permitidas dentro del flujo del proyecto. (Hasta aquí llega el flujo de creación).

### Pestañas adicionales (post-creación)
Activos, Trabajadores, Almacenes, Depósitos, Entes Administrativos, Proveedores, Albaranes, Facturas, Clientes, Incidencias, Cuadrillas, Tickets.

---

## Acciones sobre Proyectos
- **Baja Lógica:** Los proyectos no se borran físicamente, se desactivan para mantener el histórico contable (PyG).
- **Listado y Filtros:** Visualización tabular de todos los proyectos activos e inactivos.
