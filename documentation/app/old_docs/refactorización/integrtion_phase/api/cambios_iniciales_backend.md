# Especificación de Cambios Iniciales en Backend (`api_2026` / Laravel)

**Fecha:** 8 de Octubre de 2026
**Proyecto:** `agrogenil-app` (Cliente Flutter) & `api_2026` (Backend Laravel 11 / MySQL)
**Objetivo:** Definir con rigor técnico los cimientos del backend para habilitar la arquitectura **Offline-First**, sincronización resiliente, idempotencia y WebSockets en tiempo real antes de abordar los endpoints operativos de campo.

---

## 1. Resumen Ejecutivo del Alcance

Para dar soporte a la nueva arquitectura móvil sin alterar el funcionamiento del CRM web ni la integridad de las claves foráneas existentes, se definen tres intervenciones iniciales en el backend:

```mermaid
graph TD
    subgraph BACKEND_INICIAL["Cimientos de Backend (api_2026)"]
        direction TB
        B1["1. Servidor WebSockets<br>(Laravel Reverb + Pusher Protocol)"]
        B2["2. Soporte client_uuid<br>(Idempotencia y Correlación Offline)"]
        B3["3. Tablas de Sincronización<br>(sync_changelog, sync_audit_logs, sync_conflicts)"]
    end

    subgraph APP_FLUTTER["agrogenil-app (Drift SQLite)"]
        A1["ReverbSocketClient (Heartbeat + Invalidation)"]
        A2["SyncEngine (Outbox + UUID Correlation)"]
        A3["Telemetry & Delta Pull Manager"]
    end

    B1 <==>|Canales Privados| A1
    A2 -->|POST con client_uuid| B2
    B3 -->|GET /api/app/sync/delta| A3
```

> [!NOTE]
> **Alcance de este documento:** Este documento cubre exclusivamente la infraestructura de comunicación en tiempo real, el soporte de UUIDs cliente y las tablas de sincronización/auditoría. Las tablas de negocio y endpoints operativos faltantes (Diario de Cuadrillas, Tareas/Imputación, Almacenes, Recetas, etc.) se abordarán en el siguiente paso de especificación.

---

## 2. Servidor WebSockets (Laravel Reverb)

### 2.1. Arquitectura y Justificación

Laravel 11 incorpora **Laravel Reverb**, un servidor WebSocket asíncrono de alto rendimiento, nativo en PHP, que implementa el protocolo Pusher. Permite comunicación bidireccional inmediata sin costes de servicios de terceros ni pasarelas intermedias.

### 2.2. Dependencias y Configuración Base

1. **Instalación de paquetes en `api_2026`:**

   ```bash
   composer require laravel/reverb
   php artisan reverb:install
   ```
2. **Variables de Entorno (`.env`):**

   ```dotenv
   BROADCAST_CONNECTION=reverb

   REVERB_APP_ID=agrogenil_app
   REVERB_APP_KEY=agrogenil_key_2026
   REVERB_APP_SECRET=agrogenil_secret_2026
   REVERB_HOST="0.0.0.0"
   REVERB_PORT=8080
   REVERB_SCHEME=http

   # Configuración de cara a los clientes (Flutter / Web)
   VITE_REVERB_APP_KEY="${REVERB_APP_KEY}"
   VITE_REVERB_HOST="laborebox.local"
   VITE_REVERB_PORT="${REVERB_PORT}"
   VITE_REVERB_SCHEME="${REVERB_SCHEME}"
   ```
3. **Configuración de Transmisión (`config/broadcasting.php`):**

   ```php
   'reverb' => [
       'driver' => 'reverb',
       'key' => env('REVERB_APP_KEY'),
       'secret' => env('REVERB_APP_SECRET'),
       'app_id' => env('REVERB_APP_ID'),
       'options' => [
           'host' => env('REVERB_HOST', '127.0.0.1'),
           'port' => env('REVERB_PORT', 8080),
           'scheme' => env('REVERB_SCHEME', 'http'),
           'useTLS' => env('REVERB_SCHEME') === 'https',
       ],
       'client_options' => [
           // Configuración Guzzle / cURL para broadcast interno
           'timeout' => 3.0,
       ],
   ],
   ```

---

### 2.3. Definición de Canales de Autorización (`routes/channels.php`)

Los canales deben estar estrictamente securizados mediante el token JWT de la sesión activa (`auth:sanctum` o middleware JWT):

```php
use Illuminate\Support\Facades\Broadcast;

// Canal privado por Proyecto: Recibe eventos de maestros e invalidación de datos del proyecto
Broadcast::channel('private-project.{projectId}', function ($user, $projectId) {
    // Comprobar si el usuario pertenece o tiene acceso activo al proyecto
    return (int) $user->current_project_id === (int) $projectId 
        || $user->hasRole(['admin', 'superadmin', 'tecnico_agricola']);
});

// Canal privado por Usuario/Dispositivo: Notificaciones individuales y resoluciones de validación
Broadcast::channel('private-user.{userId}', function ($user, $userId) {
    return (int) $user->id === (int) $userId;
});
```

---

### 2.4. Protocolo de Eventos en Tiempo Real

El WebSocket **NO transporta grandes payloads de datos**, sino señales breves de invalidación (*Cache Invalidation Signals*) y Heartbeat de conectividad.

#### A. Evento de Invalidación de Datos Maestros (`MasterDataUpdatedEvent`)

```php
namespace App\Events;

use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Queue\SerializesModels;

class MasterDataUpdatedEvent implements ShouldBroadcastNow
{
    use SerializesModels;

    public function __construct(
        public int $projectId,
        public string $entityType, // 'workers', 'suppliers', 'plots', 'assets', 'recipes'
        public int $timestamp,
        public ?string $action = 'UPDATE' // 'INSERT', 'UPDATE', 'DELETE'
    ) {}

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel("private-project.{$this->projectId}"),
        ];
    }

    public function broadcastAs(): string
    {
        return 'master.data.updated';
    }

    public function broadcastWith(): array
    {
        return [
            'entity' => $this->entityType,
            'project_id' => $this->projectId,
            'timestamp' => $this->timestamp,
            'action' => $this->action,
        ];
    }
}
```

#### B. Heartbeat y Ping/Pong Activo

- **Frecuencia:** Cada 15 segundos entre el cliente Flutter y Laravel Reverb.
- **Propósito:** Si el socket detecta pérdida de 2 pings consecutivos, conmuta el estado de la app a `OFFLINE` de forma instantánea. Al reconectar y recibir `pusher:connection_established`, conmuta a `ONLINE` y dispara el vaciado de `sync_outbox`.

---

## 3. Soporte de `client_uuid` para Idempotencia y Correlación Offline

### 3.1. Justificación Arquitectónica

- En modo desconectado, el móvil genera un `client_uuid` (UUID v4) para cada entidad creada.
- Esto permite crear árboles relacionales en local (ej. una tarea diaria con 3 asignaciones de parcelas y maquinaria) sin esperar a que el servidor asigne un `id` autoincremental de MySQL.
- Si una petición POST se envía y la red se corta antes de recibir la respuesta HTTP, el reintento enviará el **mismo `client_uuid`**. El backend reconocerá el UUID y devolverá el registro existente sin duplicarlo.

---

### 3.2. Migración de Base de Datos: Incorporación de `client_uuid`

> [!IMPORTANT]
> **Estado del Esquema en `api_2026`:**
> Las tablas operativas de campo (`daily_crews`, `daily_tasks`, `tickets`, etc.) **aún no existen en el backend**. Se crearán desde cero en la siguiente fase de desarrollo incluyendo su columna `client_uuid` nativa en su DDL inicial.
> Para las tablas **actualmente existentes** en `api_2026` que reciben inserciones transaccionales desde el móvil, se aplica la siguiente migración:

```php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Movimientos de Stock / Almacén (Imputaciones de gasto en campo)
        if (Schema::hasTable('stock_movements') && !Schema::hasColumn('stock_movements', 'client_uuid')) {
            Schema::table('stock_movements', function (Blueprint $table) {
                $table->uuid('client_uuid')->nullable()->unique()->after('id');
            });
        }

        // 2. Albaranes de Entrada creados desde móvil
        if (Schema::hasTable('delivery_notes') && !Schema::hasColumn('delivery_notes', 'client_uuid')) {
            Schema::table('delivery_notes', function (Blueprint $table) {
                $table->uuid('client_uuid')->nullable()->unique()->after('id');
            });
        }
    }

    public function down(): void
    {
        $tables = ['stock_movements', 'delivery_notes'];
        foreach ($tables as $tableName) {
            if (Schema::hasTable($tableName) && Schema::hasColumn($tableName, 'client_uuid')) {
                Schema::table($tableName, function (Blueprint $table) {
                    $table->dropUnique([$table->getTable() . '_client_uuid_unique']);
                    $table->dropColumn('client_uuid');
                });
            }
        }
    }
};
```

---

### 3.3. Patrón de Servicio Idempotente en Backend

Cuando un controlador recibe un `POST`, debe comprobar la existencia previa del `client_uuid`:

```php
namespace App\Services;

use App\Models\DailyTask;
use Illuminate\Support\Facades\DB;

class DailyTaskService
{
    public function createOrRetrieve(array $data, int $userId): array
    {
        // 1. Idempotencia: Si ya existe por client_uuid, retornar inmediatamente
        if (!empty($data['client_uuid'])) {
            $existing = DailyTask::where('client_uuid', $data['client_uuid'])->first();
            if ($existing) {
                return [
                    'record' => $existing,
                    'is_duplicate' => true,
                    'status_code' => 200, // OK idempotente
                ];
            }
        }

        // 2. Creación transaccional si es nuevo
        return DB::transaction(function () use ($data, $userId) {
            $task = DailyTask::create([
                'client_uuid' => $data['client_uuid'] ?? null,
                'project_id'  => $data['project_id'],
                'campaign_id' => $data['campaign_id'],
                'worker_id'   => $data['worker_id'],
                'date'        => $data['date'],
                'task_type_id'=> $data['task_type_id'],
                'hours'       => $data['hours'],
                'status'      => 'PENDING_VALIDATION',
                'created_by'  => $userId,
            ]);

            return [
                'record' => $task,
                'is_duplicate' => false,
                'status_code' => 201, // Created
            ];
        });
    }
}
```

---

## 4. Tablas de Sincronización, Changelog y Observabilidad

Para permitir sincronizaciones ultrarrápidas (Delta Pull) y monitorización centralizada del estado de los dispositivos en campo, se crean tres tablas maestras de infraestructura:

```mermaid
erDiagram
    sync_changelog {
        bigint id PK
        bigint project_id FK
        bigint campaign_id FK
        varchar entity_type
        bigint record_id
        varchar action
        timestamp created_at
    }

    sync_audit_logs {
        bigint id PK
        bigint user_id FK
        bigint project_id FK
        varchar device_id
        varchar app_version
        uuid client_uuid
        varchar entity_type
        varchar action
        varchar status
        smallint http_code
        int latency_ms
        json error_details
        timestamp created_at
    }

    sync_conflicts {
        bigint id PK
        bigint project_id FK
        bigint user_id FK
        varchar entity_type
        bigint server_id
        uuid client_uuid
        json server_payload
        json client_payload
        varchar conflict_reason
        varchar status
        bigint resolved_by FK
        timestamp resolved_at
        timestamp created_at
    }
```

---

### 4.1. Migración: `create_sync_system_tables.php`

```php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Tabla de Historial de Cambios (Delta Changelog)
        Schema::create('sync_changelog', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('project_id')->index();
            $table->unsignedBigInteger('campaign_id')->nullable()->index();
            $table->string('entity_type', 50)->index(); // 'workers', 'plots', 'assets', 'daily_tasks'
            $table->unsignedBigInteger('record_id');    // ID autoincremental de MySQL
            $table->enum('action', ['INSERT', 'UPDATE', 'DELETE']);
            $table->timestamp('created_at')->useCurrent()->index();

            // Claves foráneas (opcionales según esquema)
            // $table->foreign('project_id')->references('id')->on('projects')->onDelete('cascade');
        });

        // 2. Tabla de Logs de Auditoría y Telemetría de Sync
        Schema::create('sync_audit_logs', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('user_id')->index();
            $table->unsignedBigInteger('project_id')->index();
            $table->string('device_id', 100)->index();
            $table->string('app_version', 20);
            $table->uuid('client_uuid')->nullable()->index();
            $table->string('entity_type', 50);
            $table->string('action', 20); // 'INSERT', 'UPDATE', 'VALIDATE', 'PULL_DELTA'
            $table->string('status', 20); // 'SUCCESS', 'NETWORK_RETRY', 'VALIDATION_ERROR', 'CONFLICT'
            $table->unsignedSmallInteger('http_code');
            $table->integer('latency_ms');
            $table->json('error_details')->nullable();
            $table->timestamp('created_at')->useCurrent()->index();
        });

        // 3. Tabla de Bandeja de Conflictos de Sincronización
        Schema::create('sync_conflicts', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('project_id')->index();
            $table->unsignedBigInteger('user_id')->index();
            $table->string('entity_type', 50)->index();
            $table->unsignedBigInteger('server_id')->nullable()->index();
            $table->uuid('client_uuid')->nullable()->index();
            $table->json('server_payload')->nullable();
            $table->json('client_payload');
            $table->string('conflict_reason', 255); // ej. "Parcela bloqueada", "Solape de horas"
            $table->enum('status', ['PENDING', 'RESOLVED_AUTO', 'RESOLVED_MANUAL', 'REJECTED'])->default('PENDING')->index();
            $table->unsignedBigInteger('resolved_by')->nullable();
            $table->timestamp('resolved_at')->nullable();
            $table->text('resolution_notes')->nullable();
            $table->timestamp('created_at')->useCurrent()->index();
            $table->timestamp('updated_at')->useCurrent()->useCurrentOnUpdate();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sync_conflicts');
        Schema::dropIfExists('sync_audit_logs');
        Schema::dropIfExists('sync_changelog');
    }
};
```

---

### 4.2. Registro Automático de Cambios en `sync_changelog`

Para poblar `sync_changelog` sin acoplar los controladores, se utilizan **Eloquent Observers** o **Events** en los modelos maestros (`Worker`, `Plot`, `Asset`, `TaskType`, etc.):

```php
namespace App\Observers;

use App\Models\SyncChangelog;
use Illuminate\Database\Eloquent\Model;

class SyncableModelObserver
{
    public function created(Model $model): void
    {
        $this->recordChange($model, 'INSERT');
    }

    public function updated(Model $model): void
    {
        $this->recordChange($model, 'UPDATE');
    }

    public function deleted(Model $model): void
    {
        $this->recordChange($model, 'DELETE');
    }

    protected function recordChange(Model $model, string $action): void
    {
        SyncChangelog::create([
            'project_id'  => $model->project_id ?? 0,
            'campaign_id' => $model->campaign_id ?? null,
            'entity_type' => $model->getTable(),
            'record_id'   => $model->getKey(),
            'action'      => $action,
            'created_at'  => now(),
        ]);
    }
}
```

---

### 4.3. Estrategia de Cursor de Sincronización: `since_id` (Sequence High Watermark)

Para evitar problemas de desfase de relojes en clientes móviles, zonas horarias o cambios de hora:
- **Regla Estricta:** El cliente móvil **NUNCA** usa la hora de su propio dispositivo como parámetro `since`.
- **Mecanismo Primario (`since_id`):** El backend devuelve el último `id` procesado de la tabla `sync_changelog` (`last_changelog_id`). En las peticiones posteriores, la app solicita:
  ```http
  GET /api/app/sync/delta?project_id=12&since_id=94820
  ```
  Esto permite a MySQL realizar una búsqueda indexada por clave primaria inmediata:
  ```sql
  SELECT * FROM sync_changelog 
  WHERE project_id = 12 AND id > 94820 
  ORDER BY id ASC 
  LIMIT 500;
  ```
- **Fallback (`server_timestamp`):** Cada respuesta del servidor incluye el `server_timestamp` (UTC del servidor). La app almacena este valor como token opaco devuelto por el servidor y lo reenvía si la consulta se realiza por fecha.

---

## 5. Regla Fundamental de Negocio: Contexto Temporal de Calendario (`operation_date`)

En `agrogenil-app`, los flujos de trabajo de campo (Diario de Cuadrillas, Imputación de Tareas, Albaranes y Muestras) **siempre se inician seleccionando una fecha en el calendario del flujo (`operation_date`)**, ya que un encargado puede estar registrando la jornada de hoy, regularizando la de ayer o completando partes de días anteriores.

### 5.1. Implicaciones en Trabajadores y Contratos
1. **Descarga con Rangos de Vigencia:**
   - La sincronización descarga los trabajadores vinculados a la campaña con sus rangos de fechas contractuales (`start_date`, `end_date`).
2. **Evaluación Dinámica de Elegibilidad en App:**
   - Para determinar si un trabajador puede ser seleccionado en una cuadrilla o tarea, la app **NO evalúa contra `DateTime.now()` del sistema**, sino contra la **`operation_date` seleccionada en el flujo**:
     ```sql
     -- Consulta en SQLite local (Drift)
     SELECT * FROM local_workers 
     WHERE project_id = :project_id 
       AND contract_start_date <= :selected_operation_date 
       AND (contract_end_date IS NULL OR contract_end_date >= :selected_operation_date);
     ```
3. **Criterio Legal de Bajas Laborales:**
   - La fecha de baja (`end_date = '2026-10-08'`) es el **último día de trabajo efectivo**.
   - Por tanto, para cualquier parte con `operation_date = '2026-10-08'`, el trabajador es plenamente elegible y válido.
   - Solo quedará excluido en partes con `operation_date >= '2026-10-09'`.

---

## 6. Próximos Pasos (Siguientes Documentos)

Con la base de sockets, `client_uuid`, tablas de sincronización y reglas de contexto temporal formalizadas, el siguiente documento de esta carpeta especificará:

1. **Contratos OpenAPI de los 26 endpoints operativos faltantes** (Diario de Cuadrillas, Imputación de Tareas, Almacenes, Recetas e Incidencias).
2. **Definición de DTOs de Request / Response con Envelopes estándar** (`{ error, message, data }`).
3. **Especificación detallada del endpoint Delta Pull (`/api/app/sync/delta`)** con cursor `since_id`.

