import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  images: { remotePatterns: [
    { protocol: "https", hostname: "**.nile.ng" },
    { protocol: "https", hostname: "**.digitaloceanspaces.com" },
  ] },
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
