# Propuesta de Cambios e Integración en el Modelo de Datos (DBML)
## Módulo de Almacenes, Depósitos, Stock, Fitosanitarios y Fertilizantes

Este documento detalla la especificación técnica de los cambios y adiciones que se aplicarán sobre [`database_schema.dbml`](file:///d:/program/node/laborebox/documentation/database_schema.dbml).

---

## 1. Modificaciones a Entidades y Enums Existentes

### 1.1. Ampliación del Enum `FileCustomType`
Para soportar la gestión documental de almacén y registros agronómicos dentro del esquema polimórfico 1:N de `files`:

```dbml
Enum FileCustomType {
  DNI
  CIF
  NIE
  _036
  TA6
  TA2
  RLC
  RNT
  CONTRACT
  CONTRACT_WORKER
  LOGO
  PHOTO
  AVATAR
  // Nuevos tipos añadidos:
  DELIVERY_NOTE     // Fotos o escaneos de albaranes de proveedor
  TECHNICAL_SHEET   // Fichas técnicas / hojas de seguridad de fitosanitarios y fertilizantes
}
```

> [!IMPORTANT]
> **Gestión Polimórfica 1:N de `files`:**
> Ninguna tabla de negocio almacenará campos `file_id`. Cualquier entidad (albaranes, productos, almacenes, etc.) vinculará $N$ archivos mediante `files.owner_type` y `files.owner_id`, indexado por `idx_file_owner_type`.

---

### 1.2. Internacionalización en `crop_types`
Para permitir catálogos oficiales de cultivos de otros países (ej. Portugal IFAP, Francia) sin colisión de códigos nacionales:

```dbml
Table crop_types {
  id integer [primary key, increment]
  country_code varchar(2) [not null, default: 'es', note: 'Código ISO del país (es, pt, fr...)']
  code varchar(50) [not null, note: 'Código oficial del cultivo/especie (ej: "1")']
  name varchar [not null, note: 'Nombre oficial del cultivo (ej: "TRIGO BLANDO")']
  scientific_name varchar [note: 'Nombre científico en latín (ej: "Triticum aestivum")']
  eppo_code varchar(20) [note: 'Código internacional EPPO']
  upov_code varchar(50) [note: 'Código internacional UPOV']
  is_active boolean [default: true]
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    (country_code, code) [name: 'idx_crop_type_country_code', unique]
    (country_code, is_active, name) [name: 'idx_crop_type_search']
    name [name: 'idx_crop_type_name']
    is_active [name: 'idx_crop_type_status']
    country_code [name: 'idx_crop_type_country']
  }
  note: 'Catálogo maestro oficial de tipos y especies de cultivo con soporte multi-país'
}
```

---

### 1.3. Tabla `job_positions`
* **Decisión:** Se mantiene **intacta sin cambios**.

---

## 2. Nuevos Enums de Dominio

```dbml
Enum GeneralProductCategory {
  TOOL                // Herramientas manuales, tijeras, serruchos
  FUEL                // Gasoil A, Gasoil B, Gasolina, AdBlue
  SPARE_PART          // Filtros, correas, cuchillas, latiguillos
  IRRIGATION_MATERIAL // Goteros, mangueras, enlaces, llaves
  PPE                 // Equipos de protección individual (EPIs), guantes, monos
  CONSUMABLE          // Grasas, aceites, bridas, cuerdas
  OTHER
}

Enum ProductItemType {
  PHYTOSANITARY   // Fitosanitarios químicos (phytosanitary_products)
  FERTILIZER      // Fertilizantes y abonos oficiales o propios (fertilizer_products)
  GENERAL         // Herramientas, repuestos, combustibles, EPIs (general_products)
}

Enum TankProductType {
  GASOIL
  WATER
  FERTILIZER_LIQUID
  PHYTOSANITARY_MIX
  OTHER_BULK
}

Enum DeliveryNoteStatus {
  DRAFT       // En tramitación / borrador
  PROCESSED   // Tramitado (stock actualizado en almacén/depósito)
  BILLED      // Facturado (asociado a Factura de proveedor y Ente)
}

Enum StockMovementType {
  IN_DELIVERY   // Entrada por Albarán de proveedor (+)
  OUT_TASK      // Salida por Tarea de campo / Receta (-)
  OUT_MANUAL    // Salida manual de uso (-)
  ADJUSTMENT    // Ajuste / Regularización de inventario (±)
}

Enum StockOriginType {
  DELIVERY_NOTE     // Albarán de entrada
  TASK_LOG          // Parte de trabajo / Tarea / Receta
  MANUAL_OPERATION  // Operación directa en almacén
  INVENTORY_AUDIT   // Regularización por auditoría física
}

Enum PhytosanitaryLookupType {
  PRODUCT_TYPE          // Tipo de producto fitosanitario (Fungicida, Insecticida, Herbicida...)
  ACTION_JUSTIFICATION  // Justificación agronómica de la actuación
  TREATMENT_EFFICACY    // Eficacia del tratamiento
  MEASURE_TYPE          // Tipo de medida fitosanitaria
  PHENOLOGICAL_STAGE    // Estado fenológico (Escala BBCH)
  PREVENTIVE_MEASURE    // Medidas preventivas y culturales
  AUXILIARY_TYPE        // Reguladores de crecimiento, rodenticidas y otros
}

Enum PestType {
  DISEASE     // Enfermedades y hongos
  ARTHROPOD   // Insectos, ácaros y gasterópodos
  WEED        // Malas hierbas y plantas adventicias
}

Enum FertilizerType {
  MINERAL         // Abonos minerales / inorgánicos
  ORGANIC         // Abonos orgánicos (estiércol, gallinaza)
  ORGANOMINERAL   // Abonos organominerales
  AMENDMENT       // Enmiendas calizas, yesos, etc.
  PURIN           // Purines y deyecciones líquidas
  COMPOST         // Compost vegetal o animal
  OTHER           // Otros fertilizantes
}

Enum PhysicalState {
  SOLID           // Sólido
  LIQUID          // Líquido
  GRANULAR        // Granulado
  WATER_SOLUBLE   // Hidrosoluble / Polvo soluble
}

Enum PackageType {
  BOTE        // Bote / Frasco pequeño
  GARRAFA     // Garrafa (ej: 5L, 10L, 20L)
  BIDON       // Bidón metálico / plástico (ej: 200L)
  SACO        // Saco (ej: 25kg, 50kg)
  IBC         // Contenedor IBC / Grifón (1000L)
  CAJA        // Caja
  PALLET      // Pallet
  UNIT        // Unidad suelta / Pieza
}

Enum StockTargetType {
  WAREHOUSE   // Almacén físico de envases/unidades
  TANK        // Depósito / Tanque de fluidos a granel
}

Enum BaseUnit {
  L           // Litros
  ML          // Mililitros
  KG          // Kilogramos
  G           // Gramos
  UD          // Unidades / Piezas
  M           // Metros lineales
  M2          // Metros cuadrados
  M3          // Metros cúbicos
}
```

---

## 3. Nuevas Tablas: Catálogos Maestros (Nivel Universo)

### 3.1. `phytosanitary_lookups`
Tabla consolidada para listas de valores y enums oficiales del ministerio / SIEX.

```dbml
Table phytosanitary_lookups {
  id integer [primary key, increment]
  country_code varchar(2) [not null, default: 'es', note: 'Código de país']
  lookup_type PhytosanitaryLookupType [not null, note: 'PRODUCT_TYPE, ACTION_JUSTIFICATION, TREATMENT_EFFICACY, MEASURE_TYPE, PHENOLOGICAL_STAGE, PREVENTIVE_MEASURE, AUXILIARY_TYPE']
  lookup_code varchar(50) [not null, note: 'Código ministerial (ej: "1", "JUS_01")']
  description varchar(255) [not null, note: 'Descripción oficial en castellano']
  is_active boolean [default: true]
  created_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    (country_code, lookup_type, lookup_code) [name: 'idx_ps_lookups_code', unique]
    (country_code, lookup_type, is_active) [name: 'idx_ps_lookups_active']
  }
  note: 'Lookups consolidados para catálogos auxiliares fitosanitarios/SIEX'
}
```

---

### 3.2. `pests_and_diseases`
Catálogo unificado de hongos, artrópodos/gasterópodos y malas hierbas con código internacional EPPO.

```dbml
Table pests_and_diseases {
  id integer [primary key, increment]
  country_code varchar(2) [not null, default: 'es', note: 'Código de país']
  pest_type PestType [not null, note: 'DISEASE (Enfermedades), ARTHROPOD (Insectos/Ácaros), WEED (Malas hierbas)']
  code varchar(50) [note: 'Código ministerial nacional si aplica']
  scientific_name varchar(150) [not null, note: 'Nombre científico en latín']
  common_name varchar(150) [not null, note: 'Nombre común en el idioma nacional']
  eppo_code varchar(20) [note: 'Código EPPO internacional']
  is_quarantine boolean [default: false, note: 'Organismo de cuarentena oficial']
  is_active boolean [default: true]
  created_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    (country_code, pest_type, scientific_name) [name: 'idx_pest_type_scientific']
    (country_code, common_name) [name: 'idx_pest_common_name']
    eppo_code [name: 'idx_pest_eppo']
    (country_code, is_active) [name: 'idx_pest_status']
  }
  note: 'Catálogo unificado de plagas, enfermedades y malas hierbas con códigos EPPO'
}
```

---

### 3.3. `phytosanitary_products`
Catálogo oficial comercial de fitosanitarios sincronizado con el registro ministerial y enlazado con `phytosanitary_lookups`.

```dbml
Table phytosanitary_products {
  id integer [primary key, increment]
  country_code varchar(2) [not null, default: 'es', note: 'Código de país (es, pt, fr...)']
  official_register_number varchar(50) [not null, note: 'Número de Registro Oficial del Ministerio']
  commercial_name varchar(255) [not null, note: 'Nombre comercial del producto']
  product_type_id integer [ref: > phytosanitary_lookups.id, note: 'Tipo de producto fitosanitario (lookup PRODUCT_TYPE: Fungicida, Insecticida, Herbicida...)']
  holder varchar(255) [note: 'Titular / Empresa que comercializa']
  active_substances text [note: 'Sustancias activas y sus porcentajes']
  formulation_type varchar(100) [note: 'Tipo de formulado (ej: Concentrado emulsionable EC)']
  base_unit BaseUnit [not null, default: 'L', note: 'Unidad base de dosificación: L o KG']
  is_official boolean [not null, default: true, note: 'TRUE si proviene del registro oficial MAPA/SIEX']
  is_active boolean [default: true, note: 'Vigencia en el registro oficial']
  registration_expiry_date date [note: 'Fecha límite de autorización']
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    (country_code, official_register_number) [name: 'idx_ps_product_reg_unique', unique]
    (country_code, is_active, commercial_name) [name: 'idx_ps_product_search']
    (country_code, holder) [name: 'idx_ps_product_holder']
    product_type_id [name: 'idx_ps_product_type']
    is_official [name: 'idx_ps_product_official']
  }
  note: 'Catálogo maestro de productos fitosanitarios comerciales oficiales'
}
```

---

### 3.4. `phytosanitary_authorizations`
Autorizaciones ministeriales MAPA/SIEX que determinan en qué cultivos y contra qué plagas está autorizado el uso de cada producto.

```dbml
Table phytosanitary_authorizations {
  id integer [primary key, increment]
  phytosanitary_product_id integer [ref: > phytosanitary_products.id, not null, note: 'Producto fitosanitario']
  crop_type_id integer [ref: > crop_types.id, not null, note: 'Cultivo sobre el que está oficialmente autorizado']
  pest_id integer [ref: > pests_and_diseases.id, null, note: 'Plaga o enfermedad autorizada (null si es de amplio espectro)']
  max_dose "decimal(10, 4)" [note: 'Dosis máxima autorizada por MAPA']
  dose_unit varchar(20) [default: 'L/ha', note: 'L/ha, kg/ha, %']
  withdrawal_period_days integer [default: 0, note: 'Plazo de seguridad oficial en días']
  max_applications integer [default: 1, note: 'Número máximo de aplicaciones autorizadas por campaña']
  created_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    (phytosanitary_product_id, crop_type_id) [name: 'idx_ps_auth_prod_crop']
    pest_id [name: 'idx_ps_auth_pest']
  }
  note: 'Autorizaciones oficiales MAPA/SIEX vinculando producto fitosanitario, cultivo y plaga'
}
```

---

### 3.5. `fertilizer_products`
Catálogo maestro de fertilizantes: oficiales de SIEX y formulaciones propias.

```dbml
Table fertilizer_products {
  id integer [primary key, increment]
  country_code varchar(2) [not null, default: 'es', note: 'Código de país (es, pt, fr...)']
  is_official boolean [not null, default: false, note: 'TRUE si viene de SIEX; FALSE si es formulación propia']
  siex_code varchar(50) [note: 'Código oficial SIEX (solo si is_official = true)']
  commercial_name varchar(255) [not null, note: 'Nombre del abono o enmienda orgánica']
  manufacturer varchar(255) [note: 'Fabricante comercial o "Producción propia / Local"']
  fertilizer_type FertilizerType [note: 'MINERAL, ORGANIC, ORGANOMINERAL, AMENDMENT, PURIN, COMPOST, OTHER']
  physical_state PhysicalState [note: 'SOLID, LIQUID, GRANULAR, WATER_SOLUBLE']
  base_unit BaseUnit [not null, default: 'KG', note: 'KG o L']
  
  // Riqueza Nutricional para el Plan de Abonado y Cuaderno Digital:
  nitrogen_pct "decimal(5, 2)" [default: 0.00, note: '% Nitrógeno total (N)']
  phosphorus_pct "decimal(5, 2)" [default: 0.00, note: '% Fósforo (P2O5)']
  potassium_pct "decimal(5, 2)" [default: 0.00, note: '% Potasio (K2O)']
  organic_matter_pct "decimal(5, 2)" [default: 0.00, note: '% Materia Orgánica']
  
  is_active boolean [default: true]
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    (country_code, is_official, siex_code) [name: 'idx_fert_siex_code']
    (country_code, is_active, commercial_name) [name: 'idx_fert_search']
    fertilizer_type [name: 'idx_fert_type']
  }
  note: 'Catálogo maestro de fertilizantes y enmiendas (oficiales SIEX y propios)'
}
```

---

### 3.6. `general_products`
Catálogo libre de herramientas, repuestos, consumibles, combustibles y EPIs.

```dbml
Table general_products {
  id integer [primary key, increment]
  category GeneralProductCategory [not null]
  code varchar(50) [note: 'Código interno o referencia de proveedor']
  name varchar(255) [not null, note: 'Nombre descriptivo (ej: Tijera de poda Felco 2, Grasa Krafft 5kg)']
  brand varchar(150) [note: 'Marca o fabricante']
  base_unit BaseUnit [not null, default: 'UD', note: 'UD, L, KG, M']
  description text
  is_active boolean [default: true]
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    category [name: 'idx_gen_prod_category']
    (category, is_active, name) [name: 'idx_gen_prod_search']
    code [name: 'idx_gen_prod_code']
  }
  note: 'Catálogo de repuestos, herramientas, consumibles, combustibles y EPIs'
}
```

---

### 3.7. `treatment_recipes`
Recetas técnicas y prescripciones de campo que vinculan las tareas (`tasks.is_treatment = true`) con productos, cultivos, plagas y parámetros normativos.

```dbml
Table treatment_recipes {
  id integer [primary key, increment]
  task_id integer [ref: > tasks.id, not null, note: 'Tarea agrícola de tratamiento a la que pertenece la receta (tasks.is_treatment = true)']
  crop_type_id integer [ref: > crop_types.id, null, note: 'Cultivo sobre el que se prescribe la aplicación']
  phytosanitary_product_id integer [ref: > phytosanitary_products.id, null, note: 'Producto fitosanitario prescrito']
  fertilizer_product_id integer [ref: > fertilizer_products.id, null, note: 'Fertilizante o abono foliar prescrito']
  pest_id integer [ref: > pests_and_diseases.id, null, note: 'Plaga o enfermedad diana']
  action_justification_id integer [ref: > phytosanitary_lookups.id, null, note: 'Justificación agronómica reglamentaria (lookup ACTION_JUSTIFICATION)']
  treatment_efficacy_id integer [ref: > phytosanitary_lookups.id, null, note: 'Eficacia del tratamiento (lookup TREATMENT_EFFICACY)']
  phenological_stage_id integer [ref: > phytosanitary_lookups.id, null, note: 'Estado fenológico del cultivo (lookup PHENOLOGICAL_STAGE)']
  dose "decimal(10, 4)" [not null, note: 'Dosis prescrita por hectárea o volumen de caldo']
  dose_unit varchar(20) [not null, default: 'L/ha', note: 'L/ha, kg/ha, % caldo']
  water_volume_per_ha "decimal(10, 2)" [note: 'Volumen de agua/caldo estimado (L/ha)']
  withdrawal_period_days integer [default: 0, note: 'Plazo de seguridad a respetar (días)']
  notes text [note: 'Instrucciones técnicas de mezcla y aplicación']
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    task_id [name: 'idx_recipe_task']
    phytosanitary_product_id [name: 'idx_recipe_phytosanitary']
    fertilizer_product_id [name: 'idx_recipe_fertilizer']
    pest_id [name: 'idx_recipe_pest']
  }
  note: 'Recetas técnicas y prescripciones de fitosanitarios y fertilizantes vinculadas a tareas'
}
```

---

## 4. Nuevas Tablas: Instalaciones, Inventario y Movimientos (Nivel Proyecto / Finca)

### 4.1. `warehouses`
Instalaciones físicas de almacenamiento para envases y unidades discretas.

```dbml
Table warehouses {
  id integer [primary key, increment]
  project_id integer [ref: > projects.id, not null, note: 'Proyecto propietario de la instalación']
  address_id integer [ref: - addresses.id, not null, note: 'Ubicación física permanente (dirección y coordenadas GPS)']
  farm_id integer [ref: > farms.id, null, note: 'Puntero a la finca de la campaña activa actual (actualizado al clonar campaña)']
  name varchar(150) [not null, note: 'Nombre descriptivo (ej: Almacén Principal Sector Norte)']
  capacity_m2 "decimal(8, 2)" [note: 'Superficie en metros cuadrados']
  is_active boolean [default: true, note: 'Estado operativo']
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    project_id [name: 'idx_warehouse_project']
    address_id [name: 'idx_warehouse_address']
    farm_id [name: 'idx_warehouse_farm']
    (project_id, is_active) [name: 'idx_warehouse_active']
  }
  note: 'Instalaciones físicas de almacenamiento en cada proyecto'
}
```

---

### 4.2. `warehouse_stocks`
Existencias físicas por almacén con doble control sincronizado: **Envases físicos** (`units_available`) y **Stock neto base** (`total_stock_net`), enlazado directamente a los catálogos del Universo.

```dbml
Table warehouse_stocks {
  id integer [primary key, increment]
  warehouse_id integer [ref: > warehouses.id, not null]
  product_type ProductItemType [not null, note: 'Tipo de catálogo al que pertenece']
  phytosanitary_product_id integer [ref: > phytosanitary_products.id, null, note: 'Producto fitosanitario (si product_type = PHYTOSANITARY)']
  fertilizer_product_id integer [ref: > fertilizer_products.id, null, note: 'Fertilizante o abono (si product_type = FERTILIZER)']
  general_product_id integer [ref: > general_products.id, null, note: 'Insumo/herramienta/combustible (si product_type = GENERAL)']
  custom_name varchar(255) [note: 'Nombre comercial o alias visible en el almacén']
  
  // Control de Envase y Conversión Matemática:
  package_type PackageType [not null, default: 'GARRAFA', note: 'BOTE, GARRAFA, BIDON, SACO, IBC, CAJA, PALLET, UNIT']
  package_format varchar(100) [note: 'Etiqueta informativa UI (ej: "Garrafa 5L", "Saco 25kg")']
  unit_capacity "decimal(10, 4)" [not null, default: 1.0000, note: 'Contenido neto por envase (ej: 5.0000 para garrafa 5L)']
  base_unit BaseUnit [not null, default: 'L', note: 'Unidad base de medida: L, ML, KG, G, UD, M, M2, M3']
  
  // Cantidades de Stock:
  units_available "decimal(10, 2)" [not null, default: 0.00, note: 'Envases físicos disponibles (ej: 8.5 garrafas)']
  total_stock_net "decimal(12, 4)" [not null, default: 0.0000, note: 'Stock neto real: units_available * unit_capacity (ej: 42.5 L)']
  
  // Trazabilidad Sanitaria y Costes:
  batch_number varchar(100) [note: 'Número de lote del fabricante (trazabilidad)']
  expiry_date date [note: 'Fecha de caducidad del producto']
  average_unit_cost "decimal(10, 4)" [default: 0.0000, note: 'Coste medio ponderado por envase (€)']
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    (warehouse_id, product_type) [name: 'idx_stock_warehouse_type']
    warehouse_id [name: 'idx_stock_warehouse']
    phytosanitary_product_id [name: 'idx_stock_phytosanitary']
    fertilizer_product_id [name: 'idx_stock_fertilizer']
    general_product_id [name: 'idx_stock_general']
    (warehouse_id, expiry_date) [name: 'idx_stock_expiry']
    batch_number [name: 'idx_stock_batch']
  }
  note: 'Existencias físicas reales en almacén con doble control de envase y volumen neto'
}
```

---

### 4.3. `tanks`
Depósitos y tanques para fluidos continuos o material a granel.

```dbml
Table tanks {
  id integer [primary key, increment]
  project_id integer [ref: > projects.id, not null, note: 'Proyecto al que pertenece el tanque']
  address_id integer [ref: - addresses.id, not null, note: 'Ubicación física permanente (dirección y coordenadas GPS)']
  farm_id integer [ref: > farms.id, null, note: 'Puntero a la finca de la campaña activa actual (actualizado al clonar campaña)']
  name varchar(150) [not null, note: 'Nombre (ej: Depósito Gasoil B - Nave Central)']
  product_type TankProductType [not null, note: 'Tipo de líquido o granel almacenado']
  capacity_liters "decimal(12, 2)" [not null, note: 'Capacidad máxima total del tanque']
  current_stock_liters "decimal(12, 2)" [not null, default: 0.00, note: 'Litros / Kg actuales en stock']
  average_unit_cost "decimal(10, 4)" [default: 0.0000, note: 'Coste medio por litro/kg (€/L)']
  is_active boolean [default: true]
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    project_id [name: 'idx_tank_project']
    address_id [name: 'idx_tank_address']
    (project_id, product_type) [name: 'idx_tank_product_type']
    farm_id [name: 'idx_tank_farm']
    is_active [name: 'idx_tank_status']
  }
  note: 'Depósitos y tanques de fluidos a granel'
}
```

---

### 4.4. `delivery_notes`
Albaranes técnicos de recepción de mercancía y aprovisionamiento (sin `file_id`, gestionado vía `files` 1:N).

```dbml
Table delivery_notes {
  id integer [primary key, increment]
  project_id integer [ref: > projects.id, not null]
  supplier_id integer [ref: > subjects.id, not null, note: 'Proveedor que suministra (Sujeto con rol PROVIDER)']
  delivery_note_number varchar(100) [not null, note: 'Número de albarán del proveedor']
  reception_date date [not null, note: 'Fecha de recepción de la mercancía']
  billing_date date [note: 'Fecha prevista o real de facturación']
  status DeliveryNoteStatus [not null, default: 'DRAFT']
  total_amount "decimal(12, 2)" [default: 0.00, note: 'Importe total estimado']
  notes text
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    project_id [name: 'idx_deliv_note_project']
    supplier_id [name: 'idx_deliv_note_supplier']
    (project_id, status) [name: 'idx_deliv_note_proj_status']
    (project_id, reception_date) [name: 'idx_deliv_note_proj_date']
    delivery_note_number [name: 'idx_deliv_note_number']
  }
  note: 'Albaranes técnicos de entrada de mercancía (documentación adjunta en tabla files)'
}
```

---

### 4.5. `delivery_note_items`
Líneas de detalle del albarán de entrada con destino a almacén o depósito y claves foráneas explícitas a cada catálogo.

```dbml
Table delivery_note_items {
  id integer [primary key, increment]
  delivery_note_id integer [ref: > delivery_notes.id, not null]
  target_type StockTargetType [not null, note: 'WAREHOUSE o TANK']
  target_id integer [not null, note: 'ID de warehouse o tank destino']
  product_type ProductItemType [not null]
  phytosanitary_product_id integer [ref: > phytosanitary_products.id, null, note: 'Producto fitosanitario recibido']
  fertilizer_product_id integer [ref: > fertilizer_products.id, null, note: 'Fertilizante recibido']
  general_product_id integer [ref: > general_products.id, null, note: 'Producto general / repuesto recibido']
  product_name varchar(255) [not null]
  package_type PackageType [not null, default: 'GARRAFA']
  package_format varchar(100) [note: 'Etiqueta informativa (ej: "Garrafa 5L")']
  unit_capacity "decimal(10, 4)" [not null, default: 1.0000, note: 'Capacidad por envase (ej: 5.0)']
  base_unit BaseUnit [not null, default: 'L', note: 'L, KG, UD...']
  quantity "decimal(12, 2)" [not null, note: 'Cantidad de envases recibidos']
  total_net_quantity "decimal(12, 4)" [note: 'quantity * unit_capacity (ej: 50.0 L)']
  unit_price "decimal(10, 4)" [note: 'Precio unitario por envase (€)']
  subtotal "decimal(12, 2)" [note: 'quantity * unit_price']
  batch_number varchar(100)
  expiry_date date
  created_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    delivery_note_id [name: 'idx_dni_delivery_note']
    (target_type, target_id) [name: 'idx_dni_target']
    phytosanitary_product_id [name: 'idx_dni_phytosanitary']
    fertilizer_product_id [name: 'idx_dni_fertilizer']
    general_product_id [name: 'idx_dni_general']
    batch_number [name: 'idx_dni_batch']
  }
  note: 'Líneas de producto recibidas en el albarán técnico'
}
```

---

### 4.6. `stock_movements`
Motor de trazabilidad y registro inmutable de auditoría para todos los movimientos de inventario.

```dbml
Table stock_movements {
  id integer [primary key, increment]
  project_id integer [ref: > projects.id, not null]
  target_type StockTargetType [not null, note: 'WAREHOUSE o TANK']
  target_id integer [not null, note: 'ID de warehouse o tank']
  phytosanitary_product_id integer [ref: > phytosanitary_products.id, null, note: 'Producto fitosanitario afectado']
  fertilizer_product_id integer [ref: > fertilizer_products.id, null, note: 'Fertilizante afectado']
  general_product_id integer [ref: > general_products.id, null, note: 'Insumo/herramienta/combustible afectado']
  product_name varchar(255) [not null]
  movement_type StockMovementType [not null]
  quantity "decimal(12, 4)" [not null, note: 'Cantidad modificada en unidad base (+/-)']
  unit_measure BaseUnit [not null, note: 'L, KG, UD']
  previous_stock "decimal(12, 4)" [note: 'Stock neto antes del movimiento']
  resulting_stock "decimal(12, 4)" [note: 'Stock neto tras el movimiento']
  origin_type StockOriginType [not null]
  origin_id integer [note: 'ID del albarán, parte de trabajo o tarea']
  user_id integer [ref: > users.id, not null, note: 'Usuario responsable que opera']
  reason text [note: 'Motivo obligatorio en caso de ajuste']
  is_validated boolean [default: true, note: 'Los ajustes pueden requerir validación de Admin']
  validated_by_user_id integer [ref: > users.id, null]
  created_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    (project_id, target_type, target_id) [name: 'idx_mov_target']
    (project_id, movement_type) [name: 'idx_mov_project_type']
    phytosanitary_product_id [name: 'idx_mov_phytosanitary']
    fertilizer_product_id [name: 'idx_mov_fertilizer']
    general_product_id [name: 'idx_mov_general']
    (origin_type, origin_id) [name: 'idx_mov_origin']
    (project_id, created_at) [name: 'idx_mov_project_date']
    user_id [name: 'idx_mov_user']
  }
  note: 'Registro inmutable de auditoría de todos los movimientos de stock'
}
```

---

## 5. Ciclo de Vida: Clonación de Campañas y Preservación de Auditoría Histórica

### 5.1. Dualidad entre Ubicación Física Permanente y Puntero Operativo
1. **`address_id` (Inmutable):** Fija la ubicación catastral y coordenadas GPS del almacén o tanque. Nunca cambia al clonar o archivar campañas.
2. **`farm_id` (Puntero Operativo de Campaña):** Indica a qué finca de la **campaña activa actual** está asignada la instalación para alimentar los selectores de la App móvil en el trabajo diario.

### 5.2. Proceso de Clonación de Campañas
Cuando el servicio `CloneCampaignService` clona una campaña ($C_1 \rightarrow C_2$):
1. Cada finca $F_1$ en $C_1$ se clona creando una nueva finca $F_2$ en $C_2$.
2. El proceso de clonación reasigna el puntero operativo de los almacenes y tanques:
   ```sql
   UPDATE warehouses SET farm_id = :new_farm_id WHERE farm_id = :old_farm_id;
   UPDATE tanks SET farm_id = :new_farm_id WHERE farm_id = :old_farm_id;
   ```

### 5.3. Garantía de Inmutabilidad de la Auditoría Histórica
* La auditoría contable y fitosanitaria **reside en los eventos (`stock_movements`, `delivery_notes`, partes de trabajo/recetas), no en el estado mutable de la cabecera del almacén**.
* Cada apunte en `stock_movements` mantiene su `origin_id` vinculado permanentemente al parte de trabajo ejecutado en la campaña histórica correspondiente, preservando el 100% de la trazabilidad legal del Cuaderno de Campo.

