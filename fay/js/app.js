{
  const $ = id => document.getElementById(id), HOUR = 36e5, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('fay.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('fay.' + k, JSON.stringify(v)); } catch { } } };
  const P = Scene.PLACES, SHAM = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'];
  const WORDS = {
    'ظل': ['ظِلّ', 'ظلُّ أوّل النهار، من الشروق إلى الزوال.'],
    'فيء': ['فَيْء', 'الظلُّ بعد الزوال. سُمّي فيئًا لأنه فاء، أي رجع من جانبٍ إلى جانب.'],
    'سمر': ['سَمَر', 'ظلُّ القمر؛ ثم صار اسمًا لحديث الليل، لأنهم كانوا يتحدّثون فيه.'],
    'شفق': ['شَفَق', 'حُمرة الأفق بعد الغروب؛ ضوءٌ لا ظلَّ له.'],
    'غبش': ['غَبَش', 'بقيّة الليل يخالطها أوّل الضوء.'],
    'سراج': ['سِراج', 'لا قمرَ في الأفق؛ هذا مصباحٌ في الشارع.']
  };
  const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const el = (tag, txt, cls) => { const e = document.createElement(tag); if (txt != null) e.textContent = txt; if (cls) e.className = cls; return e; };
  const hijri = (ms, p) => { try { return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-arab', { timeZone: p.tz, day: 'numeric', month: 'long' }).format(ms); } catch { return ''; } };
  const week = (ms, p) => new Intl.DateTimeFormat('ar', { timeZone: p.tz, weekday: 'long' }).format(ms);
  const GREG = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const miladi = L => `${ar(L.d)} ${SHAM[L.m - 1]} (${GREG[L.m - 1]})`;
  const time = h => { const m = Math.floor(h * 60 + .001) % 1440, H = Math.floor(m / 60); return ar(`${H % 12 || 12}:${String(m % 60).padStart(2, '0')}`) + (H < 12 ? ' ص' : ' م'); };
  const timeAt = (ms, p) => time(Scene.parts(ms, p).h);
  const photoDay = (ms, p) => Scene.parts(ms - 4 * HOUR, p).day; // a night that runs past midnight still belongs to its day

  // ---- time: `base` is where we have travelled to, or null for the present
  let place = P.find(p => p.id === location.hash.slice(1)) || P.find(p => p.id === store.get('place')) || P[0], travel = null, lapse = null, vel = 0;
  const clock = () => still ? 1234 : Date.now() / 1000 % 864000;
  const nowMs = () => { const n = performance.now(); if (lapse) return lapse.from + (n - lapse.t0) / lapse.dur * 24 * HOUR; return travel ? travel.ms + (n - travel.t0) : Date.now(); };
  const go = ms => { lapse = null; travel = { ms, t0: performance.now() }; mark(); };
  const present = () => { lapse = null; travel = null; mark(); };

  // ---- renderer
  const cv = $('wall'); let R = null, dead = false;
  try { R = Light(cv); } catch (e) { console.error(e); }
  if (!R) { $('idef').textContent = 'هذا المتصفّح لا يدعم WebGL 2، والجدار يحتاج إليه. افتحها من متصفّح أحدث.'; document.querySelector('#intro small').hidden = true; dead = true; }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; });
  cv.addEventListener('webglcontextrestored', () => { try { R = Light(cv); dead = false; fit(); } catch { } });
  const small = Math.min(innerWidth, innerHeight) < 600; let scale = Math.min(devicePixelRatio || 1, small ? 2 : 1.5);
  const fit = () => { const w = Math.round(innerWidth * scale), h = Math.round(innerHeight * scale); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } };
  addEventListener('resize', fit); fit();

  let fade = still ? 1 : 0, aim = 1, then = null, last = 0, slow = 0, info = null, shown = '', lastWall = 0;
  const cut = fn => { aim = 0; then = fn; };       // dip to dark, change the wall, and come back
  const covered = () => ['box', 'words', 'view'].some(i => !$(i).classList.contains('off'));
  function frame(n) {
    requestAnimationFrame(frame); if (dead) return;
    const dt = n - last; if (dt < 30) return; last = n; const s = Math.min(dt, 100) / 1000;
    if (document.hidden) return;
    if (dt < 400) { slow = slow * .95 + dt * .05; if (n > 6000 && slow > 58 && scale > .6) { scale *= .8; slow = 33; fit(); } }
    if (Math.abs(vel) > .5 && travel && !drag) { travel.ms += vel * s * 1000; vel *= Math.pow(.02, s); }
    if (lapse && n - lapse.t0 > lapse.dur) { present(); show(); }
    fade += Math.sign(aim - fade) * Math.min(Math.abs(aim - fade), s * (aim ? .55 : 2.6)); if (!aim && fade <= .001 && then) { then(); then = null; aim = 1; }
    if (covered() && n - lastWall < 900) return; lastWall = n;
    const sc = Scene.at(nowMs(), clock(), place, lapse?.day); info = sc.info; sc.fade = fade * fade * (3 - 2 * fade); R.draw(sc);
    label(); music(sc);
  }
  function label() {
    const L = info.local, k = [Math.floor(L.h * 60 + .001), Math.floor(Date.now() / 6e4), info.name, info.word, info.tree, place.id, L.day, !!travel, !!lapse].join(); if (document.activeElement !== $('scrub') || !scrubbing) $('scrub').value = Math.round(L.h * 60);
    if (k === shown) return; shown = k; const ms = nowMs();
    $('hour').textContent = info.name; $('time').textContent = time(L.h); $('mini').textContent = `${time(L.h)}، ${info.name}`; $('now').textContent = `عُد إلى الآن، ${timeAt(Date.now(), place)}`; $('line').textContent = `${WORDS[info.word][0]}، ${info.tree}، ${place.name}`;
    $('date').textContent = `${week(ms, place)} ${hijri(ms, place)}، ${miladi(L)}${travel || lapse ? ' ' + ar(L.y) : ''}`;
    if (!entered) { $('iword').textContent = WORDS[info.word][0]; $('idef').textContent = WORDS[info.word][1]; $('iwhen').textContent = `هذا ضوء ${place.name} الآن، ${time(L.h)}`; }
  }
  const mark = () => { const away = !!(travel || lapse); $('now').hidden = !away; $('shot').classList.toggle('away', away); shown = ''; };

  // ---- sound
  let ctx = null, oud, air, loud = store.get('sound', true), next = 0, started = 0;
  const MODE = i => MAQAM[i < 4 ? 'rast' : i < 6 ? 'nahawand' : i < 9 ? 'bayati' : i < 12 ? 'hijaz' : i < 15 ? 'kurd' : i < 20 ? 'nahawand' : 'saba'];
  function wake() {
    if (!loud) return; if (ctx) { ctx.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ctx = new A(); const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 3; lim.connect(ctx.destination);
    oud = Oud(ctx, lim); air = Air(ctx, lim); for (const [g, v] of [[oud.master.gain, 2.3], [air.master.gain, .55]]) { g.setValueAtTime(0, ctx.currentTime); g.linearRampToValueAtTime(v, ctx.currentTime + 5); }
    next = started = ctx.currentTime + 2.2;
  }
  function music(sc) {
    if (!ctx || ctx.state !== 'running') return; const t = ctx.currentTime; air.set(sc.wind, !sc.info.up);
    if (t < next) return; if (sc.wind < .42 && t < next + 7 && t > started + 3) return; // wait for the wind
    const p = oud.play(MODE(sc.info.hour), t); next = t + p.dur + (p.close ? 9 : 2.6) + Math.random() * 3.5;
  }
  function click() { if (!ctx || ctx.state !== 'running') return; const b = ctx.createBuffer(1, ctx.sampleRate * .09, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) { const t = i / ctx.sampleRate; d[i] = (Math.random() * 2 - 1) * .28 * (Math.exp(-t * 420) + .7 * Math.exp(-Math.abs(t - .055) * 500)); } const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(); }
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : loud && ctx.resume(); });
  const setSound = () => { $('sound').setAttribute('aria-pressed', loud); $('sound').textContent = loud ? 'أسكِت العود' : 'أسمِعني العود'; };
  $('sound').onclick = () => { loud = !loud; store.set('sound', loud); setSound(); loud ? wake() : ctx?.suspend(); };

  // ---- showing and hiding the words on the wall
  let entered = false, sitting = 0, hideT = 0, hintT = 0;
  const show = () => { if (!entered || sitting) return; $('hud').classList.remove('off'); clearTimeout(hideT); hideT = setTimeout(() => { if ($('hud').contains(document.activeElement) && document.activeElement.matches(':focus-visible')) return show(); $('hud').classList.add('off'); }, 9000); };
  const hint = (t, ms = 4200) => { $('hint').textContent = t; $('hint').classList.remove('off'); clearTimeout(hintT); hintT = setTimeout(() => $('hint').classList.add('off'), ms); };
  function enter() { entered = true; $('mini').classList.remove('off'); $('intro').classList.add('off'); wake(); setTimeout(() => { show(); if (!store.get('told')) { hint('هذا ضوء اللحظة. اسحب الجدار يمينًا أو يسارًا لترى وقتًا آخر', 7000); store.set('told', 1); } }, 1800); }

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
  $('lapse').onclick = () => { const from = nowMs(); lapse = { from, t0: performance.now(), dur: 6e4, day: Scene.parts(from, place).day }; travel = null; mark(); clearTimeout(hideT); $('hud').classList.add('off'); };
  for (const p of P) { const b = el('button', p.name); b.id = 'p-' + p.id; b.onclick = () => { if (p !== place) cut(() => { place = p; store.set('place', p.id); places(); mark(); }); show(); }; $('places').append(b); }
  const places = () => P.forEach(p => $('p-' + p.id).setAttribute('aria-pressed', p === place));

  // ---- ten minutes with nothing to do
  let lock = null; const awake = async on => { try { if (on) lock = await navigator.wakeLock?.request('screen'); else { await lock?.release(); lock = null; } } catch { } };
  function rise(done) {
    clearTimeout(sitting); sitting = 0; awake(false); $('mini').classList.remove('off');
    if (ctx && ctx.state === 'running') { const t = ctx.currentTime; if (done) { oud.master.gain.cancelScheduledValues(t); oud.master.gain.setValueAtTime(2.3, t); oud.bell(MODE(info.hour), t + .1); next = t + 14; } else if (loud) { oud.master.gain.setTargetAtTime(2.3, t, 1); next = t + 4; } }
    hint(done ? 'تمّت العشر' : 'توقّفت الجلسة', done ? 7000 : 2600); if (!done) show();
  }
  $('sit').onclick = () => {
    if (travel || lapse) cut(present); wake(); awake(true); if (ctx) { oud.master.gain.cancelScheduledValues(ctx.currentTime); oud.master.gain.setTargetAtTime(0, ctx.currentTime, .5); next = ctx.currentTime + 1e6; }
    clearTimeout(hideT); $('hud').classList.add('off'); $('mini').classList.add('off'); hint('عشر دقائق. المس الجدار إن أردت التوقّف', 4500); sitting = setTimeout(() => rise(true), 6e5);
  };

  // ---- sheets
  let ret = null; const open = id => { ret = document.activeElement; $(id).classList.remove('off'); $(id).scrollTop = 0; clearTimeout(hideT); $('hud').classList.add('off'); }, close = id => { $(id).classList.add('off'); ret?.focus?.({ preventScroll: true }); };
  const closeTop = () => { for (const i of ['view', 'words', 'box']) if (!$(i).classList.contains('off')) { i === 'view' ? shut() : close(i); return; } };
  document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => { close(b.closest('.sheet').id); show(); });

  $('names').onclick = () => {
    const d = $('defs'); d.replaceChildren(); for (const k in WORDS) { const on = k === info.word ? 'on' : ''; d.append(el('dt', WORDS[k][0], on), el('dd', WORDS[k][1], on)); }
    const c = $('clock'); c.replaceChildren(); Scene.HOURS.forEach((h, i) => { const b = el('button', h, i === info.hour ? 'on' : ''); b.append(el('small', timeAt(hourAt(i, 0), place))); b.onclick = () => { close('words'); const t = hourAt(i); cut(() => go(t)); show(); }; c.append(b); });
    dates(); open('words');
  };
  function hourAt(i, part = .5) { // a point inside the named hour, nearest to where we are
    const sp = info.span, want = i < 12, k = i % 12 + part; if (sp.up === want) return sp.a + (sp.b - sp.a) * k / 12;
    const nx = Astro.span(sp.b + 6e4, place); return nx.a + (nx.b - nx.a) * k / 12;
  }
  function fullMoon() { let best = 0, at = 0; const s = Date.now() - 12 * HOUR; for (let i = 0; i < 32 * 8; i++) { const t = s + i * 3 * HOUR, l = Astro.sky(t, P[0]).moon.lit; if (l > best) { best = l; at = t; } else if (best > .985 && l < best - .02) break; } return at; }
  const dayAt = (ms, p, h) => { const L = Scene.parts(ms, p); return ms + (h - L.h) * HOUR; };
  function dates() {
    const box = $('dates'); box.replaceChildren(); const add = (t, s, p, ms) => { const b = el('button'); b.append(el('b', t), el('span', s)); b.onclick = () => { close('words'); cut(() => { place = p; places(); go(ms); }); show(); }; box.append(b); };
    let m = fullMoon(), at = dayAt(m, place, 22); if (Math.abs(at + 24 * HOUR - m) < Math.abs(at - m)) at += 24 * HOUR; if (Math.abs(at - 24 * HOUR - m) < Math.abs(at - m)) at -= 24 * HOUR;
    const L = Scene.parts(at, place), today = Scene.parts(Date.now(), place).day === L.day;
    add(today ? 'الليلة، ليلة البدر' : `ليلة ${week(at, place)} ${miladi(L)}، ليلة البدر`, 'السمر في أتمّه: ظلُّ قمرٍ كامل على الجدار.', place, at);
    if (Date.now() < Date.UTC(2027, 7, 3)) {
      add('الاثنين ٢ آب (أغسطس) ٢٠٢٧، كسوفٌ في الرياض', 'عند ١:٣٣ ظهرًا يُحجب نحو ثلاثة أرباع الشمس، فتنقلب كلُّ بقعةِ ضوءٍ هلالًا. وستراه يومها تحت أيّ شجرة. انظر إلى الأرض لا إلى الشمس.', P[0], Date.UTC(2027, 7, 2, 10, 33));
      add('اليوم نفسه من حراز', 'يكاد القرص يختفي كلّه، وتمرّ أهلّة الضوء من زجاج القمريّات.', P[1], Date.UTC(2027, 7, 2, 10, 38));
    }
    const y = Scene.parts(Date.now(), P[3]); const spring = Date.UTC(y.m > 5 ? y.y + 1 : y.y, 4, 2, 0, 30);
    add(`أيار (مايو) ${ar(new Date(spring).getUTCFullYear())}، قَيقَب طوكيو`, 'يورق في نيسان ويعرى في كانون. زُره في الفصلين.', P[3], spring);
  }

  // ---- one photograph a day. A photograph is only an instant and a wall; the print is made again each time.
  let photos = store.get('box', {}), cloud = null, current = null, fresh = false, spare = null; const prints = new Map();
  const stamp = o => ({ ...o, at: Date.now() });
  const persist = k => { store.set('box', photos); if (cloud) cloud.doc(k).set(photos[k]).catch(e => console.warn('db', e?.code || e)); };
  function develop(f, w, h, name) { const p = P.find(p => p.id === f.p) || P[0], sc = Scene.at(f.ms, f.t, p); const c = R.draw(sc, { name, w, h, bw: true, q: .7, seed: f.t % 9 }); return { c, info: sc.info, p }; }
  const caption = f => { const p = P.find(p => p.id === f.p) || P[0], sc = Scene.at(f.ms, f.t, p).info; return { a: sc.name, b: `${WORDS[sc.word][0]}، ${p.name}`, d: `${week(f.ms, p)} ${hijri(f.ms, p)}، ${ar(sc.local.d)} ${SHAM[sc.local.m - 1]} ${ar(sc.local.y)}`, t: time(sc.local.h) }; };
  function look(k, wet) {
    current = k; fresh = !!wet; const f = photos[k], url = develop(f, 960, 1200, 'print').c.toDataURL('image/jpeg', .93), im = new Image(); im.src = url; im.alt = 'صورة الضوء';
    $('dev').className = wet ? 'wet' : ''; $('dev').replaceChildren(im); const c = caption(f); $('cap').replaceChildren(el('b', c.a), el('div', `${c.t}، ${c.b}`), el('div', c.d));
    $('back').value = f.line || ''; $('keep').textContent = wet ? 'إلى العلبة' : 'أغلق'; $('tear').textContent = wet && spare ? 'أبقِ صورة اليوم السابقة' : 'مزّقها'; $('tear').dataset.sure = ''; open('view');
  }
  $('shot').onclick = () => {
    if (travel || lapse) { hint('الكاميرا لا تلتقط إلا الحاضر'); cut(present); return show(); }
    if (dead) return; const ms = Date.now(), k = photoDay(ms, place); spare = photos[k] && !photos[k].gone ? photos[k] : null;
    photos[k] = stamp({ ms, t: clock(), p: place.id, line: '' }); prints.delete(k); persist(k); click(); clearTimeout(hideT); $('hud').classList.add('off'); aim = 0; then = () => look(k, true);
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
    const work = () => { if (mine !== round || dead || $('box').classList.contains('off')) return; const j = todo.shift(); if (!j) return; const u = develop(photos[j[0]], 320, 400, 'thumb').c.toDataURL('image/jpeg', .86); prints.set(j[0], u); j[1].style.backgroundImage = `url(${u})`; setTimeout(work, 30); };
    setTimeout(work, 60);
  }

  // ---- a copy of the box that the person keeps
  let saver = null; const inClaude = !!window.claude?.use;
  async function give(name, blob) {
    if (saver) return saver.save({ filename: name, data: blob }); if (inClaude) return hint('الحفظ غير متاح هنا');
    const f = new File([blob], name, { type: blob.type }); if (navigator.canShare?.({ files: [f] }) && matchMedia('(pointer: coarse)').matches) return navigator.share({ files: [f] });
    const a = el('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000);
  }
  const quiet = p => Promise.resolve(p).catch(e => console.warn(e?.code || e?.name || e));
  const valid = (k, v) => /^\d{4}-\d\d-\d\d$/.test(k) && v && typeof v.at === 'number' && (v.gone || (Number.isFinite(v.ms) && Number.isFinite(v.t)));
  const clean = v => v.gone ? { gone: true, at: v.at } : { ms: v.ms, t: v.t, p: String(v.p), line: String(v.line || '').slice(0, 280), at: v.at };
  $('dump').onclick = () => quiet(give('fay-box.json', new Blob([JSON.stringify(photos)], { type: 'application/json' })));
  $('load').onclick = () => $('pick').click();
  $('pick').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const j = JSON.parse(await f.text()); let n = 0; for (const k in j) if (valid(k, j[k]) && !(photos[k]?.at >= j[k].at)) { photos[k] = clean(j[k]); prints.delete(k); persist(k); n++; } shelves(); hint(n ? `أُضيفت ${ar(n)} من النسخة` : 'لا جديد في هذه النسخة'); } catch { hint('هذا الملف ليس نسخةً من العلبة'); } };
  $('save').onclick = () => develop(photos[current], 1600, 2000, 'big').c.toBlob(b => quiet(give(`fay-${current}.jpg`, b)), 'image/jpeg', .94);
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

  if (!inClaude && location.protocol === 'https:' && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
  addEventListener('hashchange', () => { const p = P.find(p => p.id === location.hash.slice(1)); if (p && p !== place) cut(() => { place = p; places(); mark(); }); });
  setSound(); places(); mark(); requestAnimationFrame(frame);
  window.fay = { go, present, get info() { return info; }, get photos() { return photos; } };
}
