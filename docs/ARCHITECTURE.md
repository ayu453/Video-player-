# NOVA architecture

- `src/shared`: cross-feature TypeScript contracts and visual settings.
- `src/spatial`: bounded pointer/gyro parallax and motion physics.
- `src/adaptive`: browser capability detection and frame-time quality tiers.
- `src/web`: Three.js spatial scene and browser media UI.
- `android`: Kotlin/Compose shell with AndroidX Media3 playback.

## Web
Run `npm install`, then `npm run dev`. Open the Vite URL and use `app.html`. Build with `npm run build`. The earlier `index.html` standalone player remains available.

## Android
Open `android/` in Android Studio using JDK 17 and Android SDK 35, sync Gradle and run the app.

## Limitations
Codec support depends on browser or Android device decoder support. No bundled FFmpeg, universal codec guarantee, custom native decoder, Android 3D renderer, thermal sensor integration, library database, subtitle manager in Android, sync, transcoding, signed APK or automated test suite is provided. The Android project and web build must be compiled and device-tested before release. Motion input may require secure context and user permission.