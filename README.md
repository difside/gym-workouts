# Gym Workouts

A mobile-first workout tracker prototype that is being prepared for a public, cloud-backed product.

## Current app

The current app is a static web MVP served from `index.html` with separated source files:

- `src/styles.css` - UI styling.
- `src/app.js` - workout rendering, timers, progress tracking, local storage, and media behavior.
- `docs/architecture.md` - scale-up architecture for public launch and future KMP mobile clients.
- `docs/api-contract.md` - first version of the web/mobile API contract.
- `supabase/schema.sql` - starter relational schema for the backend migration.

## Run locally

```bash
python3 -m http.server 8765 --bind 0.0.0.0
```

Open:

`http://127.0.0.1:8765/index.html`

## Public product direction

The production architecture should move persistent data out of browser `localStorage` and into Supabase/Postgres, with media stored in cloud storage/CDN and a versioned API shared by web and future Kotlin Multiplatform mobile apps.
