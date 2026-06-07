import type { NextConfig } from "next";

export default {
  cacheComponents: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "fastly.picsum.photos" },
    ],
  },
} satisfies NextConfig;
