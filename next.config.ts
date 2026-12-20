import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Pin the project root (there is an unrelated package-lock.json in the user's home folder).
  turbopack: { root: __dirname },
};

export default nextConfig;
