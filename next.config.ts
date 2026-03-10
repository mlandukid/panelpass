import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "comicvine.gamespot.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "www.comicvine.gamespot.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.comicvine.gamespot.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "xlwbzakhggxnhurthxrk.supabase.co",
        pathname: "/storage/**",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
