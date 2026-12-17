# Agoras website

Next.js site for [agoras.dev](https://agoras.dev). The Python package lives in
[LuisAlejandro/agoras](https://github.com/LuisAlejandro/agoras). The internal
API reference stays on Sphinx at
[reference.agoras.dev](https://reference.agoras.dev).

Current version: 0.1.0

License: GPL-3.0-or-later (`LICENSE`).

The dev server listens on port **3200** so it can run beside mash-website on
3100. Baseline toolchain, Netlify configuration, and CI checks follow that
template.

## Local development

With Docker, `HOST_PORT` overrides the published host port. The process inside
the container still listens on 3200, which is also the port `npm run dev` uses
on the host.

```bash
make serve              # http://localhost:3200
HOST_PORT=3300 make serve
npm run dev             # http://localhost:3200, without Docker
npm run lint
npm run format:check
npm run type-check
npm run build           # writes .next for the Netlify Next.js runtime
```

`.env` is gitignored and optional. The default build and dev server use none.
Copy `.env.example` when configuring an optional module (blog, error
reporting, analytics). Both `FEATURE_BLOG` and `NEXT_PUBLIC_FEATURE_BLOG` must
be `1`, or both left unset / `0`.

## Branches

`develop` is the default branch. Pull requests target `develop`. `master` is
production.

## Deploy

`npm run build` writes `.next/`. Netlify serves that build with
`@netlify/plugin-nextjs` (`netlify.toml`, `publish = ".next"`, Node 24). Route
handlers and ISR stay in this app.

## Checks

Pull requests to `develop` run, inside Docker: `npm ci`, `npm run lint`,
`npm run format:check`, `npm run type-check`, and `npm run build`
(`.github/workflows/pr.yml`). Content checks (`docs:check`, `i18n:check`,
`markdown:check`, `blog:check`) are added with the work that introduces them.
