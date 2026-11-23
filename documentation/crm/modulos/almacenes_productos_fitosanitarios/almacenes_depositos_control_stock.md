# Gestión de Almacenes, Depósitos y Control de Stock en LaboreBox

## 1. Visión General y Arquitectura Conceptual

El subsistema de **Almacenes, Depósitos y Control de Stock** gestiona el inventario físico de insumos, consumibles y herramientas de cada explotación. Su arquitectura se basa en la separación estricta entre la **instalación física (Nivel Proyecto)** y el **catálogo maestro de insumos (Nivel Universo)**.

```text
[ NIVEL UNIVERSO ]
  ├── Catálogo Oficial de Fitosanitarios (phytosanitary_products)
  ├── Catálogo Oficial de Fertilizantes (SIEX / Detalle material fertilizante)
  └── Catálogo General de Repuestos, Combustibles y Herramientas
                           │
                           │  Disponibles para seleccionar y dar de alta stock
                           ▼
[ NIVEL PROYECTO / FINCA ]
  ├── ALMACENES (Instalaciones para envases y unidades discretas)
  │     └── Stock Local: Garrafas, sacos, cajas, herramientas, dosis.
  │
  └── DEPÓSITOS (Tanques y silos para líquidos y granel continuo)
        └── Stock Local: Litros de Agua, Gasoil, Fertirriego, Mezclas de Caldo.
```

---

## 2. Doble Control de Medidas: Unidades de Envase vs. Stock Neto Base

En el sector agrícola conviven dos dimensiones de inventario que deben gestionarse de forma sincronizada y sin errores de redondeo:

1. **Unidad de Envase / Formato Comercial:** Lo que cuenta físicamente el encargado en la estantería (*Garrafas, Sacos, Cajas, Botes, Bidones, Palets*).
2. **Unidad Base de Medida (SI):** Lo que dosifica el técnico en la receta y aplica el tractorista en campo (*Litros `L`, Mililitros `ML`, Kilogramos `KG`, Gramos `G`*).

```text
       ┌─────────────────────────────────────────────────────────────┐
       │                   COMPRA (Albarán de Proveedor)             │
       │                   Entran: 10 Garrafas de 5 Litros           │
       └──────────────────────────────┬──────────────────────────────┘
                                      │
                                      ▼
       ┌─────────────────────────────────────────────────────────────┐
       │                   DOBLE CONTROL EN EL ALMACÉN               │
       │  • Stock Físico (Envases): 10 Garrafas                      │
       │  • Factor de Conversión: 5.0 L / Garrafa                    │
       │  • Stock Neto Base: 50.0 Litros                             │
       └──────────────────────────────┬──────────────────────────────┘
                                      │
                                      ▼
       ┌─────────────────────────────────────────────────────────────┐
       │                   CONSUMO (Tarea / Receta en Campo)         │
       │                   Se aplican: 7.5 Litros en la parcela      │
       └──────────────────────────────┬──────────────────────────────┘
                                      │
                                      ▼
       ┌─────────────────────────────────────────────────────────────┐
       │                   RESULTADO TRAS LA APLICACIÓN              │
       │  • Stock Neto restante: 42.5 Litros                         │
       │  • Stock Físico visible: 8.5 Garrafas (8 llenas + 1 abierta)│
       └─────────────────────────────────────────────────────────────┘
```

> [!NOTE]
> **Campo `package_format` vs. Campos Matemáticos:**
> El campo `package_format` (ej. `"Garrafa 5L"`, `"Saco 25kg"`) es una **etiqueta informativa y legible para la interfaz humana (UI)**. Todos los cálculos matemáticos, movimientos de inventario y balances de recetas operan sobre **`unit_capacity`** (numérico, ej: `5.00`) y **`base_unit`** (`'L'` o `'KG'`).

---

## 3. Modelo de Datos Propuesto (DBML)

```dbml
// =========================================================
// 1. CATÁLOGOS MAESTROS A NIVEL UNIVERSO
// =========================================================

// (La tabla phytosanitary_products se define en arquitectura_fitosanitarios_siex.md)

Table fertilizer_products {
  id integer [primary key, increment]
  country_code varchar(2) [not null, default: 'es', note: 'Código de país (es, pt, fr...)']
  is_official boolean [not null, default: false, note: 'TRUE si viene de SIEX; FALSE si es alta propia/local']
  siex_code varchar(50) [note: 'Código oficial SIEX (solo si is_official = true)']
  commercial_name varchar(255) [not null, note: 'Nombre del abono o enmienda orgánica']
  manufacturer varchar(255) [note: 'Fabricante comercial o "Producción propia / Local"']
  fertilizer_type FertilizerType [note: 'MINERAL, ORGANIC, ORGANOMINERAL, AMENDMENT, PURIN, COMPOST, OTHER']
  physical_state PhysicalState [note: 'SOLID, LIQUID, GRANULAR, WATER_SOLUBLE']
  base_unit BaseUnit [not null, default: 'KG', note: 'KG o L']
  
  // Riqueza Nutricional para el Plan de Abonado y Cuaderno Digital:
  nitrogen_pct "decimal(5, 2)" [default: 0.00, note: '% Nitrógeno (N)']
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
  note: 'Catálogo maestro de fertilizantes: oficiales de SIEX y propios del usuario'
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

Enum GeneralProductCategory {
  TOOL                // Herramientas manuales, tijeras, serruchos
  FUEL                // Gasoil A, Gasoil B, Gasolina, AdBlue
  SPARE_PART          // Filtros, correas, cuchillas, latiguillos
  IRRIGATION_MATERIAL // Goteros, mangueras, enlaces, llaves
  PPE                 // Equipos de protección individual (EPIs), guantes, monos
  CONSUMABLE          // Grasas, aceites, bridas, cuerdas
  OTHER
}

Table general_products {
  id integer [primary key, increment]
  category GeneralProductCategory [not null]
  code varchar(50) [note: 'Código interno o referencia de proveedor']
  name varchar(255) [not null, note: 'Nombre descriptivo (ej: Tijera de poda Felco 2, Grasa Krafft 5kg)']
  brand varchar(150) [note: 'Marca o fabricante']
  base_unit BaseUnit [not null, default: 'UD', note: 'UD, L, KG, M...']
  description text
  is_active boolean [default: true]
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    category [name: 'idx_gen_prod_category']
    (category, is_active, name) [name: 'idx_gen_prod_search']
    code [name: 'idx_gen_prod_code']
  }
  note: 'Catálogo libre de herramientas, combustibles, consumibles y repuestos'
}

// =========================================================
// 2. ALMACENES Y STOCK DE PROYECTO (EXISTENCIAS FÍSICAS)
// =========================================================

Table warehouses {
  id integer [primary key, increment]
  project_id integer [ref: > projects.id, not null, note: 'Proyecto propietario de la instalación']
  address_id integer [ref: - addresses.id, not null, note: 'Ubicación física permanente (dirección y coordenadas GPS)']
  farm_id integer [ref: > farms.id, null, note: 'Puntero a la finca de la campaña activa actual (actualizado al clonar campaña)']
  name varchar(150) [not null, note: 'Nombre descriptivo (ej: Almacén Principal Sector Norte)']
  capacity_m2 "decimal(8, 2)" [note: 'Superficie en metros cuadrados (opcional)']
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

Enum ProductItemType {
  PHYTOSANITARY   // Fitosanitarios químicos (phytosanitary_products)
  FERTILIZER      // Fertilizantes y abonos oficiales o propios (fertilizer_products)
  GENERAL         // Herramientas, repuestos, combustibles, EPIs (general_products)
}

Enum PackageType {
  BOTE
  GARRAFA
  BIDON
  SACO
  IBC
  CAJA
  PALLET
  UNIT
}

Table warehouse_stocks {
  id integer [primary key, increment]
  warehouse_id integer [ref: > warehouses.id, not null]
  product_type ProductItemType [not null, note: 'Tipo de catálogo al que pertenece']
  phytosanitary_product_id integer [ref: > phytosanitary_products.id, null, note: 'Producto fitosanitario']
  fertilizer_product_id integer [ref: > fertilizer_products.id, null, note: 'Fertilizante o abono']
  general_product_id integer [ref: > general_products.id, null, note: 'Insumo/herramienta/combustible']
  custom_name varchar(255) [note: 'Nombre comercial o alias visible en el almacén']
  
  // Control de Envase y Conversión Matemática
  package_type PackageType [not null, default: 'GARRAFA', note: 'BOTE, GARRAFA, BIDON, SACO, IBC, CAJA, PALLET, UNIT']
  package_format varchar(100) [note: 'Etiqueta informativa UI (ej: "Garrafa 5L", "Saco 25kg")']
  unit_capacity "decimal(10, 4)" [not null, default: 1.0000, note: 'Contenido neto por envase (ej: 5.0000 para garrafa 5L)']
  base_unit BaseUnit [not null, default: 'L', note: 'Unidad base de medida: L, ML, KG, G, UD, M, M2, M3']
  
  // Cantidades de Stock
  units_available "decimal(10, 2)" [not null, default: 0.00, note: 'Envases físicos disponibles (ej: 8.5 garrafas)']
  total_stock_net "decimal(12, 4)" [not null, default: 0.0000, note: 'Stock neto real: units_available * unit_capacity (ej: 42.5 L)']
  
  // Trazabilidad y Costes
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
  note: 'Existencias físicas reales en cada almacén con doble control de envase y volumen neto'
}

// ---------------------------------------------------------
// DEPÓSITOS DE LÍQUIDOS Y MATERIAL A GRANEL
// ---------------------------------------------------------

Enum TankProductType {
  GASOIL
  WATER
  FERTILIZER_LIQUID
  PHYTOSANITARY_MIX
  OTHER_BULK
}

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

// ---------------------------------------------------------
// ALBARANES TÉCNICOS (APROVISIONAMIENTO)
// ---------------------------------------------------------

Enum DeliveryNoteStatus {
  DRAFT       // En tramitación / borrador
  PROCESSED   // Tramitado (stock actualizado)
  BILLED      // Facturado (asociado a Factura de proveedor y Ente)
}

Table delivery_notes {
  id integer [primary key, increment]
  project_id integer [ref: > projects.id, not null]
  supplier_id integer [ref: > subjects.id, not null, note: 'Proveedor que suministra']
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
  note: 'Albaranes técnicos de entrada de mercancía (documentación en tabla files vía 1:N)'
}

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
}

// ---------------------------------------------------------
// MOTOR DE MOVIMIENTOS Y TRAZABILIDAD (HISTÓRICO INMUTABLE)
// ---------------------------------------------------------

Enum StockMovementType {
  IN_DELIVERY   // Entrada por Albarán de proveedor (+)
  OUT_TASK      // Salida por Tarea de campo / Receta (-)
  OUT_MANUAL    // Salida manual de uso (-)
  ADJUSTMENT    // Ajuste / Regularización de inventario (±)
}

Enum StockOriginType {
  DELIVERY_NOTE
  TASK_LOG
  MANUAL_OPERATION
  INVENTORY_AUDIT
}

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
    phytosanitary_product_id [name: 'idx_mov_phytosanitary']
    fertilizer_product_id [name: 'idx_mov_fertilizer']
    general_product_id [name: 'idx_mov_general']
    (origin_type, origin_id) [name: 'idx_mov_origin']
    created_at [name: 'idx_mov_date']
    user_id [name: 'idx_mov_user']
  }
  note: 'Registro inmutable de auditoría de todos los movimientos de stock'
}
```

---

## 4. Flujos Operativos y Ciclo de Vida

### Flujo 1: Aprovisionamiento (Entrada vía Albarán)

```mermaid
sequenceDiagram
    autonumber
    actor Prov as Proveedor
    actor Enc as Encargado / Técnico (App o CMS)
    participant Alb as Módulo Albaranes
    participant Stk as Almacén / Depósito
    participant Mov as Histórico de Movimientos
    participant Fact as Facturación (Posterior)

    Prov->>Enc: Entrega mercancía con Albarán físico
    Enc->>Alb: Registra Albarán (Foto, Proveedor, Fecha, Líneas de Producto)
    Enc->>Alb: Marca estado como "TRAMITADO"
    Alb->>Stk: Incrementa units_available y total_stock_net en Almacén o litros en Depósito
    Alb->>Mov: Inserta registro inmutable IN_DELIVERY (+)
    Note over Fact: El Ente Administrativo (Sociedad) NO se asigna aquí
    Note over Fact: Se vinculará en la creación de la Factura de compra final
```

---

### Flujo 2: Consumo en Campo (Tratamiento Fitosanitario / Riego)

```mermaid
sequenceDiagram
    autonumber
    actor Tec as Ingeniero Agrónomo
    actor Op as Aplicador / Encargado (App)
    participant Rec as Receta Fitosanitaria
    participant Alm as Almacén (Fitosanitarios)
    participant Dep as Depósito (Agua)
    participant Mov as Histórico Movimientos
    participant CUE as Cuaderno de Campo

    Tec->>Rec: Diseña Receta (Dosis de Cobre + Vol. Caldo recomendado)
    Op->>Op: Selecciona Receta y Parcela SIGPAC en la App
    Op->>Op: Ejecuta el pase de tratamiento (Horas, Tractor, Cuba)
    Op->>Alm: Descuenta 7.5 Litros de Cuprocol (quedan 42.5 L / 8.5 garrafas)
    Op->>Dep: Descuenta 15.000 L de Agua del Depósito
    Alm->>Mov: Inserta OUT_TASK (-) para Fitosanitario
    Dep->>Mov: Inserta OUT_TASK (-) para Agua
    Op->>CUE: Genera apunte oficial con Nº Registro MAPA, Dosis y Hectáreas
```

---

### Flujo 3: Regularizaciones e Inventario (Ajustes de Stock)

1. **Detección de descuadre:** En un recuento físico o por rotura de envase, se detecta una diferencia entre el stock del sistema y el real.
2. **Registro del Ajuste:**
   * Se indica la cantidad a regularizar ($+$ o $-$).
   * **Campo obligatorio:** Motivo justificado del ajuste (ej. *"Rotura de 1 garrafa durante el transporte interno"* o *"Merma por evaporación"*).
   * Queda registrado el usuario que realiza la operación.
3. **Validación Administrativa:**
   * Si el rol del usuario no tiene permisos totales (ej. Encargado U4), el movimiento queda marcado como `is_validated: false`.
   * El Administrador (U1/U2) valida el ajuste desde la pantalla del Histórico de Movimientos.

---

## 5. Puntos Clave de Reglas de Negocio (AF V2)

1. **Independencia del Ente Administrativo en la Entrada:**
   * El albarán técnico se recibe a nivel de Proyecto y Proveedor.
   * La asignación del **Ente Administrativo (Sociedad)** para el apunte fiscal e IVA se realiza exclusivamente al generar y cotejar la **Factura de Proveedor** posterior.
2. **Productos del Ministerio inmutables:**
   * Los productos catalogados como fitosanitarios oficiales del Ministerio solo permiten modificar su **stock disponible y lote**. Los datos maestros (nombre, dosis legal, número de registro) son de solo lectura.
3. **Baja lógica obligatoria:**
   * Un almacén o depósito con movimientos históricos registrados **no se puede borrar físicamente**; únicamente se desactiva (`is_active = false`) para garantizar la trazabilidad analítica en PyG y Cuaderno de Campo.
