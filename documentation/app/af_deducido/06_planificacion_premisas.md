# 06. Planificación y Premisas

## 9. Planificación

La planificación definitiva del desarrollo deberá cerrarse una vez validado el alcance completo de todos los roles, así como las reglas de negocio asociadas a campañas, parcelas, tratamientos, tareas, depósitos e incidencias.

Para los roles Operario, Encargado y Técnico, se recomienda organizar el desarrollo por **módulos y flujos funcionales**: navegación base y mapa, proyectos, tareas, recetas, tratamientos, depósitos/stock, incidencias, muestras, validaciones, riegos, muestreos, cuadrillas, trabajador y ajustes/perfil. Cada bloque deberá pasar por validación funcional y pruebas en dispositivo móvil.

---

## 10. Premisas

Aspectos que condicionan el alcance y que quedan pendientes de validación antes del desarrollo.

- El análisis parte de las capturas facilitadas y puede requerir ajustes durante la validación con usuarios finales.
- Los textos, nombres de campos y estados podrán adaptarse a la terminología definitiva del cliente.
- La disponibilidad de mapas, parcelas y centros de coste dependerá de la carga previa de datos geográficos.
- La gestión de permisos y visibilidad deberá coordinarse con el diseño funcional del resto de roles.
- La operativa offline, sincronización de datos, notificaciones y lógica de validación no se consideran cerradas en esta versión salvo que se especifique en fases posteriores.
- Los flujos con proveedores, albaranes y documentos requieren validación adicional de permisos, tratamiento de datos y origen de la información.
- El reconocimiento facial implica tratamiento de datos biométricos y deberá validarse expresamente a nivel legal, permisos, consentimiento, conservación de datos y medidas de seguridad antes del desarrollo.
- Las reglas de estados de tratamiento, validación, stock y cuadrillas deberán confirmarse a bajo nivel antes del desarrollo.
- La validación legal de recetas requiere confirmar origen normativo, reglas de cálculo, criterios de compatibilidad y responsabilidad del envío con advertencia.
- Los módulos técnicos de Incidencias y Muestras, así como el flujo de Tratamientos dentro de Tareas, están visibles en navegación, pero requieren detalle adicional si su comportamiento difiere del resto de roles.

> [!IMPORTANT]
> Ninguna de estas premisas debe darse por cerrada sin confirmación explícita. Ver también los pendientes señalados en [Rol Operario](./02_rol_operario.md#36-incidencias-y-reporte-de-partes) y [Rol Técnico](./04_rol_tecnico.md#58-incidencias-muestras-y-tratamientos).
