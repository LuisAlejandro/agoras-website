import type { Metadata } from "next";
import Footer from "@/app/components/footer";
import Header from "@/app/components/header";
import NotFoundPage from "@/app/components/not-found-page";
import { homeHref } from "@/lib/i18n/locale";
import { UI } from "@/lib/i18n/ui";

export const metadata: Metadata = {
  title: UI.en.status.notFound.title,
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      <a className="skip-link" href="#content">
        {UI.en.skipLink}
      </a>
      <Header locale="en" languageHref={homeHref("es")} />
      <NotFoundPage locale="en" />
      <Footer locale="en" languageHref={homeHref("es")} />
    </>
  );
}
