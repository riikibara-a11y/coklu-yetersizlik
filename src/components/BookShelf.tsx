"use client";

import { AnimatePresence, motion } from "motion/react";
import { BookOpen, ChevronRight, Languages, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Book } from "@/data/media";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const cover = (b: Book) =>
  b.kapak.startsWith("http://") || b.kapak.startsWith("https://") || b.kapak.startsWith("data:")
    ? b.kapak
    : `${BASE}/kitaplar/${b.kapak}`;

export function BookShelf({ books }: { books: Book[] }) {
  const [open, setOpen] = useState<Book | null>(null);
  const [reading, setReading] = useState<Book | null>(null);

  return (
    <>
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {books.map((b) => (
          <li key={b.title}>
            <button
              type="button"
              onClick={() => setOpen(b)}
              aria-haspopup="dialog"
              className="card group flex h-full w-full flex-col overflow-hidden text-left transition hover:-translate-y-1 hover:shadow-lg"
            >
              <span className="grid w-full place-items-center bg-tint px-6 py-8">
                {/* eslint-disable-next-line @next/next/no-img-element -- statik dışa aktarımda görseller doğrudan sunulur */}
                <img
                  src={cover(b)}
                  alt={`${b.title} kitap kapağı`}
                  loading="lazy"
                  className="h-64 w-auto rounded-md object-contain shadow-[0_18px_30px_-12px_rgba(0,0,0,0.45)] transition duration-500 group-hover:-rotate-2"
                />
              </span>
              <span className="flex flex-1 flex-col p-6">
                <span className="text-xl font-semibold text-heading">{b.title}</span>
                <span className="text-sm text-muted">
                  {b.author} · {b.publisher}
                </span>
                <span className="mt-3 flex-1 text-sm leading-relaxed">{b.summary}</span>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent">
                  Ayrıntılar ve özet <ChevronRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {open && (
          <BookPanel
            key={open.title}
            book={open}
            onClose={() => setOpen(null)}
            onRead={() => {
              setReading(open);
              setOpen(null);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {reading && (
          <motion.div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-navy-950/70 p-3 backdrop-blur-sm sm:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setReading(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={reading.title}
              className="flex h-full w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-surface shadow-md"
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-line px-5 py-3">
                <p className="font-semibold text-heading">{reading.title}</p>
                <button type="button" onClick={() => setReading(null)} className="rounded-full p-2 hover:bg-tint" aria-label="Kapat">
                  <X className="size-5" aria-hidden />
                </button>
              </div>
              <iframe src={reading.oku} title={reading.title} className="flex-1" allowFullScreen />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/** Ekranın ortasında açılan kitap paneli: üstte künye, altta uzun özet */
function BookPanel({ book, onClose, onRead }: { book: Book; onClose: () => void; onRead: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      prevFocus?.focus();
    };
  }, [onClose]);

  return (
    <>
      <motion.div
        className="fixed inset-0 z-[70] bg-navy-950/40 backdrop-blur-[2px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        aria-hidden
      />
      <div className="pointer-events-none fixed inset-0 z-[71] grid place-items-center p-3 sm:p-6">
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="kitap-panel-baslik"
          className="pointer-events-auto flex max-h-[min(88dvh,52rem)] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-surface shadow-2xl ring-1 ring-line"
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
        >
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-5 py-3 sm:px-7">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">Kitap</p>
            <button ref={closeRef} type="button" onClick={onClose} className="rounded-full p-2 hover:bg-tint" aria-label="Paneli kapat">
              <X className="size-5" aria-hidden />
            </button>
          </div>

          <div className="overflow-y-auto overscroll-contain px-5 pb-7 pt-5 sm:px-8">
            {/* Üst: kapak, başlık, Türkçe baskı durumu ve künye */}
            <div className="flex gap-5 sm:gap-7">
              {/* eslint-disable-next-line @next/next/no-img-element -- statik dışa aktarımda görseller doğrudan sunulur */}
              <img
                src={cover(book)}
                alt={`${book.title} kitap kapağı`}
                className="h-40 w-auto shrink-0 self-start rounded-md shadow-[0_14px_24px_-10px_rgba(0,0,0,0.45)] sm:h-56"
              />
              <div className="min-w-0">
                <h2 id="kitap-panel-baslik" className="text-2xl font-semibold leading-tight text-heading sm:text-3xl">
                  {book.title}
                </h2>
                <p className="mt-1 text-muted">{book.author}</p>
                <p
                  className={`mt-3 inline-flex items-start gap-2 rounded-xl px-3 py-2 text-sm font-semibold ${
                    book.turkce ? "bg-mint-soft text-heading" : "bg-tint text-muted"
                  }`}
                >
                  <Languages className="mt-0.5 size-4 shrink-0" aria-hidden />
                  {book.turkce ? `Türkçesi var: ${book.turkce}` : "Türkçe çevirisi yok, yalnızca İngilizce"}
                </p>
                {book.oku.trim() && (
                  <button
                    type="button"
                    onClick={onRead}
                    className="mt-3 flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
                  >
                    <BookOpen className="size-4" aria-hidden /> Sitede oku
                  </button>
                )}
              </div>
            </div>

            <dl className="mt-6 divide-y divide-line overflow-hidden rounded-2xl bg-tint text-sm">
              {book.kunye.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[7rem_1fr] gap-3 px-4 py-2.5 sm:grid-cols-[9rem_1fr]">
                  <dt className="font-semibold text-muted">{k}</dt>
                  <dd className="text-heading">{v}</dd>
                </div>
              ))}
            </dl>

            {/* Alt: uzun özet */}
            <h3 className="mt-8 text-xl font-semibold text-heading">Özet</h3>
            <div className="mt-3 space-y-4 leading-relaxed">
              {book.ozet.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
}
