/* AJ Innovate Solutions — Website Content editor (admin only).
   Loads/saves through /admin/api/content, which requires Access login. */
(function () {
  'use strict';
  var root = document.getElementById('cms-root');
  if (!root) return;
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function toast(msg, isError) {
    var t = document.getElementById('toast');
    if (!t) { alert(msg); return; }
    t.textContent = msg; t.className = 'show' + (isError ? ' error' : '');
    setTimeout(function () { t.className = ''; }, 4500);
  }
  var SECTIONS = [
    { table: 'services', label: 'Services', title: 'title', fields: [['title', 'Title'], ['slug', 'Slug'], ['icon', 'Icon (emoji)'], ['description', 'Description', 'textarea'], ['link_url', 'Page link'], ['cta_label', 'Button text'], ['cta_url', 'Button link'], ['active', 'Show on website (1=yes, 0=no)', 'number']] },
    { table: 'packages', label: 'Packages & Prices', title: 'name', fields: [['name', 'Package name'], ['slug', 'Slug (static/dynamic/payment/ecommerce/enterprise/digital-marketing/seo/growth-combo)'], ['kind', 'Kind: website or monthly'], ['tag', 'Tag'], ['icon', 'Icon (emoji)'], ['price', 'Price ₹', 'number'], ['price_suffix', 'Price suffix (/month, onwards)'], ['features', 'Features (one per line)', 'textarea'], ['care_price', 'Care plan ₹/year', 'number'], ['care_note', 'Care note'], ['cta_label', 'Button text'], ['active', 'Show (1/0)', 'number']] },
    { table: 'portfolio', label: 'Our Work', title: 'title', fields: [['title', 'Title'], ['tag', 'Tag'], ['icon', 'Icon (emoji)'], ['description', 'Description', 'textarea'], ['link_url', 'Link'], ['cta_label', 'Button text'], ['active', 'Show (1/0)', 'number']] },
    { table: 'testimonials', label: 'Testimonials', title: 'name', fields: [['quote', 'Quote', 'textarea'], ['name', 'Customer name'], ['business', 'Business'], ['active', 'Show (1/0)', 'number']] },
    { table: 'founders', label: 'Founders', title: 'name', fields: [['name', 'Name'], ['role', 'Role'], ['bio', 'Bio', 'textarea'], ['photo_url', 'Photo URL (blank = current photo)'], ['active', 'Show (1/0)', 'number']] },
    { table: 'faqs', label: 'FAQ', title: 'question', fields: [['question', 'Question'], ['answer', 'Answer', 'textarea'], ['active', 'Show (1/0)', 'number']] },
    { table: 'blog_posts', label: 'Blog Posts', title: 'title', fields: [['title', 'Title'], ['slug', 'Slug (URL)'], ['category', 'Category'], ['excerpt', 'Short summary', 'textarea'], ['meta_description', 'Google description', 'textarea'], ['body_html', 'Article content (HTML: <h2>, <p>, <ul><li>)', 'textarea'], ['published', 'Published (1=yes, 0=draft)', 'number']] },
  ];
  var SETTINGS = [
    ['hero_pill', 'Hero top line'], ['hero_lead', 'Hero main text'],
    ['phone_primary', 'WhatsApp / primary phone (with 91)'], ['phone_secondary', 'Second phone'],
    ['email', 'Email'], ['instagram_url', 'Instagram link'], ['facebook_url', 'Facebook link'],
    ['youtube_url', 'YouTube link'], ['location', 'Location'], ['hours', 'Hours'],
  ];
  var data = null, current = 'services';

  function api(method, body) {
    return fetch('/admin/api/content', {
      method: method, headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) throw new Error(j.error || ('Request failed (' + r.status + ')'));
        return j;
      });
    });
  }
  function load() {
    root.innerHTML = '<p class="muted">Loading website content…</p>';
    return api('GET').then(function (j) { data = j; render(); })
      .catch(function (e) {
        root.innerHTML = '<p class="muted" style="color:#fca5a5">Could not load content: ' + esc(e.message) +
          '</p><button type="button" id="cms-retry">Retry</button>';
        document.getElementById('cms-retry').setAttribute('data-cms-retry','1');
      });
  }
  function fieldHtml(sec, item, f) {
    var name = f[0], label = f[1], type = f[2] || 'text';
    var v = item ? item[name] : '';
    if (name === 'features' && Array.isArray(v)) v = v.join('\n');
    if (type === 'textarea') return '<div><label>' + esc(label) + '</label><textarea data-field="' + name + '" rows="' +
      (name === 'body_html' ? 10 : 3) + '">' + esc(v) + '</textarea></div>';
    return '<div><label>' + esc(label) + '</label><input data-field="' + name + '" type="' + type + '" value="' + esc(v) + '"></div>';
  }
  function render() {
    var tabs = SECTIONS.map(function (s) {
      return '<button type="button" class="cms-tab' + (current === s.table ? ' btn-amber' : '') +
        '" data-tab="' + s.table + '">' + esc(s.label) + '</button>';
    }).join('') + '<button type="button" class="cms-tab' + (current === 'settings' ? ' btn-amber' : '') +
      '" data-tab="settings">Contact / Hero / Social</button>';
    var html = '<div class="actions" style="flex-wrap:wrap">' + tabs + '</div><div id="cms-body">';
    if (current === 'settings') {
      html += '<div class="form-grid">' + SETTINGS.map(function (s) {
        return '<div><label>' + esc(s[1]) + '</label><input data-setting="' + s[0] + '" value="' +
          esc((data.settings || {})[s[0]] || '') + '"></div>';
      }).join('') + '</div><div class="actions"><button type="button" id="cms-save-settings">Save Contact / Hero / Social</button></div>';
    } else {
      var sec = SECTIONS.find(function (s) { return s.table === current; });
      var items = data[current] || [];
      html += items.map(function (item, idx) {
        return '<div class="cms-item" data-id="' + item.id + '" style="border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:16px;margin:14px 0">' +
          '<strong>' + esc(item[sec.title] || '(untitled)') + '</strong>' +
          '<div class="form-grid" style="margin-top:10px">' +
          sec.fields.map(function (f) { return fieldHtml(sec, item, f); }).join('') + '</div>' +
          '<div class="actions"><button type="button" data-act="save">Save</button>' +
          '<button type="button" data-act="up" ' + (idx === 0 ? 'disabled' : '') + '>↑ Move up</button>' +
          '<button type="button" data-act="down" ' + (idx === items.length - 1 ? 'disabled' : '') + '>↓ Move down</button>' +
          '<button type="button" data-act="delete" class="btn-amber">Delete</button></div></div>';
      }).join('');
      html += '<div class="cms-item" data-id="" style="border:1px dashed rgba(255,255,255,.3);border-radius:14px;padding:16px;margin:14px 0">' +
        '<strong>Add new ' + esc(sec.label.replace(/s$/, '')) + '</strong><div class="form-grid" style="margin-top:10px">' +
        sec.fields.map(function (f) { return fieldHtml(sec, null, f); }).join('') + '</div>' +
        '<div class="actions"><button type="button" data-act="add">Add</button></div></div>';
    }
    root.innerHTML = html + '</div>';
    bind();
  }
  function collect(box) {
    var out = {};
    box.querySelectorAll('[data-field]').forEach(function (el) {
      out[el.getAttribute('data-field')] = el.value;
    });
    return out;
  }
  function busy(btn, fn) {
    var old = btn.textContent; btn.disabled = true; btn.textContent = 'Saving…';
    fn().catch(function (e) { toast('Not saved: ' + e.message, true); })
      .then(function () { btn.disabled = false; btn.textContent = old; });
  }
  var bound=false;
  function bind() {
    if (bound) return; bound=true;
    root.addEventListener('click', function (ev) {
      var el = ev.target.closest ? ev.target.closest('button') : null;
      if (!el || el.disabled) return;
      try {
        if (el.hasAttribute('data-cms-retry')) { load(); return; }
        if (el.classList.contains('cms-tab')) { current = el.getAttribute('data-tab'); render(); return; }
        if (el.id === 'cms-save-settings') {
          busy(el, function () {
            var settings = {};
            root.querySelectorAll('[data-setting]').forEach(function (x) { settings[x.getAttribute('data-setting')] = x.value; });
            return api('POST', { action: 'settings', settings: settings })
              .then(function () { toast('Saved. Website updated.'); return load(); });
          });
          return;
        }
        var box = el.closest('.cms-item'); if (!box) return;
        var act = el.getAttribute('data-act'), id = box.getAttribute('data-id');
        if (!act) return;
        if (act === 'delete' && !confirm('Delete this item from the website?')) return;
        busy(el, function () {
          if (act === 'save' || act === 'add') {
            return api('POST', { action: 'save', table: current, id: id || null, data: collect(box) })
              .then(function () { toast('Saved. Website updated.'); return load(); });
          }
          if (act === 'delete') {
            return api('POST', { action: 'delete', table: current, id: Number(id) })
              .then(function () { toast('Deleted.'); return load(); });
          }
          var ids = (data[current] || []).map(function (x) { return x.id; });
          var i = ids.indexOf(Number(id));
          var j = act === 'up' ? i - 1 : i + 1;
          var tmp = ids[i]; ids[i] = ids[j]; ids[j] = tmp;
          return api('POST', { action: 'reorder', table: current, ids: ids })
            .then(function () { toast('Order saved.'); return load(); });
        });
      } catch (e) { toast('Action failed: ' + e.message, true); }
    });
  }
  load();
})();
