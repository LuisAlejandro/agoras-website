import { getLatestRelease } from "@/lib/agoras-release";
import { homeHref, DEFAULT_LOCALE, type Locale } from "@/lib/i18n/locale";
import { MARKETING } from "@/lib/i18n/marketing";
import {
  getMarketingNarrative,
  latestLine,
  substituteMarketingPlaceholders,
} from "@/lib/markdown/marketing-copy";
import { hasDocsPage } from "@/lib/source";
import {
  ACTIONS_REPO_URL,
  APP_NAME,
  LICENSE,
  PLATFORMS,
  PYPI_URL,
  REFERENCE_URL,
  REPO_URL,
  SITE_URL,
} from "@/lib/site";

/** A docs URL in `locale`, falling back to the locale's docs hub. */
function docsHref(locale: Locale, slugs: string[]): string {
  const home = homeHref(locale);
  if (locale === DEFAULT_LOCALE || hasDocsPage(slugs, locale)) {
    const suffix = slugs.length > 0 ? `${slugs.join("/")}/` : "";
    return `${SITE_URL}${home}docs/${suffix}`;
  }
  return `${SITE_URL}${home}docs/`;
}

/**
 * The derived sections of the homepage twin, in one language.
 *
 * The facts come from the same arrays the page renders — `PLATFORMS`,
 * `MARKETING` and the site constants — so the Markdown cannot claim a network
 * or answer a question the page does not show, in either language.
 */
function derivedSections(locale: Locale): {
  availability: string;
  captures: string;
} {
  const faq = MARKETING[locale].faq.items;
  const platformLinks = PLATFORMS.map(
    (platform) => `- [${platform.label}](${docsHref(locale, [platform.id])})`
  ).join("\n");
  const questions = faq
    .map((item) => `### ${item.question}\n\n${item.answer}`)
    .join("\n\n");

  if (locale === "en") {
    const availability = `## Install and availability

- Install: \`pip install agoras\` requires Python 3.10 or newer and installs
  the CLI with the four libraries it depends on: agoras-platforms, agoras-core,
  agoras-media, and agoras-common.
- Selective install: each package can be installed on its own for a Python
  integration that leaves out the CLI.
- Networks: X (formerly Twitter), Facebook, Instagram, LinkedIn, Discord,
  YouTube, TikTok, Threads, Telegram, and WhatsApp.
- Authorization: run \`agoras <platform> authorize\` once per platform. Encrypted
  tokens live in \`~/.agoras/tokens/\`, OAuth platforms refresh tokens
  automatically, and credential flags belong on \`authorize\`.
- Automation: publish from YAML content files with \`--content\`, environment
  variables, or the GitHub Action at ${ACTIONS_REPO_URL}.
- License: free and open source under ${LICENSE}. No account or subscription is
  required.
- Source: ${REPO_URL}
- Package: ${PYPI_URL}
- Python API reference: ${REFERENCE_URL}/`;

    const captures = `## Supported networks

${platformLinks}

Each network has its own guide and action set. See the
[action support matrix](${docsHref(locale, ["reference", "action-support"])})
and the [complete parameter reference](${docsHref(locale, ["reference", "parameters"])}).

## Questions

${questions}`;

    return { availability, captures };
  }

  const availability = `## Instalación y disponibilidad

- Instalación: \`pip install agoras\` requiere Python 3.10 o posterior e instala
  la CLI junto con las cuatro bibliotecas de las que depende:
  agoras-platforms, agoras-core, agoras-media y agoras-common.
- Instalación selectiva: cada paquete puede instalarse por separado para una
  integración de Python que prescinda de la CLI.
- Redes: X (antes Twitter), Facebook, Instagram, LinkedIn, Discord, YouTube,
  TikTok, Threads, Telegram y WhatsApp.
- Autorización: ejecuta \`agoras <platform> authorize\` una vez por plataforma.
  Los tokens cifrados viven en \`~/.agoras/tokens/\`, las plataformas OAuth
  renuevan los tokens automáticamente y los indicadores de credenciales van en
  \`authorize\`.
- Automatización: publica desde archivos de contenido YAML con \`--content\`,
  variables de entorno o la GitHub Action en ${ACTIONS_REPO_URL}.
- Licencia: software libre y de código abierto bajo ${LICENSE}. No requiere
  cuenta ni suscripción.
- Código fuente: ${REPO_URL}
- Paquete: ${PYPI_URL}
- Referencia de la API de Python: ${REFERENCE_URL}/`;

  const captures = `## Redes admitidas

${platformLinks}

Cada red tiene su propia guía y su propio conjunto de acciones. Consulta la
[matriz de acciones admitidas](${docsHref(locale, ["reference", "action-support"])})
y la [referencia completa de parámetros](${docsHref(locale, ["reference", "parameters"])}).

## Preguntas

${questions}`;

  return { availability, captures };
}

/**
 * Markdown twin of the homepage, generated at build time from the same arrays
 * the page renders. Answer engines and assistants get the claims as text, and
 * the network and FAQ lists cannot drift from the HTML.
 *
 * This is the only homepage Markdown renderer in each language: `/index.md`,
 * `/es/index.md` and the `.md` twin route all serve its output, so there is one
 * document per language to keep truthful.
 */
export async function marketingMarkdown(
  locale: Locale = DEFAULT_LOCALE
): Promise<string> {
  const release = await getLatestRelease();
  const { availability, captures } = derivedSections(locale);

  // The authored corpus carries placeholders for the derived sections, so the
  // prose stays editable without the layout living in two places.
  const narrative = substituteMarketingPlaceholders(
    getMarketingNarrative(locale),
    availability,
    captures,
    latestLine(release, locale)
  );

  return `# ${APP_NAME}

${narrative}

---

${locale === "es" ? "Instantánea generada el" : "Snapshot generated at"}: ${new Date().toISOString()}
`;
}
