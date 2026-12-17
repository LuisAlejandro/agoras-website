import type { Metadata } from "next";
import ChangelogPage from "@/app/components/changelog-page";
import { languageAlternates } from "@/lib/i18n/locale";
import { UI } from "@/lib/i18n/ui";
import { canonicalPath, SOCIAL_TWITTER, socialOpenGraph } from "@/lib/metadata";
import { APP_NAME } from "@/lib/site";

/** Twelve hours, the same interval as the GitHub release lookup. */
export const revalidate = 43200;

const COPY = UI.es.changelog;
const FULL_TITLE = `${COPY.title} — ${APP_NAME}`;

const ALTERNATES = {
  languages: languageAlternates({
    en: canonicalPath("/changelog/"),
    es: canonicalPath("/es/changelog/"),
  }),
};

export const metadata: Metadata = {
  title: COPY.title,
  description: COPY.description,
  alternates: { canonical: canonicalPath("/es/changelog/"), ...ALTERNATES },
  openGraph: {
    ...socialOpenGraph("es"),
    title: FULL_TITLE,
    description: COPY.description,
    url: canonicalPath("/es/changelog/"),
    type: "website",
  },
  twitter: {
    ...SOCIAL_TWITTER,
    title: FULL_TITLE,
    description: COPY.description,
  },
};

export default function Changelog() {
  return <ChangelogPage locale="es" />;
}
