# 01. Introducción y Acceso

## Introducción de LaboreBox
LaboreBox es un sistema CMS (Content Management System) diseñado para centralizar y optimizar la gestión de operaciones agrícolas y administrativas. Su propósito es servir como una plataforma integral que permita a los usuarios administrar, desde una interfaz web, tanto la aplicación móvil vinculada como una serie de módulos funcionales específicos orientados a cubrir las necesidades operativas del flujo de trabajo agroindustrial.

### Estructura por Módulos
El sistema se organiza en los siguientes bloques fundamentales:

**1. Info Global:**
- **Sujetos:** Gestión centralizada de personas o entidades involucradas en el sistema (Empleados, Proveedores, Clientes, Entes Administrativos).

**2. Proyecto:**
- Fincas, Planos SIGPAC, Capas de cultivo/riego, Campañas, Tareas, Activos, Trabajadores, Almacenes, Depósitos, Entes Administrativos (Sociedades), Proveedores, Albaranes, Facturas, Clientes, Incidencias, Cuadrillas y Tickets.

**3. Configuración Global:**
- Tareas (catálogo global G1-G9), Cuaderno de campo, Económica, País, Roles y Usuarios.

**4. Otros Módulos:**
- PyG (Pérdidas y Ganancias), Analítica, Alta Empleados Externos.

---

## 2.1 Pantalla de Login
Diseñada con un enfoque minimalista, presenta el logo de LaboreBox en la parte superior y un formulario centrado con los siguientes componentes:
- **Campo de correo electrónico:** Identificador del usuario.
- **Campo de contraseña:** Con funcionalidad de mostrar/ocultar texto.
- **Botón "Iniciar sesión":** Ejecuta la autenticación y valida accesos.
- **Enlace "¿Olvidaste tu contraseña?":** Redirige al flujo de recuperación.
- **Mensajes de error:** Indican fallos en credenciales o campos incompletos.

**Funcionalidades Clave:**
1. **Validación de campos:** El formulario no se envía si el formato del correo es inválido o los campos están vacíos.
2. **Autenticación:** Verificación contra la base de datos de usuarios centralizada.
3. **Redirección Dinámica:** Tras el éxito, redirige al Dashboard principal.

---

## Pantalla de Recuperación de Contraseña
Similar en diseño a la de login, contiene:
- **Campo de correo electrónico.**
- **Botón "Recuperar contraseña":** Envía un email con un enlace seguro de restablecimiento.
- **Mensajes de confirmación:** Informan al usuario del envío exitoso.
- **Enlace "Volver al login".**

---

## 2.2 Tablero Principal / Dashboard
El Dashboard es el centro neurálgico del sistema, proporcionando acceso a las funciones más frecuentes y visualización de datos críticos.

### Componentes del Dashboard
1. **Menú Lateral:** Navegación por secciones principales: Home, Info Global, Proyecto, Configuración Global, PyG, Analítica, Alta Empleados.
2. **Buscador General:** Búsqueda dinámica global de tareas, usuarios, proyectos, etc.
3. **Header:** Muestra información general y el perfil de usuario.
4. **Atajos a Proyectos:** Tarjetas interactivas que permiten el acceso directo a los proyectos más recientes o favoritos.
5. **Gráficas Principales:** Visualización de indicadores clave (KPIs) con navegación contextual hacia el detalle de los datos.
6. **Últimas Notificaciones:** Listado con detalles de eventos recientes, fechas y enlaces de acción.
