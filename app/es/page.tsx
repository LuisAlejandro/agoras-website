import type { Metadata } from "next";
import HomePage from "@/app/components/home-page";
import { FACTS } from "@/lib/i18n/facts";
import { canonicalPath, SOCIAL_TWITTER, socialOpenGraph } from "@/lib/metadata";
import { languageAlternates } from "@/lib/i18n/locale";

/** Twelve hours, the same interval as the GitHub release lookup. */
export const revalidate = 43200;

const COPY = FACTS.es;
const TITLE = COPY.homeTitle;
const DESCRIPTION = COPY.homeDescription;
const OG_TITLE = COPY.ogTitle;
const OG_DESCRIPTION = COPY.ogDescription;

const ALTERNATES = {
  languages: languageAlternates({
    en: canonicalPath("/"),
    es: canonicalPath("/es/"),
  }),
};

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: canonicalPath("/es/"), ...ALTERNATES },
  openGraph: {
    ...socialOpenGraph("es"),
    title: OG_TITLE,
    description: OG_DESCRIPTION,
    url: canonicalPath("/es/"),
    type: "website",
  },
  twitter: {
    ...SOCIAL_TWITTER,
    title: OG_TITLE,
    description: OG_DESCRIPTION,
  },
};

export default function Home() {
  return <HomePage locale="es" />;
}
