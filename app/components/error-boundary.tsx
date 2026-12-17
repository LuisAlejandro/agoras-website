"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import Link from "next/link";
import { logError } from "@/lib/logger";

type Props = { children: ReactNode; fallback?: ReactNode };
type State = { hasError: boolean };

/**
 * Catches a client render failure in the page tree so the header and footer
 * stay up. Route errors are handled by `app/(english)/error.tsx`, which sits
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
      return this.props.fallback ?? <ShellFallback />;
    }
    return this.props.children;
  }
}

function ShellFallback() {
  return (
    <main id="content" tabIndex={-1} className="status-page wrap">
      <p className="status-kicker">Error</p>
      <h1>Something went wrong</h1>
      <p>
        This view could not be displayed. The rest of the site is still
        available.
      </p>
      <div className="status-actions">
        <Link className="btn btn-primary" href="/">
          Home
        </Link>
        <Link className="btn btn-ghost" href="/docs/">
          Docs
        </Link>
      </div>
    </main>
  );
}
