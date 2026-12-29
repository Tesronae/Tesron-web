# TESRON website

Static Astro site. Original single-file design: `TESRON119.html` (not used by the build).

```sh
npm install
npm run dev       # local site at http://localhost:4321
npm run build     # type check, then output to dist/
npm run preview   # serve dist/
```

## Before launch

Copy `.env.example` to `.env` and set the same values at your host. Until `SITE_URL` is set, every page is marked `noindex`.

## Where things are

| Path | Content |
| --- | --- |
| `src/config/site.ts` | Company facts, contact details, social profiles |
| `src/layouts/Base.astro` | Title, description, canonical, share preview, structured data |
| `src/components/home/` | Home page sections |
| `src/pages/` | One file per URL |
| `src/scripts/home/scene3d.js` | 3D crystal with three.js, loaded after the page is visible |
