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
  input,textarea{font:inherit;padding:9px 10px;border-radius:8px;border:1px solid #b9c8d6;width:100%}
  .form-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px}
  label{font-size:14px;color:var(--muted);display:block;margin-bottom:5px}
  #doc-preview{display:none;background:#fff;border:1px solid var(--line);border-radius:14px;padding:28px;margin-top:18px}
  #doc-preview h2{margin:0} #doc-preview table{min-width:0}
  @media print{body{background:#fff} header,.actions,#status,#cards,.grid,.panel{display:none!important} main{padding:0} #doc-preview{display:block!important;border:0;margin:0}}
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

  <section class="panel">
    <h2>Quotation / Invoice / Agreement (Admin only)</h2>
    <p class="muted">Only you can see this after admin login. Fill client details, choose document and package, then print or save as PDF to send on WhatsApp.</p>
    <div class="form-grid">
      <div><label>Document type</label><select id="doc-type"><option value="Quotation">Quotation</option><option value="Invoice">Invoice</option><option value="Client Agreement">Client Agreement</option></select></div>
      <div><label>Client / Business name</label><input id="doc-client" placeholder="Example: Sri Lakshmi Supermarket"></div>
      <div><label>Client phone / WhatsApp</label><input id="doc-phone" placeholder="10-digit mobile"></div>
      <div><label>Package / Service</label><select id="doc-package">
        <option value="Starter Website|3999|One-page professional website, free pages.dev link, WhatsApp/call buttons, enquiry form, admin panel, 2 revisions, delivery 2-3 working days">Starter Website - Rs 3,999</option>
        <option value="Professional Website|9999|Up to 5 pages, own domain connected (domain cost extra), custom design, Google Business Profile help, basic local SEO, admin panel, 3 revisions, delivery 5-7 working days">Professional Website - Rs 9,999</option>
        <option value="Digital Marketing|4999|Per month: Google Business Profile, Instagram/Facebook management, 8 posts/month, 1 ad campaign management, monthly report. Ad spend extra.">Digital Marketing - Rs 4,999/month</option>
        <option value="SEO Services|4999|Per month: up to 10 keywords, local SEO, page optimisation, map listing support, 2 content updates/month, monthly report. Minimum 3 months recommended.">SEO Services - Rs 4,999/month</option>
        <option value="Growth Combo (Marketing + SEO)|7999|Per month: Digital Marketing + SEO together, combined monthly growth report. Ad spend extra.">Growth Combo - Rs 7,999/month</option>
        <option value="Custom Service|0|As discussed with client">Custom Service</option>
      </select></div>
      <div><label>Amount (Rs)</label><input id="doc-amount" type="number" value="3999"></div>
      <div><label>Advance paid (Rs, invoice only)</label><input id="doc-advance" type="number" value="0"></div>
      <div><label>UPI ID (optional)</label><input id="doc-upi" placeholder="yourname@upi"></div>
      <div><label>Notes</label><input id="doc-notes" placeholder="Optional note for client"></div>
    </div>
    <div class="actions"><button id="doc-generate">Generate Document</button><button id="doc-print">Print / Save PDF</button><a id="doc-wa" target="_blank" rel="noopener" href="#">Send summary on WhatsApp</a></div>
    <div id="doc-preview"></div>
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

const inr = (n) => 'Rs ' + Number(n || 0).toLocaleString('en-IN');
function syncAmount(){ const parts=document.getElementById('doc-package').value.split('|'); document.getElementById('doc-amount').value=parts[1]; }
document.getElementById('doc-package').addEventListener('change', syncAmount);
function generateDoc(){
  const type=document.getElementById('doc-type').value;
  const client=document.getElementById('doc-client').value.trim() || 'Client';
  const phone=document.getElementById('doc-phone').value.trim();
  const parts=document.getElementById('doc-package').value.split('|');
  const amount=Number(document.getElementById('doc-amount').value || 0);
  const advance=Number(document.getElementById('doc-advance').value || 0);
  const upi=document.getElementById('doc-upi').value.trim();
  const notes=document.getElementById('doc-notes').value.trim();
  const today=new Date().toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata'});
  const docNo='AJ-' + new Date().getFullYear() + '-' + String(Date.now()).slice(-6);
  const monthly = parts[0].includes('Marketing') || parts[0].includes('SEO') || parts[0].includes('Combo');
  const balance=Math.max(amount-advance,0);
  let rows='<tr><td><strong>'+esc(parts[0])+'</strong><br><span class="muted">'+esc(parts[2])+'</span></td><td style="text-align:right">'+inr(amount)+(monthly?'/month':'')+'</td></tr>';
  if(type==='Invoice'){ rows+='<tr><td>Advance paid</td><td style="text-align:right">'+inr(advance)+'</td></tr><tr><td><strong>Balance due</strong></td><td style="text-align:right"><strong>'+inr(balance)+'</strong></td></tr>'; }
  const terms = type==='Client Agreement'
    ? '<ol><li>Payment: 50% advance to start, 50% after website is live. Monthly plans paid monthly in advance.</li><li>Domain cost and ad spend are extra, paid by client at actual cost.</li><li>Starter Website is on a free pages.dev link, not client own domain. Upgrade to own domain anytime.</li><li>Starter includes 2 revisions, Professional includes 3 revisions. Extra work quoted separately.</li><li>Client content, photos and enquiry data belong to client.</li><li>No fixed Google ranking, sales or lead quantity is guaranteed for marketing/SEO.</li><li>If client cancels after work starts, advance covers completed work and is not refundable.</li></ol><p style="margin-top:36px">Client Signature: ______________________ &nbsp;&nbsp; For AJ Innovate Solutions: ______________________</p>'
    : '<p><strong>Terms:</strong> 50% advance to start the work, remaining 50% after website is live. Monthly marketing/SEO paid monthly in advance. Domain cost and ad spend extra at actual cost.' + (type==='Quotation' ? ' This quotation is valid for 7 days.' : '') + '</p>';
  document.getElementById('doc-preview').innerHTML =
    '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;border-bottom:4px solid #0b2a4a;padding-bottom:14px"><div><h2>AJ Innovate Solutions</h2><div class="muted">Smart Software. Stronger Growth.<br>ajinnovatesolutions.pages.dev<br>ajinnovatesolutions@gmail.com<br>+91 70758 81589, +91 97014 12147</div></div><div style="text-align:right"><h2>'+esc(type)+'</h2><div>'+esc(docNo)+'<br>Date: '+esc(today)+'</div></div></div>' +
    '<p><strong>Prepared for:</strong> '+esc(client)+(phone?'<br>Phone / WhatsApp: '+esc(phone):'')+'</p>' +
    '<table><thead><tr><th>Description</th><th style="text-align:right">Amount</th></tr></thead><tbody>'+rows+'</tbody></table>' +
    (notes?'<p><strong>Note:</strong> '+esc(notes)+'</p>':'') +
    (upi?'<p><strong>Pay via UPI:</strong> '+esc(upi)+'</p>':'') + terms +
    '<p class="muted" style="margin-top:28px">Copyright AJ Innovate Solutions. All rights reserved. Developed by ajinnovatesolutions.pages.dev</p>';
  document.getElementById('doc-preview').style.display='block';
  const digits=phone.replace(/[^0-9]/g,''); const wa=digits.length===10?'91'+digits:digits;
  const msg='Hello '+client+', this is AJ Innovate Solutions. Your '+type+' for '+parts[0]+' is '+inr(amount)+(monthly?'/month':'')+'. '+(type==='Invoice'?'Balance due: '+inr(balance)+'. ':'50% advance to start. ')+'Details: https://ajinnovatesolutions.pages.dev/#packages';
  document.getElementById('doc-wa').href = wa ? 'https://wa.me/'+wa+'?text='+encodeURIComponent(msg) : '#';
}
document.getElementById('doc-generate').addEventListener('click', generateDoc);
document.getElementById('doc-print').addEventListener('click', () => { generateDoc(); window.print(); });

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
