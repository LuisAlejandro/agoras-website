import type { Metadata } from "next";
import Footer from "@/app/components/footer";
import Header from "@/app/components/header";
import NotFoundPage from "@/app/components/not-found-page";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <Header />
      <NotFoundPage />
      <Footer />
    </>
  );
}
