"use client";

import { Check } from "lucide-react";
import { useState } from "react";

/** E-posta adresini gösterir; tıklanınca e-posta uygulaması açmak yerine panoya kopyalar. */
export function EmailCopy({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* pano izni yoksa adres zaten seçilebilir metin olarak duruyor */
    }
  };
  return (
    <button type="button" onClick={copy} className="select-text font-semibold text-blue-100/90 transition-colors hover:text-white" title="Kopyalamak için tıkla">
      {copied ? (
        <span className="inline-flex items-center gap-1">
          Kopyalandı <Check className="size-4" strokeWidth={2} aria-hidden />
        </span>
      ) : (
        email
      )}
    </button>
  );
}
