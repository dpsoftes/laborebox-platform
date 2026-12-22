# Análisis de Impacto Normativo (CUE / SIEX / SGA) en CRM, App Móvil y Contratos

> **Fuente normativa:** [`normativa_y_arquitectura_del_cuaderno_de_campo_ue_espa_a_andaluc_a.md`](normativa_y_arquitectura_del_cuaderno_de_campo_ue_espa_a_andaluc_a.md)  
> **Fecha:** 2026-12-02  
> **Alcance:** Repercusiones transversales sobre **Contratos/Backend (`api_2026`)**, **CRM Web (`laborebox-crm`)** y **App Móvil (`agrogenil-app`)**.

---

## 1. Catálogos Oficiales y Modelo de Cultivos (2 Capas)

- **Vigencia temporal desacoplada:** La normativa exige que los catálogos oficiales (cultivos SIEX, fitosanitarios MAPA, plagas) mantengan vigencia temporal (`fecha_alta`, `fecha_baja`, `estado_autorizacion`) para no romper la integridad referencial de campañas pasadas cuando se retira un producto o variedad.
- **CRM (`app_crops`):** La separación entre **Catálogo Oficial** (`crop_types` / `crop_varieties` en [`database_schema.dbml`](../database_schema.dbml#L644-L685)) y **Cultivos Operativos** (`app_crops` / `app_crop_varieties`) permite operar perfiles comerciales distintos (ej. *Olivar Aceite* vs *Olivar Mesa*) heredando siempre el `Código Cultivo SIEX` oficial para cruzar usos autorizados de fitosanitarios.
- **App Móvil (`Fase 4` Drift):** Al sincronizar los maestros de cultivo en SQLite, debe incluirse el `official_crop_code` (SIEX) y el sistema (`Secano` / `Regadío`), además de contemplar en `layer_parcel_crops` el tipo de cultivo (`Aire libre`, `Invernadero`, `Malla`) cuando aplique.

---

## 2. Entes Administrativos, Explotación REA y SIGPAC

- **Titularidad y Explotación REA:** Toda tabla transaccional con reflejo en el Cuaderno (`tratamientos`, `fertilizaciones`, `riegos`, `cosechas`, `recetas`) debe quedar trazada a una **`Entidad_Titular` (NIF/CIF)** y a una **`Explotación_REA`**.
  - *Impacto en Contratos/CRM:* Añadir/verificar el código de **Explotación REA** en `administrative_entities` o `farms` para permitir la exportación del Cuaderno por explotación.
- **Zonas Vulnerables a Nitratos (Andalucía — Decreto 36/2008):**
  - *Impacto en Contratos/CRM (`sigpac_plots`):* Incorporar el flag `is_nitrate_vulnerable_zone` para aplicar límites máximos anuales de `UFN/ha` y restricciones de época en fertilización.

---

## 3. Fitosanitarios, Recetas, Fertilización y Riegos (`CRM` + `App Fases 5–6`)

### 3.1. Fitosanitarios y Carné ROPO
- **Validación estructurada de carné ROPO:** Tanto el Asesor Técnico (que firma la Receta) como el operario Aplicador (en `task_logs` / `crews`) deben contar con **nº de carné ROPO, nivel (`Básico`, `Cualificado`, `Fumigador`, `Piloto`) y fecha de caducidad vigente**.
  - *Impacto en CRM (`subjects/documents`):* No basta con subir un PDF genérico; se requiere validación estructurada de vigencia antes de asignar un aplicador a tratamientos o recetas.
- **Validación de Uso Autorizado y Dosis Máxima:** Al emitir Recetas (`CRM`/`App`) o imputar tratamientos (`App Fase 6`), validar `Código Fitosanitario MAPA` ↔ `Código Cultivo SIEX` de la parcela, dosis máxima y límite de aplicaciones por ciclo.
- **Plazo legal de registro (30 días):** Implementar alertas preventivas a los **15 días** en Dashboard CRM y App para partes/tratamientos pendientes de anotar o validar (máximo normativo: 1 mes).

### 3.2. Fertilización y Riegos (RD 1051/2022)
- **Balance de Nutrientes:** Los productos fertilizantes (`CRM Productos`) deben registrar riqueza garantizada (`% N - % P2O5 - % K2O`) y forma química del nitrógeno (nítrico, amoniacal, ureico) para calcular automáticamente los aportes `UFN/ha` (sumando nitratos en agua de riego si hay analítica).
- **Bloqueo en Zonas Vulnerables:** Bloquear o alertar en CRM/Backend si el acumulado anual de N supera el umbral legal de la parcela marcada como `Zona Vulnerable a Nitratos`.
- **Fertirrigación unificada:** En `App Fase 6` y `CRM`, vincular el evento de riego con el de fertilización cuando haya fertirrigación para evitar duplicidades en el Cuaderno y calcular concentraciones.
- **Datos de Riego:** Registrar procedencia del agua (superficial, subterránea, desalada, regenerada) y **nº de expediente/concesión** en `layer_parcel_irrigations` o en el parte de riego.

---

## 4. Cosechas, Portes `104` y Tickets (`App Fase 5` + `CRM Tickets`)

- **Bloqueo crítico por Plazo de Seguridad activo:**
  - Cada tratamiento fitosanitario aplicado calcula `Fecha Mínima de Recolección = Fecha Aplicación + Plazo de Seguridad (días)`.
  - **En App Móvil (`Portes 104` / Recolección):** Si un encargado intenta imputar recolección en una parcela con plazo de seguridad vigente, la App debe **bloquear la operación** (cacheando la fecha mínima en Drift para que el bloqueo funcione también en offline).
  - **En CRM (`/tickets/new`):** Al vincular portes `104` o parcelas a un ticket, verificar que no exista un plazo de seguridad activo en la fecha del ticket.
- **DAT (Documento de Acompañamiento al Transporte — Andalucía):**
  - Obligatorio en Andalucía para el traslado de cosecha sin transformar desde la explotación hasta el primer destino/industria.
  - *Impacto en Tickets (`harvest_tickets` y `/tickets/new`):* Incorporar el campo **`dat_reference`** junto al `Nº Ticket` y los `Portes 104` vinculados, cerrando la trazabilidad *"de la granja a la mesa"* (Reglamento CE 178/2002).

---

## 5. Auditoría, Inmutabilidad y Exportación (`Backend` + `CRM AF 12`)

- **Prohibido `hard delete`:** Toda entidad con impacto legal en el Cuaderno (`tratamientos`, `fertilizaciones`, `riegos`, `recetas`, `portes de cosecha`, `tickets`) debe usar **borrado lógico (`soft delete`)** acompañado de **`audit_log`** (quién creó, modificó o anuló y cuándo), conservado un mínimo de **3 años** para inspecciones PAC y de Sanidad Vegetal.
- **Exportador interoperable 2026 (Reg. UE 2023/564 + SIEX/SGA):** El módulo `Cuaderno de Campo` en el CRM (`AF 12`) debe estructurar su salida siguiendo el diccionario de datos **SIEX/SGA** para generar tanto **PDF** (auditorías GlobalG.A.P., Producción Integrada, Ecológico) como **XML/JSON legible por máquina** (obligatorio para fitosanitarios desde el 01/01/2026).

---

## 6. Matriz Resumen de Impacto por Entorno

| Área / Proceso | Contratos / Backend (`api_2026`) | CRM Web (`laborebox-crm`) | App Móvil (`agrogenil-app`) |
| :--- | :--- | :--- | :--- |
| **Cultivos** | Capas `crop_types` (oficial) + `app_crops` (operativo) | Configurador `app_crops` con herencia SIEX | Maestros Drift con `official_crop_code` |
| **Entes y SIGPAC** | `Explotación_REA` + `is_nitrate_vulnerable_zone` | Ficha Ente/Finca + visor zonas vulnerables | Descarga de flags de zona en mapas |
| **Fitosanitarios / ROPO** | Validación ROPO, uso autorizado, dosis, plazo seguridad | Validación ROPO en `subjects` + alertas 15d | Bloqueo offline por plazo seguridad / ROPO |
| **Fertilizantes / Riegos** | Riqueza NPK, balance UFN/ha, concesión agua | Ficha fertilizantes + balance nutrientes | Vínculo riego + fertilización (fertirrigación) |
| **Cosechas / Tickets** | `harvest_tickets.dat_reference` + cruce plazo seguridad | Campo `DAT` en `/tickets/new` + bloqueo | Bloqueo recolección (`104`) en plazo seguridad |
| **Auditoría y Export** | `soft delete` + `audit_log` (3 años) | Exportador PDF + XML/JSON (SIEX/SGA) | Trazabilidad `client_uuid` + usuario/fecha |
