---
name: install-agoras
type: text/markdown
description: Install the Agoras CLI or one of its layers and verify the command.
---
# install-agoras

Install the Agoras CLI or one of its layers and verify the command.

Agoras requires Python 3.10 or newer. Run `pip install agoras` for the full
command-line tool, which installs agoras-platforms, agoras-core, agoras-media,
and agoras-common with it. For a Python integration that leaves out the CLI,
install only the layer you need: `pip install agoras-common`,
`pip install agoras-media`, `pip install agoras-core`, or
`pip install agoras-platforms`. Verify the install with `agoras --version` and
`agoras --help`. Full instructions live at
[/docs/installation/](/docs/installation/).
