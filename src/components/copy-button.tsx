"use client";

import { Check, Copy } from "lucide-react";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";

const CopyButton: React.FC<{ value: string; className?: string }> = ({ value, className = "btn btn-line" }) => {
  const t = useTranslations("Common");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      // Clipboard blocked: the address is right there to select by hand.
    }
  };

  const Icon = copied ? Check : Copy;
  return (
    <button type="button" onClick={copy} className={className}>
      <Icon aria-hidden className="h-4 w-4" />
      <span aria-live="polite">{copied ? t("copied") : t("copy")}</span>
    </button>
  );
};

export default CopyButton;
