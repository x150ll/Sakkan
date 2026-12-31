const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem('sakan-' + k)) ?? d; } catch (e) { return d; } },
  set: (k, v) => { try { localStorage.setItem('sakan-' + k, JSON.stringify(v)); } catch (e) {} }
};

/* ---------- الأيقونات ---------- */
const P = d => `<path d="${d}"/>`;
const C = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
const drops = P('M7 15l-1.5 4M12 16l-1.5 4M17 15l-1.5 4');
const cloud = P('M7 13a4 4 0 0 1 0-8 5.500 5.500 0 0 1 10.500 1.500A3.300 3.300 0 0 1 17 13z');
const ICONS = {
  info: C(12, 12, 9) + P('M12 11v6M12 7.500v.1'), expand: P('M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5'),
  mix: P('M6 4v6M6 14v6M12 4v2M12 10v10M18 4v10M18 18v2') + C(6, 12, 2) + C(12, 8, 2) + C(18, 16, 2),
  grid: P('M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'), moon: P('M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z'),
  dots: C(5, 12, 1.4) + C(12, 12, 1.4) + C(19, 12, 1.4), breath: C(12, 12, 3) + C(12, 12, 9), chart: P('M4 20h16M7 17v-5M12 17V6M17 17v-8'),
  down: P('M12 4v11M7 11l5 5 5-5M5 20h14'), play: P('M8 5.500l11 6.500-11 6.500z'), pause: P('M7 5h3.500v14H7zM13.500 5H17v14h-3.500z'),
  window: P('M5 21V9a7 7 0 0 1 14 0v12zM12 2.500V21M5 13h14'), sea: P('M3 15c3-3 6 3 9 0s6 3 9 0M3 20c3-3 6 3 9 0s6 3 9 0') + C(16, 7, 3.500),
  desert: P('M12 3c1 4 5 5 5 9a5 5 0 0 1-10 0c0-3 3-4 5-9zM5 21l14-3M5 18l14 3'), marsh: P('M6 21V8M12 21V4M18 21v-9M6 8c-1-2 0-4 0-4s1 2 0 4zM12 8c-1-2 0-4 0-4s1 2 0 4zM3 21h18'),
  rain: cloud + drops, heavy: cloud + P('M6 15l-2 6M10 15l-2 6M14 15l-2 6M18 15l-2 6'), thunder: cloud + P('M12.500 14l-3 4h4l-2 4'),
  wind: P('M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h7'), desertwind: P('M3 7h10a2.500 2.500 0 1 0-2.500-2.500M3 11h15M2 20c4-6 9-6 13-2 2-2 4-2 7 0'),
  waves: P('M3 9c3-3 6 3 9 0s6 3 9 0M3 15c3-3 6 3 9 0s6 3 9 0'), river: P('M8 3c-4 6 6 8 0 18M16 3c-4 6 6 8 0 18'),
  droplets: P('M9 4c3 4 5 6.500 5 9a5 5 0 0 1-10 0c0-2.500 2-5 5-9zM17 3c2 2.500 3 4 3 5.500a3 3 0 0 1-6 0'),
  fire: P('M12 3c1 5 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 1 2 2 2 2 2s0-4 1-7z'), reeds: P('M7 21c0-7-1-11-3-13M12 21V6M17 21c0-7 1-11 3-13M12 9V3'),
  birds: P('M3 10c3-3 6-2 8 1 2-3 5-4 8-1M9 17c2-2 3-1 4 .5 1-1.500 2-2.500 4-.5'), gulls: P('M2 9q5-6 10 1q5-7 10-1M7 17q2.500-3 5 0q2.500-3 5 0'),
  frogs: C(8, 8, 3) + C(16, 8, 3) + P('M4 13c0 4 3 7 8 7s8-3 8-7M9 15q3 2 6 0'), crickets: P('M7 15c0-4 3-7 7-7s5 2 5 4-2 4-5 4H7zM9 16l-3 4M13 16l1 4M16 9l3-6M14 8l-1-5'),
  owl: P('M6 6l2 2h8l2-2v8a6 6 0 0 1-12 0z') + C(9.500, 12, 1.8) + C(14.500, 12, 1.8), wolf: P('M5 3l4 5h6l4-5v9l-7 9-7-9zM10 14h.1M14 14h.1'),
  cafe: P('M5 9h11v5a5.500 5.500 0 0 1-11 0zM16 10h2a2.500 2.500 0 0 1 0 5h-2M8 3v3M12 3v3'), library: P('M5 4v16M9 4v16M13 5l4 15M3 20h18'),
  train: P('M6 4h12v12H6zM6 10h12M8 20l2-4M16 20l-2-4') + C(9, 13, .6) + C(15, 13, .6), bowl: P('M3 12h18c-1 5-4 8-9 8s-8-3-9-8zM9 8q3-3 6 0M7 5q5-4 10 0'),
  chimes: P('M4 5h16M7 5v10M12 5v14M17 5v8M12 2v3'), white: P('M3 12h2l1-5 2 10 2-12 2 14 2-12 2 10 2-7 1 2h2'),
  pink: P('M3 12q2-9 4 0t4 0 4 0 3 0 3 0'), brown: P('M3 14c3-10 6-10 9 0s6 6 9-2')
};
const svg = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
$$('[data-icon]').forEach(b => b.insertAdjacentHTML('afterbegin', svg(b.dataset.icon)));

/* ---------- الأصوات ---------- */
const L = (id, name, extra = {}) => ({ id, name, file: id, ...extra });
const SOUNDS = Object.fromEntries([
  L('rain', 'المطر', { level: .12, rev: .1 }), L('heavy', 'مطر غزير', { level: .11 }), L('window', 'على النافذة', { level: .085, rev: .15 }),
  L('thunder', 'الرعد', { event: [14, 40], delay: [.8, 2.8], rev: .5, far: 9 }), L('wind', 'الريح', { level: .075, sway: .4 }),
  L('fire', 'النار', { level: .085, rev: .1 }), L('waves', 'أمواج البحر', { level: .11, rev: .2 }), L('gulls', 'النوارس', { event: [8, 25], rev: .55, far: 9 }),
  L('desertwind', 'ريح الصحراء', { level: .06, sway: .6, rev: .25 }), L('crickets', 'صرار الليل', { level: .045, rev: .15 }),
  L('owl', 'البوم', { event: [15, 40], rev: .6, far: 8 }), L('wolf', 'ذئب بعيد', { event: [30, 75], rev: .8, far: 12 }),
  L('river', 'جريان الماء', { level: .065, rev: .2 }), L('birds', 'طيور الفجر', { level: .075, rev: .35, sway: .25 }),
  L('frogs', 'الضفادع', { event: [6, 18], rev: .4 }), L('reeds', 'ريح في القصب', { level: .06, sway: .35 }),
  L('droplets', 'قطرات ماء', { level: .05, rev: .6 }), L('bowl', 'وعاء غناء', { event: [7, 16], rev: .8, far: 4 }),
  L('chimes', 'أجراس الريح', { level: .05, rev: .5, sway: .3 }), L('cafe', 'مقهى', { level: .07, rev: .2 }),
  L('library', 'مكتبة', { level: .055, rev: .2 }), L('train', 'داخل قطار', { level: .09 }),
  { id: 'white', name: 'ضجيج أبيض', synth: 'white', level: .05 }, { id: 'pink', name: 'ضجيج وردي', synth: 'pink', level: .07 },
  { id: 'brown', name: 'ضجيج بني', synth: 'brown', level: .1 }
].map(s => [s.id, s]));
const GROUPS = [
  ['ماء ومطر', ['rain', 'heavy', 'window', 'waves', 'river', 'droplets']],
  ['ريح ونار', ['thunder', 'wind', 'desertwind', 'reeds', 'fire']],
  ['كائنات', ['birds', 'gulls', 'frogs', 'crickets', 'owl', 'wolf']],
  ['أماكن ورنين', ['cafe', 'library', 'train', 'bowl', 'chimes']],
  ['ضجيج ملون', ['white', 'pink', 'brown']]
];

/* ---------- العوالم ---------- */
const WORLDS = {
  window: { name: 'النافذة', title: 'نافذة ماطرة', room: { seconds: 1.8, decay: 4, damp: .9 }, hint: 'امسح الزجاج بإصبعك',
    mix: { rain: 55, window: 45, wind: 15, thunder: 30, fire: 20 },
    presets: { 'مطر هادئ': [55, 45, 15, 10, 0], 'ليلة عاصفة': [90, 70, 70, 80, 0], 'دفء الموقد': [45, 35, 10, 15, 70] } },
  sea: { name: 'البحر', title: 'بحر تحت القمر', room: { seconds: 3, decay: 3, damp: .7 }, hint: 'المس الماء', react: 'waves',
    mix: { waves: 75, wind: 15, gulls: 15 }, presets: { 'ليل ساكن': [65, 0, 0], 'موج وريح': [85, 45, 10], 'مع النوارس': [70, 10, 55] } },
  desert: { name: 'الصحراء', title: 'نار في الصحراء', room: { seconds: 4, decay: 5, damp: .8 }, hint: 'المس الشاشة لتطلق الشرر', react: 'fire',
    mix: { fire: 65, desertwind: 30, crickets: 30, owl: 30, wolf: 15 }, presets: { 'سمر': [70, 15, 40, 20, 0], 'ليل البادية': [40, 60, 20, 30, 40], 'النار وحدها': [80, 0, 0, 0, 0] } },
  marsh: { name: 'الأهوار', title: 'فجر الأهوار', room: { seconds: 2.4, decay: 3.5, damp: .75 }, hint: 'المس الماء', wind: 'reeds',
    mix: { river: 35, birds: 50, frogs: 35, reeds: 35, droplets: 15 }, presets: { 'أول الضوء': [30, 60, 20, 30, 10], 'ماء وقصب': [60, 15, 10, 60, 30], 'مع الضفادع': [35, 30, 75, 25, 20] } }
};

const saved = store.get('v2', {});
let world = WORLDS[saved.world] ? saved.world : 'window';
const mixes = {};
for (const [k, w] of Object.entries(WORLDS)) {
  mixes[k] = { ...w.mix };
  for (const [id, v] of Object.entries(saved.mixes?.[k] || {})) if (SOUNDS[id] && Number.isFinite(v)) mixes[k][id] = v;
}
const fx = { tone: 75, width: 60, space: 50, ...saved.fx };
const save = () => store.set('v2', { world, mixes, fx });
const mix = () => mixes[world];

/* ---------- تطبيق المزيج على المحرك ---------- */
let loadingCount = 0;
async function apply() {
  if (!Sound.playing) return;
  const want = mix();
  Sound.ids().forEach(id => { if (!(id in want)) Sound.remove(id); });
  loadingCount++; status();
  const results = await Promise.allSettled(Object.entries(want).map(([id, v]) => Sound.add(SOUNDS[id], v)));
  loadingCount--;
  status(results.some(r => r.status === 'rejected') ? 'تعذّر تحميل بعض الأصوات' : '');
}

/* ---------- التشغيل والمؤقت ---------- */
let minutes = 45, endAt = 0, note = '';
function status(message) {
  if (message !== undefined) note = message;
  let text = note;
  if (Sound.playing) {
    if (loadingCount) text = 'يحمّل الأصوات…';
    else if (!note && !endAt) text = 'يعمل بلا مؤقت';
    else if (!note) text = `يتوقف بعد ${Math.ceil(Math.max(0, endAt - Date.now()) / 60000)} دقيقة`;
  }
  $('#status').textContent = text;
}
/* عنصر صامت يُبقي جلسة الوسائط حية فتظهر أزرار التحكم على شاشة القفل */
const keeper = new Audio();
keeper.loop = true;
{
  const rate = 8000, n = rate * 10, v = new DataView(new ArrayBuffer(44 + n));
  const str = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, 36 + n, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); str(36, 'data'); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
  keeper.src = URL.createObjectURL(new Blob([v.buffer], { type: 'audio/wav' }));
}
function media() {
  if (!('mediaSession' in navigator)) return;
  navigator.mediaSession.metadata = new MediaMetadata({ title: WORLDS[world].title, artist: 'سَكَن', artwork: [{ src: 'icons/512.png', sizes: '512x512', type: 'image/png' }] });
  navigator.mediaSession.playbackState = Sound.playing ? 'playing' : 'paused';
}
function arm() { endAt = minutes ? Date.now() + minutes * 60000 : 0; Sound.schedule(minutes * 60); }
function playIcon() {
  $('#play').innerHTML = svg(Sound.playing ? 'pause' : 'play');
  $('#play').setAttribute('aria-label', Sound.playing ? 'إيقاف' : 'تشغيل');
}
async function setPlaying(on) {
  note = '';
  if (on) keeper.play().catch(() => {}); else keeper.pause();
  await Sound.play(on);
  playIcon();
  if (on) { Sound.setRoom(WORLDS[world].room); arm(); apply(); poke(); }
  media(); status();
}
$('#play').onclick = () => setPlaying(!Sound.playing);
if ('mediaSession' in navigator) {
  const step = d => { const k = Object.keys(WORLDS); go(k[(k.indexOf(world) + d + k.length) % k.length]); };
  for (const [a, f] of [['play', () => setPlaying(true)], ['pause', () => setPlaying(false)], ['nexttrack', () => step(1)], ['previoustrack', () => step(-1)]]) {
    try { navigator.mediaSession.setActionHandler(a, f); } catch (e) {}
  }
}
let flashAt = -1e9;
function onEvent(id) { if (id === 'thunder') flashAt = performance.now(); }
setInterval(() => {
  if (!Sound.playing) return;
  Sound.update(onEvent);
  if (endAt && Date.now() >= endAt) {
    setPlaying(false).then(() => status('انتهى المؤقت، نوماً هادئاً'));
    document.body.classList.remove('quiet');
    return;
  }
  status();
}, 500);

/* ---------- الخلاط ---------- */
function slider(container, id, name, value, onInput, icon) {
  container.insertAdjacentHTML('beforeend', `<label class="slide" style="--v:${value}%"><input type="range" id="${id}" min="0" max="100" value="${value}" aria-label="${name}"><span>${icon ? svg(icon) : ''}${name}</span><output>${value}</output></label>`);
  $('#' + id).oninput = e => { const v = +e.target.value, l = e.target.parentNode; l.style.setProperty('--v', v + '%'); l.querySelector('output').textContent = v; onInput(v); };
}
function chip(container, text, pressed, onClick) {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = text; b.setAttribute('aria-pressed', pressed); b.onclick = () => onClick(b);
  container.append(b);
  return b;
}
function buildMixer() {
  const box = $('#sliders'), presets = $('#presets');
  box.innerHTML = ''; presets.innerHTML = '';
  for (const [id, v] of Object.entries(mix())) {
    slider(box, 's-' + id, SOUNDS[id].name, v, x => { mix()[id] = x; if (Sound.playing) Sound.setVolume(id, x); save(); }, id);
  }
  const base = Object.keys(WORLDS[world].mix);
  for (const [name, values] of Object.entries(WORLDS[world].presets)) {
    chip(presets, name, false, b => {
      mixes[world] = Object.fromEntries(base.map((id, i) => [id, values[i]]));
      buildMixer(); buildLibrary(); apply(); save();
      $$('#presets button').forEach(o => o.setAttribute('aria-pressed', o.textContent === name));
      if (name === 'ليلة عاصفة') setTimeout(() => { if (Sound.trigger('thunder', 1.5)) onEvent('thunder'); }, 800);
    });
  }
}
function buildLibrary() {
  const box = $('#library');
  box.innerHTML = '';
  for (const [group, ids] of GROUPS) {
    box.insertAdjacentHTML('beforeend', `<h3>${group}</h3><div class="tiles"></div>`);
    for (const id of ids) {
      const t = chip(box.lastElementChild, '', id in mix(), b => {
        if (id in mix()) delete mix()[id]; else mix()[id] = 45;
        b.setAttribute('aria-pressed', id in mix());
        buildMixer(); apply(); save();
      });
      t.className = 'tile';
      t.innerHTML = svg(id) + `<span>${SOUNDS[id].name}</span>`;
    }
  }
}
for (const [key, name, set] of [
  ['tone', 'صفاء النبرة', v => Sound.setTone(v / 100)],
  ['width', 'اتساع الستيريو', v => Sound.setWidth(.4 + v / 100 * 1.4)],
  ['space', 'صدى المكان', v => Sound.setSpace(v / 100)]
]) {
  slider($('#studio'), 'f-' + key, name, fx[key], v => { fx[key] = v; set(v); save(); });
  set(fx[key]);
}
for (const m of [15, 30, 45, 60, 0]) {
  chip($('#times'), m ? m + ' دقيقة' : 'بلا توقف', m === minutes, b => {
    minutes = m;
    $$('#times button').forEach(o => o.setAttribute('aria-pressed', o === b));
    if (Sound.playing) { arm(); status(''); }
  });
}

/* ---------- المختبر الشخصي ---------- */
let before = null;
function labSummary() {
  const rows = store.get('lab', []);
  const by = {};
  rows.forEach(r => (by[r.w] ||= []).push(r.d));
  $('#results').textContent = rows.length
    ? Object.entries(by).map(([w, d]) => `${WORLDS[w]?.name}: ${(d.reduce((a, b) => a + b, 0) / d.length).toFixed(1)} (${d.length} جلسة)`).join('، ')
    : 'لا توجد جلسات مقيّمة بعد.';
}
for (const when of ['before', 'after']) {
  for (let n = 1; n <= 5; n++) {
    chip($('#' + when), n, false, b => {
      $$(`#${when} button`).forEach(o => o.setAttribute('aria-pressed', o === b));
      if (when === 'before') { before = { n, w: world }; $$('#after button').forEach(o => o.setAttribute('aria-pressed', false)); $('#results').textContent = 'حُفظ. استمع، ثم قيّم هدوءك بعد الجلسة.'; return; }
      if (!before) { $('#results').textContent = 'قيّم هدوءك قبل الجلسة أولاً.'; return; }
      store.set('lab', [...store.get('lab', []), { w: before.w, d: n - before.n }].slice(-100));
      before = null; labSummary();
    });
  }
}
labSummary();

/* ---------- الواجهة ---------- */
function closeSheets() {
  $$('.sheet').forEach(s => s.hidden = true);
  $$('[data-sheet]').forEach(o => o.setAttribute('aria-pressed', false));
}
$$('[data-sheet]').forEach(b => b.onclick = () => {
  const sheet = $('#' + b.dataset.sheet), open = sheet.hidden;
  closeSheets(); sheet.hidden = !open; b.setAttribute('aria-pressed', open);
});
let breathTimer;
$('#breathBtn').onclick = () => {
  const el = $('#breath'), on = el.hidden;
  el.hidden = !on; $('#breathBtn').setAttribute('aria-pressed', on); clearTimeout(breathTimer);
  if (!on) return;
  closeSheets(); $('#hint').style.opacity = 0;
  const step = inhale => { el.firstElementChild.textContent = inhale ? 'شهيق' : 'زفير'; el.className = inhale ? 'in' : 'out'; breathTimer = setTimeout(() => step(!inhale), inhale ? 4000 : 6000); };
  el.className = ''; void el.offsetWidth; step(true);
};
let idle;
function poke() {
  document.body.classList.remove('quiet'); clearTimeout(idle);
  idle = setTimeout(() => { if (Sound.playing && !$$('.sheet').some(s => !s.hidden)) document.body.classList.add('quiet'); }, 12000);
}
['pointerdown', 'keydown', 'pointermove'].forEach(e => addEventListener(e, poke, { passive: true }));
$('#hide').onclick = e => { e.stopPropagation(); closeSheets(); clearTimeout(idle); setTimeout(() => document.body.classList.add('quiet'), 50); };

/* ---------- المشاهد ---------- */
const cv = $('#gl'), gl = cv.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
const fog = document.createElement('canvas'); fog.width = fog.height = 512;
const ink = fog.getContext('2d'); ink.fillStyle = '#000'; ink.fillRect(0, 0, 512, 512);
let fogDirty = true, last = null, tap = { x: 0, y: 0, at: -1e9 };
function touch(e) {
  if (world === 'window') {
    const x = e.clientX / innerWidth * 512, y = e.clientY / innerHeight * 512, rx = 30 * 512 / innerWidth, ry = 30 * 512 / innerHeight;
    const from = last || [x, y], n = Math.ceil(Math.hypot(x - from[0], y - from[1]) / 6) || 1;
    for (let i = 1; i <= n; i++) {
      ink.save(); ink.translate(from[0] + (x - from[0]) * i / n, from[1] + (y - from[1]) * i / n); ink.scale(rx, ry);
      const g = ink.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ink.fillStyle = g; ink.beginPath(); ink.arc(0, 0, 1, 0, 7); ink.fill(); ink.restore();
    }
    last = [x, y]; fogDirty = true;
  }
  $('#hint').style.opacity = 0;
}
cv.addEventListener('pointerdown', e => {
  last = null; cv.setPointerCapture(e.pointerId); closeSheets();
  const unit = Math.min(innerWidth, innerHeight * .8);
  tap = { x: (e.clientX - innerWidth / 2) / unit, y: (innerHeight / 2 - e.clientY) / unit, at: performance.now() };
  touch(e); Sound.drop();
});
cv.addEventListener('pointermove', e => { if (cv.hasPointerCapture(e.pointerId)) touch(e); });

let setScene = () => {};
if (gl) {
  const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
  const sources = { window: WINDOW_FS, sea: SEA_FS, desert: DESERT_FS, marsh: MARSH_FS };
  let programs = {}, textures = [], painted = '', scale = Math.min(devicePixelRatio || 1, 2), slow = 0, frames = 0, prev = 0, shown = world, time = 0;
  const program = name => {
    if (programs[name]) return programs[name];
    const p = gl.createProgram();
    gl.attachShader(p, shader(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(p, shader(gl.FRAGMENT_SHADER, sources[name]));
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(name, gl.getProgramInfoLog(p));
    const u = {};
    for (const n of ['R', 'T', 'A', 'B', 'TAP', 'RAIN', 'DROPS', 'WIND', 'FIRE', 'FLASH', 'FOG', 'SHARP', 'SOFT']) u[n] = gl.getUniformLocation(p, n);
    return programs[name] = { p, u };
  };
  const setup = () => {
    programs = {}; painted = ''; fogDirty = true;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    textures = [0, 1, 2].map(i => {
      gl.activeTexture(gl.TEXTURE0 + i);
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      return t;
    });
  };
  setup();
  cv.addEventListener('webglcontextlost', e => e.preventDefault());
  cv.addEventListener('webglcontextrestored', setup);
  setScene = name => { shown = name; tap.at = -1e9; };
  const draw = now => {
    requestAnimationFrame(draw);
    const dt = now - prev; prev = now;
    if (dt > 0 && dt < 200) {
      time = (time + dt / 1000 * (reduced ? .25 : 1)) % 3600;
      slow += dt;
      if (++frames === 90) { if (slow / 90 > 26 && scale > .6) scale *= .8; slow = frames = 0; }
    }
    const w = Math.round(cv.clientWidth * scale), h = Math.round(cv.clientHeight * scale);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    gl.viewport(0, 0, w, h);
    const { p, u } = program(shown);
    gl.useProgram(p);
    gl.uniform2f(u.R, w, h); gl.uniform1f(u.T, time);
    const f = (now - flashAt) / 1000;
    gl.uniform1f(u.FLASH, reduced || f < 0 || f > 1.2 ? 0 : (Math.exp(-f * 9) + .7 * Math.exp(-Math.pow((f - .28) * 14, 2))) * .8);
    const def = WORLDS[shown], m = mixes[shown];
    if (shown === 'window') {
      const key = cv.clientWidth + 'x' + cv.clientHeight;
      if (key !== painted) {
        painted = key;
        const k = Math.min(devicePixelRatio || 1, 2, 2048 / Math.max(cv.clientWidth, cv.clientHeight));
        const sharp = paintCity(Math.round(cv.clientWidth * k), Math.round(cv.clientHeight * k));
        [sharp, soften(sharp)].forEach((img, i) => { gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, textures[i + 1]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); });
      }
      if (frames % 20 === 0) { ink.fillStyle = 'rgba(0,0,0,.02)'; ink.fillRect(0, 0, 512, 512); fogDirty = true; }
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, textures[0]);
      if (fogDirty) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, fog); fogDirty = false; }
      gl.uniform1i(u.FOG, 0); gl.uniform1i(u.SHARP, 1); gl.uniform1i(u.SOFT, 2);
      gl.uniform1f(u.RAIN, (m.rain || 0) / 100); gl.uniform1f(u.DROPS, (m.window || 0) / 100);
      gl.uniform1f(u.WIND, (m.wind || 0) / 100); gl.uniform1f(u.FIRE, (m.fire || 0) / 100);
    } else {
      /* قبل التشغيل يتنفس المشهد بإيقاع هادئ */
      const idleWave = .35 + .3 * Math.sin(time * .7);
      gl.uniform1f(u.A, def.react && Sound.playing ? Sound.level(def.react) : idleWave);
      gl.uniform1f(u.B, def.wind ? (m[def.wind] || 0) / 100 : 0);
      gl.uniform3f(u.TAP, tap.x, tap.y, (now - tap.at) / 1000);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  requestAnimationFrame(draw);
}

/* ---------- التنقل بين العوالم ---------- */
function show(name) {
  world = name;
  document.body.className = document.body.className.replace(/\bw-\w+/g, '').trim();
  document.body.classList.add('w-' + name);
  $('#subtitle').textContent = WORLDS[name].title;
  $('#hint').textContent = WORLDS[name].hint; $('#hint').style.opacity = 1;
  $$('#worlds button').forEach(b => b.setAttribute('aria-pressed', b.dataset.world === name));
  buildMixer(); buildLibrary();
}
let moving = false;
function go(key) {
  if (key === world || moving) return;
  moving = true; closeSheets();
  const veil = $('#veil'), b = $(`[data-world=${key}]`).getBoundingClientRect();
  veil.style.setProperty('--x', (b.left + b.width / 2) + 'px');
  veil.style.setProperty('--y', (b.top + b.height / 2) + 'px');
  veil.firstElementChild.textContent = WORLDS[key].title;
  veil.className = 'on';
  setTimeout(() => {
    show(key); setScene(key); save(); media();
    if (Sound.playing) { Sound.setRoom(WORLDS[key].room); apply(); }
  }, 680);
  setTimeout(() => { veil.className = 'off'; }, 1300);
  setTimeout(() => { veil.className = ''; moving = false; }, 2000);
}
for (const [key, w] of Object.entries(WORLDS)) {
  const b = chip($('#worlds'), '', false, () => go(key));
  b.dataset.world = key; b.setAttribute('aria-label', w.title);
  b.innerHTML = svg(key) + `<span>${w.name}</span>`;
}

/* ---------- تموج ولمسة اهتزاز لكل زر ---------- */
addEventListener('pointerdown', e => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const r = b.getBoundingClientRect(), size = Math.max(r.width, r.height) * 2, i = document.createElement('i');
  i.className = 'ripple';
  i.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
  b.append(i); setTimeout(() => i.remove(), 700);
  try { navigator.vibrate?.(8); } catch (err) {}
});

/* ---------- حلقة الصوت حول زر التشغيل ---------- */
const viz = $('#viz').getContext('2d'), bins = new Uint8Array(128), bars = new Float32Array(48);
(function ring(now) {
  requestAnimationFrame(ring);
  if (document.body.classList.contains('quiet')) return;
  viz.clearRect(0, 0, 260, 260);
  if (Sound.playing && Sound.meter) Sound.meter.getByteFrequencyData(bins);
  viz.strokeStyle = getComputedStyle(document.body).getPropertyValue('--accent');
  viz.lineWidth = 4; viz.lineCap = 'round';
  for (let i = 0; i < 48; i++) {
    const half = i < 24 ? i : 47 - i;
    const v = Sound.playing ? bins[1 + half * 2] / 255 : reduced ? 0 : .08 + .05 * Math.sin(now / 700 + i * .5);
    bars[i] += (v - bars[i]) * .2;
    const a = i / 48 * Math.PI * 2 - Math.PI / 2, r0 = 86, r1 = r0 + 3 + bars[i] * 22;
    viz.globalAlpha = .3 + bars[i] * .7;
    viz.beginPath(); viz.moveTo(130 + Math.cos(a) * r0, 130 + Math.sin(a) * r0); viz.lineTo(130 + Math.cos(a) * r1, 130 + Math.sin(a) * r1); viz.stroke();
  }
})(0);

/* ---------- العمل بلا إنترنت ---------- */
const files = Object.values(SOUNDS).filter(s => s.file).map(s => `sounds/${s.file}.mp3`);
const worker = 'serviceWorker' in navigator ? navigator.serviceWorker.register('sw.js').catch(() => null) : Promise.resolve(null);
let downloading = false;
$('#offline').onclick = async () => {
  const state = $('#offlineState');
  if (downloading) return;
  if (!('caches' in window) || !await worker) { state.textContent = 'هذا المتصفح لا يدعم الحفظ'; return; }
  downloading = true;
  try {
    const cache = await caches.open('sakan-sounds');
    for (let i = 0; i < files.length; i++) {
      state.textContent = `ينزّل ${i + 1} من ${files.length}`;
      if (!await cache.match(files[i])) await cache.add(files[i]);
    }
    state.textContent = 'محفوظ، ويعمل الآن بلا إنترنت';
  } catch (e) { state.textContent = 'تعذّر التنزيل، اضغط للمحاولة ثانية'; }
  downloading = false;
};

/* ---------- شاشة التحميل ---------- */
async function boot() {
  const first = Object.keys(mix()).map(id => SOUNDS[id].file).filter(Boolean).map(f => `sounds/${f}.mp3`);
  const jobs = [document.fonts.ready, new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))),
    ...first.map(u => fetch(u).then(r => r.arrayBuffer()))];
  let done = 0;
  const all = Promise.allSettled(jobs.map(j => j.finally(() => { $('#progress').style.transform = `scaleX(${++done / jobs.length})`; })));
  await Promise.all([Promise.race([all, new Promise(r => setTimeout(r, 12000))]), new Promise(r => setTimeout(r, 1800))]);
  $('#enter').disabled = false;
  $('#enter').textContent = 'ادخل إلى السَّكينة';
}
function enter(sound) { $('#intro').classList.add('gone'); if (sound) setPlaying(true); }
$('#enter').onclick = () => enter(true);
$('#silent').onclick = () => enter(false);

show(world);
playIcon();
status();
boot();
