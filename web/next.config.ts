import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    // YouTube's embedded player needs to know which site it is on; this is the browser default, set explicitly.
    return [
      { source: "/:path*", headers: [{ key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }] },
      // Android checks this file to let the app open the site without a browser bar.
      { source: "/.well-known/assetlinks.json", headers: [{ key: "Content-Type", value: "application/json" }] },
    ];
  },
};

export default nextConfig;
