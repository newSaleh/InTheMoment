// Real light, filmed by people in many places and given free on Pexels. For each named hour, one or two films whose light is like the light of that hour.
// [id on Pexels, file, speed, which part stays in view on a tall or a wide screen, what it shows]
const FILMS = [
  [[5192033, 'hd_1080_1920_30fps', .8, '50% 40%', 'شمسُ أوّل الصباح من وراء زجاجٍ مبلول']],
  [[18775985, 'hd_1920_1080_60fps', .8, '42% 60%', 'صباحٌ في المدينة المنورة، والشمس بين الأروقة'], [8516672, 'hd_1080_1920_30fps', .7, '50% 40%', 'ظلُّ سعفةٍ على جدارٍ أبيض']],
  [[5732088, 'hd_1920_1080_30fps', .7, '40% 60%', 'ظلُّ نبتةٍ على جدارٍ أصفر في شمس الصباح'], [8516636, 'hd_1080_1920_30fps', .7, '50% 60%', 'ظلُّ غصنٍ يهزّه الهواء']],
  [[8516628, 'hd_1080_1920_30fps', .7, '50% 62%', 'ظلُّ أوراقٍ تتحرّك في الهواء'], [8516625, 'hd_1080_1920_30fps', .7, '50% 60%', 'ضوءُ نافذةٍ وظلُّ غصنٍ رفيع']],
  [[12227815, 'hd_1080_1920_30fps', .7, '50% 45%', 'سرخسٌ وظلُّه على جدارٍ في الشمس'], [9350521, 'hd_1080_1920_30fps', .7, '50% 60%', 'ظلُّ أوراقٍ على جدارٍ أبيض']],
  [[8559328, 'hd_1080_1920_30fps', .7, '50% 40%', 'ظلُّ سعف النخل حين تعلو الشمس'], [8516634, 'hd_1080_1920_30fps', .7, '50% 45%', 'أوراقٌ تتحرّك في الهواء']],
  [[11025693, 'hd_2048_1080_30fps', .6, '50% 50%', 'ظلُّ شجرةٍ على خرسانة'], [4238475, 'hd_1920_1080_30fps', .7, '50% 30%', 'غصنٌ متدلٍّ وظلُّه على الجدار']],
  [[4238473, 'hd_1920_1080_30fps', .7, '45% 50%', 'ظلُّ شجرةٍ على جدارٍ بعد الظهر']],
  [[6945207, 'hd_1080_1920_30fps', .7, '50% 60%', 'ظلُّ سعفٍ وحافّةُ ضوءٍ على جدارٍ قديم'], [7815413, 'hd_1080_1920_25fps', .7, '50% 50%', 'ظلُّ نبتةٍ على جدارٍ أصفر']],
  [[12240162, 'hd_1080_1920_30fps', .7, '50% 60%', 'ورقٌ أخضر في ضوءٍ مائل'], [5061815, 'hd_1920_1080_25fps', .7, '45% 40%', 'سعفٌ على جدارٍ برتقاليّ']],
  [[7066733, 'hd_1080_1920_24fps', .7, '50% 45%', 'آخرُ الشمس على جدار'], [18735298, 'hd_1920_1080_25fps', .7, '58% 40%', 'ظلالُ شجرٍ على بيتٍ قبل الغروب']],
  [[20453804, 'hd_1920_1080_30fps', .5, '55% 50%', 'الغروب على جدار: ظلُّ شجرةٍ يصعد حتى يغيب الضوء']],
  [[5401861, 'hd_2048_1080_24fps', .6, '55% 50%', 'سماءٌ ورديّة من شبّاكٍ قديم']],
  [[4814493, 'hd_1920_1080_25fps', .8, '55% 50%', 'أوراقٌ على زرقة المساء']],
  [[15676167, 'hd_1920_1080_24fps', .8, '40% 40%', 'فانوسٌ معلّقٌ في شجرة'], [6183926, 'hd_2048_1080_24fps', .8, '50% 50%', 'مصباحُ شارع']],
  [[5798104, 'hd_1920_1080_25fps', 1, '48% 50%', 'قطٌّ عند شبّاكٍ مضاء']],
  [[5767251, 'hd_1920_1080_30fps', .9, '45% 50%', 'شمعةٌ في العتمة'], [4180679, 'hd_1920_1080_30fps', .9, '50% 50%', 'فانوسٌ فيه شمعة']],
  [[10650641, 'hd_1920_1080_25fps', .8, '50% 50%', 'أغصانٌ تحت النجوم']],
  [[5992509, 'hd_1920_1080_30fps', .8, '45% 40%', 'القمر من بين الأغصان'], [14019782, 'hd_1920_1080_30fps', .8, '40% 50%', 'بدرٌ خلف الشجر']],
  [[6924608, 'hd_1080_1920_24fps', .8, '50% 45%', 'ضوءُ القمر على البحر']],
  [[11319504, 'hd_1920_1080_25fps', .6, '50% 45%', 'القمر وراء غيمٍ يمشي']],
  [[6316944, 'hd_1080_1920_25fps', .7, '50% 45%', 'قمرٌ فوق الشجر وسماءٌ بنفسجيّة']],
  [[1326148, 'hd_1920_1080_30fps', .8, '35% 50%', 'هلالٌ في سماءٍ بدأت تبيضّ']],
  [[8516623, 'hd_1080_1920_30fps', .7, '50% 50%', 'أوّلُ الضوء على ستارةٍ بيضاء']]
];
const RAIN = [4458918, 'hd_1920_1080_30fps', .8, '45% 50%', 'مطرٌ على الزجاج، ومصباحٌ في الشارع'];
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
    grab: (id, t) => new Promise((ok, no) => { const f = [...FILMS.flat(), RAIN].find(x => x[0] === id); if (!f) return no(); const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.crossOrigin = 'anonymous'; v.preload = 'auto'; const s = setTimeout(no, 15000); v.onerror = no; v.onloadeddata = () => { v.onseeked = () => { clearTimeout(s); ok({ f, t, v }); }; v.currentTime = Math.max(.01, t); }; v.src = url(f); }),
    // black and white, as the camera of this page prints
    print({ f, v }, w, shape) {
      const h = Math.round(w / shape), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }), k = Math.max(w / v.videoWidth, h / v.videoHeight), W = v.videoWidth * k, H = v.videoHeight * k, [x, y] = f[3].split(' ').map(p => parseFloat(p) / 100);
      g.drawImage(v, (w - W) * x, (h - H) * y, W, H); const d = g.getImageData(0, 0, w, h), a = d.data;
      for (let i = 0, n = 0; i < a.length; i += 4, n++) { const X = (n % w) / w - .5, Y = Math.floor(n / w) / h - .5; let l = (a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11) / 255; l = l * l * (3 - 2 * l) * .55 + l * .45; l = (.045 + l * .92) * (1 - .42 * (X * X + Y * Y)) + (Math.random() - .5) * .05; a[i] = l * 255; a[i + 1] = l * 250; a[i + 2] = l * 240; }
      g.putImageData(d, 0, 0); return c;
    }
  });
};
