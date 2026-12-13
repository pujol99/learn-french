import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: 'standalone',
  reactCompiler: true,
  experimental: {
    // Use the OS certificate store when fetching Google Fonts (needed behind TLS-inspecting proxies)
    turbopackUseSystemTlsCerts: true,
  },
};

export default nextConfig;
