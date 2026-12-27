// Real light, filmed by people in many places and given free on Pexels. Long quiet looks from a camera that mostly stands still.
// A film is chosen by how high the sun stands over the city now, not by the name of the hour: the first hour of a winter day in Seattle and of a
// summer day in Riyadh have very different suns.
// [id on Pexels, file, speed, which part stays in view on a tall or a wide screen, what it shows, the lowest sun, the highest sun (degrees), more]
// more: s = r, only while the sun climbs, or s, only while it sinks. L = how bright the film is, 0..1, measured. clock = [a, b], a film of a whole dawn or
// dusk, seen at the very instant when its sun stands where the sun stands now: a at its first picture, b at its last.
// m: m = only while the moon is really up there; M = and more than half of it is lit; n = and it is a thin moon; w = only in a real wind; p = only between clouds
const H = 'hd_1920_1080_', V = 'hd_1080_1920_', W = 'hd_2048_1080_';
const LAMPS = [
  [7779673, H + '30fps', 1, '55% 50%', 'ضوءُ مصباحٍ من بين أوراق الشجر', -90, -9, {}], [2876665, H + '24fps', 1, '42% 50%', 'طريقٌ في الليل من وراء زجاج السيارة', -90, -13, {}],
  [15676167, H + '24fps', .8, '53% 40%', 'فانوسٌ معلّقٌ في شجرة', -90, -9, {}], [6183926, W + '24fps', .8, '50% 50%', 'مصباحُ شارع', -90, -8, {}], [5798104, H + '25fps', 1, '80% 50%', 'قطٌّ عند شبّاكٍ مضاء', -90, -13, {}]
];
const TREE = [8064142, H + '30fps', 1, '50% 50%', 'شجرةٌ بين الليل والفجر، كما هي والشمس حيث هي الآن', -17, -4.5, { clock: [-17, -4.5], deep: .62 }];
const MOONS = [
  [9466665, H + '24fps', .7, '49% 50%', 'القمرُ فوق البحر', -90, -9, { m: 'M' }], [5992509, H + '30fps', .8, '54% 40%', 'القمر من بين الأغصان', -90, -9, { m: 'M' }], [14019782, H + '30fps', .8, '50% 50%', 'بدرٌ خلف الشجر', -90, -9, { m: 'M' }],
  [6924608, 'hd_1080_1920_24fps', .8, '50% 32%', 'ضوءُ القمر على البحر', -90, -9, { m: 'M' }], [11319504, H + '25fps', .6, '50% 45%', 'القمر وراء غيمٍ يمشي', -90, -9, { m: 'M' }],
  [6316944, 'hd_1080_1920_25fps', .7, '50% 28%', 'قمرٌ فوق الشجر وسماءٌ بنفسجيّة', -9, -5, { m: 'M' }], [4814493, H + '25fps', .8, '80% 50%', 'القمر من بين الأوراق', -3.5, -.5, { m: 'M', L: .42 }],
  [12521230, H + '24fps', 1, '40% 50%', 'آخرُ الشمس على شجرٍ عارٍ، وقمرٌ صغير', -1, 5, { m: 'm' }], [1326148, H + '30fps', .8, '35% 50%', 'هلالٌ في سماءٍ بدأت تبيضّ', -5, 0, { m: 'n', L: .49 }]
];
// an open sky
const FILMS = [...LAMPS.map(f => [...f.slice(0, 6), -14, f[7]]), ...MOONS, TREE,
  [10650641, H + '25fps', .8, '50% 50%', 'أغصانٌ تحت النجوم', -90, -16, {}],
  // before the sun and after it
  [9352909, H + '30fps', .8, '50% 50%', 'شجرٌ مظلم وسماءٌ فيها بقيّةُ زرقة', -5, -3, { L: .21 }],
  [12901553, H + '24fps', .8, '50% 40%', 'الصحراء قبل أن تطلع الشمس', -4.5, -.8, { L: .32 }], [9697387, H + '24fps', .6, '50% 60%', 'غيمٌ ورديٌّ فوق الشجر', -4.5, -.8, { L: .41 }],
  [3830175, H + '30fps', 1, '50% 50%', 'البحرُ والشمسُ تحت الأفق', -3.5, -.8, { L: .46 }], [5451222, H + '30fps', 1, '40% 50%', 'طيورٌ تعود وفي السماء بقيّةُ حمرة', -5, -.8, { s: 's', L: .27 }],
  // the sun on the horizon
  [2288346, H + '25fps', 1, '72% 60%', 'الشمس تطلع من البحر', -.8, 2, { s: 'r', clock: [-.8, 2.4] }], [20049341, V + '30fps', 1, '50% 60%', 'شمسٌ حمراء عند الأفق', -.8, 2.5, { L: .5 }],
  [18309548, H + '30fps', .8, '40% 50%', 'أوّلُ الشمس على حقلٍ فيه ضباب', .5, 6, { s: 'r', L: .42 }], [5192033, V + '30fps', .8, '50% 40%', 'شمسُ أوّل الصباح من وراء زجاجٍ مبلول', 1, 7, { s: 'r', L: .47 }],
  [5958064, 'hd_1046_1862_30fps', .8, '50% 50%', 'قصبٌ والشمس تغرب وراء الماء', -.8, 3.5, { s: 's', L: .5 }], [20453804, H + '30fps', 1, '55% 50%', 'الغروب على جدار: ظلُّ شجرةٍ يصعد حتى يغيب الضوء', 0, 9, { s: 's', clock: [9, 0] }],
  // a low sun, long shadows
  [15308529, V + '30fps', 1, '50% 45%', 'رجلٌ يمشي في طريقٍ ترابيٍّ أوّلَ الصباح', 2, 11, { s: 'r', L: .37 }], [6327822, H + '24fps', .8, '28% 50%', 'الشمس من بين الشجر، والأرض ما زالت مظلمة', 2.5, 10, { s: 'r', L: .28 }],
  [5387243, H + '30fps', 1, '50% 50%', 'رجلٌ يمرّ تحت شجرةٍ والشمس في وجهه', 6, 16, { s: 'r', L: .34 }], [18775985, H + '60fps', .8, '42% 60%', 'صباحٌ في المدينة المنورة، والشمس بين الأروقة', 6, 16, { s: 'r', L: .48 }],
  [18735298, H + '25fps', .7, '58% 40%', 'ظلالُ شجرٍ على بيتٍ قبل الغروب', 3, 12, { s: 's', L: .38 }], [14350944, H + '50fps', .8, '72% 50%', 'راعٍ وغنمُه في آخر النهار', 8, 20, { s: 's', L: .43 }],
  [18303376, H + '60fps', .8, '72% 50%', 'شمسٌ واطئة على ماءٍ ساكن', 5, 12, { L: .5 }], [856183, H + '25fps', .9, '60% 50%', 'قصبٌ يميل مع الريح في شمسٍ مائلة', 12, 30, { L: .43 }],
  // the middle of the morning and of the afternoon
  [5712539, V + '25fps', 1, '50% 50%', 'ضوءُ نافذةٍ على جدارٍ معتم', 13, 22, { L: .27 }], [5732088, H + '30fps', .8, '40% 60%', 'ظلُّ نبتةٍ على جدارٍ أصفر', 13, 25, { L: .68 }], [4238474, H + '30fps', .8, '50% 50%', 'مقعدٌ خالٍ وظلُّ شجرةٍ على الجدار', 18, 45, { L: .46 }],
  [4238473, H + '30fps', .8, '45% 50%', 'ظلُّ شجرةٍ على جدار', 22, 55, { s: 's', L: .44 }], [4238475, H + '30fps', .8, '50% 30%', 'غصنٌ متدلٍّ وظلُّه على الجدار', 22, 60, { s: 'r', L: .47 }],
  // a high sun
  [854116, H + '25fps', .8, '14% 50%', 'شبّاكٌ مفتوحٌ على حديقة، والهواء في الستارة', 28, 90, { L: .54 }], [856694, H + '25fps', .8, '20% 50%', 'حقلُ قمحٍ تحت شمسٍ عالية', 34, 90, { L: .47 }],
  [12227815, V + '30fps', .8, '50% 45%', 'سرخسٌ وظلُّه على جدارٍ في الشمس', 34, 90, { L: .42 }], [11025693, W + '30fps', .7, '50% 50%', 'ظلُّ شجرةٍ على خرسانة', 45, 90, { L: .4 }],
  // between clouds
  [855103, H + '30fps', .8, '50% 60%', 'غيمٌ يمشي فوق الشجر', 18, 90, { m: 'p', L: .62 }], [5969696, H + '30fps', .8, '66% 50%', 'شجرةٌ عارية وغيمٌ رقيق', 14, 90, { m: 'p', L: .55 }], [5288417, H + '30fps', 1, '48% 50%', 'الشمس تصعد وراء الغيم', 0, 13, { s: 'r', m: 'p', clock: [0, 13] }]
];
// other skies: when the sky over the city is grey, the film has no sun in it
const DIM = [[9352909, H + '30fps', .8, '50% 50%', 'شجرٌ مظلم في آخر الضوء', -9, -3, { L: .21 }]];
const SKIES = {
  grey: [...LAMPS, [13674123, V + '60fps', .7, '50% 60%', 'غيمُ الليل يمشي وراء شجرة', -90, -9, {}], ...DIM,
    [3725896, W + '24fps', .9, '50% 50%', 'بحرٌ تحت سماءٍ ثقيلة', -4, 14, { L: .42 }], [6479702, H + '24fps', 1, '60% 50%', 'طريقٌ ترابيٌّ رطب', 2, 20, { L: .46 }], [2866155, H + '30fps', 1, '63% 50%', 'عشبٌ في الريح تحت غيمٍ رماديّ', 5, 90, { L: .45 }],
    [5354605, H + '30fps', 1, '75% 50%', 'تلٌّ وشجرٌ تحت سماءٍ رماديّة', 14, 90, { L: .66 }], [8101442, 'hd_1080_1662_30fps', 1, '50% 80%', 'شجرةٌ تحت غيمٍ لا شمس فيه', 20, 90, { L: .7 }],
    [1730394, H + '25fps', 1, '42% 50%', 'نخيلٌ في ريحٍ قويّة', 0, 90, { m: 'w', L: .52 }]],
  mist: [...LAMPS, ...DIM, [6479702, H + '24fps', 1, '60% 50%', 'طريقٌ ترابيٌّ وضباب', -3, 90, { L: .46 }]],
  rain: [[4458918, H + '30fps', .9, '45% 50%', 'مطرٌ على الزجاج، ومصباحٌ في الشارع', -90, -4, {}],
    [12028409, V + '25fps', 1, '50% 50%', 'أوراقٌ تحت المطر', -4, 20, { L: .16 }], [9990359, H + '30fps', 1, '40% 50%', 'شجرٌ وبيتٌ من وراء زجاجٍ يسيل عليه المطر', -4, 90, { L: .43 }], [3864101, H + '25fps', 1, '50% 50%', 'مطرٌ وريحٌ في الشجر', 0, 90, { L: .42 }],
    [15442191, 'hd_1080_1922_60fps', 1, '50% 50%', 'طريقٌ تحت المطر', 0, 25, { L: .55 }], [3939516, H + '30fps', 1, '12% 50%', 'مطرٌ على زجاج السيارة', 8, 90, { L: .49 }]],
  snow: [[19765526, V + '30fps', 1, '50% 60%', 'ثلجٌ في ضوء مصباح', -90, -5, {}], [10931440, H + '30fps', 1, '60% 50%', 'ثلجٌ ينزل في غابة', -5, 20, { L: .42 }], [14034821, 'hd_1080_1920_24fps', 1, '50% 50%', 'ثلجٌ على شجرةٍ عارية', -3, 90, { L: .39 }], [6417282, 'hd_1080_1356_30fps', 1, '30% 85%', 'ثلجٌ ينزل وشجرةٌ وحدها', 10, 90, { L: .7 }]]
};
// how bright a picture may be when the sun stands at a: from deep dusk to noon it only grows
const GLOW = [[-9, .1], [-7, .15], [-4, .26], [-.8, .36], [3, .42], [10, .47], [20, .51], [35, .54], [60, .58]];
FILMS.glow = (f, a, dull) => {
  const o = f[7]; if (o.deep) return o.deep + (1 - o.deep) * Math.max(0, Math.min(1, (a - f[5]) / (f[6] - f[5]))); if (!o.L) return 1; let i = 1; while (i < GLOW.length - 1 && GLOW[i][0] < a) i++;
  const [x, p] = GLOW[i - 1], [y, q] = GLOW[i], g = p + (q - p) * Math.max(0, Math.min(1, (a - x) / (y - x))); return Math.max(.5, Math.min(dull ? 1.05 : a < 13 ? 1 : 1.2, g * (dull ? .88 : 1) / o.L));
};
// a: how high the sun is. up: it climbs. w: the weather there now, or nothing. moon: where the moon is. n: a word that changes with the day and the city
FILMS.pick = (a, up, w, moon, n, wide) => {
  const L = !w ? FILMS : w.s ? SKIES.snow : w.r > .05 ? SKIES.rain : w.f ? SKIES.mist : w.c > .8 ? SKIES.grey : FILMS;
  const fits = f => { const o = f[7], m = o.m; return a >= f[5] && a < f[6] + (f[6] === 90) && (!o.s || o.s === (up ? 'r' : 's')) && (!m || (m === 'w' ? !!w && w.w > 7 : m === 'p' ? !!w && w.c > .35 : moon.alt > 5 && (m === 'm' || (m === 'M' ? moon.lit > .5 : moon.lit < .4)))); };
  let A = L.filter(fits); const own = A.filter(f => f[7].m); if (own.length && (a < -.8 || a > 13 || own.every(f => f[7].m !== 'm' && f[7].m !== 'M' && f[7].m !== 'n'))) A = own;    // the moon that is there, the wind that blows, the clouds that pass come first, but not before the sun itself
  if (wide) { const B = A.filter(f => { const [, x, y] = f[1].split('_'); return +x > +y; }); if (B.length) A = B; }
  // each film draws a lot for the day, so that the one that is on stays on until its light is over
  let best = null, top = -1; for (const f of A) { let h = 2166136261; for (const c of n + up + f[0]) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h = (h ^ h >>> 16) >>> 0; if (h > top) { top = h; best = f; } } return best;
};
FILMS.all = () => [...FILMS, ...Object.values(SKIES).flat()];
const Films = box => {
  const url = f => `https://videos.pexels.com/video-files/${f[0]}/${f[0]}-${f[1]}.mp4`, SLOW = 1.8;
  const make = () => { const v = document.createElement('video'); v.muted = v.defaultMuted = v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.crossOrigin = 'anonymous'; v.disableRemotePlayback = true; v.setAttribute('aria-hidden', 'true'); box.append(v); return v; };
  const two = [make(), make()]; let on = -1, film = null, want = null, wait = 0, turn = 0, blocked = null, quiet = false; const api = { ready: false, failed: 0, get now() { return film && on >= 0 ? { f: film, t: two[on].currentTime, v: two[on] } : null; } };
  // the next film starts out of sight and comes over the one before it. A film that ends is followed by itself in the same way
  function start(f) {
    want = f; clearTimeout(wait); const my = ++turn, i = on === 0 ? 1 : 0, v = two[i], old = two[1 - i], src = url(f);
    const fail = () => { if (my !== turn) return; want = null; if (on < 0 || film !== f) { api.failed = performance.now(); api.ready = false; two.forEach(x => { x.classList.remove('in'); x.pause(); }); on = -1; film = null; } };
    v.onerror = fail; v.ontimeupdate = null; wait = setTimeout(fail, 14000);
    v.onplaying = () => {
      if (my !== turn) return; clearTimeout(wait); v.onplaying = null; hid = false; v.style.transitionDuration = ''; on = i; film = f; want = null; api.ready = true; api.failed = 0; v.style.zIndex = 1; old.style.zIndex = 0; tune(); v.classList.add('in');
      setTimeout(() => { if (two[on] === v) { old.classList.remove('in'); old.pause(); } }, SLOW * 1000 + 100); if (api.still) v.pause();
      v.ontimeupdate = () => { if (two[on] === v && !want && !f[7].clock && v.duration && (v.duration - v.currentTime) / f[2] < SLOW + .4) start(f); };
    };
    if (v.src !== src) v.src = src; else v.currentTime = 0; v.style.objectPosition = f[3]; v.playbackRate = v.defaultPlaybackRate = f[2]; lit(v, f); go(v);
  }
  // a phone that saves its battery lets a film start only by a touch
  const go = v => v.play()?.catch(e => { if (e.name === 'NotAllowedError') { blocked = v; clearTimeout(wait); } });
  for (const t of ['touchend', 'click']) addEventListener(t, () => { if (blocked) { const v = blocked; blocked = null; go(v); } }, { passive: true });
  // the light of this instant: a film of a whole dawn stands at its picture for the sun now, and any other is as bright as the hour allows
  let sun = 0, dull = false, seekAt = 0; const at = f => { const [a, b] = f[7].clock, v = two[on < 0 ? 0 : on]; return Math.max(.02, Math.min(1, (sun - a) / (b - a))) * ((v.duration || 8) - .1); };
  const lit = (v, f) => { const g = FILMS.glow(f, sun, dull).toFixed(3); if (v.dataset.g !== g) { v.dataset.g = g; v.style.filter = g === '1.000' ? '' : `brightness(${g})`; } };
  // a film whose light belongs to another hour does not stay under the name of this one: it goes dark at once and the right one comes up from the dark
  let hid = false; const hide = h => { if (hid === h || on < 0) return; hid = h; const v = two[on]; v.style.transitionDuration = h ? '.3s' : ''; v.classList.toggle('in', !h); };
  const tune = () => { if (on < 0 || !film) return; const v = two[on], off = Math.max(film[5] - sun, sun - film[6]); hide(off > .8); lit(v, film); if (film[7].clock) { if (!v.paused) v.pause(); const t = at(film), n = performance.now(); if (!v.seeking && n - seekAt > 90 && Math.abs(v.currentTime - t) > .03) { seekAt = n; v.currentTime = t; } } };
  const same = f => (want || film)?.[0] === f[0];
  return Object.assign(api, {
    light(a, d) { sun = a; dull = d; tune(); },
    show(f) { quiet = false; if (!same(f)) start(f); else if (!api.still && on >= 0 && film && !film[7].clock && two[on].paused && !blocked) go(two[on]); },
    rest() { if (!quiet) { quiet = true; two.forEach(v => v.pause()); } },
    stop() { if (on < 0 && !want) return; turn++; clearTimeout(wait); want = film = null; on = -1; api.ready = false; two.forEach(v => { v.classList.remove('in'); v.pause(); }); },
    // an instant of a film again, for a print whose picture is no longer kept here
    grab: (id, t) => new Promise((ok, no) => { const f = FILMS.all().find(x => x[0] === id); if (!f) return no(); const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.crossOrigin = 'anonymous'; v.preload = 'auto'; const s = setTimeout(no, 15000); v.onerror = no; v.onloadeddata = () => { v.onseeked = () => { clearTimeout(s); ok({ f, t, v }); }; v.currentTime = Math.max(.01, t); }; v.src = url(f); }),
    // black and white, as the camera of this page prints
    print({ f, v }, w, shape) {
      const h = Math.round(w / shape), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }), k = Math.max(w / v.videoWidth, h / v.videoHeight), W = v.videoWidth * k, H = v.videoHeight * k, [x, y] = f[3].split(' ').map(p => parseFloat(p) / 100);
      g.drawImage(v, (w - W) * x, (h - H) * y, W, H); const d = g.getImageData(0, 0, w, h), a = d.data;
      for (let i = 0, n = 0; i < a.length; i += 4, n++) { const X = (n % w) / w - .5, Y = Math.floor(n / w) / h - .5; let l = (a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11) / 255; l = l * l * (3 - 2 * l) * .55 + l * .45; l = (.045 + l * .92) * (1 - .42 * (X * X + Y * Y)) + (Math.random() - .5) * .05; a[i] = l * 255; a[i + 1] = l * 250; a[i + 2] = l * 240; }
      g.putImageData(d, 0, 0); return c;
    }
  });
};
