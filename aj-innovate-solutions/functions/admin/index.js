import { verifyAdmin } from '../_lib/auth.js';
import { getSummaryData, getEnquiriesData } from '../_lib/admin-data.js';

const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#050b1e"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="AJ Admin"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<title>AJ Innovate Solutions Admin</title>
<style>
  :root{--bg:#050b1e;--bg2:#0a1430;--panel:rgba(13,27,61,.72);--panel2:rgba(17,36,79,.85);--line:rgba(96,165,250,.28);--emerald:#2563eb;--teal:#0ea5e9;--mint:#7dd3fc;--amber:#dc2626;--gold:#f87171;--text:#eff6ff;--muted:#a9bde0;--danger:#f87171}
  *{box-sizing:border-box} html{scroll-behavior:smooth}
  body{margin:0;font-family:Inter,Arial,Helvetica,sans-serif;background:radial-gradient(900px 500px at 85% -10%,rgba(220,38,38,.20),transparent 60%),radial-gradient(1000px 600px at -10% 20%,rgba(37,99,235,.25),transparent 60%),linear-gradient(160deg,var(--bg),var(--bg2));color:var(--text);min-height:100vh}
  #net{position:fixed;inset:0;z-index:0;opacity:.55;pointer-events:none}
  .layout{position:relative;z-index:1;display:grid;grid-template-columns:250px 1fr;min-height:100vh}
  aside{position:sticky;top:0;height:100vh;padding:26px 18px;background:rgba(5,12,34,.82);backdrop-filter:blur(14px);border-right:1px solid var(--line)}
  .logo{font-size:24px;font-weight:900;line-height:1.15}.logo span{background:linear-gradient(90deg,var(--mint),var(--gold));-webkit-background-clip:text;background-clip:text;color:transparent}
  .tag{color:var(--muted);font-size:13px;margin:8px 0 26px}
  nav{display:grid;gap:10px} nav a,nav button{color:var(--text);text-decoration:none;padding:13px 15px;border:1px solid transparent;border-radius:14px;background:transparent;text-align:left;font:inherit;font-weight:700;cursor:pointer;transition:.25s}
  nav a:hover,nav button:hover,nav a.active{background:linear-gradient(90deg,rgba(37,99,235,.25),rgba(220,38,38,.18));border-color:var(--line);transform:translateX(4px)}
  .server{margin-top:28px;padding:16px;border:1px solid var(--line);border-radius:16px;background:var(--panel);font-size:13px;color:var(--muted)}
  .led{display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--emerald);box-shadow:0 0 12px var(--emerald);margin-right:7px;animation:blink 1.6s infinite}
  @keyframes blink{50%{opacity:.35}}
  main{padding:30px clamp(16px,4vw,44px) 60px;max-width:1240px;width:100%;margin:auto}
  .topbar{display:flex;justify-content:space-between;gap:16px;align-items:flex-start;flex-wrap:wrap}
  h1{margin:0;font-size:clamp(28px,4vw,42px)} h2{margin-top:0;color:var(--mint)} h3{color:var(--gold)}
  .sub{color:var(--muted);margin-top:7px}
  .actions{display:flex;gap:11px;flex-wrap:wrap;margin:20px 0}
  button,.btn{font:inherit;font-weight:800;padding:11px 17px;border-radius:999px;border:1px solid var(--line);background:linear-gradient(90deg,var(--emerald),var(--teal));color:#ffffff;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:7px;transition:.22s;box-shadow:0 8px 24px rgba(37,99,235,.25)}
  button:hover,.btn:hover{transform:translateY(-2px);box-shadow:0 14px 32px rgba(220,38,38,.30)}
  button:active,.btn:active{transform:scale(.97)} button:disabled{opacity:.55;cursor:wait;transform:none}
  .btn-amber{background:linear-gradient(90deg,var(--amber),var(--gold))}
  .btn-ghost{background:rgba(13,27,61,.8);color:var(--text)}
  .btn-danger{background:transparent;color:var(--danger);border-color:rgba(248,113,113,.5);box-shadow:none}
  #status{padding:13px 16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);color:var(--mint);font-weight:700}
  #status.error{color:#fecaca;border-color:rgba(248,113,113,.6)}
  .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:16px;margin-top:20px}
  .card,.panel{background:var(--panel);backdrop-filter:blur(12px);border:1px solid var(--line);border-radius:20px;padding:21px;transition:.25s}
  .card:hover,.panel:hover{transform:translateY(-3px);border-color:rgba(248,113,113,.55);box-shadow:0 18px 40px rgba(0,0,0,.35)}
  .label{color:var(--muted);font-size:14px}.big{font-size:38px;font-weight:900;background:linear-gradient(90deg,var(--mint),var(--gold));-webkit-background-clip:text;background-clip:text;color:transparent}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin-top:16px}
  ul{list-style:none;padding:0;margin:0} li{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid rgba(96,165,250,.16)}
  .panel{margin-top:22px;overflow-x:auto;scroll-margin-top:22px}
  table{border-collapse:collapse;width:100%;min-width:760px} th,td{text-align:left;padding:12px;border-bottom:1px solid rgba(96,165,250,.16);vertical-align:top} th{color:var(--gold)}
  select,input,textarea{font:inherit;padding:10px 11px;border-radius:11px;border:1px solid var(--line);background:#0b1b3d;color:var(--text);width:100%}
  select:focus,input:focus{outline:2px solid var(--amber);outline-offset:1px}
  .form-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px}
  label{font-size:14px;color:var(--muted);display:block;margin-bottom:6px;font-weight:700}
  .item-row{display:grid;grid-template-columns:1fr 170px 105px;gap:10px;margin-bottom:10px}
  #doc-preview{display:none;background:#fff;color:#17242f;border-radius:16px;padding:28px;margin-top:18px}
  #doc-preview table{min-width:0;color:#17242f}
  .muted{color:var(--muted)} a{color:var(--gold)}
  #toast{position:fixed;left:50%;bottom:26px;transform:translate(-50%,90px);z-index:50;background:linear-gradient(90deg,var(--emerald),var(--gold));color:#ffffff;font-weight:900;padding:14px 22px;border-radius:999px;box-shadow:0 18px 44px rgba(0,0,0,.45);transition:.35s;max-width:92vw;text-align:center}
  #toast.show{transform:translate(-50%,0)} #toast.error{background:linear-gradient(90deg,#ef4444,#dc2626);color:#fff}
  @media(max-width:820px){.layout{grid-template-columns:1fr}aside{position:sticky;height:auto;z-index:20;padding:16px}nav{display:flex;overflow-x:auto;padding-bottom:4px}nav a,nav button{white-space:nowrap}.server{display:none}.tag{margin-bottom:12px}.item-row{grid-template-columns:1fr 115px 78px}main{padding-top:20px}}
  .bottomnav{display:none}@media(max-width:820px){body{padding-bottom:86px}.bottomnav{position:fixed;left:10px;right:10px;bottom:10px;z-index:60;display:grid;grid-template-columns:repeat(5,1fr);background:rgba(5,12,34,.95);border:1px solid var(--line);border-radius:18px;overflow:hidden}.bottomnav a{text-align:center;padding:10px 2px;font-size:11px;font-weight:850;color:var(--text);text-decoration:none}.bottomnav b{display:block;font-size:18px}}@media print{.bottomnav{display:none!important}body{background:#fff}#net,aside,.topbar,.actions,#status,#cards,.grid,.panel{display:none!important}.layout{display:block}main{padding:0}#doc-panel{display:block!important;border:0;background:#fff;padding:0}#doc-panel>h2,#doc-panel>p,#doc-panel .form-grid,#doc-panel .actions,#doc-panel h3,#doc-items,#doc-total-wrap,#doc-notes-wrap{display:none!important}#doc-preview{display:block!important;margin:0;padding:0}}

  /* === Admin v6: full glass dashboard === */
  body{background:#03081a}
  .aurora{position:fixed;inset:-25%;z-index:0;pointer-events:none;filter:blur(40px);opacity:.9;
    background:radial-gradient(650px 420px at 15% 10%,rgba(37,99,235,.5),transparent 60%),
    radial-gradient(700px 480px at 88% 8%,rgba(220,38,38,.38),transparent 60%),
    radial-gradient(850px 600px at 55% 100%,rgba(14,165,233,.42),transparent 60%);
    animation:auroraDrift 14s ease-in-out infinite alternate}
  @keyframes auroraDrift{to{transform:translate(3%,2.5%) scale(1.07) rotate(1.5deg)}}
  aside{background:linear-gradient(180deg,rgba(255,255,255,.10),rgba(255,255,255,.03));backdrop-filter:blur(24px);box-shadow:inset -1px 0 0 rgba(255,255,255,.08)}
  .logo img{width:58px;height:58px;border-radius:16px;box-shadow:0 12px 32px rgba(37,99,235,.45);animation:logoFloat 4.5s ease-in-out infinite}
  @keyframes logoFloat{50%{transform:translateY(-5px) rotate(-2deg)}}
  nav a{position:relative;overflow:hidden}
  nav a::after{pointer-events:none;content:'';position:absolute;inset:0;background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,.22) 50%,transparent 60%);transform:translateX(-120%);transition:.6s}
  nav a:hover::after{transform:translateX(120%)}
  .topbar{padding:26px;border-radius:26px;background:linear-gradient(140deg,rgba(255,255,255,.13),rgba(255,255,255,.04));border:1px solid rgba(125,211,252,.4);backdrop-filter:blur(22px);box-shadow:0 24px 60px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.22);animation:riseIn .7s cubic-bezier(.2,.9,.25,1.15)}
  @keyframes riseIn{from{opacity:0;transform:translateY(24px) scale(.985)}}
  .card,.panel,#status{background:linear-gradient(155deg,rgba(255,255,255,.12),rgba(255,255,255,.04));backdrop-filter:blur(20px);border:1px solid rgba(125,211,252,.35);box-shadow:0 20px 50px rgba(0,0,0,.38),inset 0 1px 0 rgba(255,255,255,.18);transform-style:preserve-3d;will-change:transform}
  .card{position:relative;overflow:hidden}
  .card::before{content:'';position:absolute;inset:0;background:radial-gradient(320px circle at var(--mx,50%) var(--my,50%),rgba(248,113,113,.28),transparent 45%);opacity:0;transition:.3s;pointer-events:none}
  .card:hover::before{opacity:1}
  .card:hover,.panel:hover{border-color:rgba(248,113,113,.65);box-shadow:0 28px 64px rgba(0,0,0,.45),0 0 0 1px rgba(248,113,113,.15),inset 0 1px 0 rgba(255,255,255,.25)}
  button,.btn{position:relative;overflow:hidden}
  button::after,.btn::after{pointer-events:none;content:'';position:absolute;inset:0;background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,.45) 50%,transparent 60%);transform:translateX(-130%);transition:.55s}
  button:hover::after,.btn:hover::after{transform:translateX(130%)}
  select,input,textarea{background:rgba(6,17,44,.72);backdrop-filter:blur(8px)}
  select:focus,input:focus,textarea:focus{outline:2px solid var(--gold);box-shadow:0 0 0 5px rgba(248,113,113,.18)}
  tbody tr{transition:.2s} tbody tr:hover{background:rgba(125,211,252,.09)}
  .bar-row{display:grid;grid-template-columns:1fr auto;gap:6px 12px;padding:10px 0;border-bottom:1px solid rgba(96,165,250,.16)}
  .bar-track{grid-column:1/-1;height:9px;border-radius:99px;background:rgba(255,255,255,.1);overflow:hidden}
  .bar-fill{height:100%;border-radius:99px;background:linear-gradient(90deg,var(--emerald),var(--gold));transition:width 1s cubic-bezier(.2,.9,.25,1)}
  .entry-veil{position:fixed;inset:0;z-index:100;display:grid;place-items:center;background:radial-gradient(700px 500px at 50% 40%,rgba(37,99,235,.35),rgba(3,16,11,.96) 70%);animation:veilOut .9s ease .55s forwards;pointer-events:none}
  .entry-veil img{width:96px;height:96px;border-radius:26px;animation:veilPop .8s cubic-bezier(.2,.9,.25,1.3)}
  @keyframes veilPop{from{transform:scale(.6) rotate(-8deg);opacity:0}}
  @keyframes veilOut{to{opacity:0;visibility:hidden}}
  @media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}

  /* === Admin v8: generated background + true transparent glass === */
  body{background:#020617}
  body::before{content:'';position:fixed;inset:0;z-index:0;pointer-events:none;background-image:linear-gradient(115deg,rgba(2,8,35,.72),rgba(8,25,80,.52) 48%,rgba(90,8,20,.55)),url('/admin-bg.webp?v=8');background-size:cover;background-position:center;background-repeat:no-repeat}
  body::after{content:'';position:fixed;inset:0;z-index:0;pointer-events:none;background:radial-gradient(900px 520px at 82% 0%,rgba(220,38,38,.20),transparent 60%),radial-gradient(1000px 620px at 8% 18%,rgba(37,99,235,.24),transparent 62%),linear-gradient(180deg,rgba(2,6,23,.12),rgba(2,6,23,.58))}
  .aurora{opacity:.34}.layout{z-index:2}
  aside{background:linear-gradient(180deg,rgba(8,25,70,.34),rgba(80,10,25,.20));backdrop-filter:blur(18px) saturate(145%);-webkit-backdrop-filter:blur(18px) saturate(145%);box-shadow:inset -1px 0 0 rgba(255,255,255,.14),18px 0 50px rgba(0,0,0,.22)}
  .topbar,.card,.panel,#status,.server{background:linear-gradient(155deg,rgba(255,255,255,.13),rgba(37,99,235,.07) 55%,rgba(220,38,38,.06));backdrop-filter:blur(16px) saturate(150%);-webkit-backdrop-filter:blur(16px) saturate(150%);text-shadow:0 1px 10px rgba(0,0,0,.35)}
  .card:hover,.panel:hover{background:linear-gradient(155deg,rgba(255,255,255,.18),rgba(37,99,235,.10) 55%,rgba(220,38,38,.09))}
  select,input,textarea{background:rgba(3,12,38,.46);backdrop-filter:blur(10px)}
  .btn-ghost{background:rgba(8,25,70,.34);backdrop-filter:blur(12px)}
  .bottomnav{background:rgba(5,15,45,.42)!important;backdrop-filter:blur(18px) saturate(150%)}
  @media(max-width:820px){body::before{background-position:62% center}aside{background:linear-gradient(180deg,rgba(8,25,70,.46),rgba(80,10,25,.30))}.topbar,.card,.panel,#status{backdrop-filter:blur(13px) saturate(145%)}}
  @media print{body::before,body::after,.aurora{display:none!important}}

  /* === Admin v9: 100% transparent dashboard === */
  body::before{background-image:linear-gradient(115deg,rgba(2,8,35,.28),rgba(8,25,80,.16) 48%,rgba(90,8,20,.22)),url('/admin-bg.webp?v=11')}
  body::after{background:radial-gradient(900px 520px at 82% 0%,rgba(220,38,38,.10),transparent 60%),radial-gradient(1000px 620px at 8% 18%,rgba(37,99,235,.12),transparent 62%),linear-gradient(180deg,rgba(2,6,23,0),rgba(2,6,23,.22))}
  .aurora{opacity:.16}
  aside,.topbar,.card,.panel,#status,.server,.bottomnav{background:transparent!important;background-image:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;box-shadow:none!important;text-shadow:0 2px 14px rgba(0,0,0,.9),0 0 22px rgba(37,99,235,.35)}
  aside{border-right:1px solid rgba(125,211,252,.45)}
  .topbar,.card,.panel,#status,.server{border:1px solid rgba(125,211,252,.42)}
  .card:hover,.panel:hover{background:transparent!important;background-image:none!important;border-color:rgba(248,113,113,.85);box-shadow:0 0 34px rgba(220,38,38,.28),inset 0 0 0 1px rgba(255,255,255,.08)!important}
  nav a,nav button{background:transparent!important;text-shadow:0 2px 12px rgba(0,0,0,.9)}
  nav a:hover,nav button:hover,nav a.active{background:transparent!important;border-color:rgba(248,113,113,.7);box-shadow:0 0 22px rgba(37,99,235,.35)}
  select,input,textarea{background:rgba(2,8,35,.18)!important;backdrop-filter:none!important;text-shadow:0 1px 8px rgba(0,0,0,.8)}
  button,.btn{background:rgba(37,99,235,.18)!important;backdrop-filter:none!important;text-shadow:0 2px 10px rgba(0,0,0,.85)}
  .btn-amber{background:rgba(220,38,38,.22)!important}
  .btn-ghost{background:transparent!important}
  tbody tr:hover{background:rgba(125,211,252,.06)}
  .bar-track{background:rgba(255,255,255,.08)}
  h1,h2,h3,.label,.muted,.sub,.tag,td,th,li,label{ text-shadow:0 2px 14px rgba(0,0,0,.95),0 0 18px rgba(2,8,35,.8)}
  @media(max-width:820px){aside,.topbar,.card,.panel,#status,.bottomnav{background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}}
  /* === Admin v10: click-safe, fully dynamic === */
  .entry-veil{display:none!important}
  .card:hover,.panel:hover,button:hover,.btn:hover,nav a:hover,nav button:hover{transform:none!important}
  button,.btn,a,select,input,textarea{pointer-events:auto!important;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
  button,.btn{position:relative;z-index:5;min-height:44px}
  #toast{pointer-events:none!important}
  .aurora,#net,body::before,body::after{pointer-events:none!important}
  .item-row{grid-template-columns:1fr 74px 130px 120px 92px}
  .item-amount{display:flex;align-items:center;font-weight:900;color:var(--mint)}
  @media(max-width:820px){.item-row{grid-template-columns:1fr 58px 96px}.item-amount{grid-column:1/3}.item-remove{grid-column:3}}

  /* === Admin v11: stable app-like views, no page jumping === */
  html{scroll-behavior:auto!important;overflow-anchor:none}
  body{min-height:100dvh;overflow-x:hidden}
  .layout{min-height:100dvh}
  aside{height:100dvh}
  body::before,body::after{height:100lvh;transform:translateZ(0)}
  .logo img,.topbar{animation:none!important}
  .aurora{animation:none!important}
  button:active,.btn:active{transform:none!important}
  select,input,textarea{font-size:16px}
  #status{min-height:48px}
  .view-hidden{display:none!important}
  /* Quotation app */
  #doc-panel{overflow:visible;scroll-margin-top:12px}
  .doc-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:14px 0 18px}
  .doc-tab{background:rgba(37,99,235,.14)!important;border:1px solid rgba(125,211,252,.5);border-radius:16px;padding:13px 8px;font-weight:900;color:var(--text)}
  .doc-tab.active{background:linear-gradient(90deg,rgba(37,99,235,.55),rgba(220,38,38,.5))!important;border-color:rgba(248,113,113,.9);box-shadow:0 0 24px rgba(220,38,38,.35)}
  .doc-live{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center;min-height:52px;padding:12px 16px;margin:14px 0;border:1px solid rgba(125,211,252,.45);border-radius:16px;background:transparent;font-weight:900}
  .doc-live .doc-live-total{font-size:22px;color:var(--mint)}
  .doc-live.pulse{animation:docPulse .45s ease}
  @keyframes docPulse{40%{box-shadow:0 0 0 3px rgba(248,113,113,.55),0 0 34px rgba(37,99,235,.55)}}
  #doc-items{max-height:430px;overflow-y:auto;overscroll-behavior:contain;padding:4px 4px 2px;scrollbar-width:thin}
  .item-row{animation:rowIn .28s ease}
  @keyframes rowIn{from{opacity:0;transform:translateY(8px)}}
  .doc-actions{position:sticky;bottom:12px;z-index:40;display:flex;gap:10px;flex-wrap:wrap;align-items:center;padding:12px;margin-top:16px;border:1px solid rgba(248,113,113,.55);border-radius:18px;background:rgba(2,8,35,.38);box-shadow:0 18px 44px rgba(0,0,0,.45)}
  .doc-actions .doc-sticky-total{font-weight:900;color:var(--mint);margin-right:auto;min-width:150px}
  #doc-preview{max-height:72dvh;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
  #doc-preview.show{animation:previewIn .35s ease}
  @keyframes previewIn{from{opacity:0;transform:translateY(10px)}}
  .field-alert{outline:2px solid #f87171!important;box-shadow:0 0 0 5px rgba(248,113,113,.25)!important}
  @media(max-width:820px){
    aside{height:auto;position:sticky;top:0}
    main{padding-bottom:110px}
    .doc-actions{bottom:10px}
    .doc-actions button,.doc-actions .btn{flex:1 1 42%;justify-content:center}
    .doc-actions .doc-sticky-total{flex:1 1 100%;margin-right:0}
    #doc-items{max-height:52dvh}
    #doc-preview{max-height:68dvh;padding:18px}
  }
  @media print{#doc-preview{max-height:none!important;overflow:visible!important}.doc-tabs,.doc-live,.doc-actions{display:none!important}}
</style>
</head>
<body>
<div class="aurora" aria-hidden="true"></div><canvas id="net" aria-hidden="true"></canvas><div class="entry-veil" aria-hidden="true"><img src="/logo-mark.png" alt=""></div>
<div class="layout">
<aside>
  <div class="logo"><img src="/logo-mark.png" alt="AJ Innovate Solutions logo"><br>AJ <span>Innovate</span><br>Admin</div>
  <div class="tag">Smart Software. Stronger Growth.</div>
  <nav>
    <a href="#dashboard" data-view="dashboard" class="nav-link active">Dashboard</a>
    <a href="#enquiries-panel" data-view="enquiries" class="nav-link">Enquiries</a>
    <a href="#doc-panel" data-view="doc" class="nav-link">Quotation / Invoice</a>
    <a href="#cms-panel" data-view="cms" class="nav-link">Website Content</a>
    <a href="#reports-panel" data-view="reports" class="nav-link">Reports &amp; Downloads</a>
    <a href="/" target="_blank" rel="noopener">View Website</a>
    <a href="https://dash.cloudflare.com/?to=/:account/web-analytics" target="_blank" rel="noopener">Cloudflare Traffic</a>
    <a href="/cdn-cgi/access/logout">Logout</a>
  </nav>
  <div class="server"><span class="led"></span>Cloud Server Online<br><br>Website &#8594; Cloud &#8594; Database &#8594; Enquiries<br><br>Admin v11 &middot; 2026-12-23</div>
</aside>
<main id="dashboard">
  <div class="topbar view view-dashboard">
    <div><h1>Admin Dashboard</h1><div class="sub">Traffic, enquiries, quotations, reports &amp; full website content — all in one glass command centre.</div></div>
  </div>
  <div class="actions view view-dashboard">
    <a class="btn" id="refresh" data-action="refresh" href="/admin">&#8635; Refresh Data</a>
    <a class="btn btn-amber" id="export-csv" href="/admin/api/download?type=enquiries">&#8681; Download Enquiries CSV</a>
    <a class="btn btn-ghost" href="#doc-panel" data-view="doc">Create Quotation</a>
  </div>
  <p id="status" class="view view-dashboard">__STATUS__</p>
  <section class="cards view view-dashboard" id="cards">__CARDS__</section>
  <section class="grid view view-dashboard">
    <div class="panel"><h2>Traffic sources (30 days)</h2><ul id="referrers">__REFERRERS__</ul></div>
    <div class="panel"><h2>Countries (30 days)</h2><ul id="countries">__COUNTRIES__</ul></div>
    <div class="panel"><h2>Devices (30 days)</h2><ul id="devices">__DEVICES__</ul></div>
  </section>
  <section class="panel view view-enquiries" id="enquiries-panel">
    <h2>Customer Enquiries</h2>
    <p class="muted">Change status in the dropdown &mdash; it saves automatically and shows a confirmation.</p>
    <div id="enquiries">__ENQUIRIES__</div>
  </section>

  <section class="panel view view-doc" id="doc-panel">
    <h2>Quotation / Invoice / Agreement</h2>
    <p class="muted">Admin only. Add items, generate, then Print / Save PDF or send WhatsApp summary.</p>
    <div class="doc-tabs" role="tablist" aria-label="Document type">
      <button type="button" class="doc-tab active" data-action="doc-tab" data-doc-type="Quotation" role="tab" aria-selected="true">Quotation</button>
      <button type="button" class="doc-tab" data-action="doc-tab" data-doc-type="Invoice" role="tab" aria-selected="false">Invoice</button>
      <button type="button" class="doc-tab" data-action="doc-tab" data-doc-type="Client Agreement" role="tab" aria-selected="false">Agreement</button>
    </div>
    <div class="doc-live" id="doc-live" aria-live="polite"><span id="doc-live-text">Quotation ready &middot; 1 item</span><span class="doc-live-total" id="doc-live-total">Rs 0</span></div>
    <div class="form-grid">
      <div><label>Document type</label><select id="doc-type"><option value="Quotation">Quotation</option><option value="Invoice">Invoice</option><option value="Client Agreement">Client Agreement</option></select></div>
      <div><label>Client / Business name</label><input id="doc-client" placeholder="Example: Sri Lakshmi Supermarket"></div>
      <div><label>Client phone / WhatsApp</label><input id="doc-phone" placeholder="10-digit mobile"></div>
      <div><label>Delivery time</label><input id="doc-delivery" placeholder="Example: 2-3 working days"></div>
      <div><label>Advance paid (Rs, invoice only)</label><input id="doc-advance" type="number" value="0"></div>
      <div><label>UPI ID (optional)</label><input id="doc-upi" placeholder="yourname@upi"></div>
    </div>
    <h3>Items and prices</h3>
    <div id="doc-items"></div>
    <div class="actions">
      <button type="button" id="doc-add-row" data-action="doc-add-row">+ Add Row</button>
      <select id="doc-quick" style="width:auto;max-width:100%">
        <option value="">Quick add package...</option>
        <option value="Static Website (up to 5 pages + admin)|3999">Static Website - Rs 3,999</option>
        <option value="Dynamic Website (up to 10 pages + admin)|7999">Dynamic Website - Rs 7,999</option>
        <option value="Dynamic + Payment Gateway|14999">Dynamic + Payment Gateway - Rs 14,999</option>
        <option value="E-commerce Website (unlimited products)|24999">E-commerce Website - Rs 24,999</option>
        <option value="Enterprise / Software / Mobile App|39999">Enterprise / Software / App - Rs 39,999 onwards</option>
        <option value="Digital Marketing (per month)|4999">Digital Marketing - Rs 4,999/month</option>
        <option value="SEO Services (per month)|4999">SEO Services - Rs 4,999/month</option>
        <option value="Growth Combo Marketing + SEO (per month)|7999">Growth Combo - Rs 7,999/month</option>
        <option value="Static Care Plan (1 year)|2499">Static Care Plan - Rs 2,499/year</option>
        <option value="Dynamic/Payment Care Plan (1 year)|3999">Dynamic/Payment Care Plan - Rs 3,999/year</option>
        <option value="E-commerce Care Plan (1 year)|7999">E-commerce Care Plan - Rs 7,999/year</option>
        <option value="Extra Storage 5GB (1 year)|1999">Extra Storage 5GB - Rs 1,999/year</option>
        <option value="Extra Storage 10GB (1 year)|3499">Extra Storage 10GB - Rs 3,499/year</option>
        <option value="Domain (.com, 1 year)|999">Domain - Rs 999</option>
        <option value="Logo Design|1499">Logo Design - Rs 1,499</option>
      </select>
    </div>
    <div class="form-grid"><div><label>Discount %</label><input id="doc-discount" type="number" min="0" max="100" value="0"></div><div><label>GST % (0 if not applicable)</label><input id="doc-gst" type="number" min="0" max="28" value="0"></div></div>
    <p id="doc-total-wrap"><strong>Subtotal: <span id="doc-subtotal">Rs 0</span> &middot; Total: <span id="doc-total">Rs 0</span></strong></p>
    <div id="doc-notes-wrap"><label>Notes</label><input id="doc-notes" placeholder="Optional note for client"></div>
    <div class="doc-actions">
      <span class="doc-sticky-total">Total: <span id="doc-sticky-total">Rs 0</span></span>
      <button type="button" id="doc-generate" data-action="doc-generate">Generate Document</button>
      <button type="button" id="doc-print" data-action="doc-print" class="btn-amber">Print / Save PDF</button>
      <button type="button" id="doc-download" data-action="doc-download" class="btn-ghost">Download Document</button>
      <a id="doc-wa" data-action="doc-wa" class="btn btn-ghost" target="_blank" rel="noopener" href="#">Send Summary on WhatsApp</a>
    </div>
    <div id="doc-preview"></div>
  </section>
  
  <section class="panel view view-reports" id="reports-panel">
    <h2>Reports &amp; Downloads</h2>
    <p class="muted">Every download is generated from live data and saved with a clear file name.</p>
    <div class="actions">
      <a class="btn" id="report-enquiries-csv" href="/admin/api/download?type=enquiries">&#8681; Enquiries CSV</a>
      <a class="btn btn-amber" id="report-full-csv" href="/admin/api/download?type=full">&#8681; Full Report CSV (traffic + enquiries)</a>
      <a class="btn" id="report-content-json" href="/admin/api/download?type=content">&#8681; Website Content Backup (JSON)</a>
      <button type="button" id="report-print" data-action="report-print" class="btn-ghost">Print / Save Report PDF</button>
    </div>
    <p class="muted" id="report-status">Reports ready.</p><p class="muted" id="content-counts">Website content: loading live counts...</p>
  </section>
  <section class="panel view view-cms" id="cms-panel">
    <h2>Website Content (Dynamic)</h2>
    <p class="muted">Edit services, packages &amp; prices, Our Work, testimonials, founders, FAQ, blog posts, contact/social and hero text. Save shows confirmation and the website updates from the database.</p>
    <div id="cms-root"><p class="muted">Loading website content…</p></div>
  </section>
  <p class="muted" style="margin-top:28px;font-size:13px">Admin v11 Stable Dynamic Quotation &middot; 2026-12-23 &middot; Blue / Red theme</p>
  <p class="muted" style="display:none">Admin v4 &middot; 2026-12-19 &middot; Blue / Red theme</p>
</main>
</div>
<div id="toast" role="status" aria-live="polite"></div>
<script>
(function(){
'use strict';
var INITIAL_DATA = __INITIAL_DATA__;
var state = INITIAL_DATA || null;
function $(id){return document.getElementById(id);}
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
var toastTimer=null;
function toast(msg,isError){
  var t=$('toast'); t.textContent=msg; t.className='show'+(isError?' error':'');
  clearTimeout(toastTimer); toastTimer=setTimeout(function(){t.className='';},4200);
}
function setStatus(msg,isError){var s=$('status');s.textContent=msg;s.className=isError?'error':'';}
window.addEventListener('error',function(e){toast('Error: '+(e.message||'unknown'),true);});

function listHtml(rows){
  if(!rows||!rows.length)return '<li><span>No data yet</span></li>';
  var max=Math.max.apply(null,rows.map(function(r){return Number(r.count)||0;}))||1;
  return rows.map(function(r){var pct=Math.round((Number(r.count)||0)/max*100);
    return '<li class="bar-row"><span>'+esc(r.label||'Unknown')+'</span><strong>'+esc(r.count)+'</strong><span class="bar-track"><span class="bar-fill" style="display:block;width:'+pct+'%"></span></span></li>';}).join('');
}
function enquiriesHtml(rows){
  if(!rows||!rows.length)return '<p class="muted">No enquiries yet. When a customer submits the website form, it will appear here.</p>';
  return '<table><thead><tr><th>Date</th><th>Customer</th><th>Service</th><th>Details</th><th>Status</th><th>Reply</th></tr></thead><tbody>'+
    rows.map(function(r){
      var phone=String(r.phone||'').replace(/[^0-9]/g,''); var wa=phone.length===10?'91'+phone:phone;
      var date=r.created_at||''; try{date=new Date(r.created_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'});}catch(e){}
      return '<tr><td>'+esc(date)+'</td><td><strong>'+esc(r.name)+'</strong><br>'+esc(r.phone)+'</td><td>'+esc(r.service)+'</td><td>'+esc(r.details)+'</td>'+
      '<td><select data-id="'+esc(r.id)+'" class="status-select" aria-label="Enquiry status">'+
      ['new','contacted','closed'].map(function(s){return '<option value="'+s+'"'+(r.status===s?' selected':'')+'>'+s+'</option>';}).join('')+
      '</select></td><td><a target="_blank" rel="noopener" href="https://wa.me/'+esc(wa)+'">WhatsApp</a></td></tr>';
    }).join('')+'</tbody></table>';
}
var lastListSig={},lastEnqSig='';
function render(summary,enquiryData){
  var y=window.scrollY||0;
  var t=summary.traffic,e=summary.enquiries;
  var cards=[['Visitors today',t.today.visitors],['Page views today',t.today.pageviews],['Visitors (7 days)',t.last_7_days.visitors],['Visitors (30 days)',t.last_30_days.visitors],['New enquiries',e.new],['Total enquiries',e.total]];
  var cardEls=document.querySelectorAll('#cards .card');
  if(cardEls.length!==cards.length){
    $('cards').innerHTML=cards.map(function(c){return '<div class="card"><div class="label">'+esc(c[0])+'</div><div class="big">'+esc(Number(c[1]||0).toLocaleString('en-IN'))+'</div></div>';}).join('');
  }else{
    cardEls.forEach(function(el,i){
      var label=el.querySelector('.label'),big=el.querySelector('.big');
      if(label&&label.textContent!==cards[i][0])label.textContent=cards[i][0];
      var val=Number(cards[i][1]||0).toLocaleString('en-IN');
      if(big&&big.textContent!==val)big.textContent=val;
    });
  }
  [['referrers',summary.top_referrers],['countries',summary.top_countries],['devices',summary.devices]].forEach(function(pair){
    var sig=JSON.stringify(pair[1]||[]);
    if(lastListSig[pair[0]]!==sig){lastListSig[pair[0]]=sig;$(pair[0]).innerHTML=listHtml(pair[1]);}
  });
  var enqSig=JSON.stringify(enquiryData.enquiries||[]);
  var active=document.activeElement;
  var editingEnquiry=active&&active.classList&&active.classList.contains('status-select');
  if(lastEnqSig!==enqSig&&!editingEnquiry){
    lastEnqSig=enqSig;
    $('enquiries').innerHTML=enquiriesHtml(enquiryData.enquiries||[]);
    document.querySelectorAll('.status-select').forEach(function(sel){sel.setAttribute('data-prev',sel.value);});
  }
  setStatus('Signed in as '+summary.admin_email+' \u00b7 Updated '+new Date().toLocaleString('en-IN',{timeZone:'Asia/Kolkata'}),false);
  if((window.scrollY||0)!==y)window.scrollTo(0,y);
}
function fetchJson(url,opts){
  opts=opts||{}; opts.credentials='same-origin'; opts.cache='no-store';
  opts.headers=Object.assign({'Accept':'application/json'},opts.headers||{});
  var ctrl=('AbortController' in window)?new AbortController():null;
  if(ctrl){opts.signal=ctrl.signal; setTimeout(function(){ctrl.abort();},15000);}
  return fetch(url,opts).then(function(res){
    return res.text().then(function(text){
      var data=null; try{data=JSON.parse(text);}catch(e){}
      if(!data)throw new Error('Login session not accepted (HTTP '+res.status+'). Please reload this page and sign in again.');
      if(!res.ok)throw new Error(data.error||('Request failed (HTTP '+res.status+')'));
      return data;
    });
  });
}
var currentView='dashboard';
function userBusyInApp(){
  var a=document.activeElement;
  if(a&&a.closest&&(a.closest('#doc-panel')||a.closest('#cms-panel')))return true;
  return currentView==='doc'||currentView==='cms';
}
function load(showToast){
  if(!showToast&&userBusyInApp())return Promise.resolve();
  var y=window.scrollY||0;
  var btn=$('refresh'); btn.setAttribute('aria-disabled','true'); var old=btn.innerHTML; btn.innerHTML='Refreshing...';
  if(currentView==='dashboard')setStatus('Refreshing data...',false);
  fetchJson('/admin/api/content').then(function(c){var el=$('content-counts');if(el)el.textContent='Website content live: '+(c.services||[]).length+' services, '+(c.packages||[]).length+' packages, '+(c.portfolio||[]).length+' work items, '+(c.testimonials||[]).length+' testimonials, '+(c.faqs||[]).length+' FAQs, '+(c.blog_posts||[]).length+' blog posts.';}).catch(function(){});
  return Promise.all([fetchJson('/admin/api/summary'),fetchJson('/admin/api/enquiries')])
    .then(function(r){state={summary:r[0],enquiries:r[1]};render(r[0],r[1]);if(showToast)toast('Data refreshed successfully');})
    .catch(function(err){
      var msg=err&&err.name==='AbortError'?'Data request timed out. Tap Refresh again.':(err.message||'Could not refresh data');
      setStatus('Refresh failed: '+msg,true); toast(msg,true);
    })
    .then(function(){btn.removeAttribute('aria-disabled');btn.innerHTML=old;if((window.scrollY||0)!==y)window.scrollTo(0,y);});
}
setInterval(function(){if(!document.hidden)load(false);},60000);

function downloadFile(name,content,type){
  var blob=new Blob(['\ufeff'+content],{type:type||'text/csv;charset=utf-8'});
  var url=URL.createObjectURL(blob);
  var a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(url);},4000);
}
function csvCell(v){return '"'+String(v==null?'':v).replace(/"/g,'""')+'"';}
function enquiriesCsv(){
  var rows=(state&&state.enquiries&&state.enquiries.enquiries)||[];
  return 'id,created_at,name,phone,service,details,status\n'+rows.map(function(r){
    return [r.id,r.created_at,r.name,r.phone,r.service,r.details,r.status].map(csvCell).join(',');
  }).join('\n');
}
function todayStamp(){return new Date().toISOString().slice(0,10);}
function downloadEnquiries(){
  try{
    var rows=(state&&state.enquiries&&state.enquiries.enquiries)||[];
    if(!rows.length){toast('No enquiries to download yet',true);return;}
    downloadFile('aj-innovate-enquiries-'+todayStamp()+'.csv',enquiriesCsv());
    toast('Enquiries CSV downloaded ('+rows.length+' enquiries)');
    var rs=$('report-status');if(rs)rs.textContent='Enquiries CSV downloaded: '+rows.length+' enquiries.';
  }catch(err){toast('CSV failed: '+err.message,true);}
}
['export-csv','report-enquiries-csv'].forEach(function(id){var el=$(id);if(el)el.addEventListener('click',function(){toast('Downloading Enquiries CSV...');var rs=$('report-status');if(rs)rs.textContent='Downloading Enquiries CSV from server...';});});
var repFull=$('report-full-csv');
if(repFull)repFull.addEventListener('click',function(){toast('Downloading Full Report CSV...');});
if(false)repFull.addEventListener('click',function(){
  try{
    if(!state||!state.summary){toast('Data not loaded yet. Tap Refresh first.',true);return;}
    var s=state.summary,t=s.traffic,e=s.enquiries,lines=[];
    lines.push('AJ Innovate Solutions - Full Report,'+todayStamp());
    lines.push('Visitors today,'+t.today.visitors);lines.push('Page views today,'+t.today.pageviews);
    lines.push('Visitors 7 days,'+t.last_7_days.visitors);lines.push('Visitors 30 days,'+t.last_30_days.visitors);
    lines.push('New enquiries,'+e.new);lines.push('Total enquiries,'+e.total);lines.push('');
    lines.push('Top sources');(s.top_referrers||[]).forEach(function(r){lines.push(csvCell(r.label)+','+r.count);});
    lines.push('');lines.push('Countries');(s.top_countries||[]).forEach(function(r){lines.push(csvCell(r.label)+','+r.count);});
    lines.push('');lines.push('Devices');(s.devices||[]).forEach(function(r){lines.push(csvCell(r.label)+','+r.count);});
    lines.push('');lines.push('Enquiries');lines.push(enquiriesCsv());
    downloadFile('aj-innovate-full-report-'+todayStamp()+'.csv',lines.join('\n'));
    toast('Full report CSV downloaded');
    $('report-status').textContent='Full report CSV downloaded.';
  }catch(err){toast('Report failed: '+err.message,true);}
});
var repJson=$('report-content-json');
if(repJson)repJson.addEventListener('click',function(){toast('Downloading Website Content Backup...');});
if(false)repJson.addEventListener('click',function(){
  repJson.disabled=true;var old=repJson.innerHTML;repJson.innerHTML='Preparing backup...';
  fetchJson('/admin/api/content').then(function(data){
    downloadFile('aj-website-content-backup-'+todayStamp()+'.json',JSON.stringify(data,null,2),'application/json;charset=utf-8');
    toast('Website content backup downloaded');
    $('report-status').textContent='Website content backup JSON downloaded.';
  }).catch(function(err){toast('Backup failed: '+err.message,true);})
  .then(function(){repJson.disabled=false;repJson.innerHTML=old;});
});
function printReport(){
  if(!state||!state.summary){toast('Data not loaded yet. Tap Refresh first.',true);return;}
  var s=state.summary,t=s.traffic,e=s.enquiries;
  var rows=((state.enquiries&&state.enquiries.enquiries)||[]).map(function(r){
    return '<tr><td>'+esc(r.created_at)+'</td><td>'+esc(r.name)+'</td><td>'+esc(r.phone)+'</td><td>'+esc(r.service)+'</td><td>'+esc(r.status)+'</td></tr>';
  }).join('');
  var html='<!doctype html><html><head><meta charset="utf-8"><title>AJ Innovate Report</title><style>body{font-family:Arial,sans-serif;color:#16283f;max-width:860px;margin:28px auto;padding:0 22px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #d7e0ea;padding:9px;text-align:left}h1{color:#1d4ed8}</style></head><body>'+
    '<h1>AJ Innovate Solutions — Report</h1><p>Date: '+todayStamp()+'</p>'+
    '<p>Visitors today: <b>'+t.today.visitors+'</b> · Page views today: <b>'+t.today.pageviews+'</b> · Visitors 30 days: <b>'+t.last_30_days.visitors+'</b><br>'+
    'New enquiries: <b>'+e.new+'</b> · Total enquiries: <b>'+e.total+'</b></p>'+
    '<h2>Enquiries</h2><table><thead><tr><th>Date</th><th>Name</th><th>Phone</th><th>Service</th><th>Status</th></tr></thead><tbody>'+rows+'</tbody></table></body></html>';
  try{var w=window.open('','_blank');if(w){w.document.open();w.document.write(html.replace('</body>','<scr'+'ipt>window.onload=function(){setTimeout(function(){window.print();},300);};</scr'+'ipt></body>'));w.document.close();toast('Opening report print / Save PDF...');return;}}catch(err){}
  var frame=document.createElement('iframe');
  frame.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  document.body.appendChild(frame);
  var doc=frame.contentWindow.document;doc.open();doc.write(html);doc.close();
  setTimeout(function(){try{frame.contentWindow.focus();frame.contentWindow.print();}catch(err){window.print();}
    setTimeout(function(){frame.remove();},1500);},350);
  toast('Opening report print / Save PDF...');
}

$('enquiries').addEventListener('change',function(ev){
  var sel=ev.target; if(!sel.classList||!sel.classList.contains('status-select'))return;
  var prev=sel.getAttribute('data-prev')||sel.value; var next=sel.value;
  sel.disabled=true; toast('Saving status...');
  fetchJson('/admin/api/enquiries',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:Number(sel.getAttribute('data-id')),status:next})})
    .then(function(){
      sel.setAttribute('data-prev',next);
      if(state&&state.enquiries){(state.enquiries.enquiries||[]).forEach(function(r){if(String(r.id)===String(sel.getAttribute('data-id')))r.status=next;});}
      toast('Status saved: '+next);lastEnqSig='';
    })
    .catch(function(err){sel.value=prev;toast('Status not saved: '+err.message,true);})
    .then(function(){sel.disabled=false;});
});
document.querySelectorAll('.status-select').forEach(function(s){s.setAttribute('data-prev',s.value);});

function showView(view,pushHash){
  currentView=view;
  document.querySelectorAll('.view').forEach(function(el){
    el.classList.toggle('view-hidden',!el.classList.contains('view-'+view));
  });
  document.querySelectorAll('.nav-link').forEach(function(a){
    a.classList.toggle('active',a.getAttribute('data-view')===view);
  });
  var hash={dashboard:'#dashboard',enquiries:'#enquiries-panel',doc:'#doc-panel',cms:'#cms-panel',reports:'#reports-panel'}[view]||'#dashboard';
  if(pushHash!==false){try{history.replaceState(null,'',hash);}catch(e){}}
  window.scrollTo(0,0);
}
document.addEventListener('click',function(ev){
  var a=ev.target.closest?ev.target.closest('[data-view]'):null;
  if(!a)return;
  ev.preventDefault();
  showView(a.getAttribute('data-view'));
});

/* Quotation / Invoice */
function inr(n){return 'Rs '+Number(n||0).toLocaleString('en-IN');}
function addItemRow(name,price,qty){
  var row=document.createElement('div');row.className='item-row';
  row.innerHTML='<input class="item-name" placeholder="Item / service name" aria-label="Item name"><input class="item-qty" type="number" min="1" value="1" aria-label="Quantity"><input class="item-price" type="number" placeholder="Rate (Rs)" aria-label="Rate"><span class="item-amount">Rs 0</span><button type="button" class="item-remove btn-danger" data-action="doc-remove-row">Remove</button>';
  row.querySelector('.item-name').value=name||'';
  row.querySelector('.item-price').value=price||'';
  row.querySelector('.item-qty').value=qty||1;
  $('doc-items').appendChild(row);updateTotal();
  var box=$('doc-items');box.scrollTop=box.scrollHeight;
  return row;
}
function getItems(){
  return Array.from(document.querySelectorAll('.item-row')).map(function(r){
    var qty=Math.max(Number(r.querySelector('.item-qty').value||1),0);
    var rate=Number(r.querySelector('.item-price').value||0);
    return {name:r.querySelector('.item-name').value.trim(),qty:qty,rate:rate,price:qty*rate};
  }).filter(function(i){return i.name||i.price;});
}
function docTotals(){
  var subtotal=getItems().reduce(function(s,i){return s+i.price;},0);
  var discountPct=Math.min(Math.max(Number(($('doc-discount')||{}).value||0),0),100);
  var gstPct=Math.min(Math.max(Number(($('doc-gst')||{}).value||0),0),28);
  var discount=subtotal*discountPct/100;
  var gst=(subtotal-discount)*gstPct/100;
  return {subtotal:subtotal,discount:discount,discountPct:discountPct,gst:gst,gstPct:gstPct,total:subtotal-discount+gst};
}
function updateTotal(){
  document.querySelectorAll('.item-row').forEach(function(r){
    var amt=Number(r.querySelector('.item-qty').value||0)*Number(r.querySelector('.item-price').value||0);
    r.querySelector('.item-amount').textContent=inr(amt);
  });
  var t=docTotals();
  if($('doc-subtotal'))$('doc-subtotal').textContent=inr(t.subtotal);
  var totalEl=$('doc-total');var changed=totalEl.textContent!==inr(t.total);
  totalEl.textContent=inr(t.total);
  if($('doc-sticky-total'))$('doc-sticky-total').textContent=inr(t.total);
  if($('doc-live-total'))$('doc-live-total').textContent=inr(t.total);
  var count=getItems().length;
  var typeEl=$('doc-type');
  if($('doc-live-text'))$('doc-live-text').textContent=(typeEl?typeEl.value:'Quotation')+' ready \u00b7 '+count+(count===1?' item':' items');
  if(changed){var live=$('doc-live');if(live){live.classList.remove('pulse');void live.offsetWidth;live.classList.add('pulse');}}
  return t.total;
}

$('doc-quick').addEventListener('change',function(e){
  if(!e.target.value)return;
  var p=e.target.value.split('|');addItemRow(p[0],p[1]);e.target.value='';toast('Package added: '+p[0]);
});

document.addEventListener('input',function(ev){if(ev.target.closest&&ev.target.closest('#doc-panel'))updateTotal();});
addItemRow('Static Website (up to 5 pages + admin)',3999);

var docNo=null;
function buildDoc(){
  var type=$('doc-type').value;
  var client=$('doc-client').value.trim()||'Client';
  var phone=$('doc-phone').value.trim();
  var delivery=$('doc-delivery').value.trim();
  var items=getItems();var totals=docTotals();var amount=totals.total;
  var advance=Number($('doc-advance').value||0);
  var upi=$('doc-upi').value.trim();var notes=$('doc-notes').value.trim();
  var today=new Date().toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata'});
  if(!docNo)docNo='AJ-'+new Date().getFullYear()+'-'+String(Date.now()).slice(-6);
  var balance=Math.max(amount-advance,0);
  var cell='padding:11px;border:1px solid #d7e0ea';
  var rows=items.map(function(i,idx){return '<tr><td style="'+cell+'">'+(idx+1)+'</td><td style="'+cell+'">'+esc(i.name)+'</td><td style="'+cell+';text-align:center">'+i.qty+'</td><td style="'+cell+';text-align:right">'+inr(i.rate)+'</td><td style="'+cell+';text-align:right">'+inr(i.price)+'</td></tr>';}).join('');
  rows+='<tr><td style="'+cell+'"></td><td style="'+cell+'" colspan="3">Subtotal</td><td style="'+cell+';text-align:right">'+inr(totals.subtotal)+'</td></tr>';
  if(totals.discount)rows+='<tr><td style="'+cell+'"></td><td style="'+cell+'" colspan="3">Discount ('+totals.discountPct+'%)</td><td style="'+cell+';text-align:right">- '+inr(totals.discount)+'</td></tr>';
  if(totals.gst)rows+='<tr><td style="'+cell+'"></td><td style="'+cell+'" colspan="3">GST ('+totals.gstPct+'%)</td><td style="'+cell+';text-align:right">'+inr(totals.gst)+'</td></tr>';
  rows+='<tr><td style="'+cell+'"></td><td style="'+cell+'" colspan="3"><strong>Total</strong></td><td style="'+cell+';text-align:right"><strong>'+inr(amount)+'</strong></td></tr>';
  if(type==='Invoice'){
    rows+='<tr><td style="'+cell+'"></td><td style="'+cell+'" colspan="3">Advance paid</td><td style="'+cell+';text-align:right">'+inr(advance)+'</td></tr>';
    rows+='<tr><td style="'+cell+'"></td><td style="'+cell+'" colspan="3"><strong>Balance due</strong></td><td style="'+cell+';text-align:right"><strong>'+inr(balance)+'</strong></td></tr>';
  }
  var terms=type==='Client Agreement'
    ? '<h3>Terms</h3><ol><li><strong>Payment:</strong> 50% advance to start, 50% after website is live. Monthly plans paid monthly in advance.</li><li><strong>Content:</strong> Client provides business details, photos, logo if available. Delivery time starts after complete content received.</li><li><strong>Revisions:</strong> Static includes 2 revisions, Dynamic/E-commerce include 3 revisions. Extra work quoted separately.</li><li><strong>Domain:</strong> Domain cost extra at actuals unless included in quotation.</li><li><strong>Ownership:</strong> Client content, photos and enquiry data belong to client.</li><li><strong>Marketing / SEO:</strong> No fixed ranking, sales or lead quantity is guaranteed. Minimum 3 months recommended for SEO.</li><li><strong>Cancellation:</strong> If client cancels after work starts, advance covers completed work and is not refundable.</li></ol><div style="display:flex;gap:60px;margin-top:44px;flex-wrap:wrap"><div>Client Signature<br><br>______________________<br>Name: '+esc(client)+'</div><div>For AJ Innovate Solutions<br><br>______________________<br>Name: Ashok / Jhansi</div></div>'
    : '<p><strong>Terms:</strong> 50% advance to start the work, remaining 50% after website is live. Monthly marketing/SEO paid monthly in advance. Domain cost and ad spend extra at actual cost.'+(type==='Quotation'?' This quotation is valid for 7 days.':'')+'</p><p style="margin-top:36px">Authorised Signature<br><br>______________________<br><strong>For AJ Innovate Solutions</strong></p>';
  var html='<div style="border-bottom:4px solid #1d4ed8;padding-bottom:16px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:16px"><div><h2 style="color:#1d4ed8;margin:0;font-size:28px">AJ Innovate Solutions</h2><div style="color:#5b6b7f">Smart Software. Stronger Growth.<br>ajinnovatesolutions.com<br>ajinnovatesolutions@gmail.com<br>+91 70758 81589, +91 91607 43462<br>Hyderabad, Telangana &middot; Open 24/7</div></div><div style="text-align:right"><h2 style="color:#1d4ed8;margin:0">'+esc(type)+'</h2><div>'+esc(docNo)+'<br>Date: '+esc(today)+'</div></div></div>'+
    '<table style="width:100%;border-collapse:collapse;margin:20px 0"><tr><td style="'+cell+';width:35%"><strong>Client / Business Name</strong></td><td style="'+cell+'">'+esc(client)+'</td></tr>'+
    (phone?'<tr><td style="'+cell+'"><strong>Phone / WhatsApp</strong></td><td style="'+cell+'">'+esc(phone)+'</td></tr>':'')+
    (delivery?'<tr><td style="'+cell+'"><strong>Delivery Time</strong></td><td style="'+cell+'">'+esc(delivery)+'</td></tr>':'')+'</table>'+
    '<table style="width:100%;border-collapse:collapse;margin:20px 0"><thead><tr><th style="background:#1d4ed8;color:#fff;text-align:left;'+cell+';width:50px">No.</th><th style="background:#1d4ed8;color:#fff;text-align:left;'+cell+'">Item / Service</th><th style="background:#1d4ed8;color:#fff;text-align:center;'+cell+';width:60px">Qty</th><th style="background:#1d4ed8;color:#fff;text-align:right;'+cell+';width:130px">Rate</th><th style="background:#1d4ed8;color:#fff;text-align:right;'+cell+';width:150px">Amount</th></tr></thead><tbody>'+rows+'</tbody></table>'+
    (notes?'<p><strong>Note:</strong> '+esc(notes)+'</p>':'')+
    (upi?'<p><strong>Pay via UPI:</strong> '+esc(upi)+'</p>':'')+terms+
    '<p style="color:#5b6b7f;border-top:1px solid #d7e0ea;padding-top:14px;margin-top:32px;font-size:14px">Copyright AJ Innovate Solutions. All rights reserved. Developed by ajinnovatesolutions.com</p>';
  return {html:html,type:type,client:client,phone:phone,amount:amount,balance:balance,items:items};
}
function generateDoc(scroll){
  var d=buildDoc();var preview=$('doc-preview');
  preview.innerHTML=d.html;preview.style.display='block';preview.classList.remove('show');void preview.offsetWidth;preview.classList.add('show');preview.scrollTop=0;
  var digits=d.phone.replace(/[^0-9]/g,'');var wa=digits.length===10?'91'+digits:digits;
  var itemText=d.items.map(function(i){return i.name+' - '+inr(i.price);}).join(', ');
  var msg='Hello '+d.client+', this is AJ Innovate Solutions. Your '+d.type+': '+itemText+'. Total: '+inr(d.amount)+'. '+(d.type==='Invoice'?'Balance due: '+inr(d.balance)+'. ':'50% advance to start. ')+'Details: https://ajinnovatesolutions.com/';
  $('doc-wa').href=wa?'https://wa.me/'+wa+'?text='+encodeURIComponent(msg):'#';
  /* v11: no page scroll on generate; preview scrolls inside its own box. */
  return d;
}
function printDoc(){
  var d=generateDoc(false);
  toast('Opening print / Save PDF...');
  setTimeout(function(){try{window.print();}catch(err){toast('Print failed: '+err.message,true);}},250);
  return d;
}
function downloadDoc(){
  var d=generateDoc(false);
  var html='<!doctype html><html><head><meta charset="utf-8"><title>'+esc(d.type)+' - AJ Innovate Solutions</title><style>body{font-family:Arial,sans-serif;color:#16283f;max-width:800px;margin:28px auto;padding:0 22px;line-height:1.5}</style></head><body>'+d.html+'</body></html>';
  downloadFile('aj-'+d.type.toLowerCase().replace(/[^a-z]+/g,'-')+'-'+todayStamp()+'.html',html,'text/html;charset=utf-8');
  toast('Document downloaded. Open it and Print / Save PDF if needed.');
}
/* Single delegated click handler: survives re-renders, no inline handlers. */
document.addEventListener('click',function(ev){
  var el=ev.target.closest?ev.target.closest('[data-action]'):null;
  if(!el)return;
  var action=el.getAttribute('data-action');
  try{
    if(action==='refresh'){ev.preventDefault();load(true);}
    else if(action==='doc-add-row'){addItemRow('','',1);toast('New item row added');}
    else if(action==='doc-remove-row'){var r=el.closest('.item-row');if(r)r.remove();updateTotal();toast('Item row removed');}
    else if(action==='doc-generate'){generateDoc(false);toast('Document generated in preview box');}
    else if(action==='doc-print'){printDoc();}
    else if(action==='doc-download'){downloadDoc();}
    else if(action==='report-print'){printReport();}
    else if(action==='doc-tab'){
      var type=el.getAttribute('data-doc-type');
      $('doc-type').value=type;docNo=null;
      document.querySelectorAll('.doc-tab').forEach(function(tab){
        var on=tab===el;tab.classList.toggle('active',on);tab.setAttribute('aria-selected',on?'true':'false');
      });
      updateTotal();
      if($('doc-preview').style.display==='block')generateDoc(false);
      toast(type+' selected');
    }
    else if(action==='doc-wa'){
      ev.preventDefault();generateDoc(false);
      if(!$('doc-phone').value.trim()){toast('Enter client phone number first, then tap WhatsApp',true);$('doc-phone').classList.add('field-alert');setTimeout(function(){$('doc-phone').classList.remove('field-alert');},2600);return;}
      window.open($('doc-wa').href,'_blank','noopener');toast('Opening WhatsApp summary...');
    }
  }catch(err){toast('Action failed ('+action+'): '+err.message,true);}
});
['doc-type','doc-client','doc-phone'].forEach(function(id){$(id).addEventListener('change',function(){docNo=null;});});
$('doc-type').addEventListener('change',function(){
  document.querySelectorAll('.doc-tab').forEach(function(tab){
    var on=tab.getAttribute('data-doc-type')===$('doc-type').value;
    tab.classList.toggle('active',on);tab.setAttribute('aria-selected',on?'true':'false');
  });
  updateTotal();
  if($('doc-preview').style.display==='block')generateDoc(false);
});
try{var savedUpi=localStorage.getItem('aj_upi_id');if(savedUpi)$('doc-upi').value=savedUpi;}catch(e){}
$('doc-upi').addEventListener('change',function(e){try{localStorage.setItem('aj_upi_id',e.target.value.trim());}catch(err){}});

/* 3D tilt + spotlight hover (glass cards) */
try{
  if(matchMedia('(hover:hover)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    document.addEventListener('pointermove',function(e){
      var card=e.target.closest?e.target.closest('.card'):null;
      document.querySelectorAll('.card').forEach(function(c){if(c!==card)c.style.transform='';});
      if(!card)return;
      var r=card.getBoundingClientRect();
      var x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      card.style.setProperty('--mx',(x*100)+'%');card.style.setProperty('--my',(y*100)+'%');
      /* v11: spotlight only, no card movement */
    });
  }
}catch(e){}

/* subtle network canvas, blue/red */
try{
  var cv=$('net'),ctx=cv.getContext('2d'),pts=[],mx=-999,my=-999;
  function resize(){cv.width=innerWidth;cv.height=innerHeight;}
  resize();addEventListener('resize',resize);
  for(var i=0;i<55;i++)pts.push({x:Math.random()*innerWidth,y:Math.random()*innerHeight,vx:(Math.random()-.5)*.45,vy:(Math.random()-.5)*.45});
  addEventListener('mousemove',function(e){mx=e.clientX;my=e.clientY;});
  (function draw(){
    ctx.clearRect(0,0,cv.width,cv.height);
    pts.forEach(function(p){
      p.x+=p.vx;p.y+=p.vy;
      if(p.x<0||p.x>cv.width)p.vx*=-1; if(p.y<0||p.y>cv.height)p.vy*=-1;
      ctx.beginPath();ctx.arc(p.x,p.y,2,0,7);ctx.fillStyle='rgba(125,211,252,.85)';ctx.fill();
      pts.forEach(function(q){
        var dx=p.x-q.x,dy=p.y-q.y,d=dx*dx+dy*dy;
        if(d<15000){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle='rgba(14,165,233,.20)';ctx.stroke();}
      });
      var mdx=p.x-mx,mdy=p.y-my;
      if(mdx*mdx+mdy*mdy<26000){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(mx,my);ctx.strokeStyle='rgba(248,113,113,.45)';ctx.stroke();}
    });
    requestAnimationFrame(draw);
  })();
}catch(e){}

setTimeout(function(){var v=document.querySelector('.entry-veil');if(v)v.remove();},1600);
(function(){
  var h=location.hash||'';
  var map={'#enquiries-panel':'enquiries','#doc-panel':'doc','#cms-panel':'cms','#reports-panel':'reports'};
  showView(map[h]||'dashboard',false);
  updateTotal();
})();
if(state){try{render(state.summary,state.enquiries);}catch(e){setStatus('Could not show data: '+e.message,true);}}
})();
</script>
<script src="/cms.js?v=11" defer></script>
</body>
</html>`;

const escHtml = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function ssrList(rows) {
  return rows && rows.length
    ? rows.map(r => '<li><span>' + escHtml(r.label || 'Unknown') + '</span><strong>' + escHtml(r.count) + '</strong></li>').join('')
    : '<li><span>No data yet</span></li>';
}

function ssrEnquiries(rows) {
  if (!rows || !rows.length) return '<p class="muted">No enquiries yet. When a customer submits the website form, it will appear here.</p>';
  return '<table><thead><tr><th>Date</th><th>Customer</th><th>Service</th><th>Details</th><th>Status</th><th>Reply</th></tr></thead><tbody>' +
    rows.map(r => {
      const phone = String(r.phone || '').replace(/[^\d]/g, '');
      const wa = phone.length === 10 ? '91' + phone : phone;
      let date = r.created_at || '';
      try { date = new Date(r.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }); } catch (e) {}
      return '<tr><td>' + escHtml(date) + '</td><td><strong>' + escHtml(r.name) + '</strong><br>' + escHtml(r.phone) + '</td><td>' + escHtml(r.service) + '</td><td>' + escHtml(r.details) + '</td>' +
        '<td><select data-id="' + escHtml(r.id) + '" data-prev="' + escHtml(r.status) + '" class="status-select" aria-label="Enquiry status">' +
        ['new','contacted','closed'].map(st => '<option value="' + st + '"' + (r.status === st ? ' selected' : '') + '>' + st + '</option>').join('') +
        '</select></td><td><a target="_blank" rel="noopener" href="https://wa.me/' + escHtml(wa) + '">WhatsApp</a></td></tr>';
    }).join('') + '</tbody></table>';
}

export async function onRequestGet({ request, env }) {
  const auth = await verifyAdmin(request, env);
  if (!auth.ok) {
    return new Response(
      `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Admin login required</title></head><body style="font-family:Arial,sans-serif;padding:32px;background:#050b1e;color:#eff6ff"><h1>Admin login required</h1><p>${escHtml(auth.error)}</p><p>Please open <a style="color:#f87171" href="https://ajinnovatesolutions.com/admin">ajinnovatesolutions.com/admin</a> and sign in with your approved email.</p></body></html>`,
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
    enquiriesHtml = '<p class="muted">Could not load enquiries: ' + escHtml(dataError) + '</p>';
  }

  const safeJson = JSON.stringify(initial).replace(/</g, '\\u003c');
  // Function replacers avoid $-pattern corruption from enquiry text.
  const html = PAGE
    .replace('__INITIAL_DATA__', () => safeJson)
    .replace('__STATUS__', () => escHtml(status))
    .replace('__CARDS__', () => cards)
    .replace('__REFERRERS__', () => referrers)
    .replace('__COUNTRIES__', () => countries)
    .replace('__DEVICES__', () => devices)
    .replace('__ENQUIRIES__', () => enquiriesHtml);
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
