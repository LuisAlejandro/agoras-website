/** Canonical facts about the Agoras website. */

export const SITE_URL = "https://agoras.dev";
export const REFERENCE_URL = "https://reference.agoras.dev";
export const APP_NAME = "Agoras";
export const SITE_DESCRIPTION =
  "A command-line Python utility to publish and delete posts on X, Facebook, Instagram, LinkedIn, Discord, YouTube, TikTok, Threads, Telegram, and WhatsApp.";

export const REPO_URL = "https://github.com/LuisAlejandro/agoras";
export const RELEASES_URL = `${REPO_URL}/releases`;
/** Commit history for releases that were never published on GitHub. */
export const HISTORY_URL = `${REPO_URL}/blob/develop/HISTORY.rst`;
export const PYPI_URL = "https://pypi.org/project/agoras/";
export const ACTIONS_REPO_URL =
  "https://github.com/LuisAlejandro/agoras-actions";
export const DISCORD_URL = "https://discord.gg/4UCXWhYEhR";
export const LICENSE = "GPL-3.0-or-later";
export const LICENSE_URL = `${REPO_URL}/blob/develop/LICENSE`;
export const CONTRIBUTING_URL = `${REPO_URL}/blob/develop/CONTRIBUTING.rst`;

/**
 * Empty until a single stable download URL is wanted. Until then, send
 * people to RELEASES_URL.
 */
export const DOWNLOAD_URL = "";

/**
 * Networks Agoras can publish to, in the order the product lists them.
 * `docsPath` is the user-guide URL for that network.
 */
export const PLATFORMS = [
  { id: "x", label: "X", docsPath: "/docs/x/" },
  { id: "facebook", label: "Facebook", docsPath: "/docs/facebook/" },
  { id: "instagram", label: "Instagram", docsPath: "/docs/instagram/" },
  { id: "linkedin", label: "LinkedIn", docsPath: "/docs/linkedin/" },
  { id: "discord", label: "Discord", docsPath: "/docs/discord/" },
  { id: "youtube", label: "YouTube", docsPath: "/docs/youtube/" },
  { id: "tiktok", label: "TikTok", docsPath: "/docs/tiktok/" },
  { id: "threads", label: "Threads", docsPath: "/docs/threads/" },
  { id: "telegram", label: "Telegram", docsPath: "/docs/telegram/" },
  { id: "whatsapp", label: "WhatsApp", docsPath: "/docs/whatsapp/" },
] as const;

export type PlatformId = (typeof PLATFORMS)[number]["id"];
