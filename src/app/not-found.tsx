import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-page grid min-h-[50vh] place-items-center py-20 text-center">
      <div>
        <p className="font-display text-7xl font-extrabold text-brand">404</p>
        <h1 className="mt-3 text-2xl font-extrabold text-heading">Bu sayfa bulunamadı</h1>
        <p className="mt-2 text-muted">Aradığınız sayfa taşınmış ya da hiç var olmamış olabilir.</p>
        <Link href="/" className="mt-6 inline-block rounded-full bg-navy-900 px-6 py-3 font-bold text-white hover:bg-navy-800">
          Ana sayfaya dön
        </Link>
      </div>
    </section>
  );
}
