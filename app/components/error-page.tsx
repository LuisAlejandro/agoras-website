"use client";

import { useEffect } from "react";
import Link from "next/link";
import Footer from "@/app/components/footer";
import Header from "@/app/components/header";
import { homeHref, otherLocale, type Locale } from "@/lib/i18n/locale";
import { UI } from "@/lib/i18n/ui";
import { logError } from "@/lib/logger";

function errorDigest(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null || !("digest" in error)) {
    return undefined;
  }
  const digest = error.digest;
  return typeof digest === "string" && digest.length > 0 ? digest : undefined;
}

export default function ErrorPage({
  locale,
  error,
  retry,
}: {
  locale: Locale;
  error: unknown;
  retry: () => void;
}) {
  const digest = errorDigest(error);
  const copy = UI[locale].status.error;
  const ui = UI[locale];
  const home = homeHref(locale);

  useEffect(() => {
    logError("route-error", error, { digest });
    document.title = `${copy.heading} · Agoras`;
  }, [copy.heading, error, digest]);

  return (
    <>
      <a className="skip-link" href="#content">
        {ui.skipLink}
      </a>
      <Header locale={locale} languageHref={homeHref(otherLocale(locale))} />
      <main
        id="content"
        tabIndex={-1}
        className="ed-status ed-wrap ed-wrap--narrow"
      >
        <p className="ed-eyebrow">{copy.eyebrow}</p>
        <h1>{copy.heading}</h1>
        <p>{copy.body}</p>
        {digest ? (
          <p className="ed-status-ref">
            {copy.reference}
            <code>{digest}</code>
          </p>
        ) : null}
        <div className="ed-actions">
          <button type="button" className="ed-btn" onClick={() => retry()}>
            {copy.retry}
          </button>
          <Link className="ed-btn ed-btn--ghost" href={home}>
            {copy.home}
          </Link>
          <Link className="ed-btn ed-btn--ghost" href={`${home}docs/`}>
            {copy.docs}
          </Link>
        </div>
      </main>
      <Footer locale={locale} languageHref={homeHref(otherLocale(locale))} />
    </>
  );
}
