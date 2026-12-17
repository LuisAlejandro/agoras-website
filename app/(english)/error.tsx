"use client";

import { useEffect } from "react";
import Link from "next/link";
import Footer from "@/app/components/footer";
import Header from "@/app/components/header";
import { logError } from "@/lib/logger";

function errorDigest(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null || !("digest" in error)) {
    return undefined;
  }
  const digest = error.digest;
  return typeof digest === "string" && digest.length > 0 ? digest : undefined;
}

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const digest = errorDigest(error);

  useEffect(() => {
    logError("route-error", error, { digest });
    document.title = "Something went wrong · Agoras";
  }, [error, digest]);

  return (
    <>
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <Header />
      <main id="content" tabIndex={-1} className="status-page wrap">
        <p className="status-kicker">Error</p>
        <h1>Something went wrong</h1>
        <p>
          This page could not be displayed. Try again, or return to the
          homepage.
        </p>
        {digest ? (
          <p className="status-ref">
            Reference <code>{digest}</code>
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
          <Link className="btn btn-ghost" href="/">
            Home
          </Link>
          <Link className="btn btn-ghost" href="/docs/">
            Docs
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
