# AshkanHost — Phase 48

## PWA & Mobile Experience

Phase 48 adds an installable Progressive Web App foundation and an offline-first shell for AshkanHost.

### Included
- Web App Manifest via `src/app/manifest.ts`
- 192px and 512px AshkanHost app icons
- Service worker at `public/sw.js`
- Locale-aware offline page at `/[locale]/offline`
- Browser install prompt component
- Standalone app metadata and theme colors
- Offline cache fallback for same-origin GET requests
- Persian/RTL and English/LTR support

### Run
```bash
npm run dev
```

Open the site in a supported browser and use the browser's install control, or wait for the AshkanHost install prompt when the browser exposes the install event.

### Notes
The service worker never fabricates application data. Cached responses are used only when the network request fails. Dynamic authenticated data remains provider/server authoritative.
