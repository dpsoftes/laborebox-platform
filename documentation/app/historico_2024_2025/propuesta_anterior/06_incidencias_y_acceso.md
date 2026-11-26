---
description: Definición funcional consolidada de Acceso, Navegación e Incidencias / Reporte de Partes (2024–2025)
---

# 06. Acceso e Incidencias (Reporte de Partes)

**Fuentes:** [`07_2024-10-15_agrogenil_analisis_funcional_recogidas_25092024.md`](../fuentes_md/07_2024-10-15_agrogenil_analisis_funcional_recogidas_25092024.md) y [`19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6.md`](../fuentes_md/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6.md).

---

## 1. Acceso y navegación común

- **Login:** Acceso clásico mediante usuario/email y contraseña.
- **Recuperar contraseña:** Solicitud por correo electrónico y validación mediante código enviado al email para restablecer contraseña.
- **Home y menú inferior:** El mapa en Home es orientativo/operativo y el menú inferior fijo varía según el rol (`Operario`, `Encargado`, `Técnico`).
- **Perfil:** Muestra nombre, email, rol asignado, proyecto y campaña actual.

| Login | Home / Menú por rol |
| :---: | :---: |
| <img src="../fuentes_md/imagenes/07_2024-10-15_agrogenil_analisis_funcional_recogidas_25092024/image1.png" width="200" /> | <img src="../fuentes_md/imagenes/07_2024-10-15_agrogenil_analisis_funcional_recogidas_25092024/image2.png" width="200" /> |

---

## 2. Incidencias / Reporte de partes

- Comportamiento común para **Operario**, **Encargado** y **Técnico**.
- Permite consultar partes y crear una nueva incidencia/parte indicando:
  - **Tipo** de incidencia.
  - **Descripción**.
  - **Geolocalización** del dispositivo o ubicación en mapa.
  - **Imagen o fotografía** adjunta.

---

## 3. Funcional y Flujo Definitivo Consolidado (Post-cambios 2024–2025)

### Decisiones tomadas vs. descartadas
- **Consolidado:** Acceso unificado por usuario/contraseña con recuperación por código al correo; menú inferior dinámico según rol (`Operario`, `Encargado`, `Técnico`); y módulo transversal de **Incidencias / Partes** accesible desde Home/menú con captura de tipo, descripción, geolocalización y fotografía.

### Descripción funcional definitiva
Todos los perfiles acceden por el mismo login y reciben un entorno adaptado a su rol en el menú inferior. Desde cualquier perfil, el módulo de **Incidencias** permite consultar partes existentes y reportar nuevas incidencias geolocalizadas con evidencia fotográfica.

### Flujo de trabajo definitivo

```mermaid
flowchart LR
    A["Login / Recuperar contraseña (email)"] --> B["Home + Menú inferior según Rol"]
    B --> C["Incidencias / Partes"]
    C --> D["Consultar partes o Crear nuevo parte<br/>(Tipo + Descripción + Geolocalización + Foto)"]
```
