// An oud made of nothing but arithmetic: plucked-string synthesis, quarter tones, and a small grammar
// of taqsim. Nothing is recorded and nothing is quoted; the wind decides when a phrase begins.
const OUD_STRING = (() => {
  function rnd(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function string(out, sr, f, at, vel, seed, long) {
    const r = rnd(seed), low = Math.max(0, Math.min(1, Math.log2(440 / f) / 3)), s = .16 + .16 * (1 - low);
    const P = sr / f, N = Math.floor(P - s - .3), fr = P - N - s, ap = (1 - fr) / (1 + fr);
    const t60 = (1.5 + 3 * low) * (long ? 1.45 : 1), g = Math.pow(10, -3 / (t60 * f));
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
  return function pluck(sr, f, vel, seed, long) {
    const low = Math.max(0, Math.min(1, Math.log2(440 / f) / 3)), b = new Float32Array(Math.round(sr * (1.6 + 2.2 * low) * (long ? 1.3 : 1))), r = rnd(seed + 9);
    string(b, sr, f * Math.pow(2, -1.3 / 1200), 0, vel, seed, long); string(b, sr, f * Math.pow(2, 1.5 / 1200), .0045, vel * .85, seed + 1, long); // a double course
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

// After the manner that Munir Bashir is known for: one pure note that trembles and dies, long silence, phrases that start around
// a single pitch and widen little by little, soft finger touches in answer to the plectrum, all a fourth higher than usual over
// one deep string. The manner is studied, every note is made here: no recording and no melody of his is used.
function Solo(rand = Math.random) {
  const rr = (a, b) => a + (b - a) * rand(), pick = a => a[Math.floor(rand() * a.length)];
  const arc = [0, 0, 1, 1, 2, 0, 2, 3, 4, 3, 4, 5, 7, 6, 4, 2, 0]; let step = 0, here = 0, last = '';
  const q = (m, i) => { const n = m.s.length, o = Math.floor(i / n); return m.s[i - o * n] + 24 * o + 10; };   // + 10 quarter tones: a fourth up
  return function phrase(m) {
    const out = [], k = step % arc.length, close = k === arc.length - 1, wide = k / arc.length, to = close || !k ? 0 : Math.max(-1, arc[k] + (k > 3 ? pick([0, 0, 0, 1, -1]) : 0)); let t = 0;
    const put = (i, len, v, o = {}) => { out.push({ t, q: q(m, i), v: v * rr(.92, 1.06), long: 1, vib: len > 1.7 ? rr(.7, 1.1) : 0, ...o }); t += len * rr(.92, 1.10); here = i; };
    const deep = (v = .46) => out.push({ t, q: -14, v, long: 1 }), rest = (a, b) => { t += rr(a, b); }, touch = (i, len, v = .30) => put(i, len, v, { soft: 1, vib: 0 });
    let kind = !k ? 'open' : close ? 'close' : pick(k < 4 ? ['ask', 'ask', 'fade'] : ['ask', 'ask', 'ask', 'run', 'fade', 'touch']); if (kind === last && kind !== 'ask') kind = 'ask'; last = kind;
    deep(k ? .42 : .52); rest(1.1, 1.9);
    if (kind === 'open') { here = 0; put(0, 3.0, .60, { slide: 1 }); put(1, .55, .38); put(0, 3.4, .50, { grace: 1 }); rest(.8, 1.6); touch(-1, .9); touch(0, .7); put(0, 4.2, .52); }
    else if (kind === 'close') { for (let i = here; i > 0; i--) put(i, rr(.8, 1.1) + .22 * (here - i), .46); put(-1, 1.5, .36); touch(1, .7); deep(.50); put(0, 5.5, .56, { grace: 1 }); }
    else if (kind === 'fade') { let g = .17, v = .52; if (here !== to) put(here + Math.sign(to - here), .9, .40); for (let j = 0, n = 7 + Math.floor(rand() * 3); j < n; j++) { put(to, g, v, { vib: 0, soft: j > 4 ? 1 : 0 }); g *= 1.30; v *= .87; } rest(1.4, 2.4); touch(to - 1, 1.2); put(to, 3.2, .42, { slide: rand() < .5 }); }
    else if (kind === 'touch') { put(to, 2.2, .56, { grace: 1 }); for (const x of pick([[0, 1, 0], [1, 0, -1, 0], [0, -1, 0]])) touch(to + x, pick([.34, .5, .68])); rest(1.0, 1.8); put(to, 3.4, .46); }
    else if (kind === 'run') { // a short gallop from above, over the open string, and it is quiet again
      const n = pick([10, 13, 16]), top = to + pick([3, 4, 5]); put(top, 1.6, .52, { grace: 1 });
      for (let j = 0; j < n; j++) { const a = .24 + .30 * Math.sin(Math.PI * (j + 1) / (n + 1)), d = rr(.105, .135) * (1 + .5 * Math.max(0, j - n + 3)); if (j % 3 === 2) { out.push({ t, q: 10, v: a * .8, long: 1 }); t += d; } else { const x = j / (n - 1); put(Math.round(top + (to - top) * x + (j % 3 === 1 ? 1 : 0)), d, a); } }
      put(to, 3.8, .60); rest(1.2, 2.2); deep(.36); rest(.9, 1.4);
    } else {
      let g = 0; if (here === to) put(to + pick([1, -1]), rr(.7, 1.2), .40); while (Math.abs(here - to) > 1 && g++ < 5) put(here + Math.sign(to - here) * (Math.abs(to - here) > 3 ? 2 : 1), pick([.6, .9, 1.4]), rr(.38, .48));
      put(to, rr(3, 4), .56, { grace: rand() < .55, slide: rand() < .45 }); rest(1.4, 2.8);
      const tail = pick(wide < .3 ? [[1, 0], [-1, 0]] : [[1, 0], [1, 0, -1], [2, 1, 0], [3, 2, 1, 0]]), by = rand() < .4; tail.forEach((x, j) => { const end = j === tail.length - 1; by && !end ? touch(to + x, pick([.5, .7])) : put(to + x, end ? 3.4 : pick([.6, .9]), end ? .44 : .36); });
    }
    step++; return { notes: out, dur: t, close, gap: close ? rr(10, 14) : rr(3, 6.5) };
  };
}

// After the manner of Le Trio Joubran: three ouds in conversation. One keeps a figure going, the second and third enter over it, now in
// turn, now a third apart, a frame drum joins softly, the pace rises, all meet in one line, and it stops. Every figure is made here anew.
function Three(rand = Math.random) {
  const rr = (a, b) => a + (b - a) * rand(), pick = a => a[Math.floor(rand() * a.length)];
  const q = (m, i) => { const n = m.s.length, o = Math.floor(i / n); return m.s[i - o * n] + 24 * o; };
  const METERS = [{ n: 6, beat: [0, 3], dum: [0], tak: [3, 5], cells: [[2, 1, 3], [3, 3], [1, 1, 1, 3], [2, 1, 2, 1], [4, 2]] }, { n: 8, beat: [0, 3, 6], dum: [0, 3], tak: [6], cells: [[3, 3, 2], [2, 1, 3, 2], [1, 1, 1, 3, 2], [3, 1, 2, 2], [6, 2]] }, { n: 10, beat: [0, 3, 5, 7], dum: [0, 5], tak: [3, 7, 8], cells: [[3, 2, 2, 3], [2, 1, 2, 2, 3], [3, 2, 5], [1, 1, 1, 2, 2, 3]] }];
  let bar = 0, M, fig, unit, motif, theme, here;
  const begin = () => {
    M = pick(METERS); unit = rr(.205, .235); here = 4; fig = Array(M.n).fill(null); fig[0] = -7;
    for (let i = 1; i < M.n; i++) if (M.beat.includes(i)) fig[i] = pick([0, 4, 4]); else if (rand() < .72) fig[i] = pick([0, 0, 2, 3, 4, 1]);
    motif = [pick(M.cells), pick(M.cells)]; theme = [0, 1].map(b => motif[b].map(() => pick([0, 1, -1, 1, 2, -1])));
  };
  // a line of one bar: the motif walks toward `aim`
  const line = (b, aim, end) => { let i = here, at = 0; const cell = motif[b % 2], out = cell.map((len, j) => { i += theme[b % 2][j]; if (Math.abs(i - aim) > 3) i = aim + Math.sign(i - aim) * 2; if (end !== undefined && j === cell.length - 1) i = end; const e = { at, i, len }; at += len; return e; }); here = i; return out; };
  return function phrase(m) {
    const out = [], add = (at, i, v, who, o = {}) => out.push({ t: at + rr(-.006, .006) + .008, q: q(m, i), v: Math.min(.8, v * rr(.92, 1.06)), who, ...o }), hit = (at, kind, v) => out.push({ t: at + rr(-.004, .004) + .006, drum: kind, v });
    if (bar === 0) { // one oud alone, free
      begin(); let t = 0; for (const [i, l, v] of [[0, 1.6, .76], [2, .5, .58], [4, 2.2, .74], [5, .4, .54], [4, .4, .54], [3, .5, .56], [2, .5, .56], [pick([0, 4]), 2.6, .7]]) { add(t, i, v, 0, { long: 1, vib: l > 1.5 ? .8 : 0, grace: l > 2 }); t += l * rr(.95, 1.08); }
      bar = 1; return { notes: out, dur: t, close: false, gap: rr(.5, 1.1), flow: true };
    }
    const LAST = 25, two = bar, build = Math.max(0, Math.min(1, (bar - 13) / 9)); let t = 0;
    for (let k = 0; k < 2; k++, bar++) {
      const b = bar - 1, u = unit * (1 - .16 * build), T = u * M.n, soft = .34 + .16 * build;
      if (b >= LAST) { for (const w of [0, 1, 2]) add(t + w * .012, w === 2 ? -7 : w === 1 ? 0 : 7, .62, w, { long: 1, vib: w ? 0 : .6 }); hit(t, 'dum', .6); t += 3.4; bar = 0; return { notes: out, dur: t, close: true, gap: rr(8, 13) }; }
      const together = b >= 22;
      if (!together) fig.forEach((i, j) => { if (i !== null) add(t + j * u, i, (j === 0 ? soft + .14 : M.beat.includes(j) ? soft + .06 : soft - .04), 2); });
      if (b >= 4 && b < 8) M.beat.forEach((j, x) => add(t + (j + (x ? 0 : 1)) * u, [7, 6, 4, 2][(x + b) % 4], .34, 1)); // the second oud comes in with a few high notes
      if (b >= 8 && b < 14) { const who = (b >> 1) % 2, aim = b < 11 ? 5 : 7; line(b, aim, b % 2 ? pick([4, 7]) : undefined).forEach(e => add(t + e.at * u, e.i, .50, who, { grace: e.len > 2 && rand() < .4 })); } // in turn
      if (b >= 14 && b < 22) { const aim = 6 + Math.round(3 * build); line(b, aim, b % 4 === 3 ? 7 : undefined).forEach(e => { const v = .50 + .10 * build; add(t + e.at * u, e.i, v, 0); add(t + e.at * u, e.i - 2, v * .74, 1); if (build > .5 && e.len > 1) for (let j = 1; j < e.len; j++) add(t + (e.at + j) * u, e.i, v * .6, 0); }); } // a third apart
      if (together) { const run = b < 24 ? Array.from({ length: M.n }, (_, j) => 9 - Math.round(j * (b === 22 ? 4 : 7) / M.n) + (j % 2)) : Array.from({ length: M.n }, (_, j) => (M.beat.includes(j) ? [7, 4, 2, 0][M.beat.indexOf(j) % 4] : null)); run.forEach((i, j) => { if (i !== null) for (const w of [0, 1, 2]) add(t + j * u, w === 2 ? i - 7 : i, .50 - .06 * w, w); }); }
      if (b >= 6) { const v = .22 + .34 * build; M.dum.forEach(j => hit(t + j * u, 'dum', v + .08)); M.tak.forEach(j => hit(t + j * u, 'tak', v * .7)); if (build > .4) for (let j = 0; j < M.n; j++) if (!M.dum.includes(j) && !M.tak.includes(j)) hit(t + j * u, 'tak', v * .28); }
      t += T;
    }
    return { notes: out, dur: t, close: false, gap: 0, flow: true };
  };
}

function Oud(ctx, out) {
  const sr = ctx.sampleRate, bank = new Map(), master = ctx.createGain(), dry = ctx.createGain(), wet = ctx.createGain(), rev = ctx.createConvolver();
  master.gain.value = 0; dry.gain.value = .62; wet.gain.value = .30;
  const n = Math.round(sr * 2.8), ir = ctx.createBuffer(2, n, sr); // a bare room with a hard floor
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { const t = i / sr, k = .55 * Math.exp(-t * 1.6) + .02; l += k * ((Math.random() * 2 - 1) - l); d[i] = l * Math.exp(-t * 2.5) * Math.min(1, t / .012); } for (const [at, g] of [[.017 + c * .004, .5], [.031 - c * .003, .36], [.052 + c * .006, .24]]) d[Math.round(at * sr)] += g; }
  rev.buffer = ir; const bus = ctx.createGain(); bus.connect(dry); bus.connect(rev); rev.connect(wet); dry.connect(master); wet.connect(master); master.connect(out);
  let live = [];
  function sample(hz, v, long, soft) {
    const lv = soft ? 2 : v > .5 ? 1 : 0, key = Math.round(1200 * Math.log2(hz / 55)) + '/' + lv + (long ? 'l' : ''); let b = bank.get(key);
    if (!b) { const d = OUD_STRING(sr, hz, soft ? .16 : long ? (lv ? .66 : .42) : lv ? .8 : .5, key.length * 977 + Math.round(hz), long); b = ctx.createBuffer(1, d.length, sr); b.copyToChannel(d, 0); bank.set(key, b); }
    return b;
  }
  // a frame drum: a skin that drops a little in pitch, and the rim
  const skin = {}; const drum = kind => skin[kind] ??= (() => {
    const L = Math.round(sr * (kind === 'dum' ? .9 : .28)), b = ctx.createBuffer(1, L, sr), d = b.getChannelData(0); let p = 0, l = 0;
    for (let i = 0; i < L; i++) { const t = i / sr, w = Math.random() * 2 - 1; if (kind === 'dum') { p += 2 * Math.PI * (72 + 34 * Math.exp(-t * 26)) / sr; l += .05 * (w - l); d[i] = .85 * Math.sin(p) * Math.exp(-t * 6.5) + 1.2 * l * Math.exp(-t * 30); } else { p += 2 * Math.PI * 340 / sr; l += .30 * (w - l); d[i] = .22 * Math.sin(p) * Math.exp(-t * 34) + .55 * l * Math.exp(-t * 26); } d[i] *= Math.min(1, i / 40); }
    return b;
  })();
  const side = ctx.createStereoPanner ? [-.42, .42, .06].map(x => { const p = ctx.createStereoPanner(); p.pan.value = x; p.connect(bus); return p; }) : [bus, bus, bus], OWN = [1, 1.0016, .9984];
  function hit(m, e, at) {
    if (e.drum) { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = drum(e.drum); g.gain.value = e.v * .55; live.push(s); s.onended = () => { live = live.filter(x => x !== s); }; s.connect(g).connect(bus); s.start(at); return; }
    const hz = m.hz * Math.pow(2, e.q / 24), s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = sample(hz, e.v, e.long, e.soft); g.gain.value = e.v * (e.who !== undefined ? .44 : e.long ? .78 : .62); const to = e.who === undefined ? bus : side[e.who], base = OWN[e.who ?? 0]; if (e.who) s.playbackRate.value = base;
    if (e.slide) { s.playbackRate.setValueAtTime(.965, at); s.playbackRate.linearRampToValueAtTime(1, at + .10); }
    if (e.vib) { const o = ctx.createOscillator(), d = ctx.createGain(); o.frequency.value = 4.9 + e.vib * .5; d.gain.setValueAtTime(0, at); d.gain.setValueAtTime(0, at + .30); d.gain.linearRampToValueAtTime(.0052 * e.vib, at + 1.0); d.gain.linearRampToValueAtTime(.0015, at + 2.8); o.connect(d).connect(s.playbackRate); live.push(o); o.start(at); o.stop(at + 4); } // the finger trembles on the string
    if (e.grace) { const h2 = sample(hz * Math.pow(2, 3 / 24), .3, e.long), s2 = ctx.createBufferSource(), g2 = ctx.createGain(); live.push(s2); s2.buffer = h2; g2.gain.setValueAtTime(e.v * .32, Math.max(0, at - .075)); g2.gain.linearRampToValueAtTime(0, at + .02); s2.connect(g2).connect(bus); s2.start(Math.max(0, at - .075)); s2.stop(at + .05); }
    live.push(s); s.onended = () => { live = live.filter(x => x !== s); }; s.connect(g).connect(to); s.start(at);
  }
  const say = { taqsim: Taqsim(), solo: Solo(), three: Three() };
  const hush = () => { const t = ctx.currentTime, old = live; live = []; bus.gain.cancelScheduledValues(t); bus.gain.setValueAtTime(1, t); bus.gain.linearRampToValueAtTime(0, t + .3); for (const s of old) try { s.stop(t + .32); } catch { } bus.gain.setValueAtTime(1, t + .4); };   // when another way of playing is chosen
  const bell = (m, at) => { for (const [i, t, v] of [[-24, 0, .6], [0, .9, .62], [m.s[4], 2.3, .5], [0, 4.1, .6], [-24, 4.1, .5]]) hit(m, { q: i, v }, at + t); };
  return { master, bell, hush, play(m, at, how = 'taqsim') { const p = say[how](m); p.gap ??= (p.close ? 9 : 2.6) + Math.random() * 3.5; for (const e of p.notes) hit(m, e, at + .1 + e.t); return p; } };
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
if (typeof module !== 'undefined') module.exports = { OUD_STRING, MAQAM, Taqsim, Solo, Three };
