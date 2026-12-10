import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible, Inter, Plus_Jakarta_Sans } from "next/font/google";
import { A11yProvider } from "@/components/A11yProvider";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import "./globals.css";

const body = Inter({ variable: "--font-body", subsets: ["latin", "latin-ext"], display: "swap" });
const heading = Plus_Jakarta_Sans({ variable: "--font-heading", subsets: ["latin", "latin-ext"], display: "swap" });
const readable = Atkinson_Hyperlegible({
  variable: "--font-readable",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Çoklu Yetersizlik · Anla, Destekle, Kapsa",
    template: "%s · Çoklu Yetersizlik",
  },
  description:
    "Çoklu yetersizliğin tanımı, nedenleri, özellikleri, tanılama, eğitim ve destek hizmetleri, Türkiye’deki durum ve interaktif öğrenme oyunları. Kaynaklara dayalı bilgilendirme sitesi.",
};

export const viewport: Viewport = {
  themeColor: "#0b1f3a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="tr" data-scroll-behavior="smooth" className={`${body.variable} ${heading.variable} ${readable.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <A11yProvider>
          <a
            href="#icerik"
            className="sr-only-focusable fixed left-4 top-3 z-[70] rounded-lg bg-accent px-4 py-2 font-semibold text-white"
          >
            İçeriğe atla
          </a>
          <Header />
          <main id="icerik" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <Footer />
        </A11yProvider>
      </body>
    </html>
  );
}
