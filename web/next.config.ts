import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    // YouTube's embedded player needs to know which site it is on; this is the browser default, set explicitly.
    return [{ source: "/:path*", headers: [{ key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }] }];
  },
};

export default nextConfig;
