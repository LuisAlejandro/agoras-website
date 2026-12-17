> Agoras es una utilidad de línea de comandos en Python, gratuita y de código
> abierto, que publica y elimina publicaciones en diez redes sociales: X,
> Facebook, Instagram, LinkedIn, Discord, YouTube, TikTok, Threads, Telegram y
> WhatsApp.

URL canónica: {{SITE_URL}}/es/
Versión actual: {{LATEST_VERSION}}.

## Qué es Agoras

Agoras es una CLI de Python para publicar, crear hilos, subir vídeo y eliminar
publicaciones en diez redes sociales desde un solo comando. Se distribuye como
una CLI centrada en plataformas (`agoras <platform> <action>`) y un conjunto
modular de cinco paquetes.

- **Diez redes, un solo comando.** X (antes Twitter), Facebook, Instagram,
  LinkedIn, Discord, YouTube, TikTok, Threads, Telegram y WhatsApp.
- **CLI centrada en plataformas.** `agoras x post --text "Hello World"` o
  `agoras facebook video --video-url clip.mp4` en lugar de un laberinto de
  opciones.
- **Autoriza una vez.** `agoras <platform> authorize` guarda tokens cifrados en
  `~/.agoras/tokens/`. Las plataformas OAuth renuevan sus propios tokens y los
  indicadores de credenciales van en `authorize`.
- **Pensada para la automatización.** Los archivos de contenido YAML, las
  variables de entorno y la GitHub Action permiten ejecutar el mismo comando en
  un portátil o en un pipeline.
- **Modular por diseño.** Instala toda la CLI o solo la capa que necesites:
  agoras-common, agoras-media, agoras-core, agoras-platforms y agoras.

{{DERIVED_AVAILABILITY}}

## Documentación

La guía completa está en [{{SITE_URL}}/es/docs/]({{SITE_URL}}/es/docs/). Cubre
[la instalación]({{SITE_URL}}/es/docs/installation/),
[el uso]({{SITE_URL}}/es/docs/usage/),
[los archivos de contenido YAML]({{SITE_URL}}/es/docs/content-files/),
[la guía de migración]({{SITE_URL}}/es/docs/migration/) y cada guía de
plataforma y de credenciales. Las notas de versión están en
[el registro de cambios]({{SITE_URL}}/es/changelog/) y la referencia interna de
la API de Python sigue en [reference.agoras.dev](https://reference.agoras.dev/).

{{DERIVED_CAPTURES}}

## Uso del contenido

Al citar esta página, usa la URL canónica de arriba. Atribuye el producto a
"Agoras" y enlaza a {{SITE_URL}}/es/. Lo que se afirma aquí procede de la CLI
actual; las capacidades que todavía no existen no se describen como publicadas.
