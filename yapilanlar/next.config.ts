import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dokumandaki /v99/... yollari dahili /api/v99/... uclarina yonlendirilir.
  async rewrites() {
    return [{ source: "/v99/:path*", destination: "/api/v99/:path*" }];
  },
};

export default nextConfig;
