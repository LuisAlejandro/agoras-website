"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import Link from "next/link";
import { logError } from "@/lib/logger";
import { DEFAULT_LOCALE, homeHref, type Locale } from "@/lib/i18n/locale";
import { UI } from "@/lib/i18n/ui";

type Props = { children: ReactNode; fallback?: ReactNode; locale?: Locale };
type State = { hasError: boolean };

/**
 * Catches a client render failure in the page tree so the header and footer
 * stay up. Route errors are handled by the per-locale `error.tsx`, which sits
 * closer to the page than this boundary.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    logError("client-error-boundary", error, {
      componentStack: info.componentStack,
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <ShellFallback locale={this.props.locale ?? DEFAULT_LOCALE} />
        )
      );
    }
    return this.props.children;
  }
}

function ShellFallback({ locale }: { locale: Locale }) {
  const copy = UI[locale].status.error;
  const home = homeHref(locale);

  return (
    <main id="content" tabIndex={-1} className="status-page wrap">
      <p className="status-kicker">{copy.eyebrow}</p>
      <h1>{copy.heading}</h1>
      <p>{copy.body}</p>
      <div className="status-actions">
        <Link className="btn btn-primary" href={home}>
          {copy.home}
        </Link>
        <Link className="btn btn-ghost" href={`${home}docs/`}>
          {copy.docs}
        </Link>
      </div>
    </main>
  );
}
