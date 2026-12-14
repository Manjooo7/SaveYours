import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ["@tobyg74/tiktok-api-dl"],
};

export default nextConfig;
