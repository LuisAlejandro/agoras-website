/**
 * The chrome every page shares, in each language: navigation, the language
 * control, the consent banner, the changelog wrapper, and the status pages.
 *
 * Only the current language is ever rendered, so this file holds no fallback
 * copy. A key missing from a locale is a type error, not a silent English
 * string on a Spanish page.
 */
import type { Locale } from "./locale.ts";

export type StatusCopy = {
  eyebrow: string;
  heading: string;
  body: string;
  reference: string;
  retry: string;
  home: string;
  docs: string;
};

export type UiCopy = {
  skipLink: string;
  externalNote: string;
  header: {
    homeAria: string;
    menuOpen: string;
    menuClose: string;
    navAria: string;
    docs: string;
    install: string;
    apiReference: string;
    changelog: string;
    blog: string;
    github: string;
    pypi: string;
  };
  languageSwitch: {
    /** The link names the language it leads to, in the language it leaves. */
    label: string;
    ariaLabel: string;
  };
  docs: {
    /** The docs navigation title and its link back to the homepage. */
    title: string;
    home: string;
    documentation: string;
    breadcrumbsAria: string;
    searchPlaceholder: string;
  };
  footer: {
    navAria: string;
    licenseBefore: string;
    licenseLink: string;
    maintainer: string;
    docs: string;
    changelog: string;
    apiReference: string;
    github: string;
    pypi: string;
    discord: string;
    contributing: string;
  };
  changelog: {
    title: string;
    description: string;
    heading: string;
    lede: string;
    releaseLanguageNote: string;
    viewOnGitHub: string;
    preRelease: string;
    fallbackBefore: string;
    releasesPage: string;
    fallbackAfter: string;
    historyBefore: string;
    historyLink: string;
    historyAfter: string;
  };
  consent: {
    ariaLabel: string;
    text: string;
    allow: string;
    deny: string;
  };
  status: {
    notFound: StatusCopy & { title: string };
    error: StatusCopy;
    globalError: StatusCopy;
  };
};

const EN: UiCopy = {
  skipLink: "Skip to content",
  externalNote: "(opens in a new tab)",
  header: {
    homeAria: "Agoras, home",
    menuOpen: "Open menu",
    menuClose: "Close menu",
    navAria: "Primary",
    docs: "Docs",
    install: "Install",
    apiReference: "API Reference",
    changelog: "Changelog",
    blog: "Blog",
    github: "GitHub",
    pypi: "PyPI",
  },
  languageSwitch: {
    label: "Español",
    ariaLabel: "View this site in Spanish",
  },
  docs: {
    title: "Agoras docs",
    home: "Home",
    documentation: "Documentation",
    breadcrumbsAria: "Breadcrumbs",
    searchPlaceholder: "Search the docs",
  },
  footer: {
    navAria: "Footer",
    licenseBefore: "Agoras is free software under the ",
    licenseLink: "GNU GPLv3.",
    maintainer: "Maintained by Luis Alejandro Martínez Faneyth.",
    docs: "Docs",
    changelog: "Changelog",
    apiReference: "API Reference",
    github: "GitHub",
    pypi: "PyPI",
    discord: "Discord",
    contributing: "Contributing",
  },
  changelog: {
    title: "Changelog",
    description:
      "Release notes for Agoras, loaded from GitHub Releases. Each note lists the version, publication date, and changes.",
    heading: "Changelog",
    lede: "Release notes for Agoras, loaded from GitHub. Each entry links to the release that published it.",
    releaseLanguageNote: "Release notes are published in English.",
    viewOnGitHub: "View on GitHub",
    preRelease: "Pre-release",
    fallbackBefore:
      "Release notes could not be loaded from GitHub. Read them on the ",
    releasesPage: "GitHub releases page",
    fallbackAfter: ".",
    historyBefore:
      "Legacy releases that were not published on GitHub are listed in ",
    historyLink: "HISTORY.rst",
    historyAfter: ".",
  },
  consent: {
    ariaLabel: "Analytics cookies",
    text: "Agoras uses analytics cookies to see which pages and docs actually help. No accounts, no ads, nothing sold.",
    allow: "Allow analytics",
    deny: "No thanks",
  },
  status: {
    notFound: {
      title: "Page not found",
      eyebrow: "404",
      heading: "Page not found",
      body: "That address is not part of this site. Go back to the homepage or open the docs.",
      reference: "Reference: ",
      retry: "Try again",
      home: "Home",
      docs: "Docs",
    },
    error: {
      eyebrow: "Error",
      heading: "Something went wrong",
      body: "This page could not be displayed. Try again, or return to the homepage.",
      reference: "Reference: ",
      retry: "Try again",
      home: "Home",
      docs: "Docs",
    },
    globalError: {
      eyebrow: "Error",
      heading: "Something went wrong",
      body: "The error was reported. Trying again often works; if it keeps failing, open an issue and include the reference below.",
      reference: "Reference: ",
      retry: "Try again",
      home: "Back to the homepage",
      docs: "Docs",
    },
  },
};

const ES: UiCopy = {
  skipLink: "Saltar al contenido",
  externalNote: "(se abre en una pestaña nueva)",
  header: {
    homeAria: "Agoras, inicio",
    menuOpen: "Abrir menú",
    menuClose: "Cerrar menú",
    navAria: "Principal",
    docs: "Documentación",
    install: "Instalar",
    apiReference: "Referencia de la API",
    changelog: "Cambios",
    blog: "Blog",
    github: "GitHub",
    pypi: "PyPI",
  },
  languageSwitch: {
    label: "English",
    ariaLabel: "Ver este sitio en inglés",
  },
  docs: {
    title: "Documentación de Agoras",
    home: "Inicio",
    documentation: "Documentación",
    breadcrumbsAria: "Ruta de navegación",
    searchPlaceholder: "Buscar en la documentación",
  },
  footer: {
    navAria: "Pie de página",
    licenseBefore: "Agoras es software libre bajo la ",
    licenseLink: "GNU GPLv3.",
    maintainer: "Mantenido por Luis Alejandro Martínez Faneyth.",
    docs: "Documentación",
    changelog: "Cambios",
    apiReference: "Referencia de la API",
    github: "GitHub",
    pypi: "PyPI",
    discord: "Discord",
    contributing: "Contribuir",
  },
  changelog: {
    title: "Registro de cambios",
    description:
      "Notas de versión de Agoras, cargadas desde GitHub Releases. Cada nota indica la versión, la fecha de publicación y los cambios.",
    heading: "Registro de cambios",
    lede: "Notas de versión de Agoras, cargadas desde GitHub. Cada entrada enlaza con la versión que la publicó.",
    releaseLanguageNote:
      "Las notas de versión se publican en inglés; la interfaz está en español.",
    viewOnGitHub: "Ver en GitHub",
    preRelease: "Preversión",
    fallbackBefore:
      "No se pudieron cargar las notas de versión desde GitHub. Léelas en la ",
    releasesPage: "página de versiones de GitHub",
    fallbackAfter: ".",
    historyBefore:
      "Las versiones heredadas que no se publicaron en GitHub aparecen en ",
    historyLink: "HISTORY.rst",
    historyAfter: ".",
  },
  consent: {
    ariaLabel: "Cookies de analítica",
    text: "Agoras usa cookies de analítica para saber qué páginas y documentos resultan útiles de verdad. Sin cuentas, sin anuncios y sin vender nada.",
    allow: "Permitir analítica",
    deny: "No, gracias",
  },
  status: {
    notFound: {
      title: "Página no encontrada",
      eyebrow: "404",
      heading: "Página no encontrada",
      body: "Esa dirección no forma parte de este sitio. Vuelve a la página de inicio o abre la documentación.",
      reference: "Referencia: ",
      retry: "Reintentar",
      home: "Inicio",
      docs: "Documentación",
    },
    error: {
      eyebrow: "Error",
      heading: "Algo salió mal",
      body: "No se pudo mostrar esta página. Inténtalo de nuevo o vuelve a la página de inicio.",
      reference: "Referencia: ",
      retry: "Reintentar",
      home: "Inicio",
      docs: "Documentación",
    },
    globalError: {
      eyebrow: "Error",
      heading: "Algo salió mal",
      body: "El error se ha notificado. Reintentar suele funcionar; si sigue fallando, abre una incidencia e incluye la referencia de abajo.",
      reference: "Referencia: ",
      retry: "Reintentar",
      home: "Volver a la página de inicio",
      docs: "Documentación",
    },
  },
};

export const UI: Record<Locale, UiCopy> = { en: EN, es: ES };
