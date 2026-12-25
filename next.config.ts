import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Off for now, to keep data loading simple.
  cacheComponents: false,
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
