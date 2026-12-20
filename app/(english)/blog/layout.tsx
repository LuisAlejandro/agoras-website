import type { Metadata } from "next";
import { notFound } from "next/navigation";

import Footer from "@/app/components/footer";
import Header from "@/app/components/header";
import { FEATURE_BLOG } from "@/lib/features";
import { APP_NAME } from "@/lib/site";
import "../../blog.css";

export const metadata: Metadata = {
  title: "Blog",
  description: `Release notes and writing from the ${APP_NAME} project.`,
  alternates: {
    types: {
      "application/rss+xml": [
        { url: "/blog/posts/feed.xml", title: `${APP_NAME} blog (RSS)` },
      ],
      "application/atom+xml": [
        { url: "/blog/posts/atom.xml", title: `${APP_NAME} blog (Atom)` },
      ],
      "application/feed+json": [
        { url: "/blog/posts/feed.json", title: `${APP_NAME} blog (JSON)` },
      ],
    },
  },
};

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!FEATURE_BLOG) {
    notFound();
  }

  return (
    <>
      <Header locale="en" languageHref="/es/" />
      <main id="blog-page">{children}</main>
      <Footer locale="en" languageHref="/es/" />
    </>
  );
}
