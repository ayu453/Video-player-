# NOVA — Spatial Media Player

Experimental local-first media player with a Three.js spatial Web interface and Android Media3 playback shell.

## Web
`npm install` then `npm run dev`. Vite serves `app.html`. Build: `npm run build`. Existing `index.html` remains a standalone browser MVP.

## Android
Open `android/` in Android Studio (JDK 17, SDK 35), sync Gradle and run. Playback uses AndroidX Media3 and supported device codecs.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for modules and known limitations. Codec support is device-dependent; this is not a production-certified release and has not yet passed build/device testing.