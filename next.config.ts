import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    imageSizes: [180, 320, 480],
    deviceSizes: [640, 960],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "assets.myntassets.com",
      },
    ],
  },
};

export default nextConfig;
