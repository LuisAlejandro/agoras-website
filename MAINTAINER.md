# Maintainer Guide

Quick reminders for the Agoras website.

## Feature work

1. Plan and implement on a feature branch (`feature/*` → `develop`).
2. Run lint, the format check, the type check, and the production build, then open or update a pull request to `develop`.

Repeat until ready to ship.

## Commit messages

Subjects feed `HISTORY.md` via gitchangelog.

- `[ADD]` — Added (new user-facing capability)
- `[FIX]` — Fixed (bug or broken behavior)
- `[REF]` — Changed (behavior change that is not a new feature)
- `[DEL]` — Removed

Format: `[TAG] Imperative user-facing summary.` Non-user-facing work (dependencies, lint, CI): append `!cosmetic`, `!refactor`, or `!wip`, or use a `CI:` prefix, so it is omitted from HISTORY.

## Checks

On the host:

- `npm run lint`
- `npm run format:check`
- `npm run type-check`
- `npm run build`

With Docker: `make lint`, `make format`, `make test`, `make build`. `make test` runs the format check and the type check. The dev server is `make serve` at <http://localhost:3200>. `HOST_PORT` overrides the published host port.

Content checks (`docs:check`, `i18n:check`, `markdown:check`, `blog:check`) are added with the specs that introduce them.

## Branches

- `develop` — default branch. Pull requests target `develop`.
- `master` — production.
- `release/*` — release branches. `.github/workflows/push.yml` runs on `master` and `release/**`.

## Pull request CI

- **Pull Request** — `.github/workflows/pr.yml` on pull requests to `develop` (Filter, Build, Code Quality).
- **Push** — `.github/workflows/push.yml` on `master` and `release/**`, ending in Release Gate.
- **Publish Release** — `.github/workflows/release.yml` when a GitHub release is published.

## Version

`.bumpversion.cfg` tracks `package.json` `"version"` and the `Current version:` line in `README.md`. The post-bump hook refreshes `package-lock.json` with `npm install --package-lock-only --ignore-scripts`.

Current version: see `README.md`.

## Before publishing

- Tools: `git`, Docker (running), `make`, `gh`, bumpversion, GPG (`user.signingkey`).
- Clean working tree (a release stops if format mutates files).
- `develop` accepts pull requests with the checks from `pr.yml`.
- `master` restricts pushes.
- Tags are created by maintainers.
