# Acta — Contratos de Trabajadores (Empleados)

**Fecha:** 19 de agosto de 2026
**Participantes:** Francisco Javier Rodriguez, José Ramón Martín, Ivan Castillo Calle, Miriam
**Fuente:** Transcripción "Laborebox - Módulo de creación de proyectos"

---

## Resumen de lo hablado

Dentro del módulo de **Sujetos**, se revisa la parte de **empleados** y sus **contratos**. La información básica del empleado ya está hecha; ahora se trabaja la parte de contratos.

### Concepto
- **Fijo** y **eventual**: ambos son asalariados de la sociedad (no vienen de recursos humanos externos). La diferencia es el tipo de contrato.
- **Fijo**: siempre tiene acceso a la aplicación móvil; por tanto, también es **usuario**.
- **Eventual**: normalmente no tiene aplicación, pero puede pasar a fijo sobre la marcha y recibirla.
- **Externo (ETT)**: es otro tipo distinto, tratado en el acta de proveedores.

### Alta de usuario
- Se marca "dar de alta como usuario". Para dar de alta un usuario **es obligatorio el email**.
- Al guardar, el trabajador recibe un **email de registro** para que él mismo asigne su contraseña. Así se evita dar de alta manualmente al usuario.
- El alta de usuario se decide **por contrato** (un contrato puede tener acceso y el siguiente no).

### Puesto
- El puesto no se define a mano; debe salir de una base oficial de puestos de trabajo (fiscalidad del IRPF / especialidad). El contrato determina los documentos obligatorios de cada puesto.

### Datos maestros (variedades y cultivos)
- Falta una opción de datos maestros: **tipo de cultivo** (aceituna, cereal...), **variedad**, **sistema de cultivo** (secano/regadío), **naturaleza** (productivo/improductivo), **marco de plantación**.
- Todo esto debe venir de una **base de datos oficial** (cuaderno de campo / catálogos SIEX del FEGA), no inventarse.

### Tareas del trabajador
- Se propone mostrar **3 tareas por defecto** + un botón "más tareas" que despliegue el resto (para simplificar la aplicación móvil).
- Alternativa discutida: por defecto todas las tareas y **bloquear** las excepciones.
- Además, se quiere que la app recuerde las tareas más frecuentes / favoritas del propio trabajador.

### Coste y tarifas
- **No existe bruto anual**: los trabajadores cobran por horas.
- Se trabaja con **tarifa por fecha** (coste empresa). El coste = bruto + cargas sociales.
- Las tarifas van por período: "desde fecha X" (abierto) o "desde X hasta Y"; al añadir una nueva, el período anterior se cierra automáticamente el día anterior.

### Control horario
- **Horas por jornada** por defecto: 7h en España, 8h en Portugal.
- El trabajador rellena horas normales y horas extras; con colores (verde/naranja/rojo) según lo fichado.

### Proyecto / sociedad
- Un encargado va **por proyecto** (puede estar en varias fincas del mismo proyecto). La sociedad que lo contrata es siempre una sola exclusiva.

---

## Campos válidos / no válidos

### Válidos
| Campo | Notas |
|-------|-------|
| Tipo de contrato (fijo / eventual) | Determina el resto. |
| Acceso a aplicación móvil (marca) | Fijo: siempre. Eventual: opcional. |
| Email | Obligatorio para alta de usuario. |
| Puesto | De base oficial (IRPF / especialidad). |
| Variedad / tipo de cultivo | De base oficial (SIEX / FEGA). |
| Sistema de cultivo | Secano / regadío. |
| Naturaleza | Productivo / improductivo. |
| Marco de plantación | — |
| Tarifa por fecha | Coste empresa, con inicio (y fin opcional). |
| Horas por jornada | 7h ES / 8h PT por defecto. |
| Horas normales / extras | En el parte de trabajo. |
| Fecha de inicio | Del contrato. |
| Fecha de baja | Del contrato. |

### No válidos / eliminados
| Campo / enfoque | Motivo |
|----------------|--------|
| Bruto anual | No aplica: cobran por horas. |
| Fecha de suspensión | Redundante con fecha de baja (se decide eliminarla; era "banear" al trabajador). |
| Puesto definido manualmente | Debe venir de base oficial, no del criterio de una sola persona. |
| Variedad inventada | Debe usar la nomenclatura oficial (científica) del cuaderno de campo. |

---

## Validaciones que debe haber

- **Email obligatorio** para dar de alta como usuario (sin email no se puede generar el registro).
- **Al dar de alta** → enviar email para que el trabajador asigne su contraseña.
- **Tarifas por período**: al añadir una nueva tarifa con fecha, cerrar automáticamente el período anterior el día previo.
- **Horas por jornada**: umbral por defecto por país (7h ES / 8h PT); a partir de ahí, horas extra.
- **Control horario**: el trabajador debe rellenar el mínimo de horas para que el parte quede en verde; si no, naranja/rojo.
- **Puesto y variedad**: validar contra base de datos oficial.
- **Contrato**: un eventual que pasa a fijo debe darse de baja en el contrato anterior y de alta en el nuevo (misma persona, distintos contratos en distintos períodos).

---

## Circunstancias en las que se solicita al usuario

- **Alta de empleado** → información básica (fecha de nacimiento, nacionalidad, etc.).
- **Tipo de contrato (fijo/eventual)** → condiciona acceso a aplicación.
- **Marcar "dar de alta como usuario"** → exigir email; al guardar, disparar email de registro.
- **Asignar tareas por defecto** → elegir las 3 tareas habituales (o bloquear excepciones).
- **Definir tarifa** → pedir fecha de inicio (y fin opcional).
- **Configurar horas por jornada** → valor por defecto según país.
- **Cambio de eventual a fijo** → nueva alta de contrato con su fecha de inicio y baja del anterior.
