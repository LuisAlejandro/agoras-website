/**
 * The product facts that metadata and structured data publish, in each
 * language.
 *
 * English reuses the canonical description in `lib/site.ts` rather than
 * repeating it: this file localizes wording, it does not decide what is true.
 * A claim added here has to be added to the English source first, and every
 * locale has to say the same thing.
 */
import { SITE_DESCRIPTION } from "../site.ts";
import type { Locale } from "./locale.ts";

export type FactsCopy = {
  /** Root layout title and description. */
  siteTitle: string;
  siteDescription: string;
  /** Landing page metadata. */
  homeTitle: string;
  homeDescription: string;
  ogTitle: string;
  ogDescription: string;
  socialImageAlt: string;
};

const EN: FactsCopy = {
  siteTitle: "Agoras — publish and delete posts on ten social networks",
  siteDescription: SITE_DESCRIPTION,
  homeTitle: "agoras — publish and delete posts across ten social networks",
  homeDescription:
    "Agoras is a Python CLI that publishes and deletes posts on X, Facebook, Instagram, LinkedIn, Discord, YouTube, TikTok, Threads, Telegram, and WhatsApp from one command.",
  ogTitle: "agoras — one CLI for ten social networks",
  ogDescription:
    "Publish and delete posts on X, Facebook, Instagram, LinkedIn, Discord, YouTube, TikTok, Threads, Telegram, and WhatsApp from one command.",
  socialImageAlt: "Agoras, one command-line tool for ten social networks",
};

const ES: FactsCopy = {
  siteTitle: "Agoras — publica y elimina publicaciones en diez redes sociales",
  siteDescription:
    "Una utilidad de línea de comandos en Python para publicar y eliminar publicaciones en X, Facebook, Instagram, LinkedIn, Discord, YouTube, TikTok, Threads, Telegram y WhatsApp.",
  homeTitle: "agoras — publica y elimina publicaciones en diez redes sociales",
  homeDescription:
    "Agoras es una CLI de Python que publica y elimina publicaciones en X, Facebook, Instagram, LinkedIn, Discord, YouTube, TikTok, Threads, Telegram y WhatsApp con un solo comando.",
  ogTitle: "agoras — una CLI para diez redes sociales",
  ogDescription:
    "Publica y elimina publicaciones en X, Facebook, Instagram, LinkedIn, Discord, YouTube, TikTok, Threads, Telegram y WhatsApp con un solo comando.",
  socialImageAlt:
    "Agoras, una herramienta de línea de comandos para diez redes sociales",
};

export const FACTS: Record<Locale, FactsCopy> = { en: EN, es: ES };
