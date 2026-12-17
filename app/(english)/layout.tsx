import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Analytics from "@/app/components/analytics";
import ConsentGate from "@/app/components/consent";
import { ErrorBoundary } from "@/app/components/error-boundary";
import { FACTS } from "@/lib/i18n/facts";
import { homeHref, languageAlternates } from "@/lib/i18n/locale";
import { METADATA_BASE, SOCIAL_TWITTER, socialOpenGraph } from "@/lib/metadata";
import { APP_NAME } from "@/lib/site";
import "../globals.css";

const LOCALE = "en";
const COPY = FACTS[LOCALE];

export const metadata: Metadata = {
  metadataBase: METADATA_BASE,
  title: {
    default: COPY.siteTitle,
    template: `%s — ${APP_NAME}`,
  },
  description: COPY.siteDescription,
  applicationName: APP_NAME,
  alternates: {
    canonical: homeHref(LOCALE),
    languages: languageAlternates({
      en: homeHref("en"),
      es: homeHref("es"),
    }),
  },
  icons: {
    icon: [
      {
        url: "/assets/agoras/favicon.ico",
        sizes: "16x16 32x32 48x48",
      },
      { url: "/assets/agoras/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/assets/agoras/apple-touch-icon.png",
  },
  openGraph: {
    title: COPY.siteTitle,
    description: COPY.siteDescription,
    url: homeHref(LOCALE),
    type: "website",
    ...socialOpenGraph(LOCALE),
  },
  twitter: {
    title: COPY.siteTitle,
    description: COPY.siteDescription,
    ...SOCIAL_TWITTER,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1c1b19" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={LOCALE}>
      <body>
        <ErrorBoundary locale={LOCALE}>{children}</ErrorBoundary>
        {/* Analytics is isolated behind its own boundary: a blocked or hostile
            third-party script must not take the page down with it. It mounts
            only after analytics consent. */}
        <ErrorBoundary fallback={null}>
          <ConsentGate locale={LOCALE}>
            <Analytics />
          </ConsentGate>
        </ErrorBoundary>
      </body>
    </html>
  );
}
