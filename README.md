# Commerce7 lastTenantId Cookie Blocker

A minimal Chrome/Edge browser extension with one job: prevent the
`lastTenantId` cookie from being stored by any `*.commerce7.com` domain
on this machine.

## How it works

The extension uses the `chrome.cookies` API in a background service worker:

- **`cookies.onChanged` listener** — the instant a `lastTenantId` cookie is
  created or updated on `commerce7.com` (or any subdomain), it is deleted.
  This catches cookies set both by HTTP `Set-Cookie` headers and by
  JavaScript (`document.cookie`).
- **Startup/install sweep** — any pre-existing `lastTenantId` cookies on
  `commerce7.com` domains are removed when the browser starts or the
  extension is installed.

No data is collected, nothing leaves your machine, and no other cookies or
domains are touched.

## Installation (unpacked, local use only)

1. Clone this repo.
2. Open `chrome://extensions` (or `edge://extensions`).
3. Enable **Developer mode** (toggle in the top-right corner).
4. Click **Load unpacked** and select this folder.

The extension runs silently in the background — there is no popup or icon UI.

## Verifying it works

1. Visit a Commerce7 admin page so the cookie gets set.
2. Open DevTools → **Application** → **Cookies** → the `commerce7.com` entry.
3. `lastTenantId` should not persist (it is deleted the moment it appears).

You can also inspect the extension's service worker console from
`chrome://extensions` → **Service worker** link — each removal is logged.

## Files

| File            | Purpose                                        |
| --------------- | ---------------------------------------------- |
| `manifest.json` | Manifest V3 definition and permissions         |
| `background.js` | Cookie-watching service worker (all the logic) |
