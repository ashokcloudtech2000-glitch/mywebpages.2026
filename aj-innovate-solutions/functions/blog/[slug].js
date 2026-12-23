// Dynamic blog article: renders published posts from D1.
// Existing static article files keep working: if the slug is not in D1
// (or D1 is unavailable), fall through to the static asset.
function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export async function onRequestGet({ params, env, next }) {
  const slug = String(params.slug || '').replace(/\.html$/, '');
  if (!env.CONTENT_DB || !/^[a-z0-9-]+$/.test(slug)) return next();
  let post = null;
  try {
    post = await env.CONTENT_DB.prepare(
      'SELECT * FROM blog_posts WHERE slug=? AND published=1'
    ).bind(slug).first();
  } catch { return next(); }
  if (!post || !post.body_html) return next();

  const title = esc(post.title);
  const desc = esc(post.meta_description || post.excerpt || '');
  const url = 'https://ajinnovatesolutions.com/blog/' + esc(post.slug);
  const html = `<!doctype html><html lang="en-IN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | AJ Innovate Solutions</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${url}"><meta name="robots" content="index,follow">
<meta name="theme-color" content="#04060f"><link rel="icon" type="image/png" href="/favicon.png">
<meta property="og:type" content="article"><meta property="og:site_name" content="AJ Innovate Solutions">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}"><meta property="og:image" content="https://ajinnovatesolutions.com/og-image.png">
<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title,
    description: post.meta_description || post.excerpt || '', url,
    author: { '@type': 'Organization', name: 'AJ Innovate Solutions' },
    publisher: { '@type': 'Organization', name: 'AJ Innovate Solutions' },
  }).replace(/</g, '\\u003c')}</script>
<style>body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#04060f;color:#eef2ff;line-height:1.7}
.wrap{max-width:860px;margin:0 auto;padding:24px 20px 60px}a{color:#00e5ff}h1{line-height:1.25;font-size:2rem}
.meta{color:#a7b0d6}.card{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.14);border-radius:18px;padding:24px}
.btn{display:inline-block;padding:12px 18px;border-radius:999px;background:linear-gradient(90deg,#00e5ff,#8b5cf6);color:#04121f;font-weight:800;text-decoration:none;margin:8px 8px 0 0}
img{max-width:100%}table{border-collapse:collapse;width:100%}td,th{border:1px solid rgba(255,255,255,.2);padding:8px;text-align:left}</style>
</head><body><div class="wrap">
<p class="meta"><a href="/">Home</a> / <a href="/blog">Blog</a></p>
<h1>${title}</h1>
<p class="meta">By AJ Innovate Solutions, Hyderabad · Open 24/7 · Serving India &amp; worldwide</p>
<div class="card">${post.body_html}</div>
<p><a class="btn" href="https://wa.me/917075881589">WhatsApp Us</a><a class="btn" href="/#packages">See Packages</a></p>
</div><script src="/dynamic.js?v=3" defer></script></body></html>`;
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=60, stale-while-revalidate=300',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'SAMEORIGIN',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    },
  });
}
