import { verifyAdmin } from '../_lib/auth.js';
import { getSummaryData, getEnquiriesData } from '../_lib/admin-data.js';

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
  .item-row{display:grid;grid-template-columns:1fr 160px 90px;gap:10px;margin-bottom:10px}
  .item-row button{background:#fff;color:#b3261e;border-color:#e0b4b0}
  @media(max-width:640px){.item-row{grid-template-columns:1fr 110px 70px}}
  @media print{body{background:#fff} header,.actions,#status,#cards,.grid,.panel{display:none!important} main{padding:0} #doc-panel{display:block!important;border:0;padding:0;margin:0} #doc-panel>h2,#doc-panel>p,#doc-panel .form-grid,#doc-panel .actions{display:none!important} #doc-preview{display:block!important;border:0;margin:0;padding:0}}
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
  <p id="status" class="muted">__STATUS__</p>
  <section class="cards" id="cards">__CARDS__</section>
  <section class="grid">
    <div class="panel"><h2>Traffic sources (30 days)</h2><ul id="referrers">__REFERRERS__</ul></div>
    <div class="panel"><h2>Countries (30 days)</h2><ul id="countries">__COUNTRIES__</ul></div>
    <div class="panel"><h2>Devices (30 days)</h2><ul id="devices">__DEVICES__</ul></div>
  </section>
  <section class="panel">
    <h2>Customer enquiries</h2><button id="export-csv" type="button">Download enquiries backup (CSV)</button>
    <div id="enquiries" class="muted">__ENQUIRIES__</div>
  </section>

  <section class="panel" id="doc-panel">
    <h2>Quotation / Invoice / Agreement (Admin only)</h2>
    <p class="muted">Only you can see this after admin login. Add rows for each item and price, generate, then Print / Save PDF.</p>
    <div class="form-grid">
      <div><label>Document type</label><select id="doc-type"><option value="Quotation">Quotation</option><option value="Invoice">Invoice</option><option value="Client Agreement">Client Agreement</option></select></div>
      <div><label>Client / Business name</label><input id="doc-client" placeholder="Example: Sri Lakshmi Supermarket"></div>
      <div><label>Client phone / WhatsApp</label><input id="doc-phone" placeholder="10-digit mobile"></div>
      <div><label>Delivery time</label><input id="doc-delivery" placeholder="Example: 2-3 working days"></div>
      <div><label>Advance paid (Rs, invoice only)</label><input id="doc-advance" type="number" value="0"></div>
      <div><label>UPI ID (optional)</label><input id="doc-upi" placeholder="yourname@upi"></div>
    </div>
    <h3 style="color:var(--navy)">Items and prices</h3>
    <div id="doc-items"></div>
    <div class="actions">
      <button type="button" id="doc-add-row">+ Add Row</button>
      <select id="doc-quick" style="width:auto">
        <option value="">Quick add package...</option>
        <option value="Static Website|3999">Static Website - Rs 3,999</option><option value="Dynamic Website|7999">Dynamic Website - Rs 7,999</option><option value="Dynamic + Payment Gateway|14999">Dynamic + Payment Gateway - Rs 14,999</option><option value="E-commerce Website|24999">E-commerce Website - Rs 24,999</option><option value="Enterprise / Software / Mobile App|39999">Enterprise / Software / App - Rs 39,999 onwards</option>
                <option value="Digital Marketing (per month)|4999">Digital Marketing - Rs 4,999/month</option>
        <option value="SEO Services (per month)|4999">SEO Services - Rs 4,999/month</option>
        <option value="Growth Combo Marketing + SEO (per month)|7999">Growth Combo - Rs 7,999/month</option>
        <option value="Domain (.com, 1 year)|999">Domain - Rs 999</option>
        <option value="Logo Design|1499">Logo Design - Rs 1,499</option>
        <option value="Static Care Plan (1 year)|2499">Static Care Plan - Rs 2,499/year</option><option value="Dynamic/Payment Care Plan (1 year)|3999">Dynamic/Payment Care Plan - Rs 3,999/year</option><option value="E-commerce Care Plan (1 year)|7999">E-commerce Care Plan - Rs 7,999/year</option>
      </select>
    </div>
    <p><strong>Total: <span id="doc-total">Rs 0</span></strong></p>
    <div><label>Notes</label><input id="doc-notes" placeholder="Optional note for client"></div>
    <div class="actions"><button id="doc-generate">Generate Document</button><button id="doc-print">Print / Save PDF</button><a id="doc-wa" target="_blank" rel="noopener" href="#">Send summary on WhatsApp</a></div>
    <div id="doc-preview"></div>
  </section>
<p class="muted" style="margin-top:28px;font-size:13px">Admin v3 · 2026-12-17</p>
</main>
<script>
const INITIAL_DATA = __INITIAL_DATA__;
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function list(id, rows) {
  document.getElementById(id).innerHTML = rows.length
    ? rows.map(r => '<li><span>' + esc(r.label || 'Unknown') + '</span><strong>' + esc(r.count) + '</strong></li>').join('')
    : '<li><span>No data yet</span></li>';
}
function render(summary, enquiryData) {
  const status = document.getElementById('status');
    status.textContent = 'Signed in as ' + summary.admin_email + ' \u00b7 Updated ' + new Date().toLocaleString('en-IN',{timeZone:'Asia/Kolkata'});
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
    document.getElementById('export-csv').onclick = function(){
      const esc = v => '"' + String(v==null?'':v).replace(/"/g,'""') + '"';
      const csv = 'id,created_at,name,phone,service,details,status\n' + rows.map(r=>[r.id,r.created_at,r.name,r.phone,r.service,r.details,r.status].map(esc).join(',')).join('\n');
      const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'})); a.download='aj-innovate-enquiries-backup.csv'; a.click(); URL.revokeObjectURL(a.href);
    };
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
      await fetch('/admin/api/enquiries', {method:'PATCH', credentials:'same-origin', headers:{'Content-Type':'application/json'}, body:JSON.stringify({id:Number(sel.dataset.id), status:sel.value})});
      load();
    }));
}
async function load() {
  const status = document.getElementById('status');
  if (!INITIAL_DATA) status.textContent = 'Refreshing data...';
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);
    let summaryRes, enquiriesRes;
    try {
      [summaryRes, enquiriesRes] = await Promise.all([
        fetch('/admin/api/summary', {credentials:'same-origin', headers:{'Accept':'application/json'}, signal:ctrl.signal}),
        fetch('/admin/api/enquiries', {credentials:'same-origin', headers:{'Accept':'application/json'}, signal:ctrl.signal})
      ]);
    } finally { clearTimeout(timer); }
    const readJson = async (res) => { const text = await res.text(); try { return JSON.parse(text); } catch { throw new Error('Login session not accepted for data (HTTP ' + res.status + '). Please refresh this page and sign in again.'); } };
    const summary = await readJson(summaryRes);
    const enquiryData = await readJson(enquiriesRes);
    if (!summaryRes.ok) throw new Error(summary.error || 'Could not load traffic');
    if (!enquiriesRes.ok) throw new Error(enquiryData.error || 'Could not load enquiries');
    render(summary, enquiryData);
  } catch (err) {
    if (!INITIAL_DATA) status.textContent = err.name === 'AbortError' ? 'Data request timed out. Tap Refresh.' : err.message;
  }
}
if (INITIAL_DATA) { try { render(INITIAL_DATA.summary, INITIAL_DATA.enquiries); } catch(e) { document.getElementById('status').textContent = 'Could not show data: ' + e.message; } }

const inr = (n) => 'Rs ' + Number(n || 0).toLocaleString('en-IN');
function addItemRow(name, price){
  const row=document.createElement('div'); row.className='item-row';
  row.innerHTML='<input class="item-name" placeholder="Item / service name"><input class="item-price" type="number" placeholder="Price (Rs)"><button type="button" class="item-remove">Remove</button>';
  row.querySelector('.item-name').value=name||'';
  row.querySelector('.item-price').value=price||'';
  row.querySelector('.item-remove').addEventListener('click',()=>{row.remove();updateTotal();});
  row.querySelector('.item-price').addEventListener('input',updateTotal);
  document.getElementById('doc-items').appendChild(row); updateTotal();
}
function getItems(){
  return Array.from(document.querySelectorAll('.item-row')).map(r=>({name:r.querySelector('.item-name').value.trim(),price:Number(r.querySelector('.item-price').value||0)})).filter(i=>i.name||i.price);
}
function updateTotal(){
  const total=getItems().reduce((s,i)=>s+i.price,0);
  document.getElementById('doc-total').textContent=inr(total);
  return total;
}
document.getElementById('doc-add-row').addEventListener('click',()=>addItemRow('',''));
document.getElementById('doc-quick').addEventListener('change',(e)=>{
  if(!e.target.value) return;
  const parts=e.target.value.split('|'); addItemRow(parts[0],parts[1]); e.target.value='';
});
addItemRow('Static Website',3999);
function buildDocHtml(){
  const type=document.getElementById('doc-type').value;
  const client=document.getElementById('doc-client').value.trim() || 'Client';
  const phone=document.getElementById('doc-phone').value.trim();
  const delivery=document.getElementById('doc-delivery').value.trim();
  const items=getItems(); const amount=items.reduce((s,i)=>s+i.price,0);
  const advance=Number(document.getElementById('doc-advance').value || 0);
  const upi=document.getElementById('doc-upi').value.trim();
  const notes=document.getElementById('doc-notes').value.trim();
  const today=new Date().toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata'});
  if(!window.__ajDocNo) window.__ajDocNo='AJ-' + new Date().getFullYear() + '-' + String(Date.now()).slice(-6);
  const docNo=window.__ajDocNo;
  const balance=Math.max(amount-advance,0);
  let rows=items.map((i,idx)=>'<tr><td>'+(idx+1)+'</td><td>'+esc(i.name)+'</td><td style="text-align:right">'+inr(i.price)+'</td></tr>').join('');
  rows+='<tr><td></td><td><strong>Total</strong></td><td style="text-align:right"><strong>'+inr(amount)+'</strong></td></tr>';
  if(type==='Invoice'){ rows+='<tr><td></td><td>Advance paid</td><td style="text-align:right">'+inr(advance)+'</td></tr><tr><td></td><td><strong>Balance due</strong></td><td style="text-align:right"><strong>'+inr(balance)+'</strong></td></tr>'; }
  const terms = type==='Client Agreement'
    ? '<h3>Terms</h3><ol><li><strong>Payment:</strong> 50% advance to start, 50% after website is live. Monthly plans paid monthly in advance.</li><li><strong>Content:</strong> Client provides business details, photos, logo if available. Delivery time starts after complete content received.</li><li><strong>Revisions:</strong> Static includes 2 revisions, Dynamic/E-commerce include 3 revisions. Extra work quoted separately.</li><li><strong>Domain:</strong> Domain cost extra at actuals unless included in quotation. Upgrade to own domain anytime, domain cost extra.</li><li><strong>Ownership:</strong> Client content, photos and enquiry data belong to client.</li><li><strong>Marketing / SEO:</strong> No fixed ranking, sales or lead quantity is guaranteed. Minimum 3 months recommended for SEO.</li><li><strong>Cancellation:</strong> If client cancels after work starts, advance covers completed work and is not refundable.</li></ol><div style="display:flex;gap:60px;margin-top:44px"><div>Client Signature<br><br>______________________<br>Name: '+esc(client)+'</div><div>For AJ Innovate Solutions<br><br>______________________<br>Name: Ashok / Jhansi</div></div>'
    : '<p><strong>Terms:</strong> 50% advance to start the work, remaining 50% after website is live. Monthly marketing/SEO paid monthly in advance. Domain cost and ad spend extra at actual cost.' + (type==='Quotation' ? ' This quotation is valid for 7 days.' : '') + '</p><p style="margin-top:36px">Authorised Signature<br><br>______________________<br><strong>For AJ Innovate Solutions</strong></p>';
  const html =
    '<div style="border-bottom:4px solid #123a6d;padding-bottom:16px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:16px"><div><h2 style="color:#123a6d;margin:0;font-size:28px">AJ Innovate Solutions</h2><div style="color:#5b6b7f">Smart Software. Stronger Growth.<br>ajinnovatesolutions.com<br>ajinnovatesolutions@gmail.com<br>+91 70758 81589, +91 91607 43462</div></div><div style="text-align:right"><h2 style="color:#123a6d;margin:0">'+esc(type)+'</h2><div>'+esc(docNo)+'<br>Date: '+esc(today)+'</div></div></div>' +
    '<table style="width:100%;border-collapse:collapse;margin:20px 0"><tr><td style="border:1px solid #d7e0ea;padding:10px;width:35%"><strong>Client / Business Name</strong></td><td style="border:1px solid #d7e0ea;padding:10px">'+esc(client)+'</td></tr>' +
    (phone?'<tr><td style="border:1px solid #d7e0ea;padding:10px"><strong>Phone / WhatsApp</strong></td><td style="border:1px solid #d7e0ea;padding:10px">'+esc(phone)+'</td></tr>':'') +
    (delivery?'<tr><td style="border:1px solid #d7e0ea;padding:10px"><strong>Delivery Time</strong></td><td style="border:1px solid #d7e0ea;padding:10px">'+esc(delivery)+'</td></tr>':'') + '</table>' +
    '<table style="width:100%;border-collapse:collapse;margin:20px 0"><thead><tr><th style="background:#123a6d;color:#fff;text-align:left;padding:11px;border:1px solid #d7e0ea;width:50px">No.</th><th style="background:#123a6d;color:#fff;text-align:left;padding:11px;border:1px solid #d7e0ea">Item / Service</th><th style="background:#123a6d;color:#fff;text-align:right;padding:11px;border:1px solid #d7e0ea;width:160px">Price</th></tr></thead><tbody>' +
    rows.replace(/<td>/g,'<td style="padding:11px;border:1px solid #d7e0ea">').replace(/<td style="text-align:right">/g,'<td style="padding:11px;border:1px solid #d7e0ea;text-align:right">') +
    '</tbody></table>' +
    (notes?'<p><strong>Note:</strong> '+esc(notes)+'</p>':'') +
    (upi?'<p><strong>Pay via UPI:</strong> '+esc(upi)+'</p>':'') + terms +
    '<p style="color:#5b6b7f;border-top:1px solid #d7e0ea;padding-top:14px;margin-top:32px;font-size:14px">Copyright AJ Innovate Solutions. All rights reserved. Developed by ajinnovatesolutions.com</p>';
  return {html:html, type:type, client:client, phone:phone, amount:amount, balance:balance, items:items};
}
function generateDoc(){
  const d=buildDocHtml();
  const preview=document.getElementById('doc-preview');
  preview.innerHTML=d.html; preview.style.display='block';
  const digits=d.phone.replace(/[^0-9]/g,''); const wa=digits.length===10?'91'+digits:digits;
  const itemText=d.items.map(i=>i.name+' - '+inr(i.price)).join(', ');
  const msg='Hello '+d.client+', this is AJ Innovate Solutions. Your '+d.type+': '+itemText+'. Total: '+inr(d.amount)+'. '+(d.type==='Invoice'?'Balance due: '+inr(d.balance)+'. ':'50% advance to start. ')+'Details: https://ajinnovatesolutions.com/#packages';
  document.getElementById('doc-wa').href = wa ? 'https://wa.me/'+wa+'?text='+encodeURIComponent(msg) : '#';
  return d;
}
function printDoc(){
  const d=generateDoc();
  const w=window.open('','_blank');
  if(!w){ alert('Please allow popups for this site, then click Print / Save PDF again.'); return; }
  w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>'+esc(d.type)+' - AJ Innovate Solutions</title><style>body{font-family:Arial,sans-serif;color:#16283f;max-width:800px;margin:28px auto;padding:0 22px;line-height:1.5} @media print{body{margin:0}}</style></head><body>'+d.html+'<scr'+'ipt>window.onload=function(){setTimeout(function(){window.print();},300);};</scr'+'ipt></body></html>');
  w.document.close();
}
['doc-type','doc-client','doc-phone'].forEach(id=>document.getElementById(id).addEventListener('change',()=>{window.__ajDocNo=null;}));
// remember UPI ID in this browser only
try{ const savedUpi=localStorage.getItem('aj_upi_id'); if(savedUpi) document.getElementById('doc-upi').value=savedUpi; }catch(e){}
document.getElementById('doc-upi').addEventListener('change',(e)=>{ try{ localStorage.setItem('aj_upi_id', e.target.value.trim()); }catch(err){} });
document.getElementById('doc-generate').addEventListener('click', generateDoc);
document.getElementById('doc-print').addEventListener('click', printDoc);

document.getElementById('refresh').addEventListener('click', load);
load();
</script>
</body>
</html>`;

const escHtml = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function ssrList(rows) {
  return rows && rows.length
    ? rows.map(r => '<li><span>' + escHtml(r.label || 'Unknown') + '</span><strong>' + escHtml(r.count) + '</strong></li>').join('')
    : '<li><span>No data yet</span></li>';
}

function ssrEnquiries(rows) {
  if (!rows || !rows.length) return 'No enquiries yet. When a customer submits the website form, it will appear here.';
  return '<table><thead><tr><th>Date</th><th>Customer</th><th>Service</th><th>Details</th><th>Status</th><th>Reply</th></tr></thead><tbody>' +
    rows.map(r => {
      const phone = String(r.phone || '').replace(/[^\d]/g, '');
      const wa = phone.length === 10 ? '91' + phone : phone;
      let date = r.created_at || '';
      try { date = new Date(r.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }); } catch (e) {}
      return '<tr><td>' + escHtml(date) + '</td><td><strong>' + escHtml(r.name) + '</strong><br>' + escHtml(r.phone) + '</td><td>' + escHtml(r.service) + '</td><td>' + escHtml(r.details) + '</td>' +
        '<td><select data-id="' + escHtml(r.id) + '" class="status-select">' +
        ['new','contacted','closed'].map(st => '<option value="' + st + '"' + (r.status === st ? ' selected' : '') + '>' + st + '</option>').join('') +
        '</select></td><td><a target="_blank" rel="noopener" href="https://wa.me/' + escHtml(wa) + '">WhatsApp</a></td></tr>';
    }).join('') + '</tbody></table>';
}

export async function onRequestGet({ request, env }) {
  const auth = await verifyAdmin(request, env);
  if (!auth.ok) {
    return new Response(
      `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Admin login required</title></head><body style="font-family:Arial,sans-serif;padding:32px"><h1>Admin login required</h1><p>${escHtml(auth.error)}</p><p>Please open <a href="https://ajinnovatesolutions.com/admin">ajinnovatesolutions.com/admin</a> and sign in with your approved email.</p></body></html>`,
      { status: auth.status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store, no-cache, must-revalidate', 'Pragma': 'no-cache', 'X-Robots-Tag': 'noindex, nofollow' } }
    );
  }
  let initial = null;
  let dataError = '';
  try {
    if (!env.DB) throw new Error('Database is not configured yet.');
    initial = { summary: await getSummaryData(env, auth.email), enquiries: await getEnquiriesData(env) };
  } catch (err) { dataError = err?.message || 'unknown error'; }

  const updated = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  let status, cards = '', referrers = ssrList([]), countries = ssrList([]), devices = ssrList([]), enquiriesHtml;
  if (initial) {
    const t = initial.summary.traffic, e = initial.summary.enquiries;
    status = 'Signed in as ' + auth.email + ' \u00b7 Updated ' + updated;
    cards = [
      ['Visitors today', t.today.visitors], ['Page views today', t.today.pageviews],
      ['Visitors (7 days)', t.last_7_days.visitors], ['Visitors (30 days)', t.last_30_days.visitors],
      ['New enquiries', e.new], ['Total enquiries', e.total]
    ].map(c => '<div class="card"><div class="label">' + escHtml(c[0]) + '</div><div class="big">' + escHtml(c[1]) + '</div></div>').join('');
    referrers = ssrList(initial.summary.top_referrers);
    countries = ssrList(initial.summary.top_countries);
    devices = ssrList(initial.summary.devices);
    enquiriesHtml = ssrEnquiries(initial.enquiries.enquiries || []);
  } else {
    status = 'Signed in as ' + auth.email + ' \u00b7 Could not load data: ' + dataError + ' \u00b7 Updated ' + updated;
    enquiriesHtml = 'Could not load enquiries: ' + escHtml(dataError);
  }

  const safeJson = JSON.stringify(initial).replace(/</g, '\\u003c');
  const html = PAGE
    .replace('__INITIAL_DATA__', safeJson)
    .replace('__STATUS__', escHtml(status))
    .replace('__CARDS__', cards)
    .replace('__REFERRERS__', referrers)
    .replace('__COUNTRIES__', countries)
    .replace('__DEVICES__', devices)
    .replace('__ENQUIRIES__', enquiriesHtml);
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0',
      'X-Robots-Tag': 'noindex, nofollow',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
