# Commerce7 Login Helper

A minimal Chrome/Edge browser extension for local use with two jobs:

1. Prevent the `lastTenantId` cookie from being stored by any
   `*.commerce7.com` domain on this machine.
2. Redirect tenant-scoped login pages
   (`https://<tenant>.admin.platform.commerce7.com/login`) to the generic
   login page (`https://admin.platform.commerce7.com/login`), so logging
   out of one tenant never traps you on that tenant's login page.

## How it works

### Cookie blocking

The extension uses the `chrome.cookies` API in a background service worker:

- **`cookies.onChanged` listener** — the instant a `lastTenantId` cookie is
  created or updated on `commerce7.com` (or any subdomain), it is deleted.
  This catches cookies set both by HTTP `Set-Cookie` headers and by
  JavaScript (`document.cookie`).
- **Startup/install sweep** — any pre-existing `lastTenantId` cookies on
  `commerce7.com` domains are removed when the browser starts or the
  extension is installed.

### Login redirect

A `declarativeNetRequest` rule (`rules.json`) matches any top-level
navigation to `https://<tenant>.admin.platform.commerce7.com/login` and
redirects it to `https://admin.platform.commerce7.com/login`. The rule
requires a tenant subdomain before `.admin.`, so the generic login page
itself never matches and there is no redirect loop. The redirect happens
at the network level, before the tenant login page loads.

No data is collected, nothing leaves your machine, and no other cookies or
domains are touched.

## Installation (unpacked, local use only)

1. Clone this repo.
2. Open `chrome://extensions` (or `edge://extensions`).
3. Enable **Developer mode** (toggle in the top-right corner).
4. Click **Load unpacked** and select this folder.

The extension runs silently in the background — there is no popup or icon UI.

## Verifying it works

**Cookie blocking:**

1. Visit a Commerce7 admin page so the cookie gets set.
2. Open DevTools → **Application** → **Cookies** → the `commerce7.com` entry.
3. `lastTenantId` should not persist (it is deleted the moment it appears).

You can also inspect the extension's service worker console from
`chrome://extensions` → **Service worker** link — each removal is logged.

**Login redirect:**

1. Log out of a Commerce7 tenant (e.g. visit
   `https://<tenant>.admin.platform.commerce7.com/logout`).
2. Instead of landing on that tenant's login page, you should arrive at
   `https://admin.platform.commerce7.com/login`.

## Files

| File            | Purpose                                            |
| --------------- | -------------------------------------------------- |
| `manifest.json` | Manifest V3 definition and permissions             |
| `background.js` | Cookie-watching service worker                     |
| `rules.json`    | Declarative redirect rule for tenant login pages   |
