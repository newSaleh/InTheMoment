// Real light, filmed by people in many places and given free on Pexels. Long quiet looks from a camera that mostly stands still.
// [id on Pexels, file, speed, which part stays in view on a tall or a wide screen, what it shows, when it may be shown]
// when: m = only while the moon is really up there; M = and more than half of it is lit; n = and it is a thin moon; w = only in a real wind
const H = 'hd_1920_1080_', V = 'hd_1080_1920_';
const LAMPS = [
  [7779673, H + '30fps', 1, '55% 50%', 'ضوءُ مصباحٍ من بين أوراق الشجر'], [2876665, H + '24fps', 1, '42% 50%', 'طريقٌ في الليل من وراء زجاج السيارة'],
  [15676167, H + '24fps', .8, '53% 40%', 'فانوسٌ معلّقٌ في شجرة'], [6183926, 'hd_2048_1080_24fps', .8, '63% 50%', 'مصباحُ شارع']
];
const MOONS = [
  [9466665, H + '24fps', .7, '49% 50%', 'القمرُ فوق البحر', 'M'], [5992509, H + '30fps', .8, '54% 40%', 'القمر من بين الأغصان', 'M'], [14019782, H + '30fps', .8, '50% 50%', 'بدرٌ خلف الشجر', 'M'],
  [6924608, 'hd_1080_1920_24fps', .8, '50% 32%', 'ضوءُ القمر على البحر', 'M'], [11319504, H + '25fps', .6, '50% 45%', 'القمر وراء غيمٍ يمشي', 'M']
];
const STARS = [10650641, H + '25fps', .8, '50% 50%', 'أغصانٌ تحت النجوم'], CAT = [5798104, H + '25fps', 1, '80% 50%', 'قطٌّ عند شبّاكٍ مضاء'];
const NIGHT = [...MOONS, STARS, LAMPS[0], LAMPS[1]], CURTAIN = [14976066, V + '60fps', .8, '50% 50%', 'ستارةٌ وبحرٌ قبل أن تطلع الشمس'];
// a clear sky, hour by hour
const FILMS = [
  [[18309548, H + '30fps', .8, '40% 50%', 'الشمس تطلع على حقلٍ فيه ضباب'], [5192033, V + '30fps', .8, '50% 40%', 'شمسُ أوّل الصباح من وراء زجاجٍ مبلول']],
  [[15308529, V + '30fps', 1, '50% 45%', 'رجلٌ يمشي في طريقٍ ترابيٍّ أوّلَ الصباح'], [18775985, H + '60fps', .8, '42% 60%', 'صباحٌ في المدينة المنورة، والشمس بين الأروقة']],
  [[5712539, V + '25fps', 1, '50% 50%', 'ضوءُ نافذةٍ على جدارٍ معتم'], [5732088, H + '30fps', .8, '40% 60%', 'ظلُّ نبتةٍ على جدارٍ أصفر في شمس الصباح']],
  [[854116, H + '25fps', .8, '14% 50%', 'شبّاكٌ مفتوحٌ على حديقة، والهواء في الستارة']],
  [[4238474, H + '30fps', .8, '50% 50%', 'مقعدٌ خالٍ وظلُّ شجرةٍ على الجدار'], [12227815, V + '30fps', .8, '50% 45%', 'سرخسٌ وظلُّه على جدارٍ في الشمس']],
  [[856694, H + '25fps', .8, '20% 50%', 'حقلُ قمحٍ تحت شمس الظهر']],
  [[11025693, 'hd_2048_1080_30fps', .7, '50% 50%', 'ظلُّ شجرةٍ على خرسانة'], [4238475, H + '30fps', .8, '50% 30%', 'غصنٌ متدلٍّ وظلُّه على الجدار']],
  [[4238473, H + '30fps', .8, '45% 50%', 'ظلُّ شجرةٍ على جدارٍ بعد الظهر']],
  [[856183, H + '25fps', .9, '60% 50%', 'قصبٌ يميل مع الريح في شمسٍ مائلة'], [6945207, V + '30fps', .7, '50% 60%', 'ظلُّ سعفٍ وحافّةُ ضوءٍ على جدارٍ قديم']],
  [[14350944, H + '50fps', .8, '72% 50%', 'راعٍ وغنمُه في آخر النهار'], [856183, H + '25fps', .9, '60% 50%', 'قصبٌ يميل مع الريح في شمسٍ مائلة']],
  [[5250811, H + '30fps', .5, '72% 50%', 'الشمس تنسحب من غرفة'], [7066733, 'hd_1080_1920_24fps', .7, '50% 45%', 'آخرُ الشمس على جدار'], [18735298, H + '25fps', .7, '58% 40%', 'ظلالُ شجرٍ على بيتٍ قبل الغروب']],
  [[5958064, 'hd_1046_1862_30fps', .8, '50% 50%', 'قصبٌ والشمس تغرب وراء الماء'], [20453804, H + '30fps', .5, '55% 50%', 'الغروب على جدار: ظلُّ شجرةٍ يصعد حتى يغيب الضوء']],
  [[5451222, H + '30fps', 1, '40% 50%', 'طيورٌ تعود وفي السماء بقيّةُ حمرة'], [3830175, H + '30fps', 1, '50% 50%', 'البحرُ بعد أن غابت الشمس'], [5401861, 'hd_2048_1080_24fps', .6, '55% 50%', 'سماءٌ ورديّة من شبّاكٍ قديم']],
  [[12521230, H + '24fps', 1, '40% 50%', 'شجرٌ عارٍ وقمرٌ صغير في زرقة المساء', 'm'], [4814493, H + '25fps', .8, '80% 50%', 'القمر من بين الأوراق على زرقة المساء', 'M'], LAMPS[2], LAMPS[3]],
  [LAMPS[2], LAMPS[3], LAMPS[0]], [CAT, LAMPS[1]], NIGHT, NIGHT, NIGHT, NIGHT, NIGHT,
  [[6316944, 'hd_1080_1920_25fps', .7, '50% 28%', 'قمرٌ فوق الشجر وسماءٌ بنفسجيّة', 'M'], LAMPS[3], STARS],
  [[1326148, H + '30fps', .8, '35% 50%', 'هلالٌ في سماءٍ بدأت تبيضّ', 'n'], CURTAIN],
  [CURTAIN]
];
// other skies: when the sky over the city is grey, the film has no sun in it
const MIST = [6479702, H + '24fps', 1, '60% 50%', 'طريقٌ ترابيٌّ وضباب'], SEA = [3725896, 'hd_2048_1080_24fps', .9, '50% 50%', 'بحرٌ تحت سماءٍ ثقيلة'], REED = [2866155, H + '30fps', 1, '63% 50%', 'عشبٌ في الريح تحت غيمٍ رماديّ'], HILL = [5354605, H + '30fps', 1, '75% 50%', 'تلٌّ وشجرٌ تحت سماءٍ رماديّة'], PALMS = [1730394, H + '25fps', 1, '42% 50%', 'نخيلٌ في ريحٍ قويّة', 'w'];
const SKIES = {
  partly: [[855103, H + '30fps', .8, '50% 60%', 'غيمٌ يمشي فوق الشجر'], [5969696, H + '30fps', .8, '66% 50%', 'شجرةٌ عارية وغيمٌ رقيق']],
  greyLow: [SEA, REED, MIST], grey: [HILL, REED, PALMS, [8101442, 'hd_1080_1662_30fps', 1, '50% 80%', 'شجرةٌ تحت غيمٍ لا شمس فيه'], [12116091, H + '30fps', 1, '50% 50%', 'غنمٌ تمرّ في يومٍ غائم']],
  mist: [MIST],
  rain: [[3864101, H + '25fps', 1, '50% 50%', 'مطرٌ وريحٌ في الشجر'], [3939516, H + '30fps', 1, '12% 50%', 'مطرٌ على زجاج السيارة'], [15442191, 'hd_1080_1922_60fps', 1, '50% 50%', 'طريقٌ تحت المطر'], [12028409, V + '25fps', 1, '50% 50%', 'أوراقٌ تحت المطر'], [9990359, H + '30fps', 1, '40% 50%', 'شجرٌ وبيتٌ من وراء زجاجٍ يسيل عليه المطر']],
  rainNight: [[4458918, H + '30fps', .9, '45% 50%', 'مطرٌ على الزجاج، ومصباحٌ في الشارع']],
  snow: [[10931440, H + '30fps', 1, '60% 50%', 'ثلجٌ ينزل في غابة'], [14034821, 'hd_1080_1920_24fps', 1, '50% 50%', 'ثلجٌ على شجرةٍ عارية'], [6417282, 'hd_1080_1356_30fps', 1, '30% 85%', 'ثلجٌ ينزل وشجرةٌ وحدها']],
  snowNight: [[19765526, V + '30fps', 1, '50% 60%', 'ثلجٌ في ضوء مصباح']],
  greyNight: [...LAMPS, CAT]
};
// h is one of the 24 named hours, w the weather there now or nothing, moon where the moon is, n a number that changes with the day and the city
FILMS.pick = (h, w, moon, n, wide) => {
  const day = h < 12, low = h < 3 || h > 9; let L = FILMS[h];
  if (w) {
    if (w.s) L = day ? SKIES.snow : SKIES.snowNight; else if (w.r > .05) L = day ? SKIES.rain : SKIES.rainNight;
    else if (w.f) L = day || h === 23 ? SKIES.mist : SKIES.greyNight; else if (w.c > .8) L = day || h === 12 || h === 23 ? (low ? SKIES.greyLow : SKIES.grey) : SKIES.greyNight;
    else if (w.c > .35 && h > 2 && h < 8) L = [...L, ...SKIES.partly];
  }
  const ok = f => !f[5] || (f[5] === 'w' ? !!w && w.w > 7 : moon.alt > 5 && (f[5] === 'm' || (f[5] === 'M' ? moon.lit > .5 : moon.lit < .4)));
  let A = L.filter(ok); const own = A.filter(f => f[5]); if (own.length) A = own;    // the moon that is there, or the wind that blows, comes first
  if (wide) { const B = A.filter(f => { const [, a, b] = f[1].split('_'); return +a > +b; }); if (B.length) A = B; }
  return A[(n + h) % A.length];
};
FILMS.all = () => [...FILMS.flat(), ...Object.values(SKIES).flat()];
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
      if (my !== turn) return; clearTimeout(wait); v.onplaying = null; on = i; film = f; want = null; api.ready = true; api.failed = 0; v.style.zIndex = 1; old.style.zIndex = 0; v.classList.add('in');
      setTimeout(() => { if (two[on] === v) { old.classList.remove('in'); old.pause(); } }, SLOW * 1000 + 100); if (api.still) v.pause();
      v.ontimeupdate = () => { if (two[on] === v && !want && v.duration && (v.duration - v.currentTime) / f[2] < SLOW + .4) start(f); };
    };
    if (v.src !== src) v.src = src; else v.currentTime = 0; v.style.objectPosition = f[3]; v.playbackRate = v.defaultPlaybackRate = f[2]; go(v);
  }
  // a phone that saves its battery lets a film start only by a touch
  const go = v => v.play()?.catch(e => { if (e.name === 'NotAllowedError') { blocked = v; clearTimeout(wait); } });
  for (const t of ['touchend', 'click']) addEventListener(t, () => { if (blocked) { const v = blocked; blocked = null; go(v); } }, { passive: true });
  const same = f => (want || film)?.[0] === f[0];
  return Object.assign(api, {
    show(f) { quiet = false; if (!same(f)) start(f); else if (!api.still && on >= 0 && two[on].paused && !blocked) go(two[on]); },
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
