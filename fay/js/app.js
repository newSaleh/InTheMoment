// One function, not a bare block: the engine of Safari 16 and older loses a block's variables inside functions that are declared in it
(() => {
  const $ = id => document.getElementById(id), HOUR = 36e5, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // inside the Mac app: {mode: 'window' | 'idle' | 'sit' | 'print', sound}
  const MAC = window.FAYMAC, QUIET = MAC?.mode === 'idle' || MAC?.mode === 'sit', tell = m => { try { window.webkit.messageHandlers.fay.postMessage(m); } catch { } };
  const SET = window.FAY, KEY = SET ? SET.key : 'fay.';   // a page made of a few chosen places keeps its own box
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(KEY + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch { } } };
  const at = (id, wall) => Scene.place(id, wall), SHAM = ['كَانُون الثَّانِي', 'شُبَاط', 'آذَار', 'نَيْسَان', 'أَيَّار', 'حَزِيرَان', 'تَمُّوز', 'آب', 'أَيْلُول', 'تِشْرِين الأَوَّل', 'تِشْرِين الثَّانِي', 'كَانُون الأَوَّل'];
  const HUMAYD = ['فلا الظلُّ من بردِ الضحى تستطيعُهُ', 'ولا الفَيءُ من بردِ العشيِّ تذوقُ', 'حُميد بن ثور الهلاليّ'];
  const WORDS = {
    'ظل': ['ظِلّ', 'ظلُّ أوّل النهار، من الشروق إلى الزوال.', HUMAYD],
    'فيء': ['فَيْء', 'الظلُّ بعد الزوال. سُمّي فيئًا لأنه فاء، أي رجع من جانبٍ إلى جانب.', HUMAYD],
    'سمر': ['سَمَر', 'ظلُّ القمر؛ ثم صار اسمًا لحديث الليل، لأنهم كانوا يتحدّثون فيه.', ['كأنْ لم يكن بين الحَجونِ إلى الصفا', 'أنيسٌ، ولم يسمُر بمكّةَ سامرُ', 'عمرو بن الحارث بن مُضاض الجُرهُميّ']],
    'شفق': ['شَفَق', 'حُمرة الأفق بعد الغروب؛ ضوءٌ لا ظلَّ له.', ['والشمسُ في شفقٍ يسيلُ نُضارُه', 'فوق العقيقِ على ذُرًى سوداءِ', 'خليل مطران، من قصيدة «المساء»']],
    'غبش': ['غَبَش', 'بقيّة الليل يخالطها أوّل الضوء.', ['وقد أغتدي والطيرُ في وُكُناتِها', 'بمُنجردٍ قَيدِ الأوابدِ هيكلِ', 'امرؤ القيس، من المعلّقة']],
    'سراج': ['سِرَاج', 'لا قمرَ في الأفق؛ هذا مصباحٌ في الشارع.', ['لعمري لقد لاحت عيونٌ كثيرةٌ', 'إلى ضوءِ نارٍ في يَفاعٍ تُحرَّقُ', 'الأعشى']]
  };
  // a line for every one of the 24 named hours, written for this page
  const SAY = ['أوّلُ الضوء لا يطرق الباب، يجده مفتوحًا.', 'من بكّر رأى الشارع قبل أن يلبس وجهه.', 'الظلالُ طويلة، كأنّ الأشياء نهضت قبلنا.', 'الضوء الآن يقول كلَّ شيءٍ بصوتٍ واضح.', 'كلُّ شيءٍ يقف في ظلّه ولا يبرحه.', 'أقصرُ ما يكون الظلّ، وأقربُ ما يكون من صاحبه.',
    'مالت الشمس، فرجع الظلُّ من الجهة الأخرى.', 'الضوء يمدّ يده إلى آخر الغرفة.', 'النهار يجمع أشياءه على مهل.', 'ذهبٌ على الجدار، ولا أحد يملكه.', 'تطول الظلال حتى يلامس بعضُها بعضًا.', 'لا ينطفئ الضوء، إنما يذهب إلى قومٍ آخرين.',
    'بقيّةُ كلامٍ قالته الشمس وهي تخرج.', 'يأتي الليل خيطًا خيطًا، فلا يُعرف متى أتى.', 'تُضاء النوافذ، فتصير المدينة سماءً ثانية.', 'هدأت الأصوات، وبقي ما كانت تغطّيه.', 'السواد على آخره، والعين تتعلّم أن ترى فيه.', 'الليل يخفّف خطوه، كمن يحمل نائمًا.',
    'ما بقي من الليل صار أقلَّ ممّا مضى.', 'وسطُ الليل: لا يُطلب منك فيه شيء.', 'ساعةٌ رقيقة، لو رفعتَ صوتك لانكسرت.', 'خيطٌ في الشرق، ومنه يُنسج النهار.', 'تعود للأشياء ألوانُها، واحدًا بعد واحد.', 'نافذةٌ تُفتح، فيدخل اليوم بلا موعد.'];
  const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const el = (tag, txt, cls) => { const e = document.createElement(tag); if (txt != null) e.textContent = txt; if (cls) e.className = cls; return e; };
  // the system gives these names bare: here they get their vowels
  const VOWELS = ['مُحَرَّم', 'صَفَر', 'رَبِيع الأَوَّل', 'رَبِيع الآخِر', 'رَبِيع الثَّانِي', 'جُمَادَى الأُولَى', 'جُمَادَى الآخِرَة', 'رَجَب', 'شَعْبَان', 'رَمَضَان', 'شَوَّال', 'ذُو القَعْدَة', 'ذُو الحِجَّة', 'السَّبْت', 'الأَحَد', 'الاثْنَيْن', 'الثُّلَاثَاء', 'الأَرْبِعَاء', 'الخَمِيس', 'الجُمُعَة'];
  const vowel = s => { for (const v of VOWELS) { const bare = v.replace(/[\u064b-\u0652]/g, ''); if (s.includes(bare)) return s.replace(bare, v); } return s; };
  const hijri = (ms, p) => { try { return vowel(new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-arab', { timeZone: p.tz, day: 'numeric', month: 'long' }).format(ms).replace('الثانية', 'الآخرة')); } catch { return ''; } };
  const week = (ms, p) => vowel(new Intl.DateTimeFormat('ar', { timeZone: p.tz, weekday: 'long' }).format(ms));
  const GREG = ['يَنَايِر', 'فَبْرَايِر', 'مَارِس', 'أَبْرِيل', 'مَايُو', 'يُونِيُو', 'يُولِيُو', 'أَغُسْطُس', 'سِبْتَمْبِر', 'أُكْتُوبَر', 'نُوفَمْبِر', 'دِيسَمْبِر'];
  const miladi = L => `${ar(L.d)} ${SHAM[L.m - 1]} (${GREG[L.m - 1]})`;
  const time = h => { const m = Math.floor(h * 60 + .001) % 1440, H = Math.floor(m / 60); return ar(`${H % 12 || 12}:${String(m % 60).padStart(2, '0')}`) + (H < 12 ? ' ص' : ' م'); };
  const timeAt = (ms, p) => time(Scene.parts(ms, p).h);
  const photoDay = (ms, p) => Scene.parts(ms, p).day; // a day ends at midnight

  // ---- time: `base` is where we have travelled to, or null for the present
  // the person's own cities, each with a wall of their choice
  let mine = SET ? SET.places.map(([id, label]) => ({ id, label, wall: at(id).wall })) : store.get('cities', null)?.filter(c => at(c.id)) || []; if (!mine.length) mine = Scene.PLACES.map(p => ({ id: p.id, wall: p.wall }));
  if (!SET && !store.get('hail')) { // the wall of Hail came later: whoever has the city gets it, and whoever has not gets the city
    const h = mine.find(c => c.id === 'hail'); if (h) h.wall = 6; else mine.splice(1, 0, { id: 'hail', wall: 6 }); store.set('cities', mine); store.set('hail', 1);
  }
  if (!SET && !store.get('walls12')) { // and so did those of Hijaz, Egypt, Kuwait, Morocco and Palestine: only where the first wall was still in place
    const was = { mecca: 0, medina: 0, jeddah: 0, taif: 0, cairo: 0, alexandria: 2, aswan: 0, 'kuwait-city': 0, rabat: 2, fes: 1, marrakesh: 0, jerusalem: 2 };
    for (const c of mine) if (was[c.id] === c.wall) c.wall = at(c.id).wall; store.set('cities', mine); store.set('walls12', 1);
  }
  if (!SET && !store.get('walls27')) { // then every Arab country had its own: again only where nobody had chosen another
    const was = {'dubai': 0, 'abu-dhabi': 0, 'doha': 0, 'manama': 0, 'muscat': 0, 'salalah': 0, 'damascus': 2, 'aleppo': 2, 'beirut': 2, 'baghdad': 0, 'basrah': 0, 'erbil': 2, 'khartoum': 0, 'tunis': 2, 'algiers': 2, 'tripoli': 2};
    for (const c of mine) if (was[c.id] === c.wall) c.wall = at(c.id).wall; store.set('cities', mine); store.set('walls27', 1);
  }
  const known = id => at(id, mine.find(c => c.id === id)?.wall);
  let place = (SET && !mine.some(c => c.id === location.hash.slice(1)) ? null : known(location.hash.slice(1))) || known(store.get('place')) || known(mine[0].id), travel = null, lapse = null, vel = 0;
  const clock = () => still ? 1234 : Date.now() / 1000 % 864000;
  const nowMs = () => { const n = performance.now(); if (lapse) return lapse.from + (n - lapse.t0) / lapse.dur * 24 * HOUR; return travel ? travel.ms + (n - travel.t0) : Date.now(); };
  let special = false;   // an eclipse or a full moon can only be drawn
  const go = ms => { lapse = null; special = false; travel = { ms, t0: performance.now() }; mark(); };
  const present = () => { lapse = null; special = false; travel = null; mark(); };

  // ---- renderer
  const canFilm = !SET && !MAC && !window.claude?.use && typeof Films === 'function';   // a film needs no WebGL
  const cv = $('wall'); let R = null, dead = false;
  try { R = Light(cv); } catch (e) { console.error(e); }
  if (!R && !canFilm) { $('idef').textContent = 'هذا المتصفّح لا يدعم WebGL 2، والجدار يحتاج إليه. افتحها من متصفّح أحدث.'; document.querySelector('#intro small').hidden = true; dead = true; tell({ log: 'no WebGL 2 here' }); }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (canFilm) R = null; else dead = true; });
  cv.addEventListener('webglcontextrestored', () => { try { R = Light(cv); dead = false; fit(); } catch { } });
  const small = Math.min(innerWidth, innerHeight) < 600; let scale = Math.min(devicePixelRatio || 1, small ? 2 : 1.5);
  const fit = () => { const w = Math.round(innerWidth * scale), h = Math.round(innerHeight * scale); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } };
  addEventListener('resize', fit); fit();

  // ---- real films of light, one for each hour. A page of chosen places, the Mac app and a page inside Claude keep the drawn wall
  const films = canFilm ? Films($('film')) : null; let real = canFilm && store.get('real', true), hung = '', told = false; if (films) films.still = still;
  const filming = () => real && !special && !(films.failed && performance.now() - films.failed < 6e4);
  let skyKey = '', skyAt = null;
  function pick() { // by how high the sun is, by the sky over the city now, and by its moon; among films that are alike, by the day and the city
    const t = nowMs(), k = place.id + (lapse ? t : Math.floor(t / 1e4)); if (skyKey !== k) { skyKey = k; skyAt = Astro.sky(t, place); }
    const w = !travel && !lapse && weather() || null, a = skyAt.sun.alt, h = info.hour; films.light(a, !!w && (w.c > .8 || w.r > .05 || w.s || w.f));
    return FILMS.pick(a, h < 6 || h > 17, w, skyAt.moon, info.local.day + place.id, innerWidth > innerHeight);
  }
  const nowFilm = () => (real && films.ready ? films.now : null);

  // Light on the battery: about 24 pictures a second, and after five minutes with no touch the wall falls asleep and
  // is drawn once a minute, in silence. A session of sitting and the day in a minute keep it awake.
  let touched = performance.now(), asleep = false;
  for (const t of ['pointerdown', 'pointermove', 'keydown', 'wheel']) addEventListener(t, () => { touched = performance.now(); if (asleep) { asleep = false; lastWall = 0; if (loud) ctx?.resume(); } }, { passive: true });
  let hungAt = 0, drawn = false; let fade = still ? 1 : 0, aim = 1, then = null, last = 0, slow = 0, info = null, shown = '', lastWall = 0;
  const cut = fn => { aim = 0; then = fn; };       // dip to dark, change the wall, and come back
  const covered = () => ['box', 'words', 'cities', 'view'].some(i => !$(i).classList.contains('off'));
  function frame(n) {
    if (!asleep && entered && n - touched > 3e5 && !sitting && !lapse) { asleep = true; if (voice !== 'own' || !own || own.paused) ctx?.suspend(); }
    asleep || document.hidden ? setTimeout(() => requestAnimationFrame(frame), 700) : requestAnimationFrame(frame); if (dead) return;
    if (asleep && n - lastWall < 6e4) { if (films && n - lastWall > 6e3) films.rest(); return; }
    const dt = n - last; if (dt < 39) return; last = n; const s = Math.min(dt, 100) / 1000;
    if (document.hidden) { films?.rest(); return; }
    if (dt < 400) { slow = slow * .95 + dt * .05; if (n > 6000 && slow > 64 && scale > .6) { scale *= .8; slow = 42; fit(); } }
    if (Math.abs(vel) > .5 && travel && !drag) { travel.ms += vel * s * 1000; vel *= Math.pow(.02, s); }
    if (lapse && n - lapse.t0 > lapse.dur) { touched = n; present(); show(); }
    if (aim) aim = entered || dead ? 1 : .8;                       // behind the first word the wall waits a little darker, and opens at the touch
    fade += Math.sign(aim - fade) * Math.min(Math.abs(aim - fade), s * (aim ? .55 : 2.6)); if (!aim && fade <= .001 && then) { then(); then = null; aim = 1; }
    if (covered() && n - lastWall < 900) return; lastWall = n;
    const sc = Scene.at(nowMs(), clock(), place, lapse?.day, travel || lapse ? null : weather()); info = sc.info; sc.fade = fade * fade * (3 - 2 * fade);
    if (films) { // while the hand moves through the day a film waits until it rests
      const f = filming() && pick(); if (f) { if (hung !== f[0]) { hung = f[0]; hungAt = n; } if (!(asleep && films.now?.f === f) && (!films.now || lapse || n - hungAt > 260)) films.show(f); } else films.stop(); if (!f && real && !special && !told) { told = true; hint(R ? 'لم يصل التصوير، فهذا هو الجدار المرسوم' : 'لم يصل التصوير. تأكّد من اتصالك بالإنترنت', 6000); }
      const s = $('film').style; s.visibility = films.ready ? 'visible' : 'hidden'; s.opacity = sc.fade; if (f) { if (!films.ready && !drawn) { label(); return; } if (films.ready) { drawn = false; cv.style.opacity = 0; label(); music(sc); return; } }
    }
    drawn = true; cv.style.opacity = 1; if (R) R.draw(sc); if (MAC && !checked && fade >= .8) check();
    label(); music(sc);
  }
  // in the Mac app: say in its log whether light really reached the screen
  let checked = false; const check = () => {
    checked = true; const g = R.gl, px = new Uint8Array(4 * 64), w = cv.width, h = cv.height; let most = 0, sum = 0, n = 0;
    for (let y = 1; y < 12; y++) for (let x = 1; x < 12; x++) { g.readPixels(Math.floor(w * x / 12), Math.floor(h * y / 12), 8, 8, g.RGBA, g.UNSIGNED_BYTE, px); const l = (px[0] + px[1] + px[2]) / 3; most = Math.max(most, l); sum += l; n++; }
    tell({ log: `drawn ${w}x${h}, lightest ${Math.round(most)}, mean ${Math.round(sum / n)}, error ${g.getError()}, ${place.id} ${info.name}` });
  };
  const filming2 = () => !!(films && filming());
  let named = '';
  function label() {
    const L = info.local, k = [Math.floor(L.h * 60 + .001), Math.floor(Date.now() / 6e4), info.name, info.word, info.tree, place.id, L.day, !!travel, !!lapse, filming2()].join(); if (document.activeElement !== $('scrub') || !scrubbing) $('scrub').value = Math.round(L.h * 60); { const s = Astro.sunAlt(nowMs(), place), m = info.sky.moon, o = s > -1 ? toneOf(Math.max(s, 1)) : m.alt > 2 && m.lit > .06 ? '#dbe6ff' : '#e9b98a'; if (o !== orb) { orb = o; $('scrub').style.setProperty('--orb', o); $('scrub').style.setProperty('--halo', o + (s > -1 ? '88' : '55')); } }
    if (k === shown) return; shown = k; const ms = nowMs(); paintDay(ms);
    if (named !== info.name) { const first = !named; named = info.name; for (const [i, t] of [['hour', info.name], ['say', SAY[info.hour]]]) { const e = $(i); e.textContent = t; e.classList.remove('swap'); if (!first) { void e.offsetWidth; e.classList.add('swap'); } } if (!first && !travel && !lapse && !sitting && entered && $('hud').classList.contains('off') && !covered()) hint(`${info.name}. ${SAY[info.hour]}`, 9000); }
    $('time').textContent = time(L.h); $('mini').textContent = `${time(L.h)}، ${info.name}`; $('now').textContent = `عُد إلى الآن، ${timeAt(Date.now(), place)}`; $('line').textContent = [WORDS[info.word][0], filming2() ? '' : info.tree, place.name, sky()].filter(Boolean).join('، ');
    $('date').textContent = `${week(ms, place)} ${hijri(ms, place)}، ${miladi(L)}${travel || lapse ? ' ' + ar(L.y) : ''}`;
    if (!entered) { $('iword').textContent = WORDS[info.word][0]; $('idef').textContent = WORDS[info.word][1]; $('iwhen').textContent = filming2() ? `${place.name} الآن، ${time(L.h)}` : `هذا ضوء ${place.name} الآن، ${time(L.h)}`; }
  }
  // the slider wears the light of its day: night, dusk, the low golden sun, and white day
  let painted = '', orb = ''; const SKY = [[-12, '#2b3350'], [-6, '#4b4a72'], [-2, '#a0596a'], [0, '#e8843c'], [3, '#ffb347'], [6, '#ffd98a'], [14, '#f3e6d0']];
  const toneOf = a => (SKY.find(([x]) => a <= x) || SKY[SKY.length - 1])[1];
  function paintDay(ms) {
    const k = place.id + info.local.day; if (k === painted) return; painted = k; const t0 = ms - info.local.h * HOUR, c = [];
    for (let i = 0; i <= 96; i++) c.push(`${toneOf(Astro.sunAlt(t0 + i * HOUR / 4, place))} ${(i / .96).toFixed(1)}%`); $('scrub').style.setProperty('--sky', `linear-gradient(90deg,${c.join()})`);
  }
  // the sun between 6 degrees and the horizon: [morning from, to, evening from, to], or null where it never climbs so high
  function golden(ms, p) {
    const L = Scene.parts(ms, p), t0 = ms - L.h * HOUR, out = [], lim = [-.833, 6]; let was = Astro.sunAlt(t0, p);
    for (let i = 1; i <= 288; i++) { const t = t0 + i * 3e5, a = Astro.sunAlt(t, p); for (const x of a > was ? lim : [...lim].reverse()) if ((was - x) * (a - x) < 0) out.push(t - 3e5 * (a - x) / (a - was)); was = a; }
    return out.length === 4 ? out : null;
  }
  const mark = () => { const away = !!(travel || lapse); $('now').hidden = !away; $('shot').classList.toggle('away', away); shown = ''; };

  // ---- sound
  let ctx = null, oud, air, loud = MAC && MAC.mode !== 'window' ? !!MAC.sound : store.get('oud', true), next = 0, started = 0;
  let voice = store.get('voice', SET?.voice || 'solo'), own = null, ownGain = null, ownName = store.get('ownname', ''), flow = false;   // solo, three, taqsim, own (a recording kept on this device) or air
  const MODE = i => MAQAM[Scene.WALLS[place.wall].maqam?.[Math.floor(i / 6)] || (i < 4 ? 'rast' : i < 6 ? 'nahawand' : i < 9 ? 'bayati' : i < 12 ? 'hijaz' : i < 15 ? 'kurd' : i < 20 ? 'nahawand' : 'saba')];
  // on an iPhone the page's sound would obey the silent switch: "playback" says that it is meant to be heard
  const session = on => { try { if (navigator.audioSession) navigator.audioSession.type = on ? 'playback' : 'auto'; } catch { } };
  function wake() {
    if (!loud) return; session(true); if (ctx) { ctx.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ctx = new A(); const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 3; lim.connect(ctx.destination);
    oud = Oud(ctx, lim); air = Air(ctx, lim); for (const [g, v] of [[oud.master.gain, 2.3], [air.master.gain, .55]]) { g.setValueAtTime(0, ctx.currentTime); g.linearRampToValueAtTime(v, ctx.currentTime + 2.5); }
    next = started = ctx.currentTime + .7; if (voice === 'own') ownLoad();
  }
  function music(sc) {
    if (!ctx || ctx.state !== 'running') return; const t = ctx.currentTime; air.set(sc.wind, !sc.info.up);
    ownSync(); if (voice === 'own' || voice === 'air') return;
    if (t < next - (flow ? .30 : 0)) return; if (!flow && sc.wind < .42 && t < next + 7 && t > started + 3) return; // wait for the wind
    const at = flow ? Math.max(next, t + .02) : t, p = oud.play(MODE(sc.info.hour), at, ['solo', 'three'].includes(voice) ? voice : 'taqsim'); next = at + p.dur + p.gap; flow = !!p.flow;   // a piece in measure goes on without waiting
  }
  // a recording of one's own: it is kept in this browser's store and is never sent anywhere
  const vault = (mode, act) => new Promise((ok, no) => {
    const q = indexedDB.open(KEY + 'sound', 1); q.onupgradeneeded = () => q.result.createObjectStore('f'); q.onerror = () => no(q.error);
    q.onsuccess = () => { try { const t = q.result.transaction('f', mode), r = act(t.objectStore('f')); t.oncomplete = () => { ok(r.result); q.result.close(); }; t.onerror = t.onabort = () => no(t.error); } catch (e) { q.result.close(); no(e); } };
  });
  let ownFile = null, ownAsked = null;
  const ownDrop = () => { if (own) { own.pause(); URL.revokeObjectURL(own.src); ownGain.disconnect(); own = null; } };
  const ownLoad = async () => {
    if (!ownFile) { ownAsked ??= vault('readonly', s => s.get('own')).then(r => r && new Blob([r.data], { type: r.type }), () => null); const kept = await ownAsked; ownFile ??= kept; }
    if (!ownFile || !ctx || own) return;
    own = new Audio(); own.src = URL.createObjectURL(ownFile); own.onended = () => { own.currentTime = 0; asleep ? ctx.suspend() : own.play().catch(() => { }); };
    own.onerror = () => { if (voice === 'own') $('ownnote').textContent = 'لم يستطع المتصفّح تشغيل هذا الملف. جرّب صيغة mp3 أو m4a.'; };
    ownGain = ctx.createGain(); ownGain.gain.value = 0; ctx.createMediaElementSource(own).connect(ownGain); ownGain.connect(ctx.destination);
  };
  const ownOff = () => { if (own && !own.paused) { ownGain.gain.setTargetAtTime(0, ctx.currentTime, .12); own.pause(); } };
  const ownSync = () => { if (!own) return; const on = voice === 'own' && loud && entered && !sitting; if (on && own.paused && !own.error && !own.asking) { own.asking = true; own.play().then(() => ownGain.gain.setTargetAtTime(.9, ctx.currentTime, .9)).catch(() => { }).finally(() => { own.asking = false; }); } else if (!on) ownOff(); };
  function click() { if (!ctx || ctx.state !== 'running') return; const b = ctx.createBuffer(1, ctx.sampleRate * .09, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) { const t = i / ctx.sampleRate; d[i] = (Math.random() * 2 - 1) * .28 * (Math.exp(-t * 420) + .7 * Math.exp(-Math.abs(t - .055) * 500)); } const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(); }
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? (ownOff(), ctx.suspend()) : loud && !asleep && ctx.resume(); });
  const setSound = () => { $('sound').setAttribute('aria-pressed', loud); $('sound').setAttribute('aria-label', loud ? 'أسكِت الصوت' : 'أسمِعني الصوت'); $('sound').title = $('sound').getAttribute('aria-label'); };
  $('sound').onclick = () => { loud = !loud; store.set('oud', loud); setSound(); if (loud) wake(); else { ownOff(); ctx?.suspend(); session(false); } };
  // a browser lets sound start only by a touch: any touch wakes it, also after a call or another app took it away
  const voices = () => { for (const b of document.querySelectorAll('[data-voice]')) b.setAttribute('aria-pressed', b.dataset.voice === voice); $('ownnote').textContent = ownName ? `الملف: ${ownName}` : ''; $('ownpick').textContent = ownName ? 'اختر ملفًّا آخر' : 'اختر ملفًّا'; };
  const setVoice = v => {
    if (v === 'own' && !ownName) { $('ownfile').click(); return; }
    const was = voice; voice = v; store.set('voice', v); voices(); if (!loud) { loud = true; store.set('oud', true); setSound(); } wake();
    if (ctx && was !== v) { oud.hush(); if (v !== 'own') ownOff(); next = started = ctx.currentTime + .8; flow = false; } if (v === 'own') ownLoad();
  };
  $('which').onclick = () => { voices(); open('ouds'); };
  document.querySelectorAll('[data-voice]').forEach(b => { b.onclick = () => setVoice(b.dataset.voice); });
  $('ownpick').onclick = () => $('ownfile').click();
  $('ownfile').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return; ownDrop(); ownFile = f; ownName = f.name.slice(0, 80); store.set('ownname', ownName); setVoice('own'); voices();
    try { const data = await f.arrayBuffer(); await vault('readwrite', s => s.put({ type: f.type || 'audio/mpeg', data }, 'own')); }
    catch { $('ownnote').textContent = `الملف: ${ownName}. يُسمع الآن، لكن المتصفّح لم يستطع حفظه للمرة القادمة.`; store.set('ownname', ''); }
  };
  for (const t of ['touchend', 'click', 'keyup']) addEventListener(t, () => { if (entered && loud && ctx && ctx.state !== 'running' && !document.hidden) ctx.resume(); }, { passive: true });

  // ---- showing and hiding the words on the wall
  let entered = false, sitting = 0, hideT = 0, hintT = 0;
  const show = () => { if (!entered || sitting || QUIET) return; $('hud').classList.remove('off'); clearTimeout(hideT); hideT = setTimeout(() => { if ($('hud').contains(document.activeElement) && document.activeElement.matches(':focus-visible')) return show(); $('hud').classList.add('off'); }, 9000); };
  const hint = (t, ms = 4200) => { $('hint').textContent = t; $('hint').style.bottom = Math.round(Math.max(90, innerHeight - $('foot').getBoundingClientRect().top + 14)) + 'px'; /* never over the clock */ $('hint').classList.remove('off'); clearTimeout(hintT); hintT = setTimeout(() => $('hint').classList.add('off'), ms); };
  function enter() { entered = true; $('mini').classList.remove('off'); $('intro').classList.add('off'); wake(); setTimeout(() => { show(); if (!store.get('told')) { hint('هذا ضوء اللحظة. اسحب يمينًا أو يسارًا لترى وقتًا آخر', 7000); store.set('told', 1); } if (SET) setTimeout(() => hint(Scene.WALLS[place.wall].about, 8000), store.get('seen') ? 600 : 7800); store.set('seen', 1); }, 1800); }

  // ---- the hand moves the sun
  let drag = null, scrubbing = false;
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, x0: e.clientX, t: performance.now(), moved: false }; vel = 0; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    if (!drag) { if (e.pointerType === 'mouse') show(); return; } if (!entered || sitting) return;
    if (!drag.moved && Math.abs(e.clientX - drag.x0) < 7) return; if (!drag.moved) { drag.moved = true; if (!travel) go(nowMs()); }
    const n = performance.now(), d = (e.clientX - drag.x) / innerWidth * 11 * HOUR; travel.ms += d; vel = vel * .6 + .4 * d / Math.max(8, n - drag.t); drag.x = e.clientX; drag.t = n; show();
  });
  const up = () => { if (!drag) return; const d = drag; drag = null; if (!entered) return enter(); if (sitting) return rise(false); if (!d.moved) { $('hud').classList.contains('off') ? show() : (clearTimeout(hideT), $('hud').classList.add('off')); } else if (performance.now() - d.t > 90) vel = 0; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { drag = null; vel = 0; });
  addEventListener('keydown', e => {
    if (sitting) return rise(false); if (e.key === 'Escape') return closeTop(); if (/INPUT|TEXTAREA|BUTTON/.test(document.activeElement.tagName) || covered()) return;
    if (!entered) { if (e.key === 'Enter' || e.key === ' ') enter(); return; }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { go(nowMs() + (e.key === 'ArrowRight' ? 1 : -1) * 12 * 6e4); show(); } else show();
  });
  $('scrub').addEventListener('input', e => { scrubbing = true; const L = Scene.parts(nowMs(), place); go(nowMs() + (e.target.value - Math.round(L.h * 60)) * 6e4); show(); });
  $('scrub').addEventListener('change', () => { scrubbing = false; });
  $('now').onclick = () => { cut(present); show(); };
  $('lapse').onclick = () => { const from = nowMs(); lapse = { from, t0: performance.now(), dur: films && filming() ? 12e4 : 6e4, day: Scene.parts(from, place).day }; travel = null; mark(); clearTimeout(hideT); $('hud').classList.add('off'); };
  const move = (p, then) => cut(() => { place = p; store.set('place', p.id); tell({ place: p.id }); places(); mark(); then?.(); });
  const places = () => {
    const list = mine.map(c => known(c.id)); if (!list.some(p => p.id === place.id)) list.unshift(place); // a city that a widget or a link brought here
    $('places').replaceChildren(...list.map(p => { const b = el('button', mine.find(c => c.id === p.id)?.label || p.name); b.id = 'p-' + p.id; b.setAttribute('aria-pressed', p.id === place.id); b.onclick = () => { if (p.id !== place.id) { move(p); if (SET) hint(Scene.WALLS[p.wall].about, 8000); } show(); }; return b; }));
    $('p-' + place.id)?.scrollIntoView({ block: 'nearest', inline: 'center' });
  };

  // ---- cities
  const plain = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670'’]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/^ال/, '').trim();
  // a city is found by its country too: the Arab cities stand first in the list
  const ARAB = CITIES.findIndex(c => c[0] === 'istanbul'), LAND = { 'Asia/Riyadh': 'السُّعُودِيَّة', 'Asia/Aden': 'اليَمَن', 'Asia/Amman': 'الأُرْدُنّ' };
  const land = (c, k) => k > ARAB - 1 || c[6] > 2 && c[6] < 6 ? '' : plain(LAND[c[5]] || Scene.WALLS[c[6]].name);
  const hourNow = p => { const n = Date.now(), s = Astro.span(n, p); return Scene.HOURS[(s.up ? 0 : 12) + Math.min(11, Math.max(0, Math.floor((n - s.a) / (s.b - s.a) * 12)))]; };
  const saveMine = () => { store.set('cities', mine); places(); towns(); };
  function towns() {
    $('mine').replaceChildren(...mine.map((c, i) => {
      const p = known(c.id), d = el('div', null, 'city'), b = el('button', p.name), s = el('select'), x = el('button', 'أزِل'); b.append(el('small', `${hourNow(p)}، ${timeAt(Date.now(), p)}، ${week(Date.now(), p)}`)); b.onclick = () => { close('cities'); if (p.id !== place.id) move(p); show(); };
      s.id = 'wall-' + c.id; s.setAttribute('aria-label', `جدار ${p.name}`); Scene.WALLS.forEach((w, k) => { const o = el('option', 'جدار ' + w.name); o.value = k; o.selected = k === p.wall; s.append(o); });
      s.onchange = () => { mine[i] = { id: c.id, wall: +s.value }; if (place.id === c.id) { const q = known(c.id); cut(() => { place = q; places(); mark(); }); } saveMine(); if (real) { setReal(false); hint('ظهر الجدار المرسوم'); } };
      x.hidden = mine.length < 2; x.setAttribute('aria-label', `أزِل ${p.name}`); x.onclick = () => { mine.splice(i, 1); if (place.id === c.id) move(known(mine[0].id)); saveMine(); }; d.append(b, s, x); return d;
    }));
    const q = plain($('find').value), have = new Set(mine.map(c => c.id)), hits = CITIES.filter((c, k) => !have.has(c[0]) && (!q || land(c, k).startsWith(q) || plain(c[1]).includes(q) || plain(c[2]).includes(q))).slice(0, q ? 24 : 12);
    $('found').replaceChildren(...(hits.length ? hits.map(c => { const b = el('button', c[1]); b.id = 'add-' + c[0]; b.onclick = () => { mine.push({ id: c[0], wall: c[6] }); $('find').value = ''; saveMine(); }; return b; }) : [el('p', 'ليست في القائمة. جرّب مدينةً قريبة منها.')]));
  }
  // the picture: filmed or drawn
  const pics = () => { $('pic').hidden = !films; for (const b of document.querySelectorAll('[data-pic]')) b.setAttribute('aria-pressed', (b.dataset.pic === 'real') === real); };
  const setReal = v => { real = v; store.set('real', v); if (films) films.failed = 0; told = false; hung = ''; pics(); shown = ''; };
  document.querySelectorAll('[data-pic]').forEach(b => { b.onclick = () => setReal(b.dataset.pic === 'real'); });
  $('towns').onclick = () => { pics(); towns(); open('cities'); }; $('find').addEventListener('input', towns);

  // ---- the weather there now, from Open-Meteo. Without it the page makes up a mild one of its own
  const wx = store.get('wx', {}); let wxOff = false, asking = null;   // kept, so that opening the page again within the hour asks nothing
  function weather() {
    const k = place.id, w = wx[k], n = Date.now(); if (!wxOff && (!w || n - w.asked > 36e5)) {
      wx[k] = { ...w, asked: n }; const stop = new AbortController(); setTimeout(() => stop.abort(), 9000);
      asking = fetch(`https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lng}&current=cloud_cover,wind_speed_10m,precipitation,weather_code&wind_speed_unit=ms`, { signal: stop.signal }).then(r => r.ok ? r.json() : Promise.reject(r.status))
        .then(j => { const c = j.current || {}; if (![c.cloud_cover, c.wind_speed_10m, c.precipitation].every(Number.isFinite)) return; wx[k] = { asked: n, got: n, c: c.cloud_cover / 100, w: c.wind_speed_10m, r: c.precipitation, s: [71, 73, 75, 77, 85, 86].includes(c.weather_code), f: c.weather_code === 45 || c.weather_code === 48 }; store.set('wx', wx); shown = ''; }).catch(() => { if (inClaude) wxOff = true; });
    }
    return w?.got && n - w.got < 9e6 ? { c: w.c, w: w.w, r: w.r, ...(w.s && { s: true }), ...(w.f && { f: true }) } : null;
  }
  const sky = () => { const w = wx[place.id]; if (!w?.got || travel || lapse) return ''; return w.s ? 'ثَلْج' : w.r > .02 ? 'مَطَر' : w.f ? 'ضَبَاب' : w.c > .8 ? 'غَائِم' : w.c > .35 ? 'غَيْمٌ مُتَفَرِّق' : 'صَحْو'; };

  // ---- ten minutes with nothing to do
  let lock = null; const awake = async on => { try { if (on) lock = await navigator.wakeLock?.request('screen'); else { await lock?.release(); lock = null; } } catch { } };
  function rise(done) {
    clearTimeout(sitting); sitting = 0; touched = performance.now(); awake(false); $('mini').classList.remove('off');
    if (ctx && ctx.state === 'running') { const t = ctx.currentTime; if (done) { oud.master.gain.cancelScheduledValues(t); oud.master.gain.setValueAtTime(2.3, t); oud.bell(MODE(info.hour), t + .1); next = t + 14; } else if (loud) { oud.master.gain.setTargetAtTime(2.3, t, 1); next = t + 4; } }
    if (MAC?.mode === 'sit') tell({ sat: !!done }); hint(done ? 'تمّت العشر' : 'توقّفت الجلسة', done ? 7000 : 2600); if (!done) show();
  }
  $('sit').onclick = () => {
    if (travel || lapse) cut(present); wake(); awake(true); if (ctx) { oud.master.gain.cancelScheduledValues(ctx.currentTime); oud.master.gain.setTargetAtTime(0, ctx.currentTime, .5); next = ctx.currentTime + 1e6; }
    clearTimeout(hideT); $('hud').classList.add('off'); $('mini').classList.add('off'); hint('عشر دقائق. المس الجدار إن أردت التوقّف', 4500); sitting = setTimeout(() => rise(true), 6e5);
  };

  // ---- sheets
  let ret = null; const open = id => { ret = document.activeElement; $(id).classList.remove('off'); $(id).scrollTop = 0; clearTimeout(hideT); $('hud').classList.add('off'); }, close = id => { $(id).classList.add('off'); ret?.focus?.({ preventScroll: true }); };
  const closeTop = () => { for (const i of ['view', 'words', 'cities', 'ouds', 'box']) if (!$(i).classList.contains('off')) { i === 'view' ? shut() : close(i); return; } };
  document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => { close(b.closest('.sheet').id); show(); });

  $('tell').onclick = () => { show(); const f = nowFilm(); hint(f ? `تصويرٌ حقيقي: ${f.f[4]}` : Scene.WALLS[place.wall].about, 8000); };
  $('names').onclick = () => {
    const nf = nowFilm(); $('realnote').hidden = !nf; if (nf) { $('realof').textContent = nf.f[4]; $('reallink').href = `https://www.pexels.com/video/${nf.f[0]}/`; }
    WORDS[info.word][2].forEach((t, i) => { $('verse').children[i].textContent = t; });
    const d = $('defs'); d.replaceChildren(); for (const k in WORDS) { const on = k === info.word ? 'on' : ''; d.append(el('dt', WORDS[k][0], on), el('dd', WORDS[k][1], on)); }
    const c = $('clock'); c.replaceChildren(); Scene.HOURS.forEach((h, i) => { const b = el('button', h, i === info.hour ? 'on' : ''); b.append(el('small', timeAt(hourAt(i, 0), place))); b.onclick = () => { close('words'); const t = hourAt(i); cut(() => go(t)); show(); }; c.append(b); });
    $('about').textContent = Scene.WALLS[place.wall].about; $('aboutof').textContent = `جدار ${Scene.WALLS[place.wall].name}`;
    $('where').textContent = inClaude ? 'وتُحفظ الصور في «العلبة»، ولا يراها أحدٌ غيرك.' : 'وتُحفظ الصور في «العلبة» داخل هذا المتصفّح وحده، فلا يراها أحد. وقد يمحوها المتصفّح إن طال الغياب، فإضافة الصفحة إلى الشاشة الرئيسية أبقى لها، وفي أسفل العلبة زرٌّ لحفظ نسخة.';
    $('wxnote').textContent = wx[place.id]?.got ? 'والغيم والريح والمطر من طقس المدينة الآن، من Open-Meteo.' : 'والريح والغيم من صنع الصفحة، فلم يصلها طقس المدينة.'; dates(); open('words');
  };
  function hourAt(i, part = .5) { // a point inside the named hour, nearest to where we are
    const sp = info.span, want = i < 12, k = i % 12 + part; if (sp.up === want) return sp.a + (sp.b - sp.a) * k / 12;
    const nx = Astro.span(sp.b + 6e4, place); return nx.a + (nx.b - nx.a) * k / 12;
  }
  function fullMoon() { let best = 0, at = 0; const s = Date.now() - 12 * HOUR; for (let i = 0; i < 32 * 8; i++) { const t = s + i * 3 * HOUR, l = Astro.sky(t, place).moon.lit; if (l > best) { best = l; at = t; } else if (best > .985 && l < best - .02) break; } return at; }
  const dayAt = (ms, p, h) => { const L = Scene.parts(ms, p); return ms + (h - L.h) * HOUR; };
  function dates() {
    const box = $('dates'); box.replaceChildren(); const add = (t, s, p, ms) => { const b = el('button'); b.append(el('b', t), el('span', s)); b.onclick = () => { close('words'); cut(() => { place = p; places(); go(ms); special = true; }); show(); }; box.append(b); }, R0 = known('riyadh'), H0 = known('haraz'), T0 = known('tokyo');
    const n = Date.now(); let g = golden(n, place), day = 'اليوم'; if (g && n > g[3]) { g = golden(n + 24 * HOUR, place); day = 'غدًا'; }
    if (g) { const i = n < g[1] || day === 'غدًا' ? 0 : 2; add(`${day}، الضوء الذهبي من ${timeAt(g[i], place)} إلى ${timeAt(g[i + 1], place)}`, `يأتي مرتين كل يوم، بعد الشروق وقبل الغروب: شمسٌ منخفضة، ظلالها طويلة وضوؤها ليّن، وهو أحسن وقتٍ للتصوير في ${place.name}. وعلى شريط اليوم أسفل الجدار تراه بلونه.`, place, (g[i] * 2 + g[i + 1]) / 3); }
    let m = fullMoon(), at = dayAt(m, place, 22); if (Math.abs(at + 24 * HOUR - m) < Math.abs(at - m)) at += 24 * HOUR; if (Math.abs(at - 24 * HOUR - m) < Math.abs(at - m)) at -= 24 * HOUR;
    const L = Scene.parts(at, place), today = Scene.parts(Date.now(), place).day === L.day;
    add(today ? 'الليلة، ليلة البدر' : `ليلة ${week(at, place)} ${miladi(L)}، ليلة البدر`, 'السمر في أتمّه: ظلُّ قمرٍ كامل على الجدار.', place, at);
    if (Date.now() < Date.UTC(2027, 7, 3)) {
      const H1 = known('hail'), J0 = known('jeddah');
      if (SET) {
        add('الاثنين ٢ آب (أغسطس) ٢٠٢٧، كسوفٌ في حائل', 'نحو ١:٢٠ ظهرًا يُحجب قرابة أربعة أخماس الشمس، فتنقلب كلُّ بقعةِ ضوءٍ هلالًا. وستراه يومها تحت أيّ شجرة. انظر إلى الأرض لا إلى الشمس.', H1, Date.UTC(2027, 7, 2, 10, 20));
        add('اليوم نفسه من جدة', 'كسوفٌ كلّيّ: يختفي القرص كلّه نحو ١:٢٥ ظهرًا، وهذه أهلّة الضوء قبله بدقائق.', J0, Date.UTC(2027, 7, 2, 10, 17));
      } else {
        add('الاثنين ٢ آب (أغسطس) ٢٠٢٧، كسوفٌ في الرياض', 'عند ١:٣٣ ظهرًا يُحجب نحو ثلاثة أرباع الشمس، فتنقلب كلُّ بقعةِ ضوءٍ هلالًا. وستراه يومها تحت أيّ شجرة. انظر إلى الأرض لا إلى الشمس.', R0, Date.UTC(2027, 7, 2, 10, 33));
        add('اليوم نفسه من حراز', 'يكاد القرص يختفي كلّه، وتمرّ أهلّة الضوء من زجاج القمريّات.', H0, Date.UTC(2027, 7, 2, 10, 38));
      }
    }
    if (SET) return;
    const y = Scene.parts(Date.now(), T0); const spring = Date.UTC(y.m > 5 ? y.y + 1 : y.y, 4, 2, 0, 30);
    add(`أيار (مايو) ${ar(new Date(spring).getUTCFullYear())}، قَيقَب طوكيو`, 'يورق في نيسان ويعرى في كانون. زُره في الفصلين.', T0, spring);
  }

  // ---- one photograph a day. A photograph is only an instant and a wall; the print is made again each time.
  let photos = store.get('box', {}), cloud = null, current = null, fresh = false, spare = null; const prints = new Map();
  const stamp = o => ({ ...o, at: Date.now() });
  const persist = k => { store.set('box', photos); if (cloud) cloud.doc(k).set(photos[k]).catch(e => console.warn('db', e?.code || e)); };
  // the print shows what the screen showed when it was taken, no wider: f.a is that screen's width over its height. Older photographs have none
  const shapeOf = f => f.a ? Math.min(.8, Math.max(.6, f.a)) : .8;
  function develop(f, w, name) {
    const p = at(f.p, f.v) || known('riyadh'), sc = Scene.at(f.ms, f.t, p, null, f.wx), s = shapeOf(f), h = Math.round(w / s); let frame;
    if (f.a) { const v = f.z || (f.a >= 1 ? 1.5 : Math.max(1.5, .92 / f.a)), side = Math.min(v * f.a, v * s); frame = { v: side / s, ids: [-1, 1], x: 0, y: 0, slip: Math.min(.85, .40 * v * f.a) }; }
    const c = R.draw(sc, { name, w, h, bw: true, q: .7, seed: f.t % 9, frame }); return { c, info: sc.info, p }; }
  const caption = f => { const p = at(f.p, f.v) || known('riyadh'), sc = Scene.at(f.ms, f.t, p, null, f.wx).info; return { a: sc.name, b: `${WORDS[sc.word][0]}، ${p.name}`, d: `${week(f.ms, p)} ${hijri(f.ms, p)}، ${ar(sc.local.d)} ${SHAM[sc.local.m - 1]} ${ar(sc.local.y)}`, t: time(sc.local.h) }; };
  // a photograph of a film keeps its own picture in this browser. If that is lost, the same instant is taken from the film again
  async function filmed(k, w) {
    const f = photos[k], id = 'p' + f.ms; let blob = await vault('readonly', s => s.get(id)).catch(() => null);
    if (!blob) { const c = films.print(await films.grab(f.f, f.ft), 960, shapeOf(f)); blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .92)); vault('readwrite', s => s.put(blob, id)).catch(() => { }); }
    const im = new Image(); im.src = URL.createObjectURL(blob); await im.decode(); if (!w) return blob; const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w / shapeOf(f)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(im.src); return c.toDataURL('image/jpeg', .92);
  }
  const printed = async (k, w, name) => { if (photos[k].f && films) try { return await filmed(k, w); } catch { } return develop(photos[k], w, name).c.toDataURL('image/jpeg', .93); };
  async function look(k, wet) {
    current = k; fresh = !!wet; const f = photos[k], url = await printed(k, 960, 'print'); if (current !== k) return; const im = new Image(); im.src = url; im.alt = 'صورة الضوء'; $('view').style.setProperty('--shape', shapeOf(f));
    $('dev').className = wet ? 'wet' : ''; $('dev').replaceChildren(im); const c = caption(f); $('cap').replaceChildren(el('b', c.a), el('div', `${c.t}، ${c.b}`), el('div', c.d));
    $('back').value = f.line || ''; $('keep').textContent = wet ? 'إلى العلبة' : 'أغلق'; $('why').hidden = !wet || !!store.get('shown'); if (wet) store.set('shown', 1); $('tear').textContent = wet && spare ? 'أبقِ صورة اليوم السابقة' : 'مزّقها'; $('tear').dataset.sure = ''; open('view');
  }
  $('shot').onclick = () => {
    if (travel || lapse) { hint('الكاميرا لا تلتقط إلا الحاضر'); cut(present); return show(); }
    if (dead || !R && !nowFilm()) return; const ms = Date.now(), k = photoDay(ms, place); spare = photos[k] && !photos[k].gone ? photos[k] : null;
    photos[k] = stamp({ ms, t: clock(), p: place.id, v: place.wall, a: +(innerWidth / innerHeight).toFixed(3), z: +(R ? R.viewOf(innerWidth, innerHeight)[1] : 1.5).toFixed(3), wx: weather(), line: '' });
    const nf = nowFilm(); if (nf) try { const c = films.print(nf, 960, shapeOf(photos[k])); Object.assign(photos[k], { f: nf.f[0], ft: +nf.t.toFixed(2) }); const id = 'p' + ms; c.toBlob(b => b && vault('readwrite', s => s.put(b, id)).catch(() => { }), 'image/jpeg', .92); } catch (e) { console.warn(e); }
    prints.delete(k); persist(k); click(); clearTimeout(hideT); $('hud').classList.add('off'); aim = 0; then = () => look(k, true);
  };
  let typing = 0; $('back').addEventListener('input', () => { if (!photos[current]) return; photos[current] = stamp({ ...photos[current], line: $('back').value }); store.set('box', photos); clearTimeout(typing); const k = current; typing = setTimeout(() => persist(k), 700); });
  $('back').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); shut(); } });
  const shut = () => { const w = fresh; fresh = false; spare = null; close('view'); if (!$('box').classList.contains('off')) shelves(); else if (w) { hint('حُفظت. لكلِّ يومٍ صورةٌ واحدة.'); show(); } };
  $('keep').onclick = shut;
  $('tear').onclick = e => {
    const b = e.currentTarget; if (fresh && spare) { photos[current] = stamp(spare); }
    else if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'أمزّقها فعلًا؟'; return; } else photos[current] = { gone: true, at: Date.now() };
    prints.delete(current); persist(current); fresh = false; shut();
  };
  $('openbox').onclick = () => { shelves(); open('box'); };
  let round = 0;
  function shelves() {
    const main = $('months'), keys = Object.keys(photos).filter(k => !photos[k].gone).sort().reverse(), mine = ++round; main.replaceChildren();
    if (!keys.length) { const d = el('div'); d.id = 'empty'; d.append(el('i'), el('p', 'العلبة فارغة. لكلِّ يومٍ صورةٌ واحدة، ولا يُلتقط إلا الضوء الحاضر.')); main.append(d); return; }
    let m = '', row, todo = [];
    for (const k of keys) {
      if (k.slice(0, 7) !== m) { m = k.slice(0, 7); main.append(el('h3', `${SHAM[+m.slice(5) - 1]} ${ar(m.slice(0, 4))}`)); row = el('div', null, 'row'); main.append(row); }
      const b = el('button', null, 'print'), i = el('i'), c = caption(photos[k]); b.append(i, el('span', `${ar(+k.slice(8))}، ${c.a}`)); b.setAttribute('aria-label', `${c.a}، ${c.d}`); b.onclick = () => look(k); row.append(b);
      prints.has(k) ? i.style.backgroundImage = `url(${prints.get(k)})` : todo.push([k, i]);
    }
    const work = async () => { if (mine !== round || dead || $('box').classList.contains('off')) return; const j = todo.shift(); if (!j) return; const u = await printed(j[0], 320, 'thumb'); prints.set(j[0], u); j[1].style.backgroundImage = `url(${u})`; setTimeout(work, 30); };
    setTimeout(work, 60);
  }

  // ---- a copy of the box that the person keeps
  let saver = null; const inClaude = !!window.claude?.use;
  async function give(name, blob) {
    if (MAC) { const r = new FileReader(); r.onload = () => tell({ save: name, data: r.result.split(',')[1] }); return r.readAsDataURL(blob); }
    if (saver) return saver.save({ filename: name, data: blob }); if (inClaude) return hint('الحفظ غير متاح هنا');
    const f = new File([blob], name, { type: blob.type }); if (navigator.canShare?.({ files: [f] }) && matchMedia('(pointer: coarse)').matches) return navigator.share({ files: [f] });
    const a = el('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000);
  }
  const quiet = p => Promise.resolve(p).catch(e => console.warn(e?.code || e?.name || e));
  const valid = (k, v) => /^\d{4}-\d\d-\d\d$/.test(k) && v && typeof v.at === 'number' && (v.gone || (Number.isFinite(v.ms) && Number.isFinite(v.t)));
  const clean = v => v.gone ? { gone: true, at: v.at } : { ms: v.ms, t: v.t, p: String(v.p), ...(Number.isInteger(v.v) ? { v: v.v } : {}), ...(v.a > .2 && v.a < 6 ? { a: v.a } : {}), ...(v.z >= 1 && v.z < 9 ? { z: v.z } : {}), ...(Number.isInteger(v.f) && Number.isFinite(v.ft) ? { f: v.f, ft: v.ft } : {}), ...(v.wx && [v.wx.c, v.wx.w, v.wx.r].every(Number.isFinite) ? { wx: { c: v.wx.c, w: v.wx.w, r: v.wx.r } } : {}), line: String(v.line || '').slice(0, 280), at: v.at };
  $('dump').onclick = () => quiet(give('fay-box.json', new Blob([JSON.stringify(photos)], { type: 'application/json' })));
  $('load').onclick = () => $('pick').click();
  $('pick').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const j = JSON.parse(await f.text()); let n = 0; for (const k in j) if (valid(k, j[k]) && !(photos[k]?.at >= j[k].at)) { photos[k] = clean(j[k]); prints.delete(k); persist(k); n++; } shelves(); hint(n ? `أُضيفت ${ar(n)} من النسخة` : 'لا جديد في هذه النسخة'); } catch { hint('هذا الملف ليس نسخةً من العلبة'); } };
  $('save').onclick = () => photos[current].f && films ? quiet(filmed(current).then(b => give(`fay-${current}.jpg`, b))) : develop(photos[current], 1600, 'big').c.toBlob(b => quiet(give(`fay-${current}.jpg`, b)), 'image/jpeg', .94);
  if (!inClaude) $('save').hidden = false;

  // ---- the same box on every device of the same person
  (async () => {
    const use = window.claude?.use; if (!use) return;
    use('downloads').then(d => { if (d) { saver = d; $('save').hidden = false; } }).catch(() => { });
    try {
      const [db, user] = await Promise.all([use('db'), use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return;
      const col = db.collection('data/users/' + id);
      col.onSnapshot(s => {
        let ch = false; for (const d of s.docs) { const v = d.data(), k = d.id; if (!valid(k, v)) continue; if (!photos[k] || v.at > photos[k].at) { photos[k] = clean(v); prints.delete(k); ch = true; } }
        if (ch) store.set('box', photos);
        if (!cloud && !s.metadata?.fromCache) { cloud = col; const there = new Map(s.docs.map(d => [d.id, d.data()])); for (const k in photos) if (!(there.get(k)?.at >= photos[k].at)) persist(k); }
        if (ch && !$('box').classList.contains('off') && $('view').classList.contains('off')) shelves();
      }, e => console.warn('db', e?.code || e));
    } catch (e) { console.warn(e); }
  })();

  if (!inClaude && location.protocol === 'https:' && 'serviceWorker' in navigator) {
    // a newer copy takes the place of the kept one by itself: at once if nobody has touched the wall yet, else at the next opening
    const had = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had) return; if (!entered) location.reload(); else hint('وصلت نسخةٌ أحدث، وتظهر عند الفتح القادم'); });
    navigator.serviceWorker.register(SET ? '../sw.js' : 'sw.js').catch(() => { });
  }
  addEventListener('hashchange', () => { const p = known(location.hash.slice(1)); if (p && (!SET || mine.some(c => c.id === p.id)) && p.id !== place.id) move(p); });
  // a still of this moment for the Mac's desktop: it waits a little for the weather, draws once and ends
  async function desk(w, h) {
    weather(); if (asking) await Promise.race([asking, new Promise(r => setTimeout(r, 4000))]);
    const sc = Scene.at(Date.now(), clock(), place, null, weather()); return R ? R.draw(sc, { name: 'desk', w, h, q: .6 }).toDataURL('image/jpeg', .9) : null;
  }
  setSound(); places(); mark();
  if (MAC?.mode !== 'print') requestAnimationFrame(frame);
  if (QUIET) { // no words but the hour in the corner, and no pointer
    entered = true; document.body.style.cursor = cv.style.cursor = 'none'; $('intro').hidden = true; $('mini').classList.remove('off'); wake(); if (MAC.mode === 'sit') $('sit').onclick(); else if (MAC.hand) hint('للخروج: نقرةٌ أو أيُّ مفتاح', 4500);
  }
  window.fay = { desk, go, present, get info() { return info; }, get photos() { return photos; } };
})();
