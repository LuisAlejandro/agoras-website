# Marketing narrative corpus

`home.md` holds reviewed narrative prose for `/index.md`. Do not copy derived
capability or network lists, FAQ answers, licence terms, or release facts into
this corpus. Networks come from `lib/site.ts`, FAQ answers come from
`lib/i18n/marketing.ts`, and release facts use the lookup in
`lib/agoras-release.ts` and shared site constants.

The feature bullets in `home.md` are authored narrative, not a replacement for
the derived install, network, or FAQ sections.

Use `{{SITE_URL}}` in authored links; `/index.md` substitutes the canonical
site URL from `lib/site.ts` at build time. Use `{{LATEST_VERSION}}` instead of a
literal release version. Do not add app versions or release dates here.
