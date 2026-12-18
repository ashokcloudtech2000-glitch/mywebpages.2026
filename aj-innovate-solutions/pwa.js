(function () {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  }
  var deferred = null;
  var banner = document.getElementById('pwa-install');
  var btn = document.getElementById('pwa-install-btn');
  var close = document.getElementById('pwa-install-close');
  var note = document.getElementById('pwa-install-note');
  var standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
  function show() { if (banner && !standalone && !sessionStorage.getItem('aj_pwa_dismissed')) banner.classList.add('show'); }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; show(); });
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (isIOS && !standalone && note) { note.textContent = 'iPhone: tap Share, then Add to Home Screen.'; setTimeout(show, 2500); }
  if (btn) btn.addEventListener('click', async function () {
    if (deferred) { deferred.prompt(); await deferred.userChoice; deferred = null; if (banner) banner.classList.remove('show'); }
    else if (isIOS && note) note.textContent = 'Tap the Share button below, then Add to Home Screen.';
    else if (note) note.textContent = 'Open browser menu and tap Install app / Add to Home Screen.';
  });
  if (close) close.addEventListener('click', function () { banner.classList.remove('show'); sessionStorage.setItem('aj_pwa_dismissed', '1'); });
  window.addEventListener('appinstalled', function () { if (banner) banner.classList.remove('show'); });
})();
