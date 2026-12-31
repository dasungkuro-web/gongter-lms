import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: '/admin/director-reports', destination: '/admin/reports/director', permanent: false }];
  },
  async headers() {
    // Recordings rarely change; keeping them on the phone makes repeated words play at once.
    return [
      { source: '/practice-audio/:file', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }] },
      { source: '/vocab-audio/powervoca/:file', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }] },
    ];
  },
};

export default nextConfig;
