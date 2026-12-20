/**
 * The landing page's own copy, in each language.
 *
 * Structure — which snippet a section prints, which anchor a section owns —
 * stays in the components. This file holds only the words, so a translation
 * can never move a section or change a command.
 */
import type { Locale } from "./locale.ts";

/** A heading with one emphasized phrase, split around `<em>…</em>`. */
export type Heading = { before: string; emphasis: string; after: string };

export type FaqItem = {
  question: string;
  answer: string;
};

export type HighlightItem = {
  label: string;
  code: string;
  body: string;
};

export type MarketingCopy = {
  hero: {
    heading: Heading;
    lede: string;
    latestRelease: string;
    getStarted: string;
    readDocs: string;
    mastheadLeft: string;
    mastheadRight: string;
    stripLabel: string;
    kicker: string;
    plateLabel: string;
    plateCaption: string;
    plateNote: string;
  };
  install: {
    copy: string;
    copied: string;
    clipboardUnavailable: string;
    copiedNotice: (command: string) => string;
  };
  snippets: {
    /** Comments inside the landing page code samples. */
    authorizeOnce: string;
    asOften: string;
  };
  networks: {
    heading: string;
    note: string;
    guideLink: string;
  };
  authorize: {
    heading: string;
    noteBeforeCode: string;
    noteAfterCode: string;
  };
  automation: {
    heading: string;
    note: string;
    see: string;
    contentFiles: string;
    andThe: string;
    githubAction: string;
  };
  modular: {
    heading: string;
    note: string;
    whatYouGetHeading: string;
    highlights: HighlightItem[];
  };
  faq: {
    heading: string;
    items: FaqItem[];
  };
};

const EN: MarketingCopy = {
  hero: {
    heading: {
      before: "Publish and delete posts on ",
      emphasis: "ten social networks",
      after: " from one command.",
    },
    lede: "Agoras is a Python command line utility for X, Facebook, Instagram, LinkedIn, Discord, YouTube, TikTok, Threads, Telegram, and WhatsApp. Authorize once, then post, thread, upload video, or delete — by hand or from CI.",
    latestRelease: "Latest release",
    getStarted: "Get started",
    readDocs: "Read the docs",
    mastheadLeft: "Publish & delete posts on ten social networks",
    mastheadRight: "Built for the terminal and for CI pipelines",
    stripLabel: "A social network CLI",
    kicker: "A command-line utility for the public square",
    plateLabel: "Plate I",
    plateCaption: "Ten networks, one credential store",
    plateNote: "“Authorize once, then post, thread, upload video, or delete.”",
  },
  install: {
    copy: "Copy",
    copied: "Copied",
    clipboardUnavailable:
      "Clipboard unavailable. Select the command and copy it manually.",
    copiedNotice: (command) => `Copied ${command} to the clipboard.`,
  },
  snippets: {
    authorizeOnce: "# once, per platform",
    asOften: "# as often as you like",
  },
  networks: {
    heading: "Supported networks",
    note: "One CLI, one credential store, one content format. Each platform keeps its own guide and its own action set.",
    guideLink: "Read guide",
  },
  authorize: {
    heading: "Authorize once, post many times",
    noteBeforeCode: "Credentials are stored encrypted under ",
    noteAfterCode:
      ". OAuth platforms refresh their own tokens. Credential flags belong on authorize.",
  },
  automation: {
    heading: "Built for automation",
    note: "Content files, environment variables, and GitHub Actions let the same command run unchanged on a laptop or in a pipeline.",
    see: "See ",
    contentFiles: "content files",
    andThe: " and the ",
    githubAction: "GitHub action.",
  },
  modular: {
    heading: "Modular by design",
    note: "Install the whole CLI, or only the layers you need. Platform support, core logic, media handling, and shared utilities ship as separate packages.",
    whatYouGetHeading: "What you get",
    highlights: [
      {
        label: "Platform-first CLI.",
        code: "agoras x post",
        body: "instead of a flag maze.",
      },
      {
        label: "OAuth callback server.",
        code: "",
        body: "Browser-based authorization where the network supports it.",
      },
      {
        label: "Encrypted token store.",
        code: "",
        body: "Re-authorize once, then keep posting.",
      },
      {
        label: "Delete and thread actions",
        code: "",
        body: "alongside posting, with the same content rules.",
      },
    ],
  },
  faq: {
    heading: "Frequently asked questions",
    items: [
      {
        question: "How do I install Agoras?",
        answer:
          "pip install agoras installs the command-line tool and the four libraries it depends on: agoras-platforms, agoras-core, agoras-media, and agoras-common. That one package is the usual install. A lower layer can be installed on its own for a Python integration that leaves out the CLI.",
      },
      {
        question: "Which Python version does Agoras require?",
        answer: "Agoras requires Python 3.10 or newer.",
      },
      {
        question: "Which social networks does Agoras support?",
        answer:
          "Agoras publishes and deletes posts on X, Facebook, Instagram, LinkedIn, Discord, YouTube, TikTok, Threads, Telegram, and WhatsApp. Each network has its own guide and its own set of actions.",
      },
      {
        question: "How are credentials stored?",
        answer:
          "Authorize once per platform. Agoras stores the encrypted tokens in ~/.agoras/tokens/. Post, thread, video, and delete commands load those tokens, and OAuth platforms refresh them automatically. Credential flags belong on authorize.",
      },
      {
        question: "Can I run Agoras from GitHub Actions?",
        answer:
          "Yes. The same commands run on a laptop and in CI, using a content file or environment variables. The agoras-actions repository provides a GitHub Action for that workflow.",
      },
      {
        question: "What license is Agoras released under?",
        answer:
          "Agoras is free software under the GNU General Public License v3 or later (GPLv3).",
      },
      {
        question: "How do I migrate from Agoras 1.x?",
        answer:
          "Agoras 2.0 replaced agoras publish with a platform-first CLI, such as agoras x post, and split the project into five packages, so Python import paths changed. The legacy publish command was removed in 3.0. The migration guide covers installation, imports, commands, and automation.",
      },
    ],
  },
};

const ES: MarketingCopy = {
  hero: {
    heading: {
      before: "Publica y elimina publicaciones en ",
      emphasis: "diez redes sociales",
      after: " desde un solo comando.",
    },
    lede: "Agoras es una utilidad de línea de comandos en Python para X, Facebook, Instagram, LinkedIn, Discord, YouTube, TikTok, Threads, Telegram y WhatsApp. Autoriza una vez y después publica, crea hilos, sube vídeo o elimina, a mano o desde CI.",
    latestRelease: "Última versión",
    getStarted: "Primeros pasos",
    readDocs: "Leer la documentación",
    mastheadLeft: "Publica y elimina publicaciones en diez redes sociales",
    mastheadRight: "Hecho para la terminal y para pipelines de CI",
    stripLabel: "Una CLI de redes sociales",
    kicker: "Una utilidad de línea de comandos para la plaza pública",
    plateLabel: "Lámina I",
    plateCaption: "Diez redes, un solo almacén de credenciales",
    plateNote:
      "«Autoriza una vez y después publica, crea hilos, sube vídeo o elimina».",
  },
  install: {
    copy: "Copiar",
    copied: "Copiado",
    clipboardUnavailable:
      "No se puede acceder al portapapeles. Selecciona el comando y cópialo manualmente.",
    copiedNotice: (command) => `Se copió ${command} al portapapeles.`,
  },
  snippets: {
    authorizeOnce: "# una vez por plataforma",
    asOften: "# tantas veces como quieras",
  },
  networks: {
    heading: "Redes admitidas",
    note: "Una sola CLI, un solo almacén de credenciales y un solo formato de contenido. Cada plataforma mantiene su propia guía y su propio conjunto de acciones.",
    guideLink: "Leer guía",
  },
  authorize: {
    heading: "Autoriza una vez y publica muchas veces",
    noteBeforeCode: "Las credenciales se guardan cifradas en ",
    noteAfterCode:
      ". Las plataformas OAuth renuevan sus propios tokens. Los indicadores de credenciales van en authorize.",
  },
  automation: {
    heading: "Pensado para la automatización",
    note: "Los archivos de contenido, las variables de entorno y GitHub Actions permiten ejecutar el mismo comando sin cambios en un portátil o en un pipeline.",
    see: "Consulta los ",
    contentFiles: "archivos de contenido",
    andThe: " y la ",
    githubAction: "GitHub action.",
  },
  modular: {
    heading: "Modular por diseño",
    note: "Instala toda la CLI o solo las capas que necesites. El soporte de plataformas, la lógica central, la gestión de medios y las utilidades compartidas se distribuyen como paquetes separados.",
    whatYouGetHeading: "Lo que obtienes",
    highlights: [
      {
        label: "CLI centrada en plataformas.",
        code: "agoras x post",
        body: "en lugar de un laberinto de opciones.",
      },
      {
        label: "Servidor de callback OAuth.",
        code: "",
        body: "Autorización basada en el navegador donde la red lo admite.",
      },
      {
        label: "Almacén de tokens cifrado.",
        code: "",
        body: "Vuelve a autorizar una vez y sigue publicando.",
      },
      {
        label: "Acciones de borrado e hilos",
        code: "",
        body: "junto a la publicación, con las mismas reglas de contenido.",
      },
    ],
  },
  faq: {
    heading: "Preguntas frecuentes",
    items: [
      {
        question: "¿Cómo instalo Agoras?",
        answer:
          "pip install agoras instala la herramienta de línea de comandos y las cuatro bibliotecas de las que depende: agoras-platforms, agoras-core, agoras-media y agoras-common. Ese único paquete es la instalación habitual. Una capa inferior puede instalarse por separado para una integración de Python que prescinda de la CLI.",
      },
      {
        question: "¿Qué versión de Python requiere Agoras?",
        answer: "Agoras requiere Python 3.10 o posterior.",
      },
      {
        question: "¿Qué redes sociales admite Agoras?",
        answer:
          "Agoras publica y elimina publicaciones en X, Facebook, Instagram, LinkedIn, Discord, YouTube, TikTok, Threads, Telegram y WhatsApp. Cada red tiene su propia guía y su propio conjunto de acciones.",
      },
      {
        question: "¿Cómo se guardan las credenciales?",
        answer:
          "Autoriza una vez por plataforma. Agoras guarda los tokens cifrados en ~/.agoras/tokens/. Los comandos de publicar, crear hilos, subir vídeo y borrar cargan esos tokens, y las plataformas OAuth los renuevan automáticamente. Los indicadores de credenciales van en authorize.",
      },
      {
        question: "¿Puedo ejecutar Agoras desde GitHub Actions?",
        answer:
          "Sí. Los mismos comandos funcionan en un portátil y en CI, usando un archivo de contenido o variables de entorno. El repositorio agoras-actions ofrece una GitHub Action para ese flujo de trabajo.",
      },
      {
        question: "¿Bajo qué licencia se publica Agoras?",
        answer:
          "Agoras es software libre bajo la Licencia Pública General de GNU v3 o posterior (GPLv3).",
      },
      {
        question: "¿Cómo migro desde Agoras 1.x?",
        answer:
          "Agoras 2.0 sustituyó agoras publish por una CLI centrada en plataformas, como agoras x post, y dividió el proyecto en cinco paquetes, por lo que cambiaron las rutas de importación de Python. El comando publish heredado se eliminó en 3.0. La guía de migración cubre la instalación, las importaciones, los comandos y la automatización.",
      },
    ],
  },
};

export const MARKETING: Record<Locale, MarketingCopy> = { en: EN, es: ES };
