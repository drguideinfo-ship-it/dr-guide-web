/* Dr Guide service worker (Update 17; Update 24: a slow connection no longer makes the app wait; Update 25: alerts on the phone; Update 26: lead alerts for the sales team)
   What it does:
   - keeps a copy of the app files (the "shell") so the app opens even with a bad or no connection
   - asks the internet first for the newest file. If the internet does not answer within 1.5 seconds (a slow or weak connection),
     the saved copy opens the app at once, and the new file is saved in the background for the next time.
     So an old version can never get stuck: with a normal connection it is always the newest one, and a new version of this file replaces the whole saved set.
   - Update 25: when the server sends an alert (a new LBS notification), it shows it on the phone; a tap opens the "LBS Notifications" page.
   - Update 26: for the sales team, an alert about a new lead (or "not called in 15 minutes") is shown the same way; a tap opens the Leads of the app.
   What it never does:
   - it never touches anything that is not on this same website: Supabase (login, database, files, payments), fonts, anything else.
     The only outside file it keeps is the Supabase JavaScript library (a fixed, versioned script), so the app can start offline.
   - it never saves login, API, function or storage calls, requests that carry a login token, or any request that is not a plain GET
   All paths here are relative, so nothing breaks when the website address (domain) changes. */
const VERSION='dg-1.0';
const CACHE = 'dg-shell-' + VERSION;
const HOME = new URL('./', self.registration.scope).href;

/* every file the app needs to start. A file that is missing on the site is skipped, it does not stop the install. */
const SHELL = ['./', 'manifest.json', 'config.js', 'px.js', 'landing.js', 'app8.js', 'pwa.js',
  'admin.js', 'admin2.js', 'admin3.js', 'admin4.js', 'admin5.js', 'admin6.js', 'admin7.js', 'admin8.js', 'admin9.js',
  'admin10.js', 'admin11.js', 'admin12.js', 'admin13.js', 'admin14.js', 'admin15.js', 'admin16.js', 'admin17.js', 'admin18.js', 'admin19.js', 'admin21.js', 'hr1.js', 'hr2.js', 'hr3.js', 'hr4.js', 'hr5.js', 'hr6.js', 'hr7.js', 'hr8.js', 'hr9.js', 'hr10.js', 'hr11.js', 
  'icon.svg', 'logo.svg', 'logo-dark.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

/* the Supabase JavaScript library on the CDN: a fixed, versioned script file (not the Supabase service itself) */
const LIB = /^https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js@\d+\.\d+\.\d+\/dist\/umd\/supabase\.min\.js$/;

/* same-site paths that are never saved (login, database, functions, storage) */
const NEVER = /^\/(rest|auth|functions|storage|realtime|api|test-login|test-storage)(\/|$)/i;
const STATIC = /^\/(guides|lbs-cutoff)(\/|$)/i;                  // the guide and cutoff pages are separate web pages (made for Google): never answer them with the app's home page

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.allSettled(SHELL.map(async u => {
      const r = await fetch(new Request(u, { cache: 'reload' }));
      if (r.ok && !r.redirected) await c.put(new Request(u), r);
    }));
    try {                                     // keep the library file named in index.html
      const html = await (await fetch(new Request('./', { cache: 'reload' }))).text();
      const m = html.match(/https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js@\d+\.\d+\.\d+\/dist\/umd\/supabase\.min\.js/);
      if (m) await c.put(m[0], await fetch(m[0], { mode: 'no-cors' }));
    } catch (err) { /* offline start will then need one online visit first */ }
    await self.skipWaiting();                 // a new version takes over at once
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('dg-shell-') && k !== CACHE).map(k => caches.delete(k)));   // old versions are removed
    await self.clients.claim();
  })());
});

self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  if (LIB.test(r.url)) { e.respondWith(cacheFirst(r)); return; }
  const u = new URL(r.url);
  if (u.origin !== self.location.origin) return;                  // Supabase and everything else outside: not touched
  if (NEVER.test(u.pathname)) return;                              // login / API / functions / storage: not touched
  if (STATIC.test(u.pathname)) return;                             // guides and cutoff pages: not touched
  if (r.headers.has('authorization') || r.headers.has('range')) return;
  e.respondWith(networkFirst(r));
});

const SLOW = 1500;                                                   // milliseconds to wait for the internet before using the saved copy
async function networkFirst(req) {
  const c = await caches.open(CACHE);
  const net = fetch(req).then(res => {
    if (res && res.ok && res.type === 'basic' && !res.redirected) c.put(req, res.clone()).catch(() => {});
    return res;
  });
  const saved = async () => (await c.match(req, { ignoreSearch: true })) || (req.mode === 'navigate' ? await c.match(HOME) : null);
  try {
    // the saved copy wins only if the internet is slower than SLOW; the download keeps going and refreshes the copy
    const hit = await Promise.race([net, new Promise(ok => setTimeout(() => ok(null), SLOW))]);
    if (hit) return hit;
    const old = await saved();
    if (old) { net.catch(() => {}); return old; }
    return await net;
  } catch (err) {
    const old = await saved();
    if (old) return old;
    throw err;
  }
}

async function cacheFirst(req) {
  const c = await caches.open(CACHE);
  const hit = await c.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone()).catch(() => {});
  return res;
}

/* ---- alerts on the phone (Update 25: LBS news; Update 26: new leads for the sales team). Every message is shown, as browsers require. ----
   A lead alert has k:'lead'. A red one (not called in 15 minutes) stays on the screen until it is tapped. */
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { try { d = { b: e.data.text() }; } catch (x) { d = {}; } }
  const lead = d.k === 'lead', hr = d.k === 'hr';
  const title = String(d.t || (lead ? 'New lead' : hr ? 'Dr Guide' : 'LBS Notification')).slice(0, 120);
  const body = String(d.b || (lead || hr ? 'Open the app' : 'Tap to read')).slice(0, 200);
  const opt = {
    body, icon: 'icon-192.png', badge: 'icon-192.png', lang: 'en',
    tag: (lead ? 'lead-' : hr ? 'hr-' : 'lbs-') + String(d.id || 'new').slice(0, 40), data: { go: lead ? 'leads' : hr ? 'hr' : 'lbs-notices', g: hr ? String(d.g || 'att').slice(0, 3) : '' }
  };
  if (lead) { opt.renotify = true; opt.vibrate = d.r ? [300, 120, 300, 120, 300] : [200, 100, 200]; if (d.r) opt.requireInteraction = true; }
  e.waitUntil(self.registration.showNotification(title, opt));
});

/* a tap on the alert: an open window of the app is brought to the front and shows the page; if the app is closed it is opened on that page */
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const nd = (e.notification && e.notification.data) || {};
  const g = /^(att|lv|sal|inc)$/.test(nd.g || '') ? nd.g : 'att';
  const go = nd.go === 'leads' ? 'leads' : nd.go === 'hr' ? 'hr' : 'lbs-notices';
  e.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of list) {
      if (c.url.startsWith(self.registration.scope)) {
        let sent = false;
        try { c.postMessage(go === 'hr' ? { go, g } : { go }); sent = true; } catch (err) { /* try the next window */ }
        try { await c.focus(); } catch (err) { /* the window could not be brought to the front; the page still changes */ }
        if (sent) return;
      }
    }
    await self.clients.openWindow(new URL('./#' + (go === 'hr' ? 'hr-' + g : go), self.registration.scope).href);
  })());
});
