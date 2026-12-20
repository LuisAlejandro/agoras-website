"use client";

import { useEffect } from "react";
import { LOCALES } from "@/lib/i18n/locale";
import { UI } from "@/lib/i18n/ui";
import { siteFontClass } from "@/app/fonts";
import { logError } from "@/lib/logger";
import "./globals.css";
import "./editorial.css";

/**
 * Root error boundary. It replaces the root layout of whichever locale failed,
 * so it has to supply the whole document and, because the root layout's
 * stylesheet is not rendered either, it imports the global styles itself.
 *
 * It cannot know which locale was active. Both languages are printed instead,
 * each tagged with its own `lang`, so neither reader gets the wrong one at the
 * worst moment.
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
    <html lang="en" className={siteFontClass}>
      <body>
        <main className="ed-status ed-wrap ed-wrap--narrow">
          {LOCALES.map((locale) => {
            const copy = UI[locale].status.globalError;
            return (
              <div key={locale} lang={locale}>
                <p className="ed-eyebrow">{copy.eyebrow}</p>
                <h1>{copy.heading}</h1>
                <p>{copy.body}</p>
                {error.digest ? (
                  <p className="ed-status-ref">
                    {copy.reference}
                    <code>{error.digest}</code>
                  </p>
                ) : null}
                <div className="ed-actions">
                  <button
                    type="button"
                    className="ed-btn"
                    onClick={() => retry()}
                  >
                    {copy.retry}
                  </button>
                  {/* A hard navigation on purpose: this boundary replaces the
                      root layout, so the router may be the broken part. */}
                  <a
                    className="ed-btn ed-btn--ghost"
                    href={locale === "es" ? "/es/" : "/"}
                  >
                    {copy.home}
                  </a>
                </div>
              </div>
            );
          })}
        </main>
      </body>
    </html>
  );
}
