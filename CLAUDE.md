# Portflow Chrome Extension

## Goal

Build a **Chrome browser extension** that replicates the functionality of the existing
**Safari Web Extension** in [example-safari/](example-safari/), and **publish it to the
Chrome Web Store** so users can install it easily and receive automatic updates.

The Safari extension in `example-safari/` is the **reference implementation** — the Chrome
version should match its behaviour. Do not modify the Safari project; treat it as read-only
source material.

## Context

This extension adds **Open ICT–specific functionality to Portflow** at Hogeschool Utrecht (HU).

- **Portflow** (`portfolio.drieam.app`, also `*.portflow.io` / `*.drieam.app`) is a student
  portfolio app, embedded as an **LTI tool in an iframe** inside **Canvas** (`canvas.hu.nl` /
  `*.hu.nl`).
- The extension is aimed at **coaches** in the Open ICT program who view student portfolios
  and evaluation requests through Canvas → Portflow.
- **UI text and code comments are in Dutch** — keep this in the Chrome version.

## What the extension does (port this feature)

Reference source: `example-safari/SafariPortflowCoachDashboard/Shared (Extension)/Resources/`

1. **Bearer token capture** (`background.js`): a non-blocking `webRequest.onSendHeaders`
   listener intercepts the `Authorization: Bearer <JWT>` header on requests to
   `*.portflow.io` / `*.hu.nl` / `*.drieam.app` and stores it in `chrome.storage.local`
   (and `chrome.storage.session`) as `portflow_token` `{ token, timestamp }`.
2. **Popup** (`popup.html` / `popup.js`): shows the captured token and when it was captured,
   with a copy button so the token can be used in other scripts.

The content-script features in the original Safari extension (Canvas iframe maximize, token
panel, the Open ICT student-scores dashboard) are **out of scope** and are not ported.

Permissions used: `storage`, `webRequest`, and `host_permissions` for the
Canvas / Portflow / Drieam domains.

## Safari → Chrome porting notes

The manifest is already **Manifest V3**, but Safari and Chrome differ in important ways:

- **Background**: Safari uses `"background": { "scripts": [...] }`. Chrome MV3 requires a
  **service worker**: `"background": { "service_worker": "background.js", "type": "module" }`.
- **API namespace**: `background.js` uses `browser.runtime.*`. Chrome uses `chrome.*` by
  default — switch to `chrome.*` (or bundle the `webextension-polyfill`).
- **Action icon**: `default_icon` is an `.svg` in Safari; Chrome needs **PNG** icons.
- **`webRequest`**: only observation (`onSendHeaders`) is used, not blocking — this is allowed
  in Chrome MV3, so no `declarativeNetRequest` migration is needed.
- `chrome.storage.session` is supported in Chrome MV3.
- Drop the Xcode wrapper entirely — a Chrome extension is just the web resources + manifest.

## Publishing to the Chrome Web Store

- Requires a **Chrome Web Store developer account** (one-time \$5 registration fee).
- Submission is a **ZIP** of the extension directory (manifest at the root).
- Needs store listing assets: icons, screenshots, description, privacy disclosure.
- Once published, Chrome **auto-updates** users when a new version (bumped `manifest.json`
  `version`) is published and approved.
- Be ready to justify the broad `<all_urls>` host permission in review; consider narrowing
  host permissions to the Canvas/Portflow/Drieam domains actually used.

## Project layout (intended)

- `example-safari/` — read-only reference Safari extension.
- `chrome-extension/` — the Chrome MV3 extension source (display name "Portflow Token
  Capture"). Load it locally via `chrome://extensions` → Developer mode → Load unpacked.
  This folder is also the future Chrome Web Store zip target (manifest at its root).
