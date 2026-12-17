import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { APP_NAME, REPO_URL } from "@/lib/site";

/**
 * Chrome for the English docs tree.
 *
 * The shared marketing header replaces the Fumadocs nav title later. Until
 * then the docs layout carries its own title back to `/docs/`.
 */
export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: APP_NAME,
      url: "/docs/",
    },
    links: [{ text: "Home", url: "/" }],
    githubUrl: REPO_URL,
    themeSwitch: { enabled: false },
  };
}
