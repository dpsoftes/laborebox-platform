# Especificación Técnica: Integración Real de Documentos de Sujetos

**Módulo:** Sujetos (Empleados y Entes Administrativos)
**Ubicación:** `src/app/pages/subjects/subject-detail/documents-tab/`
**Autor:** Senior Software Architect
**Fecha:** Septiembre 2026
**Versión:** 1.1.0 (Actualizado con integración completa de i18n y `FileCustomTypeDescription`)

---

## 1. Introducción y Razones de la Implementación

### 1.1 Contexto Actual

Actualmente, la pestaña de documentos dentro del detalle del sujeto (`DocumentsTabComponent`) opera bajo un modelo **100% simulado (mock en memoria)** a través de funciones semilla locales (`seedEmployeeMandatoryDocuments()`, `seedAdministrativeEntityMandatoryDocuments()`, etc.).

* **Problema:** Los documentos creados o eliminados por el usuario no persisten en base de datos ni en el almacenamiento del servidor; al navegar a otro sujeto, cambiar de ruta o recargar la página, los cambios se pierden por completo.
* **Falsa limitación:** El código indicaba que el backend estaba preparando el endpoint polimórfico, pero tras la auditoría técnica se constata que **el backend `api_2026` ya tiene el módulo de `Files` 100% operativo y listo para producción**.

### 1.2 Objetivos

1. **Persistencia Real:** Conectar la subida y borrado de documentos contra la tabla `files` y el disco público de Laravel Storage.
2. **Visualización Directa:** Permitir al usuario previsualizar/descargar documentos reales mediante sus URLs públicas generadas por el backend.
3. **Internacionalización e Integración de Enums (i18n):** Usar el enumerado oficial [`FileCustomType`](file:///d:/program/node/laborebox/src/app/dtos/core/enums.ts#L202) y su mapa de traducción [`FileCustomTypeDescription`](file:///d:/program/node/laborebox/src/app/dtos/core/enums.ts#L218) con `LanguageStore.translate(...)`, garantizando consistencia multilingüe en español e inglés.
4. **Arquitectura Limpia Angular 21:** Implementar gestión reactiva mediante Signals (`input()`, `output()`, `computed()`) y `@ngrx/signals`.

---

## 2. Endpoints de Backend Involucrados (`api_2026`)

El backend expone un subsistema polimórfico de ficheros (`App\Files\File`) con las siguientes rutas operativas:

| Método          | Endpoint              | Descripción                                                        | FormRequest / Controller                                                |
| ---------------- | --------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| **POST**   | `/api/files/upload` | Sube un archivo en Base64 o DataURI asociándolo a un sujeto        | `FileUploadRequest` ➡️ `FileController::upload`                   |
| **POST**   | `/api/files/list`   | Listado paginado y filtrado de ficheros                             | `ListRequest` ➡️ `ListController::index` (`FileListDefinition`) |
| **GET**    | `/api/files/{id}`   | Obtiene el detalle y la URL pública de un fichero                  | `FileController::show`                                                |
| **DELETE** | `/api/files/{id}`   | Elimina el archivo del almacenamiento físico y de la base de datos | `FileController::destroy`                                             |

---

## 3. Interfaces y Contratos de Comunicación (Envío y Recepción)

### 3.1 Enumerados y Traducciones (i18n)

En [`src/app/dtos/core/enums.ts`](file:///d:/program/node/laborebox/src/app/dtos/core/enums.ts#L202-L232):

```typescript
export enum FileCustomType {
  DNI = 'DNI',
  CIF = 'CIF',
  NIE = 'NIE',
  _036 = '036',
  TA6 = 'TA6',
  TA2 = 'TA2',
  RLC = 'RLC',
  RNT = 'RNT',
  CONTRACT = 'CONTRACT',
  CONTRACT_WORKER = 'CONTRACT_WORKER',
  LOGO = 'LOGO',
  PHOTO = 'PHOTO',
  AVATAR = 'AVATAR',
}

export const FileCustomTypeDescription: Record<FileCustomType, string> = {
  [FileCustomType.DNI]: 'enums.file_custom_type.dni',
  [FileCustomType.CIF]: 'enums.file_custom_type.cif',
  [FileCustomType.NIE]: 'enums.file_custom_type.nie',
  [FileCustomType._036]: 'enums.file_custom_type.form_036',
  [FileCustomType.TA6]: 'enums.file_custom_type.ta6',
  [FileCustomType.TA2]: 'enums.file_custom_type.ta2',
  [FileCustomType.RLC]: 'enums.file_custom_type.rlc',
  [FileCustomType.RNT]: 'enums.file_custom_type.rnt',
  [FileCustomType.CONTRACT]: 'enums.file_custom_type.contract',
  [FileCustomType.CONTRACT_WORKER]: 'enums.file_custom_type.contract_worker',
  [FileCustomType.LOGO]: 'enums.file_custom_type.logo',
  [FileCustomType.PHOTO]: 'enums.file_custom_type.photo',
  [FileCustomType.AVATAR]: 'enums.file_custom_type.avatar',
};
```

Claves en diccionarios [`public/assets/i18n/es.json`](file:///d:/program/node/laborebox/public/assets/i18n/es.json#L81) y `en.json`:

```json
"enums": {
  "file_custom_type": {
    "dni": "Documento Nacional de Identidad",
    "cif": "Código de Identificación Fiscal",
    "nie": "Número de Identificación de Extranjero",
    "form_036": "Modelo 036 / 037 de declaración censal",
    "ta6": "Documento TA.6 de la Seguridad Social",
    "ta2": "Documento TA.2 de la Seguridad Social",
    "rlc": "Recibo de Liquidación de Cotizaciones",
    "rnt": "Relación Nominal de Trabajadores",
    "contract": "Contrato comercial / entidad",
    "contract_worker": "Contrato laboral del trabajador",
    "logo": "Logotipo de empresa / entidad",
    "photo": "Fotografía general / adjunta",
    "avatar": "Fotografía de perfil de usuario"
  }
}
```

---

### 3.2 Contratos JSON

#### A. Subida de Fichero (`POST /api/files/upload`)

* **Payload de Envío (Request Body):**
  ```json
  {
    "owner_type": "subject",
    "owner_id": 125,
    "name": "DNI_Frontal_Juan_Perez.pdf",
    "custom_type": "DNI",
    "file": "data:application/pdf;base64,JVBERi0xLjQKJ..."
  }
  ```
* **Respuesta del Servidor (Response Body):**
  ```json
  {
    "error": false,
    "message": "SUCCESS",
    "data": {
      "id": "9d0a1b2c-3d4e-5f6a-7b8c-9d0e1f2a3b4c",
      "owner_type": "subject",
      "owner_id": 125,
      "name": "DNI_Frontal_Juan_Perez.pdf",
      "extension": "pdf",
      "custom_type": "DNI",
      "mime_type": "application/pdf",
      "size": 245890,
      "url": "http://localhost:8000/storage/files/9d0a1b2c-3d4e-5f6a-7b8c-9d0e1f2a3b4c.pdf",
      "created_at": "2026-09-21T11:30:00.000000Z"
    }
  }
  ```

#### B. Listado de Ficheros por Sujeto (`POST /api/files/list`)

* **Payload de Envío (Request Body):**
  ```json
  {
    "page": 0,
    "pageSize": 100,
    "searchTerm": "",
    "sort": null,
    "filters": {
      "owner_type": "subject",
      "owner_id": 125
    }
  }
  ```

---

## 4. Flujo de Trabajo y Arquitectura de la Solución (Workflow)

```
┌────────────────────────────────────────────────────────────────────────┐
│                          SubjectDetailComponent                        │
│                 Pasa [subjectId]="selectedSubjectId"                   │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                         DocumentsTabComponent                          │
│  1. ngOnInit / effect: loadDocuments(subjectId)                        │
│  2. Computed Signals: mandatoryDocuments() vs optionalDocuments()      │
│  3. Labels automáticas: LanguageStore.translate(Description[customType])│
└──────────────┬──────────────────────────────────────────┬──────────────┘
               │                                          │
               ▼                                          ▼
┌──────────────────────────────┐          ┌──────────────────────────────┐
│  Modal Alta (Drag & Drop)    │          │  Tabla de Documentos         │
│  - FileReader ➡️ Base64      │          │  - Botón Ver (window.open)   │
│  - FileUploadRequest         │          │  - Botón Borrar (DELETE API) │
│  - SubjectsStore.uploadDoc   │          │  - Badge de Tipo i18n        │
└──────────────────────────────┘          └──────────────────────────────┘
```

---

## 5. DTOs y EntitySignals Implicados

### 5.1 `FileUploadRequest` ([`src/app/dtos/files/file-upload-request.ts`](file:///d:/program/node/laborebox/src/app/dtos/files/file-upload-request.ts))

```typescript
export class FileUploadRequest extends BaseDto<FileUploadRequest, FileUploadRequestSignal> {
  owner_type: string = 'subject';
  owner_id?: number | null = null;
  name: string = '';
  custom_type: FileCustomType | string | null = null;
  file: string = ''; // Base64 o DataURI

  constructor(data?: Partial<FileUploadRequest> | FileUploadRequestSignal) {
    super();
    if (data) this.copyFrom(data);
  }
}
```

### 5.2 `FileResponse` ([`src/app/dtos/files/file-response.ts`](file:///d:/program/node/laborebox/src/app/dtos/files/file-response.ts))

```typescript
export class FileResponse extends BaseDto<FileResponse, FileResponseSignal> {
  id: string = '';
  uuid: string = '';
  name: string = '';
  filename: string = '';
  extension: string = '';
  size: number = 0;
  mime_type: string = '';
  url: string = '';
  owner_type: string = '';
  owner_id: number | null = null;
  custom_type: FileCustomType | string | null = null;
  created_at: string = '';

  constructor(data?: Partial<FileResponse> | FileResponseSignal) {
    super();
    if (data) this.copyFrom(data);
    if (this.id && !this.uuid) this.uuid = this.id;
    if (this.uuid && !this.id) this.id = this.uuid;
  }
}
```

---

## 6. Propuesta de Código Completa

### 6.1 Ampliación de `SubjectsStore` ([`src/app/core/store/subjects.store.ts`](file:///d:/program/node/laborebox/src/app/core/store/subjects.store.ts))

```typescript
// Añadir en withMethods de SubjectsStore:

/**
 * Obtiene el listado completo de documentos asociados a un sujeto desde el backend real.
 */
const loadSubjectDocuments = async (subjectId: number): Promise<FileResponse[]> => {
  try {
    const res = await api.postList<FileResponse>(
      { url: EndPoints.filesList, full: true },
      {
        page: 0,
        pageSize: 100,
        searchTerm: '',
        sort: null,
        filters: {
          owner_type: 'subject',
          owner_id: subjectId,
        },
      },
      FileResponse
    );
    return res.data || [];
  } catch (error) {
    console.error('Error cargando documentos del sujeto:', error);
    return [];
  }
};

/**
 * Sube un documento real en Base64 para el sujeto.
 */
const uploadSubjectDocument = async (
  subjectId: number,
  payload: { name: string; base64: string; customType: FileCustomType | string }
): Promise<FileResponse | null> => {
  try {
    const req = new FileUploadRequest({
      owner_type: 'subject',
      owner_id: subjectId,
      name: payload.name,
      custom_type: payload.customType,
      file: payload.base64,
    });

    const res = await api.post<any>({ url: EndPoints.uploadFile, body: req.toDto() });
    const fileData = res?.data ?? res;
    return fileData ? new FileResponse(fileData) : null;
  } catch (error) {
    console.error('Error subiendo documento del sujeto:', error);
    return null;
  }
};

/**
 * Elimina físicamente el documento en backend.
 */
const deleteSubjectDocument = async (fileId: string): Promise<boolean> => {
  try {
    const url = buildUrl(EndPoints.deleteFile, { id: fileId });
    await api.delete({ url });
    return true;
  } catch (error) {
    console.error('Error eliminando documento del sujeto:', error);
    return false;
  }
};
```

---

### 6.2 Componente Pestaña de Documentos (`DocumentsTabComponent`)

#### TypeScript ([`src/app/pages/subjects/subject-detail/documents-tab/documents-tab.component.ts`](file:///d:/program/node/laborebox/src/app/pages/subjects/subject-detail/documents-tab/documents-tab.component.ts))

```typescript
import { Component, inject, input, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DpDialogService } from '@sharedComponents/dp-dialog/dp-dialog.service';
import { DpPopoverService } from '@sharedComponents/dp-dialog/dp-popover/dp-popover.service';
import { LanguageStore } from '@store/language.store';
import { SubjectsStore } from '@store/subjects.store';
import { FileResponse } from '@dtos/files/file-response';
import { FileCustomType, FileCustomTypeDescription } from '@dtos/core/enums';
import { DocumentsTableComponent } from './documents-table/documents-table.component';
import { DocumentFormModalComponent } from './document-form-modal/document-form-modal.component';

export interface DocumentTypeOption {
  value: FileCustomType;
  label: string;
}

export const EMPLOYEE_MANDATORY_ENUMS: FileCustomType[] = [
  FileCustomType.DNI,
  FileCustomType.NIE,
  FileCustomType.TA2,
  FileCustomType.CONTRACT_WORKER,
];

export const ADMINISTRATIVE_ENTITY_MANDATORY_ENUMS: FileCustomType[] = [
  FileCustomType.CIF,
  FileCustomType._036,
  FileCustomType.TA6,
  FileCustomType.RLC,
  FileCustomType.RNT,
];

@Component({
  selector: 'app-documents-tab',
  standalone: true,
  imports: [CommonModule, DocumentsTableComponent],
  templateUrl: './documents-tab.component.html',
  styleUrl: './documents-tab.component.css',
})
export class DocumentsTabComponent implements OnInit {
  subjectId = input.required<number>();
  isEmployee = input<boolean>(false);
  isAdministrativeEntity = input<boolean>(false);

  private readonly subjectsStore = inject(SubjectsStore);
  private readonly dialogService = inject(DpDialogService);
  private readonly popoverService = inject(DpPopoverService);
  readonly lang = inject(LanguageStore);

  documents = signal<FileResponse[]>([]);
  isLoading = signal<boolean>(false);

  // Tipos obligatorios según los roles activos
  mandatoryEnums = computed<FileCustomType[]>(() => [
    ...(this.isEmployee() ? EMPLOYEE_MANDATORY_ENUMS : []),
    ...(this.isAdministrativeEntity() ? ADMINISTRATIVE_ENTITY_MANDATORY_ENUMS : []),
  ]);

  // Catálogo completo con traducciones i18n
  mandatoryCatalog = computed<DocumentTypeOption[]>(() =>
    this.mandatoryEnums().map((type) => ({
      value: type,
      label: this.lang.translate(FileCustomTypeDescription[type]),
    }))
  );

  // Documentos Obligatorios ya subidos
  mandatoryDocuments = computed<FileResponse[]>(() =>
    this.documents().filter((d) =>
      this.mandatoryEnums().includes(d.custom_type as FileCustomType)
    )
  );

  // Documentos Opcionales / Libres
  optionalDocuments = computed<FileResponse[]>(() =>
    this.documents().filter(
      (d) => !this.mandatoryEnums().includes(d.custom_type as FileCustomType)
    )
  );

  // Tipos obligatorios pendientes de subir (evita duplicar el mismo tipo obligatorio)
  availableMandatoryTypes = computed<DocumentTypeOption[]>(() => {
    const existing = new Set(this.mandatoryDocuments().map((d) => d.custom_type));
    return this.mandatoryCatalog().filter((o) => !existing.has(o.value));
  });

  async ngOnInit(): Promise<void> {
    await this.loadDocuments();
  }

  async loadDocuments(): Promise<void> {
    const id = this.subjectId();
    if (!id || id <= 0) return;

    this.isLoading.set(true);
    try {
      const list = await this.subjectsStore.loadSubjectDocuments(id);
      this.documents.set(list);
    } finally {
      this.isLoading.set(false);
    }
  }

  openAddModal(mandatory: boolean): void {
    if (mandatory && this.availableMandatoryTypes().length === 0) {
      this.popoverService.showMessage(this.lang.translate('SUBJECTS.DOCUMENTS.NO_PENDING_MANDATORY_TYPES'));
      return;
    }

    const ref = this.dialogService.open(DocumentFormModalComponent, {
      mandatory,
      documentTypeOptions: mandatory ? this.availableMandatoryTypes() : [],
    });

    ref.onClose$.subscribe(async (result: { name: string; base64: string; customType: FileCustomType | string } | null) => {
      if (!result) return;
      this.isLoading.set(true);
      const res = await this.subjectsStore.uploadSubjectDocument(this.subjectId(), result);
      this.isLoading.set(false);

      if (res) {
        this.popoverService.showSuccess(this.lang.translate('APP.SAVE_SUCCESS'));
        await this.loadDocuments();
      } else {
        this.popoverService.showError(this.lang.translate('APP.ERROR_GENERIC'));
      }
    });
  }

  onView(doc: FileResponse): void {
    if (doc.url) {
      window.open(doc.url, '_blank');
    } else {
      this.popoverService.showError(this.lang.translate('SUBJECTS.DOCUMENTS.VIEW_NOT_AVAILABLE'));
    }
  }

  onDelete(doc: FileResponse): void {
    const confirmRef = this.dialogService.showConfirm(
      this.lang.translate('SUBJECTS.DOCUMENTS.DELETE_CONFIRM_TITLE'),
      this.lang.translate('SUBJECTS.DOCUMENTS.DELETE_CONFIRM_MESSAGE'),
      this.lang.translate('SUBJECTS.LIST.DELETE'),
      this.lang.translate('APP.CANCEL')
    );

    confirmRef.onClose$.subscribe(async (confirmed: boolean) => {
      if (!confirmed) return;
      const fileId = doc.id || doc.uuid;
      const ok = await this.subjectsStore.deleteSubjectDocument(fileId);
      if (ok) {
        this.popoverService.showSuccess(this.lang.translate('SUBJECTS.DOCUMENTS.DELETE_SUCCESS'));
        await this.loadDocuments();
      } else {
        this.popoverService.showError(this.lang.translate('APP.ERROR_GENERIC'));
      }
    });
  }
}
```

#### Template HTML ([`src/app/pages/subjects/subject-detail/documents-tab/documents-tab.component.html`](file:///d:/program/node/laborebox/src/app/pages/subjects/subject-detail/documents-tab/documents-tab.component.html))

```html
<div class="documents-tab-container">
  @if (isEmployee() || isAdministrativeEntity()) {
    <div class="documents-section">
      <app-documents-table
        [title]="lang.translate('SUBJECTS.DOCUMENTS.MANDATORY_TITLE')"
        [documents]="mandatoryDocuments()"
        [showDescription]="false"
        (add)="openAddModal(true)"
        (view)="onView($event)"
        (delete)="onDelete($event)"
      />
    </div>

    <div class="documents-section">
      <app-documents-table
        [title]="lang.translate('SUBJECTS.DOCUMENTS.OPTIONAL_TITLE')"
        [documents]="optionalDocuments()"
        [showDescription]="true"
        (add)="openAddModal(false)"
        (view)="onView($event)"
        (delete)="onDelete($event)"
      />
    </div>
  } @else {
    <div class="documents-empty">
      <p class="empty-state">{{ lang.translate('SUBJECTS.DETAIL.DOCUMENTS_EMPTY') }}</p>
    </div>
  }
</div>
```

---

### 6.3 Modal de Carga con Lectura de Ficheros (`DocumentFormModalComponent`)

#### TypeScript ([`src/app/pages/subjects/subject-detail/documents-tab/document-form-modal/document-form-modal.component.ts`](file:///d:/program/node/laborebox/src/app/pages/subjects/subject-detail/documents-tab/document-form-modal/document-form-modal.component.ts))

```typescript
import { Component, inject, input, signal, viewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DpFormComponent } from '@sharedComponents/dp-form/dp-form.component';
import { DpInputComponent } from '@sharedComponents/dp-form/dp-input.component';
import { DpDialogRef } from '@sharedComponents/dp-dialog/dp-dialog.service';
import { DpPopoverService } from '@sharedComponents/dp-dialog/dp-popover/dp-popover.service';
import { LanguageStore } from '@store/language.store';
import { FileCustomType } from '@dtos/core/enums';
import { DocumentTypeOption } from '../documents-tab.component';

@Component({
  selector: 'app-document-form-modal',
  standalone: true,
  imports: [CommonModule, DpFormComponent, DpInputComponent],
  templateUrl: './document-form-modal.component.html',
  styleUrl: './document-form-modal.component.css',
})
export class DocumentFormModalComponent {
  private readonly dialogRef = inject(DpDialogRef);
  private readonly popoverService = inject(DpPopoverService);
  readonly lang = inject(LanguageStore);

  mandatory = input<boolean>(false);
  documentTypeOptions = input<DocumentTypeOption[]>([]);

  form = viewChild(DpFormComponent);
  fileInput = viewChild<ElementRef<HTMLInputElement>>('fileInput');

  documentType = signal<FileCustomType | null>(null);
  name = signal<string>('');
  description = signal<string>('');
  selectedFiles = signal<File[]>([]);
  isDragging = signal<boolean>(false);

  triggerFilePicker(): void {
    this.fileInput()?.nativeElement.click();
  }

  onFileInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.selectedFiles.set([input.files[0]]);
    }
    input.value = '';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
    if (event.dataTransfer?.files?.length) {
      this.selectedFiles.set([event.dataTransfer.files[0]]);
    }
  }

  removeFile(): void {
    this.selectedFiles.set([]);
  }

  private fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  }

  async onAdd(): Promise<void> {
    const form = this.form();
    if (form && !form.validate()) return;

    const file = this.selectedFiles()[0];
    if (!file) {
      this.popoverService.showError(this.lang.translate('SUBJECTS.DOCUMENTS.FILES_REQUIRED'));
      return;
    }

    try {
      const base64 = await this.fileToBase64(file);
      const customType = this.mandatory()
        ? (this.documentType() ?? FileCustomType.PHOTO)
        : FileCustomType.PHOTO;

      const displayName = this.mandatory()
        ? (this.documentTypeOptions().find((o) => o.value === this.documentType())?.label ?? file.name)
        : (this.name().trim() || file.name);

      this.dialogRef.close({
        name: displayName,
        base64,
        customType,
      });
    } catch (e) {
      this.popoverService.showError(this.lang.translate('APP.ERROR_GENERIC'));
    }
  }

  onClose(): void {
    this.dialogRef.close(null);
  }
}
```

---

## 7. Plan de Despliegue y Pruebas

1. **Paso 1:** Añadir los métodos `loadSubjectDocuments`, `uploadSubjectDocument` y `deleteSubjectDocument` al `SubjectsStore`.
2. **Paso 2:** Actualizar `SubjectDetailComponent` para inyectar `[subjectId]="subject().id()"` en `<app-documents-tab>`.
3. **Paso 3:** Actualizar `DocumentsTabComponent`, `DocumentsTableComponent` y `DocumentFormModalComponent` para trabajar con `FileResponse` y `FileUploadRequest`, usando `FileCustomType` y `FileCustomTypeDescription`.
4. **Paso 4 (Validación E2E):**
   * Abrir un Sujeto Empleado en `http://localhost:4200`.
   * Subir un PDF de DNI ➡️ Comprobar que en DevTools viaja a `POST /api/files/upload` y devuelve HTTP 200 con su UUID.
   * Comprobar que la etiqueta se muestra traducida según el idioma activo (`Documento Nacional de Identidad` en ES / `National Identity Document` en EN).
   * Pulsar "Ver" ➡️ Comprobar que se abre la URL en una nueva pestaña.
   * Recargar la página ➡️ Comprobar que el documento sigue presente (cargado vía `POST /api/files/list`).
   * Pulsar "Borrar" ➡️ Comprobar llamada a `DELETE /api/files/{id}` y desaparición inmediata de la tabla.
