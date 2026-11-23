---
description: Índice del Análisis Funcional de LaboreBox CMS - Actualizado con BLUUMI_LABOREBOX_CRM_2025_V2
---

# Índice de Análisis Funcional - LaboreBox

Este documento sirve como guía central para el Análisis Funcional (AF) de la plataforma LaboreBox CMS. La documentación está dividida en secciones lógicas para facilitar su consulta y mantenimiento.

> [!IMPORTANT]
> **Cambio de nomenclatura global (V2):** El término **"Sociedad"** ha sido reemplazado por **"Ente Administrativo"** en toda la aplicación y documentación.

##
### 1. [Introducción y Acceso](./01_introduccion_acceso.md)
- Visión general del sistema CMS y estructura de módulos.
- Pantallas de Autenticación (Login, Recuperación).
- Estructura del Tablero Principal (Dashboard).

### 2. [Gestión de Sujetos y Empleados](./02_sujetos_empleados.md)
- Definición de "Sujeto" y roles múltiples.
- Ficha detallada de Empleados.
- Contratos laborales: Tipo, Suspensión, Actividad y Tipo I/G dinámicos.
- Gestión de horas, tarifas y documentación.

### 3. [Proveedores y Clientes](./03_sujetos_proveedores_clientes.md)
- Gestión de Proveedores: Servicios, histórico de documentos y tarifas.
- Gestión de Clientes: Tarifas comerciales por cultivo (Almendro, Olivar Aceite, Olivar Mesa, Cereal).

### 4. [Entidades Administrativas y Proyectos](./04_entidades_proyectos.md)
- Entes Administrativos (antes "Sociedades").
- Flujo secuencial de creación de Proyectos (7 etapas: Zona de actuación → Tareas).
- Documentos del Ente Administrativo.

### 5. [Fincas y Cartografía SIGPAC](./05_fincas_sigpac_campos.md)
- Gestión de Fincas y Parcelas.
- Integración con SIGPAC (España/Portugal).
- Capas de Cultivo y Riego (dibujo sobre mapa).

### 6. [Activos](./06_campanas_activos.md)
- Activos Fijos (de Entes Administrativos) vs Activos Eventuales (de Proveedores).
- Datos contables y de amortización para activos fijos.
- Seguros y trazabilidad.

### 7. [Almacenes y Depósitos](./07_almacenes_depositos.md)
- Gestión de Stock en Almacenes (Fitosanitarios, herramientas, etc.) con universo de productos.
- Depósitos de Gasoil, Agua y Fertilizantes.
- Trazabilidad de movimientos y albaranes.

### 8. [Tareas y Cuadrillas](./08_tareas_cuadrillas.md)
- Clasificación de Tareas (G1 a G9) con grupos y subtareas.
- Tarea 706 (ir a otra explotación / gestión via incidencia o albarán).
- Configuración global de tareas vs configuración por proyecto.
- Gestión de Cuadrillas, Manijeros y asignación de personal.

### 9. [Tickets: Almendra y Aceituna](./09_tickets_almendra_aceituna.md)
- Acceso global a tickets de todos los proyectos.
- Flujo de creación, análisis posterior y edición.
- Parámetros técnicos de tickets para Almendra (calibres, servicios de industria).
- Tickets de Aceituna (Mesa y Aceite): campos, cálculos y liquidación.

### 10. [Tickets: Cereal, Oleaginosas, Cítricos, Frutales y Liquidaciones](./10_tickets_cereal_otros_liquidaciones.md)
- Tickets de Cereal (Trigo, Cebada, Triticale, Garbanzo, Avena).
- Oleaginosas, Cítricos/Subtropicales y Frutales de hueso.
- Proceso completo de Liquidación de tickets con acierto de precio.
- Módulo "Liquidaciones Realizadas" con detalle y modificación.

### 11. [Albaranes, Facturas, Incidencias y Roles](./11_facturas_incidencias_admin.md)
- Tramitación de Albaranes técnicos (cabecera, mercancía, flujo completo).
- Flujo de creación de Facturas a proveedores (Drag & Drop, asociación albaranes).
- Gestión de Incidencias con coste asociado.
- Tabla completa de Roles U1-U7 (permisos CMS y App).

### 12. [Administración, Configuración Global y PYG](./12_pyg_configuracion_global.md)
- Gestión de Usuarios y sistema piramidal de roles.
- Catálogo Global de Tareas.
- Cuaderno de Campo (Normativa Junta de Andalucía, pendiente de definición).
- Módulo PYG: estructura de ingresos/gastos, dimensiones y cálculo automático.

### 13. [Alta Masiva de Empleados Externos](./13_alta_empleados_externos.md)
- Landing Page para ETTs y registro de personal temporal.
- Flujo de validación por administrador.

---
> [!NOTE]
> Cada documento mantiene un límite aproximado de 11.000 caracteres para asegurar su legibilidad y compatibilidad con las herramientas de análisis.
> Última actualización: Basado en documento **BLUUMI_LABOREBOX_CRM_2025_V2**.
