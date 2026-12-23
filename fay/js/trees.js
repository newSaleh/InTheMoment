// Every day and every place grows its own branches. Lengths are in units of 60 cm.
const Trees = (() => {
  const PI = Math.PI;
  function rng(s) { let a = s >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const hash = str => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

  // --- leaf outlines: triangles in a local frame, stem at the origin, tip at x=1
  function blade(f, n = 10) { // f(t) = half width along the blade
    const v = [];
    for (let i = 0; i < n; i++) {
      const a = i / n, b = (i + 1) / n, p = f(a), q = f(b);
      v.push(a, -p, b, -q, a, p, a, p, b, -q, b, q);
    }
    return v;
  }
  const mesh = {
    scrap: [0, 0, .4, -.32, .4, .32, 1, 0, .4, .32, .4, -.32],
    sidr: blade(t => .40 * Math.pow(Math.sin(PI * Math.pow(t, .78)), .72), 9),
    olive: blade(t => .115 * Math.pow(Math.sin(PI * Math.pow(t, .9)), .8), 7),
    coffee: blade(t => .205 * Math.pow(Math.sin(PI * Math.pow(t, .88)), .85) * (1 + .09 * Math.sin(t * 34)) * (t > .86 ? .55 + (1 - t) * 3.2 : 1), 22),
    palm: blade(t => .030 * Math.min(1, t * 9) * Math.pow(1 - t, .45), 6),
    gap: [0, 0, .25, -.43, .25, .43, .25, -.43, .75, -.43, .25, .43, .25, .43, .75, -.43, .75, .43, .75, -.43, 1, 0, .75, .43],
    round: (() => { const v = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, b = (i + 1) / 12 * 2 * PI; v.push(.5, 0, .5 + .5 * Math.cos(a), .5 * Math.sin(a), .5 + .5 * Math.cos(b), .5 * Math.sin(b)); } return v; })(),
    maple: (() => {
      const pts = [], lobes = [[-2.35, .46], [-1.5, .74], [-.74, .93], [0, 1], [.74, .93], [1.5, .74], [2.35, .46]];
      lobes.forEach(([a, r], i) => {
        const w = .15;
        pts.push([a - w * .95, r * .50], [a - w * .62, r * .70], [a - w * .34, r * .80], [a, r], [a + w * .34, r * .80], [a + w * .62, r * .70], [a + w * .95, r * .50]);
        if (i < 6) pts.push([(a + lobes[i + 1][0]) / 2, .25]);
      });
      const c = pts.map(([a, r]) => [.36 + .64 * r * Math.cos(a), .64 * r * Math.sin(a)]), v = [];
      c.push([.33, 0]);
      for (let i = 0; i < c.length; i++) { const a = c[i], b = c[(i + 1) % c.length]; v.push(.36, 0, a[0], a[1], b[0], b[1]); }
      v.push(0, -.008, .4, -.008, .4, .008, 0, -.008, .4, .008, 0, .008);
      return v;
    })(),
    plane: (() => { // London plane: broad, five shallow lobes
      const c = [[0, 0], [.10, .20], [-.04, .40], [.22, .36], [.30, .56], [.46, .36], [.62, .44], [.66, .22], [1, 0], [.66, -.22], [.62, -.44], [.46, -.36], [.30, -.56], [.22, -.36], [-.04, -.40], [.10, -.20]], v = [];
      for (let i = 0; i < c.length; i++) v.push(.36, 0, ...c[i], ...c[(i + 1) % c.length]); v.push(-.22, -.008, .1, -.008, .1, .008, -.22, -.008, .1, .008, -.22, .008); return v;
    })(),
    fir: (() => { // a flat spray of needles
      const v = [0, -.010, 1, 0, 0, .010]; for (let i = 0; i < 26; i++) for (const k of [-1, 1]) { const x = .03 + i / 27, l = .165 * (1 - .55 * x), a = k * (1.05 - .35 * x), c = Math.cos(a), s = Math.sin(a), w = .0075; v.push(x - w, 0, x + w, 0, x + l * c, l * s); } return v;
    })(),
    athel: (() => { // tamarisk: a spray of thin jointed twigs that hang forward
      const v = [0, -.009, 1, 0, 0, .009]; for (let i = 0; i < 15; i++) for (const k of [-1, 1]) { const x = .05 + i / 17 + (k > 0 ? .03 : 0), l = .36 * (1 - .5 * x), a = k * (.52 - .16 * x + .10 * Math.sin(i * 2.7)), c = Math.cos(a), s = Math.sin(a), w = .0085, mx = x + l * .55 * c, my = l * .55 * s, ex = mx + l * .5, ey = my + k * l * .10; v.push(x, -w, x, w, mx, my + w, x, -w, mx, my + w, mx, my - w, mx, my - w, mx, my + w, ex, ey); } return v;
    })(),
    athelfar: [0, -.05, .45, -.15, .45, .15, 0, -.05, .45, .15, 0, .05, .45, -.15, 1, 0, .45, .15],
    neem: (() => { // a feather of curved leaflets
      const v = [0, -.008, .95, 0, 0, .008]; for (let i = 0; i < 6; i++) for (const k of [-1, 1]) { const x = .12 + i * .145 + (k > 0 ? .05 : 0), l = .36 - Math.abs(i - 2) * .025, a = k * (1.02 - i * .09); let px = x, py = 0, qx = x, qy = 0; for (let j = 1; j <= 6; j++) { const t = j / 6, b = a - k * t * .55, w = .062 * Math.pow(Math.sin(Math.PI * Math.min(.999, .06 + t * .94)), .8), X = x + l * t * Math.cos((a + b) / 2), Y = l * t * Math.sin((a + b) / 2), nx = -Math.sin(b) * w, ny = Math.cos(b) * w; v.push(px, py, qx, qy, X + nx, Y + ny, qx, qy, X + nx, Y + ny, X - nx, Y - ny); px = X + nx; py = Y + ny; qx = X - nx; qy = Y - ny; } }
      return v;
    })(),
    gumm: blade(t => .43 * Math.pow(Math.sin(PI * Math.pow(t, .62)), .62), 12),
    naranj: blade(t => t < .16 ? .012 + .06 * Math.sin(PI * t / .16) : .27 * Math.pow(Math.sin(PI * Math.pow((t - .16) / .84, .86)), .75), 16),
    firfar: [0, -.13, .5, -.10, .5, .10, 0, -.13, .5, .10, 0, .13, .5, -.10, 1, 0, .5, .10],
    talh: (() => { // a whole bipinnate leaf of tiny leaflets
      const v = [], tri = (a, b, c) => v.push(...a, ...b, ...c);
      const el = (x, y, a, l, w) => { const c = Math.cos(a), s = Math.sin(a), P = (u, k) => [x + u * l * c - k * w * s, y + u * l * s + k * w * c]; tri(P(0, 0), P(.45, 1), P(.45, -1)); tri(P(1, 0), P(.45, 1), P(.45, -1)); };
      tri([0, -.008], [.86, 0], [0, .008]);
      for (let i = 0; i < 5; i++) for (const sd of [-1, 1]) {
        const x = .24 + i * .15, a = sd * (1.12 - i * .13), l = .42 - Math.abs(i - 2) * .035;
        const c = Math.cos(a), s = Math.sin(a);
        tri([x - .005 * s, .005 * c], [x + .005 * s, -.005 * c], [x + l * c, l * s]);
        for (let j = 1; j < 8; j++) { const u = j / 8 * l; for (const k of [-1, 1]) el(x + u * c, u * s, a + k * 1.15, .078, .019); }
      }
      return v;
    })()
  };

  // the same leaf seen from far off, for the blurred layer
  mesh.far = (() => { const v = []; for (let i = 0; i < 5; i++) for (const sd of [-1, 1]) { const x = .24 + i * .15, a = sd * (1.12 - i * .13), l = .45 - Math.abs(i - 2) * .035, c = Math.cos(a), s = Math.sin(a), w = .038; v.push(x, 0, x + l * .5 * c - w * s, l * .5 * s + w * c, x + l * .5 * c + w * s, l * .5 * s - w * c, x + l * c, l * s, x + l * .5 * c - w * s, l * .5 * s + w * c, x + l * .5 * c + w * s, l * .5 * s - w * c); } return v; })();

  function make(species, seed, frac = 1) {
    const r = rng(seed), rr = (a, b) => a + (b - a) * r();
    const leaves = {}, wood = [[], [], []];
    const leaf = (m, L, B, x, y, ang, size, w = 1) => {
      const k = r(); if (m === 'gap' ? frac < .5 : k > frac && m !== 'round') return;
      ((leaves[m] ??= [[], [], []])[L]).push(B.x, B.y, x - B.x, y - B.y, ang, size, r() * 6.283, w, B.ph, B.amp);
    };
    const seg = (L, B, x0, y0, x1, y1, w0, w1) => wood[L].push(x0 - B.x, y0 - B.y, x1 - B.x, y1 - B.y, B.x, B.y, w0, w1, B.ph, B.amp);
    function limb(L, B, x, y, dir, len, w, n, bend, wob, cb) {
      const st = len / n;
      for (let i = 0; i < n; i++) {
        const t = i / n, nx = x + Math.cos(dir) * st, ny = y + Math.sin(dir) * st;
        seg(L, B, x, y, nx, ny, w * (1 - .8 * t), w * (1 - .8 * (t + 1 / n)));
        cb && cb(i, nx, ny, dir, t + 1 / n);
        x = nx; y = ny; dir += bend / n + rr(-wob, wob);
      }
    }
    const base = (x, y, amp) => ({ x, y, ph: r() * 6.283, amp });
    // branches come from above and from either side; three depths
    const spread = (L, n, fn) => { for (let i = 0; i < n; i++) fn(L, -4 + 8 * (i + rr(.1, .9)) / n, i); };

    // the crown further off: so many small leaves that only pinholes stay open, and each one projects the sun
    const crown = (size, depth, wide = 1) => {
      const g = Array.from({ length: 77 }, () => r()), at = (x, y) => g[((x % 11) + 11) % 11 + 11 * y]; // smooth noise that wraps in x
      const nz = (x, y) => { const u = (x + 4) / 8 * 11, v = (y + 1.8) / 3.9 * 5, i = Math.floor(u), j = Math.floor(v), e = u - i, f = v - j, s = e * e * (3 - 2 * e), t = f * f * (3 - 2 * f); return (at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t; };
      const st = .32;
      for (let x = -4; x < 3.99; x += st) for (let y = -1.7; y < 1.9; y += st) {
        const d = depth * smooth(.34, .60, nz(x, y)) * (.45 + .55 * smooth(-1.5, .4, y)), B = base(x + rr(0, st), y + rr(0, st) + .5, 1.2);
        for (let n = d * st * st / (size * size * .34 * wide); n > r(); n--) leaf('scrap', 0, B, x + rr(0, st), y + rr(0, st), rr(0, 6.283), size * rr(.7, 1.35), wide);
      }
      for (let x = -4; x < 3.99; x += .19) for (let y = -1.7; y < 1.9; y += .19) {
        const X = x + rr(0, .15), Y = y + rr(0, .15);
        if (depth * smooth(.34, .60, nz(X, Y)) * (.45 + .55 * smooth(-1.5, .4, Y)) > 2.6 && r() < .62) leaf('gap', 0, base(X, Y + .6, 1.2), X, Y, rr(0, 6.283), rr(.07, .115), rr(.7, 1));
      }
    };
    const G = {
      sidr() {
        const br = (L, x) => {
          const top = r() < .75, y = top ? rr(1.0, 2.3) : rr(-1.6, .6), dir = top ? rr(-2.7, -.45) : (r() < .5 ? rr(.2, 1.1) : rr(2.0, 2.9));
          const B = base(x, y, 1);
          limb(L, B, x, y, dir, rr(1.8, 3), .038, 22, rr(-.5, .5), .10, (i, X, Y, D, t) => {
            const sd = i % 2 ? 1 : -1;
            limb(L, B, X, Y, D + sd * rr(.6, 1.1), rr(.35, .8) * (1.1 - t * .6), .010, 9, -sd * rr(.2, .7), .22, (j, u, v, e) => {
              leaf('sidr', L, B, u, v, e + (j % 2 ? 1 : -1) * rr(.5, 1.1), rr(.075, .125));
            });
          });
        };
        crown(.17, 7.5); spread(0, 9, br); spread(1, 9, br); spread(2, 3, br);
      },
      talh() {
        const br = (L, x) => {
          const y = rr(.5, 2.2), B = base(x, y, .8);
          limb(L, B, x, y, r() < .5 ? rr(-1.0, .1) : rr(3.0, 4.1), rr(1.8, 3.2), .045, 20, rr(-.5, .5), .16, (i, X, Y, D) => {
            const sd = i % 2 ? 1 : -1;
            for (const k of [-1, 1]) seg(L, B, X, Y, X + Math.cos(D + k * 1.3) * .10, Y + Math.sin(D + k * 1.3) * .10, .007, .001);
            limb(L, B, X, Y, D + sd * rr(.6, 1.2), rr(.3, .7), .012, 6, 0, .25, (j, u, v, e) => { leaf(L ? 'talh' : 'far', L, B, u, v, e + (j % 2 ? 1 : -1) * rr(.5, 1.2), rr(.22, .34)); });
          });
        };
        crown(.16, 7); spread(0, 10, br); spread(1, 8, br); spread(2, 2, br);
      },
      olive() {
        const br = (L, x) => {
          const y = rr(.3, 2.2), B = base(x, y, 1.1);
          limb(L, B, x, y, rr(-2.8, -.3), rr(1.6, 2.8), .035, 18, rr(-.4, .4), .10, (i, X, Y, D, t) => {
            const sd = i % 2 ? 1 : -1;
            limb(L, B, X, Y, D + sd * rr(.4, .9), rr(.5, 1.0) * (1.1 - .5 * t), .010, 11, sd * rr(-.3, .4), .12, (j, u, v, e) => {
              for (const k of [-1, 1]) leaf('olive', L, B, u, v, e + k * rr(.45, .95), rr(.15, .23), rr(.6, 1.15));
              if (r() < .035) leaf('round', L, B, u, v, rr(-2, -1), .055);
            });
          });
        };
        crown(.18, 6.5, .7); spread(0, 9, br); spread(1, 8, br); spread(2, 3, br);
      },
      coffee() {
        const br = (L, x) => {
          const y = rr(-.6, 2.0), right = r() < .5, B = base(x, y, .75);
          limb(L, B, x, y, right ? rr(-.6, .3) : PI + rr(-.3, .6), rr(1.6, 2.6), .022, 13, (right ? -1 : 1) * rr(.2, .7), .05, (i, X, Y, D, t) => {
            for (const k of [-1, 1]) leaf('coffee', L, B, X, Y, D + k * rr(.7, 1.15) - (right ? .25 : -.25), rr(.30, .46) * (1.05 - .35 * t));
            if (t < .75) for (let c = 0; c < 5; c++) if (r() < .6) leaf('round', L, B, X + rr(-.03, .03), Y + rr(-.02, .02), rr(0, 6.28), rr(.045, .06));
          });
        };
        crown(.22, 6); spread(0, 10, br); spread(1, 9, br); spread(2, 3, br);
      },
      maple() {
        const br = (L, x) => {
          const y = rr(.2, 2.3), B = base(x, y, .85);
          limb(L, B, x, y, rr(-2.9, -.2), rr(1.8, 3.2), .036, 20, rr(-.5, .5), .11, (i, X, Y, D, t) => {
            const sd = i % 2 ? 1 : -1;
            limb(L, B, X, Y, D + sd * rr(.45, .9), rr(.35, .9) * (1.15 - .6 * t), .011, 7, -sd * rr(0, .5), .16, (j, u, v, e) => {
              if (j % 2) return;
              for (const k of [-1, 1]) leaf('maple', L, B, u, v, e + k * rr(.4, 1.2) - .1, rr(.17, .26));
            });
          });
        };
        crown(.18, 5); spread(0, 9, br); spread(1, 7, br); spread(2, 2, br);
      },
      plane() {
        const br = (L, x) => {
          const y = rr(.3, 2.3), B = base(x, y, .85);
          limb(L, B, x, y, rr(-2.9, -.2), rr(1.8, 3.1), .042, 20, rr(-.5, .5), .13, (i, X, Y, D, t) => {
            const sd = i % 2 ? 1 : -1;
            limb(L, B, X, Y, D + sd * rr(.5, 1), rr(.4, .9) * (1.15 - .6 * t), .012, 6, -sd * rr(0, .5), .2, (j, u, v, e) => { leaf('plane', L, B, u, v, e + (j % 2 ? 1 : -1) * rr(.4, 1.2), rr(.22, .34)); });
            if (r() < .10) { const l = rr(.16, .28); seg(L, B, X, Y, X, Y - l, .006, .005); leaf('round', L, B, X, Y - l, -1.57, .085); } // the hanging seed balls stay all winter
          });
        };
        crown(.17, 3.6); spread(0, 7, br); spread(1, 5, br); spread(2, 2, br);
      },
      fir() {
        const br = (L, x, i) => {
          const right = r() < .5, y = rr(-.6, 2.1), B = base(right ? x + 1.2 : x - 1.2, y, .7), dir = right ? PI + rr(-.1, .45) : rr(-.45, .1);
          limb(L, B, B.x, y, dir, rr(1.9, 3), .040, 20, (right ? 1 : -1) * rr(.1, .5), .05, (j, X, Y, D, t) => {
            for (const k of [-1, 1]) { const len = rr(.42, .78) * (1.15 - .75 * t); leaf(L ? 'fir' : 'firfar', L, B, X, Y, D + k * rr(.55, .95), len); if (len > .5) leaf(L ? 'fir' : 'firfar', L, B, X + .12 * Math.cos(D + k * .8), Y + .12 * Math.sin(D + k * .8), D + k * rr(.1, .4), len * .7); }
          });
        };
        crown(.15, 3.8); spread(0, 11, br); spread(1, 8, br); spread(2, 3, br);
      },
      neem() {
        const br = (L, x) => {
          const y = rr(.3, 2.3), B = base(x, y, 1);
          limb(L, B, x, y, rr(-2.8, -.3), rr(1.7, 2.9), .034, 17, rr(-.4, .4), .11, (i, X, Y, D, t) => {
            const sd = i % 2 ? 1 : -1; limb(L, B, X, Y, D + sd * rr(.5, 1), rr(.25, .6), .010, 4, -sd * rr(0, .4), .15, (j, u, v, e) => leaf('neem', L, B, u, v, e + (j % 2 ? 1 : -1) * rr(.2, .8), rr(.36, .56)));
          });
        };
        crown(.17, 5.5, .8); spread(0, 9, br); spread(1, 7, br); spread(2, 2, br);
      },
      gumm() { // sycamore fig: broad leaves, and the figs on the bare wood
        const br = (L, x) => {
          const y = rr(.3, 2.3), B = base(x, y, .85);
          limb(L, B, x, y, rr(-2.9, -.2), rr(1.7, 2.9), .050, 17, rr(-.5, .5), .12, (i, X, Y, D, t) => {
            const sd = i % 2 ? 1 : -1; limb(L, B, X, Y, D + sd * rr(.5, 1), rr(.3, .7) * (1.15 - .6 * t), .014, 6, -sd * rr(0, .5), .18, (j, u, v, e) => leaf('gumm', L, B, u, v, e + (j % 2 ? 1 : -1) * rr(.4, 1.1), rr(.17, .27)));
            if (r() < .16) for (let c = 0; c < 4; c++) leaf('round', L, B, X + rr(-.05, .05), Y - rr(.02, .10), rr(0, 6.28), rr(.05, .065));
          });
        };
        crown(.20, 6); spread(0, 9, br); spread(1, 7, br); spread(2, 2, br);
      },
      naranj() { // bitter orange, with its fruit
        const br = (L, x) => {
          const y = rr(.2, 2.2), B = base(x, y, .85);
          limb(L, B, x, y, rr(-2.8, -.3), rr(1.5, 2.6), .034, 16, rr(-.5, .5), .12, (i, X, Y, D, t) => {
            const sd = i % 2 ? 1 : -1; limb(L, B, X, Y, D + sd * rr(.5, 1), rr(.3, .7) * (1.1 - .5 * t), .011, 7, -sd * rr(0, .5), .15, (j, u, v, e) => leaf('naranj', L, B, u, v, e + (j % 2 ? 1 : -1) * rr(.45, 1.1), rr(.19, .29)));
            if (r() < .10) { const l = rr(.05, .10); seg(L, B, X, Y, X, Y - l, .009, .007); leaf('round', L, B, X, Y - l, -1.57, rr(.15, .19)); }
          });
        };
        crown(.18, 6); spread(0, 9, br); spread(1, 7, br); spread(2, 2, br);
      },
      orange() { G.naranj(); },
      athel() {
        const br = (L, x) => {
          const y = rr(.6, 2.4), B = base(x, y, 1.35);
          limb(L, B, x, y, rr(-2.6, -.5), rr(1.6, 2.8), .030, 18, rr(-.4, .4), .11, (i, X, Y, D, t) => {
            const sd = i % 2 ? 1 : -1;
            limb(L, B, X, Y, D + sd * rr(.4, .9), rr(.5, 1.1) * (1.15 - .5 * t), .009, 8, (Math.cos(D) > 0 ? -1 : 1) * rr(.3, .9), .10, (j, u, v, e) => { // the twigs bow to the ground
              const down = e + (-PI / 2 - e) * .35; leaf(L ? 'athel' : 'athelfar', L, B, u, v, down + (j % 2 ? 1 : -1) * rr(.15, .6), rr(.26, .44));
            });
          });
        };
        crown(.13, 4.2, .55); spread(0, 9, br); spread(1, 7, br); spread(2, 2, br);
      },
      palm() {
        const br = (L, x, i) => {
          const right = i % 2, y = rr(-.9, 2.1), px = x - (right ? 1.4 : -1.4), B = base(px, y, .55);
          const len = rr(3.0, 4.0), n = 74, dir = right ? rr(-.15, .75) : PI - rr(-.15, .75);
          limb(L, B, px, y, dir, len, .034, n, (right ? -1 : 1) * rr(.7, 1.5), .004, (j, X, Y, D, t) => {
            if (t < .06) return;
            const l = .74 * Math.pow(Math.sin(PI * Math.min(1, .16 + t * .82)), .6);
            for (const k of [-1, 1]) leaf('palm', L, B, X, Y, D + k * (1.05 - .55 * t + rr(-.09, .09)) , l * rr(.88, 1.08), rr(.75, 1.3));
          });
        };
        spread(0, 13, br); spread(1, 5, br); spread(2, 2, br);
      }
    };
    G[species]();
    return { leaves, wood };
  }

  const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // How much of the foliage is on the tree on a given day of the year (1..366)
  const foliage = (sp, doy) => sp === 'plane' ? (doy < 200 ? .03 + .97 * smooth(102, 132, doy) : 1 - .97 * smooth(312, 346, doy)) : sp !== 'maple' ? 1 : doy < 200 ? smooth(88, 118, doy) : 1 - .94 * smooth(322, 362, doy) - .06 * smooth(362, 380, doy);
  return { mesh, make, foliage, hash, rng };
})();
