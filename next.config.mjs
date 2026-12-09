/** @type {import('next').NextConfig} */
const nextConfig = {
  trailingSlash: false,          // URLs stay exactly like the live site: /about (no trailing slash)
  poweredByHeader: false,
  reactStrictMode: true,
  async redirects() {
    return [
      // Old service URLs from the previous site (removed pages) -> closest current page, so existing rankings and backlinks carry over
      { source: '/ai-automation', destination: '/crm-automation', permanent: true },
      { source: '/digital-marketing--seo', destination: '/lead-generation', permanent: true },
      { source: '/ghl-developer', destination: '/crm-automation', permanent: true },
      { source: '/ghl-tech', destination: '/crm-automation', permanent: true },
      { source: '/marketing-consultation', destination: '/our-services', permanent: true },
      // non-www -> www (permanent). Production domain is www.resolvix-ai.com
      { source: '/:path*', has: [{ type: 'host', value: 'resolvix-ai.com' }], destination: 'https://www.resolvix-ai.com/:path*', permanent: true },
    ];
  },
  async headers() {
    return [
      { source: '/images/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/:path*', headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      ] },
    ];
  },
};
export default nextConfig;