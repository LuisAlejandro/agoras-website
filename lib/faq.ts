/**
 * Landing-page FAQ. The copy lives in the locale dictionaries so the page, the
 * FAQPage JSON-LD, and the Spanish page all read the same translated list.
 */
import { MARKETING, type FaqItem } from "@/lib/i18n/marketing";

export type { FaqItem };

/** English FAQ items, kept for callers that predate the locale switch. */
export const FAQ_ITEMS: readonly FaqItem[] = MARKETING.en.faq.items;
