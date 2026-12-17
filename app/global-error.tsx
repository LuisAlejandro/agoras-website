"use client";

import { useEffect } from "react";
import { logError } from "@/lib/logger";
import "./globals.css";

/**
 * Root error boundary. It replaces the root layout, so it has to supply the
 * whole document and, because the root layout's stylesheet is not rendered
 * either, it imports the global styles itself.
 */
export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    logError("global-error", error, { digest: error.digest });
  }, [error]);

  return (
    <html lang="en">
      <body>
        <main className="status-page wrap">
          <p className="status-kicker">Something broke</p>
          <h1>Something went wrong</h1>
          <p>
            The error was reported. Trying again often works; if it keeps
            failing, open an issue and include the reference below.
          </p>
          {error.digest ? (
            <p className="status-ref">
              Reference: <code>{error.digest}</code>
            </p>
          ) : null}
          <div className="status-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => retry()}
            >
              Try again
            </button>
            {/* A hard navigation on purpose: this boundary replaces the root
                layout, so the router may be the broken part. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a className="btn btn-ghost" href="/">
              Back to the homepage
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
