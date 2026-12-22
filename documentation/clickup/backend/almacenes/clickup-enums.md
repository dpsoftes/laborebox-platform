## **TAREA 1: HOMOLOGACIÓN Y MIGRACIONES DE ENUMS EN BASE DE DATOS Y BACKEND**

**Descripción General:**
Ejecutar las migraciones de base de datos MySQL, homologación de enums y adaptación de reglas de validación en el backend para resolver las discrepancias detectadas entre la interfaz de usuario (Frontend Angular), el esquema de base de datos relacional (DBML) y la persistencia de datos. Esta tarea asegura la integridad referencial y previene fallos de inserción (`Data truncated for column`), errores HTTP 422 de validación y fallos de hidratación de modelos en activos agrícolas, gestor documental de albaranes y fichas técnicas, existencias de almacén y catálogos de insumos.

---

## **SUBTAREA 1.1: AMPLIACIÓN DEL ENUM ASSETACTIVITY EN TABLA ASSETS (ACTIVOS AGRÍCOLAS)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** En el sector agropecuario, los activos agrícolas (tractores, atomizadores, aperos, vehículos de transporte, equipos de riego) no siempre se destinan de forma exclusiva a una única actividad contable estándar. La interfaz de usuario y la lógica financiera contemplan imputaciones a costes mixtos (`PRODUCTION_GENERAL`) cuando un tractor realiza labores de campo pero también tareas generales de finca, o activos auxiliares sin imputación operativa directa a cultivo (`NOT_APPLICABLE`). Sin embargo, la migración original de la base de datos MySQL y los validadores de backend limitan el campo estrictamente a `['PRODUCTION', 'SALES', 'GENERAL']`.
- **¿Para qué?** Sirve para permitir que la aplicación guarde y edite correctamente cualquier activo asignado a imputación mixta o no aplicable sin provocar errores HTTP 422 de validación ni excepciones de truncado a nivel de base de datos MySQL (`Data truncated for column 'activity'`).

**Reglas de Negocio y Restricciones:**

1. **Valores Permitidos:** El campo `activity` debe admitir exactamente los 5 valores del contrato: `PRODUCTION`, `SALES`, `GENERAL`, `PRODUCTION_GENERAL`, `NOT_APPLICABLE`.
2. **Valor por Defecto:** Se mantiene `PRODUCTION` como valor predeterminado en caso de no especificarse en la creación.
3. **Requerimientos de Backend:**
   - Adaptar el enum de backend para reflejar los 5 valores válidos.
   - Actualizar las reglas de validación en los endpoints de activos (`POST /api/assets`, `PUT /api/assets/{id}`) para aceptar `PRODUCTION_GENERAL` y `NOT_APPLICABLE`.
   - Asignar el casting correspondiente en el modelo de datos.

| **Campo** | **Tipo MySQL Anterior** | **Nuevo Tipo MySQL** | **Nulo** | **Default** | **Descripción del Negocio** |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `activity` | `ENUM('PRODUCTION', 'SALES', 'GENERAL')` | `ENUM('PRODUCTION', 'SALES', 'GENERAL', 'PRODUCTION_GENERAL', 'NOT_APPLICABLE')` | NO | `'PRODUCTION'` | Actividad contable de imputación en PyG del activo |

**Migración SQL (MySQL DDL):**

```sql
-- Migración para ampliar el ENUM activity en la tabla assets
ALTER TABLE `assets` 
MODIFY COLUMN `activity` ENUM(
  'PRODUCTION',
  'SALES',
  'GENERAL',
  'PRODUCTION_GENERAL',
  'NOT_APPLICABLE'
) NOT NULL DEFAULT 'PRODUCTION';
```

---

## **SUBTAREA 1.2: AMPLIACIÓN DEL ENUM FILECUSTOMTYPE EN GESTOR DOCUMENTAL (ARCHIVOS Y FICHAS TÉCNICAS)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** El módulo de gestión de existencias y productos fitosanitarios requiere adjuntar documentación legal y técnica obligatoria: por un lado, albaranes físicos de entrega escaneados o albaranes digitales recibidos del proveedor (`DELIVERY_NOTE`) vinculados a `delivery_notes`; por otro lado, fichas técnicas y fichas de datos de seguridad (FDS / MSDS) de materias activas y formulados comerciales (`TECHNICAL_SHEET`) requeridas por el Registro Oficial de Productos Fitosanitarios (MAPA/MAGRAMA). Sin embargo, el enum actual del gestor documental únicamente contempla documentación de personas físicas, jurídicas y contratos laborales (`DNI`, `CIF`, `NIE`, `036`, `TA6`, `TA2`, `RLC`, `RNT`, `CONTRACT`, `CONTRACT_WORKER`, `LOGO`, `PHOTO`, `AVATAR`).
- **¿Para qué?** Sirve para que el servicio de subida de archivos (`POST /api/files`) acepte y persista documentos categorizados como albaranes de almacén o fichas técnicas sin ser rechazados por validación ni generar excepciones en los modelos de persistencia.

**Reglas de Negocio y Restricciones:**

1. **Ampliación de Casos:** Añadir los tipos `DELIVERY_NOTE` y `TECHNICAL_SHEET` al catálogo de tipos de archivo válidos.
2. **Compatibilidad Polimórfica:** Estos archivos se vinculan polimórficamente a las entidades mediante `owner_type` (`delivery_notes`, `phytosanitary_products`, `fertilizer_products`, `general_products`) y `owner_id`.
3. **Requerimientos de Backend:**
   - Incorporar `DELIVERY_NOTE` y `TECHNICAL_SHEET` en la validación del endpoint de subida de ficheros (`POST /api/files`).
   - Registrar las etiquetas descriptivas traducidas al español ("Albarán de Proveedor" y "Ficha Técnica / Ficha de Seguridad").

| **Valor Enum** | **Ámbito de Aplicación** | **Descripción Funcional** |
| :--- | :--- | :--- |
| `'DELIVERY_NOTE'` | `delivery_notes` (Almacenes y Depósitos) | Documento escaneado o PDF del albarán de compra del proveedor |
| `'TECHNICAL_SHEET'` | `phytosanitary_products`, `fertilizer_products` | Ficha técnica oficial, etiqueta de registro MAPA o FDS de seguridad |

**Verificación SQL (MySQL DDL):**

```sql
-- En la tabla files la columna custom_type almacena la categoría (VARCHAR(100) con índice)
-- En caso de estar configurada como ENUM en el entorno de BD, ejecutar la ampliación:
ALTER TABLE `files` 
MODIFY COLUMN `custom_type` VARCHAR(100) NULL;
```

---

## **SUBTAREA 1.3: HOMOLOGACIÓN DEL ENUM STOCKPRODUCTTYPE (UNIFICACIÓN DE PRODUCTITEMTYPE)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** En versiones iniciales del diagrama de arquitectura de datos (DBML) se denominó provisionalmente `ProductItemType` a la clasificación de mercancías. En la implementación real de base de datos, backend y frontend Angular, la convención estándar adoptada es `StockProductType`. Hemos actualizado el diagrama DBML para homologar esta nomenclatura.
- **¿Para qué?** Sirve para asegurar que no existan inconsistencias semánticas entre el diagrama relacional, el backend y las tablas de existencias (`warehouse_stocks`) y líneas de albarán (`delivery_note_items`), garantizando que la columna `product_type` se valide y persista homogéneamente como `PHYTOSANITARY`, `FERTILIZER` o `GENERAL`.

**Reglas de Negocio y Restricciones:**

1. **Exclusividad de Catálogos:** Cada registro en `warehouse_stocks` y `delivery_note_items` debe pertenecer obligatoriamente a uno y solo uno de los tres catálogos:
   - Si `product_type = 'PHYTOSANITARY'`, debe informarse obligatoriamente `phytosanitary_product_id` (y ser nulos los otros dos).
   - Si `product_type = 'FERTILIZER'`, debe informarse obligatoriamente `fertilizer_product_id`.
   - Si `product_type = 'GENERAL'`, debe informarse obligatoriamente `general_product_id`.
2. **Requerimientos de Backend:**
   - Validar estrictamente los 3 valores (`PHYTOSANITARY`, `FERTILIZER`, `GENERAL`) en las peticiones de creación y actualización de existencias y albaranes.
   - Implementar el casting correspondiente a `StockProductType` en los modelos de persistencia de `WarehouseStock` y `DeliveryNoteItem`.

| **Tabla** | **Columna** | **Tipo MySQL** | **Nulo** | **Default** | **Valores Válidos** |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `warehouse_stocks` | `product_type` | `ENUM('PHYTOSANITARY', 'FERTILIZER', 'GENERAL')` | NO | - | `PHYTOSANITARY`, `FERTILIZER`, `GENERAL` |
| `delivery_note_items` | `product_type` | `ENUM('PHYTOSANITARY', 'FERTILIZER', 'GENERAL')` | NO | - | `PHYTOSANITARY`, `FERTILIZER`, `GENERAL` |

**Verificación DDL de Tablas en MySQL:**

```sql
-- Verificar definición de columna en warehouse_stocks
ALTER TABLE `warehouse_stocks` 
MODIFY COLUMN `product_type` ENUM('PHYTOSANITARY', 'FERTILIZER', 'GENERAL') NOT NULL;

-- Verificar definición de columna en delivery_note_items
ALTER TABLE `delivery_note_items` 
MODIFY COLUMN `product_type` ENUM('PHYTOSANITARY', 'FERTILIZER', 'GENERAL') NOT NULL;
```

---

## **SUBTAREA 1.4: REGLAS Y HOMOLOGACIÓN DE BASEUNIT EN CATÁLOGOS DE INSUMOS Y EXISTENCIAS**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** El enum global de unidades define las 8 unidades métricas estándar (`L`, `ML`, `KG`, `G`, `UD`, `M`, `M2`, `M3`). Sin embargo, en la realidad técnica agronómica y en la normativa del cuaderno de campo digital (SIEX / CUE), los productos no admiten cualquier unidad arbitraria. Un fitosanitario autorizado por el Ministerio de Agricultura solo puede registrarse en Litros (`L`) si es líquido/suspensión concentrada o en Kilos (`KG`) si es polvo mojable o granulado; un fertilizante solo admite `KG` o `L`; mientras que insumos generales (tuberías, palets de sustrato, garrafas de aceite, EPIs) requieren `UD`, `M`, `M2` o `M3`.
- **¿Para qué?** Sirve para establecer reglas de validación específicas en el backend para cada catálogo de insumos, evitando que un usuario configure por error un producto fitosanitario en unidades no homologadas (como `M2` o `UD`), manteniendo a la vez la máxima flexibilidad dimensional en el catálogo general y en las líneas de existencias de almacén.

**Reglas de Negocio y Restricciones:**

1. **Catálogo de Fitosanitarios (`phytosanitary_products`):**
   - Restricción estricta de `base_unit`: Solo se permite `L` o `KG`.
2. **Catálogo de Fertilizantes (`fertilizer_products`):**
   - Restricción de `base_unit`: Solo se permite `KG` o `L`.
3. **Catálogo de Productos Generales (`general_products`):**
   - Admite el abanico ampliado: `UD`, `L`, `KG`, `M`, `M2`, `M3`.
4. **Existencias en Almacén (`warehouse_stocks`) y Movimientos (`stock_movements`):**
   - La unidad base del stock debe heredarse de la `base_unit` definida en el producto catalogado correspondiente, garantizando que el cálculo de conversión matemática (`current_quantity = current_packages * unit_capacity`) sea coherente.
5. **Requerimientos de Backend:**
   - Aplicar validación contextual de unidades según el catálogo en los endpoints de insumos (`POST/PUT /api/phytosanitary-products`, `POST/PUT /api/fertilizer-products`, `POST/PUT /api/general-products`).
   - Validar en existencias y albaranes que `unit_capacity` sea numérico mayor a cero y `package_type` corresponda a un envase válido.

| **Catálogo / Entidad** | **Columna** | **Unidades Base Permitidas en Backend** | **Default** | **Justificación Agronómica / Normativa** |
| :--- | :--- | :--- | :--- | :--- |
| `phytosanitary_products` | `base_unit` | `['L', 'KG']` | `'L'` | Normativa MAGRAMA / MAPA para dosificación en campo |
| `fertilizer_products` | `base_unit` | `['KG', 'L']` | `'KG'` | Unidades de formulación y riqueza de nutrientes |
| `general_products` | `base_unit` | `['UD', 'L', 'KG', 'M', 'M2', 'M3']` | `'UD'` | Piezas, herramientas, combustibles, tuberías, plásticos |
| `warehouse_stocks` | `base_unit` | `['L', 'ML', 'KG', 'G', 'UD', 'M', 'M2', 'M3']` | Heredado | Unidades base consolidadas para cálculo de stock |
| `delivery_note_items` | `base_unit` | `['L', 'ML', 'KG', 'G', 'UD', 'M', 'M2', 'M3']` | Heredado | Unidades de envase y recepción física del albarán |

**Verificación DDL de Tablas en MySQL:**

```sql
-- Asegurar soporte de las unidades base en existencias de almacén
ALTER TABLE `warehouse_stocks`
MODIFY COLUMN `base_unit` ENUM('L', 'ML', 'KG', 'G', 'UD', 'M', 'M2', 'M3') NOT NULL DEFAULT 'L';

-- Asegurar soporte de las unidades base en líneas de albarán
ALTER TABLE `delivery_note_items`
MODIFY COLUMN `base_unit` ENUM('L', 'ML', 'KG', 'G', 'UD', 'M', 'M2', 'M3') NOT NULL DEFAULT 'L';
```
