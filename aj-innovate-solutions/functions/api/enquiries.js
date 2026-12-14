import { json, sha256Hex } from '../_lib/auth.js';

const SERVICES = new Set([
  'Website',
  'Software Application',
  'Mobile Application',
  'Digital Marketing',
  'SEO Services',
  'Other',
]);

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: 'Enquiry storage is not configured yet.' }, 500);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid enquiry.' }, 400);
  }

  // Honeypot: real visitors never fill this hidden field.
  if (body.company) return json({ ok: true });

  const name = String(body.name || '').trim().slice(0, 100);
  const phone = String(body.phone || '').trim().slice(0, 30);
  const service = String(body.service || '').trim();
  const details = String(body.details || '').trim().slice(0, 2000);

  if (!name || !phone || !details || !SERVICES.has(service)) {
    return json({ error: 'Please fill name, phone, service and project details.' }, 400);
  }
  if (!/^[+\d][\d\s-]{6,}$/.test(phone)) {
    return json({ error: 'Please enter a valid phone number.' }, 400);
  }

  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const ipHash = await sha256Hex(`enquiry|${ip}`);
  const recent = await env.DB.prepare(
    "SELECT COUNT(*) AS count FROM enquiries WHERE ip_hash = ? AND created_at >= datetime('now', '-1 hour')"
  ).bind(ipHash).first();
  if (recent && recent.count >= 5) {
    return json({ error: 'Too many enquiries from this connection. Please call or WhatsApp us instead.' }, 429);
  }

  const host = new URL(request.url).hostname;
  const result = await env.DB.prepare(
    'INSERT INTO enquiries (created_at, name, phone, service, details, status, source_host, ip_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).bind(new Date().toISOString(), name, phone, service, details, 'new', host, ipHash).run();

  return json({ ok: true, id: result.meta?.last_row_id || null }, 201);
}
