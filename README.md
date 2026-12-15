# MY ID — mobile identity UI prototype

A responsive, single-file front-end demo based on the mobile screens supplied for this project.

## Screens

- Home dashboard with identity and digital-wallet service cards
- PIN-screen preview with masked indicators and a disabled keypad illustration
- Mobile ID-style demo card with a scrolling disclaimer and a 30-second decorative pattern cycle
- Enlarged pattern preview screen
- Scrollable settings dialog

The interface is a visual prototype only. The changing pattern is not a valid or scannable QR credential. The demo does not accept or verify PINs, authenticate users, scan codes, update identity details, or save/transmit personal data. Personal information shown in examples is synthetic or masked.

## Run locally

Open `index.html` directly, or serve the repository with any static file server. No build step or external dependency is required.

## Checks

```sh
node --test scripts/daily-site-builder.test.mjs
```

GitHub Pages can host the static page from the repository root.
