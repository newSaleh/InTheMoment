// An oud made of nothing but arithmetic: plucked-string synthesis, quarter tones, and a small grammar
// of taqsim. Nothing is recorded and nothing is quoted; the wind decides when a phrase begins.
const OUD_STRING = (() => {
  function rnd(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function string(out, sr, f, at, vel, seed) {
    const r = rnd(seed), low = Math.max(0, Math.min(1, Math.log2(440 / f) / 3)), s = .16 + .16 * (1 - low);
    const P = sr / f, N = Math.floor(P - s - .3), fr = P - N - s, ap = (1 - fr) / (1 + fr);
    const t60 = 1.5 + 3 * low, g = Math.pow(10, -3 / (t60 * f));
    const d = new Float32Array(N), cut = .16 + .42 * vel + .08 * (1 - low);
    let lp = 0, l2 = 0, m = 0; for (let i = 0; i < N; i++) { lp += cut * ((r() * 2 - 1) - lp); l2 += .72 * (lp - l2); d[i] = l2; }
    const k = Math.max(1, Math.round(N * .14)), e = new Float32Array(N); for (let i = 0; i < N; i++) { e[i] = d[i] - .85 * d[(i - k + N) % N]; m += e[i]; }
    m /= N; let pk = 1e-6; for (let i = 0; i < N; i++) { e[i] -= m; pk = Math.max(pk, Math.abs(e[i])); } for (let i = 0; i < N; i++) e[i] *= vel / pk;
    let p = 0, x1 = 0, ax = 0, ay = 0; const n0 = Math.round(at * sr);
    for (let n = n0; n < out.length; n++) {
      const x = e[p]; out[n] += x;
      const y = g * ((1 - s) * x + s * x1); x1 = x;
      const z = ap * y + ax - ap * ay; ax = y; ay = z; e[p] = z; if (++p === N) p = 0;
    }
  }
  function biquad(b, sr, f, q, db) { // peaking
    const A = Math.pow(10, db / 40), w = 2 * Math.PI * f / sr, al = Math.sin(w) / (2 * q), c = Math.cos(w), a0 = 1 + al / A;
    const b0 = (1 + al * A) / a0, b1 = -2 * c / a0, b2 = (1 - al * A) / a0, a1 = b1, a2 = (1 - al / A) / a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < b.length; i++) { const x = b[i], y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; b[i] = y; }
  }
  return function pluck(sr, f, vel, seed) {
    const low = Math.max(0, Math.min(1, Math.log2(440 / f) / 3)), b = new Float32Array(Math.round(sr * (1.6 + 2.2 * low))), r = rnd(seed + 9);
    string(b, sr, f * Math.pow(2, -1.3 / 1200), 0, vel, seed); string(b, sr, f * Math.pow(2, 1.5 / 1200), .0045, vel * .85, seed + 1); // a double course
    let l = 0; for (let i = 0; i < sr * .06; i++) { const t = i / sr; l += .10 * ((r() * 2 - 1) - l); b[i] += vel * (.30 * Math.sin(2 * Math.PI * 98 * t) * Math.exp(-t * 60) + 1.1 * l * Math.exp(-t * 130)); }
    biquad(b, sr, 104, 2.2, 5); biquad(b, sr, 215, 2.0, 4.5); biquad(b, sr, 390, 2.2, 3); biquad(b, sr, 1250, 1.0, -4); biquad(b, sr, 3200, .7, -9);
    const F = Math.round(sr * .25); for (let i = 0; i < F; i++) b[b.length - 1 - i] *= i / F; // no click at the end
    return b;
  };
})();

// steps are quarter tones above the tonic
const MAQAM = {
  rast: { name: 'راست', hz: 130.81, s: [0, 4, 7, 10, 14, 18, 20], rest: 4 },
  bayati: { name: 'بياتي', hz: 146.83, s: [0, 3, 6, 10, 14, 16, 20], rest: 3 },
  hijaz: { name: 'حجاز', hz: 146.83, s: [0, 2, 8, 10, 14, 16, 20], rest: 3 },
  saba: { name: 'صبا', hz: 146.83, s: [0, 3, 6, 8, 14, 16, 20], rest: 2 },
  nahawand: { name: 'نهاوند', hz: 130.81, s: [0, 4, 6, 10, 14, 16, 20], rest: 4 },
  kurd: { name: 'كُرد', hz: 146.83, s: [0, 2, 6, 10, 14, 16, 20], rest: 3 }
};

function Taqsim(rand = Math.random) {
  const rr = (a, b) => a + (b - a) * rand(), pick = a => a[Math.floor(rand() * a.length)];
  const arc = [0, 0, 2, 4, 4, 7, 5, 3, 0]; let step = 0, here = 0;
  const q = (m, i) => { const n = m.s.length, o = Math.floor(i / n); return m.s[i - o * n] + 24 * o; };
  // one phrase: [{t, i, v, hold, grace, slide}] in seconds, i = scale degree
  return function phrase(m) {
    const out = [], k = step % arc.length, close = k === arc.length - 1, u = rr(.185, .25); let t = 0;
    const put = (i, len, v, o = {}) => { out.push({ t, q: q(m, i), v: v * rr(.88, 1.06), ...o }); t += len * u * rr(.95, 1.07); here = i; };
    const low = (i, v = .42) => out.push({ t, q: q(m, i) - 24, v });
    if (k < 2 || rand() < .4 || close) low(k < 2 || close ? 0 : pick([0, m.rest === 4 ? 4 : 3]), .5);
    if (k === 0) { here = 0; t += u * 1.5; put(0, 4, .6); put(1, 1, .45); put(0, 1, .42); put(-1, 1.5, .45); put(0, 5, .6, { grace: 1 }); if (rand() < .6) { put(1, 1, .4); put(2, 3, .55); put(1, 1, .4); put(0, 5, .5); } }
    else {
      const to = close ? m.rest : arc[k] + pick([0, 0, 0, 1, -1]);
      if (Math.abs(here - to) < 2) put(to + pick([1, -1, 2]), 1, .42);
      let g = 0; while (here !== to && g++ < 14) { // climb with small turns back
        const d = Math.sign(to - here); if (g % 3 === 2 && rand() < .55 && Math.abs(to - here) > 1) put(here - d, 1, .40); else put(here + d, pick([1, 1, 1, 1.5, 2]), rr(.42, .56));
      }
      if (!close) {
        if (rand() < .38) { const n = 7 + Math.floor(rand() * 7); for (let j = 0; j < n; j++) put(to, .46, .20 + .26 * Math.sin(Math.PI * (j + 1) / (n + 1))); put(to, 3, .5); } // trembling plectrum
        else put(to, pick([3, 4, 5]), .62, { grace: rand() < .6, slide: rand() < .4 });
        const tail = pick([[1, 0, -1], [-1, -2], [1, 0], [-1, 0, 1, 0], [2, 1, 0, -1]]); if (rand() < .75) { const h = here; tail.forEach((x, j) => put(h + x, j === tail.length - 1 ? 4 : 1, j === tail.length - 1 ? .5 : .4)); }
      } else { // the cadence
        for (const [i, l, v] of [[here, 1.5, .55], [here + 1, .5, .4], [here, 1, .5]]) put(i, l, v);
        for (let i = here - 1; i > 0; i--) { put(i + 1, .5, .38); put(i, 1, .50); }
        put(-1, 1.2, .45); put(1, 1, .45); put(0, 7, .66, { grace: 1 }); low(0, .55);
      }
    }
    step++; return { notes: out, dur: t, close };
  };
}

function Oud(ctx, out) {
  const sr = ctx.sampleRate, bank = new Map(), master = ctx.createGain(), dry = ctx.createGain(), wet = ctx.createGain(), rev = ctx.createConvolver();
  master.gain.value = 0; dry.gain.value = .62; wet.gain.value = .30;
  const n = Math.round(sr * 2.8), ir = ctx.createBuffer(2, n, sr); // a bare room with a hard floor
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { const t = i / sr, k = .55 * Math.exp(-t * 1.6) + .02; l += k * ((Math.random() * 2 - 1) - l); d[i] = l * Math.exp(-t * 2.5) * Math.min(1, t / .012); } for (const [at, g] of [[.017 + c * .004, .5], [.031 - c * .003, .36], [.052 + c * .006, .24]]) d[Math.round(at * sr)] += g; }
  rev.buffer = ir; const bus = ctx.createGain(); bus.connect(dry); bus.connect(rev); rev.connect(wet); dry.connect(master); wet.connect(master); master.connect(out);
  function sample(hz, v) {
    const lv = v > .5 ? 1 : 0, key = Math.round(1200 * Math.log2(hz / 55)) + '/' + lv; let b = bank.get(key);
    if (!b) { const d = OUD_STRING(sr, hz, lv ? .8 : .5, key.length * 977 + Math.round(hz)); b = ctx.createBuffer(1, d.length, sr); b.copyToChannel(d, 0); bank.set(key, b); }
    return b;
  }
  function hit(m, e, at) {
    const hz = m.hz * Math.pow(2, e.q / 24), s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = sample(hz, e.v); g.gain.value = e.v * .62;
    if (e.slide) { s.playbackRate.setValueAtTime(.965, at); s.playbackRate.linearRampToValueAtTime(1, at + .10); }
    if (e.grace) { const h2 = sample(hz * Math.pow(2, 3 / 24), .3), s2 = ctx.createBufferSource(), g2 = ctx.createGain(); s2.buffer = h2; g2.gain.setValueAtTime(e.v * .32, Math.max(0, at - .075)); g2.gain.linearRampToValueAtTime(0, at + .02); s2.connect(g2).connect(bus); s2.start(Math.max(0, at - .075)); s2.stop(at + .05); }
    s.connect(g).connect(bus); s.start(at);
  }
  const say = Taqsim();
  const bell = (m, at) => { for (const [i, t, v] of [[-24, 0, .6], [0, .9, .62], [m.s[4], 2.3, .5], [0, 4.1, .6], [-24, 4.1, .5]]) hit(m, { q: i, v }, at + t); };
  return { master, bell, play(m, at) { const p = say(m); for (const e of p.notes) hit(m, e, at + .1 + e.t); return p; } };
}

// wind in the leaves, and at night a few crickets
function Air(ctx, out) {
  const sr = ctx.sampleRate, L = sr * 6, b = ctx.createBuffer(1, L, sr), d = b.getChannelData(0); let a = 0, c = 0;
  for (let i = 0; i < L; i++) { const w = Math.random() * 2 - 1; a += .02 * (w - a); c += .35 * (w - c); d[i] = a * 2.2 + c * .30; }
  for (let i = 0; i < sr; i++) { const k = i / sr; d[i] = d[i] * k + d[L - sr + i] * (1 - k); }
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), hi = ctx.createBiquadFilter(), gh = ctx.createGain(), master = ctx.createGain(); s.buffer = b; s.loop = true; s.loopEnd = 5;
  f.type = 'lowpass'; f.frequency.value = 420; hi.type = 'bandpass'; hi.frequency.value = 3400; hi.Q.value = .5; g.gain.value = gh.gain.value = 0; master.gain.value = 0;
  s.connect(f).connect(g).connect(master); s.connect(hi).connect(gh).connect(master); master.connect(out); s.start();
  let next = 0;
  return {
    master, set(w, night) {
      const t = ctx.currentTime; g.gain.setTargetAtTime(.05 + .30 * w, t, .5); gh.gain.setTargetAtTime(.015 + .30 * w * w, t, .35); f.frequency.setTargetAtTime(260 + 520 * w, t, .5);
      if (night && t > next) { const hz = 4100 + Math.random() * 350, n = 3 + Math.floor(Math.random() * 3); for (let r = 0; r < n; r++) for (let i = 0; i < 3; i++) { const o = ctx.createOscillator(), e = ctx.createGain(), at = t + .05 + r * .62 + i * .042; o.frequency.value = hz; e.gain.setValueAtTime(0, at); e.gain.linearRampToValueAtTime(.0055, at + .008); e.gain.linearRampToValueAtTime(0, at + .034); o.connect(e).connect(master); o.start(at); o.stop(at + .05); } next = t + 3 + Math.random() * 7; }
    }
  };
}
if (typeof module !== 'undefined') module.exports = { OUD_STRING, MAQAM, Taqsim };
