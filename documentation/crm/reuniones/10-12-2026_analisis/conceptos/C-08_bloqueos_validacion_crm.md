# C-08. Bloqueos de validación en CRM

## 1. Regla vigente (SSoT)
- El cierre analítico (validación económica) en el CRM queda **bloqueado** en dos supuestos deterministas:
  1. Un parte consume un producto cuyo **albarán de compra aún no tiene precio** introducido en el CRM (no existe PMP calculable).
  2. Un trabajador dado de alta mediante **alta rápida en campo** aún no tiene completados sus **datos contractuales/coste en Personal**.
- En ambos casos, el encargado **sí puede realizar el cierre operativo parcial en la app móvil**; en el CRM se muestra un indicador de pendiente hasta resolver el bloqueo.

## 2. Situaciones y casuísticas
| Situación / Escenario | Regla aplicada | Excepción / Edge case |
| :--- | :--- | :--- |
| Parte con fitosanitario sin precio en albarán | El encargado cierra en app; el CRM impide validar y cerrar económicamente hasta introducir precio en el albarán. | Si hay precio pero proviene de albaranes previos con PMP válido, se valida normalmente. |
| Trabajador de alta rápida sin contrato en RRHH | El encargado pasa lista y cierra parcialmente en app; CRM muestra pendiente y bloquea cierre económico hasta completar Personal. | Evita validar jornadas con coste cero ficticio. |

## 3. Correcciones durante la reunión
- Sin correcciones; José Ramón valida expresamente ambos bloqueos propuestos por Paco `[01:00:11 – 01:05:27]`.

## 4. Trazabilidad y cruces
- **Relacionados:** `[C-01]`, `[C-07]`, `[C-11]`
- **Líneas en transcripción literal (`../Laborebox - Lógica de negocio de diario de cuadrillas y PyG.md`):** L1841–1969 (`1:00:11 – 1:05:11`).
