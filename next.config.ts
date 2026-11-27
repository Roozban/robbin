import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
