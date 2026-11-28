import type { NextConfig } from "next";

/**
 * Set `NEXT_PUBLIC_BASE_PATH=/robbin` for the GitHub Pages build.
 * Leave it unset for `next dev`, which stays at `/`.
 */
function pagesPath(): { basePath: string; assetPrefix: string } | Record<string, never> {
  const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").trim().replace(/\/$/, "");
  if (!basePath) return {};
  return { basePath, assetPrefix: basePath };
}

const nextConfig: NextConfig = {
  ...pagesPath(),

  /**
   * The site is hosted on GitHub Pages, so there is no Node server at
   * runtime: `next build` has to emit a folder of plain HTML/CSS/JS.
   *
   * GitHub Pages was chosen because Vercel answers Iranian visitors with
   * 403 - their traffic leaves the country through a government NAT that
   * Vercel's DDoS protection blocks. GitHub is reachable.
   */
  output: "export",

  /**
   * GitHub Pages serves directories, not extensionless files. With this on,
   * `/datasets` is written as `out/datasets/index.html` and resolves; without
   * it Next writes `out/datasets.html`, which Pages will not serve.
   */
  trailingSlash: true,

  // The optimiser is a server feature; `output: "export"` has no server.
  images: { unoptimized: true },

  // Same reasoning as Yaakhté: no server data anywhere in this app.
  cacheComponents: false,
  partialPrefetching: false,

  devIndicators: false,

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
