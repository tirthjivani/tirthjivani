import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // The docs page that used to be here is gone: the home is the page now.
      { source: "/docs/:path*", destination: "/", permanent: false },
    ];
  },
};

export default nextConfig;
