import type { Metadata } from "next";
import Footer from "@/app/components/footer";
import Header from "@/app/components/header";
import NotFoundPage from "@/app/components/not-found-page";
import { homeHref } from "@/lib/i18n/locale";
import { UI } from "@/lib/i18n/ui";
import "./globals.css";

export const metadata: Metadata = {
  title: { absolute: `${UI.en.status.notFound.title} · Agoras` },
  robots: { index: false, follow: true },
};

/**
 * Unmatched URLs render outside the locale layouts, so this page brings its
 * own header, footer, and styles. Unknown paths inside the locale trees use
 * each tree's `not-found.tsx` through its catch-all route.
 */
export default function NotFound() {
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: 'document.documentElement.lang="en"',
        }}
      />
      <a className="skip-link" href="#content">
        {UI.en.skipLink}
      </a>
      <Header locale="en" languageHref={homeHref("es")} />
      <NotFoundPage locale="en" />
      <Footer locale="en" languageHref={homeHref("es")} />
    </>
  );
}
