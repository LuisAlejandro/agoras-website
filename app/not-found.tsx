import type { Metadata } from "next";
import Footer from "@/app/components/footer";
import Header from "@/app/components/header";
import NotFoundPage from "@/app/components/not-found-page";
import "./globals.css";

export const metadata: Metadata = {
  title: { absolute: "Page not found · Agoras" },
  robots: { index: false, follow: true },
};

/**
 * Unmatched URLs render outside the `(english)` layout, so this page brings
 * its own header, footer, and styles. `notFound()` inside that group uses
 * `app/(english)/not-found.tsx` instead.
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
        Skip to content
      </a>
      <Header />
      <NotFoundPage />
      <Footer />
    </>
  );
}
