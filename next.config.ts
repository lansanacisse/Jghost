import type { NextConfig } from "next";

// Sur GitHub Pages, le site est servi sous /Jghost (nom du dépôt).
// En local (`npm run dev`), il est servi à la racine.
const basePath = process.env.GITHUB_PAGES === "true" ? "/Jghost" : "";

const nextConfig: NextConfig = {
  output: "export", // site entièrement statique, publié depuis out/
  basePath,
  trailingSlash: true, // /explorer/ → out/explorer/index.html, compatible Pages
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
