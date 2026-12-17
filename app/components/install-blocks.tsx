"use client";

import { useEffect, useRef, useState } from "react";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/locale";
import { MARKETING } from "@/lib/i18n/marketing";

const COMMAND = "pip install agoras";

export default function InstallBlocks({
  locale = DEFAULT_LOCALE,
}: {
  locale?: Locale;
}) {
  const strings = MARKETING[locale].install;
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(COMMAND);
    } catch {
      setCopied(false);
      setNotice(strings.clipboardUnavailable);
      return;
    }

    setCopied(true);
    setNotice(strings.copiedNotice(COMMAND));
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setCopied(false);
      setNotice("");
    }, 2000);
  }

  return (
    <div className="install" id="install">
      <div className="install-command">
        <span className="prompt" aria-hidden="true">
          $
        </span>
        <code>{COMMAND}</code>
        <button
          type="button"
          className={copied ? "is-copied" : undefined}
          onClick={() => {
            void copy();
          }}
        >
          {copied ? strings.copied : strings.copy}
        </button>
      </div>
      <p className="sr-only" aria-live="polite">
        {notice}
      </p>
    </div>
  );
}
