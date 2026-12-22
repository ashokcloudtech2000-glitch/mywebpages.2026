import { verifyAdmin, json } from './auth.js';

// Dynamic content stored in D1 (binding CONTENT_DB).
// Public reads are open; every write requires Cloudflare Access admin login.

export const TABLES = {
  services: ['slug','title','description','icon','link_url','cta_label','cta_url','sort_order','active'],
  packages: ['slug','name','tag','icon','price','price_suffix','features','care_price','care_note','cta_label','kind','sort_order','active'],
  portfolio: ['tag','icon','title','description','link_url','cta_label','sort_order','active'],
  testimonials: ['quote','name','business','sort_order','active'],
  founders: ['name','role','bio','photo_url','sort_order','active'],
  faqs: ['question','answer','sort_order','active'],
  blog_posts: ['slug','title','category','excerpt','body_html','meta_description','published','sort_order'],
};

const NUMERIC = new Set(['price','care_price','sort_order','active','published']);
const REQUIRED = {
  services: ['title'],
  packages: ['name','price'],
  portfolio: ['title'],
  testimonials: ['quote','name'],
  founders: ['name','role'],
  faqs: ['question','answer'],
  blog_posts: ['slug','title'],
};

function clean(table, body) {
  const out = {};
  for (const field of TABLES[table]) {
    if (!(field in body)) continue;
    let v = body[field];
    if (NUMERIC.has(field)) {
      v = Number(v);
      if (!Number.isFinite(v) || v < 0) throw new Error(field + ' must be a number 0 or more.');
      if (field === 'active' || field === 'published') v = v ? 1 : 0;
    } else if (field === 'features') {
      const arr = Array.isArray(v) ? v : String(v || '').split('\n');
      v = JSON.stringify(arr.map(s => String(s).trim()).filter(Boolean).slice(0, 20));
    } else {
      v = String(v == null ? '' : v).trim().slice(0, field === 'body_html' ? 60000 : 4000);
      if (field === 'slug') {
        v = v.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
        if (!v) throw new Error('Slug is required (letters, numbers, hyphens).');
      }
      if (/_url$/.test(field) && v && !/^(https?:\/\/|\/|tel:|mailto:)/.test(v)) {
        throw new Error(field + ' must start with https://, / , tel: or mailto:');
      }
    }
    out[field] = v;
  }
  return out;
}

export async function readAll(env, { publicOnly = true } = {}) {
  const db = env.CONTENT_DB;
  if (!db) throw new Error('Content database is not configured yet.');
  const q = async (sql) => (await db.prepare(sql).all()).results || [];
  const act = publicOnly ? 'WHERE active=1' : '';
  const [settings, services, packages, portfolio, testimonials, founders, faqs, blog] = await Promise.all([
    q('SELECT key, value FROM site_settings'),
    q(`SELECT * FROM services ${act} ORDER BY sort_order, id`),
    q(`SELECT * FROM packages ${act} ORDER BY sort_order, id`),
    q(`SELECT * FROM portfolio ${act} ORDER BY sort_order, id`),
    q(`SELECT * FROM testimonials ${act} ORDER BY sort_order, id`),
    q(`SELECT * FROM founders ${act} ORDER BY sort_order, id`),
    q(`SELECT * FROM faqs ${act} ORDER BY sort_order, id`),
    q(`SELECT id, slug, title, category, excerpt, meta_description, published, sort_order, updated_at ${publicOnly ? '' : ', body_html'} FROM blog_posts ${publicOnly ? 'WHERE published=1' : ''} ORDER BY sort_order, id`),
  ]);
  const settingsObj = {};
  for (const r of settings) settingsObj[r.key] = r.value;
  for (const p of packages) { try { p.features = JSON.parse(p.features || '[]'); } catch { p.features = []; } }
  return { settings: settingsObj, services, packages, portfolio, testimonials, founders, faqs, blog_posts: blog };
}

export async function publicContent({ env }) {
  try {
    const data = await readAll(env, { publicOnly: true });
    return new Response(JSON.stringify({ ok: true, ...data }), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=60, stale-while-revalidate=300',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (e) {
    // Pages keep their built-in fallback content when this fails.
    return json({ ok: false, error: 'Dynamic content unavailable.' }, 503);
  }
}

async function requireAdmin(request, env) {
  const auth = await verifyAdmin(request, env);
  if (!auth.ok) return json({ error: auth.error }, auth.status);
  if (!env.CONTENT_DB) return json({ error: 'Content database is not configured yet.' }, 500);
  return null;
}

export async function adminContentGet({ request, env }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  try { return json({ ok: true, ...(await readAll(env, { publicOnly: false })) }); }
  catch (e) { return json({ error: e.message }, 500); }
}

export async function adminContentWrite({ request, env }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  let body;
  try { body = await request.json(); } catch { return json({ error: 'Invalid request.' }, 400); }
  const db = env.CONTENT_DB;
  try {
    if (body.action === 'settings') {
      const entries = Object.entries(body.settings || {}).slice(0, 60);
      if (!entries.length) return json({ error: 'No settings to save.' }, 400);
      const stmts = entries.map(([k, v]) => db.prepare(
        'INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at'
      ).bind(String(k).slice(0, 80), String(v == null ? '' : v).slice(0, 4000), new Date().toISOString()));
      await db.batch(stmts);
      return json({ ok: true, saved: entries.length });
    }
    const table = body.table;
    if (!TABLES[table]) return json({ error: 'Unknown content section.' }, 400);
    if (body.action === 'delete') {
      const id = Number(body.id);
      if (!id) return json({ error: 'Missing item id.' }, 400);
      await db.prepare(`DELETE FROM ${table} WHERE id=?`).bind(id).run();
      return json({ ok: true, deleted: id });
    }
    if (body.action === 'reorder') {
      const ids = (body.ids || []).map(Number).filter(Boolean).slice(0, 200);
      if (!ids.length) return json({ error: 'Nothing to reorder.' }, 400);
      await db.batch(ids.map((id, i) => db.prepare(`UPDATE ${table} SET sort_order=? WHERE id=?`).bind(i + 1, id)));
      return json({ ok: true, reordered: ids.length });
    }
    if (body.action === 'save') {
      const data = clean(table, body.data || {});
      for (const f of REQUIRED[table]) {
        if (data[f] === undefined || data[f] === '') return json({ error: f + ' is required.' }, 400);
      }
      const now = new Date().toISOString();
      if (body.id) {
        const fields = Object.keys(data);
        if (!fields.length) return json({ error: 'Nothing to save.' }, 400);
        const extra = table === 'blog_posts' ? ', updated_at=?' : '';
        const binds = fields.map(f => data[f]);
        if (table === 'blog_posts') binds.push(now);
        binds.push(Number(body.id));
        await db.prepare(`UPDATE ${table} SET ${fields.map(f => f + '=?').join(', ')}${extra} WHERE id=?`).bind(...binds).run();
        return json({ ok: true, id: Number(body.id) });
      }
      if (data.sort_order === undefined) {
        const row = await db.prepare(`SELECT COALESCE(MAX(sort_order),0)+1 AS n FROM ${table}`).first();
        data.sort_order = row ? row.n : 1;
      }
      if ((table !== 'blog_posts') && data.active === undefined) data.active = 1;
      if (table === 'blog_posts') { if (data.published === undefined) data.published = 1; data.created_at = now; data.updated_at = now; }
      const fields = Object.keys(data);
      const res = await db.prepare(
        `INSERT INTO ${table} (${fields.join(', ')}) VALUES (${fields.map(() => '?').join(', ')})`
      ).bind(...fields.map(f => data[f])).run();
      return json({ ok: true, id: res.meta?.last_row_id || null }, 201);
    }
    return json({ error: 'Unknown action.' }, 400);
  } catch (e) {
    const msg = /UNIQUE/i.test(e.message) ? 'That slug already exists. Use a different slug.' : e.message;
    return json({ error: msg }, 400);
  }
}
