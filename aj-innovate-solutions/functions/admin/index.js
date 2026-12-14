import { verifyAdmin } from '../_lib/auth.js';

const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>AJ Innovate Solutions Admin</title>
<style>
  :root{--navy:#0b2a4a;--blue:#1457a8;--muted:#5b6b7a;--line:#dbe4ec;--bg:#f4f7fa}
  *{box-sizing:border-box} body{margin:0;font-family:Arial,Helvetica,sans-serif;background:var(--bg);color:#17242f}
  header{background:var(--navy);color:#fff;padding:22px} header .wrap,main{max-width:1120px;margin:auto}
  main{padding:24px 18px 48px} h1{margin:0;font-size:28px} h2{color:var(--navy)}
  .sub{opacity:.85;margin-top:6px}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:16px}
  .card,.panel{background:#fff;border:1px solid var(--line);border-radius:14px;padding:20px}
  .label{color:var(--muted);font-size:14px}.big{font-size:34px;font-weight:800;color:var(--navy)}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin-top:16px}
  ul{list-style:none;padding:0;margin:0} li{display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid var(--line)}
  .panel{margin-top:20px;overflow-x:auto} table{border-collapse:collapse;width:100%;min-width:760px}
  th,td{text-align:left;padding:11px;border-bottom:1px solid var(--line);vertical-align:top} th{color:var(--navy)}
  select,button{font:inherit;padding:8px 10px;border-radius:8px;border:1px solid #b9c8d6;background:#fff}
  button{background:var(--blue);color:#fff;border-color:var(--blue);cursor:pointer;font-weight:700}
  .actions{display:flex;gap:12px;flex-wrap:wrap;margin:18px 0}.muted{color:var(--muted)}
  .badge{display:inline-block;padding:3px 9px;border-radius:999px;background:#e8f1fa;color:var(--navy);font-size:13px;font-weight:700}
  a{color:var(--blue)}
</style>
</head>
<body>
<header><div class="wrap"><h1>AJ Innovate Solutions Admin</h1><div class="sub">Traffic and customer enquiries</div></div></header>
<main>
  <div class="actions">
    <button id="refresh">Refresh</button>
    <a href="https://dash.cloudflare.com/?to=/:account/web-analytics" target="_blank" rel="noopener">Open detailed Cloudflare traffic</a>
    <a href="/">View website</a>
  </div>
  <p id="status" class="muted">Loading...</p>
  <section class="cards" id="cards"></section>
  <section class="grid">
    <div class="panel"><h2>Traffic sources (30 days)</h2><ul id="referrers"></ul></div>
    <div class="panel"><h2>Countries (30 days)</h2><ul id="countries"></ul></div>
    <div class="panel"><h2>Devices (30 days)</h2><ul id="devices"></ul></div>
  </section>
  <section class="panel">
    <h2>Customer enquiries</h2>
    <div id="enquiries" class="muted">Loading enquiries...</div>
  </section>
</main>
<script>
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function list(id, rows) {
  document.getElementById(id).innerHTML = rows.length
    ? rows.map(r => '<li><span>' + esc(r.label || 'Unknown') + '</span><strong>' + esc(r.count) + '</strong></li>').join('')
    : '<li><span>No data yet</span></li>';
}
async function load() {
  const status = document.getElementById('status');
  status.textContent = 'Loading...';
  try {
    const [summaryRes, enquiriesRes] = await Promise.all([
      fetch('/api/admin/summary', {headers:{'Accept':'application/json'}}),
      fetch('/api/admin/enquiries', {headers:{'Accept':'application/json'}})
    ]);
    const summary = await summaryRes.json();
    const enquiryData = await enquiriesRes.json();
    if (!summaryRes.ok) throw new Error(summary.error || 'Could not load traffic');
    if (!enquiriesRes.ok) throw new Error(enquiryData.error || 'Could not load enquiries');
    status.textContent = 'Signed in as ' + summary.admin_email;
    const t = summary.traffic, e = summary.enquiries;
    const cards = [
      ['Visitors today', t.today.visitors], ['Page views today', t.today.pageviews],
      ['Visitors (7 days)', t.last_7_days.visitors], ['Visitors (30 days)', t.last_30_days.visitors],
      ['New enquiries', e.new], ['Total enquiries', e.total]
    ];
    document.getElementById('cards').innerHTML = cards.map(c =>
      '<div class="card"><div class="label">' + esc(c[0]) + '</div><div class="big">' + esc(c[1]) + '</div></div>').join('');
    list('referrers', summary.top_referrers);
    list('countries', summary.top_countries);
    list('devices', summary.devices);
    const rows = enquiryData.enquiries || [];
    document.getElementById('enquiries').innerHTML = rows.length ? '<table><thead><tr><th>Date</th><th>Customer</th><th>Service</th><th>Details</th><th>Status</th><th>Reply</th></tr></thead><tbody>' +
      rows.map(r => {
        const phone = String(r.phone).replace(/[^\\d]/g, '');
        const wa = phone.length === 10 ? '91' + phone : phone;
        const date = new Date(r.created_at).toLocaleString('en-IN', {timeZone:'Asia/Kolkata'});
        return '<tr><td>' + esc(date) + '</td><td><strong>' + esc(r.name) + '</strong><br>' + esc(r.phone) + '</td><td>' + esc(r.service) + '</td><td>' + esc(r.details) + '</td>' +
          '<td><select data-id="' + esc(r.id) + '" class="status-select">' +
          ['new','contacted','closed'].map(s => '<option value="' + s + '"' + (r.status === s ? ' selected' : '') + '>' + s + '</option>').join('') +
          '</select></td><td><a target="_blank" rel="noopener" href="https://wa.me/' + esc(wa) + '">WhatsApp</a></td></tr>';
      }).join('') + '</tbody></table>' : 'No enquiries yet. When a customer submits the website form, it will appear here.';
    document.querySelectorAll('.status-select').forEach(sel => sel.addEventListener('change', async () => {
      await fetch('/api/admin/enquiries', {method:'PATCH', headers:{'Content-Type':'application/json'}, body:JSON.stringify({id:Number(sel.dataset.id), status:sel.value})});
      load();
    }));
  } catch (err) {
    status.textContent = err.message;
  }
}
document.getElementById('refresh').addEventListener('click', load);
load();
</script>
</body>
</html>`;

export async function onRequestGet({ request, env }) {
  const auth = await verifyAdmin(request, env);
  if (!auth.ok) {
    return new Response(
      `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Admin login required</title></head><body style="font-family:Arial,sans-serif;padding:32px"><h1>Admin login required</h1><p>${auth.error}</p><p>Please open <a href="https://ajinnovatesolutions.pages.dev/admin">ajinnovatesolutions.pages.dev/admin</a> and sign in with your approved email.</p></body></html>`,
      { status: auth.status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } }
    );
  }
  return new Response(PAGE, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
