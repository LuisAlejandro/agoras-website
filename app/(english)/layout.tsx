import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Analytics from "@/app/components/analytics";
import ConsentGate from "@/app/components/consent";
import { ErrorBoundary } from "@/app/components/error-boundary";
import { APP_NAME, SITE_DESCRIPTION, SITE_URL } from "@/lib/site";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: APP_NAME,
    template: `%s · ${APP_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: APP_NAME,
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
    siteName: APP_NAME,
    type: "website",
    images: [
      {
        url: "/assets/agoras/og-card.png",
        width: 1200,
        height: 630,
        alt: "Agoras, one command-line tool for ten social networks",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/assets/agoras/og-card.png"],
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
    <html lang="en">
      <body>
        <ErrorBoundary>{children}</ErrorBoundary>
        {/* Analytics is isolated behind its own boundary: a blocked or hostile
            third-party script must not take the page down with it. It mounts
            only after analytics consent. */}
        <ErrorBoundary fallback={null}>
          <ConsentGate>
            <Analytics />
          </ConsentGate>
        </ErrorBoundary>
      </body>
    </html>
  );
}
