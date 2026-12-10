"use client";

import { AnimatePresence, motion } from "motion/react";
import { BookOpen, X } from "lucide-react";
import { useState } from "react";
import type { Book } from "@/data/media";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function BookShelf({ books }: { books: Book[] }) {
  const [reading, setReading] = useState<Book | null>(null);

  return (
    <>
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {books.map((b) => (
          <li key={b.title} className="card flex flex-col overflow-hidden">
            <div className="grid place-items-center bg-tint px-6 py-8">
              {/* eslint-disable-next-line @next/next/no-img-element -- statik dışa aktarımda görseller doğrudan sunulur */}
              <img
                src={`${BASE}/kitaplar/${b.kapak}`}
                alt={`${b.title} kitap kapağı`}
                loading="lazy"
                className="h-64 w-auto rounded-md object-contain shadow-[0_18px_30px_-12px_rgba(0,0,0,0.45)] transition duration-500 hover:-rotate-2 hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col p-6">
              <p className="text-xl font-extrabold text-heading">{b.title}</p>
              <p className="text-sm text-muted">
                {b.author} · {b.publisher}
              </p>
              <p className="mt-3 flex-1 text-sm leading-relaxed">{b.summary}</p>
              {b.oku.trim() && (
                <button
                  type="button"
                  onClick={() => setReading(b)}
                  className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-bold text-white transition hover:bg-blue-500"
                >
                  <BookOpen className="size-4" aria-hidden /> Sitede oku
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>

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
              className="flex h-full w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-surface shadow-2xl"
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-line px-5 py-3">
                <p className="font-bold text-heading">{reading.title}</p>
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
