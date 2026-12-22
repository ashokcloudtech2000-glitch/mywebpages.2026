import { verifyAdmin, indiaDay } from '../../_lib/auth.js';
import { getSummaryData, getEnquiriesData } from '../../_lib/admin-data.js';
import { readAll } from '../../_lib/content.js';

const csvCell = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
function enquiriesCsv(rows) {
  return 'id,created_at,name,phone,service,details,status\n' + rows.map(r =>
    [r.id, r.created_at, r.name, r.phone, r.service, r.details, r.status].map(csvCell).join(',')
  ).join('\n');
}
function attachment(body, filename, type) {
  return new Response(body, { headers: {
    'Content-Type': type,
    'Content-Disposition': 'attachment; filename="' + filename + '"',
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    'X-Content-Type-Options': 'nosniff',
  }});
}
export async function onRequestGet({ request, env }) {
  const auth = await verifyAdmin(request, env);
  if (!auth.ok) return new Response(auth.error, { status: auth.status, headers: { 'Cache-Control': 'no-store' } });
  const type = new URL(request.url).searchParams.get('type') || 'enquiries';
  const stamp = indiaDay();
  try {
    if (type === 'content') {
      const data = await readAll(env, { publicOnly: false });
      return attachment(JSON.stringify({ ok: true, ...data }, null, 2), 'aj-website-content-backup-' + stamp + '.json', 'application/json; charset=utf-8');
    }
    const enq = await getEnquiriesData(env);
    if (type === 'full') {
      const s = await getSummaryData(env, auth.email), t = s.traffic, e = s.enquiries, lines = [];
      lines.push('AJ Innovate Solutions - Full Report,' + stamp);
      lines.push('Visitors today,' + t.today.visitors, 'Page views today,' + t.today.pageviews,
        'Visitors 7 days,' + t.last_7_days.visitors, 'Visitors 30 days,' + t.last_30_days.visitors,
        'New enquiries,' + e.new, 'Total enquiries,' + e.total, '', 'Top sources');
      (s.top_referrers || []).forEach(r => lines.push(csvCell(r.label) + ',' + r.count));
      lines.push('', 'Countries'); (s.top_countries || []).forEach(r => lines.push(csvCell(r.label) + ',' + r.count));
      lines.push('', 'Devices'); (s.devices || []).forEach(r => lines.push(csvCell(r.label) + ',' + r.count));
      lines.push('', 'Enquiries', enquiriesCsv(enq.enquiries || []));
      return attachment('\ufeff' + lines.join('\n'), 'aj-innovate-full-report-' + stamp + '.csv', 'text/csv; charset=utf-8');
    }
    return attachment('\ufeff' + enquiriesCsv(enq.enquiries || []), 'aj-innovate-enquiries-' + stamp + '.csv', 'text/csv; charset=utf-8');
  } catch (err) {
    return new Response('Download failed: ' + (err?.message || 'unknown error'), { status: 500, headers: { 'Cache-Control': 'no-store' } });
  }
}
