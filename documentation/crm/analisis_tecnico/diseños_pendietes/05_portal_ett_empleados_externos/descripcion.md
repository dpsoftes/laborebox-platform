# 05. Portal ETT (`U7`) y Bandeja de Validación Admin (`U1`/`U2`)

- **Rutas funcionales:**
  - **Entorno ETT (Rol `U7`):** `Login CRM → Mis Trabajadores Externos (/onboarding)` *(aislado por `provider_subject_id`)*
  - **Validación Admin (Roles `U1` / `U2`):** `Dashboard (Notificación pendientes) → Bandeja Validación ETT (/onboarding)`
- **Alcance funcional:** `AF 13` (`13_alta_empleados_externos.md`) · `AF 11` (`11_facturas_incidencias_admin.md` — Roles `U1`, `U2`, `U7`)

> **Terminología obligatoria (`AF 13`):** Usar siempre **Externo** (nunca "Temporal").  
> **Regla bloqueante confirmada:** Ningún trabajador cargado por la ETT (individual o por Excel) es asignable a cuadrillas ni operativo en la App hasta que **`U1` (Superadministrador)** o **`U2` (Administrador Parcial del proyecto)** lo **apruebe**.

---

## 1. Flujo Completo Paso a Paso (End-to-End)

1. **Acceso e identificación (`U7`):** La ETT inicia sesión en `/login` con sus credenciales. El backend resuelve su `provider_subject_id` desde `users.subject_id` y abre un entorno aislado mostrando solo sus trabajadores externos y los proyectos activos en `project_providers`.
2. **Carga por la ETT (2 vías):**
   - **Vía A — Alta / Edición Individual (Ficha en 2 pestañas):**
     - Pulsa `+ Alta individual` o `Ver / Editar` sobre una fila.
     - **Tab 1 (`Datos generales y Documentación`):** completa `Nombre *`, `Apellidos *`, `DNI/NIE/Pasaporte *` *(si el DNI ya existe en el sistema, avisa y reutiliza el sujeto sin duplicarlo — Merge & Attach)*, `Teléfono`, `Email`, `Foto de rostro (JPG/PNG)` y `Certificado PRL (PDF)`. Si falta PRL o foto, muestra alerta **`Documentación incompleta`**, pero permite enviar.
     - **Tab 2 (`Contrato Externo`):** selecciona `Proyecto *` (solo sus proyectos), `Puesto *`, `Horas semanales *`, `Fecha inicio *`, `Fecha fin prevista` *(opcional)* y `PDF contrato`. Consulta también el **Histórico de contratos** con esa ETT.
   - **Vía B — Importación Masiva (Wizard 3 pasos):**
     - **Paso 1:** descarga la plantilla `.xlsx`, sube su Excel/CSV y opcionalmente un `.zip` con fotos/PRL nombrados por DNI (`<DNI>_foto.jpg`, `<DNI>_prl.pdf`).
     - **Paso 2:** revisa la validación fila a fila por semáforo: 🟢 Válida, 🔵 DNI existente (crea solo contrato), 🟠 Aviso (falta PRL/foto → `Documentación incompleta`), 🔴 Error bloqueante (DNI inválido/duplicado/proyecto no autorizado → editable o excluible).
     - **Paso 3:** confirma el lote válido (`Pendiente de Revisión`), disparando **una única notificación agrupada** al Dashboard de `U1`/`U2`.
3. **Validación en CMS (`U1` / `U2`):**
   - `U1`/`U2` ve el aviso en Dashboard y abre `/onboarding`.
   - Revisa foto, PRL y datos del contrato (individual o en lote), **asigna los campos internos ocultos a la ETT** (**`Ente Administrativo`** y **`Cuenta PyG`**) y decide:
     - **`Aprobar`:** activa `Subject` (`EMPLOYEE`) + `Contract` (`EXTERNAL` / `ETT`), quedando operativo para asignarse a cuadrillas.
     - **`Rechazar`:** exige **motivo obligatorio** y devuelve el registro a la ETT.
4. **Subsanación por la ETT:** Si fue rechazado, la ETT ve el motivo en su listado, pulsa **`Corregir y reenviar`**, ajusta los datos/documentos en la ficha individual y reenvía a `Pendiente de Revisión`.

---

## 2. Estados, Documentación y Campos Ocultos

| Estado | Operativo en cuadrillas | Quién actúa | Regla UX |
| :--- | :---: | :--- | :--- |
| **`Pendiente de Revisión`** | ❌ | `U1` / `U2` | Estado inicial tras enviar alta individual o lote Excel |
| **`Aprobado / Operativo`** | ✅ | Admin / Cuadrillas | Asignable en `Proyecto → Cuadrillas` y visible en App |
| **`Rechazado`** | ❌ | `U7` (ETT) | Muestra motivo obligatorio; botón destacado `Corregir y reenviar` |

- **Flag transversal `Documentación incompleta`:** Se activa automáticamente si falta Certificado PRL (PDF) o Foto, sin bloquear el envío (`AF 13`).
- **Campos protegidos ocultos a `U7`:** `contract_type = EXTERNAL`, `relationship_type = ETT`, `provider_subject_id`, `Ente Administrativo` (`entity_subject_id`), `Cuenta PyG` (`pyg_account`) y tarifas de `project_provider_rates`.

---

## 3. Repercusión en Otros Procesos
- **Proyecto → Cuadrillas:** Solo los externos en estado `Aprobado / Operativo` aparecen disponibles para asignar a cuadrillas.
- **PYG Global y Tarifas:** Heredan automáticamente el coste/tarifa pactado con la ETT en `Proyecto → Proveedores` (`project_provider_rates`) y la `Cuenta PyG` asignada por `U1`/`U2`.
