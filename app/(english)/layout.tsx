import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Analytics from "@/app/components/analytics";
import ConsentGate from "@/app/components/consent";
import { ErrorBoundary } from "@/app/components/error-boundary";
import { METADATA_BASE, SOCIAL_TWITTER, socialOpenGraph } from "@/lib/metadata";
import { APP_NAME, SITE_DESCRIPTION } from "@/lib/site";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: METADATA_BASE,
  title: {
    default: APP_NAME,
    template: `%s — ${APP_NAME}`,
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
    title: APP_NAME,
    description: SITE_DESCRIPTION,
    url: "/",
    type: "website",
    ...socialOpenGraph(),
  },
  twitter: {
    title: APP_NAME,
    description: SITE_DESCRIPTION,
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
