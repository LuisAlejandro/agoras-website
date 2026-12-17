import Link from "next/link";

import { APP_NAME, REPO_URL } from "@/lib/site";

/**
 * Navigation for the blog and admin surfaces.
 *
 * The landing header is built around same-page section anchors and the docs
 * header mounts Fumadocs' search and sidebar triggers, neither of which exists
 * here. This reuses the site header styles with links that actually resolve.
 */
export default function BlogHeader() {
  return (
    <header className="site-header">
      <div className="wrap header-bar">
        <Link href="/" className="brand" aria-label={`${APP_NAME}, home`}>
          <img src="/assets/agoras/logo.svg" alt="" width={32} height={32} />
          <span>agoras</span>
        </Link>
        <nav className="nav-links" aria-label="Blog">
          <Link href="/blog/">Blog</Link>
          <Link href="/docs/">Docs</Link>
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
            GitHub
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
