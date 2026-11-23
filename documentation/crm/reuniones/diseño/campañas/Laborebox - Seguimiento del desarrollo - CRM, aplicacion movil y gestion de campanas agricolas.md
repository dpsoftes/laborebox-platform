# Laborebox | Seguimiento del desarrollo: CRM, aplicación móvil y gestión de campañas agrícolas

**Fecha:** 27 de octubre de 2026 · Reunión online · 11:05 h  
**Asistentes:** Francisco Javier Rodríguez, José Ramón Martín, Iván Castillo Calle y Estanislao Asián.  
**Próxima reunión:** 24 de noviembre de 2026, 11:00 h · revisión de SIEX, móvil y campañas.

---

## 1. Temas tratados y decisiones

* **Activos y proveedores:** Los activos ya guardan datos reales en el CRM. Se acuerda cambiar «fijo/eventual» por «propio/alquiler», mantener los seguros como datos estructurados y registrar la baja del activo sin borrarlo físicamente. Se revisan su vinculación a proyectos y los contratos de personal externo.
* **Contabilidad y sujetos:** Queda por definir cómo asignar la cuenta contable de un proveedor según el ente administrativo. También se revisarán los accesos filtrados a proveedores, clientes y entes para evitar cambios de clasificación no deseados.
* **Catálogo de productos:** Se muestran fitosanitarios, fertilizantes y productos generales. La importación SIEX está desarrollada en backend; falta conectar las consultas con el frontal, que aún emplea datos de prueba.
* **Aplicación móvil:** Se avanza en el funcionamiento offline y la sincronización con el CRM. Se está rehaciendo el motor de mapas. Se priorizan las funciones del encargado y, después, los permisos de operarios y técnicos, así como partes de trabajo y diarios de cuadrilla.
* **Campañas agrícolas:** Se plantea un año agrícola que agrupe subcampañas por cultivo, cada una con sus fechas y parcelas. Se prevé reutilizar parcelas y configuraciones de campañas anteriores. Queda por resolver la coexistencia de campañas activas en distintas parcelas.
* **Almacenes y avisos:** Se revisarán los depósitos conectados, los movimientos de stock y las notificaciones del CRM para trabajos o registros pendientes de validación. La operativa de tickets y pesajes se abordará más adelante.

---

## 2. Pendientes y próximos pasos

| Área | Acción pendiente |
| :--- | :--- |
| **Activos** | Aplicar nueva nomenclatura; revisar fecha de baja, amortización y posible apartado de documentos. |
| **Personal externo** | Eliminar campos que no correspondan en los contratos vinculados a proveedores/ETT. |
| **Contabilidad / sujetos** | Definir cuentas de proveedor por ente administrativo y validar las vistas filtradas. |
| **Productos / SIEX** | Publicar los endpoints y conectar el catálogo a datos reales; revisar actualización y trazabilidad. |
| **Aplicación móvil** | Continuar mapas, modo offline, sincronización y flujos de partes y cuadrillas. |
| **Campañas** | Completar vistas y filtros, herencia de parcelas y reglas de campañas activas simultáneas. |
| **Almacenes / CRM** | Contrastar depósitos conectados y recuperar diseños de notificaciones pendientes de validación. |
| **Pruebas** | Preparar pruebas con responsables y operarios cuando la app esté suficientemente avanzada (objetivo orientativo: enero de 2027). |

