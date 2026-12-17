import type { FaqItem } from "@/lib/i18n/marketing";

export default function Faq({
  items,
  heading,
}: {
  items: readonly FaqItem[];
  heading: string;
}) {
  return (
    <section className="section" id="faq" aria-labelledby="faq-heading">
      <div className="wrap">
        <h2 id="faq-heading">{heading}</h2>
        <div className="faq-list">
          {items.map((item) => (
            <details className="faq-item" key={item.question}>
              <summary>
                <h3 className="faq-q">{item.question}</h3>
              </summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
