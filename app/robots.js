export default function robots() {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/'] }],
    sitemap: 'https://www.resolvix-ai.com/sitemap.xml',
    host: 'https://www.resolvix-ai.com',
  };
}
