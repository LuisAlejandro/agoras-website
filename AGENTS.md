<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Agoras website: agent guide

Public site for Agoras (`https://agoras.dev`). The Python package lives in
`LuisAlejandro/agoras`. The internal API reference stays on Sphinx at
`https://reference.agoras.dev`.

## Stack

- Next.js 16.4.6, React 19.3.1, Tailwind CSS 4 via PostCSS.
- The `typescript` package is the TypeScript 6 API build (`@typescript/typescript6`). `@typescript/native` is TypeScript 7. ESLint resolves `typescript`; keep both.
- Deploys to Netlify through the Next.js runtime (`netlify.toml`, `publish = ".next"`). `next build` writes `.next`, and `@netlify/plugin-nextjs` serves route handlers and ISR.
- Node 24 (`NODE_VERSION` in `netlify.toml`, `node:24-bookworm-slim` in `Dockerfile`).

## Commands

Prefer Docker through Make (`Dockerfile`, `docker-compose.yml`, `Makefile`):

| Intent | Command |
| --- | --- |
| Start the container | `make start` |
| Install deps in container | `make dependencies` |
| Dev server | `make serve` → http://localhost:3200 |
| Production build | `make build` |
| Lint | `make lint` |
| Format check and type-check | `make test` |
| Format | `make format` |

On the host: `npm run dev`, `npm run build`, `npm run lint`, `npm run format:check`, `npm run type-check`, `npm run format`.

The dev server listens on port 3200 inside the container and on the host. `HOST_PORT` overrides the published host port (`HOST_PORT=3300 make serve`). `npm run dev` on the host always uses 3200.

## Layout

- `app/layout.tsx`, `app/page.tsx`, `app/globals.css`: placeholder shell so `next dev` and `next build` succeed. The landing page and docs replace this shell in later work.
- `lib/site.ts`: canonical URL, reference URL, repository, PyPI, GitHub Actions repo, Discord, license, and the ten supported networks.
- `lib/features.ts`: `FEATURE_BLOG` and its `NEXT_PUBLIC` mirror. Both default off.
- `next.config.ts`: `trailingSlash: true`, the blog feature-flag parity guard, and placeholder `headers()`, `rewrites()`, `redirects()`, `withMDX`, and `withSentryConfig`.
- `.env.example`: documented environment variables. All optional. A missing `.env` is the default.

## Rules

- **Canonical product repo is `LuisAlejandro/agoras`.** `REPO_URL` and `RELEASES_URL` point there. This website repo is `LuisAlejandro/agoras-website`.
- **Both blog flags or neither.** `next.config.ts` throws when `FEATURE_BLOG` and `NEXT_PUBLIC_FEATURE_BLOG` disagree, and when either is set to a value other than `0` or `1`. Unset and `0` are both off.
- **Static headers live in `netlify.toml`.** They cover `/_next/static/*`, `/assets/agoras/*`, `/fonts/*`, plus `X-Content-Type-Options` and `Referrer-Policy`. Headers for a rendered route belong in `next.config.ts` `headers()` or in the route handler.
- **Dev port is 3200.** Documented in `README.md`. `HOST_PORT` changes the host side of the Docker mapping.
- **`withSentryConfig` will be imported from `@sentry/nextjs/config`.** The root `@sentry/nextjs` export does not provide it. Until that package is added, the local wrapper is a no-op.

## Conventions

- Commit subjects use the gitchangelog tags: `[ADD]`, `[FIX]`, `[REF]`, `[DEL]`. Append `!cosmetic` for non-user-facing work.
- Formatting is Prettier with `printWidth: 80`, `semi`, double quotes, `trailingComma: es5`.
- Lint is `eslint` with `eslint-config-next` (core-web-vitals and TypeScript). Ignores: `.next/`, `build/`, `next-env.d.ts`, `.source/`.
- Path alias `@/*` maps to the repo root.
- Work on `develop`. Pull requests target `develop`. `master` is production.
- Name feature branches `feature/<slug>` and fix branches `bugfix/<slug>`.

## Editing guidance

- Read the relevant file before editing.
- Keep product facts in `lib/site.ts`.
- Before handing work back, run `npm run lint`, `npm run format:check`, `npm run type-check`, and `npm run build` with no `.env` file.
