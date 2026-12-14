import { json, verifyAdmin, indiaDay } from '../../_lib/auth.js';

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

export async function onRequestGet({ request, env }) {
  const auth = await verifyAdmin(request, env);
  if (!auth.ok) return json({ error: auth.error }, auth.status);
  if (!env.DB) return json({ error: 'Database is not configured yet.' }, 500);

  const [today, week, month, referrers, countries, devices, enquiryCounts] = await Promise.all([
    trafficForDays(env, 1),
    trafficForDays(env, 7),
    trafficForDays(env, 30),
    top(env, 'referrer_host'),
    top(env, 'country'),
    top(env, 'device'),
    env.DB.prepare('SELECT status, COUNT(*) AS count FROM enquiries GROUP BY status').all(),
  ]);

  const enquiries = { new: 0, contacted: 0, closed: 0, total: 0 };
  for (const row of enquiryCounts.results || []) {
    if (row.status in enquiries) enquiries[row.status] = row.count;
    enquiries.total += row.count;
  }

  return json({
    admin_email: auth.email,
    traffic: { today, last_7_days: week, last_30_days: month },
    top_referrers: referrers,
    top_countries: countries,
    devices,
    enquiries,
  });
}
