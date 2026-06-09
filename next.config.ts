import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.bayareacap.co",
        pathname: "/products/**"
      }
    ]
  }
};

export default nextConfig;
