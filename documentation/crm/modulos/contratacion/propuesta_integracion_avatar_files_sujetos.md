# Propuesta Arquitectónica: Integración de Archivos y Foto de Perfil (Avatar) en Sujetos

Este documento detalla la propuesta técnica y el código completo para integrar la gestión de archivos y fotos de perfil (Avatar) en el módulo de **Sujetos** del frontend de **LaboreBox CMS**, garantizando compatibilidad total con la API del Backend (`api_2026`).

---

## Índice
1. [Modificación de DTOs y Signals de Sujetos (`Subject` / `SubjectSignal`)](#1-modificación-de-dtos-y-signals-de-sujetos)
2. [Revisión y Ajuste de DTOs de Archivos (`FileResponse` y `FileUploadRequest`)](#2-revisión-y-ajuste-de-dtos-de-archivos)
3. [Actualización de Endpoints en `EndPoints.ts`](#3-actualización-de-endpoints-en-endpointsts)
4. [Lógica de Estado y Avatar en `SubjectsStore`](#4-lógica-de-estado-y-avatar-en-subjectsstore)
5. [Integración en el Componente `subject-detail`](#5-integración-en-el-componente-subject-detail)
6. [Flujo Completo de Reemplazo y Borrado de Imagen con Modal de Confirmación e i18n](#6-flujo-completo-de-reemplazo-y-borrado-de-imagen-con-modal-de-confirmación-e-i18n)

---

## 1. Modificación de DTOs y Signals de Sujetos

Actualización del archivo [`src/app/dtos/subjects/subject.ts`](file:///d:/program/node/laborebox/src/app/dtos/subjects/subject.ts) para incluir el campo opcional `files` (array de UUIDs de archivos vinculados).

```typescript
// src/app/dtos/subjects/subject.ts

import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';
import { PersonType, SubjectRole } from '@dtos/core/enums';
import { Address, AddressSignal } from '@dtos/shared/address';
import { AdministrativeEntity, AdministrativeEntitySignal } from './administrative-entities/administrative-entity';
import { CustomerProfile, CustomerProfileSignal } from './customer-profile';
import { SupplierProfile, SupplierProfileSignal } from './supplier-profile';
import { EmployeeProfile, EmployeeProfileSignal } from './employee-profile';
import { ContactPerson, ContactPersonSignal } from './contact-person';

export class Subject extends BaseDto<Subject, SubjectSignal> {
  id: number = 0;
  person_type: PersonType = PersonType.JURIDICAL;
  tax_name: string = '';
  commercial_name: string = '';
  tax_code: string = '';
  internal_code: string = '';
  phone: string = '';
  email: string = '';
  email_verified: boolean = false;
  iban: string = '';
  is_active: boolean = true;
  app_role: string = '';
  roles: SubjectRole[] = [];
  roles_formatted: string = '';
  address: Address | null = null;
  administrative_profile: AdministrativeEntity | null = null;
  customer_profile: CustomerProfile | null = null;
  supplier_profile: SupplierProfile | null = null;
  employee_profile: EmployeeProfile | null = null;
  contacts: ContactPerson[] = [];
  files?: string[] = []; // Array opcional de UUIDs de archivos

  protected override get _mappings(): Record<string, any> {
    return {
      address: Address,
      administrative_profile: AdministrativeEntity,
      customer_profile: CustomerProfile,
      supplier_profile: SupplierProfile,
      employee_profile: EmployeeProfile,
      contacts: [ContactPerson],
    };
  }

  toJSON(): object {
    return this.toDto();
  }

  constructor(data?: Partial<Subject> | SubjectSignal) {
    super();
    if (data) {
      this.copyFrom(data);
    }
  }

  static fromDto(data: Partial<Subject> | SubjectSignal): Subject {
    return new Subject(data);
  }

  override toSignal(): SubjectSignal {
    return new SubjectSignal(this);
  }
}

export class SubjectSignal extends BaseSignal<Subject, SubjectSignal> {
  id: WritableSignal<number> = signal(0);
  person_type: WritableSignal<PersonType> = signal(PersonType.JURIDICAL);
  tax_name: WritableSignal<string> = signal('');
  commercial_name: WritableSignal<string> = signal('');
  tax_code: WritableSignal<string> = signal('');
  internal_code: WritableSignal<string> = signal('');
  phone: WritableSignal<string> = signal('');
  email: WritableSignal<string> = signal('');
  email_verified: WritableSignal<boolean> = signal(false);
  iban: WritableSignal<string> = signal('');
  is_active: WritableSignal<boolean> = signal(true);
  app_role: WritableSignal<string> = signal('');
  roles: WritableSignal<SubjectRole[]> = signal([]);
  roles_formatted: WritableSignal<string> = signal('');
  address: WritableSignal<AddressSignal | null> = signal(null);
  administrative_profile: WritableSignal<AdministrativeEntitySignal | null> = signal(null);
  customer_profile: WritableSignal<CustomerProfileSignal | null> = signal(null);
  supplier_profile: WritableSignal<SupplierProfileSignal | null> = signal(null);
  employee_profile: WritableSignal<EmployeeProfileSignal | null> = signal(null);
  contacts: WritableSignal<ContactPersonSignal[]> = signal([]);
  files: WritableSignal<string[]> = signal([]); // Signal para array de UUIDs

  protected override get _mappings(): Record<string, any> {
    return {
      address: AddressSignal,
      administrative_profile: AdministrativeEntitySignal,
      customer_profile: CustomerProfileSignal,
      supplier_profile: SupplierProfileSignal,
      employee_profile: EmployeeProfileSignal,
      contacts: [ContactPersonSignal],
    };
  }

  constructor(data?: Subject | SubjectSignal | Partial<Subject>) {
    super();
    if (data) {
      this.copyFrom(data);
    }
  }

  static fromDto(data: Subject | SubjectSignal | Partial<Subject>): SubjectSignal {
    return new SubjectSignal(data);
  }

  override toDto(): Subject {
    const dto = new Subject();
    dto.id = this.id();
    dto.person_type = this.person_type();
    dto.tax_name = this.tax_name();
    dto.commercial_name = this.commercial_name();
    dto.tax_code = this.tax_code();
    dto.internal_code = this.internal_code();
    dto.phone = this.phone();
    dto.email = this.email();
    dto.email_verified = this.email_verified();
    dto.iban = this.iban();
    dto.is_active = this.is_active();
    dto.app_role = this.app_role();
    dto.roles = [...this.roles()];
    dto.roles_formatted = this.roles_formatted();

    const addr = this.address();
    dto.address = addr ? addr.toDto() : null;

    const aeProfile = this.administrative_profile();
    dto.administrative_profile = aeProfile ? aeProfile.toDto() : null;

    dto.customer_profile = this.customer_profile()?.toDto() ?? null;
    dto.supplier_profile = this.supplier_profile()?.toDto() ?? null;
    dto.employee_profile = this.employee_profile()?.toDto() ?? null;
    dto.contacts = this.contacts().map(c => c.toDto());
    dto.files = [...this.files()];

    return dto;
  }

  override toSignal(): SubjectSignal {
    return new SubjectSignal(this);
  }
}
```

---

## 2. Revisión y Ajuste de DTOs de Archivos

Revisión de los DTOs en `src/app/dtos/files/`:

### A) [`src/app/dtos/files/file-response.ts`](file:///d:/program/node/laborebox/src/app/dtos/files/file-response.ts)
```typescript
import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';
import { FileCustomType } from '@dtos/core/enums';

export class FileResponse extends BaseDto<FileResponse, FileResponseSignal> {
  id: string = ''; // UUID retornado por el backend
  name: string = '';
  extension: string = '';
  size: number = 0;
  mime_type: string = '';
  url: string = '';
  owner_type: string = '';
  owner_id: number | null = null;
  custom_type: FileCustomType | string | null = null;
  created_at?: string = '';

  constructor(data?: Partial<FileResponse> | FileResponseSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<FileResponse> | FileResponseSignal): FileResponse {
    return new FileResponse(data);
  }

  override toSignal(): FileResponseSignal {
    return new FileResponseSignal(this);
  }
}

export class FileResponseSignal extends BaseSignal<FileResponse, FileResponseSignal> {
  id: WritableSignal<string> = signal('');
  name: WritableSignal<string> = signal('');
  extension: WritableSignal<string> = signal('');
  size: WritableSignal<number> = signal(0);
  mime_type: WritableSignal<string> = signal('');
  url: WritableSignal<string> = signal('');
  owner_type: WritableSignal<string> = signal('');
  owner_id: WritableSignal<number | null> = signal(null);
  custom_type: WritableSignal<FileCustomType | string | null> = signal(null);

  constructor(data?: FileResponse | FileResponseSignal | Partial<FileResponse>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: FileResponse | FileResponseSignal | Partial<FileResponse>): FileResponseSignal {
    return new FileResponseSignal(data);
  }

  override toDto(): FileResponse {
    return new FileResponse(this);
  }

  override toSignal(): FileResponseSignal {
    return new FileResponseSignal(this);
  }
}
```

### B) [`src/app/dtos/files/file-upload-request.ts`](file:///d:/program/node/laborebox/src/app/dtos/files/file-upload-request.ts)
```typescript
import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';
import { FileCustomType } from '@dtos/core/enums';

export class FileUploadRequest extends BaseDto<FileUploadRequest, FileUploadRequestSignal> {
  owner_type: string = 'subject';
  owner_id?: number | null = null;
  name: string = '';
  custom_type: FileCustomType | string | null = 'AVATAR';
  file: string = ''; // Contenido Base64 o Data URI

  constructor(data?: Partial<FileUploadRequest> | FileUploadRequestSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<FileUploadRequest> | FileUploadRequestSignal): FileUploadRequest {
    return new FileUploadRequest(data);
  }

  override toSignal(): FileUploadRequestSignal {
    return new FileUploadRequestSignal(this);
  }
}

export class FileUploadRequestSignal extends BaseSignal<FileUploadRequest, FileUploadRequestSignal> {
  owner_type: WritableSignal<string> = signal('subject');
  owner_id: WritableSignal<number | null> = signal(null);
  name: WritableSignal<string> = signal('');
  custom_type: WritableSignal<FileCustomType | string | null> = signal('AVATAR');
  file: WritableSignal<string> = signal('');

  constructor(data?: FileUploadRequest | FileUploadRequestSignal | Partial<FileUploadRequest>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: FileUploadRequest | FileUploadRequestSignal | Partial<FileUploadRequest>): FileUploadRequestSignal {
    return new FileUploadRequestSignal(data);
  }

  override toDto(): FileUploadRequest {
    return new FileUploadRequest(this);
  }

  override toSignal(): FileUploadRequestSignal {
    return new FileUploadRequestSignal(this);
  }
}
```

---

## 3. Actualización de Endpoints en `EndPoints.ts`

Incorporación del endpoint `filesList` en [`src/app/services/EndPoints.ts`](file:///d:/program/node/laborebox/src/app/services/EndPoints.ts):

```typescript
// src/app/services/EndPoints.ts (Extracto de la sección ARCHIVOS)

  // ======================
  // ARCHIVOS (Files)
  // ======================
  uploadFile = '/api/files/upload', // POST FileUploadRequest -> FileResponse
  getFile = '/api/files/{id}', // GET -> FileResponse
  deleteFile = '/api/files/{id}', // DELETE -> BaseResponse
  filesList = '/api/files/list', // POST ListRequest -> FileResponse[] (Filtros por owner_type, owner_id, custom_type)
```

---

## 4. Lógica de Estado y Avatar en `SubjectsStore`

Actualización de [`src/app/core/store/subjects.store.ts`](file:///d:/program/node/laborebox/src/app/core/store/subjects.store.ts) con soporte para avatar y consulta de archivos:

```typescript
// src/app/core/store/subjects.store.ts

import { signalStore, withState, withMethods, withComputed, patchState } from '@ngrx/signals';
import { inject, computed } from '@angular/core';
import { ApiService } from '@services/api.service';
import { EndPoints, buildUrl } from '@services/EndPoints';
import { Subject } from '@dtos/subjects/subject';
import { FileResponse } from '@dtos/files/file-response';
import { FileUploadRequest } from '@dtos/files/file-upload-request';
import { LoadDataEvent } from '@sharedComponents/as-data-table';
import { withDevtools } from './features/devtools.feature';

export interface SubjectsState {
  subjectsList: Subject[];
  totalSubjects: number;
  selectedSubject: Subject | null;
  avatarUrl: string | null;       // URL activa del avatar
  avatarFileId: string | null;    // UUID del archivo avatar en backend
  isLoading: boolean;
}

const initialState: SubjectsState = {
  subjectsList: [],
  totalSubjects: 0,
  selectedSubject: null,
  avatarUrl: null,
  avatarFileId: null,
  isLoading: false,
};

export const SubjectsStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed((store) => ({
    // Computed que expone la URL del avatar actual
    currentAvatarUrl: computed(() => store.avatarUrl()),
  })),
  withMethods((store, api = inject(ApiService)) => {

    const loadSubjects = async (event: LoadDataEvent): Promise<void> => {
      patchState(store, { isLoading: true });
      try {
        const res = await api.postList<Subject>(
          { url: EndPoints.subjectsList },
          event,
          Subject
        );
        patchState(store, {
          subjectsList: res.data || [],
          totalSubjects: res.total || 0
        });
      } catch (error) {
        console.error('Error loading subjects:', error);
      } finally {
        patchState(store, { isLoading: false });
      }
    };

    const loadSubjectById = async (id: number): Promise<void> => {
      patchState(store, { isLoading: true });
      try {
        const url = buildUrl(EndPoints.subjectDetail, { id });
        const data = await api.get<Subject>({ url }, Subject);
        patchState(store, { selectedSubject: data });

        // Cargar avatar del backend si existe
        await fetchSubjectAvatar(id);
      } catch (error) {
        console.error('Error loading subject detail:', error);
      } finally {
        patchState(store, { isLoading: false });
      }
    };

    // Consulta el endpoint /api/files/list filtrando por el sujeto y tipo AVATAR
    const fetchSubjectAvatar = async (subjectId: number): Promise<void> => {
      try {
        const res = await api.postList<FileResponse>(
          { url: EndPoints.filesList },
          {
            page: 1,
            rows: 1,
            filters: {
              owner_type: { value: 'subject', full: true },
              owner_id: { value: subjectId, full: true },
              custom_type: { value: 'AVATAR', full: true },
            },
          },
          FileResponse
        );

        const files = res.data || [];
        if (files.length > 0) {
          patchState(store, {
            avatarUrl: files[0].url,
            avatarFileId: files[0].id,
          });
        } else {
          patchState(store, { avatarUrl: null, avatarFileId: null });
        }
      } catch (error) {
        console.error('Error fetching subject avatar:', error);
        patchState(store, { avatarUrl: null, avatarFileId: null });
      }
    };

    // Sube una imagen en Base64 al backend y retorna su UUID generado
    const uploadAvatarFile = async (base64Data: string, fileName: string, subjectId?: number): Promise<string | null> => {
      try {
        const req = new FileUploadRequest({
          owner_type: 'subject',
          owner_id: subjectId ?? null,
          name: fileName,
          custom_type: 'AVATAR',
          file: base64Data,
        });

        const res = await api.post<any>({ url: EndPoints.uploadFile, body: req.toDto() });
        const fileId = res?.data?.id ?? res?.id ?? null;
        if (fileId) {
          patchState(store, {
            avatarUrl: base64Data,
            avatarFileId: fileId,
          });
        }
        return fileId;
      } catch (error) {
        console.error('Error uploading avatar file:', error);
        return null;
      }
    };

    // Elimina físicamente el archivo del avatar en el backend
    const deleteAvatarFile = async (fileId: string): Promise<boolean> => {
      patchState(store, { isLoading: true });
      try {
        const url = buildUrl(EndPoints.deleteFile, { id: fileId });
        await api.delete({ url });
        patchState(store, { avatarUrl: null, avatarFileId: null });
        return true;
      } catch (error) {
        console.error('Error deleting avatar file:', error);
        return false;
      } finally {
        patchState(store, { isLoading: false });
      }
    };

    const createSubject = async (subject: Subject): Promise<Subject | null> => {
      patchState(store, { isLoading: true });
      try {
        const payload: any = { ...subject };
        if (!payload.id || payload.id <= 0) delete payload.id;
        if (payload.address && (!payload.address.id || payload.address.id <= 0)) {
          delete payload.address.id;
        }
        const res = await api.post<Subject>({ url: EndPoints.subjects, body: payload }, Subject);
        return res ?? null;
      } catch (error) {
        console.error('Error creating subject:', error);
        return null;
      } finally {
        patchState(store, { isLoading: false });
      }
    };

    const updateSubject = async (id: number, patchData: Partial<Subject>): Promise<boolean> => {
      patchState(store, { isLoading: true });
      try {
        const url = buildUrl(EndPoints.subjectDetail, { id });
        const res = await api.patch<Subject>({ url, body: patchData }, Subject);
        return !!res;
      } catch (error) {
        console.error('Error updating subject:', error);
        return false;
      } finally {
        patchState(store, { isLoading: false });
      }
    };

    const setLocalAvatarUrl = (url: string | null): void => {
      patchState(store, { avatarUrl: url });
    };

    const clearSelectedSubject = (): void => {
      patchState(store, { selectedSubject: null, avatarUrl: null, avatarFileId: null });
    };

    return {
      loadSubjects,
      loadSubjectById,
      fetchSubjectAvatar,
      uploadAvatarFile,
      deleteAvatarFile,
      setLocalAvatarUrl,
      createSubject,
      updateSubject,
      clearSelectedSubject,
    };
  }),
  withDevtools('SubjectsStore')
);
```

---

## 5. Integración en el Componente `subject-detail`

Adaptación en [`src/app/pages/subjects/subject-detail/subject-detail.component.ts`](file:///d:/program/node/laborebox/src/app/pages/subjects/subject-detail/subject-detail.component.ts) contemplando **tanto la eliminación como el reemplazo interactivo de la foto de perfil**:

```typescript
// En subject-detail.component.ts

  // Signal local de imagen para la vista previa en el control d-input
  profileImage = signal<string | null>(null);

  // Manejador centralizado para cambio, reemplazo o eliminación del avatar
  async onAvatarChange(base64Event: string | null): Promise<void> {
    const oldFileId = this.store.avatarFileId();

    // -------------------------------------------------------------
    // CASO 1: El usuario hace clic en eliminar foto (base64Event === null)
    // -------------------------------------------------------------
    if (!base64Event) {
      await this.handleAvatarRemoval();
      return;
    }

    // -------------------------------------------------------------
    // CASO 2: El usuario reemplaza la imagen existente seleccionando otro archivo
    // -------------------------------------------------------------
    if (this.isEdit() && oldFileId) {
      const confirmed = await this.popoverService.showConfirm({
        title: this.lang.translate('SUBJECTS.DETAIL.CHANGE_AVATAR_TITLE'),
        message: this.lang.translate('SUBJECTS.DETAIL.CHANGE_AVATAR_CONFIRM'),
        confirmText: this.lang.translate('APP.ACCEPT'),
        cancelText: this.lang.translate('APP.CANCEL'),
      });

      if (!confirmed) {
        // Si el usuario cancela la sustitución, se restaura la vista del avatar preexistente
        this.profileImage.set(this.store.currentAvatarUrl());
        return;
      }

      // Si el usuario confirma, eliminamos el archivo anterior del servidor
      await this.store.deleteAvatarFile(oldFileId);
    }

    // -------------------------------------------------------------
    // Proceso de subida de la nueva foto
    // -------------------------------------------------------------
    this.profileImage.set(base64Event);
    this.store.setLocalAvatarUrl(base64Event);

    const newFileUuid = await this.store.uploadAvatarFile(
      base64Event,
      'avatar.png',
      this.subjectId() ?? undefined
    );

    if (newFileUuid) {
      const currentFiles = this.subject().files() || [];
      const updatedFiles = oldFileId
        ? currentFiles.filter(id => id !== oldFileId).concat(newFileUuid)
        : [...currentFiles, newFileUuid];

      this.subject().files.set(updatedFiles);
    }
  }
```

En la plantilla HTML [`subject-detail.component.html`](file:///d:/program/node/laborebox/src/app/pages/subjects/subject-detail/subject-detail.component.html):

```html
<d-input
  [field]="profileImage"
  type="file"
  [avatar]="true"
  [preview]="true"
  accept="image/*"
  [label]="lang.translate('SUBJECTS.DETAIL.PHOTO')"
  (valueChange)="onAvatarChange($event)"
  id="subject-avatar"
/>
```

---

## 6. Flujo Completo de Reemplazo y Borrado de Imagen con Modal de Confirmación e i18n

### A) Claves de Traducción
Añadir a [`public/assets/i18n/es.json`](file:///d:/program/node/laborebox/public/assets/i18n/es.json) y [`en.json`](file:///d:/program/node/laborebox/public/assets/i18n/en.json):

```json
// es.json (en SUBJECTS.DETAIL)
"DELETE_AVATAR_TITLE": "Eliminar foto de perfil",
"DELETE_AVATAR_CONFIRM": "¿Está seguro de que desea eliminar la foto de perfil del sujeto? Esta acción eliminará el archivo del servidor.",
"CHANGE_AVATAR_TITLE": "Reemplazar foto de perfil",
"CHANGE_AVATAR_CONFIRM": "La foto de perfil actual se eliminará del servidor y será sustituida por la nueva imagen seleccionada. ¿Desea continuar?",

// en.json (en SUBJECTS.DETAIL)
"DELETE_AVATAR_TITLE": "Delete profile photo",
"DELETE_AVATAR_CONFIRM": "Are you sure you want to delete the subject profile photo? This action will remove the file from the server.",
"CHANGE_AVATAR_TITLE": "Replace profile photo",
"CHANGE_AVATAR_CONFIRM": "The current profile photo will be deleted from the server and replaced by the new image. Do you want to continue?"
```

### B) Método de Eliminación en `SubjectDetailComponent`

```typescript
  // Método que gestiona la eliminación explícita con modal de confirmación
  async handleAvatarRemoval(): Promise<void> {
    const fileId = this.store.avatarFileId();

    // Si existe un archivo guardado en servidor (modo edición con ID de archivo)
    if (this.isEdit() && fileId) {
      const confirmed = await this.popoverService.showConfirm({
        title: this.lang.translate('SUBJECTS.DETAIL.DELETE_AVATAR_TITLE'),
        message: this.lang.translate('SUBJECTS.DETAIL.DELETE_AVATAR_CONFIRM'),
        confirmText: this.lang.translate('SUBJECTS.LIST.DELETE'),
        cancelText: this.lang.translate('APP.CANCEL'),
      });

      if (confirmed) {
        const success = await this.store.deleteAvatarFile(fileId);
        if (success) {
          this.profileImage.set(null);
          this.subject().files.set([]);
          this.popoverService.showSuccess(this.lang.translate('APP.SUCCESS'));
        }
      } else {
        // Si cancela, restaurar la vista del avatar preexistente
        this.profileImage.set(this.store.currentAvatarUrl());
      }
    } else {
      // Si es un alta nueva sin guardar en backend, simplemente se limpia localmente
      this.profileImage.set(null);
      this.store.setLocalAvatarUrl(null);
      this.subject().files.set([]);
    }
  }
```
