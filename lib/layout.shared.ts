import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { DEFAULT_LOCALE, homeHref, type Locale } from "@/lib/i18n/locale";
import { UI } from "@/lib/i18n/ui";
import { REPO_URL } from "@/lib/site";

/**
 * Chrome for one docs tree, in its own language.
 *
 * The marketing header stays on the landing page and changelog; docs pages
 * carry the localized docs title and home link through Fumadocs' own layout.
 */
export function baseOptions(locale: Locale = DEFAULT_LOCALE): BaseLayoutProps {
  const copy = UI[locale].docs;

  return {
    nav: {
      title: copy.title,
      url: `${homeHref(locale)}docs/`,
    },
    links: [{ text: copy.home, url: homeHref(locale) }],
    githubUrl: REPO_URL,
    themeSwitch: { enabled: false },
  };
}
