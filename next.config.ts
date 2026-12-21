import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: [
    "192.168.56.1",
    "192.168.1.100",
  ],
  turbopack: { root: __dirname },
};

export default nextConfig;