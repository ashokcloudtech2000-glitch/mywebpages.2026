/* AJ Innovate Solutions — dynamic content renderer.
   Content comes from D1 via /api/content. If the API fails, the built-in
   page content stays exactly as published (fallback). */
(function () {
  'use strict';
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function inr(n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.from((r || document).querySelectorAll(s)); }
  var WA = 'https://wa.me/917075881589';

  function applySettings(s) {
    if (!s) return;
    $$('[data-dyn]').forEach(function (el) {
      var key = el.getAttribute('data-dyn');
      if (s[key]) el.textContent = s[key];
    });
    // Contact / social links anywhere on the page
    if (s.phone_primary) {
      var digits = String(s.phone_primary).replace(/\D/g, '');
      $$('a[href^="https://wa.me/"]').forEach(function (a) {
        a.href = a.href.replace(/wa\.me\/\d+/, 'wa.me/' + digits);
      });
    }
    if (s.instagram_url) $$('a[href*="instagram.com/"]').forEach(function (a) { a.href = s.instagram_url; });
    if (s.facebook_url) $$('a[href*="facebook.com/"]').forEach(function (a) { a.href = s.facebook_url; });
    if (s.youtube_url) $$('a[href*="youtube.com/"]').forEach(function (a) { a.href = s.youtube_url; });
    if (s.email) $$('a[href^="mailto:"]').forEach(function (a) { a.href = 'mailto:' + s.email; });
  }

  function serviceCard(x) {
    var title = x.link_url
      ? '<a href="' + esc(x.link_url) + '" style="color:inherit">' + esc(x.title) + '</a>'
      : esc(x.title);
    return '<article class="card tilt reveal in"><div class="ic">' + esc(x.icon || '✦') + '</div><h3>' + title +
      '</h3><p>' + esc(x.description) + '</p>' +
      (x.cta_label ? '<a class="btn small magnetic" href="' + esc(x.cta_url || WA) + '">' + esc(x.cta_label) + '</a>' : '') +
      '</article>';
  }

  function packageCard(p) {
    var feats = (p.features || []).map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('');
    var care = p.care_price ? '<p style="margin-top:12px">Care plan ' + inr(p.care_price) + '/year' +
      (p.care_note ? ' · ' + esc(p.care_note) : '') + '</p>' : (p.care_note ? '<p style="margin-top:12px">' + esc(p.care_note) + '</p>' : '');
    var cta = p.cta_label ? '<a class="btn primary magnetic" href="' + WA + '?text=' +
      encodeURIComponent('I want ' + p.name + ' ' + inr(p.price)) + '">' + esc(p.cta_label) + '</a>' : '';
    return '<article class="card tilt reveal in">' +
      (p.tag ? '<span class="tag">' + esc(p.tag) + '</span>' : '') +
      '<div class="ic">' + esc(p.icon || '✦') + '</div><h3>' + esc(p.name) + '</h3>' +
      '<div class="price">' + inr(p.price) + (p.price_suffix ? '<small>' + esc(p.price_suffix) + '</small>' : '') + '</div>' +
      (feats ? '<ul>' + feats + '</ul>' : '') + cta + care + '</article>';
  }

  function monthlyCard(p) {
    return '<article class="card tilt reveal in">' +
      (p.tag ? '<span class="tag">' + esc(p.tag) + '</span>' : '') +
      '<div class="ic">' + esc(p.icon || '✦') + '</div><h3>' + esc(p.name) + '</h3>' +
      '<div class="price">' + inr(p.price) + '<small>' + esc(p.price_suffix || '/month') + '</small></div>' +
      '<p>' + esc((p.features || []).join(' ')) + '</p></article>';
  }

  function render(d) {
    applySettings(d.settings);
    var pkgs = d.packages || [];
    var websitePkgs = pkgs.filter(function (p) { return p.kind === 'website'; });
    var monthlyPkgs = pkgs.filter(function (p) { return p.kind === 'monthly'; });

    // Homepage sections (only when present)
    var svc = $('#services .grid');
    if (svc && location.pathname.replace(/\/$/,'') !== '/app' && d.services && d.services.length) svc.innerHTML = d.services.map(serviceCard).join('');

    var work = $('#our-work .grid');
    if (work && d.portfolio && d.portfolio.length) {
      work.innerHTML = d.portfolio.map(function (x) {
        return '<article class="card tilt reveal in"><span class="tag">' + esc(x.tag) + '</span><div class="ic">' +
          esc(x.icon || '✦') + '</div><h3>' + esc(x.title) + '</h3><p>' + esc(x.description) + '</p>' +
          (x.link_url ? '<p style="margin-top:12px"><a class="btn small magnetic" href="' + esc(x.link_url) +
            '"' + (/^https?:/.test(x.link_url) ? ' target="_blank" rel="noopener"' : '') + '>' +
            esc(x.cta_label || 'Open') + '</a></p>' : '') + '</article>';
      }).join('');
    }
    var quote = $('#our-work blockquote');
    if (quote && d.testimonials && d.testimonials.length) {
      quote.innerHTML = d.testimonials.map(function (t) {
        return '<p style="font-size:1.15rem;line-height:1.6">“' + esc(t.quote) + '”</p>' +
          '<footer style="margin-top:12px"><strong>' + esc(t.name) + '</strong><br><span>' + esc(t.business) + '</span></footer>';
      }).join('<hr style="border-color:rgba(255,255,255,.15);margin:18px 0">');
    }

    var pkgGrid = $('#packages .grid.g2');
    if (pkgGrid && websitePkgs.length) pkgGrid.innerHTML = websitePkgs.map(packageCard).join('');
    var monGrid = $('#packages .grid.g3');
    if (monGrid && monthlyPkgs.length) monGrid.innerHTML = monthlyPkgs.map(monthlyCard).join('');

    var founders = $('#founders .grid');
    if (founders && d.founders && d.founders.length) {
      // Keep the real founder photos already on the page, in order.
      var photos = $$('#founders .founder-photo').map(function (img) { return img.getAttribute('src'); });
      founders.innerHTML = d.founders.map(function (f, i) {
        var src = f.photo_url || photos[i] || '';
        src = src.replace('/founder-ashok.jpg?v=2','/founder-ashok.jpg?v=3').replace('/founder-jhansi.jpg?v=2','/founder-jhansi.jpg?v=3');
        if (src === '/founder-ashok.jpg' || src === '/founder-jhansi.jpg') src += '?v=3';
        return '<article class="card founder tilt reveal in">' +
          (src ? '<img class="founder-photo" src="' + esc(src) + '" alt="' + esc(f.name) + ', ' + esc(f.role) +
            ' of AJ Innovate Solutions" loading="lazy" width="680" height="850">' : '') +
          '<h3>' + esc(f.name) + '</h3><p class="role">' + esc(f.role) + '</p>' +
          '<p style="margin-top:10px">' + esc(f.bio) + '</p></article>';
      }).join('');
    }

    var faq = $('#faq .faq');
    if (faq && d.faqs && d.faqs.length) {
      faq.innerHTML = d.faqs.map(function (f) {
        return '<details><summary>' + esc(f.question) + '</summary><p>' + esc(f.answer) + '</p></details>';
      }).join('');
    }

    // Instant Quote prices from packages
    if (window.AJ_PKGS && pkgs.length) {
      var bySlug = {};
      pkgs.forEach(function (p) { bySlug[p.slug] = p; });
      Object.keys(window.AJ_PKGS).forEach(function (k) {
        if (bySlug[k]) {
          window.AJ_PKGS[k].price = Number(bySlug[k].price);
          if (bySlug[k].care_price) window.AJ_PKGS[k].care = Number(bySlug[k].care_price);
          window.AJ_PKGS[k].label = bySlug[k].name;
        }
      });
      if (bySlug['digital-marketing']) window.AJ_MONTHLY_EACH = Number(bySlug['digital-marketing'].price);
      if (bySlug['growth-combo']) window.AJ_MONTHLY_COMBO = Number(bySlug['growth-combo'].price);
      var sel = document.getElementById('quote-package');
      if (sel) Array.from(sel.options).forEach(function (o) {
        if (bySlug[o.value]) o.textContent = bySlug[o.value].name + ' — ' + inr(bySlug[o.value].price) +
          (o.value === 'enterprise' ? ' onwards' : '');
      });
      if (typeof window.AJ_UPDATE_QUOTE === 'function') window.AJ_UPDATE_QUOTE();
    }

    // Blog index
    var blogGrid = $('#dyn-blog-grid');
    if (blogGrid && d.blog_posts && d.blog_posts.length) {
      blogGrid.innerHTML = d.blog_posts.map(function (b) {
        return '<div class="card"><p class="meta">' + esc(b.category || 'Guide') + '</p><h3>' +
          '<a href="/blog/' + esc(b.slug) + '" style="color:#fff;text-decoration:none">' + esc(b.title) + '</a></h3><p>' +
          esc(b.excerpt) + '</p><p style="margin-top:12px"><a href="/blog/' + esc(b.slug) + '">Read article →</a></p></div>';
      }).join('');
    }

    // Service pages: price badges/cards by slug
    $$('[data-dyn-price]').forEach(function (el) {
      var p = pkgs.find(function (x) { return x.slug === el.getAttribute('data-dyn-price'); });
      if (p) el.textContent = (el.getAttribute('data-dyn-prefix') || '') + inr(p.price) + (p.price_suffix || '');
    });
    $$('[data-dyn-price-title]').forEach(function (el) {
      var p = pkgs.find(function (x) { return x.slug === el.getAttribute('data-dyn-price-title'); });
      if (p) el.textContent = p.name + ' — ' + inr(p.price) + (p.price_suffix || '');
    });

    // Customer app (/app)
    var appSvc = $('#services .grid');
    if (appSvc && location.pathname.replace(/\/$/, '') === '/app' && d.services && d.services.length) {
      appSvc.innerHTML = d.services.map(function (x) {
        return '<div class="card"><h3>' + esc(x.title) + '</h3><p>' + esc(x.description) + '</p>' +
          (x.link_url ? '<a href="' + esc(x.link_url) + '">View service →</a>' : '') + '</div>';
      }).join('');
    }
    var appPrices = $('#prices .grid');
    if (appPrices && pkgs.length) {
      appPrices.innerHTML = pkgs.map(function (p) {
        return '<div class="card"><h3>' + esc(p.name) + '</h3><div class="price">' + inr(p.price) +
          (p.price_suffix ? '<span style="font-size:15px">' + esc(p.price_suffix) + '</span>' : '') + '</div><p>' +
          esc((p.features || []).slice(0, 2).join(' · ')) +
          (p.care_price ? ' · Care ' + inr(p.care_price) + '/year' : '') + '</p></div>';
      }).join('');
    }
    document.documentElement.setAttribute('data-dynamic-content', 'loaded');
  }

  fetch('/api/content', { headers: { 'Accept': 'application/json' } })
    .then(function (r) { if (!r.ok) throw new Error('content unavailable'); return r.json(); })
    .then(function (d) { if (d && d.ok) render(d); })
    .catch(function () { /* fallback: built-in page content stays */ });
})();
