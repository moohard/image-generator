import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.bytepluses.com",
      },
      {
        protocol: "https",
        hostname: "**.southeastasia.cloudengine.com",
      },
    ],
  },
};

export default nextConfig;
