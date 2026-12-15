import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: false,
  images: {
    dangerouslyAllowLocalIP: process.env.NODE_ENV === "development",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*",
        port: "",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "9000",
      },
    ],
  },

  async rewrites() {
    return [
      {
        // запити на /api/* на бек
        source: "/api/:path*",
        destination: "http://localhost:4010/api/:path*",
      },
    ];
  },
};

export default nextConfig;
