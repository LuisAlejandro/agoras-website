import type { ReactNode } from "react";
import Link from "next/link";
import {
  CONTRIBUTING_URL,
  DISCORD_URL,
  LICENSE_URL,
  PYPI_URL,
  REFERENCE_URL,
  REPO_URL,
} from "@/lib/site";

function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-row">
        <div className="footer-brand">
          <p>
            Agoras is free software under the{" "}
            <a href={LICENSE_URL} target="_blank" rel="noopener noreferrer">
              GNU GPLv3.
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
          <p>Maintained by Luis Alejandro Martínez Faneyth.</p>
        </div>
        <nav className="footer-nav" aria-label="Footer">
          <Link href="/docs/">Docs</Link>
          <Link href="/changelog/">Changelog</Link>
          <External href={REFERENCE_URL}>API Reference</External>
          <External href={REPO_URL}>GitHub</External>
          <External href={PYPI_URL}>PyPI</External>
          <External href={DISCORD_URL}>Discord</External>
          <External href={CONTRIBUTING_URL}>Contributing</External>
        </nav>
      </div>
    </footer>
  );
}
