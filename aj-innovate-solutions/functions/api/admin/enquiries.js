import { json, verifyAdmin } from '../../_lib/auth.js';

export async function onRequestGet({ request, env }) {
  const auth = await verifyAdmin(request, env);
  if (!auth.ok) return json({ error: auth.error }, auth.status);
  if (!env.DB) return json({ error: 'Database is not configured yet.' }, 500);

  const { results } = await env.DB.prepare(
    `SELECT id, created_at, name, phone, service, details, status, source_host
     FROM enquiries
     ORDER BY id DESC
     LIMIT 100`
  ).all();

  return json({ enquiries: results || [] });
}

export async function onRequestPatch({ request, env }) {
  const auth = await verifyAdmin(request, env);
  if (!auth.ok) return json({ error: auth.error }, auth.status);
  if (!env.DB) return json({ error: 'Database is not configured yet.' }, 500);

  let body;
  try { body = await request.json(); } catch { return json({ error: 'Invalid request.' }, 400); }

  const id = Number(body.id);
  const status = String(body.status || '');
  if (!Number.isInteger(id) || id <= 0 || !['new', 'contacted', 'closed'].includes(status)) {
    return json({ error: 'Invalid enquiry or status.' }, 400);
  }

  await env.DB.prepare('UPDATE enquiries SET status = ? WHERE id = ?').bind(status, id).run();
  return json({ ok: true });
}
