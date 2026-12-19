# QR code maker and scanner

**S**ecurity and **P**rivacy **O**ver **F**eatures tool for moving data between devices via QR codes.

No server.  No remote APIs.  No external requests.  No analytics.

## Features

- **Make a QR code** - type or paste text and the QR code re-renders as you type. Text is encoded as UTF-8, so emoji and accented characters survive.
- **Scan a QR code** - click "Scan with camera" and point the camera at a QR code. The camera stops on the first result and the decoded text appears in a read-only box you can copy.

## Run locally

The web root is the repository root: the page is `index.html`, and its CSS, JS, and vendor files are in `assets/`. Camera access requires a secure context, so the page must be served over `https://` or `http://localhost`.

Serve it via whatever mechanism you choose.  It can be served differently for each device.

## Browser support

Current Firefox, Chrome, and Safari.

## Vendored libraries

| Library | Version | License | Source | SHA-256 of upstream file |
| --- | --- | --- | --- | --- |
| qrcode-generator | 1.4.4 | MIT | <https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js> | `18ae399f81182bc9de916e9c77b195df20cc58d6f2d55a62b085a299f1bf1780` |
| jsQR | 1.4.0 | Apache-2.0 | <https://unpkg.com/jsqr@1.4.0/dist/jsQR.js> | `bc40c8a15196236b2314db0856f72ca0b49980cd5413b8c852a7349f5fee0859` |
