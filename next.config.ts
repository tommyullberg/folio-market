import type { NextConfig } from "next";
import packageJson from "./package.json" with { type: "json" };

const nextConfig: NextConfig = {
  output: "standalone",
  env: {
    NEXT_PUBLIC_APP_VERSION: packageJson.version,
  },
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
