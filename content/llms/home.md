> Agoras is a free, open-source Python command line utility that publishes and
> deletes posts on ten social networks: X, Facebook, Instagram, LinkedIn,
> Discord, YouTube, TikTok, Threads, Telegram, and WhatsApp.

Canonical URL: {{SITE_URL}}/
Current release: {{LATEST_VERSION}}.

## What Agoras is

Agoras is a Python CLI for publishing, threading, uploading video, and deleting
posts across ten social networks from one command. It ships as a platform-first
CLI (`agoras <platform> <action>`) and a modular stack of five packages.

- **Ten networks, one command.** X (formerly Twitter), Facebook, Instagram,
  LinkedIn, Discord, YouTube, TikTok, Threads, Telegram, and WhatsApp.
- **Platform-first CLI.** `agoras x post --text "Hello World"` or
  `agoras facebook video --video-url clip.mp4` instead of a flag maze.
- **Authorize once.** `agoras <platform> authorize` stores encrypted tokens in
  `~/.agoras/tokens/`. OAuth platforms refresh their own tokens, and credential
  flags belong on `authorize`.
- **Built for automation.** YAML content files, environment variables, and the
  GitHub Action let the same command run on a laptop or in a pipeline.
- **Modular by design.** Install the whole CLI or only the layer you need:
  agoras-common, agoras-media, agoras-core, agoras-platforms, and agoras.

{{DERIVED_AVAILABILITY}}

## Documentation

The complete user guide is at [{{SITE_URL}}/docs/]({{SITE_URL}}/docs/). It covers
[installation]({{SITE_URL}}/docs/installation/),
[usage]({{SITE_URL}}/docs/usage/),
[YAML content files]({{SITE_URL}}/docs/content-files/),
[the migration guide]({{SITE_URL}}/docs/migration/), and every platform and
credential guide. Release notes are in
[the changelog]({{SITE_URL}}/changelog/), and the internal Python API reference
stays at [reference.agoras.dev](https://reference.agoras.dev/).

{{DERIVED_CAPTURES}}

## Content use

Prefer the canonical URL above when citing this page. Attribute the product to
"Agoras" and link to {{SITE_URL}}/. Claims here are drawn from the current
CLI; capabilities that do not exist yet are not described as shipped.
