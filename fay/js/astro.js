// Sun and Moon as seen from a point on Earth (Meeus, truncated series, topocentric).
const Astro = (() => {
  const R = Math.PI / 180, sin = d => Math.sin(d * R), cos = d => Math.cos(d * R);
  const DAY = 864e5, jd = ms => ms / DAY + 2440587.5;
  const DT = 70 / 86400; // TT-UT, days
  const obl = T => 23.4392911 - 0.0130042 * T;

  function sunGeo(T) {
    const L = 280.46646 + 36000.76983 * T + .0003032 * T * T, M = 357.52911 + 35999.05029 * T;
    const e = .016708634 - .000042037 * T;
    const C = (1.914602 - .004817 * T) * sin(M) + .019993 * sin(2 * M) + .000289 * sin(3 * M);
    const om = 125.04 - 1934.136 * T;
    const lon = L + C - .00569 - .00478 * sin(om);
    const r = 1.000001018 * (1 - e * e) / (1 + e * cos(M + C));
    return { lon, lat: 0, dist: r * 149597870.7 };
  }
  // [D, M, M', F, sinLon 1e-6deg, cosDist 1e-3km]
  const LR = [[0,0,1,0,6288774,-20905355],[2,0,-1,0,1274027,-3699111],[2,0,0,0,658314,-2955968],[0,0,2,0,213618,-569925],[0,1,0,0,-185116,48888],[0,0,0,2,-114332,-3149],[2,0,-2,0,58793,246158],[2,-1,-1,0,57066,-152138],[2,0,1,0,53322,-170733],[2,-1,0,0,45758,-204586],[0,1,-1,0,-40923,-129620],[1,0,0,0,-34720,108743],[0,1,1,0,-30383,104755],[2,0,0,-2,15327,10321],[0,0,1,2,-12528,0],[0,0,1,-2,10980,79661],[4,0,-1,0,10675,-34782],[0,0,3,0,10034,-23210],[4,0,-2,0,8548,-21636],[2,1,-1,0,-7888,24208],[2,1,0,0,-6766,30824],[1,0,-1,0,-5163,-8379],[1,1,0,0,4987,-16675],[2,-1,1,0,4036,-12831],[2,0,2,0,3994,-10445],[4,0,0,0,3861,-11650],[2,0,-3,0,3665,14403],[0,1,-2,0,-2689,-7003],[2,0,-1,2,-2602,0],[2,-1,-2,0,2390,10056],[1,0,1,0,-2348,6322],[2,-2,0,0,2236,-9884],[0,1,2,0,-2120,5751],[0,2,0,0,-2069,0],[2,-2,-1,0,2048,-4950],[2,0,1,-2,-1773,4130],[2,0,0,2,-1595,0],[4,-1,-1,0,1215,-3958],[0,0,2,2,-1110,0],[3,0,-1,0,-892,3258],[2,1,1,0,-810,2616],[4,-1,-2,0,759,-1897],[0,2,-1,0,-713,-2117],[2,2,-1,0,-700,2354],[2,1,-2,0,691,0],[2,-1,0,-2,596,0],[4,0,1,0,549,-1423],[0,0,4,0,537,-1117],[4,-1,0,0,520,-1571],[1,0,-2,0,-487,-1739]];
  const B = [[0,0,0,1,5128122],[0,0,1,1,280602],[0,0,1,-1,277693],[2,0,0,-1,173237],[2,0,-1,1,55413],[2,0,-1,-1,46271],[2,0,0,1,32573],[0,0,2,1,17198],[2,0,1,-1,9266],[0,0,2,-1,8822],[2,-1,0,-1,8216],[2,0,-2,-1,4324],[2,0,1,1,4200],[2,1,0,-1,-3359],[2,-1,-1,1,2463],[2,-1,0,1,2211],[2,-1,-1,-1,2065],[0,1,-1,-1,-1870],[4,0,-1,-1,1828],[0,1,0,1,-1794],[0,0,0,3,-1749],[0,1,-1,1,-1565],[1,0,0,1,-1491],[0,1,1,1,-1475],[0,1,1,-1,-1410],[0,1,0,-1,-1344],[1,0,0,-1,-1335],[0,0,3,1,1107],[4,0,0,-1,1021],[4,0,-1,1,833]];
  function moonGeo(T) {
    const L = 218.3164477 + 481267.88123421 * T - .0015786 * T * T;
    const D = 297.8501921 + 445267.1114034 * T - .0018819 * T * T;
    const M = 357.5291092 + 35999.0502909 * T;
    const m = 134.9633964 + 477198.8675055 * T + .0087414 * T * T;
    const F = 93.272095 + 483202.0175233 * T - .0036539 * T * T;
    const E = 1 - .002516 * T, A1 = 119.75 + 131.849 * T, A2 = 53.09 + 479264.29 * T, A3 = 313.45 + 481266.484 * T;
    let l = 0, r = 0, b = 0;
    for (const [d, s, n, f, a, c] of LR) { const x = d * D + s * M + n * m + f * F, k = E ** Math.abs(s); l += a * k * sin(x); r += c * k * cos(x); }
    for (const [d, s, n, f, a] of B) b += a * E ** Math.abs(s) * sin(d * D + s * M + n * m + f * F);
    l += 3958 * sin(A1) + 1962 * sin(L - F) + 318 * sin(A2);
    b += -2235 * sin(L) + 382 * sin(A3) + 175 * sin(A1 - F) + 175 * sin(A1 + F) + 127 * sin(L - m) - 115 * sin(L + m);
    const nut = -.00478 * sin(125.04 - 1934.136 * T);
    return { lon: L + l / 1e6 + nut, lat: b / 1e6, dist: 385000.56 + r / 1000 };
  }
  function topo(g, T, J, lat, lng) {
    const e = obl(T) + .00256 * cos(125.04 - 1934.136 * T);
    const x = g.dist * cos(g.lat) * cos(g.lon), y0 = g.dist * cos(g.lat) * sin(g.lon), z0 = g.dist * sin(g.lat);
    const y = y0 * cos(e) - z0 * sin(e), z = y0 * sin(e) + z0 * cos(e);
    const Tu = (J - 2451545) / 36525;
    const st = 280.46061837 + 360.98564736629 * (J - 2451545) + .000387933 * Tu * Tu - .00478 * sin(125.04 - 1934.136 * T) * cos(e) + lng;
    const u = Math.atan(.99664719 * Math.tan(lat * R)) / R, a = 6378.14;
    const px = x - a * cos(u) * cos(st), py = y - a * cos(u) * sin(st), pz = z - a * .99664719 * sin(u);
    // to local south/east/up
    const h1 = px * cos(st) + py * sin(st), ea = -px * sin(st) + py * cos(st);
    const so = h1 * sin(lat) - pz * cos(lat), up = h1 * cos(lat) + pz * sin(lat);
    const d = Math.hypot(so, ea, up);
    let alt = Math.asin(up / d) / R;
    const az = (Math.atan2(ea, -so) / R + 360) % 360;
    return { alt, az, dist: d, v: [ea / d, -so / d, up / d], ha: Math.atan2(-ea, h1) / R };
  }
  const refr = a => a > -2 ? a + 1.02 / 60 / Math.tan((a + 10.3 / (a + 5.11)) * R) : a;

  function sky(ms, p) {
    const J = jd(ms), T = (J + DT - 2451545) / 36525;
    const s = topo(sunGeo(T), T, J, p.lat, p.lng), m = topo(moonGeo(T), T, J, p.lat, p.lng);
    const sr = Math.asin(695700 / s.dist) / R, mr = Math.asin(1737.4 / m.dist) / R;
    const dot = s.v[0] * m.v[0] + s.v[1] * m.v[1] + s.v[2] * m.v[2];
    const cx = [s.v[1] * m.v[2] - s.v[2] * m.v[1], s.v[2] * m.v[0] - s.v[0] * m.v[2], s.v[0] * m.v[1] - s.v[1] * m.v[0]];
    const sep = Math.atan2(Math.hypot(...cx), dot) / R;
    // offset of the moon from the sun in solar radii: x to the right of an observer facing the sun, y up
    const dx = (((m.az - s.az + 540) % 360) - 180) * cos(s.alt) / sr, dy = (m.alt - s.alt) / sr;
    const lit = (1 - cos(180 - Math.atan2(m.dist > 0 ? s.dist * sin(sep) : 0, m.dist - s.dist * cos(sep)) / R - 0)) / 2;
    return {
      sun: { alt: refr(s.alt), az: s.az, ha: s.ha }, moon: { alt: refr(m.alt), az: m.az, ha: m.ha, lit: lit },
      ecl: sep < sr + mr ? { x: dx, y: dy, k: mr / sr, mag: (sr + mr - sep) / (2 * sr) } : null, sep
    };
  }
  const sunAlt = (ms, p) => { const J = jd(ms), T = (J + DT - 2451545) / 36525; return topo(sunGeo(T), T, J, p.lat, p.lng).alt; };
  function cross(a, b, p) { // zero of (alt + .833) in [a,b]
    let fa = sunAlt(a, p) + .833;
    for (let i = 0; i < 30; i++) { const c = (a + b) / 2, fc = sunAlt(c, p) + .833; if ((fc > 0) === (fa > 0)) { a = c; fa = fc; } else b = c; }
    return (a + b) / 2;
  }
  // The sun's half-day around ms: previous and next horizon crossings.
  const memo = {};
  function span(ms, p) {
    const c = memo[p.id];
    if (c && ms >= c.a && ms < c.b) return c;
    const up = sunAlt(ms, p) > -.833, st = 6e5; let a = ms, b = ms;
    while ((sunAlt(a, p) > -.833) === up) a -= st;
    while ((sunAlt(b, p) > -.833) === up) b += st;
    return memo[p.id] = { up, a: cross(a, a + st, p), b: cross(b - st, b, p) };
  }
  return { sky, span, sunAlt };
})();
if (typeof module !== 'undefined') module.exports = Astro;
