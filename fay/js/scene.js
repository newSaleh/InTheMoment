// From a place and an instant to what falls on the wall.
const Scene = (() => {
  // the walls: the trees that grow outside, how cloudy the place feels when no weather is known, and its own brightness
  const WALLS = [
    { name: 'الرِّيَاض', trees: ['palm', 'sidr', 'talh'], cloud: .25 }, { name: 'حَرَاز', trees: ['coffee'], cloud: .5 }, { name: 'عَمَّان', trees: ['olive'], cloud: .5 },
    { name: 'طُوكْيُو', trees: ['maple'], cloud: .4, gain: 1.4 }, { name: 'نِيُويُورْك', trees: ['plane'], cloud: .45, gain: 1.25 }, { name: 'سِيَاتِل', trees: ['fir'], cloud: .8, gain: 1.15, wet: 1 },
    { name: 'حَائِل', trees: ['athel', 'talh'], cloud: .25, gain: 1.25 }, { name: 'الحِجَاز', trees: ['neem', 'palm'], cloud: .3, gain: 1.15 },
    { name: 'مِصْر', trees: ['gumm', 'palm'], cloud: .25, gain: 1.2 }, { name: 'الكُوَيْت', trees: ['sidr', 'palm'], cloud: .25, gain: 1.15 },
    { name: 'المَغْرِب', trees: ['naranj'], cloud: .4, gain: 1.3 }, { name: 'فِلَسْطِين', trees: ['olive', 'orange'], cloud: .45, gain: 1.1 },
    { name: 'العِرَاق', trees: ['palm', 'naranj'], cloud: .25, gain: 1.2 },
    { name: 'سُورِيَا', trees: ['naranj', 'olive'], cloud: .4, gain: 1.6 },
    { name: 'لُبْنَان', trees: ['orange', 'olive'], cloud: .45, gain: 1.2 },
    { name: 'عُمَان', trees: ['palm'], cloud: .2, gain: 1.05 },
    { name: 'الإِمَارَات', trees: ['palm', 'sidr'], cloud: .2, gain: 1.15 },
    { name: 'قَطَر', trees: ['sidr', 'palm'], cloud: .2, gain: 1.1 },
    { name: 'البَحْرَيْن', trees: ['palm', 'sidr'], cloud: .25, gain: 1.1 },
    { name: 'السُّودَان', trees: ['neem', 'palm'], cloud: .15, gain: 1.5 },
    { name: 'لِيبِيَا', trees: ['palm', 'olive'], cloud: .25, gain: 1.05 },
    { name: 'تُونِس', trees: ['olive', 'naranj'], cloud: .4, gain: 1.0 },
    { name: 'الجَزَائِر', trees: ['palm'], cloud: .25, gain: 1.2 },
    { name: 'مُورِيتَانِيَا', trees: ['talh', 'palm'], cloud: .15, gain: 1.35 },
    { name: 'الصُّومَال', trees: ['neem', 'palm'], cloud: .35, gain: 1.0 },
    { name: 'جِيبُوتِي', trees: ['talh', 'neem'], cloud: .25, gain: 1.15 },
    { name: 'جُزُر القَمَر', trees: ['palm'], cloud: .45, gain: 1.35 }
  ];
  // what each wall takes from its country, and the maqams of its morning, afternoon, evening and late night
  const ABOUT = [
    ['طينٌ نجديّ مشقّق، وفُرَجٌ مثلّثة كالتي في بيوت نجد القديمة، ونخلةٌ أو سدرةٌ أو طلحة.', 'rast bayati rast bayati'],
    ['قَمَريّةٌ من الجصّ والزجاج الملوّن فوق الشبّاك، وغصن بُنّ.', 'bayati rast bayati hijaz'],
    ['حجرٌ أبيض، وقوسان فوقهما كوّة، وزيتونة.'], ['شبكةٌ من خشب الأرز، وقَيقَبٌ يعرى في الشتاء.'],
    ['طوبٌ قديم، وظلُّ سلّم الحريق، ودُلْبة.'], ['ألواحٌ مطليّة، ومطرٌ على الزجاج، وتنّوبة.'],
    ['جرانيتٌ أحمر كصخر أجا وسلمى، ووردةٌ مخرّمة في الجصّ، وأثلةٌ أو طلحة. والحدّ المسنّن أسفل الضوء جبلٌ يعلو كلّما نزلت الشمس.', 'rast bayati rast bayati'],
    ['روشانٌ من خشبٍ منقوش كرواشين جدة القديمة، وكلسٌ على حجرٍ مرجانيّ تشدّه عوارض الخشب، ونيمةٌ أو نخلة.', 'rast hijaz hijaz bayati'],
    ['مشربيّةٌ من خشبٍ مخروط، وصفوفٌ من حجرٍ أبيض وأحمر كالتي في القاهرة المملوكيّة، وجُمَّيزةٌ أو نخلة.', 'rast bayati nahawand hijaz'],
    ['قضبانٌ في إطارٍ من الساج، وجصٌّ تقشّر عن صخر البحر، وصاري بُومٍ وحباله تتمايل في الخارج، وسدرةٌ أو نخلة.', 'rast bayati hijaz bayati'],
    ['قوسٌ كحدوة الفرس، ونجومٌ مثمّنة من زجاجٍ ملوّن، وتادلاكت مرّاكش، ونارنجة.', 'nahawand hijaz hijaz kurd'],
    ['ثلاثة أقواسٍ في حجرٍ قدسيّ، وستارةٌ مطرّزةٌ بالأحمر، وزيتونةٌ أو برتقالة.', 'bayati rast hijaz saba'],
    ['شناشيلُ بزجاجٍ ملوّن في أعلى الشبابيك، وآجُرٌّ أصفر كآجُرّ بغداد، ونخلةٌ أو نارنجة.', 'bayati hijaz nahawand hijaz'],
    ['صفٌّ من حجرٍ أسود وصفٌّ من حجرٍ أبيض كبيوت دمشق القديمة، وحديدٌ معقودٌ على الشبّاك، ونارنجةٌ أو زيتونة.', 'rast rast bayati nahawand'],
    ['قوسان بينهما عمودٌ نحيل يسمّونه المَنْدَلون، وحجرٌ رمليّ، وبرتقالةٌ أو زيتونة.', 'rast bayati nahawand hijaz'],
    ['شبّاكٌ من خشبٍ مخروط تحت مروحةٍ من الجصّ، وجيرٌ على صاروج، ونخلة.', 'rast hijaz bayati rast'],
    ['جصٌّ مخرّمٌ بدوائر متداخلة، وجدارٌ من حجر البحر، ونخلةٌ أو سدرة.', 'rast bayati bayati hijaz'],
    ['جصٌّ منقوشٌ بالنجوم فوق ثلاث فتحاتٍ نحيلة، وإفريزٌ محفور، وسدرةٌ أو نخلة.', 'bayati rast hijaz bayati'],
    ['نصفُ دائرةٍ من زجاجٍ ملوّن فوق مصراعين، أحدهما مفتوحٌ لنسيم البحر، ونخلةٌ أو سدرة.', 'rast bayati rast hijaz'],
    ['طينٌ من ضفّة النيل، ولَبِنٌ صُفّ مثلّثاتٍ ليمرّ الهواء، وشريطٌ مرسومٌ في أعلى الجدار، ونيمةٌ أو نخلة.', 'rast nahawand rast kurd'],
    ['جدرانٌ بيضاء ترسم عليها النساء بالأحمر كبيوت غدامس، وفتحاتٌ من مثلّثاتٍ ومعيّنات، ونخلةٌ أو زيتونة.', 'rast hijaz kurd saba'],
    ['حديدٌ يلتفّ على نفسه كالخطّ، وجيرٌ أبيض، وزلّيجٌ عند أسفل الجدار، وزيتونةٌ أو نارنجة.', 'rast nahawand hijaz hijaz'],
    ['نوافذُ صغيرةٌ متفرّقة يدخل منها الضوء قطعًا، وجيرٌ خشن فيه أثر اليد كبيوت وادي مِزاب، ونخلة.', 'rast kurd hijaz nahawand'],
    ['طينٌ أحمر تنقشه النساء بالأبيض كبيوت وَلَاتَة، وثلاث فتحاتٍ مقوّسة، وطلحةٌ أو نخلة.', 'rast bayati hijaz kurd'],
    ['حجرُ المرجان تحت جيرٍ أبيض كبيوت مقديشو القديمة، وقوسٌ في رأسه زهرةٌ محفورة، ونيمةٌ أو نخلة.', 'rast rast bayati kurd'],
    ['قوسٌ واسع، ومصاريعُ من خشبٍ مائل تأخذ الضوء وتردّ الحرّ، وطلاءٌ أصفر تقشّر، وطلحةٌ أو نيمة.', 'nahawand rast bayati kurd'],
    ['حجرٌ أسود من البركان في جيرٍ أبيض، وشبكةٌ من خشبٍ منقوشٍ بالزهر، وسعف.', 'rast bayati nahawand hijaz']];
  WALLS.forEach((w, i) => { w.about = ABOUT[i][0]; w.maqam = ABOUT[i][1]?.split(' '); });
  const place = (id, wall) => { const c = CITIES.find(c => c[0] === id); return c && { id, name: c[1], en: c[2], lat: c[3], lng: c[4], tz: c[5], wall: WALLS[wall] ? wall : c[6] }; };
  const PLACES = ['riyadh', 'hail', 'haraz', 'amman', 'tokyo', 'newyork', 'seattle'].map(id => place(id));
  const TREE = { palm: 'نَخْلَة', sidr: 'سِدْرَة', talh: 'طَلْحَة', coffee: 'غُصْنُ بُنّ', olive: 'زَيْتُونَة', maple: 'قَيْقَب', plane: 'دُلْبَة', fir: 'تَنُّوبَة', athel: 'أَثْلَة', neem: 'نِيمَة', gumm: 'جُمَّيْزَة', naranj: 'نَارَنْجَة', orange: 'بُرْتُقَالَة' };
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const fmt = {}, parts = (ms, p) => {
    const f = fmt[p.id] ??= new Intl.DateTimeFormat('en-CA', { timeZone: p.tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    const o = {}; for (const x of f.formatToParts(ms)) o[x.type] = x.value; return { day: `${o.year}-${o.month}-${o.day}`, h: +o.hour + o.minute / 60, y: +o.year, m: +o.month, d: +o.day };
  };
  const n1 = x => { const i = Math.floor(x), f = x - i, h = k => { const s = Math.sin(k * 127.1) * 43758.5453; return s - Math.floor(s); }; return h(i) + (h(i + 1) - h(i)) * f * f * (3 - 2 * f); };
  // t: the wall's own clock, in seconds. Gusts, clouds and birds are pure functions of it, so an instant can be printed again.
  const wind = t => clamp(.12 + 1.25 * Math.pow(n1(t / 13 + 3), 2.6) + .35 * Math.pow(n1(t / 4.1), 3), 0, 1.4);
  function birds(t, night) {
    if (night) return []; const k = Math.floor(t / 47), f = t - k * 47, a = n1(k * 3.7 + .01), out = []; if (a > .46) return out;
    const n = 1 + Math.floor(n1(k * 9.1) * 4), dir = n1(k * 5.3) > .5 ? 1 : -1;
    for (let i = 0; i < n; i++) { const u = (f - 6 - i * .28) / 2.1; if (u < 0 || u > 1) continue; out.push({ x: dir * (u * 7 - 3.5), y: -.7 + 1.3 * n1(k * 2.2) + .55 * u + .18 * n1(i * 7.7 + k), s: .19, f: Math.sin(f * 21 + i * 2) * .55 }); }
    return out;
  }
  const HOURS = ['الشُّرُوق', 'البُكُور', 'الغُدْوَة', 'الضُّحَى', 'الهَاجِرَة', 'الظَّهِيرَة', 'الرَّوَاح', 'العَصْر', 'القَصْر', 'الأَصِيل', 'العَشِيّ', 'الغُرُوب', 'الشَّفَق', 'الغَسَق', 'العَتَمَة', 'السُّدْفَة', 'الفَحْمَة', 'الزُّلَّة', 'الزُّلْفَة', 'البُهْرَة', 'السَّحَر', 'الفَجْر', 'الصُّبْح', 'الصَّبَاح'];

  // wx: the weather that a station reports, if we have it: {c: cloud 0..1, w: wind m/s, r: rain mm in the hour}
  function at(ms, t, p, fixed, wx) {
    const wl = WALLS[p.wall];
    const k = Astro.sky(ms, p), sp = Astro.span(ms, p), L = parts(ms, p), day = fixed || L.day;
    const f = (ms - sp.a) / (sp.b - sp.a), hour = (sp.up ? 0 : 12) + clamp(Math.floor(f * 12), 0, 11);
    const dm = Date.parse(day + 'T00:00Z'), doy = Math.floor((dm - Date.UTC(+day.slice(0, 4), 0, 0)) / 864e5), dn = Math.floor(dm / 864e5);
    const species = wl.trees[dn % wl.trees.length], seed = Trees.hash(p.id + day + (p.wall || '')), W = wx ? clamp(.05 + wx.w / 9 * (.35 + .9 * n1(t / 13 + 3)) + wx.w / 30 * n1(t / 4.1), 0, 1.4) : wind(t);
    const rain = wx ? (wx.r > .02 ? clamp(.4 + wx.r / 2.5, 0, 1) : 0) : wl.wet ? sm(.42, .72, n1(dn * .77 + .3 + t / 1400)) : 0;
    const a = k.sun.alt, src = [];
    // cloud passing
    const cl = wx ? clamp(.70 * sm(.30, 1, wx.c) + .30 * wx.c * (n1(t / 31 + dn) - .4), 0, .80) : clamp(sm(.74 - .30 * wl.cloud * n1(dn * 1.37), .98 - .22 * wl.cloud, n1(t / 31 + dn)) * .72 + .22 * rain, 0, .80);
    // the sun
    const am = 1 / (Math.sin(Math.max(a, 0) * Math.PI / 180) + .15 * Math.pow(Math.max(a, 0) + 3.885, -1.253));
    let c = [.055, .125, .29].map(x => Math.exp(-x * am * .9)); const mx = Math.max(...c); c = c.map(x => x / mx); { const g = c[0] * .3 + c[1] * .55 + c[2] * .15; c = c.map(x => x + (g * 1.12 - x) * cl * .75); }   // under heavy cloud the sun loses its gold
    const I = Math.pow(sm(-.9, 11, a), .7), ecl = k.ecl && a > 0 ? k.ecl : null, d = clamp(k.sun.ha / Math.max(30, (sp.up ? (sp.b - sp.a) / 36e5 * 7.5 : 90)), -1, 1);
    let day1 = sm(-7, 14, a), open = 1;
    if (ecl) { let n = 0, m = 0; for (let y = -.95; y < 1; y += .1) for (let x = -.95; x < 1; x += .1) if (x * x + y * y < 1) { m++; if (Math.hypot(x - ecl.x, y - ecl.y) > ecl.k) n++; } open = n / m; }
    if (I > .004 && open > 0) src.push({ kind: 'sun', col: c.map(x => x * 1.75 * (wl.gain || 1) * I * (1 - cl) * Math.pow(open, .06) * (ecl ? 1.35 : 1)), d, el: a, rad: 1, lit: ecl ? (x, y) => Math.hypot(-x - ecl.x, y - ecl.y) > ecl.k : null });
    // the sky, as one wide soft window of light: twilight belongs to it
    const tw = sm(-11, -1, a) * (1 - .82 * sm(1, 16, a)) + .85 * cl * sm(2, 16, a), warm = sm(-7, -.5, a) * (1 - sm(3, 14, a));
    if (tw > .01) src.push({ kind: 'sky', col: [.20 + .24 * warm, .25 + .04 * warm, .44 - .10 * warm].map(x => x * tw * .50 * (.4 + .6 * open)), d: d * .5, el: 30, rad: 9, lit: null });
    // the moon, with its true phase; or a lamp in the street
    const dark = sm(-5, -11, a), mo = k.moon, mI = dark * sm(1, 10, mo.alt) * Math.pow(mo.lit, .55);
    const useMoon = mo.lit > .06;
    if (useMoon && mI > .01) { const ph = 1 - 2 * mo.lit, sd = Math.sin((mo.az - k.sun.az) * Math.PI / 180) > 0 ? 1 : -1; src.push({ kind: 'moon', col: [.36, .58, 1.0].map(x => x * .52 * mI * (1 - cl * .8)), d: clamp(mo.ha / 95, -1, 1), el: mo.alt, rad: 1, lit: mo.lit > .97 ? null : (x, y) => x * sd > ph * Math.sqrt(Math.max(0, 1 - y * y)) }); }
    const lamp = dark * (1 - (useMoon ? sm(1, 10, mo.alt) : 0));
    if (lamp > .01) src.push({ kind: 'lamp', col: [1.0, .50, .17].map(x => x * .30 * lamp), d: .42, el: 38, rad: 1.7, lit: null });
    const amb = [.010 + .051 * day1, .013 + .044 * day1, .029 + .038 * day1].map((x, i) => x * (.35 + .65 * open) * (1 - .25 * cl) + [.05, .016, .012][i] * warm).map((x, i) => x * (p.wall === 1 ? .6 : 1));
    const word = a > -.833 ? (d < 0 ? 'ظل' : 'فيء') : a > -9 ? (f < .5 ? 'شفق' : 'غبش') : (useMoon && mo.alt > 2 ? 'سمر' : 'سراج');
    return {
      species, seed, frac: Trees.foliage(species, p.lat < 0 ? (doy + 182) % 365 : doy), place: p.wall, rain, T: ((t % 600) + 600) % 600, wind: W, birds: birds(t, a < 0), sources: src,
      amb, bou: [1.1, .92, .74], exp: 1.12 + 1.1 * (1 - day1), cup: p.wall > 18 && p.wall !== 21 && p.wall !== 26 ? 0 : sm(9.8, 10.1, L.h) * (1 - sm(14.9, 15.05, L.h)),
      info: { hour, name: HOURS[hour], word, up: sp.up, f, span: sp, sky: k, local: L, tree: TREE[species], place: p, open, cloud: cl }
    };
  }
  return { PLACES, WALLS, place, HOURS, TREE, at, wind, parts };
})();
