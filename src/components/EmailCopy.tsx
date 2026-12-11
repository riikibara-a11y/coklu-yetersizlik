"use client";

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
    <button type="button" onClick={copy} className="select-text font-semibold text-blue-100/90 hover:text-white" title="Kopyalamak için tıkla">
      {copied ? "Kopyalandı ✓" : email}
    </button>
  );
}
