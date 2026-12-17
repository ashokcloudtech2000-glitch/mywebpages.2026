import { json, verifyAdmin, indiaDay } from './auth.js';

async function trafficForDays(env, days) {
  const row = await env.DB.prepare(
    `SELECT COUNT(*) AS pageviews,
            COUNT(DISTINCT day || '|' || visitor_hash) AS visitors
     FROM pageviews
     WHERE day >= date(?, '-' || ? || ' days')`
  ).bind(indiaDay(), days - 1).first();
  return { pageviews: row?.pageviews || 0, visitors: row?.visitors || 0 };
}

async function top(env, column) {
  const { results } = await env.DB.prepare(
    `SELECT ${column} AS label, COUNT(*) AS count
     FROM pageviews
     WHERE day >= date(?, '-29 days')
     GROUP BY ${column}
     ORDER BY count DESC
     LIMIT 8`
  ).bind(indiaDay()).all();
  return results || [];
}

export async function getSummaryData(env, email) {
    const [today, week, month, referrers, countries, devices, enquiryCounts] = await Promise.all([
      trafficForDays(env, 1), trafficForDays(env, 7), trafficForDays(env, 30),
      top(env, 'referrer_host'), top(env, 'country'), top(env, 'device'),
      env.DB.prepare('SELECT status, COUNT(*) AS count FROM enquiries GROUP BY status').all(),
    ]);
    const enquiries = { new: 0, contacted: 0, closed: 0, total: 0 };
    for (const row of enquiryCounts.results || []) {
      if (row.status in enquiries) enquiries[row.status] = row.count;
      enquiries.total += row.count;
    }
    return { admin_email: email, traffic: { today, last_7_days: week, last_30_days: month }, top_referrers: referrers, top_countries: countries, devices, enquiries };
}

export async function summaryGet({ request, env }) {
  try {
    const auth = await verifyAdmin(request, env);
    if (!auth.ok) return json({ error: auth.error }, auth.status);
    if (!env.DB) return json({ error: 'Database is not configured yet.' }, 500);
    return json(await getSummaryData(env, auth.email));
  } catch (err) {
    return json({ error: 'Could not load traffic data: ' + (err?.message || 'unknown error') }, 500);
  }
}

export async function getEnquiriesData(env) {
    const { results } = await env.DB.prepare(
      `SELECT id, created_at, name, phone, service, details, status, source_host FROM enquiries ORDER BY id DESC LIMIT 100`
    ).all();
    return { enquiries: results || [] };
}

export async function enquiriesGet({ request, env }) {
  try {
    const auth = await verifyAdmin(request, env);
    if (!auth.ok) return json({ error: auth.error }, auth.status);
    if (!env.DB) return json({ error: 'Database is not configured yet.' }, 500);
    return json(await getEnquiriesData(env));
  } catch (err) {
    return json({ error: 'Could not load enquiries: ' + (err?.message || 'unknown error') }, 500);
  }
}

export async function enquiriesPatch({ request, env }) {
  try {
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
  } catch (err) {
    return json({ error: 'Could not update enquiry: ' + (err?.message || 'unknown error') }, 500);
  }
}
