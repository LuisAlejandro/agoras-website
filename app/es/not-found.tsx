import type { Metadata } from "next";
import Footer from "@/app/components/footer";
import Header from "@/app/components/header";
import NotFoundPage from "@/app/components/not-found-page";
import { homeHref } from "@/lib/i18n/locale";
import { UI } from "@/lib/i18n/ui";

export const metadata: Metadata = {
  title: UI.es.status.notFound.title,
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      <a className="skip-link" href="#content">
        {UI.es.skipLink}
      </a>
      <Header locale="es" languageHref={homeHref("en")} />
      <NotFoundPage locale="es" />
      <Footer locale="es" languageHref={homeHref("en")} />
    </>
  );
}
