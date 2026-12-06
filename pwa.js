/* Update 17: install the app on the phone (PWA)
   - starts the service worker (sw.js), which lets the app open without a good connection and keeps itself up to date
   - Android / Chrome: a small "Install" bar that uses the phone's own install window
   - iPhone / iPad: a small bar with the steps "Share, then Add to Home Screen" (Safari has no install window)
   - a small notice when a newer version of the app has been loaded: "Update"
   Nothing here touches the login, the database or any payment. All paths are relative, so a new domain works without a change. */
(function () {
  'use strict';
  var KEY = 'acz_pwa_off', DAYS = 14, DELAY = 4000;
  var ls = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var ua = navigator.userAgent || '';
  var isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var inApp = /Instagram|FBAN|FBAV|FB_IAB|WhatsApp|Snapchat|Line\/|MicroMessenger|Telegram/i.test(ua);   /* in-app browsers cannot install an app */
  var deferred = null, shown = false;

  function standalone() {
    try {
      return (window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches)) || window.navigator.standalone === true;
    } catch (e) { return false; }
  }
  function dismissed() { var t = +ls.get(KEY); return !!t && Date.now() - t < DAYS * 86400000; }
  function snooze() { ls.set(KEY, String(Date.now())); }

  /* ---------- look ---------- */
  function css() {
    if (document.getElementById('pw-css')) return;
    var s = document.createElement('style'); s.id = 'pw-css';
    s.textContent =
      '.pw-bar{position:fixed;left:10px;right:10px;bottom:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:8000;max-width:520px;margin:0 auto;background:#230E47;color:#fff;border-radius:14px;padding:12px 14px;box-shadow:0 8px 28px rgba(0,0,0,.3);display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-size:14px;line-height:1.4}' +
      '.pw-bar img{width:40px;height:40px;border-radius:9px;flex:none}' +
      '.pw-bar .pw-t{flex:1;min-width:150px}.pw-bar b{display:block;font-size:15px}.pw-bar span{color:rgba(255,255,255,.78)}' +
      '.pw-bar button{padding:9px 14px;font-size:14px}.pw-bar .pw-x{background:transparent;color:rgba(255,255,255,.8);padding:9px 8px}' +
      '.pw-bar ol{flex-basis:100%;margin:2px 0 0;padding-left:20px;color:rgba(255,255,255,.9)}.pw-bar li{margin:4px 0}' +
      '.pw-bar svg{vertical-align:-4px}';
    document.head.appendChild(s);
  }
  function bar(id, html) {
    css();
    var old = document.getElementById(id); if (old) old.remove();
    var d = document.createElement('div'); d.id = id; d.className = 'pw-bar'; d.setAttribute('role', 'region'); d.innerHTML = html;
    document.body.appendChild(d); return d;
  }
  function hide() { var d = document.getElementById('pw-bar'); if (d) d.remove(); shown = false; }
  var SHARE = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22C7D6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8"/></svg>';

  /* ---------- install bar ---------- */
  function showAndroid() {
    var d = bar('pw-bar', '<img src="icon-192.png" alt=""><div class="pw-t"><b>Install Dr Guide</b><span>Open it like an app from your home screen.</span></div><button class="a" id="pw-go" type="button">Install</button><button class="pw-x" id="pw-no" type="button" aria-label="Not now">Not now</button>');
    d.setAttribute('aria-label', 'Install the app'); shown = true;
    document.getElementById('pw-no').onclick = function () { snooze(); hide(); };
    document.getElementById('pw-go').onclick = function () {
      var e = deferred; if (!e) { hide(); return; }
      deferred = null; hide();
      try {
        e.prompt();
        Promise.resolve(e.userChoice).then(function (c) { if (!c || c.outcome !== 'accepted') snooze(); }).catch(function () {});
      } catch (x) { snooze(); }
    };
  }
  function showIOS() {
    if (inApp) {
      var d0 = bar('pw-bar', '<img src="icon-192.png" alt=""><div class="pw-t"><b>Install Dr Guide</b><span>Open this page in Safari first, then use Share and Add to Home Screen.</span></div><button class="pw-x" id="pw-no" type="button" aria-label="Close">Close</button>');
      d0.setAttribute('aria-label', 'Install the app'); shown = true;
      document.getElementById('pw-no').onclick = function () { snooze(); hide(); };
      return;
    }
    var d = bar('pw-bar', '<img src="icon-192.png" alt=""><div class="pw-t"><b>Install Dr Guide</b><span>Add it to your iPhone home screen.</span></div><button class="a" id="pw-go" type="button">How</button><button class="pw-x" id="pw-no" type="button" aria-label="Not now">Not now</button>');
    d.setAttribute('aria-label', 'Install the app'); shown = true;
    document.getElementById('pw-no').onclick = function () { snooze(); hide(); };
    document.getElementById('pw-go').onclick = function () {
      this.remove();
      var ol = document.createElement('ol'); ol.id = 'pw-steps';
      ol.innerHTML = '<li>Tap the Share button ' + SHARE + ' (at the bottom or top of Safari).</li><li>Scroll down and tap <b style="display:inline">Add to Home Screen</b>.</li><li>Tap <b style="display:inline">Add</b>. The app is on your home screen.</li>';
      d.appendChild(ol);
    };
  }
  /* wait until nothing else is on the screen (for example the welcome pop-up), then show the bar */
  function whenFree(fn, tries) {
    if (shown || standalone() || dismissed()) return;
    if (document.visibilityState === 'visible' && !document.getElementById('wl-ov')) { fn(); return; }
    if (tries > 0) setTimeout(function () { whenFree(fn, tries - 1); }, 1500);
  }
  function plan(fn) { setTimeout(function () { whenFree(fn, 40); }, DELAY); }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e;
    if (!standalone() && !dismissed()) plan(showAndroid);
  });
  window.addEventListener('appinstalled', function () { deferred = null; snooze(); hide(); });
  if (isIOS && !standalone() && !dismissed()) {
    var go = function () { plan(showIOS); };
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
  }

  /* ---------- service worker and the "new version" notice ---------- */
  function showUpdate() {
    var d = bar('pw-up', '<img src="icon-192.png" alt=""><div class="pw-t"><b>A new version is ready</b><span>Update to get the latest changes.</span></div><button class="a" id="pw-ug" type="button">Update</button><button class="pw-x" id="pw-un" type="button" aria-label="Later">Later</button>');
    d.setAttribute('aria-label', 'New version');
    d.style.bottom = shown ? '96px' : '';
    document.getElementById('pw-un').onclick = function () { d.remove(); };
    document.getElementById('pw-ug').onclick = function () { location.reload(); };
  }
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (hadController) showUpdate(); else hadController = true;
    });
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js', { scope: './', updateViaCache: 'none' }).then(function (reg) {
        var check = function () { try { reg.update().catch(function () {}); } catch (e) {} };
        document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') check(); });
        setInterval(check, 3600000);
      }).catch(function (e) { console.warn('The app could not be prepared for offline use', e); });
    });
  }
})();
