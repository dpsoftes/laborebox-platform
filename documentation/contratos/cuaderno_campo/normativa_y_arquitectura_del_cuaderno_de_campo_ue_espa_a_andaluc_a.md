# Contexto Normativo y Técnico: Cuaderno Digital de Explotación Agrícola (CUE / SIEX / SGA)

> **Propósito de este documento:** Servir como base de conocimiento, marco legal y conjunto de reglas de negocio para el desarrollo, modelado de datos y documentación de una solución de software multi-entidad y multi-cultivo de gestión agrícola en España (con foco específico en Andalucía) y conforme a la normativa de la Unión Europea.

---

## 1. Arquitectura Normativa (De Europa a Andalucía)

El software debe cumplir con un marco regulatorio en cascada. Cualquier validación o estructura de exportación debe respetar estas normas:

### 1.1. Nivel Unión Europea
* **Reglamento (CE) 178/2002 (Seguridad Alimentaria y Trazabilidad):** Establece el principio de trazabilidad integral *"de la granja a la mesa"*. El sistema debe garantizar el rastreo hacia atrás (insumos aplicados a una parcela) y hacia adelante (destino de cada lote cosechado).
* **Directiva 2009/128/CE (Uso Sostenible de Plaguicidas):** Obliga al registro detallado de cada aplicación fitosanitaria, justificantes de Gestión Integrada de Plagas (GIP) y acreditación del personal aplicador/asesor.
* **Reglamento de Ejecución (UE) 2023/564:** Establece la **obligatoriedad a partir del 1 de enero de 2026** de que los registros de uso de productos fitosanitarios por usuarios profesionales se mantengan en **formato electrónico estructurado e interoperable** (legible por máquina).
* **Reglamento (UE) 2021/2115 (PAC 2023-2027):** Regula la Condicionalidad Reforzada (BCAM) y los Ecorregímenes (cubiertas vegetales/inertes, rotación de cultivos, pastoreo), cuya justificación recae en las anotaciones del cuaderno.

### 1.2. Nivel Nacional (España - MAPA)
* **Real Decreto 1054/2022:** Crea y regula el **SIEX** (Sistema de Información de Explotaciones Agrícolas y Ganaderas y de la Producción Agraria), el **REA** (Registro Autonómico de Explotaciones Agrícolas) y el **CUE** (Cuaderno Digital de Explotación Agrícola).
* **Real Decreto 1311/2012:** Marco de actuación para conseguir un uso sostenible de los productos fitosanitarios (define roles de asesor, aplicador, niveles de carné ROPO y contenido mínimo del registro de tratamientos).
* **Real Decreto 1051/2022:** Establece normas para la nutrición sostenible en los suelos agrarios (obliga al **Plan de Abonado**, registro de aportes de N, P, K, análisis de suelo/agua y cálculo de balance de nutrientes).
* **Flexibilización normativa (2024-2026):** Aunque el Gobierno español flexibilizó la obligatoriedad de envío telemático automático del CUE completo para pequeñas explotaciones, **la obligación europea (Reg. UE 2023/564) exige desde 2026 el formato electrónico interoperable para fitosanitarios**, y el software comercial debe ser capaz de exportar bajo el esquema estándar **SIEX / SGA** mediante servicios web o ficheros XML/JSON estandarizados.

### 1.3. Nivel Autonómico (Andalucía - CAPADR)
* **Decreto 190/2018:** Crea y regula el **REA (Registro de Explotaciones Agrícolas y Forestales de Andalucía)** y el documento de acompañamiento al transporte (**DAT**).
* **Integración SGA (Sistema de Gestión de Ayudas):** Andalucía utiliza la plataforma SGA (compartida con varias CC.AA. y coordinada con el FEGA) para la interoperabilidad de datos del cuaderno digital.
* **Zonas Vulnerables a Nitratos (Decreto 36/2008 y órdenes posteriores):** Gran parte de Andalucía (Valle del Guadalquivir, Vega de Granada, Poniente Almeriense, etc.) está catalogada como Zona Vulnerable. Esto impone límites máximos estrictos de unidades fertilizantes de Nitrógeno ($UFN/ha$) por cultivo y épocas de prohibición de abonado.
* **Documento de Acompañamiento al Transporte (DAT):** Obligatorio en Andalucía para el traslado de productos agrarios sin transformar desde la explotación hasta el primer destino/almacén (muy relevante para el módulo de cosechas).

---

## 2. Modelo de Datos y Entidades Clave (Validación del Esquema Actual)

Dado que el software gestiona **múltiples entidades (físicas y jurídicas)** y **múltiples cultivos**, el agente debe asegurar que el modelo relacional contemple las siguientes reglas:

### 2.1. Entidades y Titularidad
* **Titular de Explotación:** Persona física (NIF) o jurídica (CIF). Puede gestionar una o varias explotaciones inscritas en el REA.
* **Recintos SIGPAC:** Identificados unívocamente por la clave compuesta:
  `Provincia (2) + Municipio (3) + Agregado (3) + Zona (3) + Polígono (3) + Parcela (5) + Recinto (5)`.
* **Subparcelas / Unidades de Cultivo (DGC - Declaración Gráfica de Cultivos):** Un recinto SIGPAC puede dividirse en varias unidades de cultivo (ej. distintos variedades o marcos de plantación). Los tratamientos y labores se imputan a **Unidades de Cultivo** (que heredan la geometría y referencia SIGPAC del recinto).

### 2.2. Catálogos Oficiales (Maestros)
El software debe mantener sincronizados los catálogos oficiales del MAPA / SIEX:
1. **Catálogo SIEX de Cultivos y Variedades:** Códigos numéricos oficiales de especie y variedad, además de sistema de explotación (`Secano` / `Regadío`) y tipo de cultivo (`Aire libre`, `Invernadero`, `Malla`, etc.).
2. **Registro Oficial de Productos Fitosanitarios (MAPA):** Número de registro (ej. `ES-00123` o `25432`), sustancia activa, formulado, usos autorizados (combinación Cultivo + Plaga/Agente), dosis máxima/mínima, plazo de seguridad (días antes de cosecha), y límite máximo de aplicaciones por ciclo.
3. **Registro de Productos Fertilizantes:** Tipo de fertilizante (inorgánico, orgánico, enmienda), riqueza garantizada ($\% N - \% P_2O_5 - \% K_2O$), forma química del nitrógeno (nítrico, amoniacal, ureico).
4. **ROPO (Registro Oficial de Productores y Operadores):** Registro obligatorio para validar que los técnicos que emiten recetas y los operarios que aplican tienen carné vigente (`Básico`, `Cualificado`, `Fumigador`, `Piloto`).

---

## 3. Reglas de Negocio y Flujos de Trabajo (Workflows)

El agente debe implementar las siguientes reglas de validación lógica en la capa de negocio del software:

### Regla 1: Prescripción y Tratamientos Fitosanitarios
* **Trazabilidad de Receta:** Si el producto requiere prescripción (o si la explotación está en Producción Integrada / asesoramiento obligatorio), el tratamiento debe vincularse a una **Receta Fitosanitaria** firmada por un **Asesor Técnico** con número de inscripción ROPO válido.
* **Validación de Uso Autorizado:** Antes de guardar un tratamiento, validar que el `Código Fitosanitario` esté autorizado para el `Código Cultivo SIEX` de la parcela en la fecha de aplicación y que no supere la `Dosis Máxima` ni el `Número máximo de aplicaciones` en el ciclo.
* **Cálculo de Plazo de Seguridad:** Al registrar un tratamiento, el sistema debe calcular automáticamente la `Fecha Mínima de Recolección = Fecha Aplicación + Plazo de Seguridad (días)`. Si se intenta registrar una cosecha antes de esa fecha, el sistema debe lanzar un **bloqueo crítico**.
* **Plazo de registro:** La normativa exige anotar los tratamientos en un plazo máximo de **1 mes** desde su ejecución (recomendable alerta a los 15 días).

### Regla 2: Fertilización y Nutrición Sostenible (RD 1051/2022)
* **Plan de Abonado:** Exigible para explotaciones que superen los umbrales de superficie (ej. > 10 ha en secano o > 2 ha en regadío/invernadero, y obligatorio en Zonas Vulnerables a Nitratos).
* **Balance de Nutrientes:** El software debe calcular las Unidades Fertilizantes aportadas ($kg/ha$ de $N, P_2O_5, K_2O$) multiplicando la dosis aplicada por la riqueza del producto, sumando el aporte del agua de riego (si hay analítica de nitratos en agua).
* **Bloqueo en Zonas Vulnerables:** Si el recinto SIGPAC está marcado como `Zona Vulnerable a Nitratos`, validar que el aporte total de Nitrógeno anual no supere el umbral legal establecido por la Junta de Andalucía para ese cultivo.

### Regla 3: Gestión de Riegos
* Registrar fecha, duración/volumen ($m^3/ha$), procedencia del agua (superficial, subterránea, desalada, regenerada) y número de expediente/concesión de agua.
* Si se realiza **fertirrigación**, vincular el evento de riego con el evento de fertilización para evitar duplicidades y calcular concentraciones.

### Regla 4: Cosechas y Comercialización
* **Control de Plazos:** Verificación automática de que no existen tratamientos fitosanitarios con plazo de seguridad activo en las parcelas cosechadas.
* **Trazabilidad de Salida:** Cada registro de cosecha debe generar o vincular un lote de salida con: Fecha, Cantidad ($kg$), Parcelas de origen, Destino (Cooperativa, Alhóndiga, Industria, Venta directa) y, en Andalucía, referencia al **DAT (Documento de Acompañamiento al Transporte)**.

---

## 4. Enlaces Oficiales de Referencia y Documentación Técnica

El agente debe utilizar estas fuentes oficiales para consultar esquemas XSD/JSON, tablas maestras y actualizaciones normativas:

### Normativa y Esquemas Técnicos (España - MAPA / FEGA)
* **Portal oficial SIEX y Cuaderno Digital (MAPA):**  
  https://www.mapa.gob.es/es/agricultura/temas/sistema-de-informacion-de-explotaciones-agricolas-y-ganaderas-y-de-la-produccion-agraria/
* **Documentación Técnica SIEX / Interoperabilidad (FEGA):** (Esquemas XSD, diccionarios de datos, catálogos de cultivos y servicios web)  
  https://www.fega.gob.es/es/pepac-2023-2027/siex
* **Registro Oficial de Productos Fitosanitarios (Consulta y descarga de base de datos):**  
  https://www.mapa.gob.es/es/agricultura/temas/sanidad-vegetal/productos-fitosanitarios/registro-productos/
* **Real Decreto 1054/2022 (BOE - Creación del SIEX y CUE):**  
  https://www.boe.es/buscar/act.php?id=BOE-A-2022-22128
* **Real Decreto 1051/2022 (BOE - Nutrición Sostenible en Suelos Agrarios):**  
  https://www.boe.es/buscar/act.php?id=BOE-A-2022-22125
* **Real Decreto 1311/2012 (BOE - Uso Sostenible de Fitosanitarios):**  
  https://www.boe.es/buscar/act.php?id=BOE-A-2012-11605

### Normativa y Herramientas en Andalucía (Junta de Andalucía)
* **Portal del Cuaderno de Explotación y REA en Andalucía (CAPADR):**  
  https://www.juntadeandalucia.es/organismos/agriculturapescaaguaydesarrollorul/areas/agricultura/explotaciones-agrarias.html
* **Visor y Descarga de Capas SIGPAC Andalucía (incluye capas de Zonas Vulnerables a Nitratos):**  
  https://www.juntadeandalucia.es/organismos/agriculturapescaaguaydesarrollorul/servicios/sigpac.html
* **Documento de Acompañamiento al Transporte (DAT) Andalucía:**  
  https://www.juntadeandalucia.es/organismos/agriculturapescaaguaydesarrollorul/areas/agricultura/sanidad-vegetal/paginas/dat.html

### Normativa Europea (EUR-Lex)
* **Reglamento de Ejecución (UE) 2023/564 (Formato electrónico de registros fitosanitarios desde 2026):**  
  https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32023R0564
* **Reglamento (CE) 178/2002 (Legislación Alimentaria y Trazabilidad):**  
  https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32002R0178

---

## 5. Instrucciones Operativas para el Agente IA (Antigravity IDE)

Al generar código, documentación técnica, modelos de base de datos o tests para este proyecto, sigue estrictamente estas directrices:

1. **Multi-tenancy / Multi-entidad:** Nunca asumas un único titular. Toda tabla transaccional (`tratamientos`, `fertilizaciones`, `riegos`, `cosechas`, `recetas`) debe estar aislada y referenciada a una `Entidad_Titular` (NIF/CIF) y a una `Explotacion_REA`.
2. **Inmutabilidad y Auditoría:** Los registros legales del cuaderno de campo no deben borrarse físicamente (`hard delete`). Implementa borrado lógico (`soft delete`) y una tabla de `audit_log` (quién creó, modificó o anuló un registro y cuándo), ya que las inspecciones de Sanidad Vegetal y PAC exigen historial de cambios durante al menos **3 años**.
3. **Desacoplamiento de Catálogos:** Los catálogos del MAPA (fitosanitarios, cultivos SIEX, plagas) cambian mensualmente. Modélalos como tablas maestras con vigencia temporal (`fecha_alta`, `fecha_baja`, `estado_autorizacion`) para evitar romper la integridad referencial de campañas pasadas cuando un producto fitosanitario sea retirado del mercado.
4. **Preparación para Interoperabilidad (Exportador):** Estructura los DTOs/Interfaces de salida siguiendo la nomenclatura oficial del diccionario de datos del **SIEX/SGA**, permitiendo generar fácilmente tanto informes legibles en PDF para auditorías (GlobalG.A.P., Producción Integrada, Ecológico) como ficheros estructurados (XML/JSON) exigidos por la normativa europea desde 2026.
5. **Validaciones Preventivas vs. Bloqueantes:**
   * *Bloqueantes:* Cosechar dentro del plazo de seguridad; aplicar un producto no autorizado para el cultivo; aplicador sin carné ROPO vigente; superar dosis máxima legal.
   * *Preventivas (Warnings):* Aviso de proximidad de plazo de 30 días para anotar labor; aviso de superación de umbral recomendado de nitrógeno en zona no vulnerable.