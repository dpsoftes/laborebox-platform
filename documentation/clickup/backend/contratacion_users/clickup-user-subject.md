## **TAREA: REGLAS DE NEGOCIO Y SINCRONIZACIÓN EN BACKEND ENTRE CONTRATO, SUJETO (EMPLEADO) Y USUARIO**

**Descripción General:**
Definir e implementar en backend las reglas de negocio, validaciones y automatizaciones asociadas a la vinculación entre un Sujeto (`subjects`), su Contrato laboral (`contracts`) y su Cuenta de Usuario (`users`) con motivo del permiso de acceso a la aplicación móvil (`has_app_access`), incluyendo políticas de ciclo de vida, login y propagación reactiva de cambios en el correo electrónico.

---

## **SUBTAREA 1: CICLO DE VIDA DE ACCESO MÓVIL SEGÚN ESTADO DEL CONTRATO (`has_app_access` / `is_active`)**

**Objetivo:** Sincronizar automáticamente el estado activo (`users.is_active`) de la cuenta de usuario vinculada al sujeto en función de la opción de acceso móvil y la vigencia del contrato.

### **Reglas de Negocio:**
1. **Activación de acceso:**
   - Si se guarda o actualiza un contrato con `has_app_access = 1` y el contrato está activo (`is_active = 1` y `termination_date IS NULL` o futura):
     - Si el sujeto ya tiene un usuario vinculado (`users.subject_id = contracts.subject_id`): se fuerza `users.is_active = 1`.
2. **Desactivación de acceso:**
   - Si se desmarca `has_app_access = 0`, o bien el contrato se da de baja / finaliza (`is_active = 0` o `termination_date <= CURRENT_DATE`):
     - Si el sujeto tiene un usuario vinculado: se actualiza `users.is_active = 0` (revocando de inmediato la capacidad de autenticación o refresco de token en la app).

### **Consultas SQL Puras de Referencia:**

```sql
-- 1. Activar usuario del sujeto al conceder acceso en contrato activo
UPDATE `users` u
JOIN `contracts` c ON c.subject_id = u.subject_id
SET u.is_active = 1,
    u.updated_at = CURRENT_TIMESTAMP
WHERE c.id = :contract_id
  AND c.has_app_access = 1
  AND c.is_active = 1
  AND (c.termination_date IS NULL OR c.termination_date > CURRENT_DATE);

-- 2. Desactivar usuario al revocar acceso o dar de baja el contrato
UPDATE `users` u
JOIN `contracts` c ON c.subject_id = u.subject_id
SET u.is_active = 0,
    u.updated_at = CURRENT_TIMESTAMP
WHERE c.id = :contract_id
  AND (c.has_app_access = 0 OR c.is_active = 0 OR (c.termination_date IS NOT NULL AND c.termination_date <= CURRENT_DATE));
```

---

## **SUBTAREA 2: ALTA DE CONTRATO CON ACCESO MÓVIL Y CREACIÓN AUTOMÁTICA DE USUARIO**

**Objetivo:** Al registrar un contrato nuevo con la casilla de acceso móvil marcada (`has_app_access = 1`), verificar la existencia del usuario y, si no existe, crearlo automáticamente y disparar el correo de bienvenida.

### **Flujo en Backend:**
1. Al crear el contrato (`POST /api/contracts`):
   - Si `has_app_access == true`:
     - Comprobar si existe usuario vinculado mediante `users.subject_id = :subject_id` (o alternativamente por `users.email = subjects.email`).
     - **Caso A (Usuario ya existe):**
       - Si no tenía `subject_id`, asignarlo (`users.subject_id = :subject_id`).
       - Asegurar `users.is_active = 1` y `users.environment_access IN ('APP', 'CMS_APP')`.
     - **Caso B (Usuario no existe):**
       - Crear automáticamente el registro en `users` vinculándolo al `subject_id`:
         - `name`: `subjects.tax_name` (o desglose de nombre/apellidos).
         - `email`: `subjects.email`.
         - `password_hash`: Generación segura de clave inicial o token temporal de bienvenida.
         - `environment_access`: `'APP'` (o rol asignado según configuración de puesto).
         - `subject_id`: `contracts.subject_id`.
         - `is_active`: `1`.
       - **Disparo de Evento / Notificación:** Emitir email transaccional al empleado con sus credenciales de acceso a la App e instrucciones de descarga/inicio de sesión.

### **Consulta SQL Pura de Creación (si no existe):**
```sql
INSERT INTO `users` (
  `subject_id`,
  `name`,
  `last_names`,
  `email`,
  `password_hash`,
  `environment_access`,
  `is_active`,
  `language`,
  `created_at`,
  `updated_at`
)
SELECT 
  s.id AS subject_id,
  s.tax_name AS name,
  '' AS last_names,
  s.email,
  :generated_password_hash,
  'APP',
  1,
  'es',
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM `subjects` s
WHERE s.id = :subject_id
  AND NOT EXISTS (
    SELECT 1 FROM `users` u WHERE u.subject_id = s.id OR u.email = s.email
  );
```

---

## **SUBTAREA 3: VALIDACIÓN EN LOGIN DE USUARIOS ASOCIADOS A EMPLEADOS**

**Objetivo:** Garantizar en el endpoint de autenticación (`POST /api/auth/login`) que cualquier usuario con rol o perfil de empleado tenga contrato en vigor para poder iniciar sesión en la aplicación.

### **Reglas de Validación en Login:**
1. Tras comprobar credenciales (`email` + `password_hash`) y estado activo de la cuenta (`users.is_active = 1`):
2. **Si el usuario está vinculado a un sujeto (`users.subject_id IS NOT NULL`):**
   - Comprobar si el sujeto tiene rol de empleado (`EMPLOYEE` en `subject_roles` o existencia en `employee_profiles`).
   - En caso afirmativo, validar que existe **al menos un contrato activo** que cumpla:
     - `contracts.subject_id = users.subject_id`
     - `contracts.is_active = 1`
     - `contracts.has_app_access = 1`
     - `contracts.start_date <= CURRENT_DATE`
     - `(contracts.termination_date IS NULL OR contracts.termination_date > CURRENT_DATE)`
3. **Respuesta en caso de incumplimiento:**
   - Si no cumple las condiciones de contrato, rechazar la autenticación con error estructurado (HTTP 403 Forbidden):
     - `code`: `CONTRACT_INACTIVE_OR_NO_APP_ACCESS`
     - `message`: *"El acceso está deshabilitado: no dispone de un contrato laboral activo con permiso a la aplicación móvil."*

### **Consulta SQL Pura de Verificación en Login:**
```sql
SELECT 
    u.id AS user_id,
    u.email,
    u.is_active AS user_active,
    s.id AS subject_id,
    c.id AS active_contract_id,
    c.has_app_access,
    c.is_active AS contract_active
FROM `users` u
LEFT JOIN `subjects` s ON u.subject_id = s.id
LEFT JOIN `subject_roles` sr ON sr.subject_id = s.id AND sr.role = 'EMPLOYEE'
LEFT JOIN `contracts` c ON c.subject_id = s.id 
    AND c.is_active = 1 
    AND c.has_app_access = 1
    AND c.start_date <= CURRENT_DATE
    AND (c.termination_date IS NULL OR c.termination_date > CURRENT_DATE)
WHERE u.email = :email
  AND u.is_active = 1;
```

---

## **SUBTAREA 4: PROPAGACIÓN DE CAMBIO DE EMAIL DE SUJETO A USUARIO Y NOTIFICACIÓN**

**Objetivo:** Mantener sincronizado el correo de acceso a la aplicación cuando se edite el correo del sujeto, y advertir al usuario en su nueva dirección de correo del cambio de credencial.

### **Reglas de Negocio:**
1. Al actualizar un sujeto (`PATCH /api/subjects/{id}`):
   - Si se detecta cambio en el campo `subjects.email` (`email_nuevo != email_anterior`):
     - Buscar si el sujeto tiene usuario vinculado (`users.subject_id = subjects.id`).
     - Si existe usuario vinculado:
       - Actualizar `users.email = email_nuevo`.
       - Invalidar tokens activos de sesión / refresh tokens asociados a ese usuario para forzar reautenticación con el nuevo dato.
       - Disparar envío de correo transaccional **al nuevo email**, notificando:
         - Que la dirección de acceso a LaboreBox ha sido actualizada.
         - Que el correo anterior (`email_anterior`) deja de ser válido como credencial.
         - Enlace o recordatorio para iniciar sesión con la nueva dirección.

### **Consulta SQL Pura de Sincronización:**
```sql
UPDATE `users` u
SET 
  u.email = :new_email,
  u.updated_at = CURRENT_TIMESTAMP
WHERE u.subject_id = :subject_id;
```

---

## **CRITERIOS DE ACEPTACIÓN**
1. **Consistencia de Estado:** Un usuario vinculado a un empleado nunca puede mantenerse activo si su contrato carece de `has_app_access` o ha finalizado.
2. **Creación Automática Transparente:** La contratación con acceso móvil genera el usuario sin requerir pasos manuales adicionales en la pantalla de gestión de usuarios.
3. **Seguridad en Login:** Empleados con contrato terminado o sin permiso ven bloqueado el acceso en el login con mensaje explícito descriptivo.
4. **Sincronización de Correo y Trazabilidad:** Cualquier cambio de email en el sujeto impacta de inmediato en `users.email` y emite la notificación transaccional al nuevo buzón.

