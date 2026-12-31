/* محرك الصوت: طبقات ستيريو، تموضع ثلاثي الأبعاد، صدى لكل مكان، وسلسلة إخراج نهائية */
const Sound = (() => {
  const rnd = (a, b) => a + Math.random() * (b - a);
  let ac, input, tone, fader, out, meter, reverbs = [], revIndex = 0, send;
  let playing = false, width = 1.2, space = .5, toneVal = .75;
  const channels = new Map(), cache = new Map();

  const gain = v => { const g = ac.createGain(); g.gain.value = v; return g; };
  const filter = (type, f, q) => { const n = ac.createBiquadFilter(); n.type = type; n.frequency.value = f; if (q) n.Q.value = q; return n; };
  const chain = (...n) => { for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]); return n[0]; };
  const ramp = (p, v, t = .2) => { p.cancelScheduledValues(ac.currentTime); p.setTargetAtTime(v, ac.currentTime, t); };
  const toneHz = () => 1200 * Math.pow(15, toneVal);

  /* استجابة مكان مولّدة: ضجيج متلاش، يُخمد تردده العالي مع الوقت */
  function impulse({ seconds, decay, damp }) {
    const sr = ac.sampleRate, n = sr * seconds | 0, b = ac.createBuffer(2, n, sr), pre = sr * .02 | 0;
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c); let low = 0;
      for (let i = pre; i < n; i++) {
        const t = i / n, k = 1 - damp * t;
        low += (Math.random() * 2 - 1 - low) * k;
        d[i] = low * Math.pow(1 - t, decay);
      }
    }
    return b;
  }

  function init() {
    if (ac) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback' });
    input = gain(0); tone = filter('lowpass', toneHz(), .5); fader = gain(1); meter = ac.createAnalyser();
    const glue = ac.createDynamicsCompressor();
    glue.threshold.value = -18; glue.ratio.value = 2; glue.knee.value = 24; glue.attack.value = .03; glue.release.value = .4;
    const limit = ac.createDynamicsCompressor();
    limit.threshold.value = -3; limit.ratio.value = 20; limit.knee.value = 0; limit.attack.value = .002; limit.release.value = .15;
    chain(input, filter('highpass', 30), filter('lowshelf', 180), tone, fader, glue, limit, meter, ac.destination);
    send = gain(space);
    meter.fftSize = 256; meter.smoothingTimeConstant = .82;
    reverbs = [0, 1].map(() => { const conv = ac.createConvolver(), g = gain(0); chain(send, conv, g, input); return { conv, g }; });
  }

  function setRoom(room) {
    const next = reverbs[revIndex ^= 1], prev = reverbs[revIndex ^ 1];
    next.conv.buffer = impulse(room);
    ramp(next.g.gain, .5, .8); ramp(prev.g.gain, 0, .8);
  }

  function load(name) {
    if (!cache.has(name)) {
      cache.set(name, fetch('sounds/' + name + '.mp3')
        .then(r => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); })
        .then(a => ac.decodeAudioData(a))
        .catch(e => { cache.delete(name); throw e; }));
    }
    return cache.get(name);
  }

  function rms(b) {
    const d = b.getChannelData(0); let s = 0, n = 0;
    for (let i = 0; i < d.length; i += 40) { s += d[i] * d[i]; n++; }
    return Math.sqrt(s / n) || .01;
  }
  function peak(b) {
    let p = .01;
    for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i += 4) p = Math.max(p, Math.abs(d[i])); }
    return p;
  }
  /* دمج آخر التسجيل بأوله فلا يُسمع موضع التكرار */
  function seamless(b) {
    const sr = b.sampleRate, x = Math.min(sr * 3, b.length >> 2), cut = sr * .1 | 0, n = b.length - 2 * cut - x;
    const o = ac.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(Math.min(c, b.numberOfChannels - 1)).subarray(cut), t = o.getChannelData(c);
      t.set(d.subarray(0, n));
      for (let i = 0; i < x; i++) { const a = i / x * Math.PI / 2; t[i] = d[i] * Math.sin(a) + d[n + i] * Math.cos(a); }
    }
    return o;
  }
  /* المقاطع المسموعة داخل التسجيل، لتُطلق أحداثاً منفردة */
  function segments(b) {
    const d = b.getChannelData(0), w = b.sampleRate / 10 | 0, env = [];
    for (let i = 0; i + w <= d.length; i += w) { let s = 0; for (let j = i; j < i + w; j += 8) s += d[j] * d[j]; env.push(Math.sqrt(s * 8 / w)); }
    const th = Math.max(...env) * .22, out = [];
    for (let i = 0; i < env.length; i++) {
      if (env[i] < th) continue;
      let j = i, quiet = 0;
      while (j < env.length && quiet < 6 && j - i < 110) { quiet = env[j] < th * .6 ? quiet + 1 : 0; j++; }
      out.push([Math.max(0, i / 10 - .2), (j - i) / 10 + .3]); i = j;
    }
    return out.length ? out : [[0, Math.min(6, b.duration)]];
  }

  /* مصفوفة وسط/جانب للتحكم باتساع الستيريو */
  function widener() {
    const inp = gain(1), split = ac.createChannelSplitter(2), merge = ac.createChannelMerger(2);
    inp.channelCount = 2; inp.channelCountMode = 'explicit';
    const same = [gain(0), gain(0)], cross = [gain(0), gain(0)];
    inp.connect(split);
    for (const i of [0, 1]) {
      split.connect(same[i], i); same[i].connect(merge, 0, i);
      split.connect(cross[i], i); cross[i].connect(merge, 0, 1 - i);
    }
    const set = w => { same.forEach(g => ramp(g.gain, (1 + w) / 2)); cross.forEach(g => ramp(g.gain, (1 - w) / 2)); };
    set(width);
    return { inp, outp: merge, set };
  }

  function panner(az, dist, height = 0) {
    const p = ac.createPanner();
    p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = 2; p.rolloffFactor = .7;
    const x = Math.sin(az) * dist, z = -Math.cos(az) * dist;
    if (p.positionX) { p.positionX.value = x; p.positionY.value = height; p.positionZ.value = z; }
    else p.setPosition(x, height, z);
    return p;
  }

  /* spec: {id, file|synth, vol, rev, event:[أقصر, أطول فاصل], sway} */
  function add(spec, vol) {
    let ch = channels.get(spec.id);
    if (ch) { ch.dying = false; clearTimeout(ch.killer); setVolume(spec.id, vol); return ch.ready; }
    const g = gain(0), an = ac.createAnalyser(), w = widener(), wet = gain(spec.rev || 0);
    an.fftSize = 1024;
    chain(w.outp, g, input); g.connect(an); g.connect(wet); wet.connect(send);
    ch = { spec, g, an, w, vol, sources: [], data: new Float32Array(1024), next: 0, smooth: 0 };
    channels.set(spec.id, ch);
    ch.ready = (spec.synth ? Promise.resolve(synth(spec.synth)) : load(spec.file)).then(buf => {
      if (channels.get(spec.id) !== ch) return;
      if (spec.event) {
        ch.buf = buf; ch.segs = segments(buf); ch.trim = Math.min(8, .5 / peak(buf));
        ch.next = performance.now() + rnd(1500, 6000);
      } else {
        const trim = gain(Math.min(14, (spec.level || .09) / rms(buf), .9 / peak(buf)));
        const s = ac.createBufferSource();
        s.buffer = spec.synth ? buf : seamless(buf); s.loop = true;
        chain(s, trim, w.inp); s.start(0, Math.random() * s.buffer.duration); ch.sources.push(s);
        if (spec.sway && ac.createStereoPanner) {
          const pan = ac.createStereoPanner(), o = ac.createOscillator(), depth = gain(spec.sway);
          trim.disconnect(); chain(trim, pan, w.inp); o.frequency.value = rnd(.02, .05); chain(o, depth); depth.connect(pan.pan); o.start(); ch.sources.push(o);
        }
      }
      ramp(g.gain, curve(ch.vol), .7);
    });
    return ch.ready;
  }
  const curve = v => Math.pow(v / 100, 1.5);
  function setVolume(id, v) { const ch = channels.get(id); if (ch) { ch.vol = v; ramp(ch.g.gain, curve(v), .2); } }
  function remove(id) {
    const ch = channels.get(id);
    if (!ch) return;
    ch.dying = true; ramp(ch.g.gain, 0, .6);
    ch.killer = setTimeout(() => { ch.sources.forEach(s => { try { s.stop(); } catch (e) {} }); ch.g.disconnect(); channels.delete(id); }, 3000);
  }

  function synth(kind) {
    const sr = ac.sampleRate, n = sr * 12, x = sr, b = ac.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) {
      const d = new Float32Array(n + x); let a = 0, p = 0, q = 0, r = 0;
      for (let i = 0; i < d.length; i++) {
        const w = Math.random() * 2 - 1;
        if (kind === 'brown') { a = (a + .02 * w) / 1.02; d[i] = a * 3.2; }
        else if (kind === 'pink') { p = .99765 * p + w * .099; q = .963 * q + w * .2965; r = .57 * r + w * 1.0527; d[i] = (p + q + r + w * .1848) * .16; }
        else d[i] = w * .4;
      }
      for (let i = 0; i < x; i++) { const t = i / x; d[i] = d[i] * Math.sqrt(t) + d[n + i] * Math.sqrt(1 - t); }
      b.copyToChannel(d.subarray(0, n), c);
    }
    return b;
  }

  function fire(ch, delay = 0) {
    if (!ch.buf) return null;
    const [at, len] = ch.segs[Math.random() * ch.segs.length | 0], t = ac.currentTime + delay;
    const s = ac.createBufferSource(), e = gain(0), az = rnd(-2.2, 2.2), dist = rnd(2, ch.spec.far || 6);
    const p = panner(az, dist, rnd(0, 2)), dur = Math.min(len, ch.buf.duration - at), fade = Math.min(.25, dur / 3);
    s.buffer = ch.buf;
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(ch.trim, t + fade);
    e.gain.setValueAtTime(ch.trim, t + dur - fade); e.gain.linearRampToValueAtTime(0, t + dur);
    /* الأحداث تمر بمصدر أحادي داخل فضاء ثلاثي الأبعاد */
    chain(s, e, p, ch.g); s.start(t, at, dur);
    s.onended = () => p.disconnect();
    return { az, dist, dur };
  }

  function update(onEvent) {
    if (!playing) return;
    const now = performance.now();
    for (const ch of channels.values()) {
      if (ch.spec.event && ch.buf && !ch.dying && ch.vol > 2 && now > ch.next) {
        const info = fire(ch, ch.spec.delay ? rnd(...ch.spec.delay) : 0);
        const [a, b] = ch.spec.event;
        ch.next = now + rnd(a, b) * 1000 * (1.6 - ch.vol / 100) + info.dur * 1000;
        onEvent(ch.spec.id, info);
      }
    }
  }
  /* شدة طبقة في اللحظة الحالية، ليتحرك المشهد مع ما تسمعه */
  function level(id) {
    const ch = channels.get(id);
    if (!ch || !playing) return 0;
    ch.an.getFloatTimeDomainData(ch.data);
    let s = 0; for (const v of ch.data) s += v * v;
    const x = Math.min(1, Math.sqrt(s / ch.data.length) * 9);
    return ch.smooth += (x - ch.smooth) * (x > ch.smooth ? .12 : .025);
  }
  let sleepTimer;
  async function play(on) {
    init(); clearTimeout(sleepTimer); playing = on;
    if (on) { await ac.resume(); fader.gain.value = 1; ramp(input.gain, 2.1, .8); }
    else { ramp(input.gain, 0, .2); sleepTimer = setTimeout(() => ac.suspend(), 900); }
  }
  function drop() {
    if (!playing) return;
    const t = ac.currentTime, o = ac.createOscillator(), g = gain(0), f = rnd(700, 1400);
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.7, t + .09);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + .25);
    chain(o, g, input); g.connect(send); o.start(t); o.stop(t + .3);
  }

  return {
    init, play, add, remove, setVolume, setRoom, update, level, drop,
    has: id => channels.has(id) && !channels.get(id).dying,
    ids: () => [...channels.keys()].filter(k => !channels.get(k).dying),
    trigger: (id, delay) => { const ch = channels.get(id); return playing && ch ? fire(ch, delay) : null; },
    /* خفوت المؤقت مجدول على ساعة الصوت، فيعمل حتى لو نامت الصفحة */
    schedule: seconds => {
      if (!fader) return;
      const t = ac.currentTime, g = fader.gain;
      g.cancelScheduledValues(t);
      if (!seconds) { g.setTargetAtTime(1, t, .3); return; }
      const tail = Math.min(120, seconds);
      g.setValueAtTime(tail / 120, t);
      g.setValueAtTime(tail / 120, t + seconds - tail);
      g.linearRampToValueAtTime(0, t + seconds);
    },
    setTone: v => { toneVal = v; if (ac) ramp(tone.frequency, toneHz(), .1); },
    setWidth: v => { width = v; channels.forEach(c => c.w.set(v)); },
    setSpace: v => { space = v; if (ac) ramp(send.gain, v); },
    get playing() { return playing; },
    get meter() { return meter; }
  };
})();
