---
description: Índice y descripción del libro Excel 00 CARGA DE CONFIGURACIONES.xlsx (maestros de carga inicial del cliente Agrogenil)
---

# 00. Carga de Configuraciones (`00 CARGA DE CONFIGURACIONES.xlsx`)

Este directorio contiene la conversión íntegra a Markdown (una tabla por pestaña, replicando exactamente las columnas y filas del libro original) del archivo **`00 CARGA DE CONFIGURACIONES.xlsx`** (`Documentos cliente`), que recoge los datos maestros de arranque proporcionados por el cliente Agrogenil:

- **Estructura organizativa y campañas:** Años de campaña, sociedades, fincas, proyectos y campañas agrícolas.
- **Parcelario y agronómico:** Cultivos/variedades, parcelario-centro de coste (con besana, área y cultivo) y sectores de riego.
- **Operativa y RRHH:** Catálogo de tareas (con códigos, tarea global y flags), activos fijos/maquinaria, personas y cuadrillas.
- **Contable y terceros:** Actividades/dimensiones, tipos de gasto/ingreso, proveedores, clientes y productos-insumos.

---

## Índice de pestañas

| # | Pestaña Excel | Archivo Markdown | Filas | Cols | Contenido principal |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 01 | `Años de campaña` | [01_anos_de_campana.md](./01_anos_de_campana.md) | 4 | 2 | Códigos y nombres de años de campaña (`COD CAMP`, `NOMBRE`). |
| 02 | `TAREAS` | [02_tareas.md](./02_tareas.md) | 82 | 9 | Catálogo de tareas (`COD TAREAS`, `Nº`, `CONCEPTO`, `TAREA GLOBAL`, `Requiere V/A`, `PRECONFIG x Fecha CAMPAÑA+1`, etc.). |
| 03 | `FINCAS` | [03_fincas.md](./03_fincas.md) | 7 | 4 | Fincas (`CODIGO`, `NOMBRE`, `UBICACIÓN`, `MAPA`). |
| 04 | `CULTIVO` | [04_cultivo.md](./04_cultivo.md) | 34 | 2 | Relación de cultivos y variedades (`CULTIVO`, `VARIEDAD`). |
| 05 | `ACTIVIDAD` | [05_actividad.md](./05_actividad.md) | 8 | 3 | Dimensiones y actividades de configuración (`ACTIVIDAD`). |
| 06 | `PLAN DE CUENTAS` | [06_plan_de_cuentas.md](./06_plan_de_cuentas.md) | 0 | 0 | *(Pestaña vacía en el Excel original)*. |
| 07 | `SOCIEDADES` | [07_sociedades.md](./07_sociedades.md) | 11 | 2 | Sociedades / entes (`CODIGO SOCIEDAD`, `NOMBRE`). |
| 08 | `Hoja1` | [08_hoja1.md](./08_hoja1.md) | 0 | 0 | *(Pestaña vacía en el Excel original)*. |
| 09 | `CAMPAÑAS` | [09_campanas.md](./09_campanas.md) | 26 | 6 | Definición de campañas por finca/cultivo. |
| 10 | `PROYECTO` | [10_proyecto.md](./10_proyecto.md) | 3 | 6 | Proyectos vinculando fincas, sociedades, tareas, plan de cuentas y campañas. |
| 11 | `PARCELARIO-CENTRO DE COSTE` | [11_parcelario_centro_de_coste.md](./11_parcelario_centro_de_coste.md) | 84 | 14 | Parcelas/centros de coste (`NOMBRE`, `COD FINCA`, `BESANA`, `CENTRO DE COSTE`, `AREA`, `CULTIVO`, etc.). |
| 12 | `SECTORES DE RIEGO` | [12_sectores_de_riego.md](./12_sectores_de_riego.md) | 52 | 4 | Sectores de riego (Los Algarbes y asociados). |
| 13 | `ACTIVOS FIJOS` | [13_activos_fijos.md](./13_activos_fijos.md) | 418 | 18 | Maestro de activos fijos y maquinaria. |
| 14 | `RRHH (PERSONAS)` | [14_rrhh_personas.md](./14_rrhh_personas.md) | 474 | 16 | Listado de personal (`Nº`, `Nombre`, `NIF`, `Contrata`, `ACTIVO`, `COSTE APR POR FECHA`, etc.). |
| 15 | `RRHH (CUADRILLAS)` | [15_rrhh_cuadrillas.md](./15_rrhh_cuadrillas.md) | 255 | 6 | Cuadrillas (`CÓDIGO`, `NOMBRE`, `PERSONAS`, `CAMPAÑA`, `CULTIVO`, `EXPLOTACIÓN`). |
| 16 | `TIPO GASTO-INGRESO` | [16_tipo_gasto_ingreso.md](./16_tipo_gasto_ingreso.md) | 25 | 3 | Tipos de gasto/ingreso y su cuenta contable (`COD TIPO I/G`, `Nombre`, `CUENTA CONTABLE`). |
| 17 | `PROVEEDORES` | [17_proveedores.md](./17_proveedores.md) | 671 | 19 | Maestro de proveedores (`Nº S/Conta`, `Nombre S/Contabilidad`, `Alias`, `Actividad`, `Tipo I/G`, etc.). |
| 18 | `CLIENTES` | [18_clientes.md](./18_clientes.md) | 52 | 14 | Maestro de clientes (`Nº S/CONTA`, `NOMBRE`, `ALIAS`, `ACTIVIDAD`, `TIPO I/G`, `CIF/NIF`, etc.). |
| 19 | `PRODUCTOS-INSUMOS` | [19_productos_insumos.md](./19_productos_insumos.md) | 249 | 10 | Catálogo de productos e insumos (`NOMBRE`, `DESCRIPCION`, `ACTIVIDAD`, `FAMILIA PRODUCTO`, `Nº REGISTRO`, `TIPI I/G`, etc.). |
