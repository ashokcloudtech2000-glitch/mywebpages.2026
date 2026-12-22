/* AJ Quotation module v12 - independent of main admin inline script.
   Direct listeners by ID + delegation backup. Each feature try/catch isolated. */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function inr(n) { return 'Rs ' + Number(n || 0).toLocaleString('en-IN'); }
  function status(msg, isError) {
    try {
      var el = $('doc-js-status');
      if (el) { el.textContent = msg; el.style.color = isError ? '#fecaca' : '#7dd3fc'; el.style.borderColor = isError ? 'rgba(248,113,113,.8)' : 'rgba(125,211,252,.5)'; }
    } catch (e) {}
  }
  function toast(msg, isError) {
    status(msg, isError);
    try {
      var t = $('toast'); if (!t) return;
      t.textContent = msg; t.className = 'show' + (isError ? ' error' : '');
      setTimeout(function () { t.className = ''; }, 4200);
    } catch (e) {}
  }
  window.addEventListener('error', function (e) {
    if (e && e.filename && e.filename.indexOf('quotation.js') > -1) status('Quotation error: ' + (e.message || 'unknown') + ' - please refresh.', true);
  });

  /* ---- View switching (independent) ---- */
  var VIEW_HASH = { dashboard: '#dashboard', enquiries: '#enquiries-panel', doc: '#doc-panel', cms: '#cms-panel', reports: '#reports-panel' };
  function showView(view) {
    try {
      document.documentElement.setAttribute('data-view', view);
      document.querySelectorAll('.view').forEach(function (el) {
        el.classList.toggle('view-hidden', !el.classList.contains('view-' + view));
      });
      document.querySelectorAll('.nav-link').forEach(function (a) {
        a.classList.toggle('active', a.getAttribute('data-view') === view);
      });
      try { history.replaceState(null, '', VIEW_HASH[view] || '#dashboard'); } catch (e) {}
      window.scrollTo(0, 0);
    } catch (err) { status('View switch failed: ' + err.message, true); }
  }
  window.__ajShowView = showView;
  try {
    document.querySelectorAll('a[data-view],button[data-view]').forEach(function (a) {
      a.addEventListener('click', function (ev) {
        ev.preventDefault(); ev.stopPropagation();
        showView(a.getAttribute('data-view'));
      });
    });
    var map = { '#enquiries-panel': 'enquiries', '#doc-panel': 'doc', '#cms-panel': 'cms', '#reports-panel': 'reports' };
    showView(map[location.hash] || 'dashboard');
  } catch (err) { status('Navigation setup failed: ' + err.message, true); }

  /* ---- Quotation logic ---- */
  var docNo = null;
  function getItems() {
    return Array.prototype.slice.call(document.querySelectorAll('.item-row')).map(function (r) {
      var qty = Math.max(Number((r.querySelector('.item-qty') || {}).value || 1), 0);
      var rate = Number((r.querySelector('.item-price') || {}).value || 0);
      return { name: ((r.querySelector('.item-name') || {}).value || '').trim(), qty: qty, rate: rate, price: qty * rate };
    }).filter(function (i) { return i.name || i.price; });
  }
  function docTotals() {
    var subtotal = getItems().reduce(function (s, i) { return s + i.price; }, 0);
    var discountPct = Math.min(Math.max(Number(($('doc-discount') || {}).value || 0), 0), 100);
    var gstPct = Math.min(Math.max(Number(($('doc-gst') || {}).value || 0), 0), 28);
    var discount = subtotal * discountPct / 100;
    var gst = (subtotal - discount) * gstPct / 100;
    return { subtotal: subtotal, discount: discount, discountPct: discountPct, gst: gst, gstPct: gstPct, total: subtotal - discount + gst };
  }
  function updateTotal() {
    document.querySelectorAll('.item-row').forEach(function (r) {
      var amt = Number((r.querySelector('.item-qty') || {}).value || 0) * Number((r.querySelector('.item-price') || {}).value || 0);
      var el = r.querySelector('.item-amount'); if (el) el.textContent = inr(amt);
    });
    var t = docTotals();
    if ($('doc-subtotal')) $('doc-subtotal').textContent = inr(t.subtotal);
    if ($('doc-total')) $('doc-total').textContent = inr(t.total);
    if ($('doc-sticky-total')) $('doc-sticky-total').textContent = inr(t.total);
    if ($('doc-live-total')) $('doc-live-total').textContent = inr(t.total);
    var count = getItems().length;
    var typeEl = $('doc-type');
    if ($('doc-live-text')) $('doc-live-text').textContent = (typeEl ? typeEl.value : 'Quotation') + ' ready \u00b7 ' + count + (count === 1 ? ' item' : ' items');
    return t.total;
  }
  function addItemRow(name, price, qty) {
    var row = document.createElement('div'); row.className = 'item-row';
    row.innerHTML = '<input class="item-name" placeholder="Item / service name" aria-label="Item name">' +
      '<input class="item-qty" type="number" min="1" value="1" aria-label="Quantity">' +
      '<input class="item-price" type="number" placeholder="Rate (Rs)" aria-label="Rate">' +
      '<span class="item-amount">Rs 0</span>' +
      '<button type="button" class="item-remove btn-danger" data-action="doc-remove-row">Remove</button>';
    row.querySelector('.item-name').value = name || '';
    row.querySelector('.item-price').value = price || '';
    row.querySelector('.item-qty').value = qty || 1;
    $('doc-items').appendChild(row);
    updateTotal();
    return row;
  }
  function buildDoc() {
    var type = $('doc-type').value;
    var client = $('doc-client').value.trim() || 'Client';
    var phone = $('doc-phone').value.trim();
    var delivery = $('doc-delivery').value.trim();
    var items = getItems(); var totals = docTotals(); var amount = totals.total;
    var advance = Number($('doc-advance').value || 0);
    var upi = $('doc-upi').value.trim(); var notes = $('doc-notes').value.trim();
    var today = new Date().toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' });
    if (!docNo) docNo = 'AJ-' + new Date().getFullYear() + '-' + String(Date.now()).slice(-6);
    var balance = Math.max(amount - advance, 0);
    var cell = 'padding:11px;border:1px solid #d7e0ea';
    var rows = items.map(function (i, idx) {
      return '<tr><td style="' + cell + '">' + (idx + 1) + '</td><td style="' + cell + '">' + esc(i.name) + '</td><td style="' + cell + ';text-align:center">' + i.qty + '</td><td style="' + cell + ';text-align:right">' + inr(i.rate) + '</td><td style="' + cell + ';text-align:right">' + inr(i.price) + '</td></tr>';
    }).join('');
    rows += '<tr><td style="' + cell + '"></td><td style="' + cell + '" colspan="3">Subtotal</td><td style="' + cell + ';text-align:right">' + inr(totals.subtotal) + '</td></tr>';
    if (totals.discount) rows += '<tr><td style="' + cell + '"></td><td style="' + cell + '" colspan="3">Discount (' + totals.discountPct + '%)</td><td style="' + cell + ';text-align:right">- ' + inr(totals.discount) + '</td></tr>';
    if (totals.gst) rows += '<tr><td style="' + cell + '"></td><td style="' + cell + '" colspan="3">GST (' + totals.gstPct + '%)</td><td style="' + cell + ';text-align:right">' + inr(totals.gst) + '</td></tr>';
    rows += '<tr><td style="' + cell + '"></td><td style="' + cell + '" colspan="3"><strong>Total</strong></td><td style="' + cell + ';text-align:right"><strong>' + inr(amount) + '</strong></td></tr>';
    if (type === 'Invoice') {
      rows += '<tr><td style="' + cell + '"></td><td style="' + cell + '" colspan="3">Advance paid</td><td style="' + cell + ';text-align:right">' + inr(advance) + '</td></tr>';
      rows += '<tr><td style="' + cell + '"></td><td style="' + cell + '" colspan="3"><strong>Balance due</strong></td><td style="' + cell + ';text-align:right"><strong>' + inr(balance) + '</strong></td></tr>';
    }
    var terms = type === 'Client Agreement'
      ? '<h3>Terms</h3><ol><li><strong>Payment:</strong> 50% advance to start, 50% after website is live. Monthly plans paid monthly in advance.</li><li><strong>Content:</strong> Client provides business details, photos, logo if available. Delivery time starts after complete content received.</li><li><strong>Revisions:</strong> Static includes 2 revisions, Dynamic/E-commerce include 3 revisions. Extra work quoted separately.</li><li><strong>Domain:</strong> Domain cost extra at actuals unless included in quotation.</li><li><strong>Ownership:</strong> Client content, photos and enquiry data belong to client.</li><li><strong>Marketing / SEO:</strong> No fixed ranking, sales or lead quantity is guaranteed. Minimum 3 months recommended for SEO.</li><li><strong>Cancellation:</strong> If client cancels after work starts, advance covers completed work and is not refundable.</li></ol><div style="display:flex;gap:60px;margin-top:44px;flex-wrap:wrap"><div>Client Signature<br><br>______________________<br>Name: ' + esc(client) + '</div><div>For AJ Innovate Solutions<br><br>______________________<br>Name: Ashok / Jhansi</div></div>'
      : '<p><strong>Terms:</strong> 50% advance to start the work, remaining 50% after website is live. Monthly marketing/SEO paid monthly in advance. Domain cost and ad spend extra at actual cost.' + (type === 'Quotation' ? ' This quotation is valid for 7 days.' : '') + '</p><p style="margin-top:36px">Authorised Signature<br><br>______________________<br><strong>For AJ Innovate Solutions</strong></p>';
    var html = '<div style="border-bottom:4px solid #1d4ed8;padding-bottom:16px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:16px"><div><h2 style="color:#1d4ed8;margin:0;font-size:28px">AJ Innovate Solutions</h2><div style="color:#5b6b7f">Smart Software. Stronger Growth.<br>ajinnovatesolutions.com<br>ajinnovatesolutions@gmail.com<br>+91 70758 81589, +91 91607 43462<br>Hyderabad, Telangana &middot; Open 24/7</div></div><div style="text-align:right"><h2 style="color:#1d4ed8;margin:0">' + esc(type) + '</h2><div>' + esc(docNo) + '<br>Date: ' + esc(today) + '</div></div></div>' +
      '<table style="width:100%;border-collapse:collapse;margin:20px 0"><tr><td style="' + cell + ';width:35%"><strong>Client / Business Name</strong></td><td style="' + cell + '">' + esc(client) + '</td></tr>' +
      (phone ? '<tr><td style="' + cell + '"><strong>Phone / WhatsApp</strong></td><td style="' + cell + '">' + esc(phone) + '</td></tr>' : '') +
      (delivery ? '<tr><td style="' + cell + '"><strong>Delivery Time</strong></td><td style="' + cell + '">' + esc(delivery) + '</td></tr>' : '') + '</table>' +
      '<table style="width:100%;border-collapse:collapse;margin:20px 0"><thead><tr><th style="background:#1d4ed8;color:#fff;text-align:left;' + cell + ';width:50px">No.</th><th style="background:#1d4ed8;color:#fff;text-align:left;' + cell + '">Item / Service</th><th style="background:#1d4ed8;color:#fff;text-align:center;' + cell + ';width:60px">Qty</th><th style="background:#1d4ed8;color:#fff;text-align:right;' + cell + ';width:130px">Rate</th><th style="background:#1d4ed8;color:#fff;text-align:right;' + cell + ';width:150px">Amount</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      (notes ? '<p><strong>Note:</strong> ' + esc(notes) + '</p>' : '') +
      (upi ? '<p><strong>Pay via UPI:</strong> ' + esc(upi) + '</p>' : '') + terms +
      '<p style="color:#5b6b7f;border-top:1px solid #d7e0ea;padding-top:14px;margin-top:32px;font-size:14px">Copyright AJ Innovate Solutions. All rights reserved. Developed by ajinnovatesolutions.com</p>';
    return { html: html, type: type, client: client, phone: phone, amount: amount, balance: balance, items: items };
  }
  function generateDoc() {
    var d = buildDoc(); var preview = $('doc-preview');
    preview.innerHTML = d.html; preview.style.display = 'block';
    preview.classList.add('show'); preview.scrollTop = 0;
    var digits = d.phone.replace(/[^0-9]/g, ''); var wa = digits.length === 10 ? '91' + digits : digits;
    var itemText = d.items.map(function (i) { return i.name + ' - ' + inr(i.price); }).join(', ');
    var msg = 'Hello ' + d.client + ', this is AJ Innovate Solutions. Your ' + d.type + ': ' + itemText + '. Total: ' + inr(d.amount) + '. ' + (d.type === 'Invoice' ? 'Balance due: ' + inr(d.balance) + '. ' : '50% advance to start. ') + 'Details: https://ajinnovatesolutions.com/';
    var waEl = $('doc-wa'); if (waEl) waEl.href = wa ? 'https://wa.me/' + wa + '?text=' + encodeURIComponent(msg) : '#';
    return d;
  }
  function downloadFile(name, content, type) {
    var blob = new Blob(['\ufeff' + content], { type: type || 'text/html;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a'); a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }
  function setDocType(type) {
    $('doc-type').value = type; docNo = null;
    document.querySelectorAll('.doc-tab').forEach(function (tab) {
      var on = tab.getAttribute('data-doc-type') === type;
      tab.classList.toggle('active', on); tab.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    updateTotal();
    if ($('doc-preview').style.display === 'block') generateDoc();
  }

  var actions = {
    'doc-add-row': function () { addItemRow('', '', 1); toast('New item row added'); },
    'doc-remove-row': function (el) { var r = el.closest('.item-row'); if (r) r.remove(); updateTotal(); toast('Item row removed'); },
    'doc-generate': function () { generateDoc(); toast('Document generated in preview box below'); },
    'doc-print': function () { generateDoc(); toast('Opening print / Save PDF...'); setTimeout(function () { window.print(); }, 250); },
    'doc-download': function () {
      var d = generateDoc();
      var html = '<!doctype html><html><head><meta charset="utf-8"><title>' + esc(d.type) + ' - AJ Innovate Solutions</title><style>body{font-family:Arial,sans-serif;color:#16283f;max-width:800px;margin:28px auto;padding:0 22px;line-height:1.5}</style></head><body>' + d.html + '</body></html>';
      downloadFile('aj-' + d.type.toLowerCase().replace(/[^a-z]+/g, '-') + '-' + new Date().toISOString().slice(0, 10) + '.html', html);
      toast('Document downloaded. Open it and Print / Save PDF if needed.');
    },
    'doc-tab': function (el) { setDocType(el.getAttribute('data-doc-type')); toast(el.getAttribute('data-doc-type') + ' selected'); },
    'doc-wa': function () {
      generateDoc();
      if (!$('doc-phone').value.trim()) { toast('Enter client phone number first, then tap WhatsApp', true); return; }
      window.open($('doc-wa').href, '_blank', 'noopener'); toast('Opening WhatsApp summary...');
    }
  };
  function runAction(name, el) {
    try { if (actions[name]) actions[name](el); }
    catch (err) { toast('Action failed (' + name + '): ' + err.message, true); }
  }

  /* Direct listeners by ID (primary) */
  try {
    [['doc-add-row', 'doc-add-row'], ['doc-generate', 'doc-generate'], ['doc-print', 'doc-print'], ['doc-download', 'doc-download']].forEach(function (pair) {
      var el = $(pair[0]);
      if (el) el.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); runAction(pair[1], el); });
    });
    document.querySelectorAll('.doc-tab').forEach(function (tab) {
      tab.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); runAction('doc-tab', tab); });
    });
    var wa = $('doc-wa');
    if (wa) wa.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); runAction('doc-wa', wa); });
  } catch (err) { status('Quotation buttons setup failed: ' + err.message, true); }

  /* Delegation backup (dynamic Remove buttons; direct handlers stopPropagation) */
  try {
    document.addEventListener('click', function (ev) {
      var el = ev.target.closest ? ev.target.closest('#doc-panel [data-action]') : null;
      if (!el) return;
      var action = el.getAttribute('data-action');
      if (!actions[action]) return;
      ev.preventDefault();
      runAction(action, el);
    });
    document.addEventListener('input', function (ev) {
      try { if (ev.target.closest && ev.target.closest('#doc-panel')) updateTotal(); } catch (e) {}
    });
  } catch (err) { status('Quotation backup setup failed: ' + err.message, true); }

  try {
    var quick = $('doc-quick');
    if (quick) quick.addEventListener('change', function (e) {
      if (!e.target.value) return;
      var p = e.target.value.split('|'); addItemRow(p[0], p[1], 1); e.target.value = '';
      toast('Package added: ' + p[0]);
    });
    ['doc-type', 'doc-client', 'doc-phone'].forEach(function (id) {
      var el = $(id); if (el) el.addEventListener('change', function () { docNo = null; });
    });
    var typeEl = $('doc-type');
    if (typeEl) typeEl.addEventListener('change', function () { try { setDocType(typeEl.value); } catch (e) {} });
    try { var savedUpi = localStorage.getItem('aj_upi_id'); if (savedUpi && $('doc-upi')) $('doc-upi').value = savedUpi; } catch (e) {}
    var upiEl = $('doc-upi');
    if (upiEl) upiEl.addEventListener('change', function (e) { try { localStorage.setItem('aj_upi_id', e.target.value.trim()); } catch (err) {} });
  } catch (err) { status('Quotation fields setup failed: ' + err.message, true); }

  try {
    if (!document.querySelector('.item-row')) addItemRow('Static Website (up to 5 pages + admin)', 3999, 1);
    updateTotal();
    status('Quotation ready \u2713 Buttons working. Add items, then Generate Document.');
  } catch (err) { status('Quotation start failed: ' + err.message + ' - please refresh.', true); }
})();
