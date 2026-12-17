import { APP_NAME, SITE_DESCRIPTION } from "@/lib/site";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-16">
      <h1 className="text-4xl font-semibold tracking-tight">{APP_NAME}</h1>
      <p className="mt-4 text-lg leading-relaxed text-neutral-700">
        {SITE_DESCRIPTION}
      </p>
    </main>
  );
}
