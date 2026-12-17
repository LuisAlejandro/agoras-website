import type { FaqItem } from "@/lib/faq";

export default function Faq({ items }: { items: readonly FaqItem[] }) {
  return (
    <section className="section" id="faq" aria-labelledby="faq-heading">
      <div className="wrap">
        <h2 id="faq-heading">Frequently asked questions</h2>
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
