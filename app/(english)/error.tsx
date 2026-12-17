"use client";

import ErrorPage from "@/app/components/error-page";

export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return <ErrorPage locale="en" error={error} retry={retry} />;
}
