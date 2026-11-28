import type { NextConfig } from "next";

/**
 * Set `NEXT_PUBLIC_BASE_PATH=/robbin/yakhte` for the GitHub Pages build.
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
   * GitHub Pages has no Node server. The library and the editor are client
   * components over IndexedDB, so a static export is the whole app.
   */
  output: "export",
  trailingSlash: true,

  // The optimiser is a server feature; `output: "export"` has no server.
  images: { unoptimized: true },

  // This app has no server and no server data: every page is a client
  // component reading IndexedDB. Cache Components and partial prefetching
  // exist to coordinate server rendering, so they are off - with them on,
  // reading the document id out of the URL needs a Suspense dance for no
  // benefit.
  cacheComponents: false,
  partialPrefetching: false,

  // The dev overlay badge sits exactly on top of the canvas zoom controls.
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
