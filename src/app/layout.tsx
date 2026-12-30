import type { Metadata, Viewport } from "next";
import { PT_Sans } from "next/font/google";
import { A11yProvider, themeBootScript } from "@/components/A11yProvider";
import { ContentProvider } from "@/components/ContentProvider";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PageTransition } from "@/components/PageTransition";
import "./globals.css";

const ptSans = PT_Sans({ variable: "--font-body", subsets: ["latin", "latin-ext"], weight: ["400", "700"], style: ["normal", "italic"], display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "Çoklu Yetersizlik",
    template: "%s · Çoklu Yetersizlik",
  },
  description:
    "Çoklu yetersizliğin tanımı, nedenleri, özellikleri, eğitim ve destek hizmetleri, Türkiye’deki durum ve öğretici oyunlar.",
};

export const viewport: Viewport = {
  themeColor: "#232a4d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="tr" data-scroll-behavior="smooth" suppressHydrationWarning className={`${ptSans.variable} h-full`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className="flex min-h-full flex-col overflow-x-hidden">
        <A11yProvider>
          <ContentProvider>
            <a
              href="#icerik"
              className="sr-only-focusable fixed left-4 top-3 z-[70] rounded-lg bg-accent px-4 py-2 font-semibold text-white"
            >
              İçeriğe atla
            </a>
            <PageTransition />
            <Header />
            <main id="icerik" tabIndex={-1} className="flex-1 outline-none">
              {children}
            </main>
            <Footer />
          </ContentProvider>
        </A11yProvider>
      </body>
    </html>
  );
}
