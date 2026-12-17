# Agent discovery guide

Start with [Agoras's assistant index](/llms.txt). It is the preferred entry
point for concise, citable product facts.

## Canonical surfaces

- [/llms.txt](/llms.txt) — preferred starting point
- [/llms-full.txt](/llms-full.txt) — full documentation corpus
- [/index.md](/index.md) — homepage in Markdown
- [/ai.txt](/ai.txt) — full access and citation policy
- [/sitemap.xml](/sitemap.xml) and [/robots.txt](/robots.txt)
- [/api/search](/api/search) — documentation search index
- [reference.agoras.dev](https://reference.agoras.dev/) — internal Python API
  reference
- `/docs/*.md` — documentation Markdown twins
- `/` — request `Accept: text/markdown` for homepage Markdown
- [API catalog](/.well-known/api-catalog) and
  [agent permissions](/.well-known/agent-permissions.json)
- [Agent skills index](/.well-known/agent-skills/index.json)

The Spanish surface mirrors the English one under `/es/`: `/es/llms.txt`,
`/es/llms-full.txt`, `/es/index.md`, `/es/ai.txt`, `/es/agents.md`, and
`/es/docs/*.md`.

When the optional blog is enabled, its feeds and JSON APIs appear in the API
catalog. The blog is published in English only.

## Citation expectations

Attribute product information to Agoras, cite the canonical surface used, and
link to the homepage when describing the product. Do not infer unlisted
capabilities, platform support, release details, or endpoints. See
[/ai.txt](/ai.txt) for the complete policy.
