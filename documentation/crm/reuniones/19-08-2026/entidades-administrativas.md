# Acta — Entidades Administrativas (Entes Administrativos)

**Fecha:** 19 de agosto de 2026
**Participantes:** Francisco Javier Rodriguez, José Ramón Martín, Ivan Castillo Calle, Miriam
**Fuente:** Transcripción "Laborebox - Módulo de creación de proyectos"

---

## Resumen de lo hablado

Dentro del módulo de **Sujetos**, el primer tipo implementado es el **ente administrativo**. Ya funciona y permite crear el ente, con peculiaridades según se trate de una persona física o jurídica.

### Concepto
- El ente administrativo representa al dueño de una parcela SISPA, que puede ser:
  - **Persona física** → se valida NIF/NI.
  - **Persona jurídica** (cooperativa, sociedad, etc.) → se valida CIF.
- Es el primer sujeto necesario para el arranque (por eso se implementó primero).
- El módulo de Sujetos tendrá otros tipos: **empleado** y **proveedor**, cada uno con sus documentos.

### Decisiones clave
- **Código interno**: se marca como **obligatorio** (código interno del cliente).
- **Cuenta**: **opcional**.
- **Dirección**: **opcional**.
- **Activo / Inactivo**: estado del ente (pendiente de variar en el diseño).
- **Documentos**: según el tipo de ente; por ejemplo, el ente administrativo debe acreditar que la finca es suya. Los tipos de documento aún se están desarrollando.

---

## Campos válidos / no válidos

### Válidos
| Campo | Notas |
|-------|-------|
| Tipo de ente (físico / jurídico) | Determina qué documento se valida. |
| NIF / NI | Para persona física. |
| CIF | Para persona jurídica. |
| Código interno | Obligatorio. |
| Cuenta | Opcional. |
| Dirección | Opcional. |
| Activo / Inactivo | Estado del ente. |
| Documentos | Según tipo de ente (acreditación de finca, contrato, etc.). |

### No válidos / pendientes
| Campo / enfoque | Notas |
|----------------|-------|
| Documentos genéricos para todos | Los tipos de documento varían por tipo de sujeto (ente, empleado, proveedor). |
| Estado activo/inactivo | Pendiente de variar (aún en revisión). |

---

## Validaciones que debe haber

- **Según tipo de ente**, validar el identificador correspondiente:
  - Persona física → NIF/NI.
  - Persona jurídica → CIF.
- **Código interno obligatorio**: no permitir guardar sin él.
- **Documentos por tipo de sujeto**: el ente administrativo acredita la titularidad de la finca; el empleado tendrá otros (DNI, seguridad social), y el proveedor los suyos.

---

## Circunstancias en las que se solicita al usuario

- **Crear ente administrativo** → seleccionar tipo (físico/jurídico).
- **Según tipo** → pedir NIF/NI (físico) o CIF (jurídico).
- **Guardar** → exigir código interno (obligatorio).
- **Completar ficha** → cuenta (opcional), dirección (opcional), estado activo/inactivo.
- **Adjuntar documentos** → según el tipo de ente.
