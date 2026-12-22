// Dynamic sitemap: fixed pages + published blog posts from D1.
// Falls back to the fixed list if D1 is unavailable.
const FIXED = [
  ['/', 'weekly', '1.0'], ['/website-design', 'monthly', '0.9'],
  ['/mobile-app-development', 'monthly', '0.8'], ['/software-development', 'monthly', '0.8'],
  ['/digital-marketing', 'monthly', '0.8'], ['/seo-services', 'monthly', '0.8'],
  ['/blog', 'weekly', '0.7'], ['/privacy', 'yearly', '0.3'],
  ['/terms', 'yearly', '0.3'], ['/app', 'monthly', '0.8'],
];
const FALLBACK_BLOG = [
  'website-cost-in-india-2026', 'static-vs-dynamic-vs-ecommerce-website',
  'how-small-shops-get-customers-online', 'google-business-profile-hyderabad-guide',
  'custom-software-for-small-business-india',
];

export async function onRequestGet({ env }) {
  let blog = FALLBACK_BLOG.map(slug => ({ slug, updated_at: '2026-12-17' }));
  try {
    if (env.CONTENT_DB) {
      const { results } = await env.CONTENT_DB.prepare(
        'SELECT slug, updated_at FROM blog_posts WHERE published=1 ORDER BY sort_order, id'
      ).all();
      if (results && results.length) blog = results;
    }
  } catch { /* keep fallback */ }
  const urls = FIXED.map(([p, f, pr]) =>
    `  <url><loc>https://ajinnovatesolutions.com${p}</loc><changefreq>${f}</changefreq><priority>${pr}</priority></url>`);
  for (const b of blog) {
    const mod = String(b.updated_at || '').slice(0, 10);
    urls.push(`  <url><loc>https://ajinnovatesolutions.com/blog/${b.slug}</loc>${/^\d{4}-\d{2}-\d{2}$/.test(mod) ? `<lastmod>${mod}</lastmod>` : ''}<changefreq>monthly</changefreq><priority>0.7</priority></url>`);
  }
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff' } }
  );
}
