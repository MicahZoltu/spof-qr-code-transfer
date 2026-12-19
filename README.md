# QR code maker and scanner

A static page with two jobs: turn text into a QR code, and read a QR code with the camera. No build step, no server code, no network requests at runtime.

## Features

- **Make a QR code** — type or paste text and the QR code re-renders as you type. Text is encoded as UTF-8, so emoji and accented characters survive.
- **Scan a QR code** — click "Scan with camera" and point the camera at a QR code. The camera stops on the first result and the decoded text appears in a read-only box you can copy.

## Run locally

`app/` is the web root. Camera access requires a secure context, so the page must be served over `https://` or `http://localhost`; a `file://` page is not granted the camera.

```
cd app && python3 -m http.server
```

Then open <http://localhost:8000>.

That address is a secure context only on the machine running the server, so a second device must load the page over `https://` (a tunnel, or a local certificate that is trusted on that device) or serve a copy of `app/` on the device itself (run `python3 -m http.server` there and open `http://localhost:8000` from that device's browser). Plain `http://` on a LAN address, such as `http://192.168.1.20:8000`, is not a secure context, so the browser denies the camera there.

## Browser support

Current Firefox, Chrome, and Safari. Making a QR code works in any context. Scanning needs camera access, so it only works over `https://` or `http://localhost`, and decoding runs through the jsQR library on a canvas.

## Vendored libraries

| Library | Version | License | Source | SHA-256 of upstream file |
| --- | --- | --- | --- | --- |
| qrcode-generator | 1.4.4 | MIT | <https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js> | `18ae399f81182bc9de916e9c77b195df20cc58d6f2d55a62b085a299f1bf1780` |
| jsQR | 1.4.0 | Apache-2.0 | <https://unpkg.com/jsqr@1.4.0/dist/jsQR.js> | `bc40c8a15196236b2314db0856f72ca0b49980cd5413b8c852a7349f5fee0859` |

Both files are the unminified upstream builds, retrieved 2026-12-19, with a short provenance header added at the top. Each hash covers the upstream file unchanged: the vendored file with its provenance comment block and the blank line after that block removed. The upstream jsQR dist carries no license header of its own; the license is the Apache License, Version 2.0.
