# AshkanHost — Phase 47

## SEO, Accessibility & Performance Foundation

Phase 47 strengthens the public experience with production-oriented metadata, discoverability, accessibility and reduced-motion behavior.

### Highlights
- Global Metadata API configuration.
- Locale-aware page metadata for Persian and English.
- Open Graph and Twitter metadata.
- Canonical language alternates for `/fa` and `/en`.
- Generated `sitemap.xml` with public localized routes.
- Generated `robots.txt` with private application areas excluded.
- Keyboard skip link for the homepage.
- Accessible navigation and focus-visible states.
- Reduced-motion support for users who request it at OS/browser level.
- Public platform status strip below the hero slider.
- No fabricated operational telemetry; the strip links to the existing status system.

### Main files
- `src/app/layout.tsx`
- `src/app/[locale]/layout.tsx`
- `src/app/[locale]/page.tsx`
- `src/app/sitemap.ts`
- `src/app/robots.ts`
- `src/app/globals.css`

### Environment
```env
NEXT_PUBLIC_SITE_URL=https://your-domain.example
```

### Version
`0.47.0`
