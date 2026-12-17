import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main id="content" tabIndex={-1} className="status-page wrap">
      <p className="status-kicker">404</p>
      <h1>Page not found</h1>
      <p>
        That address is not part of this site. Go back to the homepage or open
        the docs.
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
