import type { NextConfig } from "next";
import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  register: true,
  cacheOnFrontEndNav: true,
});

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.60.170"],
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  turbopack: {},
};

export default withPWA(nextConfig);
