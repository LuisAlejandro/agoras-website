import Link from "next/link";
import { DEFAULT_LOCALE, homeHref, type Locale } from "@/lib/i18n/locale";
import { UI } from "@/lib/i18n/ui";

export default function NotFoundPage({
  locale = DEFAULT_LOCALE,
}: {
  locale?: Locale;
}) {
  const copy = UI[locale].status.notFound;
  const home = homeHref(locale);

  return (
    <main
      id="content"
      tabIndex={-1}
      className="ed-status ed-wrap ed-wrap--narrow"
    >
      <p className="ed-eyebrow">{copy.eyebrow}</p>
      <h1>{copy.heading}</h1>
      <p>{copy.body}</p>
      <div className="ed-actions">
        <Link className="ed-btn" href={home}>
          {copy.home}
        </Link>
        <Link className="ed-btn ed-btn--ghost" href={`${home}docs/`}>
          {copy.docs}
        </Link>
      </div>
    </main>
  );
}
