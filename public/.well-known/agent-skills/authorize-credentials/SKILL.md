---
name: authorize-credentials
type: text/markdown
description: Authorize Agoras credentials once per network and store encrypted tokens.
---
# authorize-credentials

Authorize Agoras credentials once per network and store encrypted tokens.

Run `agoras <platform> authorize` once for each network you publish to: `x`,
`facebook`, `instagram`, `linkedin`, `discord`, `youtube`, `tiktok`, `threads`,
`telegram`, or `whatsapp`. Credential flags belong on `authorize`; action
commands such as `agoras x post` load encrypted tokens from `~/.agoras/tokens/`
or from environment variables. OAuth platforms refresh their own tokens
automatically. See [/docs/usage/](/docs/usage/) and each network's credential
guide under `/docs/credentials/`.
