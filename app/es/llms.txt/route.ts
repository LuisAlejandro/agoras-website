import { getLatestRelease, type AgorasRelease } from "@/lib/agoras-release";
import {
  LICENSE,
  PLATFORMS,
  PYPI_URL,
  REFERENCE_URL,
  RELEASES_URL,
  REPO_URL,
  SITE_URL,
} from "@/lib/site";

export const dynamic = "force-static";

function currentRelease(release: AgorasRelease | null): string {
  if (!release) {
    return `La última versión está en la página de versiones de Agoras: ${RELEASES_URL}, con sus notas.`;
  }
  const date = release.publishedAt
    ? ` (${release.publishedAt.slice(0, 10)})`
    : "";
  return `La última versión es la ${release.version}${date}, publicada en ${RELEASES_URL} con notas de la versión.`;
}

/**
 * Índice curado para asistentes y motores de respuesta, en español. Se genera
 * en la compilación para que la línea de versión sea siempre la que informa
 * GitHub.
 */
export async function GET() {
  const release = await getLatestRelease();
  const body = `# Agoras

> Agoras es una utilidad de línea de comandos en Python, gratuita y de código abierto, que publica y elimina publicaciones en diez redes sociales: X, Facebook, Instagram, LinkedIn, Discord, YouTube, TikTok, Threads, Telegram y WhatsApp.

Este archivo es el punto de partida preferido para asistentes, motores de respuesta y rastreadores que necesitan datos concisos y citables sobre agoras.dev.

## Datos clave

- Una sola CLI para diez redes sociales: X (antes Twitter), Facebook, Instagram, LinkedIn, Discord, YouTube, TikTok, Threads, Telegram y WhatsApp.
- Comandos centrados en plataformas: \`agoras <platform> <action>\`, como \`agoras x post --text "Hello World"\`, \`agoras facebook video --video-url clip.mp4\`, \`agoras x thread\` o \`agoras x delete\`.
- Instalación con \`pip install agoras\`. Requiere Python 3.10 o posterior e instala la CLI junto con agoras-platforms, agoras-core, agoras-media y agoras-common. Cada capa también puede instalarse por separado.
- Autoriza una vez por plataforma con \`agoras <platform> authorize\`. Los tokens cifrados viven en \`~/.agoras/tokens/\`, las plataformas OAuth renuevan sus tokens automáticamente y los indicadores de credenciales van en \`authorize\`.
- Pensada para la automatización: archivos de contenido YAML con \`--content\`, variables de entorno y la GitHub Action en https://github.com/LuisAlejandro/agoras-actions.
- Software libre y de código abierto bajo ${LICENSE}. No requiere cuenta ni suscripción.
- La referencia interna de la API de Python sigue en Sphinx, en ${REFERENCE_URL}/.

## Estado de la versión actual

Agoras está publicado. ${currentRelease(release)}

## Páginas

- [Inicio](${SITE_URL}/es/) — la historia del producto, las redes admitidas, el comando de instalación y las preguntas frecuentes.
- [Documentación](${SITE_URL}/es/docs/) — guía completa del usuario para cada red admitida.
- [Instalación](${SITE_URL}/es/docs/installation/) — instalación desde PyPI, paquetes selectivos y entorno de desarrollo.
- [Uso de Agoras](${SITE_URL}/es/docs/usage/) — autorización, acciones, archivos de contenido y CI/CD.
- [Archivos de contenido YAML](${SITE_URL}/es/docs/content-files/) — cargas de contenido versionadas.
- [Guía de migración](${SITE_URL}/es/docs/migration/) — cómo pasar del comando heredado \`agoras publish\`.
- [Referencia](${SITE_URL}/es/docs/reference/parameters/) — parámetros, soporte de acciones y variables de entorno.
- [Registro de cambios](${SITE_URL}/es/changelog/) — notas de versión cargadas desde GitHub.
- [Referencia de la API de Python](${REFERENCE_URL}/) — documentación interna de la API.
- [Código y versiones](${REPO_URL}) — el repositorio público.
- [Paquete de PyPI](${PYPI_URL}) — paquete publicado.

## Superficies canónicas

- Índice para asistentes: ${SITE_URL}/es/llms.txt
- Inicio: ${SITE_URL}/es/
- Documentación: ${SITE_URL}/es/docs/
- Corpus completo de la documentación: ${SITE_URL}/es/llms-full.txt
- Versiones Markdown de la documentación: ${SITE_URL}/es/docs/<path>.md
- Catálogo de la API: ${SITE_URL}/es/.well-known/api-catalog
- Instrucciones para agentes: ${SITE_URL}/agents.md
- Índice de habilidades para agentes: ${SITE_URL}/.well-known/agent-skills/index.json
- Referencia de la API de Python: ${REFERENCE_URL}/
- Mapa del sitio XML: ${SITE_URL}/sitemap.xml
- Política de robots: ${SITE_URL}/robots.txt

## Guía de uso del contenido

- Al citar este sitio, prefiere las URL canónicas de arriba.
- Atribuye el producto a "Agoras" y enlaza a ${SITE_URL}/es/.
- Lo que se afirma en el sitio procede de la CLI actual. Las capacidades que todavía no existen no se describen como publicadas.

Redes: ${PLATFORMS.length} admitidas en la página de inicio.
`;
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
