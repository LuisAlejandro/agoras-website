import type { ReactNode } from "react";
import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { RootProvider } from "fumadocs-ui/provider/next";
import Footer from "@/app/components/footer";
import LanguageSwitch from "@/app/components/language-switch";
import { docsI18nProvider } from "@/lib/i18n/docs";
import { homeHref, otherLocale } from "@/lib/i18n/locale";
import { baseOptions } from "@/lib/layout.shared";
import { docsUrls, source } from "@/lib/source";
import "../../docs.css";

export default function Layout({ children }: { children: ReactNode }) {
  const locale = "en";
  const options = baseOptions(locale);

  return (
    <RootProvider
      theme={{ enabled: false }}
      i18n={docsI18nProvider(locale)}
      search={{ options: { type: "static", api: "/api/search" } }}
    >
      <DocsLayout
        tree={source.getPageTree(locale)}
        {...options}
        links={[
          ...(options.links ?? []),
          {
            type: "custom",
            children: (
              <LanguageSwitch
                locale={locale}
                availablePaths={docsUrls(otherLocale(locale))}
              />
            ),
          },
        ]}
      >
        {children}
      </DocsLayout>
      <Footer locale={locale} languageHref={homeHref(otherLocale(locale))} />
    </RootProvider>
  );
}
