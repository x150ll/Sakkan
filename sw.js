/* الهيكل: الشبكة أولاً لتصل التحديثات. الأصوات والخطوط: من الذاكرة أولاً */
const SHELL = 'sakan-shell-v5';
const FILES = ['./', 'index.html', 'style.css', 'fonts.css', 'manifest.json', 'js/app.js', 'js/audio.js', 'js/scenes.js', 'js/window-scene.js', 'icons/192.png', 'icons/512.png', 'fonts/el-messiri-arabic-500-normal.woff2', 'fonts/el-messiri-arabic-700-normal.woff2', 'fonts/el-messiri-latin-500-normal.woff2', 'fonts/el-messiri-latin-700-normal.woff2', 'fonts/ibm-plex-sans-arabic-arabic-300-normal.woff2', 'fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2', 'fonts/ibm-plex-sans-arabic-arabic-500-normal.woff2', 'fonts/ibm-plex-sans-arabic-latin-300-normal.woff2', 'fonts/ibm-plex-sans-arabic-latin-400-normal.woff2', 'fonts/ibm-plex-sans-arabic-latin-500-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('sakan-shell') && n !== SHELL).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const keep = /\/(sounds|fonts)\//.test(url.pathname);
  const store = keep ? (url.pathname.includes('/sounds/') ? 'sakan-sounds' : SHELL) : SHELL;
  const network = () => fetch(e.request).then(r => {
    if (r.status === 200) { const copy = r.clone(); e.waitUntil(caches.open(store).then(c => c.put(e.request, copy))); }
    return r;
  });
  e.respondWith(keep
    ? caches.match(e.request).then(hit => hit || network())
    : network().catch(() => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || caches.match('index.html'))));
});
