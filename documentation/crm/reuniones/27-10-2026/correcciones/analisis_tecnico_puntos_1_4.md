# Propuesta Técnica de Correcciones — Puntos 1 al 4 (Seguimiento 27/10/2026)

**Fecha**: 29 de octubre de 2026  
**Autor**: Arquitectura Frontend / LaboreBox Core  
**Contexto**: Correcciones técnicas y funcionales derivadas del acta de seguimiento del 27/10/2026 ([resumen_seguimiento_27-10-2026.md](../resumen_seguimiento_27-10-2026.md)).  
**Alcance**: Puntos 1 a 4 de la sección de incidencias y errores detectados en reunión.

---

## 1. Principios de Diseño y Restricciones Arquitectónicas

1. **Angular 21 + Signals + ngrx/signals**: Todo el estado reactivo se gobierna mediante Signals (`signal`, `computed`, `patchState`). Prohibido el uso de RxJS innecesario en estado de vista o decoradores antiguos (`@Input()`/`@Output()`).
2. **Separación Estricta**: Código TypeScript, plantillas HTML y hojas de estilo CSS en archivos independientes desacoplados. Uso exclusivo del nuevo control flow (`@if`, `@for`, `@switch`).
3. **Inmutabilidad del Backend (`api_2026`)**: El backend de Laravel está congelado para estas correcciones según la normativa del proyecto (`backend-communication.md`). Todas las soluciones deben ser compatibles al 100% con los esquemas, endpoints y validaciones existentes en `api_2026`.

---

## 2. Punto 1: Terminología de Activos ("Propio" / "Alquiler") y Pantalla Adaptativa

### 2.1. Diagnóstico del Problema
* **Confusión semántica**: Los términos heredados del análisis inicial ("Fijo" y "Eventual") inducen a error con las modalidades laborales de personas (trabajador fijo vs eventual) y no clarifican la titularidad del activo.
* **Modelo acordado**:
  * **Fijo** → **"Propio"**: Activo patrimonial propiedad de un Ente Administrativo vinculado al proyecto.
  * **Eventual** → **"Alquiler"**: Maquinaria o vehículo arrendado perteneciente a un Proveedor.
* **Comportamiento adaptativo**: Al seleccionar "Alquiler", la pantalla debe ocultar campos patrimoniales que no aplican (amortización, años, valor de adquisición, póliza de seguros) y la cuenta de pérdidas y ganancias debe orientarse a arrendamientos (cuenta 621), dejando claro que el precio del uso del activo no reside en la ficha del activo sino en las tarifas por tarea/servicio con el proveedor en el proyecto.

### 2.2. Compatibilidad con Backend (`api_2026`)
En el backend (`api_2026/app/Assets/Asset/Models/Asset.php` y `CreateAssetRequest.php`), la columna en base de datos y la regla de validación son:
```php
'nature' => 'required|in:FIXED,EVENTUAL',
```
**Decisión arquitectónica**: Para no alterar `api_2026`, los valores internos del enum en base de datos y API se mantienen como `'FIXED'` y `'EVENTUAL'`. La transformación semántica se realiza en la capa de traducción (`i18n`) y en la lógica del formulario frontend.

### 2.3. Archivos Afectados
* [es.json](file:///d:/program/node/laborebox/public/assets/i18n/es.json)
* [asset-form-modal.component.ts](file:///d:/program/node/laborebox/src/app/pages/assets/asset-form-modal/asset-form-modal.component.ts)
* [asset-form-modal.component.html](file:///d:/program/node/laborebox/src/app/pages/assets/asset-form-modal/asset-form-modal.component.html)
* [assets-list.component.html](file:///d:/program/node/laborebox/src/app/pages/assets/assets-list.component.html)
* [assets-list.component.css](file:///d:/program/node/laborebox/src/app/pages/assets/assets-list.component.css)

### 2.4. Código y Cambios a Implementar

#### A) Capa de Internacionalización (`public/assets/i18n/es.json`)
```json
{
  "enums": {
    "asset_nature": {
      "fixed": "Propio",
      "eventual": "Alquiler"
    }
  },
  "ASSETS": {
    "FORM": {
      "OWNER_FIXED": "Titular (Ente Administrativo)",
      "OWNER_EVENTUAL": "Proveedor de Alquiler",
      "PYG_ACCOUNT_FIXED": "Cuenta de Activo / Amortización",
      "PYG_ACCOUNT_EVENTUAL": "Cuenta de Arrendamiento (621)"
    }
  }
}
```

#### B) Lógica de Componente (`asset-form-modal.component.ts`)
Reforzar la reactividad en `onNatureChange` para autocompletar la cuenta PyG sugerida (621) cuando se selecciona Alquiler:

```typescript
// src/app/pages/assets/asset-form-modal/asset-form-modal.component.ts

onNatureChange(): void {
  this.request.subject_id.set(null as unknown as number);
  if (this.isFixed()) {
    this.request.residual_value.set(0);
    this.request.estimated_annual_hours.set(800);
    this.request.pyg_account.set('');
  } else {
    // Alquiler: limpiar parámetros de amortización
    this.request.start_date.set(null);
    this.request.amortization_years.set(null);
    this.request.acquisition_value.set(null);
    this.request.residual_value.set(0);
    this.request.estimated_annual_hours.set(0);
    this.request.hourly_amortization_rate.set(null);
    this.includePolicy.set(false);
    // Sugerir cuenta contable 621 (Arrendamientos y cánones)
    if (!this.request.pyg_account()) {
      this.request.pyg_account.set('62100000');
    }
  }
}
```

#### C) Plantilla (`asset-form-modal.component.html`)
Ajustar etiquetas dinámicas según la naturaleza:

```html
<!-- Selector de Titular dinámico -->
<d-input
  [field]="request.subject_id"
  type="select"
  [options]="ownerOptions()"
  searchable
  [label]="isFixed() ? lang.translate('ASSETS.FORM.OWNER_FIXED') : lang.translate('ASSETS.FORM.OWNER_EVENTUAL')"
  required
  id="asset-subject"
/>

<!-- Cuenta Contable PyG adaptada -->
<d-input
  [field]="request.pyg_account"
  [label]="isFixed() ? lang.translate('ASSETS.FORM.PYG_ACCOUNT_FIXED') : lang.translate('ASSETS.FORM.PYG_ACCOUNT_EVENTUAL')"
  [required]="isFixed()"
  id="asset-pyg-account"
/>
```

---

## 3. Punto 2: Tramitación de Baja de Activo con Fecha Efectiva (Reemplazo del Botón "Borrar")

### 3.1. Diagnóstico del Problema
* El botón actual en la tabla (`assets-list.component.html`) muestra un icono de papelera con el texto "Eliminar" (`ASSETS.LIST.DELETE`).
* A nivel de contabilidad y negocio agrícola, los activos **no se borran físicamente**: se dan de baja contable/operativa para preservar el histórico de amortizaciones y partes de trabajo.
* En el backend (`AssetController::destroy`), la implementación real es un soft-deactivate:
  ```php
  $asset->update([
      'is_active' => false,
      'end_date' => now()->toDateString(),
  ]);
  ProjectAsset::query()->where('asset_id', $asset->id)->update(['is_active' => false, 'unassigned_at' => now()]);
  ```
* **Deficiencia detectada**: Establecer automáticamente `now()->toDateString()` impide registrar bajas con fecha retroactiva o programada (necesario para el cierre contable del ejercicio y cálculo de última cuota de amortización).

### 3.2. Solución Arquitectónica
1. **Sustituir el botón de acción en tabla**: Cambiar el botón "Eliminar" por **"Dar de baja"** (icono `event_busy` o `archive`).
2. **Crear Diálogo de Tramitación de Baja**: Modal compacto (`asset-deactivate-modal`) que solicite:
   * **Fecha de baja efectiva**: Campo `date`, obligatorio, inicializado a la fecha de hoy, pero modificable por el gestor.
   * **Motivo/Observaciones de baja** (opcional).
3. **Persistencia**: Invocar `PATCH /api/assets/{id}` enviando `{ is_active: false, end_date: fechaBaja }` en lugar de invocar `DELETE`, asegurando que la fecha seleccionada quede fielmente registrada en la columna `end_date` del activo.

### 3.3. Archivos Afectados
* [assets-list.component.html](file:///d:/program/node/laborebox/src/app/pages/assets/assets-list.component.html)
* [assets-list.component.ts](file:///d:/program/node/laborebox/src/app/pages/assets/assets-list.component.ts)
* `src/app/pages/assets/asset-deactivate-modal/asset-deactivate-modal.component.ts` (Nuevo)
* `src/app/pages/assets/asset-deactivate-modal/asset-deactivate-modal.component.html` (Nuevo)
* `src/app/pages/assets/asset-deactivate-modal/asset-deactivate-modal.component.css` (Nuevo)
* [assets.store.ts](file:///d:/program/node/laborebox/src/app/core/store/assets.store.ts)
* [es.json](file:///d:/program/node/laborebox/public/assets/i18n/es.json)

### 3.4. Código y Cambios a Implementar

#### A) Componente Modal de Baja (`asset-deactivate-modal.component.ts`)
```typescript
import { Component, inject, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DpDialogRef } from '@sharedComponents/dp-dialog/dp-dialog.service';
import { DpFormComponent } from '@sharedComponents/dp-form/dp-form.component';
import { DpInputComponent } from '@sharedComponents/dp-form/dp-input.component';
import { LanguageStore } from '@store/language.store';
import { AssetsStore } from '@store/assets.store';

@Component({
  selector: 'app-asset-deactivate-modal',
  standalone: true,
  imports: [CommonModule, DpFormComponent, DpInputComponent],
  templateUrl: './asset-deactivate-modal.component.html',
  styleUrl: './asset-deactivate-modal.component.css',
})
export class AssetDeactivateModalComponent {
  assetId = input.required<number>();
  assetCode = input.required<string>();
  assetName = input.required<string>();

  private readonly dialogRef = inject(DpDialogRef);
  private readonly store = inject(AssetsStore);
  readonly lang = inject(LanguageStore);

  deactivationDate = signal<string>(new Date().toISOString().split('T')[0]);
  notes = signal<string>('');
  isSubmitting = signal<boolean>(false);

  onClose(): void {
    this.dialogRef.close(false);
  }

  async onConfirm(): Promise<void> {
    if (!this.deactivationDate()) return;
    this.isSubmitting.set(true);

    const ok = await this.store.deactivateAsset(this.assetId(), {
      end_date: this.deactivationDate(),
      notes: this.notes(),
    });

    this.isSubmitting.set(false);
    if (ok) {
      this.dialogRef.close(true);
    }
  }
}
```

#### B) Plantilla del Modal (`asset-deactivate-modal.component.html`)
```html
<div class="dialog-container">
  <div class="dialog-header">
    <h3 class="dialog-title">{{ lang.translate('ASSETS.DEACTIVATE.TITLE') }}</h3>
    <button class="btn-close" (click)="onClose()" [attr.aria-label]="lang.translate('APP.CLOSE')">
      <span class="material-icons">close</span>
    </button>
  </div>

  <div class="dialog-body">
    <p class="deactivate-intro">
      {{ lang.translate('ASSETS.DEACTIVATE.CONFIRM_PROMPT', { code: assetCode(), name: assetName() }) }}
    </p>

    <d-form>
      <d-input
        [field]="deactivationDate"
        type="date"
        [label]="lang.translate('ASSETS.DEACTIVATE.DATE')"
        required
        id="deactivate-date"
      />
      <d-input
        [field]="notes"
        type="textarea"
        [label]="lang.translate('ASSETS.DEACTIVATE.REASON')"
        id="deactivate-notes"
      />
    </d-form>
  </div>

  <div class="dialog-footer">
    <button type="button" class="btn-secondary-custom" (click)="onClose()">
      {{ lang.translate('APP.CANCEL') }}
    </button>
    <button
      type="button"
      class="btn-danger-custom"
      (click)="onConfirm()"
      [disabled]="isSubmitting() || !deactivationDate()"
    >
      {{ lang.translate('ASSETS.DEACTIVATE.CONFIRM_BTN') }}
    </button>
  </div>
</div>
```

#### C) Método en Store (`assets.store.ts`)
```typescript
async deactivateAsset(id: number, payload: { end_date: string; notes?: string }): Promise<boolean> {
  patchState(store, { isLoading: true });
  try {
    const url = buildUrl(EndPoints.assetDetail, { id });
    const success = await api.patch<Asset>({
      url,
      body: {
        is_active: false,
        end_date: payload.end_date,
        notes: payload.notes,
      },
    });

    if (success) {
      patchState(store, {
        globalAssetsList: store.globalAssetsList().map(a =>
          a.id === id ? { ...a, is_active: false, end_date: payload.end_date } : a
        ),
        isLoading: false,
      });
      return true;
    }
    patchState(store, { isLoading: false });
    return false;
  } catch (error) {
    console.error('Error al dar de baja el activo:', error);
    patchState(store, { isLoading: false });
    return false;
  }
}
```

---

## 4. Punto 3: Validación de Edad Legal Mínima en Alta de Personal (>= 16 años)

### 4.1. Diagnóstico del Problema
* El formulario de edición y alta de sujetos (`subject-detail.component.html`) incluye el campo de fecha de nacimiento (`birthDate`) cuando el sujeto dispone del rol de empleado (`SubjectRole.EMPLOYEE`).
* Actualmente no existe ningún validador de fecha máxima, permitiendo seleccionar fechas contemporáneas o de menores de edad.
* **Marco regulatorio**: Conforme al artículo 6 del Estatuto de los Trabajadores en España, la edad mínima legal para trabajar son **16 años**.

### 4.2. Solución Arquitectónica
* El componente compartido `DpInputComponent` ya implementa de forma nativa la validación de fecha máxima mediante el input `[maxValue]`:
  ```typescript
  // dp-input.component.ts: línea 268
  if (max !== undefined && dateVal > new Date(max as string).getTime()) {
    this.setError(t.errors.maxDate.replace('{max}', max));
  }
  ```
* En `SubjectDetailComponent`, incorporar una señal computada que calcule la fecha límite máxima permitida: `hoy - 16 años`.
* Vincular dicha cota superior al campo `birthDate` en la plantilla mediante `[maxValue]="maxLegalBirthDate()"`.

### 4.3. Archivos Afectados
* [subject-detail.component.ts](file:///d:/program/node/laborebox/src/app/pages/subjects/subject-detail/subject-detail.component.ts)
* [subject-detail.component.html](file:///d:/program/node/laborebox/src/app/pages/subjects/subject-detail/subject-detail.component.html)
* [es.json](file:///d:/program/node/laborebox/public/assets/i18n/es.json)

### 4.4. Código y Cambios a Implementar

#### A) Componente (`subject-detail.component.ts`)
```typescript
// src/app/pages/subjects/subject-detail/subject-detail.component.ts

/**
 * Fecha máxima de nacimiento permitida para trabajar legalmente (mínimo 16 años cumplidos).
 * Se recalcula devolviendo formato 'YYYY-MM-DD'.
 */
readonly maxLegalBirthDate = computed<string>(() => {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 16);
  return d.toISOString().split('T')[0];
});
```

#### B) Plantilla (`subject-detail.component.html`)
```html
<!-- Línea 175: Sección de datos personales del sujeto -->
@if (showBirthDate()) {
  <d-input
    [field]="birthDate"
    type="date"
    [label]="lang.translate('SUBJECTS.DETAIL.BIRTH_DATE')"
    [required]="personalDataRequired()"
    [maxValue]="maxLegalBirthDate()"
    id="subject-birth-date"
  />
}
```

---

## 5. Punto 4: Supresión del "Exceso de Burocracia" en Contratos de ETT / Servicios Externos

### 5.1. Diagnóstico del Problema
* En la reunión del 01/10/2026 y ratificado en la del 27/10/2026, se acordó suprimir el desglose de horas diarias y semanales en contratos de personal externo / ETT.
* **Justificación técnica y funcional**:
  * Un trabajador de ETT (`ContractType.EXTERNAL`) opera bajo una relación mercantil entre el Proveedor y el Proyecto.
  * Su facturación en campo se computa por partes de cuadrilla (tarea + tarifa horaria de proveedor o tarifa de rendimiento), no por jornada laboral nominal distribuida de lunes a domingo.
  * Solicitar horas de lunes a domingo y horas semanales para un contrato ETT añade fricción inútil en el formulario de alta.
* **Estado actual en código**: `contract-form.component.html` muestra la sección `SUBJECTS.CONTRACTS.WORKDAY_SECTION` (`monday_hours` a `sunday_hours`) de forma incondicional para todos los tipos de contrato.

### 5.2. Solución Arquitectónica
1. **Condicionar visibilidad en plantilla**: Rodear la sección de jornada (`WORKDAY_SECTION`) con la condición `@if (!isExternal())`.
2. **Sanitización del Payload**: En `ContractFormComponent`, al guardar un contrato de tipo `EXTERNAL`, resetear a `0` las horas de lunes a domingo y `weekly_hours`, evitando enviar datos residuales al backend.

### 5.3. Archivos Afectados
* [contract-form.component.html](file:///d:/program/node/laborebox/src/app/pages/subjects/subject-detail/contracts-tab/contract-form/contract-form.component.html)
* [contract-form.component.ts](file:///d:/program/node/laborebox/src/app/pages/subjects/subject-detail/contracts-tab/contract-form/contract-form.component.ts)

### 5.4. Código y Cambios a Implementar

#### A) Plantilla (`contract-form.component.html`)
```html
<!-- Líneas 164-179: Sección de Jornada Laboral protegida por rol de contrato -->
@if (!isExternal()) {
  <div class="form-section">
    <h4>{{ lang.translate('SUBJECTS.CONTRACTS.WORKDAY_SECTION') }}</h4>
    <div class="daily-hours-panel">
      <span class="daily-hours-title">
        {{ lang.translate('SUBJECTS.CONTRACTS.DAILY_HOURS') }} ({{ contract().weekly_hours() }} h/semana)
      </span>
      <div class="daily-hours-grid">
        <d-input [field]="contract().monday_hours" type="number" [label]="lang.translate('SUBJECTS.CONTRACTS.MONDAY')" id="contract-monday" />
        <d-input [field]="contract().tuesday_hours" type="number" [label]="lang.translate('SUBJECTS.CONTRACTS.TUESDAY')" id="contract-tuesday" />
        <d-input [field]="contract().wednesday_hours" type="number" [label]="lang.translate('SUBJECTS.CONTRACTS.WEDNESDAY')" id="contract-wednesday" />
        <d-input [field]="contract().thursday_hours" type="number" [label]="lang.translate('SUBJECTS.CONTRACTS.THURSDAY')" id="contract-thursday" />
        <d-input [field]="contract().friday_hours" type="number" [label]="lang.translate('SUBJECTS.CONTRACTS.FRIDAY')" id="contract-friday" />
        <d-input [field]="contract().saturday_hours" type="number" [label]="lang.translate('SUBJECTS.CONTRACTS.SATURDAY')" id="contract-saturday" />
        <d-input [field]="contract().sunday_hours" type="number" [label]="lang.translate('SUBJECTS.CONTRACTS.SUNDAY')" id="contract-sunday" />
      </div>
    </div>
  </div>
}
```

#### B) Lógica de Componente (`contract-form.component.ts`)
```typescript
// En el método onSaveClick():
onSaveClick(): void {
  if (this.isExternal()) {
    // Limpieza de exceso de burocracia para ETT
    this.contract().monday_hours.set(0);
    this.contract().tuesday_hours.set(0);
    this.contract().wednesday_hours.set(0);
    this.contract().thursday_hours.set(0);
    this.contract().friday_hours.set(0);
    this.contract().saturday_hours.set(0);
    this.contract().sunday_hours.set(0);
    this.contract().weekly_hours.set(0);
  }

  // Validación estándar del formulario
  if (!this.form()?.validate()) {
    this.popoverService.showError(this.lang.translate('APP.ERRORS.FORM_INVALID'));
    return;
  }

  this.save.emit();
}
```

---

## 6. Matriz de Impacto y Verificación

| Punto | Componente / Archivo | Tipo de Acción | Verificación de Compilación y Comportamiento |
| :--- | :--- | :--- | :--- |
| **1. Terminología Activos** | `public/assets/i18n/es.json`<br>`asset-form-modal.component.ts` | Refactor de literales y preset de cuenta contable | Comprobar que en tabla y selectores figura "Propio" / "Alquiler" y que la cuenta cambia a 621 en Alquiler. |
| **2. Baja de Activos** | `assets-list.component.html`<br>`asset-deactivate-modal.component.ts` | Nuevo componente modal + sustitución de botón delete | Comprobar que no se ejecuta `DELETE /api/assets/{id}`, sino `PATCH` con la fecha seleccionada. |
| **3. Límite Edad (16 años)** | `subject-detail.component.ts`<br>`subject-detail.component.html` | Añadir `[maxValue]` reactivo en `d-input` | Intentar seleccionar una fecha con menos de 16 años y verificar que el formulario bloquea el guardado. |
| **4. Exceso Burocracia ETT** | `contract-form.component.html`<br>`contract-form.component.ts` | Inclusión de guarda `@if (!isExternal())` | Comprobar que al marcar contrato Externo desaparece el panel de horas diarias (L-D). |

---

## 7. Plan de Ejecución Recomendado

1. **Paso 1**: Modificar `public/assets/i18n/es.json` para unificar los términos a "Propio" y "Alquiler".
2. **Paso 2**: Modificar `contract-form.component.html` y `contract-form.component.ts` para aislar las horas diarias de los contratos ETT (Punto 4).
3. **Paso 3**: Incorporar `maxLegalBirthDate` en `subject-detail.component.ts` y vincularlo en la plantilla (Punto 3).
4. **Paso 4**: Implementar el modal de tramitación de baja de activos y reemplazar el botón de borrado en `assets-list.component.html` (Punto 2).
5. **Paso 5**: Compilación estricta del proyecto mediante `ng build` para certificar cero regresiones de tipos.

