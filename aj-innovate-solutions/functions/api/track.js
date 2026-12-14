import { json, sha256Hex, indiaDay } from '../_lib/auth.js';

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ ok: false }, 500);

  const userAgent = request.headers.get('User-Agent') || '';
  if (/bot|crawler|spider|preview|headless/i.test(userAgent)) return json({ ok: true, ignored: true });

  let body = {};
  try { body = await request.json(); } catch { /* use defaults */ }

  const url = new URL(request.url);
  let path = String(body.path || '/').slice(0, 200);
  if (!path.startsWith('/')) path = '/';
  if (path.startsWith('/admin') || path.startsWith('/api/')) return json({ ok: true, ignored: true });

  let referrerHost = 'Direct';
  try {
    if (body.referrer) {
      const ref = new URL(String(body.referrer));
      if (ref.hostname && ref.hostname !== url.hostname) referrerHost = ref.hostname.replace(/^www\./, '');
    }
  } catch { /* keep Direct */ }

  const device = /mobile|android|iphone|ipad/i.test(userAgent) ? 'Mobile' : 'Desktop';
  const country = request.cf?.country || 'Unknown';
  const day = indiaDay();
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const visitorHash = await sha256Hex(`${day}|${url.hostname}|${ip}|${userAgent}`);

  await env.DB.prepare(
    'INSERT INTO pageviews (created_at, day, path, host, referrer_host, country, device, visitor_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).bind(new Date().toISOString(), day, path, url.hostname, referrerHost, country, device, visitorHash).run();

  return json({ ok: true });
}
