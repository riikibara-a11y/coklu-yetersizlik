import type { NextConfig } from "next";

// GitHub Pages: site "kullanici.github.io/<repo>" altında yayınlanır.
// PAGES_BASE_PATH, GitHub Actions iş akışında ayarlanır; yerelde boş kalır.
const basePath = process.env.PAGES_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  // Statik dışa aktarım (GitHub Pages) cacheComponents/partialPrefetching ile henüz desteklenmiyor.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
