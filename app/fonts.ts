import { IBM_Plex_Mono, Instrument_Serif, Inter_Tight } from "next/font/google";

/** Editorial serif for the homepage display type. */
export const editorialSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-editorial-serif",
});

/** Tight grotesque for body copy and controls. */
export const editorialBody = Inter_Tight({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-editorial-body",
});

/** Mono for captions and code. */
export const editorialMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-editorial-mono",
});

/** CSS-variable bundle applied to <html> in every root layout. */
export const siteFontClass = [
  editorialSerif.variable,
  editorialBody.variable,
  editorialMono.variable,
].join(" ");
