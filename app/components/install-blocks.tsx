"use client";

import { useEffect, useRef, useState } from "react";

const COMMAND = "pip install agoras";

export default function InstallBlocks() {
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
      setNotice(
        "Clipboard unavailable. Select the command and copy it manually."
      );
      return;
    }

    setCopied(true);
    setNotice(`Copied ${COMMAND} to the clipboard.`);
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
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p className="sr-only" aria-live="polite">
        {notice}
      </p>
    </div>
  );
}
