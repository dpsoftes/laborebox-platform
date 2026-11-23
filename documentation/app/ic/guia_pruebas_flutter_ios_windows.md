# Estrategia de Pruebas y Despliegue de Flutter en iOS desde Windows

## 1. Objetivo del Proyecto
Desarrollar una aplicación utilizando **Flutter** en un entorno exclusivamente basado en **Windows**, permitiendo probar la app en un dispositivo físico iOS (iPhone) utilizando únicamente una **cuenta de desarrollador gratuita de Apple**, sin la necesidad de disponer de un ordenador Mac físico local ni pagar la suscripción de $99/año de Apple.

---

## 2. Limitaciones Principales Identificadas

1. **Requisito de compilación:** Apple requiere Xcode para compilar ejecutables iOS (`.ipa` o `.app`), el cual únicamente se ejecuta dentro del sistema operativo macOS.
2. **Cuenta gratuita de desarrollador:**
   - Permite la firma personal de aplicaciones.
   - Las aplicaciones firmadas caducan a los **7 días** de ser instaladas (requieren volverse a firmar para renovar el plazo).
   - No permite el acceso a **TestFlight** ni a ciertas capacidades avanzadas (Notificaciones Push, Apple Sign-In).

---

## 3. Solución Recomendada: Integración Continua (CI/CD) + Sideloading Local

La estrategia recomendada se divide en dos fases: **Compilación en la nube** para omitir la necesidad de un Mac local y **Firmado/Instalación en Windows** utilizando herramientas de *sideloading*.

```
[ Windows PC ] ──(git push)──> [ GitHub Actions (Mac Virtual) ]
                                          │
                                   (Compila .app/.ipa)
                                          │
[ iPhone ] <──(Sideloadly / AltStore)─── [ Descargar Artefacto ]
```

---

## 4. Guía Paso a Paso

### Paso 1: Configurar la Compilación Automática (GitHub Actions)

1. Sube tu código de Flutter a un repositorio en **GitHub**.
2. En la raíz de tu proyecto, crea la siguiente estructura de carpetas: `.github/workflows/`.
3. Crea un archivo llamado `build_ios.yml` con la siguiente configuración:

```yaml
name: Build Flutter iOS Unsigned

on:
  push:
    branches: [ "main" ]
  workflow_dispatch:

jobs:
  build:
    runs-on: macos-latest

    steps:
      - name: Checkout del proyecto
        uses: actions/checkout@v4

      - name: Configurar Flutter
        uses: subosito/flutter-action@v2
        with:
          flutter-version: '3.x'
          channel: 'stable'

      - name: Obtener dependencias
        run: flutter pub get

      - name: Compilar aplicación iOS (sin firma)
        run: flutter build ios --release --no-codesign

      - name: Empaquetar artefacto ejecutable
        run: |
          mkdir -p Payload
          mv build/ios/iphoneos/Runner.app Payload/
          zip -r Runner.ipa Payload

      - name: Subir ejecutable IPA
        uses: actions/upload-artifact@v4
        with:
          name: app-ios-release
          path: Runner.ipa
```

---

### Paso 2: Instalación de Herramientas en Windows

Para enviar e instalar la app compilada en tu iPhone desde Windows, instala una de las siguientes utilidades:

* **Sideloadly (Recomendado por sencillez):** Permite seleccionar el archivo `.ipa`, conectarse a tu iPhone por cable o WiFi e introducir tus credenciales del ID de Apple para firmar e instalar la app directamente.
* **AltServer / AltStore:** Instala un servidor en Windows que refresca automáticamente la firma de la aplicación cada 7 días mientras tu ordenador y tu iPhone compartan la misma red WiFi.

---

### Paso 3: Flujo de Trabajo Diario

1. **Desarrollo:** Trabaja e implementa funcionalidades en Windows usando tu editor preferido (VS Code / Android Studio).
2. **Despliegue:** Realiza un `git push` a la rama `main`.
3. **Descarga:** Descarga el archivo `Runner.ipa` generado en los artefactos de la pestaña *Actions* de GitHub.
4. **Instalación:** Conecta tu iPhone al PC, abre **Sideloadly**, arrastra el archivo `.ipa`, introduce tu ID de Apple y pulsa **Start**.
5. **Renovación (Cada 7 días):** Vuelve a firmar e instalar la aplicación para restablecer el periodo de validez.

---

## 5. Resumen del Flujo de Trabajo

| Etapa | Herramienta | Coste |
| :--- | :--- | :--- |
| **Entorno de Desarrollo** | Windows + Flutter SDK | Gratis |
| **Compilación macOS** | GitHub Actions (`macos-latest`) | Gratis |
| **Cuenta de Firma** | Apple ID Gratuito | Gratis |
| **Instalación en iPhone** | Sideloadly / AltStore (Windows) | Gratis |