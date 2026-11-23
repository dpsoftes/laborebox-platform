## **TAREA: ADICIÓN DEL CAMPO `subject_id` Y RELACIÓN 1 A 1 EN TABLA `users`**

**Descripción General:**
Añadir una columna foránea opcional (`subject_id`) a la tabla `users` para permitir vincular una cuenta de acceso al sistema con su registro correspondiente en la tabla madre de sujetos (`subjects`), manteniendo una relación uno a uno estricta (`1:1`) que asegure que un usuario sólo puede vincularse a un único sujeto y un sujeto no puede asociarse a múltiples cuentas de usuario.

---

## **SUBTAREA 1: ESPECIFICACIÓN DEL CAMPO Y DICCIONARIO DE DATOS**

**Objetivo:** Modificar la tabla `users` añadiendo la columna nullable `subject_id`, su índice de unicidad y la correspondiente restricción de clave foránea hacia `subjects.id`.

| **Campo** | **Tipo MySQL** | **Nulo** | **Default** | **Restricción / Índice** | **Descripción** |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `subject_id` | `INT` / `BIGINT UNSIGNED` | SÍ | `NULL` | `UNIQUE KEY`, `FK -> subjects(id) ON DELETE SET NULL ON UPDATE CASCADE` | Identificador del sujeto administrativo o persona física asociado al usuario |

---

## **SUBTAREA 2: CONSULTAS SQL PURAS (DDL)**

**Objetivo:** Proporcionar los scripts SQL nativos para ejecutar el cambio de esquema y su correspondiente script de rollback (reversión).

### **SQL de Migración (Up)**
```sql
ALTER TABLE `users`
  ADD COLUMN `subject_id` INT NULL DEFAULT NULL AFTER `id`,
  ADD UNIQUE KEY `idx_user_subject` (`subject_id`),
  ADD CONSTRAINT `fk_users_subject` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;
```

### **SQL de Reversión / Rollback (Down)**
```sql
ALTER TABLE `users`
  DROP FOREIGN KEY `fk_users_subject`,
  DROP INDEX `idx_user_subject`,
  DROP COLUMN `subject_id`;
```

---

## **SUBTAREA 3: CONSULTAS SQL DE VERIFICACIÓN Y CONSULTA**

**Objetivo:** Validar la integridad de los datos, la cardinalidad y realizar consultas de comprobación.

### **1. Consulta de Usuario con su Sujeto Asociado (JOIN 1:1)**
```sql
SELECT 
    u.id AS user_id,
    u.name,
    u.last_names,
    u.email,
    u.is_active AS user_active,
    s.id AS subject_id,
    s.person_type,
    s.tax_name,
    s.tax_code,
    s.commercial_name,
    s.phone AS subject_phone
FROM `users` u
LEFT JOIN `subjects` s ON u.subject_id = s.id
WHERE u.id = :user_id;
```

### **2. Consulta de Sujetos que NO tienen Usuario Asociado (Disponibles para vincular)**
```sql
SELECT 
    s.id,
    s.tax_name,
    s.tax_code,
    s.commercial_name,
    s.email
FROM `subjects` s
LEFT JOIN `users` u ON u.subject_id = s.id
WHERE u.id IS NULL
  AND s.is_active = 1;
```

### **3. Verificación de Integridad Referencial y Unicidad**
```sql
-- Comprobar que no existan duplicados antes o después del cambio
SELECT `subject_id`, COUNT(*) AS total
FROM `users`
WHERE `subject_id` IS NOT NULL
GROUP BY `subject_id`
HAVING COUNT(*) > 1;
```

---

## **CRITERIOS DE ACEPTACIÓN**
1. La columna `subject_id` en la tabla `users` admite valores `NULL`.
2. La clave única `idx_user_subject` garantiza a nivel de motor de base de datos que no pueden existir dos usuarios apuntando al mismo `subject_id`.
3. La clave foránea `fk_users_subject` aplica `ON DELETE SET NULL`: si se elimina el registro del sujeto, la cuenta del usuario no se borra, preservando su historial y dejando `subject_id = NULL`.
4. El script de rollback restaura la estructura anterior sin pérdida de otros datos de la tabla `users`.
