/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    return [
      {
        source: '/api/:path*',
        destination: `${API_URL}/api/:path*`,
      },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: 'localhost' },
    ],
  },
  output: 'standalone',
  swcMinify: true,
  compress: true,
  experimental: {
    // Disable forked webpack build worker — required for sandboxes that
    // restrict child-process spawning (the worker re-invokes the Next.js
    // binary which causes an infinite fork loop and a silent exit).
    webpackBuildWorker: false,
    cpus: 1,
  },
};

module.exports = nextConfig;
