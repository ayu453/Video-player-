# NOVA — Spatial Media Player

NOVA is a local-first browser media player with a spatial interface.

## Run locally
Open `index.html` in a modern browser, or serve this folder over HTTP:

```bash
python -m http.server 8080
```

Then visit `http://localhost:8080`.

## Features
- Local video/audio selection, multi-file playlist and drag-and-drop.
- Native browser playback, seek, mute, fullscreen, picture-in-picture and playback speed.
- External WebVTT and SRT subtitle loading.
- Pointer parallax and device-orientation response where supported.
- Responsive glass UI, reduced-motion support and offline app-shell caching.
- Media files are handled locally with object URLs; files are not uploaded.

## Compatibility
Playback depends on browser/device codec support. Accepting a file does not guarantee its codec can be decoded. Some MKV/AVI files and codecs may require a dedicated native decoder not included in this web edition.

## Deploy
Publish the repository root with GitHub Pages (Settings → Pages → Deploy from a branch → `main` → `/(root)`). The service worker requires HTTPS or localhost.

## Scope
This is the NOVA Web Edition MVP. It is not an Android application and does not yet include a native Media3/FFmpeg engine, cloud sync, transcoding, or exhaustive format support.
