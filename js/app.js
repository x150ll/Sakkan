const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem('sakan-' + k)) ?? d; } catch (e) { return d; } },
  set: (k, v) => { try { localStorage.setItem('sakan-' + k, JSON.stringify(v)); } catch (e) {} }
};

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
const PLAY = '<path d="M8 5l11 7-11 7z"/>', PAUSE = '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>';
function status(message) {
  if (message !== undefined) note = message;
  let text = 'اضغط لتبدأ، والأفضل بسماعات';
  const ring = $('#ring circle');
  ring.style.strokeDashoffset = 276.5;
  if (Sound.playing) {
    if (loadingCount) text = 'يحمّل الأصوات…';
    else if (note) text = note;
    else if (!endAt) text = 'يعمل بلا مؤقت';
    else {
      const left = Math.max(0, (endAt - Date.now()) / 1000);
      text = `يتوقف بعد ${Math.ceil(left / 60)} دقيقة`;
      ring.style.strokeDashoffset = 276.5 * (left / (minutes * 60));
    }
  } else if (note) text = note;
  $('#status').textContent = text;
}
async function setPlaying(on) {
  note = '';
  await Sound.play(on);
  $('#icon').innerHTML = on ? PAUSE : PLAY;
  $('#play').setAttribute('aria-label', on ? 'إيقاف' : 'تشغيل');
  if (on) {
    Sound.setRoom(WORLDS[world].room);
    endAt = minutes ? Date.now() + minutes * 60000 : 0;
    apply(); poke();
  }
  status();
}
$('#play').onclick = () => setPlaying(!Sound.playing);
let flashAt = -1e9;
function onEvent(id) {
  if (id === 'thunder') flashAt = performance.now();
}
setInterval(() => {
  if (!Sound.playing) return;
  Sound.update(onEvent);
  if (endAt) {
    const left = (endAt - Date.now()) / 1000;
    if (left <= 0) { setPlaying(false).then(() => status('انتهى المؤقت، نوماً هادئاً')); document.body.classList.remove('quiet'); return; }
    Sound.fade(Math.min(1, left / 120));
  }
  status();
}, 500);

/* ---------- الخلاط ---------- */
function slider(container, id, name, value, onInput) {
  container.insertAdjacentHTML('beforeend', `<label class="row"><span>${name}</span><input type="range" id="${id}" min="0" max="100" value="${value}" style="--v:${value}%"><output>${value}</output></label>`);
  $('#' + id).oninput = e => { const v = +e.target.value; e.target.style.setProperty('--v', v + '%'); e.target.nextElementSibling.textContent = v; onInput(v); };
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
    slider(box, 's-' + id, SOUNDS[id].name, v, x => { mix()[id] = x; if (Sound.playing) Sound.setVolume(id, x); save(); });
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
    box.insertAdjacentHTML('beforeend', `<h3>${group}</h3><div class="lib chips"></div>`);
    for (const id of ids) {
      chip(box.lastElementChild, SOUNDS[id].name, id in mix(), b => {
        if (id in mix()) delete mix()[id]; else mix()[id] = 45;
        b.setAttribute('aria-pressed', id in mix());
        buildMixer(); apply(); save();
      });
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
    if (Sound.playing) { endAt = m ? Date.now() + m * 60000 : 0; Sound.fade(1); status(); }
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
  const step = inhale => { el.textContent = inhale ? 'شهيق' : 'زفير'; el.className = inhale ? 'in' : 'out'; breathTimer = setTimeout(() => step(!inhale), inhale ? 4000 : 6000); };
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
  let switching;
  setScene = name => {
    clearTimeout(switching); cv.style.opacity = 0;
    switching = setTimeout(() => { shown = name; tap.at = -1e9; cv.style.opacity = 1; }, 750);
  };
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
for (const [key, w] of Object.entries(WORLDS)) {
  chip($('#worlds'), w.name, false, () => {
    if (key === world) return;
    show(key); setScene(key); save();
    if (Sound.playing) { Sound.setRoom(w.room); apply(); }
  }).dataset.world = key;
}
show(world);
status();
