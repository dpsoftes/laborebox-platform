# Especificación de Tareas ClickUp — Files: Modificación de custom_type como Enum y Campos Opcionales

**Espacio / Lista ClickUp Target:** `Laborebox/Projects/API` (`list_id: 901508221359`)  
**Tarea ClickUp:** [files, modificación ampo custom_type como enum y campos opcionales](https://app.clickup.com/t/9015825723/86cb32dua)

---

# 👑 TAREA PRINCIPAL

## **Título de la Tarea:**
`files, modificación ampo custom_type como enum y campos opcionales`

## **Descripción General**

El campo `custom_type` debe ser un enum para forzar el tipo de documento de referencia para saber qué documento se está mostrando, un DNI, un CIF, un contrato, etc., para lo cual se necesitan realizar las dos tareas adjuntas (Base de Datos y API).

En la creación, en el método `POST /api/files/upload`, los campos `owner_type` y `owner_id` no deben ser obligatorios.

> ### ⚠️ **ATENCIÓN:**
> En la creación de cualquier tabla que tenga referencia a un file, será en ese momento donde se asignará de forma automática el `owner_type` (tabla que tiene la referencia original) y el `owner_id` (el ID del registro donde se encuentra la referencia).

---

## **Contrato del Enum FileCustomType (13 Valores)**

| **Valor Enum** | **Descripción / Documento de Referencia** |
| :--- | :--- |
| `DNI` | Documento Nacional de Identidad |
| `CIF` | Código de Identificación Fiscal |
| `NIE` | Número de Identificación de Extranjero |
| `036` | Modelo 036 / 037 de declaración censal |
| `TA6` | Documento TA.6 de la Seguridad Social |
| `TA2` | Documento TA.2 de la Seguridad Social |
| `RLC` | Recibo de Liquidación de Cotizaciones |
| `RNT` | Relación Nominal de Trabajadores |
| `CONTRACT` | Contrato comercial / empresa / ente |
| `CONTRACT_WORKER` | Contrato laboral del trabajador |
| `LOGO` | Logotipo de empresa / entidad |
| `PHOTO` | Fotografía general / adjunta |
| `AVATAR` | Fotografía de perfil de usuario |

---

# 🔹 SUBTAREAS

---

### 📌 Subtarea 1: Migración de Base de Datos (BD)

**Nombre de la Subtarea:**  
`BD: Migración ALTER TABLE en files para restringir/validar custom_type con Enum FileCustomType`  
**Tarea ClickUp:** [Migración ALTER TABLE en files para restringir custom_type con Enum FileCustomType](https://app.clickup.com/t/9015825723/86cb32enm)

## **Modificación de Columna Existente: files.custom_type**

La tabla `files` y el modelo `File` ya existen en el sistema. Se requiere actualizar la columna existente `custom_type` (actualmente `string nullable`).

---

## **Acción en BD / Migración Laravel**

1. **Nueva Migración:** Crear migración en Laravel para alterar la tabla `files`.
2. **Restricción / Enum:** Restringir o validar la columna `custom_type` de la tabla `files` contra los 13 valores del enum `FileCustomType` (`DNI`, `CIF`, `NIE`, `036`, `TA6`, `TA2`, `RLC`, `RNT`, `CONTRACT`, `CONTRACT_WORKER`, `LOGO`, `PHOTO`, `AVATAR`).
3. **Índice:** Crear/asegurar el índice `idx_files_custom_type` sobre la columna `custom_type`.

---

### 📌 Subtarea 2: Modificación de API / Endpoint (Backend)

**Nombre de la Subtarea:**  
`API: Convertir custom_type en Enum (FileCustomType) en /api/files/upload`

## **Actualización de API: Enum FileCustomType para custom_type**

En el endpoint `POST /api/files/upload`, el campo opcional `custom_type` pasa de ser un `string` libre a estar validado contra el **Enum estricto (`FileCustomType`)**.

Asimismo, en este método `POST`, los campos `owner_type` y `owner_id` pasan a ser **opcionales / no obligatorios** para permitir la subida previa desacoplada del archivo antes de persistir la entidad propietaria que lo referencia.

---

## **Cambios Requeridos en Backend (`api_2026`)**

1. **Enum PHP:** Crear la clase enum `App\Files\File\Enums\FileCustomType` con los 13 valores.
2. **Validación FormRequest (`FileUploadRequest.php`):**
   ```php
   'custom_type' => ['nullable', 'string', Rule::in(array_column(FileCustomType::cases(), 'value'))],
   'owner_type'  => ['sometimes', 'nullable', 'string', Rule::in(array_column(FileOwnerType::cases(), 'value'))],
   'owner_id'    => ['sometimes', 'nullable', 'integer', 'min:1'],
   ```
3. **Contrato OpenAPI:** Actualizar la especificación en `swagger.yml` y `docs/openapi.yaml` reflejando el enum `FileCustomType` y la opcionalidad de los campos.
