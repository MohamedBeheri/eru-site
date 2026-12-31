/* ==========================================================================
 * assistant-kb.js — عقل المساعد Eeru
 *
 * محرّك إجابة محلي: بيفهم السؤال (فصحى أو عامية) ويحسب الإجابة من ملفات data/ نفسها،
 * من غير أي خدمة خارجية ومن غير ما السؤال يخرج من المتصفح. الأرقام مش مكتوبة هنا بالإيد:
 * لو البيانات اتغيرت، الإجابات بتتغير معاها (الاستثناء الوحيد «71 جامعة مصرية» في aru).
 *
 *  1. norm / fix      : توحيد الحروف وتصحيح الغلطة الإملائية البسيطة
 *  2. parse           : الكلية، البرنامج، السنة، المستوى، ونوع السؤال (أعلى، أقل، مقارنة، قائمة)
 *  3. METRICS         : الأرقام اللي ليها قيمة لكل كلية، وليها إجابة موحدة (إجمالي، ترتيب، مقارنة)
 *  4. TOPICS          : باقي موضوعات التقرير
 *  5. search          : بحث في نصوص الصفحات لأي سؤال مالوش قاعدة، ولو مفيش تطابق كافي بيقول إنه مش موجود
 *
 * الملف محمي زي باقي البيانات (tools/protected.json).
 * الاختبار: node tools/assistant/check.js
 * ========================================================================== */
window.ERU_ASK = (() => {
  'use strict';

  /* ---------- 1) النص ---------- */
  const MAPC = { 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ى': 'ي', 'ة': 'ه', 'ؤ': 'و', 'ئ': 'ي', 'چ': 'ج', 'ڤ': 'ف', 'گ': 'ج', 'پ': 'ب', 'ک': 'ك', 'ی': 'ي' };
  const letters = s => s.replace(/[ً-ْٰـ]/g, '').replace(/[أإآٱىةؤئچڤگپکی]/g, c => MAPC[c]);
  const digits = s => s.replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 0x6F0);
  const norm = s => letters(digits(String(s)).toLowerCase().normalize('NFC')).replace(/[  ‎‏⁦-⁩]/g, ' ')
    .replace(/(\d),(?=\d{3})/g, '$1').replace(/(\d)\s*[/\\–-]\s*(?=\d)/g, '$1/').replace(/[^a-z0-9؀-ۿ/.%+ ]|[؟،؛]/g, ' ').replace(/\.(?!\d)/g, ' ').replace(/\s+/g, ' ').trim();
  const PRE = '(?:و|ف)?(?:(?:ب|ل|ك|ع|ه|م)?(?:ال)|لل|ب|ل|ك|ع)?';
  /* تعبير بيطابق كلمات كاملة بأي سابقة (و، ب، ل، ال، لل) · الكلمات بتتكتب عادي وبتتوحد هنا */
  const T = w => { const b = letters(w); return new RegExp(`(?:^| )${PRE}(?:${b})(?:ها|هم|نا|كم|ا)?(?= |$)`); };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nf = n => Number(n).toLocaleString('en-US');
  const b = x => `<b>${typeof x === 'number' ? nf(x) : x}</b>`;
  const L = s => `<bdi dir="ltr">${esc(s)}</bdi>`;
  const pc = (a, t, d = 1) => (a / t * 100).toFixed(d) + '%';
  const sum = (a, f = x => x) => a.reduce((t, x) => t + (f(x) || 0), 0);
  const sg = n => (n > 0 ? '+' : n < 0 ? '−' : '') + nf(Math.abs(n));
  /* تمييز العدد: [مفرد، مثنى، جمع، مفرد منصوب] */
  const U = {
    st: ['طالب', 'طالبان', 'طلاب', 'طالبًا'], app: ['متقدم', 'متقدمان', 'متقدمين', 'متقدمًا'], adm: ['مقبول', 'مقبولان', 'مقبولين', 'مقبولًا'],
    seat: ['مقعد', 'مقعدان', 'مقاعد', 'مقعدًا'], fm: ['عضو هيئة تدريس', 'عضوا هيئة تدريس', 'أعضاء هيئة تدريس', 'عضو هيئة تدريس'],
    as: ['عضو هيئة معاونة', 'عضوا هيئة معاونة', 'أعضاء هيئة معاونة', 'عضو هيئة معاونة'], rs: ['بحث', 'بحثان', 'أبحاث', 'بحثًا'],
    ben: ['استفادة', 'استفادتان', 'استفادات', 'استفادة'], egp: ['جنيه', 'جنيهان', 'جنيهات', 'جنيهًا'], emp: ['موظف', 'موظفان', 'موظفين', 'موظفًا'],
    act: ['نشاط', 'نشاطان', 'أنشطة', 'نشاطًا'], agr: ['اتفاقية', 'اتفاقيتان', 'اتفاقيات', 'اتفاقية'], fol: ['متابع', 'متابعان', 'متابعين', 'متابعًا'],
    post: ['منشور', 'منشوران', 'منشورات', 'منشورًا'], hire: ['تعيين', 'تعيينان', 'تعيينات', 'تعيينًا'], pt: ['نقطة', 'نقطتان', 'نقاط', 'نقطة'],
    prog: ['تخصص', 'تخصصان', 'تخصصات', 'تخصصًا'], cafe: ['منفذ', 'منفذان', 'منافذ', 'منفذًا'], uni: ['جامعة', 'جامعتان', 'جامعات', 'جامعة'],
    prize: ['نتيجة', 'نتيجتان', 'نتائج', 'نتيجة'], doc: ['موضع', 'موضعان', 'مواضع', 'موضعًا'], dv: ['جهاز', 'جهازان', 'أجهزة', 'جهازًا']
  };
  const uw = (n, u) => { const x = U[u], r = n % 100; return r >= 3 && r <= 10 ? x[2] : r >= 11 ? x[3] : x[0]; };
  const c = (n, u) => n === 0 ? `<b>0</b> ${U[u][0]}` : n === 1 ? `${U[u][0]} ${/^(جامعة|نتيجة|نقطة|اتفاقية|استفادة)$/.test(U[u][0]) ? 'واحدة' : 'واحد'}` : n === 2 ? `<b>${U[u][1]}</b>` : `<b>${nf(n)}</b> ${uw(n, u)}`;

  /* ---------- 2) الكليات والبرامج ---------- */
  const F = Object.fromEntries(FAC.map(f => [f[0], f[1]])), KEYS = FAC.map(f => f[0]);
  const fn = k => 'كلية ' + F[k], AI = k => ADM_KEYS.indexOf(k), HRI = k => HR_FAC.findIndex(r => r[0] === F[k]), SCI = k => SC.find(r => r[0] === F[k]);
  const FAL = {
    ai: 'ذكاء (?:ال)?ا?صطناعي|ذكاء (?:ال)?صناعي|ذكاء|ai|artificial intelligence|حاسبات ومعلومات',
    pharmacy: 'صيدل[هيا]|صيدليه|صيادله|pharmacy|فارمسي|فارماسي',
    dent: 'طب (?:ال)?(?:فم )?و? ?(?:ال)?اسنان|طب (?:ال)?سنان|اسنان|سنان|dentistry|dental|dent',
    arts: 'فنون (?:ال)?تطبيقيه|تطبيقيه|applied arts',
    fine: 'فنون (?:ال)?جميله|فنون جميل|fine arts',
    alsun: 'السن|السن و(?:ال)?لغات(?: (?:ال)?تقنيه)?|لغات (?:ال)?تقنيه',
    mgmt: 'اداره و(?:ال)?اقتصاد(?: وتكنولوجيا (?:ال)?اعمال)?|اداره و ?(?:ال)?اقتصاد|كليه (?:ال)?اداره|كليه (?:ال)?اقتصاد|اقتصاد و(?:ال)?اداره|بيزنس|بزنس|business|كليه (?:ال)?تجاره|تجاره',
    eng: 'هندس[هي]|هندسيه|مهندسين|engineering'
  };
  const FRX = Object.fromEntries(Object.entries(FAL).map(([k, v]) => [k, T(v)]));
  /* [كلمات السؤال، الكلية، جزء من اسم التخصص في الإحصائية] */
  const PAL = [
    ['ميكاترون\\S*(?: و(?:ال)?روبوت\\S*)?|روبوت\\S*|mechatronics', 'eng', 'الميكاترونيات'], ['تشييد|هندسه مدنيه|مدني|construction', 'eng', 'التشييد'],
    ['اتصالات|communications?', 'eng', 'الاتصالات'], ['هندسه (?:ال)?(?:حاسبات|كمبيوتر|حاسب)|حاسبات|كمبيوتر', 'eng', 'الحاسبات'],
    ['اعدادي|فرقه (?:ال)?اعداديه|اعداديه', 'eng', 'الإعدادية'],
    ['علوم (?:ال)?بيانات|داتا ساينس|data science|تحليل بيانات', 'ai', 'علوم البيانات'], ['امن (?:ال)?سيبراني|سيبراني|سايبر(?: سيكيوريتي)?|cyber\\S*(?: security)?', 'ai', 'السيبراني'],
    ['هندسه (?:ال)?برمجيات|برمجيات|سوفت ?وير|software(?: engineering)?', 'ai', 'البرمجيات'], ['(?:تخصص|برنامج|قسم) (?:ال)?ذكاء (?:ال)?اصطناعي', 'ai', 'الذكاء الاصطناعي'],
    ['فارم ?دي|pharm ?d', 'pharmacy', '(Pharm D)'], ['صيدله (?:ال)?اكلينيكيه|اكلينيكيه?|كلينيكال|clinical', 'pharmacy', 'الإكلينيكية'],
    ['تصميم (?:ال)?داخلي(?: و(?:ال)?اثاث)?|ديكور', 'arts', 'التصميم الداخلي'], ['طباعه(?: و(?:ال)?تغليف)?|تغليف', 'arts', 'الطباعة'], ['موضه(?: و(?:ال)?ملابس)?|ملابس|فاشون|fashion', 'arts', 'الموضة'],
    ['زجاج', 'arts', 'الزجاج'], ['تصميم (?:ال)?صناعي', 'arts', 'التصميم الصناعي'], ['نسيج', 'arts', 'النسيج'],
    ['تكنولوجيا (?:ال)?اعمال', 'mgmt', 'تكنولوجيا الأعمال'], ['نظم (?:ال)?معلومات(?: (?:ال)?اداريه)?|mis', 'mgmt', 'نظم المعلومات'], ['اداره (?:ال)?اعمال', 'mgmt', 'إدارة الأعمال'],
    ['تحليل (?:ال)?اعمال', 'mgmt', 'تحليل الأعمال'], ['ذكاء (?:ال)?تسويقي', 'mgmt', 'الذكاء التسويقي'], ['خدمات (?:ال)?مصرفيه|مصرفيه|تكنولوجيا (?:ال)?ماليه|fintech|فينتك', 'mgmt', 'المصرفية'],
    ['محاسبه|accounting', 'mgmt', 'المحاسبة'], ['تمويل(?: و(?:ال)?استثمار)?|استثمار', 'mgmt', 'التمويل'], ['(?:تخصص|برنامج|قسم) (?:ال)?اقتصاد', 'mgmt', '^الاقتصاد$'], ['علوم (?:ال)?سياسيه', 'mgmt', '^العلوم السياسية$'],
    ['عماره (?:ال)?داخليه(?: و(?:ال)?تاثيث)?', 'fine', 'العمارة الداخلية'], ['مناظر(?: (?:ال)?خلويه)?|لاند ?سكيب', 'fine', 'المناظر'], ['سينوغرافيا', 'fine', 'السينوغرافيا'],
    ['تصميم (?:ال)?جرافيكي?|جرافيك|graphic design', 'fine', 'الجرافيكي'], ['تصميم (?:ال)?اعلان\\S*', 'fine', 'الإعلان'], ['وسايط (?:ال)?متعدده', 'fine', 'الوسائط'], ['فنون (?:ال)?ترفيه|العاب (?:ال)?رقميه', 'fine', 'الترفيه'],
    ['رسوم (?:ال)?متحركه|انيميشن|animation', 'fine', 'متحركة'], ['رسوم (?:ال)?ايضاحيه', 'fine', 'الإيضاحية'], ['نحت', 'fine', 'النحت'], ['تصميم (?:ال)?حركه', 'fine', 'الحركة'], ['فوتوغرافيا', 'fine', 'الفوتوغرافيا'], ['طبعه (?:ال)?فنيه', 'fine', 'الطبعة'],
    ['(?:لغه )?(?:ال)?الماني[هي]?|german', 'alsun', 'الألمانية'], ['(?:لغه )?(?:ال)?انجليزي[هي]?|انكليزي[هي]?', 'alsun', 'الإنجليزية'], ['(?:لغه )?(?:ال)?صيني[هي]?|chinese', 'alsun', 'الصينية'],
    ['(?:لغه|قسم|تخصص|برنامج|بتوع) ?(?:ال)?(?:لغه )?(?:ال)?روسي[هي]?', 'alsun', 'الروسية'],
    ['هندسه (?:ال)?معماريه|معماريه|معماري|هندسه (?:ال)?عماره|قسم (?:ال)?عماره|عماره', 'eng', 'المعمارية']
  ].map(p => [T(p[0]), p[1], p[2].startsWith('^') ? new RegExp(p[2]) : p[2], p[0]]);
  const hitRow = (r, m) => m.test ? m.test(r[0]) : r[0].includes(m);
  const E = y => y === 'prev' ? ENR_PREV : ENR, YN = y => y === 'prev' ? ENR_PREV_YEAR : ENR_YEAR;
  const tot = (k, y) => { const e = E(y)[k]; return e ? enrUG(e) + enrPG(e) : null; };
  const LVW = [['اولي|اول|اعدادي', 0], ['تانيه|ثانيه|تاني|ثاني', 1], ['تالته|ثالثه|تالت|ثالث', 2], ['رابعه|رابع', 3], ['خامسه|خامس', 4]];

  /* ---------- تصحيح إملائي بسيط: كلمة مش معروفة وبينها وبين كلمة معروفة حرف واحد ---------- */
  const VOC = new Map();
  const addVoc = (s, w = 1) => norm(s).split(' ').forEach(t => { [t, bare(t)].forEach(v => { if (v.length > 2) VOC.set(v, Math.max(w, VOC.get(v) || 0)); }); });
  const near = (a, z) => {
    if (Math.abs(a.length - z.length) > 1) return false;
    let i = 0; while (i < a.length && a[i] === z[i]) i++;
    const x = a.slice(i), y = z.slice(i);
    return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x.length > 1 && x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
  };
  const bare = t => t.replace(/^(?:و|ف)?(?:(?:ب|ل|ك)?ال|لل)/, '');
  /* الكلمة اللي بيعرفها أي تعبير في القواعد مش غلطة إملائية */
  let RX = null; const inRules = t => (RX = RX || [...TOP.flatMap(x => x[1].map(y => y[0])), ...GAPS.map(g => g[0]), ...Object.values(OP), ...Object.values(GR), ...Object.values(FRX), OTHER]).some(r => r.test(t));
  const known = t => inRules(t) || VOC.has(t) || VOC.has(bare(t)) || VOC.has(t.replace(/^[وفبلك]/, ''));
  const fix = q => q.split(' ').map(t => {
    if (t.length < 5 || /\d/.test(t) || known(t)) return t;
    const r = bare(t), pre = t.slice(0, t.length - r.length); if (r.length < 4) return t;
    let best = null; for (const [v, w] of VOC) if (near(r, v) && v.length > 3 && (r.length > 5 || w > 2) && (r.length > 4 || v.length !== r.length || [...v].sort().join() === [...r].sort().join()) && (!best || w > best[1])) best = [v, w];
    return best ? pre + best[0] : t;
  }).join(' ');

  /* ---------- نوع السؤال ---------- */
  const OP = {
    max: T('اعلي|اكبر|اكثر|اكتر|اقوي|افضل|احسن|ازيد|متصدر\\S*|تصدر\\S*|اولهم|highest|most'), min: T('اقل|اصغر|ادني|اضعف|اخر كليه|lowest|least'),
    grow: T('زاد\\S*|بيزيد|تزيد|زياده|زودت|نمو|نما|نمت|تغير\\S*|فرق|ارتفع\\S*|ارتفاع|انخفض\\S*|انخفاض|نقص\\S*|قل|قلت|تراجع\\S*|تطور|كبرت'), cmp: T('قارن\\S*|مقارنه|مقابل|ولا|ام|فرق|بين|vs'),
    list: T('ايه هي|ما هي|ماهي|اذكر|قايمه|قول ?لي|اسماء|اسامي|عدد لي|اعرض|وريني|كل|هات|انواع|list'), pct: T('نسبه|كام في (?:ال)?ميه|معدل|percent|%'), rank: T('ترتيب|مركز|رتب'),
    prev: T('سنه (?:ال)?(?:لي )?فاتت|سنه اللي فاتت|اللي فاتت|عام (?:ال)?(?:ماضي|سابق|فايت|منصرم)|سنه (?:ال)?(?:ماضيه|سابقه)|ماضي|سابق|سنه (?:اللي )?قبلها|قبلها|قبل كده'), cur: T('سنه دي|سنادي|عام (?:ال)?(?:حالي|جاري)|سنه (?:ال)?حاليه|حاليا|دلوقتي')
  };
  const GR = {
    girls: T('بنات|بنت|طالبات|طالبه|اناث|انثي|سيدات|girls|female'), boys: T('ذكور|ولاد|اولاد|شباب|بنين|male'), intl: T('روس|روسيين|وافد\\S*|اجانب|مغترب\\S*|اجنبي|دوليين|جنسيات|جنسيه|مصريين|مصريون|international'),
    pg: T('دراسات (?:ال)?عليا|ماجستير|دكتوراه|دبلوم\\S*|باحثين|master|phd')
  };
  const parse = raw => {
    let q = ' ' + fix(norm(raw)) + ' ';
    const q0 = q.trim(); q = q.replace(/ (?:و|ب|ل|ف|لل|بال|وال|ال)?جامع[هت] (?:ال)?مصريه (?:ال)?روسيه /g, ' ال_جامعه ').replace(/ (?:ب|ل|ف|ال)?(?:eru|جامعه (?:ال)?روسيه) /g, ' ال_جامعه ');
    const s = { raw, q: q.replace(/ال_/g, 'ال').trim(), q0, fac: [], prog: null, lv: null, y: null, yrs: [], op: {}, n: null };
    let z = ' ' + s.q + ' ';
    const full = z.match(/ (?:ب|ل|و|في )?(?:كليه )?(?:ال)?اداره و(?:ال)?اقتصاد وتكنولوجيا (?:ال)?اعمال /); if (full) { s.fac.push([full.index, 'mgmt']); z = z.replace(full[0], ' · '); }
    const progs = [];
    for (const p of PAL) { const m = z.match(p[0]); if (!m) continue;
      if (p[1] === 'eng' && /محاسب/.test(m[0])) continue;
      progs.push({ k: p[1], m: p[2], at: s.q.indexOf(m[0].trim()) }); z = z.replace(m[0], ' · '); }
    for (const k of ['dent', 'ai', 'arts', 'fine', 'mgmt', 'pharmacy', 'alsun', 'eng']) { const m = z.match(FRX[k]); if (m && !(k === 'eng' && /هندسيه/.test(m[0]))) { s.fac.push([z.indexOf(m[0]), k]); z = z.replace(m[0], ' '.padEnd(m[0].length, '·')); } }
    s.rest = z.replace(/·+/g, ' ').replace(/\s+/g, ' ').trim();
    s.fac = [...new Set(s.fac.sort((a, d) => a[0] - d[0]).map(x => x[1]))];
    if (!s.fac.length && T('فنون').test(z)) s.fac = ['arts', 'fine'];
    { const own = progs.filter(p => s.fac.includes(p.k)); [s.prog = null, s.prog2] = (own.length ? own : progs).sort((a, d) => a.at - d.at); }
    /* «الهندسة» لوحدها قبل اسم التخصص هي نفسها الكلية */
    if (s.prog && s.fac.length && !s.fac.includes(s.prog.k)) { if (s.prog.k === 'eng' && /حاسبات|عماره/.test(s.q)) s.prog = null; }
    const yr = s.q.match(/\d{2,4}\/\d{2,4}/g) || [], y1 = s.q.match(/(?:^| )\S?(20\d\d)(?= |$)/g) || [];
    yr.forEach(t => { const a = t.split('/').map(v => +v % 100).sort(); if (a[0] === 25 && a[1] === 26) s.yrs.push('prev'); else if (a[0] === 26 && a[1] === 27) s.yrs.push('cur'); else s.yrs.push('x' + t); });
    s.y1 = y1.map(v => +v.trim().slice(-4));
    for (const k in OP) s.op[k] = OP[k].test(s.q);
    s.op.cmp = OP.cmp.test(s.q.replace(/(^| )كام(?= |$)/g, '$1')); // «كام» مش «ك + أم»
    for (const k in GR) s[k] = GR[k].test(s.q);
    if (!s.yrs.length) { if (s.op.prev) s.yrs.push('prev'); if (s.op.cur) s.yrs.push('cur'); }
    s.y = s.yrs.find(v => v === 'prev' || v === 'cur') || null;
    for (const [w, i] of LVW) if (s.lv == null && (T(`(?:مستوي|فرقه|سنه|صف|ليفل|level) (?:ال)?(?:${w}|${i + 1})`).test(s.q) || (i && T(w.split('|').slice(0, 2).join('|')).test(s.q)) || (!i && T('اولي').test(s.q) && !T('دفعه|مره|مرحله').test(s.q)))) s.lv = i;
    const n = s.q.match(/(?:^| )(?:اعلي|اكبر|اكثر|اكتر|اقل|افضل|اول|اهم) (\d{1,2}|ثلاث\S*|تلات\S*|خمس\S*|اربع\S*|عشر\S*)(?= |$)/); if (n) s.n = +n[1] || (/^(ثلاث|تلات)/.test(n[1]) ? 3 : /^خمس/.test(n[1]) ? 5 : /^اربع/.test(n[1]) ? 4 : 10);
    return s;
  };

  /* ---------- 3) الأرقام اللي ليها قيمة لكل كلية ---------- */
  const adm = r => r[3] + r[4], app = r => r[1] + r[2], A = k => ADM[AI(k)];
  const M = {
    students: { t: 'الطلاب المقيدون', u: 'st', get: (k, y) => tot(k, y), yrs: [ENR_YEAR, ENR_PREV_YEAR], src: k => k ? 'faculty-' + k : 'faculties', of: 'عدد الطلاب المقيدين' },
    applied: { t: 'المتقدمون للتنسيق', u: 'app', get: k => app(A(k)), one: '2026/2027', src: () => 'admission', of: 'عدد المتقدمين' },
    admitted: { t: 'المقبولون الجدد', u: 'adm', get: (k, y) => y === 'prev' ? A(k)[10] : adm(A(k)), yrs: ['تنسيق 2026/2027', 'تنسيق 2025'], src: () => 'admission', of: 'عدد المقبولين' },
    quota: { t: 'العدد المسموح بقبوله', u: 'seat', get: k => A(k)[5], one: 'تنسيق 2026/2027', src: () => 'admission', of: 'العدد المسموح بقبوله' },
    accept: { t: 'نسبة المقبولين إلى المتقدمين', pct: 1, get: k => adm(A(k)) / app(A(k)) * 100, all: () => sum(ADM, adm) / sum(ADM, app) * 100, one: 'تنسيق 2026/2027', src: () => 'admission', of: 'نسبة القبول' },
    fill: { t: 'نسبة المقبولين إلى العدد المسموح به', pct: 1, get: k => adm(A(k)) / A(k)[5] * 100, all: () => sum(ADM, adm) / sum(ADM, r => r[5]) * 100, one: 'تنسيق 2026/2027', src: () => 'admission', of: 'نسبة إشغال المقاعد المسموح بها' },
    trin: { t: 'المحولون إلى الجامعة', u: 'st', get: k => sum(TR_IN[AI(k)]), one: '2026/2027', src: () => 'admission', of: 'عدد المحولين إلى الكلية', fw: 'حُوّل إليها' },
    trout: { t: 'المحولون من الجامعة فعليًا', u: 'st', get: k => TR_OUT[AI(k)][2] + TR_OUT[AI(k)][3], one: '2026/2027', src: () => 'admission', of: 'عدد المحولين من الكلية' },
    grants: { t: 'قيمة المنح والتخفيضات', u: 'egp', get: k => GR_FAC[AI(k)][1], one: 'يناير – نوفمبر 2026', src: () => 'grants', of: 'قيمة المنح والتخفيضات' },
    grantsN: { t: 'عدد مرات الاستفادة من المنح والتخفيضات', u: 'ben', get: k => GR_FAC[AI(k)][0], one: 'يناير – نوفمبر 2026', src: () => 'grants', of: 'عدد المستفيدين من المنح والتخفيضات' },
    scopus: { t: 'الأبحاث المنشورة على Scopus', u: 'rs', get: (k, y) => { const r = SCI(k); return r ? r[y === 'prev' ? 1 : 2] : null; }, yrs: ['2026', '2025'], src: () => 'research', of: 'عدد أبحاث Scopus' },
    staff: { t: 'أعضاء هيئة التدريس', u: 'fm', get: (k, y) => HR_FAC[HRI(k)][y === 'prev' ? 2 : 1][3], yrs: HR_YEARS, src: () => 'hr', of: 'عدد أعضاء هيئة التدريس' },
    assist: { t: 'أعضاء الهيئة المعاونة', u: 'as', get: (k, y) => HR_FAC[HRI(k)][y === 'prev' ? 2 : 1][6], yrs: HR_YEARS, src: () => 'hr', of: 'عدد أعضاء الهيئة المعاونة' },
    ratio: { t: 'عدد الطلاب لكل عضو هيئة تدريس', dec: 1, get: (k, y) => tot(k, y) / HR_FAC[HRI(k)][y === 'prev' ? 2 : 1][3], all: y => sum(KEYS, k => tot(k, y)) / sum(HR_FAC, r => r[y === 'prev' ? 2 : 1][3]), one: ENR_YEAR, src: () => 'hr', of: 'عدد الطلاب لكل عضو هيئة تدريس' },
    acts: { t: 'الأنشطة المسجلة لعام 2026', u: 'act', get: k => ACTS.filter(a => a[4].split(/[ ,]+/).includes(k)).length, all: () => ACTS.length, one: 'يناير – 3 نوفمبر 2026', src: () => 'activities', of: 'عدد الأنشطة المسجلة' }
  };
  const val = (m, v) => m.pct ? `<b>${v.toFixed(1)}%</b>` : m.dec ? `<b>${v.toFixed(m.dec)}</b> طالب` : c(v, m.u);
  const vtx = (m, v) => v == null ? '–' : m.pct ? v.toFixed(1) + '%' : m.dec ? v.toFixed(m.dec) : nf(v);
  const allOf = (m, y) => m.all ? m.all(y) : sum(KEYS, k => m.get(k, y));
  const delta = (a, p) => { const d = a - p; return d ? `بزيادة`.replace('بزيادة', d > 0 ? 'بزيادة' : 'بانخفاض') + ` ${b(nf(Math.abs(d)))} ${L(`(${(d > 0 ? '+' : '−') + Math.abs(d / p * 100).toFixed(1)}%)`)}` : 'دون تغيير'; };
  const bars = (m, y, ks = KEYS, dir = -1, hl) => { const r = ks.map(k => [k, m.get(k, y)]).filter(x => x[1] != null).sort((a, z) => dir * (a[1] - z[1])); return r.map(([k, v]) => [F[k], v, vtx(m, v), hl && hl.includes(k)]); };

  const metric = (id, s) => {
    const m = M[id], two = !!m.yrs, y = two ? ((s.op.grow && s.y === 'prev' ? 'cur' : s.y) || (!s.op.grow && s.y1.includes(2025) && !s.y1.includes(2026) ? 'prev' : 'cur')) : 'cur';
    const yl = two ? m.yrs[y === 'prev' ? 1 : 0] : m.one, fs = s.fac.filter(k => m.get(k, y) != null), miss = s.fac.filter(k => m.get(k, y) == null);
    const o = { topic: id, src: [m.src(fs.length === 1 && fs[0])], text: [] }, both = two && s.y == null;
    const missT = miss.length ? `لا يتضمن التقرير قيمة مسجلة ل${miss.map(fn).join(' و')} في هذا البند.` : '';
    /* الأكثر زيادة أو انخفاضًا */
    if (two && s.op.grow && !fs.length && (s.op.max || s.op.min || T('كليه|كليات|مين|انهي').test(s.q))) {
      const g = KEYS.map(k => [k, m.get(k, 'cur'), m.get(k, 'prev')]).filter(x => x[1] != null && x[2]).map(x => [...x, (x[1] - x[2]) / x[2] * 100, x[1] - x[2]]);
      const down = T('انخفض\\S*|انخفاض|نقص\\S*|قلت|قل|تراجع\\S*|خس\\S*').test(s.q), dir = down !== s.op.min ? 1 : -1; g.sort((a, z) => dir * (a[3] - z[3]));
      const w = g[0], wn = [...g].sort((a, z) => dir * (a[4] - z[4]))[0];
      o.text.push(`${dir < 0 ? 'أعلى نسبة نمو' : 'أكبر انخفاض (أو أقل نمو)'} في ${m.of} كانت في ${b(fn(w[0]))}: من ${b(w[2])} إلى ${b(w[1])} ${L(`(${(w[3] > 0 ? '+' : w[3] < 0 ? '−' : '') + Math.abs(w[3]).toFixed(1)}%)`)}، أي ${w[4] < 0 ? 'أقل' : 'أكثر'} بمقدار ${b(Math.abs(w[4]))}، بين ${m.yrs[1]} و${m.yrs[0]}.`);
      if (wn[0] !== w[0]) o.text.push(`وبالعدد، ${dir < 0 ? 'أكبر زيادة' : 'أكبر انخفاض'} في ${b(fn(wn[0]))}: ${b(sg(wn[4]))}.`);
      o.table = { h: ['الكلية', m.yrs[1], m.yrs[0], 'التغيير'], r: g.map(x => [F[x[0]], nf(x[2]), nf(x[1]), (x[3] > 0 ? '+' : x[3] < 0 ? '−' : '') + Math.abs(x[3]).toFixed(1) + '%']) };
      return o;
    }
    if (!fs.length && missT) { o.text.push(missT); if (id === 'scopus') o.text.push('لم تُسجل أبحاث على Scopus لهاتين الكليتين: الفنون الجميلة، والألسن واللغات التقنية، في عامي 2025 و2026.'); return o; }
    if (!fs.length) {
      const r = bars(m, y, KEYS, s.op.min && !s.op.max ? 1 : -1), t = allOf(m, y);
      if (s.op.max || s.op.min || (s.op.rank && !s.op.pct)) {
        const w = r[0]; o.text.push(`${s.op.min && !s.op.max ? 'الأقل' : 'الأعلى'} في ${m.of} (${yl}): ${b('كلية ' + w[0])} — ${val(m, w[1])}${m.pct || m.dec || m.all ? '' : `، بنسبة ${pc(w[1], t)} من الإجمالي`}.`);
        if (s.n > 1) o.text.push(`ثم ${r.slice(1, s.n).map(x => `${b(x[0])} (${x[2]})`).join('، ')}.`); else if (r[1]) o.text.push(`تليها كلية ${r[1][0]} (${r[1][2]}).`);
        r[0][3] = true;
      } else {
        o.big = [vtx(m, t), `${m.t} · ${yl}`]; o.text.push(m.pct || m.dec ? `${m.of} على مستوى الجامعة (${yl}): ${val(m, t)}.` : `الإجمالي على مستوى الجامعة (${yl}): ${val(m, t)}.`);
        if (two) { const p = allOf(m, y === 'cur' ? 'prev' : 'cur'), a = y === 'cur' ? t : p, z = y === 'cur' ? p : t; o.text.push(y === 'cur' ? `مقابل ${b(p)} في ${m.yrs[1]}، ${delta(a, z)}.` : `وارتفع أو انخفض بعدها إلى ${b(a)} في ${m.yrs[0]}، ${delta(a, z)}.`.replace('ارتفع أو انخفض', a >= z ? 'ارتفع' : 'انخفض')); }
      }
      if (two && s.op.grow && o.big) o.big = [sg(allOf(m, 'cur') - allOf(m, 'prev')), `التغير في ${m.of} · من ${m.yrs[1]} إلى ${m.yrs[0]}`];
      o.bars = r; o.cap = `${m.t} حسب الكلية · ${yl}`; return o;
    }
    if (fs.length === 1) {
      const k = fs[0], v = m.get(k, y), ord = bars(m, y).findIndex(x => x[0] === F[k]) + 1;
      o.big = [vtx(m, v), `${m.t} · ${F[k]} · ${yl}`];
      o.text.push(`${m.of} في ${b(fn(k))} (${yl}): ${val(m, v)}، والكلية في الترتيب ${b(ord)} من ${bars(m, y).length}.`.replace(/ من \d+\.$/, x => bars(m, y).length < 8 ? ` بين ${bars(m, y).length} كليات لها بيانات.` : ' بين الكليات الثماني.'));
      if (two) { const a = m.get(k, 'cur'), p = m.get(k, 'prev'); if (a != null && p != null) o.text.push(y === 'cur' ? `كان العدد ${b(p)} في ${m.yrs[1]}، ${delta(a, p)}.` : `وأصبح ${b(a)} في ${m.yrs[0]}، ${delta(a, p)}.`); }
      if (two && s.op.grow && m.get(k, 'prev') != null) o.big = [sg(m.get(k, 'cur') - m.get(k, 'prev')), `التغير في ${m.of} · ${F[k]} · من ${m.yrs[1]} إلى ${m.yrs[0]}`];
      if (missT) o.text.push(missT);
      return o;
    }
    const r = bars(m, y, fs); o.text.push(`${m.of} (${yl}): ${r.map(x => `${b('كلية ' + x[0])} ${x[2]}`).join('، ')}.`);
    if (r.length === 2 && r[0][1] !== r[1][1]) o.text.push(`الفارق ${m.pct ? b((r[0][1] - r[1][1]).toFixed(1)) + ' نقطة مئوية' : m.dec ? b((r[0][1] - r[1][1]).toFixed(1)) : b(r[0][1] - r[1][1])} لصالح كلية ${r[0][0]}.`);
    if (two && both) o.table = { h: ['الكلية', m.yrs[1], m.yrs[0], 'التغيير'], r: fs.map(k => { const a = m.get(k, 'cur'), p = m.get(k, 'prev'); return [F[k], vtx(m, p), vtx(m, a), a == null || p == null ? '–' : sg(a - p)]; }) }; else o.bars = r;
    if (missT) o.text.push(missT);
    return o;
  };

  /* ---------- مطابقة اسم من قائمة (إدارة، قسم، جهة، تصنيف...) ---------- */
  const STOP = new Set(norm('في من على عن الى ما هو هي هل كم كام عدد ايه اية مين فين اين متى امتى ازاي كيف لماذا ليه اي انهي انهو اللي التي الذي هذا هذه ده دي دول لي انا عايز عاوز عايزه اعرف اعرفك ممكن لو سمحت سمحتي قول قولي قولى اديني هات اريد ارغب معرفة اخبرني يا بتاع بتاعت بتوع عندنا عندكم عندك فيه فيها بها به منها لها له كان كانت كانوا يكون تكون تم بين مع كل بعد قبل او ام ثم قد لقد ان كده جدا بس طيب طب و ف ب ل حوالي تقريبا الجامعه جامعه كليه الكليه كليات الكليات عام سنه العام السنه خلال حسب لدى توجد يوجد موجود موجوده بالضبط بالظبط يعني برضه كمان ايضا هناك هنا الخاصه الخاص بيها بيه عليها عليه حول دلوقتي التقرير تقرير معلومات معلومه بيانات تفاصيل اجمالي the of in is how many what and to a').split(' '));
  const stem = t => { let x = bare(t); if (x === t) x = t.replace(/^[وف](?=.{4,})/, ''); if (x === t && x.length > 4) x = x.replace(/^[بل](?=.{4,})/, ''); if (/^[a-z]/.test(x)) return x.replace(/s$/, ''); if (x.length > 4) x = x.replace(/(?:يات|ات|ين|ون|يه|هم|ها|ان|تين)$/, ''); if (x.length > 3) x = x.replace(/[هيا]$/, ''); return x; };
  /* أسماء مكتوبة بالعربي في مكان وبالإنجليزي في مكان */
  const SYN = { هواو: 'huawei', هواوي: 'huawei', ناسا: 'nasa', هاكاتوم: 'hackatom', نيوترين: 'neutrino', نيوترينو: 'neutrino', اناكتس: 'enactus', ملاعب: 'ملعب', معامل: 'معمل', منافذ: 'منفذ', اجهز: 'جهاز', انشط: 'نشاط', طلاب: 'طالب', مشتل: 'شتل' };
  const toks = s => norm(s).split(' ').filter(t => t && !STOP.has(t) && !STOP.has(bare(t))).map(stem).map(t => SYN[t] || t).filter(t => t.length > 1);
  const best = (s, list, name, min = .6, drop = []) => {
    const Q = new Set(toks(s.rest || s.q)); drop.forEach(d => Q.delete(stem(norm(d)))); let w = null;
    list.forEach(x => { const n = [...new Set(toks(name(x)))].filter(t => !drop.map(d => stem(norm(d))).includes(t)); if (!n.length) return; const h = n.filter(t => Q.has(t)).length, v = h / n.length; if (h && v >= min && (!w || v > w[1] || (v === w[1] && h > w[2]))) w = [x, v, h]; });
    return w && w[0];
  };

  /* ---------- 4) الموضوعات ---------- */
  const li = (a, n = 12) => a.length > n ? { list: a.slice(0, n), more: a.length - n } : { list: a };
  const students = s => {
    const y = (s.op.grow && 'cur') || s.y || (s.y1.includes(2025) && !s.y1.some(v => v > 2025) ? 'prev' : 'cur'), e = E(y), o = { topic: 'students', text: [], src: ['faculties'] };
    const k1 = s.fac.length === 1 ? s.fac[0] : null;
    if (s.pg) {
      const ks = KEYS.filter(k => enrPG(e[k] || {})); o.src = ks.map(k => 'faculty-' + k); if (!ks.length) return null;
      if (k1 && !ks.includes(k1)) { o.text.push(`لا تتضمن إحصائية ${fn(k1)} طلاب دراسات عليا. الأعداد المتاحة في التقرير تخص ${ks.map(fn).join(' و')}.`); }
      ks.forEach(k => { o.text.push(`طلاب الدراسات العليا في ${b(fn(k))} (${YN(y)}): ${c(enrPG(e[k]), 'st')}.`); o.table = { h: ['البرنامج', 'الطلاب'], r: e[k].pg.map(r => [r[0], nf(r[1])]) }; }); return o;
    }
    if (s.girls || s.boys || s.intl) {
      const get = (k, y) => { const x = E(y)[k]; if (!x) return null; if (x.sex) { const t = [0, 0, 0, 0]; Object.values(x.sex).forEach(p => p.forEach(l => l && l.forEach((v, i) => { t[i] += v; }))); return { m: t[0] + t[1], f: t[2] + t[3], i: t[1] + t[3], e: t[0] + t[2] }; } if (x.nat) return { i: sum(x.nat.int), e: sum(x.nat.eg) }; return null; };
      const f = s.intl ? 'i' : 'f', av = (y, ks) => ks.map(k => [k, get(k, y)]).filter(x => x[1] && x[1][f] != null);
      let yy = y, r = av(y, s.fac.length ? s.fac : KEYS); if (!r.length) { yy = y === 'cur' ? 'prev' : 'cur'; if (s.y == null) r = av(yy, s.fac.length ? s.fac : KEYS); }
      const has = [...new Set([...av('cur', KEYS), ...av('prev', KEYS)].map(x => x[0]))].map(k => F[k]).join('، ');
      if (!r.length) { o.none = true; o.text.push(`لا يتضمن التقرير توزيعًا للطلاب حسب ${s.intl ? 'الجنسية' : 'النوع'} في ${s.fac.length ? s.fac.map(fn).join(' و') : 'الجامعة'}. هذا التوزيع متاح لكليات: ${has}.`); return o; }
      if (!s.fac.length) o.text.push(`لا يتضمن التقرير إجماليًا على مستوى الجامعة، والمتاح يخص الكليات التالية (${YN(yy)}):`); else o.src = r.map(x => 'faculty-' + x[0]);
      if (s.intl) o.text.push(...r.map(([k, v]) => `${b(fn(k))} (${YN(yy)}): ${b(v.i)} من الطلاب الوافدين مقابل ${b(v.e)} من المصريين.`));
      else o.text.push(...r.map(([k, v]) => `${b(fn(k))} (${YN(yy)}): ${b(v.f)} من الطالبات (${pc(v.f, v.f + v.m, 0)}) و${b(v.m)} من الطلاب الذكور.`));
      return o;
    }
    if (s.prog) {
      const { k, m } = s.prog, one = (p, y) => E(y)[p.k].rows.find(r => hitRow(r, p.m)), r = one(s.prog, y), oth = one(s.prog, y === 'cur' ? 'prev' : 'cur'); o.src = ['faculty-' + k];
      if (r && s.prog2) { const r2 = one(s.prog2, y); if (r2) { const a = enrRow(r), z = enrRow(r2); o.text.push(`${b(r[0])}: ${c(a, 'st')}، و${b(r2[0])}: ${c(z, 'st')} (${YN(y)}).`, a === z ? 'والعددان متساويان.' : `الفارق ${b(Math.abs(a - z))} لصالح ${a > z ? r[0] : r2[0]}.`); o.bars = [[r[0], a, nf(a)], [r2[0], z, nf(z)]]; return o; } }
      if (r) {
        const t = enrRow(r), p = oth ? enrRow(oth) : null;
        if (s.lv != null) { const v = r[1][s.lv]; if (v == null) o.text.push(`لا يوجد طلاب مسجلون في ${b(r[0])} بـ${LV[s.lv]} (${YN(y)})، فالإحصائية تترك هذه الخانة فارغة.`); else o.big = [nf(v), `${r[0]} · ${LV[s.lv]} · ${YN(y)}`], o.text.push(`عدد طلاب ${b(r[0])} في ${LV[s.lv]} (${YN(y)}): ${c(v, 'st')}، من إجمالي ${b(t)} في التخصص.`); }
        else { o.big = [nf(t), `${r[0]} · ${YN(y)}`]; o.text.push(t ? `عدد طلاب ${b(r[0])} في ${fn(k)} (${YN(y)}): ${c(t, 'st')}.` : `تخصص ${b(r[0])} مدرج في إحصائية ${fn(k)}، ولا يوجد به طلاب مقيدون في ${YN(y)}.`); if (p != null) o.text.push(y === 'cur' ? `كان العدد ${b(p)} في ${ENR_PREV_YEAR}${p ? '، ' + delta(t, p) : ''}.` : `وأصبح ${b(p)} في ${ENR_YEAR}${t ? '، ' + delta(p, t) : ''}.`); }
        const lv = r[1].map((v, i) => [LV[i], v, nf(v || 0), i === s.lv]).filter(x => x[1] != null); if (lv.length > 1) o.bars = lv, o.sort = false, o.cap = 'حسب المستوى';
        return o;
      }
    }
    if (k1 && s.lv != null) {
      const v = enrLv(e[k1])[s.lv], p = enrLv(E(y === 'cur' ? 'prev' : 'cur')[k1])[s.lv]; o.src = ['faculty-' + k1];
      if (v == null) { o.text.push(`لا يوجد ${LV[s.lv]} في إحصائية ${fn(k1)} (${YN(y)}).`); return o; }
      o.big = [nf(v), `${F[k1]} · ${LV[s.lv]} · ${YN(y)}`]; o.text.push(`عدد طلاب ${LV[s.lv]} في ${b(fn(k1))} (${YN(y)}): ${c(v, 'st')}.`); if (p != null) o.text.push(`وفي ${YN(y === 'cur' ? 'prev' : 'cur')}: ${b(p)}.`);
      o.bars = e[k1].rows.map(r => [r[0], r[1][s.lv], nf(r[1][s.lv] || 0)]).filter(x => x[1]).sort((a, z) => z[1] - a[1]); if (o.bars.length < 2) delete o.bars; else o.cap = `${LV[s.lv]} حسب التخصص`; return o;
    }
    if (s.lv != null && !s.fac.length) {
      const r = KEYS.map(k => [F[k], enrLv(e[k])[s.lv]]).filter(x => x[1] != null).map(x => [x[0], x[1], nf(x[1])]).sort((a, z) => (s.op.min ? 1 : -1) * (a[1] - z[1])), t = sum(r, x => x[1]);
      if (s.op.max || s.op.min) o.text.push(`${s.op.min ? 'الأقل' : 'الأعلى'} في عدد طلاب ${LV[s.lv]} (${YN(y)}): ${b('كلية ' + r[0][0])} — ${c(r[0][1], 'st')}.`); else o.big = [nf(t), `${LV[s.lv]} · كل الكليات · ${YN(y)}`], o.text.push(`إجمالي طلاب ${LV[s.lv]} في كليات الجامعة (${YN(y)}): ${c(t, 'st')}.`);
      o.bars = r; return o;
    }
    if (T('تخصص\\S*|برنامج|برامج|قسم|اقسام|مستوي|مستويات|فرقه|شعبه').test(s.q) && (s.op.max || s.op.min)) {
      const byL = T('مستوي|مستويات|فرقه').test(s.q) && !T('تخصص\\S*|قسم|برنامج').test(s.q), ks = s.fac.length ? s.fac : KEYS;
      let r = byL ? LV.map((l, i) => [l, sum(ks, k => enrLv(e[k])[i])]) : ks.flatMap(k => e[k].rows.filter(r => !/^المستوى الأول|^الفرقة الإعدادية|^تخصص عام|^عام إدارة|^الباقون/.test(r[0])).map(r => [r[0] + (ks.length > 1 ? ` · ${F[k]}` : ''), enrRow(r)]));
      r = r.filter(x => x[1]).sort((a, z) => (s.op.min ? 1 : -1) * (a[1] - z[1])); if (k1) o.src = ['faculty-' + k1];
      o.text.push(`${s.op.min ? 'الأقل' : 'الأعلى'} في عدد الطلاب${k1 ? ' في ' + fn(k1) : ''} (${YN(y)}): ${b(r[0][0])} — ${c(r[0][1], 'st')}.`); if (r[1]) o.text.push(`يليه ${b(r[1][0])} (${nf(r[1][1])}).`);
      if (!byL && ks.some(k => e[k].rows.some(r => /عام|الإعدادية/.test(r[0])))) o.note = 'المقارنة بين التخصصات فقط، ولا تشمل طلاب المستوى العام أو الإعدادي قبل التخصص.'; o.bars = r.slice(0, 8).map(x => [x[0], x[1], nf(x[1])]); return o;
    }
    const a = metric('students', { ...s, y: s.y });
    if (k1 && !s.op.rank) { const lv = enrLv(e[k1]); a.bars = lv.map((v, i) => [LV[i], v, nf(v)]); a.sort = false; a.cap = `حسب المستوى · ${YN(y)}`; if (enrPG(e[k1])) a.text.push(`يشمل العدد ${b(enrPG(e[k1]))} من طلاب الدراسات العليا.`); }
    return a;
  };
  const GEN = /^المستوى الأول|^الفرقة الإعدادية|^تخصص عام|^عام إدارة/;
  const NO = T('ليس|ليست|لا يوجد|لا توجد|مفيش|مفيهاش|ما ?فيهاش|معندهاش|ملهاش|بدون|من غير|فاضي\\S*|خالي\\S*|لم');
  const programs = s => {
    if (s.op.max || s.op.min) return students(T('تخصص\\S*|برنامج|قسم').test(s.q) ? s : { ...s, q: s.q + ' تخصص' });
    const o = { topic: 'programs', text: [], src: ['faculties'] };
    if (NO.test(s.q) && !s.prog) { const ks = s.fac.length ? s.fac : KEYS, r = ks.flatMap(k => ENR[k].rows.filter(r => !GEN.test(r[0]) && !enrRow(r)).map(r => `${b(esc(r[0]))}<br><small>${fn(k)}</small>`)); o.src = s.fac.length === 1 ? ['faculty-' + s.fac[0]] : o.src; o.text.push(r.length ? `تخصصات مدرجة في الإحصائية ولا يوجد بها طلاب مقيدون في ${ENR_YEAR} (${r.length}):` : 'كل التخصصات المدرجة بها طلاب مقيدون.'); Object.assign(o, li(r, 12)); return o; }
    if (s.prog) { const r = ENR[s.prog.k].rows.find(r => hitRow(r, s.prog.m)); if (r) { const t = enrRow(r); o.text.push(`نعم، تخصص ${b(r[0])} موجود في ${b(fn(s.prog.k))}${t ? `، ويضم ${c(t, 'st')} في ${ENR_YEAR}` : `، ولا يوجد به طلاب مقيدون في ${ENR_YEAR}`}.`); o.src = ['faculty-' + s.prog.k]; return o; } }
    if (s.fac.length === 1) { const k = s.fac[0], a = ENR[k].rows.filter(r => !GEN.test(r[0])), w = a.filter(enrRow); o.src = ['faculty-' + k];
      o.text.push(a.length === 1 ? `تضم ${b(fn(k))} برنامجًا واحدًا: ${b(a[0][0])}.` : `تضم إحصائية ${b(fn(k))} ${c(a.length, 'prog')}، منها ${b(w.length)} بها طلاب مقيدون في ${ENR_YEAR}:`.replace(`، منها ${b(a.length)} بها طلاب مقيدون في ${ENR_YEAR}`, ''));
      if (a.length > 1) o.table = { h: ['التخصص', 'الطلاب'], r: a.map(r => [r[0], nf(enrRow(r))]) }; if (k === 'eng') o.note = 'الدراسة تبدأ بالفرقة الإعدادية قبل التخصص.'; return o; }
    const ks = s.fac.length ? s.fac : KEYS; o.text.push(ks.length === 8 ? 'التخصصات التي تضم طلابًا مقيدين في كل كلية:' : 'التخصصات في الكليات المطلوبة:'); o.list = ks.map(k => `${b(F[k])}: ${facBy(k)[6].map(esc).join('، ')}`); return o;
  };
  const facList = () => ({ topic: 'faculties', text: [`تضم الجامعة ${b('ثماني')} كليات (8)، وعدد الطلاب المقيدين بها في ${ENR_YEAR}:`], bars: bars(M.students, 'cur'), src: ['faculties'] });
  const profile = k => {
    const g = GR_FAC[AI(k)], sc = SCI(k), h = HR_FAC[HRI(k)][1], w = ACT_WINS.filter(x => x[4] === k).length;
    return { topic: 'profile', text: [`${b(fn(k))} في أرقام:`], table: { h: ['المؤشر', 'القيمة'], r: [['الطلاب المقيدون ' + ENR_YEAR, nf(tot(k))], ['الطلاب المقيدون ' + ENR_PREV_YEAR, nf(tot(k, 'prev'))], ['المتقدمون لتنسيق 2026/2027', nf(app(A(k)))], ['المقبولون لتنسيق 2026/2027', nf(adm(A(k)))], ['أعضاء هيئة التدريس', nf(h[3])], ['الهيئة المعاونة', nf(h[6])], ['أبحاث Scopus 2025 / 2026', sc && sc[1] != null ? `${sc[1]} / ${sc[2]}` : 'لا توجد'], ['المنح والتخفيضات (جنيه)', nf(g[1])], ['الجوائز المسجلة للكلية', nf(w)]] }, src: ['faculty-' + k] };
  };
  const RK = ['أستاذ', 'أستاذ مساعد', 'مدرس'], AK = ['معيد', 'مدرس مساعد'];
  const hr = s => {
    const j = s.y === 'prev' || (s.y1.includes(2025) && !s.y1.includes(2026)) ? 1 : 0, Y = HR_YEARS[j], o = { topic: 'staff', text: [], src: ['hr'] };
    const isA = T('معاون\\S*|معيد\\S*|مدرس (?:ال)?مساعد|مدرسين (?:ال)?مساعدين').test(s.q), typ = [['معين\\S*', 0, 'المعيّنون'], ['معار\\S*', 1, 'المعارون'], ['منتدب\\S*|انتداب', 2, 'المنتدبون']].find(t => T(t[0]).test(s.q));
    const rk = T('معيد\\S*').test(s.q) && T('مدرس (?:ال)?مساعد|مدرسين (?:ال)?مساعدين').test(s.q) ? null : T('مدرس (?:ال)?مساعد|مدرسين (?:ال)?مساعدين').test(s.q) ? ['a', 1] : T('معيد\\S*').test(s.q) ? ['a', 0] : T('استاذ (?:ال)?مساعد|اساتذه (?:ال)?مساعدين|استاذ (?:ال)?مشارك').test(s.q) ? ['r', 1] : T('مدرس|مدرسين').test(s.q) ? ['r', 2] : T('استاذ|اساتذه|بروفيسور').test(s.q) ? ['r', 0] : null;
    /* القسم العلمي */
    if (T('قسم|اقسام').test(s.q) || s.prog) {
      const pool = Object.entries(HR_DEPTS).filter(([k]) => !s.fac.length || s.fac.includes(k) || (s.prog && s.prog.k === k)).flatMap(([k, a]) => a.map(d => [k, d]));
      const d = best({ q: s.q }, pool, x => x[1][0], 1) || best(s, pool, x => x[1][0], .5, ['هيئة', 'التدريس', 'قسم', 'دكاترة', 'علوم', 'عدد']) || (s.prog && pool.find(x => x[0] === s.prog.k && hitRow([x[1][0].replace('العمارة', 'المعمارية').replace('الميكاترونيك', 'الميكاترونيات')], s.prog.m)));
      if (d) { const [k, r] = d, v = r[1 + j], p = r[2 - j]; o.src = ['faculty-' + k, 'hr'];
        const x = rk ? (rk[0] === 'a' ? [AK[rk[1]], v[4 + rk[1]]] : [RK[rk[1]], v[rk[1]]]) : null;
        if (x) o.text.push(`عدد من هم بدرجة ${b(x[0])} في قسم ${b(r[0])} ب${fn(k)} (${Y}): ${b(x[1])}.`);
        o.text.push(`يضم قسم ${b(r[0])} ب${fn(k)} (${Y}) ${c(v[3], 'fm')} و${c(v[6], 'as')}.`); o.table = { h: ['الدرجة', HR_YEARS[1], HR_YEARS[0]], r: [...RK.map((n, i) => [n, r[2][i], r[1][i]]), ['إجمالي هيئة التدريس', r[2][3], r[1][3]], ...AK.map((n, i) => [n, r[2][4 + i], r[1][4 + i]]), ['إجمالي الهيئة المعاونة', r[2][6], r[1][6]]] }; return o; }
      if (T('قسم|اقسام').test(s.q) && s.fac.length === 1) { const k = s.fac[0], a = HR_DEPTS[k], ci = isA ? 6 : 3, r = a.map(d => [d[0], d[1 + j][ci]]).sort((x, z) => (s.op.min ? 1 : -1) * (x[1] - z[1])); o.src = ['faculty-' + k, 'hr'];
        o.text.push(s.op.max || s.op.min ? `${s.op.min ? 'الأقل' : 'الأعلى'} عددًا في ${isA ? 'الهيئة المعاونة' : 'هيئة التدريس'} بـ${b(fn(k))}: قسم ${b(r[0][0])} (${b(r[0][1])}).` : `تضم ${b(fn(k))} ${b(a.length)} أقسام علمية، وأعداد ${isA ? 'الهيئة المعاونة' : 'هيئة التدريس'} بها (${Y}):`); o.bars = r.map(x => [x[0], x[1], nf(x[1])]); return o; }
    }
    if (rk) {
      const colOf = v => rk[0] === 'a' ? v[4 + rk[1]] : null, name = rk[0] === 'a' ? AK[rk[1]] : RK[rk[1]], ks = s.fac.length ? s.fac : KEYS;
      const r = ks.map(k => { const v = rk[0] === 'a' ? HR_FAC[HRI(k)][1 + j][4 + rk[1]] : sum(HR_DEPTS[k], d => d[1 + j][rk[1]]); return [F[k], v, nf(v)]; }).sort((a, z) => (s.op.min ? 1 : -1) * (a[1] - z[1]));
      const t = sum(r, x => x[1]); void colOf;
      if (s.op.max || s.op.min) o.text.push(`${s.op.min ? 'الأقل' : 'الأعلى'} في عدد من هم بدرجة ${b(name)} (${Y}): ${b('كلية ' + r[0][0])} — ${b(r[0][1])}.`); else { o.big = [nf(t), `${name} · ${s.fac.length ? s.fac.map(k => F[k]).join(' و') : 'الجامعة'} · ${Y}`]; o.text.push(`عدد من هم بدرجة ${b(name)} ${s.fac.length ? 'في ' + s.fac.map(fn).join(' و') : 'في الجامعة'} (${Y}): ${b(t)}.`); }
      if (r.length > 1) o.bars = r; if (s.fac.length === 1) o.src = ['faculty-' + s.fac[0], 'hr']; return o;
    }
    if (typ && !isA) { const ks = s.fac.length ? s.fac : KEYS, r = ks.map(k => { const v = HR_FAC[HRI(k)][1 + j][typ[1]]; return [F[k], v, nf(v)]; }).sort((a, z) => z[1] - a[1]), t = sum(r, x => x[1]); o.big = [nf(t), `${typ[2]} من هيئة التدريس · ${Y}`]; o.text.push(`عدد أعضاء هيئة التدريس ${typ[2].replace('ون', 'ين')} ${s.fac.length ? 'في ' + s.fac.map(fn).join(' و') : 'في الجامعة'} (${Y}): ${b(t)}.`); if (r.length > 1) o.bars = r; return o; }
    if (T('درجات|درجه').test(s.q) && !isA) { o.text.push(`الدرجات العلمية لأعضاء هيئة التدريس (${HR_YEARS[0]}):`); o.bars = HR_RANKS.map(r => [r[0], r[1], nf(r[1])]); return o; }
    const id = isA ? 'assist' : 'staff', a = metric(id, s);
    if (s.fac.length === 1 && !s.op.grow) { const v = HR_FAC[HRI(s.fac[0])][1 + j]; a.text.push(isA ? `منهم ${b(v[4])} معيدًا و${b(v[5])} مدرسًا مساعدًا.`.replace(/(<b>\d*(?:[03-9]|10)<\/b>) معيدًا/, '$1 معيد') : `منهم ${b(v[0])} معيّنون و${b(v[1])} معارون و${b(v[2])} منتدبون.`); if (!isA) a.text.push(`وتضم الكلية أيضًا ${c(v[6], 'as')}.`); }
    if (!s.fac.length && !isA && !s.op.max && !s.op.min && !s.op.grow) a.text.push(`وتضم الجامعة أيضًا ${c(allOf(M.assist, j ? 'prev' : 'cur'), 'as')}.`);
    return a;
  };
  const hrAdmin = s => {
    const t = sum(HR_DEPT, r => r[1]), o = { topic: 'employees', text: [], src: ['hr'] }, d = best(s, HR_DEPT, r => r[0], .5, ['إدارة', 'كلية', 'وحدة', 'أخصائي']);
    if (d) { const m = HR_MOVES.find(r => r[0] === d[0]); o.big = [nf(d[1]), d[0]]; o.text.push(`عدد العاملين في ${b(d[0])}: ${c(d[1], 'emp')}، من إجمالي ${b(t)} في الجهاز الإداري.`); if (m) o.text.push(`وسُجل بها ${c(m[1], 'hire')} وانتهاء خدمة ${b(m[2])}.`); return o; }
    const r = [...HR_DEPT].sort((a, z) => (s.op.min ? 1 : -1) * (a[1] - z[1]));
    if (s.op.max || s.op.min) o.text.push(`${s.op.min ? 'الأقل' : 'الأعلى'} في عدد الموظفين: ${b(r[0][0])} — ${c(r[0][1], 'emp')}.`); else o.big = [nf(t), 'موظف إداري وفني'], o.text.push(`يضم الجهاز الإداري ${c(t, 'emp')} في ${b(HR_DEPT.length)} إدارة ووحدة، وأكبرها:`);
    o.bars = r.slice(0, 8).map(x => [x[0], x[1], nf(x[1])]); return o;
  };
  const moves = s => {
    const N = { f: 'أعضاء هيئة التدريس', t: 'الهيئة المعاونة', a: 'الإداريون والفنيون والخدمات' }, o = { topic: 'moves', text: [], src: ['hr'] }, g = (A, j) => sum(A, r => r[j]);
    const cat = T('معاون\\S*|معيد\\S*').test(s.q) ? 't' : T('هيئه (?:ال)?تدريس|دكاتره|اعضاء').test(s.q) ? 'f' : T('اداريين|موظف\\S*|اداري').test(s.q) ? 'a' : null;
    const short = { ai: 'الذكاء', pharmacy: 'الصيدلة', eng: 'الهندسة', dent: 'الأسنان', arts: 'التطبيقية', mgmt: 'الإدارة والاقتصاد', fine: 'الجميلة', alsun: 'الألسن' };
    let A = HR_MOVES; if (cat) A = A.filter(r => r[3] === cat); if (s.fac.length === 1) A = A.filter(r => r[0].includes(short[s.fac[0]]));
    else if (!cat) { const d = best(s, HR_MOVES.filter(r => r[3] === 'a'), r => r[0], .6, ['إدارة', 'كلية', 'وحدة', 'تعيين', 'استقالة']); if (d) A = [d]; }
    const w = A.length === 1 ? A[0][0] : [cat && N[cat], s.fac.length === 1 && fn(s.fac[0])].filter(Boolean).join(' · ') || 'الجامعة';
    o.text.push(`${b(esc(w))}: ${c(g(A, 1), 'hire')} مقابل انتهاء خدمة ${b(g(A, 2))}، بصافي ${b(sg(g(A, 1) - g(A, 2)))}.`);
    if (A.length > 1) o.table = { h: ['الجهة', 'تعيين', 'انتهاء خدمة'], r: (A === HR_MOVES ? Object.keys(N).map(k => { const x = HR_MOVES.filter(r => r[3] === k); return [N[k], g(x, 1), g(x, 2)]; }) : A.filter(r => r[1] || r[2]).slice(0, 10).map(r => [r[0], r[1], r[2]])) };
    o.note = 'لا يحدد الملف المصدر الفترة التي تغطيها هذه الأعداد.'; return o;
  };
  const admission = s => {
    if (s.op.grow && !T('متقدم\\S*').test(s.q)) return metric('admitted', s);
    const S = f => sum(ADM, f), k = s.fac.length === 1 ? s.fac[0] : null;
    const part = [['مستجد\\S*', 6, 'المستجدين'], ['مقابل (?:ال)?منح', 8, 'المقبولين مقابل المنح'], ['منحه|منح', 7, 'طلاب المنح'], ['محول\\S*', 9, 'المحولين']].find(x => T(x[0]).test(s.q));
    if (part && !s.op.pct) { const j = part[1], o = { topic: 'admitted', src: ['admission'], text: [] }; o.text.push(k ? `عدد ${part[2]} في ${b(fn(k))} (تنسيق 2026/2027): ${b(A(k)[j])} من ${b(adm(A(k)))} مقبولًا.` : `عدد ${part[2]} في الجامعة (تنسيق 2026/2027): ${b(S(r => r[j]))} من ${b(S(adm))} مقبولًا.`); if (!k) o.bars = ADM.map(r => [r[0], r[j], nf(r[j])]).sort((a, z) => z[1] - a[1]); return o; }
    const ap = T('متقدم\\S*|تقدم|تقدموا|قدم|قدموا|تقديم\\S*|اتقدم\\S*').test(s.q), ac = T('مقبول\\S*|قبول|قبلت\\S*|اتقبل\\S*|قبل|قبلوا|انقبل').test(s.q), qu = T('مسموح\\S*|طاقه|سعه|مقاعد|اماكن|كوته|quota').test(s.q);
    if (qu) { const a = metric(s.op.pct ? 'fill' : 'quota', s); if (k) a.text.push(`قُبل ${b(adm(A(k)))}، أي ${b(pc(adm(A(k)), A(k)[5]))} من العدد المسموح به.`); return a; }
    const cert = T('ثانويه').test(s.q) ? [1, 3, 'الثانوية العامة'] : T('معادل\\S*|شهادات|شهاده').test(s.q) ? [2, 4, 'الشهادات المعادلة'] : null;
    if (cert && !s.op.pct) { const j = ap && !ac ? cert[0] : cert[1], w = ap && !ac ? 'المتقدمين' : 'المقبولين', v = k ? A(k)[j] : S(r => r[j]), o = { topic: 'admission', src: ['admission'], big: [nf(v), `${w.replace('ين', 'ون')} من ${cert[2]} · ${k ? F[k] : 'الجامعة'}`], text: [`عدد ${w} من ${cert[2]} ${k ? 'في ' + b(fn(k)) : 'على مستوى الجامعة'} (تنسيق 2026/2027): ${b(v)}.`] }; if (!k) o.bars = ADM.map(r => [r[0], r[j], nf(r[j])]).sort((a, z) => z[1] - a[1]); return o; }
    if (s.op.pct && (ap || ac)) return metric('accept', s);
    if (ap && ac && !s.op.max && !s.op.min) { const a = metric('admitted', { ...s, y: 'cur' }); a.big = null; a.text = [k ? `${b(fn(k))} (تنسيق 2026/2027): تقدم ${b(app(A(k)))} وقُبل ${b(adm(A(k)))}، بنسبة قبول ${b(pc(adm(A(k)), app(A(k))))}.` : `تنسيق 2026/2027 على مستوى الجامعة: تقدم ${b(S(app))} وقُبل ${b(S(adm))}، بنسبة قبول ${b(pc(S(adm), S(app)))}.`]; delete a.bars; if (!k) a.table = { h: ['الكلية', 'المتقدمون', 'المقبولون', 'النسبة'], r: ADM.map(r => [r[0], nf(app(r)), nf(adm(r)), pc(adm(r), app(r))]) }; return a; }
    if (ap && !ac) { const a = metric('applied', s); if (k) a.text.push(`منهم ${b(A(k)[1])} من الثانوية العامة و${b(A(k)[2])} من الشهادات المعادلة، وقُبل منهم ${b(adm(A(k)))}.`); else if (!s.fac.length && !s.op.max && !s.op.min) a.text.push(`وقُبل منهم ${b(S(adm))} بنسبة ${b(pc(S(adm), S(app)))}.`); return a; }
    const a = metric('admitted', s); if (k && s.y !== 'prev') { const r = A(k); a.text.push(`التكوين: ${b(r[6])} مستجدون، و${b(r[7])} طلاب منح، و${b(r[8])} مقابل المنح، و${b(r[9])} محولون.`); } return a;
  };
  const dates = s => {
    const o = { topic: 'dates', src: ['admission'], text: ['مواعيد تنسيق 2026/2027 كما وردت في التقرير:'] };
    const R = T('منحه|منح').test(s.q) ? ADM_DATES.filter(d => /منح/.test(d[2])) : T('تحويل\\S*').test(s.q) ? ADM_DATES.filter(d => /تحويل/.test(d[2])) : ADM_DATES;
    o.table = { h: ['الفترة', 'الإجراء'], r: R.map(d => [d[0], `${d[2]} (${d[1]})`]) }; return o;
  };
  const transfers = s => {
    const k = s.fac.length === 1 ? s.fac[0] : null, S = (A, f) => sum(A, f), o = { topic: 'transfers', src: ['admission'], text: [] }, out = r => r[2] + r[3], req = r => r[0] + r[1];
    if (s.op.max || s.op.min || s.fac.length > 1) return { ...metric(T('الي|ل(?:ينا|لجامعه)|جم|داخل\\S*|جاي\\S*').test(s.q) ? 'trin' : 'trout', s), topic: 'transfers' };
    if (k) { const i = AI(k); o.text.push(`${b(fn(k))}: حُوّل إليها ${c(S(TR_IN[i]), 'st')}، وحُوّل منها فعليًا ${c(out(TR_OUT[i]), 'st')} من أصل ${b(req(TR_OUT[i]))} طلب تحويل.`); return o; }
    o.text.push(`حُوّل إلى الجامعة ${c(S(TR_IN, r => sum(r)), 'st')}، وحُوّل منها فعليًا ${c(S(TR_OUT, out), 'st')} من أصل ${b(S(TR_OUT, req))} طلب تحويل.`); o.table = { h: ['الكلية', 'إليها', 'منها'], r: ADM.map((r, i) => [r[0], sum(TR_IN[i]), out(TR_OUT[i])]) }; return o;
  };
  const grants = s => {
    const pick = (n, v, w) => T('متوسط|معدل').test(s.q) ? [nf(Math.round(v / n)) + ' جنيه', `متوسط الدعم للاستفادة الواحدة · ${w}`] : T('مستفيد\\S*|استفاد\\S*|عدد|كام واحد|كام طالب|كم طالب|كم طالبا').test(s.q) && !T('قيمه|مبلغ\\S*|جنيه|اجمالي').test(s.q) ? [nf(n), `${uw(n, 'ben')} · ${w}`] : [nf(v) + ' جنيه', w];
    const tN = sum(GR_TYPE, r => r[1]), tV = sum(GR_TYPE, r => r[2]), o = { topic: 'grants', src: ['grants'], text: [] };
    const al = [['اشقاء|اخوات|اخوه|اخو', 'أشقاء'], ['100\\S*|كامله|ميه في (?:ال)?ميه', '100%'], ['تفوق', 'التفوق'], ['متفوق\\S*', 'مدارس'], ['اجتماعي\\S*', 'اجتماعي'], ['stem|ستيم|مدارس (?:ال)?متفوقين', 'مدارس'], ['25\\S*|ترم (?:ال)?ثاني|ترم (?:ال)?تاني', '25%'], ['عاملين|موظفين|ابناء', 'العاملين'], ['وفاه|متوف\\S*|اتوف\\S*|توف\\S*', 'الوفاة'], ['تميز', 'التميز'], ['تحويلات', 'التحويلات']];
    const f = al.filter(a => T(a[0]).test(s.q)).pop(), ty = f && !s.fac.length ? GR_TYPE.find(r => r[0].includes(T('مدارس (?:ال)?متفوقين|stem|ستيم').test(s.q) ? 'مدارس' : f[1])) : null;
    if (ty) { o.big = pick(ty[1], ty[2], `${ty[0]} · يناير – نوفمبر 2026`); o.text.push(`${b(ty[0])}: ${c(ty[1], 'ben')} بقيمة ${c(ty[2], 'egp')}، أي ${b(pc(ty[2], tV))} من إجمالي المنح والتخفيضات، بمتوسط ${b(Math.round(ty[2] / ty[1]))} جنيه للاستفادة.`); return o; }
    if (T('انواع|نوع|ايه هي|ما هي|ماهي|اقسام').test(s.q) && !s.fac.length || ((s.op.max || s.op.min) && !T('كليه|كليات').test(s.q) && !s.fac.length)) {
      const j = T('عدد|مستفيد\\S*|طلاب').test(s.q) ? 1 : 2, r = [...GR_TYPE].sort((a, z) => (s.op.min ? 1 : -1) * (a[j] - z[j])); if (s.op.max || s.op.min) o.text.push(`${s.op.min ? 'الأقل' : 'الأعلى'} ${j === 1 ? 'في عدد المستفيدين' : 'قيمةً'}: ${b(r[0][0])} (${nf(r[0][1])} استفادة، ${nf(r[0][2])} جنيه).`); else o.text.push(`أنواع المنح والتخفيضات (${GR_TYPE.length} أنواع)، من يناير حتى نوفمبر 2026:`); o.table = { h: ['النوع', 'المستفيدون', 'المبلغ (جنيه)'], r: r.map(x => [x[0], nf(x[1]), nf(x[2])]) }; return o; }
    if (s.fac.length === 1) { const g = GR_FAC[AI(s.fac[0])], a = metric('grants', s); a.topic = 'grants'; a.big = pick(g[0], g[1], `المنح والتخفيضات · ${F[s.fac[0]]} · يناير – نوفمبر 2026`); a.text.push(`عدد مرات الاستفادة ${b(g[0])}، بمتوسط ${b(Math.round(g[1] / g[0]))} جنيه للاستفادة.`); return a; }
    if (s.op.max || s.op.min || s.fac.length > 1) return { ...metric(T('مستفيد\\S*|عدد|طلاب|طالب|استفاد\\S*').test(s.q) ? 'grantsN' : 'grants', s), topic: 'grants' };
    o.big = pick(tN, tV, 'إجمالي المنح والتخفيضات · يناير – نوفمبر 2026'); o.text.push(`بلغ إجمالي المنح والتخفيضات ${c(tV, 'egp')} في ${c(tN, 'ben')}، من يناير حتى نوفمبر 2026.`, `متوسط الدعم للاستفادة الواحدة ${b(Math.round(tV / tN))} جنيه، وقد يحصل الطالب الواحد على أكثر من تخفيض.`); o.bars = bars(M.grants, 'cur'); o.cap = 'القيمة حسب الكلية (جنيه)'; return o;
  };
  /* عناوين الأبحاث بالإنجليزي: المصطلح العربي الشائع بيتترجم لجذر إنجليزي قبل البحث */
  const TERMS = [['سرطان\\S*|اورام|ورم', 'cancer|tumou?r|carcinoma|oncolog'], ['سكري?|سكر', 'diabet'], ['نانو\\S*', 'nano'], ['بكتيريا\\S*|مضاد\\S* حيوي\\S*', 'bacteri|antibiotic|microb'], ['فيروس\\S*|كورونا', 'virus|viral|covid'], ['ذكاء (?:ال)?اصطناعي|تعلم (?:ال)?(?:اله|عميق)', 'machine learning|deep learning|artificial intelligence|neural'], ['اسنان', 'dental|tooth|teeth|dentin|enamel|endodont'], ['كبد', 'liver|hepat'], ['قلب', 'cardi|heart'], ['كلي|كلوي', 'renal|kidney|nephro'], ['طاقه|شمسيه', 'energy|solar|photovoltaic'], ['مياه|ماء', 'water'], ['التهاب\\S*', 'inflammat'], ['زهايمر', 'alzheimer'], ['خرسانه', 'concrete'], ['روبوت\\S*', 'robot'], ['تاكل', 'corrosion'], ['اعصاب|عصبي\\S*', 'neuro'], ['نبات\\S*|اعشاب', 'plant|extract|herbal']].map(t => [T(t[0]), t[1], t[0]]);
  const titles = s => {
    const la = (s.q.match(/[a-z][a-z-]{3,}/g) || []).filter(w => !/^(scopus|research|papers?|about|report|sice|eru)$/.test(w)), ar = / عن (?!\d|(?:ال)?(?:سنه|عام|تقرير))/.test(` ${s.q} `) ? TERMS.filter(t => t[0].test(s.q)).map(t => t[1]) : [];
    if (!la.length && !ar.length) return null; const rx = new RegExp([...ar, ...la].join('|'), 'i'), r = PUBS.filter(p => p[1] && (rx.test(p[1]) || la.some(w => String(p[2]).toLowerCase().includes(w)))).sort((a, z) => (z[4] || 0) - (a[4] || 0));
    if (!r.length) return { topic: 'pubs', none: true, text: ['لم أجد هذا الموضوع في عناوين الأبحاث الواردة في تقرير 2026، وعناوينها بالإنجليزية.'], src: ['research'] };
    return { topic: 'pubs', big: [nf(r.length), `${uw(r.length, 'rs')} في تقرير 2026 يتضمن عنوانها هذا الموضوع`.replace('عنوانها', r.length > 1 ? 'عنوانها' : 'عنوانه')], text: ['مرتبة حسب عدد الاستشهادات:'], ...li(r.map(p => `${L(p[1])}<br><small>${L(p[3])}${p[4] ? ` · ${p[4]} استشهاد` : ''}</small>`), 6), src: ['research'] };
  };
  const research = s => { const x = titles(s); return x || research0(s); };
  const research0 = s => {
    if (NO.test(s.q) && !s.fac.length && T('كليه|كليات').test(s.q)) { const m = KEYS.filter(k => M.scopus.get(k, 'cur') == null); return { topic: 'scopus', text: [`الكليات التي لا يسجل لها التقرير أبحاثًا على Scopus: ${m.map(k => b(fn(k))).join(' و')}.`], src: ['research'] }; }
    const pubs = T('استشهاد\\S*|اقتباس\\S*|citations?|cited').test(s.q) && !T('مركز|sice').test(s.q);
    if (pubs) { const r = PUBS.filter(p => p[1] && p[4] != null).sort((a, z) => z[4] - a[4]).slice(0, s.n || 5); return { topic: 'pubs', text: [`أعلى الأبحاث استشهادًا في تقرير الأبحاث العلمية 2026: ${b(r[0][4])} استشهادًا.`, 'الأبحاث الأعلى استشهادًا:'].slice(0, 2), list: r.map(p => `${L(p[1])} — ${b(p[4])} استشهادًا<br><small>${L(p[3])}</small>`), src: ['research'] }; }
    if (T('منشور\\S*|نشر|نشرت\\S*|قايمه|تقرير|عنوان').test(s.q) && !T('scopus|سكوبس|سكوباس|اسكوبس').test(s.q) && !s.fac.length && !s.op.max && !s.op.min && !s.y1.includes(2025) && s.y !== 'prev') return { topic: 'pubs', big: [nf(PUBS.length), 'بحثًا في تقرير الأبحاث العلمية 2026'], text: [`يضم تقرير الأبحاث العلمية 2026 ${c(PUBS.length, 'rs')} منشورًا.`, `أما على منصة Scopus فسُجل ${c(allOf(M.scopus, 'cur'), 'rs')} في 2026 (أعداد أولية) مقابل ${b(allOf(M.scopus, 'prev'))} في 2025.`], src: ['research'] };
    const a = metric('scopus', s); if (s.y !== 'prev') a.note = SC_NOTE + '.'; return a;
  };
  const pos = r => r[3] === r[4] ? `المركز ${b(r[3])}` : r[4] == null ? `الفئة ${b(L(nf(r[3]).replace(',', '') + '+'))}` : `الفئة ${b(L(`${r[3]}–${r[4]}`))}`;
  const ranking = s => {
    const o = { topic: 'ranking', text: [], src: ['ranking'] }, al = [['times|the|تايمز|تايم', r => /^(Times|THE )/.test(r[0])], ['impact|تاثير', r => /Impact/.test(r[0])], ['qs|كيو اس', r => /^QS/.test(r[0])], ['rur|round', r => /RUR/.test(r[0])], ['scimago|سيماجو', r => /SCImago/.test(r[0])], ['green ?metric|جرين ?متريك|جرين|خضراء|اخضر|بيئي|استدامه', r => /GreenMetric/.test(r[0])], ['edurank', r => /EduRank/.test(r[0])], ['webometrics|ويبومتركس|ويبوماتركس', r => /Webometrics/.test(r[0])], ['unirank', r => r[0] === 'uniRank'], ['uniranks', r => r[0] === 'UniRanks'], ['urap', r => /URAP/.test(r[0])]];
    const arab = T('عربي\\S*|عرب').test(s.q), world = T('عالمي\\S*|دولي\\S*|عالم').test(s.q);
    let R = al.filter(a => T(a[0]).test(s.q)); if (R.length) { R = R.some(a => a[0].startsWith('impact')) ? RANKS.filter(al[1][1]) : RANKS.filter(r => R.some(a => a[1](r))); if (arab && !world) R = R.filter(r => r[1] === 'arab').length ? R.filter(r => r[1] === 'arab') : R; if (world && !arab) R = R.filter(r => r[1] === 'world').length ? R.filter(r => r[1] === 'world') : R;
      o.text.push(...R.map(r => `${b(L(r[0]))} (إصدار ${r[2]}): ${pos(r)} من ${b(r[5])} ${r[6]}${r[7] ? `، ${r[7]}` : ''}.`)); return o; }
    if (s.op.max || s.op.min) { const r = RANKS.map(r => [r, (r[4] ? (r[3] + r[4]) / 2 : r[3]) / r[5]]).sort((a, z) => (s.op.min ? -1 : 1) * (a[1] - z[1])), w = r[0][0]; o.text.push(`${s.op.min ? 'أدنى' : 'أفضل'} موقع نسبي للجامعة (قياسًا بعدد المدرجين) في ${b(L(w[0]))} (إصدار ${w[2]}): ${pos(w)} من ${b(w[5])} ${w[6]}.`); o.note = 'تختلف منهجيات التصنيفات، ولذلك يُقرأ موقع الجامعة داخل كل تصنيف على حدة.'; return o; }
    const X = arab && !world ? RANKS.filter(r => r[1] === 'arab') : world && !arab ? RANKS.filter(r => r[1] === 'world') : RANKS;
    o.text.push(`${X === RANKS ? `أُدرجت الجامعة في ${b(RANKS.length)} تصنيفًا: ${RANKS.filter(r => r[1] === 'world').length} عالمية و${RANKS.filter(r => r[1] === 'arab').length} عربية.` : `موقع الجامعة في التصنيفات ${X[0][1] === 'arab' ? 'العربية' : 'العالمية'} (${X.length}):`}`); o.table = { h: ['التصنيف', 'الإصدار', 'موقع الجامعة', 'من'], r: X.map(r => [r[0], r[2], r[3] === r[4] ? nf(r[3]) : r[4] == null ? r[3] + '+' : `${r[3]}–${r[4]}`, nf(r[5])]) }; if (X !== RANKS && X[0][1] === 'arab') o.src = ['ranking', 'aru']; return o;
  };
  const aru = s => {
    const y = (s.op.grow && s.y1.length < 2 && ARU_YRS.at(-1)) || ARU_YRS.find(r => s.y1.includes(r[0])) || (s.y === 'prev' ? ARU_YRS.at(-2) : ARU_YRS.at(-1)), p = ARU_YRS[ARU_YRS.indexOf(y) - 1], j = ARU_YRS.indexOf(y), o = { topic: 'aru', text: [], src: ['aru'] }, rg = r => r[3] === r[4] ? `المركز ${b(r[3])}` : `الشريحة ${b(L(`${r[3]}–${r[4]}`))}`;
    const ax = [['تعليم|تعلم', 0], ['بحث (?:ال)?علمي|بحث|ابحاث', 1], ['ابتكار|رياده', 2], ['تعاون|خدمه (?:ال)?مجتمع|مجتمع', 3]].find(a => T(a[0]).test(s.q));
    if (T('مستهدف\\S*|هدف|القادم').test(s.q)) { o.text.push('المستهدف المقترح للإصدار القادم من التصنيف العربي للجامعات:'); o.table = { h: ['المحور', 'نتيجة 2026', 'المستهدف'], r: [...ARU_AX.map((a, i) => [a[0], a[5].toFixed(2), `${ARU_TGT[i][0]}–${ARU_TGT[i][1]}`]), ['الإجمالي', ARU_YRS.at(-1)[6].toFixed(2), `${ARU_TGT[4][0]}–${ARU_TGT[4][1]}`]] }; return o; }
    if (ax) { const a = ARU_AX[ax[1]]; o.text.push(`محور ${b(a[0])} (${y[0]}): ${b(a[2 + j].toFixed(2))} من ${b(a[1])}، بنسبة إنجاز ${b(pc(a[2 + j], a[1], 2))}.`); if (j === 3) o.text.push(`متوسط الجامعات المصرية في المحور نفسه ${b(a[6].toFixed(2))}.`); o.bars = ARU_YRS.map((r, i) => [String(r[0]), a[2 + i], a[2 + i].toFixed(2), i === j]); o.sort = false; o.cap = 'درجة المحور عبر الإصدارات'; return o; }
    if (T('محور|محاور|معايير|معيار').test(s.q) || (T('متوسط').test(s.q))) { const r = ARU_AX.map(a => [a, a[5] / a[1]]).sort((a, z) => (s.op.min ? 1 : -1) * (a[1] - z[1])); if (s.op.max || s.op.min) o.text.push(`${s.op.min ? 'أدنى' : 'أعلى'} المحاور في نسبة الإنجاز (2026): ${b(r[0][0][0])} — ${b(pc(r[0][0][5], r[0][0][1], 2))}.`); else o.text.push('درجات الجامعة في محاور التصنيف العربي للجامعات (إصدار 2026):'); o.table = { h: ['المحور', 'الدرجة', 'من', 'النسبة', 'متوسط مصر'], r: ARU_AX.map(a => [a[0], a[5].toFixed(2), a[1], pc(a[5], a[1], 2), a[6].toFixed(2)]) }; return o; }
    if (T('مصر|مصري|مصريه|محلي\\S*|مستوي مصر').test(s.q)) { o.big = [String(y[5]), `الترتيب المصري · ARU ${y[0]}`]; o.text.push(`الترتيب المصري للجامعة في التصنيف العربي للجامعات (إصدار ${y[0]}): المركز ${b(y[5])}${y[0] === 2026 ? ' من 71 جامعة مصرية' : ''}.`); if (p) o.text.push(`وكان المركز ${b(p[5])} في إصدار ${p[0]}.`); return o; }
    o.big = [y[6].toFixed(2), `من 1000 درجة · إصدار ${y[0]}`]; o.text.push(`التصنيف العربي للجامعات (ARU) إصدار ${y[0]}: درجة الجامعة ${b(y[6].toFixed(2))} من 1000، في ${rg(y)} من ${b(y[1])} جامعة عربية، والمركز ${b(y[5])} مصريًا.`); if (p) o.text.push(`وفي إصدار ${p[0]}: ${b(p[6].toFixed(2))} درجة، في ${rg(p)} من ${b(p[1])}، أي ${y[6] >= p[6] ? 'بزيادة' : 'بانخفاض'} ${b(Math.abs(y[6] - p[6]).toFixed(2))} درجة.`); o.bars = ARU_YRS.map(r => [String(r[0]), r[6], r[6].toFixed(2), r === y]); o.sort = false; o.cap = 'الدرجة الإجمالية عبر الإصدارات'; return o;
  };
  const PK = { pharmacy: 'pharm', dent: 'dent', eng: 'eng', mgmt: 'biz' };
  const partners = s => {
    const o = { topic: 'partners', src: ['partners'], text: [] }, row = p => `${b(esc(p[1]))}<br><small>${esc(p[3])} · ${esc(p[6])}${p[8] ? ` · ${b(PSTAT[p[8]])}` : ''}</small>`, yrs = s.y1.length ? s.y1 : null;
    const Q = [...new Set(toks(s.fac.length ? s.rest : s.q))].filter(t => !['اتفاق', 'اتفاقي', 'بروتوكول', 'شراك', 'شريك', 'تعاون', 'مذكر', 'تفاهم', 'دول', 'دولي', 'جه', 'مواقع', 'موقع', 'وقع', 'محل', 'شرك', 'جامع', 'تدريب', 'طلاب', 'طالب', 'متعلق', 'قسم', 'كلي'].includes(t) && !/^\d/.test(t));
    const NM = PARTNERS.map(p => { const n = new Set([...toks(p[1]), ...toks(p[3])]), k = new Set(toks(p[1])); return [p, Q.filter(t => k.has(t)).length * 2 + Q.filter(t => n.has(t)).length]; }); let nm = NM.filter(x => x[1] > 1).sort((a, z) => z[1] - a[1]);
    let sec = T('روسي\\S*|روسيا').test(s.q) || (T('دولي\\S*|عالمي\\S*|خارج\\S*|اجنبي\\S*').test(s.q)) ? 'intl' : s.fac.length === 1 ? PK[s.fac[0]] : null;
    if (sec && nm.length) nm = NM.filter(x => x[1] > 0).sort((a, z) => z[1] - a[1]);
    if (s.fac.length === 1 && !sec) { o.none = true; o.text.push(`لا يتضمن بيان الاتفاقيات اتفاقيات خاصة ب${fn(s.fac[0])}؛ وتستفيد الكلية من الاتفاقيات الموقعة على مستوى الجامعة (${PARTNERS.filter(p => p[0] === 'uni').length}).`); return o; }
    if (nm.length && !yrs && (!sec || nm[0][1] >= 4 || nm.some(x => x[0][0] === sec))) { const m = nm[0][1], x = (sec && nm.some(a => a[0][0] === sec) && !(m >= 6 && nm[0][0][0] === sec) ? nm.filter(a => a[0][0] === sec) : nm.filter(a => a[1] === m)).map(a => a[0]); o.text.push(x.length === 1 ? 'وردت هذه الاتفاقية في بيان الاتفاقيات:' : `وردت ${b(x.length)} اتفاقيات مطابقة:`); Object.assign(o, li(x.map(row), 5)); return o; }
    if (T('رقمي\\S*|تحول').test(s.q)) { const x = PARTNERS.filter(p => p[9]); o.text.push(`${c(x.length, 'agr')} تدعم التحول الرقمي:`); Object.assign(o, li(x.map(row), 9)); return o; }
    if (yrs) { const x = PARTNERS.filter(p => yrs.includes(p[7]) && (!sec || p[0] === sec)); o.text.push(`الاتفاقيات الموقعة في ${yrs.join(' و')}: ${b(x.length)}.`); Object.assign(o, li(x.map(row), 8)); return o; }
    if (T('احدث|اخر|جديده?|حديث\\S*').test(s.q)) { const x = [...PARTNERS].filter(p => p[7]).sort((a, z) => z[7] - a[7]).slice(0, 6); o.text.push('أحدث الاتفاقيات حسب سنة التوقيع:'); o.list = x.map(row); return o; }
    const st = Object.entries({ pending: 'جاري|جار|قيد', unsigned: 'لم يتم|غير موقعه|ما ?اتوقعتش', renew: 'تجديد' }).find(e => T(e[1]).test(s.q));
    if (st) { const x = PARTNERS.filter(p => p[8] === st[0]); o.text.push(`اتفاقيات حالتها «${PSTAT[st[0]]}»: ${b(x.length)}.`); Object.assign(o, li(x.map(row), 8)); return o; }
    if (sec) { const x = PARTNERS.filter(p => p[0] === sec); o.big = [nf(x.length), `${uw(x.length, 'agr')} · ${sec === 'intl' ? 'اتفاقيات دولية' : PSEC[sec]}`]; o.text.push(sec === 'intl' ? `للجامعة ${c(x.length, 'agr')} دولية مع جامعات روسية:` : `${b(PSEC[sec])}: ${c(x.length, 'agr')}.`); Object.assign(o, li(x.map(row), 7)); return o; }
    o.big = [nf(PARTNERS.length), 'اتفاقية وبروتوكول تعاون']; o.text.push(`يضم بيان الاتفاقيات ${c(PARTNERS.length, 'agr')} وبروتوكول، موزعة كالتالي:`); o.bars = Object.entries(PSEC).map(([k, t]) => { const n = PARTNERS.filter(p => p[0] === k).length; return [t, n, nf(n)]; }).sort((a, z) => z[1] - a[1]); return o;
  };
  const MON = ACT_STAT.month;
  const activities = s => {
    const o = { topic: 'activities', src: ['activities'], text: [] }, k = s.fac.length === 1 ? s.fac[0] : null;
    if (T('huawei|هواوي|nasa|ناسا|hackatom|هاكاتوم|enactus|neutrino|نيوترينو|جايزه|جوايز|بطول\\S*|ميدالي\\S*|فاز\\S*|فوز|مراكز|كسب\\S*|مسابق\\S*|انجاز\\S*|تكريم|بطل|ابطال').test(s.q)) {
      const sp = ACT_FIELDS.find(f => T({ culture: 'ثقافي\\S*', art: 'فني\\S*|فنون', social: 'اجتماعي\\S*', science: 'علمي\\S*', env: 'بيئ\\S*|بيي\\S*', sport: 'رياضي\\S*|رياضه' }[f[0]]).test(s.q));
      const GN = new Set(toks('جائزة جوائز فاز فازوا كسب كسبت مسابقة مسابقات بطولة بطولات ميدالية ميداليات طلاب طالب مركز مراكز أول على عمل عملوا أبرز حصل حصلت مين نتيجة إنجازات الجمهورية دولي دوليًا عالمي عالم مستوى ذهبية فضية أفضل')), Qw = [...new Set(toks(s.rest))].filter(t => !GN.has(t));
      const hit = ACT_WINS.map(w => { const t = new Set(toks(w[2] + ' ' + w[3])); return [w, Qw.filter(q => t.has(q)).length]; }).filter(h => h[1]).sort((a, z) => z[1] - a[1]);
      let x = ACT_WINS.filter(w => (!k || w[4] === k) && (!sp || w[0] === sp[0])); if (hit.length && hit.length < 6) x = hit.filter(h => h[1] === hit[0][1]).map(h => h[0]); else if (!s.fac.length && !sp) {
        if (Qw.some(t => !known2(t) && !/^\d/.test(t))) o.text.push('لم أجد هذه المسابقة تحديدًا في التقرير.'); const m = best(s, ACT_WINS, w => w[2] + ' ' + w[1], .4, ['مسابقة', 'المركز', 'بطولة', 'جائزة', 'الجامعة', 'الجامعات', 'الميدالية', 'الأول', 'على', 'مستوى']); if (m) x = [m]; }
      if (!x.length) { o.text.push(`لا تتضمن قائمة الجوائز نتيجة منسوبة إلى ${k ? fn(k) : 'هذا المجال'}.`); return o; }
      o.text.push(x.length === 1 ? 'وردت هذه النتيجة في التقرير:' : `${k ? b(fn(k)) + ': ' : ''}${c(x.length, 'prize')} بارزة${sp ? ` في ${sp[1]}` : ''} مسجلة في التقرير:`); Object.assign(o, li(x.map(w => `${b(esc(w[1]))} — ${esc(w[2])}<br><small>${esc(w[3])}</small>`), 7)); return o; }
    if (T('زياره|زيارات').test(s.q)) { o.big = [nf(ACT_STAT.visits), 'زيارة ميدانية وعلمية']; o.text.push(`نُظمت ${b(ACT_STAT.visits)} زيارة ميدانية ضمن أنشطة 2026، وفق الإحصاء المعتمد.`); return o; }
    if (T('دولي\\S*|عالمي\\S*').test(s.q) && !k) { o.text.push(`عدد المشاركات ذات البعد الدولي: ${b(sum(ACT_INTL, r => r[1]))}.`); o.bars = ACT_INTL.map(r => [r[0], r[1], nf(r[1])]); return o; }
    const mo = MON.find(m => T(m[0].split(' ')[0]).test(s.q)); if (mo && !k) { o.big = [nf(mo[1]), `نشاطًا في ${mo[0]} 2026`]; o.text.push(`عدد الأنشطة في ${b(mo[0])} 2026: ${c(mo[1], 'act')}، من إجمالي ${b(ACT_STAT.total)}.`); return o; }
    if (T('شهر|شهور|اشهر').test(s.q)) { const r = [...MON].sort((a, z) => (s.op.min ? 1 : -1) * (a[1] - z[1])); if (s.op.max || s.op.min) o.text.push(`${s.op.min ? 'أقل' : 'أكثر'} الشهور نشاطًا في 2026: ${b(r[0][0])} — ${c(r[0][1], 'act')}.`); else o.text.push('الأنشطة حسب الشهر في 2026:'); o.bars = MON.map(m => [m[0], m[1], nf(m[1]), m === r[0] && s.op.max]); o.sort = false; return o; }
    if (k || s.fac.length > 1 || ((s.op.max || s.op.min) && T('كليه|كليات').test(s.q))) { const a = metric('acts', s); a.topic = 'activities'; a.note = 'وفق سجل الأنشطة بالموقع، وقد يُنسب النشاط الواحد إلى أكثر من كلية.'; if (k) { const x = ACTS.filter(r => r[4].split(/[ ,]+/).includes(k)).slice(-4).reverse(); if (x.length) { a.text.push('من أحدثها:'); a.list = x.map(r => `${esc(r[3])}<br><small>${L(r[2])}</small>`); } } return a; }
    const fl = ACT_STAT.field, fm = best(s, fl, r => r[0], .5); if (fm || ((s.op.max || s.op.min) && fl)) { const r = fm || [...fl].sort((a, z) => (s.op.min ? 1 : -1) * (a[1] - z[1]))[0]; o.text.push(fm && !s.op.max && !s.op.min ? `أنشطة مجال «${b(r[0])}»: ${b(r[1])} من ${b(ACT_STAT.total)}.` : `${s.op.min ? 'أقل' : 'أكثر'} المجالات نشاطًا: ${b(r[0])} — ${c(r[1], 'act')}.`); o.bars = fl.map(x => [x[0], x[1], nf(x[1]), x === r]); return o; }
    o.big = [nf(ACT_STAT.total), 'نشاطًا طلابيًا · يناير – 3 نوفمبر 2026']; o.text.push(`بلغ عدد الأنشطة الطلابية ${c(ACT_STAT.total, 'act')} وفق الإحصاء المعتمد لعام 2026، منها ${b(ACT_STAT.visits)} زيارة ميدانية.`); o.bars = fl.map(x => [x[0], x[1], nf(x[1])]); o.cap = 'حسب المجال'; return o;
  };
  const MONS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const marketing = s => {
    const o = { topic: 'marketing', src: ['marketing'], text: [] }, P = { ig: 'إنستجرام', tt: 'تيك توك', fb: 'فيسبوك' }, p = [['انستجرام|انستا|انستغرام|instagram|انستقرام', 'ig'], ['تيك ?توك|tiktok', 'tt'], ['فيس ?بوك|فيس|facebook', 'fb']].filter(x => T(x[0]).test(s.q)).map(x => x[1]);
    const IG = MKT.filter(r => r[0] === 'ig'), TT = MKT.filter(r => r[0] === 'tt'), G = { ig: IG, tt: TT };
    if (T('متابع\\S*|فولو\\S*|follow\\S*').test(s.q) || (p.length && s.q.split(' ').length <= 3 && !T('منشور\\S*|بوست\\S*|لايك\\S*|اعجاب\\S*|مشاهد\\S*').test(s.q))) { const ks = p.length ? p : Object.keys(P); if (ks.length === 1) o.big = [nf(MKT_FOL[ks[0]]), `متابعًا على ${P[ks[0]]}`]; o.text.push(...ks.map(k => `${b(P[k])}: ${c(MKT_FOL[k], 'fol')}.`)); if (ks.length > 1) { const w = [...ks].sort((a, z) => MKT_FOL[z] - MKT_FOL[a]); if (s.op.max) o.text.unshift(`الأعلى متابعةً: ${b(P[w[0]])}.`); } o.note = `الأعداد حتى ${MKT_AT}.`; return o; }
    if (T('شهر|شهور').test(s.q)) { const w = s.op.max || s.op.min, eng = T('تفاعل\\S*|لايك\\S*|اعجاب\\S*').test(s.q), r = MONS.map((m, i) => { const x = MKT.filter(r => +r[2].slice(5, 7) === i + 1), v = eng ? sum(x, r => sum([7, 8, 12, 13], j => r[j])) : x.length; return [m, v, nf(v)]; }), t = [...r].sort((a, z) => (s.op.min ? 1 : -1) * (a[1] - z[1]))[0]; o.text.push(w ? `${s.op.min ? 'أقل' : 'أكثر'} الشهور ${eng ? 'تفاعلًا' : 'نشرًا'} في 2026: ${b(t[0])} (${b(t[1])} ${eng ? 'تفاعلًا' : 'منشورًا'}).` : `${eng ? 'التفاعل' : 'المنشورات'} حسب الشهر في 2026 (إنستجرام وتيك توك):`); r.forEach(x => { x[3] = !!w && x[0] === t[0]; }); o.bars = r; o.sort = false; o.note = `ديسمبر غير مكتمل (حتى ${MKT_AT}).`; return o; }
    const ms = [['اعجاب\\S*|لايك\\S*|like\\S*', 7, 'إعجابًا'], ['مشاهد\\S*|فيوز|view\\S*', 11, 'مشاهدة'], ['تعليق\\S*|كومنت\\S*', 8, 'تعليقًا']].find(x => T(x[0]).test(s.q)), pool = p.length === 1 && G[p[0]] ? G[p[0]] : MKT;
    if ((s.op.max && T('منشور\\S*|بوست\\S*|فيديو|ريل|مقطع|محتوي').test(s.q))) { const j = ms ? ms[1] : 7, r = [...pool].filter(x => x[j] != null).sort((a, z) => z[j] - a[j]).slice(0, s.n || 3), tx = x => esc(x[16].replace(/\s+/g, ' ').replace(/[\d\s–-]{9,}/g, ' ').slice(0, 110)); o.text.push(`${s.n || r.length === 1 ? '' : ''}أعلى المنشورات ${ms ? 'في ' + { 7: 'الإعجابات', 11: 'المشاهدات', 8: 'التعليقات' }[j] : 'في الإعجابات'}${p.length === 1 ? ' على ' + P[p[0]] : ''}:`); o.list = r.map(x => `${b(x[j])} ${ms ? ms[2] : 'إعجابًا'} · ${P[x[0]]} · ${L(x[2].slice(0, 10).split('-').reverse().map(Number).join('/'))}<br><small dir="auto">${tx(x)}…</small>`); return o; }
    if (ms) { const j = ms[1]; const v = k => sum(G[k], r => r[j]); o.text.push(`إجمالي ${{ 7: 'الإعجابات', 11: 'مشاهدات الفيديو (تقريبية)', 8: 'التعليقات' }[j]}: ${p.length === 1 && G[p[0]] ? `${b(v(p[0]))} على ${P[p[0]]}` : `${b(v('ig') + v('tt'))} (إنستجرام ${nf(v('ig'))}، وتيك توك ${nf(v('tt'))})`}.`); o.note = `من 1 يناير 2026 حتى ${MKT_AT}. لا تشمل أرقام فيسبوك.`; return o; }
    const fm = [['reels?|ريل|ريلز', 'reel', 'مقطع Reel'], ['كاروسيل|البوم\\S*|carousel', 'car', 'ألبوم صور'], ['صوره|صور', 'img', 'منشور بصورة واحدة']].find(x => T(x[0]).test(s.q));
    if (fm) { const n = IG.filter(r => r[3] === fm[1]).length; if (n) { o.big = [nf(n), `${fm[2]} على إنستجرام`]; o.text.push(`نُشر على إنستجرام ${b(n)} ${fm[2]} من أصل ${b(IG.length)} منشورًا، من 1 يناير حتى ${MKT_AT}.`); return o; } }
    if (T('مجال|تصنيف|نوع|انواع|موضوع\\S*').test(s.q)) { const r = Object.entries(MKT_CAT).map(([k, t]) => { const n = IG.filter(x => x[5] === k).length; return [t, n, nf(n)]; }).filter(x => x[1]).sort((a, z) => z[1] - a[1]); o.text.push(`${s.op.max ? `أكثر المجالات نشرًا: ${b(r[0][0])} (${b(r[0][1])}).` : `مجالات المحتوى الفريد على إنستجرام (${IG.length} منشورًا):`}`); o.bars = r; return o; }
    o.big = [nf(MKT.length), 'منشورًا منذ بداية 2026']; o.text.push(p.length === 1 && G[p[0]] ? `نشرت الجامعة ${c(G[p[0]].length, 'post')} على ${b(P[p[0]])} من 1 يناير حتى ${MKT_AT}.` : `نشرت الجامعة ${c(MKT.length, 'post')} من 1 يناير حتى ${MKT_AT}: ${b(IG.length)} على إنستجرام و${b(TT.length)} على تيك توك.`, `المتابعون: فيسبوك ${b(MKT_FOL.fb)}، وإنستجرام ${b(MKT_FOL.ig)}، وتيك توك ${b(MKT_FOL.tt)}.`); if (p.length === 1 && G[p[0]]) o.big[0] = nf(G[p[0]].length); return o;
  };
  const cafes = s => {
    const all = [...CAFES.map(n => [n, 'مأكولات ومشروبات', CAFE_AR[n] || '']), ...CAFE_SHOPS.map(x => [x[0], x[2], ''])], o = { topic: 'cafes', src: ['cafes'], text: [] };
    const m = all.filter(x => { const w = toks(x[0] + ' ' + x[2]).filter(t => !/^\d$/.test(t) && !['كافتر', 'كافتري', 'كافتريا', 'مكتب', 'مكتبه', 'cafe', 'cup', 'عصير'].includes(t)); return w.length && w.some(t => t.length > 2 && toks(s.q).includes(t)); });
    if (m.length) { o.text.push(`نعم، ورد في إحصائية المنافذ داخل الحرم: ${m.map(x => `${b(L(x[0]))} (${x[1]})`).join('، ')}.`); return o; }
    if (T('كتب|كتاب|مركزيه|استعاره').test(s.q)) return null;
    if (T('اسنان|مستلزمات').test(s.q)) { const x = CAFE_SHOPS.filter(c => c[1] === 'dent'); o.text.push(`منافذ مستلزمات طب الفم والأسنان: ${b(x.length)} — ${x.map(c => esc(c[0])).join('، ')}.`); return o; }
    if (T('مكتبه|مكتبات|تصوير|ادوات').test(s.q)) { const x = CAFE_SHOPS.filter(c => c[1] === 'lib'); o.text.push(`مكتبات الخدمات الطلابية: ${b(x.length)} — ${x.map(c => esc(c[0])).join('، ')}.`); return o; }
    o.big = [nf(all.length), 'منفذ خدمة داخل الحرم']; o.text.push(`يضم الحرم ${c(all.length, 'cafe')}: ${b(CAFES.length)} للمأكولات والمشروبات، و${b(2)} مكتبات خدمات طلابية، و${b(2)} لمستلزمات طب الأسنان.`.replace(`${b(2)} مكتبات خدمات طلابية، و${b(2)} لمستلزمات`, `${CAFE_SHOPS.filter(c => c[1] === 'lib').length} لمكتبات الخدمات الطلابية، و${CAFE_SHOPS.filter(c => c[1] === 'dent').length} لمستلزمات`)); o.tags = CAFES; return o;
  };
  const passRate = s => {
    const R = STU.pharmacy.rows, o = { topic: 'pass', src: ['faculty-pharmacy'], text: [] };
    if (s.fac.length && !s.fac.includes('pharmacy')) { o.none = true; o.text.push(`نسب النجاح المتاحة في التقرير تخص ${b('كلية الصيدلة')} فقط، ولا تتضمن ${s.fac.map(fn).join(' و')}.`); return o; }
    const w = (A, j) => sum(A, r => r[2 + j] * parseFloat(r[4 + j])) / sum(A, r => r[2 + j]), cl = T('اكلينيكي\\S*|كلينيكال|clinical').test(s.q), pd = !cl && T('فارم ?دي|pharm ?d').test(s.q), X = R.filter(r => cl ? /إكلينيكية/.test(r[0]) : pd ? !/إكلينيكية/.test(r[0]) : true);
    const Z = s.lv != null ? X.filter(r => r[1] === LV[s.lv]) : X;
    if (s.lv == null) o.big = [w(X, 1).toFixed(1) + '%', 'نسبة النجاح · كلية الصيدلة · ربيع 2026'], o.text.push(`متوسط نسبة النجاح في ${b(cl || pd ? X[0][0] : 'كلية الصيدلة')} (مرجّحًا بعدد الطلاب): ${b(w(X, 1).toFixed(1) + '%')} في ربيع 2026، مقابل ${b(w(X, 0).toFixed(1) + '%')} في خريف 2025.`); else o.text.push(`نسب النجاح في ${LV[s.lv]} بكلية الصيدلة:`);
    if (s.op.max || s.op.min) { const r = [...X].sort((a, z) => (s.op.min ? 1 : -1) * (parseFloat(a[5]) - parseFloat(z[5])))[0]; o.big = null; o.text.unshift(`${s.op.min ? 'أدنى' : 'أعلى'} نسبة نجاح في ربيع 2026: ${b(r[0])} · ${r[1]} — ${b(r[5].replace(' ', ''))}.`); }
    o.table = { h: ['البرنامج والمستوى', 'خريف 2025', 'ربيع 2026'], r: Z.map(r => [`${STU.pharmacy.short[r[0]]} · ${r[1]}`, r[4].replace(' ', ''), r[5].replace(' ', '')]) }; o.note = 'لا يتضمن التقرير نسب نجاح للكليات الأخرى.'; return o;
  };
  const cost = rx => { const r = DOCS.filter(d => d.r === 'infra' && /تكلفتها/.test(d.t)).flatMap(d => d.rows).find(r => rx.test(r[0])); return r ? ` بتكلفة ${b(esc(r[1]))} جنيه` : ''; };
  const labs = s => {
    const o = { topic: 'labs', src: [], text: [] };
    if (!s.fac.length || s.fac.includes('ai')) { o.text.push(`كلية الذكاء الاصطناعي: ${b(AILABS.length)} معامل جديدة تضم ${c(sum(AILABS, r => r[1]), 'dv')}${cost(/الذكاء/)}.`); o.table = { h: ['المعمل', 'الأجهزة'], r: AILABS.map(r => [r[0], r[1]]) }; o.src.push('infra'); }
    if (!s.fac.length || s.fac.includes('dent')) { o.text.push(`كلية طب الفم والأسنان: ${b(DLABS.length)} معامل تعليمية.`); o.tags = DLABS; o.src.push('annual'); }
    return o.text.length ? o : null;
  };
  const chapters = () => ({ topic: 'chapters', text: ['فصول التقرير المتاحة على الموقع:'], list: CHAPTERS.filter(x => x[2]).map(x => `<a href="#${x[2]}">${b(esc(x[1]))}</a><br><small>${esc(x[0])}</small>`), src: ['reports'] });

  /* ---------- 5) البحث في نصوص الصفحات ---------- */
  let DOCS = [], DF = new Map();
  const PAGE = { home: 'الرئيسية', reports: 'تقارير الجامعة', faculties: 'الكليات', research: 'البحث العلمي', annual: 'التقرير السنوي لكلية طب الفم والأسنان', admission: 'التنسيق والقبول', grants: 'المنح والدعم الطلابي', ranking: 'تصنيفات الجامعة', aru: 'التصنيف العربي للجامعات (ARU)', scholars: 'Top 1000 Scholar', partners: 'الشراكات والتعاون', digital: 'التحول الرقمي', infra: 'البنية التحتية', 'before-after': 'البنية التحتية: قبل وبعد 2026', cafes: 'الكافيهات والخدمات', hr: 'الموارد البشرية', activities: 'الأنشطة الطلابية', marketing: 'التسويق', qa: 'ضمان الجودة', sice: 'مركز تميز العلوم والابتكار', future: 'المشروعات المستقبلية' };
  const pageName = r => PAGE[r] || (r.startsWith('faculty-') ? fn(r.slice(8)) : r);
  /* docs: [{r: الصفحة، t: العنوان، s: عنوان فرعي، rows: [[خلايا]]}] */
  const load = docs => {
    let last; DOCS = docs.map(d => ({ ...d, H: last !== (last = d.r), T: new Set([...toks(d.t), ...toks(d.s || '')]), P: new Set(toks(pageName(d.r))), R: d.rows.map(r => ({ c: r, k: new Set(toks(r.join(' '))) })) }));
    DF = new Map(); DOCS.forEach(d => { const a = new Set([...d.T, ...d.R.flatMap(r => [...r.k])]); d.A = a; a.forEach(t => DF.set(t, (DF.get(t) || 0) + 1)); });
    FACTS = DOCS.flatMap(factsOf);
    docs.forEach(d => addVoc([d.t, d.s || '', ...d.rows.slice(0, 40).map(r => r.join(' '))].join(' ')));
  };
  const idf = t => Math.log(1 + DOCS.length / (1 + (DF.get(t) || 0)));
  const search = (s, { routes, min = .62, max = 6 } = {}) => {
    const Q = [...new Set(toks(s.q))]; if (!Q.length || !DOCS.length) return null; const W = sum(Q, idf);
    const when = T('متي|امتي|تاريخ|ميعاد|موعد').test(s.q), hasD = r => /\d{1,2}\/\d{4}|20\d\d/.test(r.c.join(' '));
    const sc = DOCS.filter(d => routes ? routes.includes(d.r) : !s.fac.length || (d.r === 'annual' ? s.fac.includes('dent') : !d.r.startsWith('faculty-') || s.fac.includes(d.r.slice(8)))).map(d => {
      const cov = sum(Q, t => d.A.has(t) || d.P.has(t) ? idf(t) : 0) / W, tt = sum(Q, t => d.T.has(t) ? idf(t) : 0) / W, rs = d.R.map((r, i) => [i, sum(Q, t => r.k.has(t) ? idf(t) : 0) / W * (when && hasD(r) ? 1.5 : 1)]).filter(x => x[1] > 0).sort((a, z) => z[1] - a[1]);
      return { d, cov, tt, rs, v: cov + tt * .7 + (rs[0] ? rs[0][1] * .8 : 0) - (/^faculty-/.test(d.r) && !s.fac.length ? .15 : 0) - (d.r === 'home' || d.r === 'reports' ? .1 : 0) - (d.H ? (T('كم|كام|عدد').test(s.q) ? .35 : .9) : 0) };
    }).filter(x => x.cov >= (!routes && T('كم|كام|نسبه|عدد').test(s.q) && /سجل|المنشورات/.test(x.d.t) ? 9 : min)).sort((a, z) => z.v - a.v);
    if (!sc.length) return null;
    const top = sc[0], rowV = top.rs.length ? top.rs[0][1] : 0, spec = rowV >= .34 && top.tt < .75;
    const pick = spec ? top.rs.filter(x => x[1] >= rowV * .7).slice(0, max).map(x => top.d.R[x[0]].c) : top.d.R.slice(0, max + 2).map(r => r.c);
    const o = { topic: 'search', route: top.d.r, lead: top.d.t, text: [`من صفحة ${b(pageName(top.d.r))}${top.d.t ? `، قسم «${esc(top.d.t)}»` : ''}:`, ...(top.d.s && top.d.s.length < 160 && top.d.t !== pageName(top.d.r) ? [esc(top.d.s) + '.'] : [])], list: pick.map(cells), src: [top.d.r], score: top.cov };
    if (!spec && top.d.R.length > pick.length) o.more = top.d.R.length - pick.length; if (spec && top.d.h) o.head = top.d.h;
    const alt = sc.slice(1).find(x => x.d.r !== top.d.r && x.v > top.v * .85); if (alt) o.src.push(alt.d.r); return o;
  };
  const ltr = x => /^[A-Za-z(]/.test(x) ? L(x) : esc(x);
  const cells = r => r.length === 1 ? ltr(r[0]) : /^[\d.,%+−–/ -]+(?:مليون)?$/.test(r[0]) && r[0].length < 12 ? `${b(L(r[0]))} ${r.slice(1).map(ltr).join(' · ')}` : `${b(ltr(r[0]))} — ${r.slice(1).map(ltr).join(' · ')}`;
  /* «مين...؟»: الإجابة لازم يكون فيها اسم شخص بلقبه العلمي، غير كده نقول مش مذكور */
  const NAME = /(?:^|[\s(])(?:أ\s?\.\s?(?:م\s?\.\s?)?)?د\s?[./]/, WHO = T('مين|من هو|من هي|من الذي|من اعد|من قام|اسم (?:ال)?(?:رييس|مدير|دكتور|مشرف|مسيول)|رييس|مدير');
  const who = s => {
    const Q = [...new Set(toks(s.q))].filter(t => !['مين', 'اسم', 'ذي', 'الذ'].includes(t)).map(t => t === 'اعد' ? 'اعداد' : t), HT = Object.fromEntries(DOCS.filter(d => d.H).map(d => [d.r, d.T])), W = sum(Q, idf); if (!W) return null; let w = null;
    DOCS.forEach(d => { if (s.fac.length && ((d.r === 'annual' && !s.fac.includes('dent')) || (d.r.startsWith('faculty-') && !s.fac.includes(d.r.slice(8))))) return;
      [...(d.s ? [[d.s]] : []), ...d.rows].forEach(r => { const t = r.join(' '); if (!NAME.test(t) || t.length > 400) return; const k = new Set(toks(t)), v = sum(Q, x => k.has(x) ? idf(x) : d.T.has(x) || d.P.has(x) || HT[d.r].has(x) ? idf(x) * .8 : 0) / W; if (v >= .6 && (!w || v > w[0])) w = [v, d, r]; }); });
    return w && { topic: 'search', route: w[1].r, lead: w[1].t, text: [`من صفحة ${b(pageName(w[1].r))}${w[1].t ? `، قسم «${esc(w[1].t)}»` : ''}:`], list: [cells(w[2])], src: [w[1].r] };
  };
  const section = (r, t, lead, n = 10) => { const d = DOCS.filter(x => x.r === r && t.test(x.t)); if (!d.length) return null; const R = d.flatMap(x => x.rows); return { topic: r, text: [lead || `${esc(d[0].t)}:`], ...li(R.map(cells), n), src: [r] }; };
  /* موضوع كله نصوص: أقرب جزء للسؤال جوه صفحته، ولو السؤال عام نعرض الجزء الافتراضي */
  const inPage = (r, t, lead) => s => { const x = search(s, { routes: [r], min: .5 }); if (x && (x.score > .8 || !t)) { x.topic = r; return x; } return section(r, t, lead) || x; };

  /* ---------- 6) دليل الأرقام: كل رقم في الصفحات باسم صفه وعنوان عموده ----------
   * الموضوعات بترد الأول؛ الدليل بيتدخل لما السؤال يسمّي صفًا بعينه والرد مافيهوش رقمه */
  let FACTS = [];
  const NV = '[−+]?\\d[\\d,]*(?:\\.\\d+)?%?(?: (?:مليون|ألف))?', NUM = new RegExp(`^${NV}$`), HEADED = new RegExp(`^(.{1,60}?): (${NV})(?= |$)`), TAIL = new RegExp(`^(.{2,60}?) (${NV})$`), PACK = /^(\d[\d,]*) ([ء-ي].{1,40})$/, TOTAL = T('اجمالي|مجموع');
  const facKeys = q => { let z = ' ' + q + ' '; return ['dent', 'ai', 'arts', 'fine', 'mgmt', 'pharmacy', 'alsun', 'eng'].filter(k => { const m = z.match(FRX[k]); if (!m || (k === 'eng' && /هندسيه/.test(m[0]))) return false; z = z.replace(m[0], ' · '); return true; }); };
  /* كلمات النص، واسم الكلية بيتحول لعلامة واحدة علشان «طب الأسنان» و«طب الفم والأسنان» يتساووا */
  const keysOf = (t, ks = facKeys(norm(t))) => { const drop = new Set(ks.flatMap(k => toks(F[k]))); return new Set([...toks(t).filter(x => !drop.has(x) && !/^2026(?:\/2027)?$/.test(x)), ...ks.map(k => '#' + k)]); };
  const factsOf = d => {
    const C = new Set([...keysOf(d.t), ...keysOf(d.s || ''), ...keysOf(pageName(d.r))]), out = [];
    const add = (l, h, v, row) => { l = l.replace(/\s*\(\d+\)$/, ''); if (/[ء-يA-Za-z]{2}/.test(l) && l.length < 110 && !/^عن 20/.test(l)) out.push({ d, l, h, v, row, L: keysOf(l), H: keysOf(h), C, tot: TOTAL.test(norm(l)) }); };
    d.rows.forEach((c, i) => {
      if (c.length === 1) { const m = c[0].match(TAIL); if (m) add(m[1], '', m[2], i); return; }
      const hd = c.slice(1).map(x => x.match(HEADED)).filter(Boolean);
      const each = c.map(x => x.match(PACK)); if (each.every(Boolean)) return each.forEach(m => add(m[2], '', m[1], i)); // «27 معمل 104»
      if (NUM.test(c[0])) { for (let j = 0; j + 1 < c.length && NUM.test(c[j]) && !NUM.test(c[j + 1]); j += 2) add(c[j + 1], '', c[j], i); }
      else if (hd.length) hd.forEach(m => add(c[0], m[1], m[2], i));
      else for (let j = 0; j + 1 < c.length && !NUM.test(c[j]) && NUM.test(c[j + 1]); j += 2) add(c[j], '', c[j + 1], i);
    });
    return out;
  };
  const wt = t => t[0] === '#' ? 4 : idf(t), part = (A, B) => { let h = 0, w = 0; A.forEach(t => { w += wt(t); if (B.has(t)) h += wt(t); }); return w ? h / w : 0; };
  const fact = (s, page) => {
    const Q = keysOf(s.q, s.fac), tq = TOTAL.test(s.q); if (!FACTS.length || !(tq || [...Q].some(t => t[0] !== '#'))) return null;
    const cost = T('تكلف\\S*|تكاليف|بكام|سعر|جنيه|مليون').test(s.q), W = sum([...Q], wt) || 1, wantPrev = s.yrs.includes('prev') || s.y1.includes(2025), rows = new Map();
    for (const f of FACTS) {
      const here = f.d.r === page, fk = f.d.r.startsWith('faculty-') && f.d.r.slice(8);
      if (fk && !here && !s.fac.includes(fk)) continue; if (here && fk && s.fac.length && !s.fac.includes(fk)) continue;
      const lab = f.L.size ? part(f.L, Q) : f.tot && tq ? 1 : 0; const own = Q.size > 1 && [...Q].every(t => f.L.has(t)); if (lab < (own ? .4 : here ? .8 : .99)) continue; if ((f.tot && !tq) || (!cost && /تكلف/.test(f.d.t))) continue;
      const cov = Q.size ? sum([...Q], t => f.L.has(t) || f.H.has(t) || f.C.has(t) ? wt(t) : 0) / W : 1; if (cov < (here ? (lab > .99 && f.L.size ? .65 : .8) : .95)) continue;
      const y5 = /2025(?!\/2026.*2026\/2027)/.test(f.h); if (wantPrev && !/2025/.test(f.h + f.l + f.d.t)) continue;
      const v = cov + lab * .5 + (here ? .4 : 0) + part(Q, f.L) * .5 - (/^(?:home|reports)$/.test(f.d.r) ? .1 : 0) + part(Q, f.C) * .1;
      const hv = [...f.H].reduce((n, t) => n + (Q.has(t) ? 1 : -1), 0) + (/الإجمالي/.test(f.h) ? .5 : 0) + (y5 ? (wantPrev ? 1 : -.4) : 0) + (+(f.h.match(/20\d\d/) || [2020])[0] - 2020) * .05, k = f.d.r + '|' + f.d.t + '|' + f.l, old = rows.get(k);
      if (!old || hv > old.hv) rows.set(k, { f, v, hv, here, n: [...f.L].filter(t => Q.has(t)).length + [...f.H].filter(t => Q.has(t)).length });
    }
    const r = [...rows.values()].sort((a, z) => z.v - a.v || z.hv - a.hv); if (!r.length) return null;
    return { ...r[0], ties: r.filter(x => r[0].v - x.v < .02 && x.f.v !== r[0].f.v) };
  };
  const factOut = ({ f, ties }) => {
    const where = x => `من صفحة ${b(pageName(x.d.r))}${x.d.t && x.d.t !== pageName(x.d.r) ? `، قسم «${esc(x.d.t)}»` : ''}`, row = f.d.rows[f.row];
    if (ties.length) { const all = [{ f }, ...ties].slice(0, 5); return { topic: 'fact', text: ['ورد هذا البند في أكثر من موضع:'], list: all.map(x => `${b(L(x.f.v))} ${ltr(x.f.l)}${x.f.h ? ` · ${esc(x.f.h)}` : ''}<br><small>${where(x.f)}</small>`), src: all.map(x => x.f.d.r) }; }
    return { topic: 'fact', big: [f.v, f.l + (f.h ? ' · ' + f.h : '')], text: [where(f) + '.', ...(f.d.s && f.d.s.length < 140 && f.d.t !== pageName(f.d.r) ? [esc(f.d.s.replace(/\.$/, '')) + '.'] : [])], list: row.length > 2 && f.h ? [cells(row)] : [], src: [f.d.r] };
  };
  /* «أهم الأرقام»: كروت الأرقام اللي أعلى الصفحة */
  const keyNums = r => { const seen = new Set(), A = FACTS.filter(f => f.d.r === r && !f.h && !f.tot), top = A.filter(f => NUM.test(f.d.rows[f.row][0])); return (top.length > 2 ? top : A).filter(f => { const k = f.v.replace(/\D/g, '').length > 2 ? f.v : f.v + f.l; return !seen.has(k) && seen.add(k); }).slice(0, 8); };
  const has = r => !FACTS.length || keyNums(r).length > 1;
  const NUMQ = /(?:^| )(?:(?:ال)?ارقام|ارقامها|لخص\S*|ملخص|(?:ال)?موشرات)(?= |$)/;
  const numbers = (s, page) => {
    if (!NUMQ.test(s.q) || /تواصل|تليفون|موبايل|هاتف/.test(s.q)) return null;
    const rest = [...keysOf(s.q, s.fac)].filter(t => t[0] !== '#' && !toks('أهم أبرز الأرقام أرقامها لخص لخصلي ملخص المؤشرات الرئيسية صفحة الصفحة أعطني اعرض').includes(t));
    const named = rest.length && Object.keys(PAGE).map(r => [r, part(new Set(rest), new Set(toks(PAGE[r])))]).sort((a, z) => z[1] - a[1])[0];
    if (rest.length && !(named[1] > .8)) return null;
    const r = s.fac.length === 1 ? 'faculty-' + s.fac[0] : named ? named[0] : T('جامعه').test(s.q) || !page || !PAGE[page] && !page.startsWith('faculty-') ? 'home' : page, K = keyNums(r);
    if (!K.length) return null;
    return { topic: 'numbers', text: [`أهم الأرقام في صفحة ${b(pageName(r))}:`], list: K.map(f => `${b(L(f.v))} ${ltr(f.l)}`), src: [r], next: r.startsWith('faculty-') ? NEXT.students(r.slice(8)) : START.slice(0, 3) };
  };

  /* ---------- الموضوعات: [المفتاح، [تعبير، وزن]...، الدالة] ---------- */
  const TOP = [
    ['students', [['طالب|طالبه|طلاب|طلبه|اناث|ذكور|بنات|مقيد\\S*|students?|enrollment|دارسين', 3], ['مستوي|فرقه|بنات|طالبات|وافدين|دراسات (?:ال)?عليا|ماجستير', 2]], students, s => !/(?:^| )الطالب(?= |$)/.test(s.q) || T('كم|كام|عدد').test(s.q)],
    ['programs', [['تخصص\\S*|برنامج|برامج|شعب', 3.2], ['قسم|اقسام', 3], ['ادرس|يدرس|بتدرس|يدرسوا|دراسيه', 1]], programs],
    ['faculties', [['كليات|كليه', .6], ['كام كلي(?:ه|ات)|كم كلي(?:ه|ات)|عدد (?:ال)?كليات|كليات (?:ال)?جامعه|ما هي (?:ال)?كليات|كليات اللي|الكليات (?:ال)?موجوده', 4]], facList],
    ['ratio', [['طالب لكل|طلاب لكل|لكل عضو|لكل دكتور|لكل استاذ|نسبه (?:ال)?طلاب (?:ال)?ي', 9]], s => metric('ratio', s)],
    ['admission', [['متقدم\\S*|مقبول\\S*|مستجد\\S*|اتقبل\\S*|انقبل|قبلت\\S*', 5], ['قبول|تنسيق|تقديم|تقدموا|تقدم ل\\S+|اتقدم\\S*|قدم|قدموا', 3.4], ['مسموح\\S*|مقاعد|طاقه|كوته|quota|admission|applied|accepted', 4]], admission],
    ['dates', [['مواعيد|ميعاد|موعد|امتي|متي|تاريخ|يبدا|يبدء|بينتهي', 3], ['تقديم|تنسيق|قبول|منح|تحويلات', 2.2]], dates, s => T('تقديم|تنسيق|قبول|منح\\S*|تحويل\\S*|نتيجه').test(s.q)],
    ['transfers', [['تحويل\\S*|محول\\S*|حول\\S*|اتحول\\S*|نقل\\S*', 5]], transfers],
    ['grants', [['منحه|منح|تخفيض\\S*|خصم|خصومات|دعم (?:ال)?(?:مالي|طلابي|اجتماعي)|scholarships?', 5], ['مستفيد\\S*|استفاد\\S*|دعم', 4], ['مبلغ|قيمه|جنيه', 1], ['اشقاء|اخوات|ستيم|stem', 2]], grants],
    ['pass', [['نجاح|ناجح\\S*|رسوب|نجحوا|نجح', 6]], passRate],
    ['research', [['scopus|سكوبس|سكوباس|اسكوبس|سكوبوس', 5], ['بحث|ابحاث|بحوث|بحثي\\S*|research|papers?', 3], ['نشر|منشوره|استشهاد\\S*|citations?', 2.4]], research],
    ['ranking', [['تصنيف\\S*|رانك\\S*|ranking\\S*|رانكينج', 4], ['times|the|the impact|impact|qs|scimago|webometrics|edurank|unirank|uniranks|urap|rur|green ?metric|جرين ?متريك|جرين|تايمز|كيو اس', 4], ['ترتيب (?:ال)?جامعه|مركز (?:ال)?جامعه|موقع (?:ال)?جامعه', 4], ['عالمي\\S*|عربي\\S*', .8]], ranking],
    ['aru', [['aru|aaru', 8], ['تصنيف (?:ال)?عربي|اتحاد (?:ال)?جامعات', 9.5], ['محور|محاور', 5], ['ترتيب\\S* (?:ال)?مصري|مستوي مصر|علي مصر|مستهدف\\S*', 4], ['متوسط (?:ال)?جامعات', 4]], aru],
    ['partners', [['اتفاق\\S*|بروتوكول\\S*|شراك\\S*|شريك|شركاء|مذكره|مذكرات|partners?\\S*|agreements?', 5], ['تعاون|متعاون\\S*|تعاقد\\S*', 3], ['جامعات (?:ال)?روسيه|روسيا', 2.5]], partners],
    ['staff', [['هيئه (?:ال)?تدريس|اعضاء (?:ال)?هيئه|اعضاء (?:ال)?تدريس|دكاتره|دكتور|دكتوره|هيئه (?:ال)?معاونه|معاونه|معيد\\S*|مدرس\\S*|استاذ|اساتذه|staff|professors?', 5], ['منتدب\\S*|معار\\S*|معين|معينين|معينون', 3]], hr],
    ['employees', [['موظف\\S*|اداريين|اداريون|جهاز (?:ال)?اداري|employees|عمال|امن', 4.6], ['بيشتغل\\S*|يعمل|عاملين', 1.5], ['اداره (?:ال)?(?:امن|عمال|هندسيه|زراعه|سكن|حسابات|مكتبه|سايقين|سكرتاريه|مشتريات|نقل|قانونيه|it)|مكتبه (?:ال)?مركزيه|علاقات (?:ال)?عامه|رعايه (?:ال)?شباب|شيون (?:ال)?طلاب|موارد (?:ال)?بشريه', 4]], hrAdmin],
    ['moves', [['تعيين\\S*|اتعين\\S*|عينت\\S*|استقال\\S*|انهاء|انتهاء (?:ال)?خدمه|انتهت (?:ال)?خدم\\S*|سابوا', 6]], moves],
    ['activities', [['نشاط|انشطه|فعالي\\S*|رحلات|رحله|activities', 4.4], ['جايزه|جوايز|بطول\\S*|ميدالي\\S*|فاز\\S*|فوز|مسابق\\S*|انجازات|كاراتيه|شطرنج|هواوي|huawei|nasa|ناسا|hackatom|enactus|مشاركه|مشاركات|تايكوندو|ابداع|neutrino', 4.4], ['زياره|زيارات', 2.5], ['كوره|رياضه|رياضي\\S*', 4.4], ['حفل\\S*|معرض|ملتقي|ندوه|مهرجان', 5]], activities],
    ['marketing', [['تسويق|تفاعل\\S*|حسابات (?:ال)?جامعه|سوشيال\\S*|متابع\\S*|فولو\\S*|منشورات|بوست\\S*|لايك\\S*|اعجاب\\S*|social|marketing|followers?', 4.6], ['انستجرام|انستا|انستغرام|instagram|تيك ?توك|tiktok|فيس ?بوك|فيس|facebook', 5], ['مشاهد\\S*|تعليقات|reels?|ريل|ريلز', 2.5]], marketing],
    ['cafes', [['كافيه\\S*|كافتريا\\S*|كافيتريا\\S*|كافتيريا\\S*|كافي|مطعم|مطاعم|ناكل|اكل|قهوه|cafes?|مشروبات|ماكولات|منافذ|منفذ', 5], ['مكتبه|مكتبات|يوتوبيا|infinity|مستلزمات|ادوات|اشتري\\S*', 5]], cafes],
    ['labs', [['معمل|معامل|labs?', 4]], labs],
    ['infra', [['بنيه (?:ال)?تحتيه|تكييف\\S*|مبني|مباني|مصاعد|بادل|ملاعب|باركينج|طريق (?:ال)?خلفي|كاميرات|انشاءات|اضافات|صيانه', 4], ['تكلف\\S*|اتكلف\\S*|تكاليف', 3], ['تطوير', 1.2]], s => { if (TOTAL.test(s.q) && T('تكلف\\S*|تكاليف|اضافات|بكام').test(s.q)) { const mn = v => nf(+(v / 1e6).toFixed(1)), n = sum(INFRA_COST, r => r[1]), q = INFRA_COST.find(r => r[5]); return { topic: 'infra', big: [`${mn(n)} مليون جنيه`, 'إجمالي التكاليف المعلنة لإضافات 2026'], text: ['مجموع بنود إضافات 2026 التي ذكر التقرير تكلفتها:'], bars: INFRA_COST.map(r => [r[4], r[1], mn(r[1])]), cap: 'التكلفة بالمليون جنيه', note: q && `رقم ${q[4].replace(/ ?\*$/, '')} (${q[2]}) ورد في التقرير بصيغة غير واضحة ويحتاج إلى تأكيد. الإجمالي من دونه ${mn(n - q[1])} مليون.`, src: ['before-after', 'infra'] }; } const R = DOCS.filter(d => d.r === 'infra' && /تكلفتها/.test(d.t)).flatMap(d => d.rows), Q = toks(s.q).filter(t => !['مبني', 'اتكلف', 'تكلف', 'تطوير', 'كلي'].includes(t)), h = R.map(r => { const k = new Set(toks(r[0])); return [r, Q.filter(t => k.has(t)).length]; }).filter(x => x[1]).sort((a, z) => z[1] - a[1]); if (h.length && h.length < 3 && T('تكلف\\S*|اتكلف\\S*|بكام|سعر|مبني|تكييف\\S*').test(s.q)) return { topic: 'infra', text: ['من أهم إضافات 2026 وتكلفتها بالجنيه:'], list: h.filter(x => x[1] === h[0][1]).map(x => cells(x[0])), src: ['infra'] }; return inPage('infra', /أهم إضافات/, 'أهم إضافات 2026 وتكلفتها بالجنيه، كما وردت في التقرير:')(s); }],
    ['before-after', [['قبل و ?بعد|قبل (?:ال)?تطوير|بعد (?:ال)?تطوير|فيديو (?:ال)?(?:انجازات|تطوير|بنيه)|انجازات 2026', 12]], () => ({ topic: 'before-after', big: [nf(BA_PAIRS.length), 'مقارنات بالصور قبل وبعد 2026'], text: ['توثق الصفحة أعمال التطوير في الحرم بالفيديو والصور:'], list: BA_PAIRS.map(p => `${b(esc(p[2]))}<br><small>قبل: ${esc(p[3])} · بعد: ${esc(p[4])}</small>`), src: ['before-after', 'infra'] })],
    ['future', [['مستقبل\\S*|توسعات|مبني 21|مبني رقم 21|مشروعات (?:ال)?جديده|مشاريع (?:ال)?جديده|امتداد|بوابه (?:ال)?رييسيه|monument|سور|نصب|تذكاري', 5.5], ['مشروعات|مشاريع|مشروع', 3.2]], s => { const D = DOCS.filter(x => x.r === 'future' && !/المستقبلية/.test(x.t)), w = best(s, D, d => d.t, .5); if (w) return { topic: 'future', lead: w.t, text: [`${b(esc(w.t))}:`], list: w.rows.map(cells), src: ['future'] }; const x = toks(s.q).length > 2 && search(s, { routes: ['future'], min: .5 }); if (x && x.score > .7 && !/المستقبلية/.test(x.lead)) { x.topic = 'future'; return x; } return D.length ? { topic: 'future', text: [`يتضمن التقرير ${b(D.length)} مشروعات مستقبلية، من دون ذكر تكاليف لها:`], list: D.map(d => `${b(esc(d.t))}<br><small>${esc(d.rows[0].join(' · '))}</small>`), src: ['future'] } : null; }],
    ['digital', [['بوابه (?:ال)?(?:طالب|طلاب|طلبه|الكترونيه)|تحول (?:ال)?رقمي|رقمنه|ميكنه|lms|sis|بوابه (?:ال)?طالب|قواعد (?:ال)?بيانات|انفورماتيك|بورتال|portal', 6]], s => { const d = DOCS.find(x => x.r === 'digital' && /قواعد البيانات/.test(x.t)); if (d && T('قواعد (?:ال)?بيانات|قاعده (?:ال)?بيانات').test(s.q)) return { topic: 'digital', text: [`تضم المنظومة ${b(d.rows.length)} قواعد بيانات${d.s ? ` (${esc(d.s)})` : ''}:`], list: d.rows.map(cells), src: ['digital'] }; return inPage('digital', /المسار/, 'مسارا التحول الرقمي وميكنة الجامعة:')(s); }],
    ['qa', [['جوده|معتمده|اعتماد|خطه (?:ال)?استراتيجيه|استراتيجيه|كنترول\\S*|quality', 4.4]], s => { const v = T('معتمد\\S*').test(s.q) ? section('qa', /زيارات الاعتماد/) : T('اعتماد|مشروط').test(s.q) && T('زار\\S*|زيار\\S*|هييه|مشروط').test(s.q) && section('qa', /زيارات الاعتماد/); return v || inPage('qa', /التسلسل/, 'أبرز أعمال مركز ضمان الجودة:')(s); }],
    ['sice', [['sice|مركز (?:ال)?تميز|تميز (?:ال)?علوم', 12], ['براء\\S*|اختراع\\S*', 6.5], ['محاضرات (?:ال)?عامه|محاضره|محاضرات', 3], ['ورش\\S*', 1.5]], s => sice(s)],
    ['annual', [['عميد|وكيل|وكلاء', 9], ['تاسست|تاسيس|اتاسست|انشيت|دفعه|دفعات|خريج\\S*|اتخرج\\S*|تخرجت|سنه (?:ال)?امتياز|امتياز|مده (?:ال)?دراسه', 4.6]], s => (!s.fac.length || s.fac.includes('dent') ? inPage('annual', T('عميد|وكيل\\S*').test(s.q) ? /قيادات/ : /نظرة عامة/, 'من التقرير السنوي لكلية طب الفم والأسنان، وهو تقرير الكلية الوحيد المتاح على الموقع:')(s) : { none: true, topic: 'annual', text: [`لا يتضمن التقرير هذه المعلومة عن ${s.fac.map(fn).join(' و')}. المتاح يخص كلية طب الفم والأسنان، من تقريرها السنوي.`], src: ['annual'] })],
    ['chapters', [['فصول|فصل|محتوي\\S*|اقسام (?:ال)?تقرير|تقارير|فهرس', 3.4]], chapters]
  ].map(t => [t[0], t[1].map(([w, v]) => [T(w), v, w]), t[2], t[3]]);
  const sice = s => {
    const o = { topic: 'sice', src: ['sice'], text: [] }, y5 = sum(SICE_PUB, r => r[1]), y6 = sum(SICE_PUB, r => r[2]);
    if (T('براء\\S*|اختراع\\S*').test(s.q)) { o.big = [nf(SICE_PAT.length), 'براءات اختراع مودعة']; o.text.push(`براءات الاختراع المسجلة لمركز تميز العلوم والابتكار: ${b(SICE_PAT.length)}.`); o.list = SICE_PAT.map(p => `${b(esc(p[0]))}<br><small>${esc(p[1])}${p[2] ? ' · ' + L(p[2]) : ''}</small>`); return o; }
    if (T('محاضر\\S*').test(s.q)) { o.text.push(`نظم المركز أو شارك في ${b(SICE_LECT.length)} محاضرات عامة:`); Object.assign(o, li(SICE_LECT.map(l => `${b(esc(l[1]))}<br><small>${L(l[0])}</small>`), 9)); return o; }
    if (T('اقتباس|استشهاد\\S*').test(s.q)) { o.text.push(`تابع المركز اقتباس ${b(sum(SICE_CIT, r => r[1]))} بحثًا ورسالة لأعضاء هيئة التدريس من يناير حتى أكتوبر 2025:`); o.bars = SICE_CIT.map(r => [r[0], r[1], nf(r[1])]); o.sort = false; return o; }
    if (T('بحث|ابحاث|نشر\\S*|بحوث|scopus|سكوبس').test(s.q)) { o.big = T('scopus|سكوبس|سكوباس').test(s.q) ? [nf(sum(SICE_PUB, r => r[3])), 'بحثًا على Scopus لباحثي المركز في 2025 و2026'] : [nf(y5 + y6), 'بحثًا لباحثي المركز في 2025 و2026']; o.text.push(`نشر باحثو المركز ${b(y5)} بحثًا في 2025 و${b(y6)} في 2026، منها ${b(sum(SICE_PUB, r => r[3]))} على Scopus.`); o.table = { h: ['الباحث', '2025', '2026', 'Scopus'], r: SICE_PUB.map(r => [r[0], r[1], r[2], r[3]]) }; return o; }
    if (T('شرك\\S*|صناع\\S*').test(s.q)) { o.text.push('التعاون مع الشركات والمؤسسات الصناعية:'); o.list = SICE_IND.map(r => `${b(esc(r[0]))} — ${esc(r[1])}`); return o; }
    if (T('مشروع\\S*').test(s.q)) { o.text.push('المشروعات البحثية للمركز:'); o.list = SICE_PROJ.map(r => `${b(esc(r[0]))}<br><small>${esc(r[1])}${r[2] ? ' · ' + esc(r[2]) : ''}</small>`); return o; }
    if (T('ورش\\S*').test(s.q)) { o.text.push('ورش العمل:'); o.list = SICE_WS.map(r => `${b(esc(r[1]))}<br><small>${L(r[0])}</small>`); return o; }
    o.text.push(`مركز تميز العلوم والابتكار (SICE)، ${SICE_PERIOD}:`); o.bars = null; o.table = { h: ['المجال', 'العدد'], r: [['محاضرات عامة', SICE_LECT.length], ['ورش عمل', SICE_WS.length], ['جهات صناعية متعاونة', SICE_IND.length], ['أبحاث 2025 و2026', y5 + y6], ['براءات اختراع', SICE_PAT.length]] }; return o;
  };

  /* حاجات بتتسأل كتير ومش في التقرير: نقولها بوضوح بدل ما نرد بأقرب رقم */
  const GAPS = [
    ['رابط|لينك|link|اونلاين|online', 'روابط التقديم أو الخدمات', null], ['فين مكتب\\S*|مكتبه فين|مكتب \\S+ فين|ساعات مكتبيه', 'أماكن مكاتب أعضاء هيئة التدريس', null],
    ['ميزانيه|موازنه|ايرادات|ارباح|خساير|دخل (?:ال)?جامعه', 'الميزانية أو الإيرادات', null], ['توظيف|نسبه (?:ال)?توظيف|فرص (?:ال)?عمل', 'توظيف الخريجين', null],
    ['بكام|تمن|سعر\\S*|اسعار|تكلف\\S*|بفلوس|مجاني\\S*|ببلاش|اشتراك', 'هذه التكلفة أو السعر', null], ['مصروفات|مصاريف|مصروف|رسوم|قسط|اقساط|fees|tuition', 'المصروفات الدراسية أو الأسعار', ['grants', 'كم إجمالي المنح والتخفيضات؟']],
    ['حد (?:ال)?ادني|حد ادني|مجموع|تنسيق كام|بتقبل من كام|درجات (?:ال)?قبول|نسبه (?:ال)?قبول في (?:ال)?ثانويه', 'الحد الأدنى للقبول', ['admission', 'كم عدد المتقدمين والمقبولين؟']],
    ['تليفون\\S*|تلفون\\S*|موبايل|هاتف|ارقام (?:ال)?تواصل|رقم (?:ال)?جامعه|واتس\\S*|ايميل|بريد|email|phone', 'بيانات الاتصال', null], ['مرتب\\S*|راتب|رواتب|اجور|مرتبات|salary|salaries', 'المرتبات أو الأجور', ['hr', 'كم عدد أعضاء هيئة التدريس؟']],
    ['جدول (?:ال)?(?:امتحان\\S*|محاضرات)|جداول|امتحان\\S*|نتيجه (?:ال)?ترم|نتيجتي|درجاتي|كنترول (?:ال)?نتيجه', 'جداول الامتحانات أو نتائج الطلاب', null], ['طقس|جو|حراره|درجه (?:ال)?حراره|مطر|weather', 'هذا الموضوع', null],
    ['اتوبيس\\S*|باصات?|مواصلات|خطوط (?:ال)?سير', 'خطوط المواصلات', null], ['وظايف|وظيفه|شغل|تدريب صيفي متاح|jobs?', 'الوظائف المتاحة', null], ['سكن (?:ال)?طلاب\\S*|ايجار|سعر (?:ال)?سكن|غرف', 'تفاصيل الإقامة في السكن الجامعي', null]
  ].map(g => [T(g[0]), g[1], g[2]]);
  const OTHER = T('جامعه (?:ال)?(?:قاهره|عين شمس|اسكندريه|منصوره|امريكيه|المانيه|بريطانيه|فرنسيه|حلوان|مستقبل|اكتوبر|6 اكتوبر|بدر|فاروس|اسيوط|زقازيق|طنطا|نهضه|جلاله|علمين|زويل|نيل|اهرام الكنديه|حديثه|ازهر|بنها|سوهاج|هارفارد|دلتا|كفر الشيخ|شروق|عاصمه)|guc|auc|msa|must|bue');
  const NOFAC = T('كليه (?:ال)?(?:طب(?! (?:ال)?(?:فم|اسنان|سنان))|حقوق|اعلام|تمريض|علاج (?:ال)?طبيعي|طب (?:ال)?بيطري|زراعه|علوم|اداب|تربيه|سياحه|اثار|بيطري)|طب بشري|علاج طبيعي|تمريض|كليه (?:ال)?طب');

  [...TOP.flatMap(t => t[1].map(x => x[2])), ...Object.values(FAL), ...PAL.map(p => p[3])].forEach(w => addVoc(letters(w).replace(/\(\?[:!][^)]*\)|\\S\*|[()?\[\]]/g, ' ').replace(/\|/g, ' '), 3));
  addVoc('كام عدد كلية كليات جامعة الجامعة أعلى أقل أكبر أكثر أكتر مقارنة قارن بين العام السنة الماضي السابق الحالي ايه عايز عاوز ازاي مستوى فرقة أولى ثانية ثالثة رابعة خامسة تانية تالتة تاني تالت ثاني ثالث رابع خامس أول حسابات عددهم عندهم نسبة إجمالي إيه مين فين امتى', 3);

  const NEXT = {
    students: k => k ? [`كم عدد أعضاء هيئة التدريس في ${fn(k)}؟`, `ما تخصصات ${fn(k)}؟`, `قارن ${fn(k)} بالعام الماضي`] : ['أي كلية بها أكبر عدد من الطلاب؟', 'كم عدد طلاب المستوى الأول؟', 'أي كلية زاد عدد طلابها أكثر؟'],
    programs: k => k ? [`كم عدد طلاب ${fn(k)}؟`, `ما أكبر تخصص في ${fn(k)}؟`] : ['ما أكبر تخصص في الجامعة؟'], profile: k => k ? [`ما تخصصات ${fn(k)}؟`, `ما جوائز ${fn(k)}؟`, `كم مقبولًا في ${fn(k)}؟`] : [],
    admission: () => ['أي كلية استقبلت أكبر عدد من المقبولين؟', 'ما نسبة القبول؟', 'ما مواعيد التنسيق؟'], grants: () => ['ما أنواع المنح؟', 'أي كلية حصلت على أعلى قيمة منح؟'], scopus: () => ['ما أعلى الأبحاث استشهادًا؟', 'قارن أبحاث الصيدلة والهندسة'],
    ranking: () => ['ما ترتيب الجامعة في THE؟', 'ما درجة الجامعة في التصنيف العربي؟'], aru: () => ['ما محاور التصنيف العربي؟', 'ما الترتيب المصري للجامعة؟', 'ما المستهدف للإصدار القادم؟'], partners: () => ['ما الاتفاقيات الدولية؟', 'ما أحدث الاتفاقيات؟'], staff: () => ['أي كلية بها أكبر هيئة تدريس؟', 'كم عدد المعيدين؟', 'كم عدد الموظفين الإداريين؟'],
    activities: () => ['ما أبرز الجوائز؟', 'أي شهر كان الأكثر نشاطًا؟'], marketing: () => ['كم عدد متابعي فيسبوك؟', 'ما أعلى منشور في الإعجابات؟'], infra: () => ['ما المشروعات المستقبلية؟', 'كم عدد معامل الذكاء الاصطناعي؟']
  };
  const ALIAS = { applied: 'admission', admitted: 'admission', accept: 'admission', quota: 'admission', fill: 'admission', dates: 'admission', transfers: 'admission', assist: 'staff', ratio: 'staff', employees: 'staff', moves: 'staff', pubs: 'scopus', labs: 'infra', future: 'infra', acts: 'activities', faculties: 'students', pass: 'students' };
  const START = ['كم عدد الطلاب في الجامعة؟', 'ما ترتيب الجامعة عالميًا؟', 'قارن بين الصيدلة والهندسة', 'كم إجمالي المنح والتخفيضات؟', 'ما أحدث الاتفاقيات؟', 'ما أبرز جوائز الطلاب؟'];

  // أسئلة عن استخدام الموقع نفسه: [النمط، الرد، أزرار الجولة (tour.js)]
  const HOW = [
    [/(?:اشرح|شرح|فهمني|عرفني|وضح)\S*.*(?:الصفحه|صفحه)(?: دي| هذه)?$/, 'يمكنني أن أشرح لك أجزاء هذه الصفحة واحدًا بعد الآخر.', [['page', 'اشرح لي هذه الصفحة'], ['hub', 'دليلك إلى الموقع']]],
    [/(?:^| )(?:ال)?جوله(?: |$)|(?:عرفني|اشرح|شرح|فهمني|علمني|اتعلم|اتعرف|استخدم|استعمل|استخدام|اتعامل|اتصفح)\S*.*(?:الموقع|السايت|الدليل)$|دليل (?:ال)?استخدام|مستخدم جديد|اول مره (?:ادخل|هنا|استخدم)/, 'يسعدني ذلك. أصطحبك في جولة على أقسام الموقع، أو أشرح لك الصفحة التي تختارها.', [['tour', 'ابدأ الجولة'], ['hub', 'دليلك إلى الموقع']]],
    [/(?:احمل|تحميل|انزل|تنزيل|احفظ|حفظ|اطبع|طباعه).*(?:pdf|الصفحه|صفحه|التقرير|الملف)|^pdf$/, 'اضغط «تحميل PDF» أعلى الصفحة لحفظها كاملة. ولتحميل الملفات الأصلية اضغط «ملفات الصفحة» بجواره.', [['stop', 'أرني مكانهما', 'rep']]],
    [/(?:ازاي|كيف|طريقه).*(?:ا?قارن|المقارنه|مقارنه).*(?:سنتين|عامين|سنين|سنوات)/, 'افتح صفحة أي كلية، ثم اضغط «المقارنة بين العامين» أعلى تبويب الطلاب.', [['stop', 'أرني ذلك', 'fac']]],
    [/(?:ازاي|كيف|طريقه).*(?:ابحث|ادور|البحث في (?:ال)?(?:موقع|دليل|سايت))/, 'اكتب ما تبحث عنه في مربع البحث بالصفحة الرئيسية، أو افتح البحث من أعلى أي صفحة. ويمكنك أيضًا أن تسألني هنا مباشرة.', [['stop', 'أرني مكان البحث', 'find']]],
    [/(?:فين|اين|ازاي|كيف|اجيب|افتح).*(?:الملفات|ملفات|المصادر|مصادر)/, 'لكل صفحة ملفاتها الأصلية: اضغط «ملفات الصفحة» أعلاها لفتحها أو تحميلها.', [['stop', 'أرني مكانها', 'rep']]],
    [/(?:اغير|تغيير|نسيت|استعاده).*(?:كلمه (?:ال)?(?:مرور|سر)|باسورد)/, 'يغيّر مدير الموقع كلمة المرور أو يستعيدها. تواصل معه لطلب ذلك.', null]
  ];
  const small = s => {
    const q = s.q0, few = q.split(' ').length <= 5;
    const how = q.split(' ').length <= 9 && HOW.find(h => h[0].test(q)); if (how) return { topic: 'how', text: [how[1]], act: how[2], next: [] };
    if (few && T('السلام عليكم|سلام عليكم|اهلا|مرحبا|هاي|هلا|صباح (?:ال)?\\S+|مساء (?:ال)?\\S+|hello|hi|ازيك|عامل ايه').test(q)) return { topic: 'hi', text: ['أهلًا بك. أنا <bdi>Eeru</bdi>، مساعد التقرير السنوي للجامعة. اسألني عن أي رقم أو معلومة وردت فيه.'], next: START.slice(0, 4) };
    if (few && T('شكرا|متشكر\\S*|تسلم|thanks?|جزاك (?:ال)?له|تمام|ممتاز').test(q)) return { topic: 'hi', text: ['على الرحب والسعة. هل تريد معلومة أخرى؟'], next: START.slice(1, 4) };
    if (T('eeru|ايرو|انت مين|مين انت|من انت|اسمك|انت ايه|بتعمل ايه|تقدر تعمل|تساعدني|مساعده|help|اسالك|ممكن اسال').test(q) && few) return { topic: 'hi', text: ['أنا <bdi>Eeru</bdi>، أجيب من بيانات التقرير السنوي المنشورة على هذا الموقع فقط: الطلاب والقبول والمنح والأبحاث والتصنيفات والاتفاقيات والموارد البشرية والأنشطة وغيرها.', 'ومع كل إجابة رابط الصفحة التي جاءت منها.'], next: START };
    return null;
  };
  const none = (s, what) => ({ topic: 'none', none: true, text: [what ? `لا يتضمن التقرير معلومات عن ${what}.` : 'لم أجد إجابة عن هذا السؤال في بيانات التقرير، ولن أخمّن رقمًا غير وارد فيه.', what ? null : 'جرّب صياغة أخرى، أو اذكر اسم الكلية أو الموضوع.'].filter(Boolean), next: START.slice(0, 4) });

  /* ---------- الإجابة · ctx: {topic, s} من السؤال السابق ---------- */
  const ask = (raw, ctx, page) => {
    const two = String(raw).split(/[؟?!\n]+/).map(x => x.trim()).filter(x => x.length > 7);
    const m = two.length === 2 ? [0, two[0], two[1]] : norm(raw).match(/^(.{8,}?) و ?((?:مين|من هو|كم|كام|ايه|ما |متي|امتي|انهي|اي ).{4,})$/);
    if (m) { const x = ask1(m[1], ctx, page), y = !x.none && x.id && ask1(m[2], { topic: x.id, s: x.s, keep: x.keep }, page); if (y && !y.none && y.id) { x.also = y; x.next = y.next; x.src = [...new Set([...(x.src || []), ...(y.src || [])])]; y.src = null; return x; } }
    return ask1(raw, ctx, page);
  };
  const plainOf = o => [...(o.big || []), ...o.text, ...(o.bars || []).map(r => r[2]), ...(o.table ? o.table.r.map(r => r.join(' ')) : []), ...(o.list || [])].join(' ').replace(/<[^>]+>/g, ' ');
  const says = (o, v) => plainOf(o).split(/[^\d.,%−+]+/).some(x => x.replace(/[−+,]|\.$/g, '') === v.replace(/[−+,]| .*/g, ''));
  const ask1 = (raw, ctx, page) => {
    const o = core(raw, ctx, page); if (/^(?:how|hi|numbers|place)$/.test(o.topic) || !o.s) return o;
    const s = parse(String(raw).slice(0, 300)), uni = T('جامعه').test(s.q); if (s.fac.length > 1 || WHO.test(s.q) || T('متي|امتي|تاريخ|موعد|مواعيد').test(s.q)) return o;
    const x = fact(s, uni && page && page.startsWith('faculty-') ? null : page); if (!x) return o;
    const lt = norm(x.f.l + ' ' + x.f.h + ' ' + x.f.d.t); if (['max', 'min', 'cmp', 'grow', 'list'].some(k => s.op[k] && !OP[k].test(lt))) return o;
    const same = (o.src || []).includes(x.f.d.r), small = +x.f.v.replace(/[^\d.]/g, '') < 32;
    if (says(o, x.f.v) && (!small || same || (o.big && String(o.big[0]) === x.f.v))) return o;
    if (o.topic === 'search' && !x.here && x.n < 2) return o;
    if (!o.none && o.topic !== 'search') { /* الرد الأصلي بيفضل، إلا لو السؤال مسمّي بندًا أو عمودًا مش مذكور فيه */
      if (!x.here && (x.ties.length || x.n < 2)) return o;
      const said = keysOf(plainOf(o) + ' ' + (o.bars || []).map(r => r[0]).join(' ') + ' ' + (o.table ? o.table.h.join(' ') : ''));
      const news = [...keysOf(s.q, s.fac)].filter(t => !said.has(t)), textOnly = !o.big && !o.bars && !o.table;
      if (o.topic === 'transfers' ? !news.some(t => x.f.H.has(t)) : !news.some(t => x.f.L.has(t) || x.f.H.has(t)) && !(textOnly && x.n > 1 && T('كم|كام|عدد').test(s.q) && !T('تكلف\\S*|بكام|سعر').test(s.q))) return o;
    }
    return { ...factOut(x), s, id: 'fact', keep: '', next: [`ما أهم الأرقام في صفحة ${pageName(x.f.d.r)}؟`, ...START.slice(0, 2)] };
  };
  /* جوه صفحة كلية، السؤال اللي مايسميش كلية ولا الجامعة كلها يبقى عن الكلية دي */
  const LOCAL = /^(?:students|programs|admission|transfers|grants|research|staff|ratio|moves|pass)$/;
  const core = (raw, ctx, page) => {
    const s = parse(String(raw).slice(0, 300)); if (!s.q) return none(s);
    if (!s.fac.length && page && page.startsWith('faculty-') && /كليه (?:دي|هذه)|هذه (?:ال)?كليه|(?:^| )هنا(?= |$)/.test(s.q)) s.fac = [page.slice(8)];
    const hi = small(s); if (hi) return { ...hi, s };
    let sc = TOP.map(t => [t, sum(t[1], ([rx, w]) => rx.test(s.q) ? w : 0)]).filter(x => x[1] > 0 && (!x[0][3] || x[0][3](s))).sort((a, z) => z[1] - a[1]);
    const nums = numbers(s, page); if (nums) return { ...nums, s };
    if (page === 'sice' && T('مركز').test(s.q) && !T('ترتيب|جامعه').test(s.q)) sc.unshift([TOP.find(t => t[0] === 'sice'), 12]);
    const words = s.q.split(' ').length, link = T('طيب|طب|كمان|بالنسبه|يعني').test(s.q) || /^و\S/.test(s.q), pron = /(?:^| )(?:عددهم|فيها|بها|منهم|عندهم|عندها|بتاعتها|طلابها|تخصصاتها|ابحاثها)(?= |$)/.test(s.q);
    if (ctx && ctx.s) {
      const strong = sc.length && sc[0][1] >= 2;
      if (!strong && words <= 7 && (s.fac.length || s.prog || s.y || s.y1.length || s.lv != null || s.girls || s.intl || link || s.op.max || s.op.min || s.op.grow || /(?:ها|هم)(?= |$)/.test(s.q))) {
        const t = TOP.find(t => t[0] === ctx.topic); if (t) { sc = [[t, 9]]; if (!s.fac.length && !s.prog && !s.op.max && !s.op.min) { s.fac = ctx.s.fac; s.prog = ctx.s.prog; if (s.lv == null) s.lv = ctx.s.lv; ['girls', 'boys', 'intl', 'pg'].forEach(k => { s[k] = s[k] || ctx.s[k]; }); s.q = (s.q + ' ' + ctx.s.q.replace(/20\d\d/g, ' ')).trim(); } else s.q = (s.q + ' ' + ctx.keep).trim(); }
      } else if (strong && !s.fac.length && !s.prog && !s.op.max && !s.op.min && !T('جامعه|كلها|كليه|كليات').test(s.q) && (pron || (words <= 5 && link && sc.some(x => x[0][0] === ctx.topic)))) { s.fac = ctx.s.fac; s.prog = ctx.s.prog; }
    }
    if (page && page.startsWith('faculty-') && F[page.slice(8)] && !s.fac.length && !s.prog && !['max', 'min', 'cmp'].some(k => s.op[k]) && !T('جامعه|كليات|كلها').test(s.q) && sc.length && (LOCAL.test(sc[0][0][0]) || /(?:^| )\S{0,2}كليه(?= |$)/.test(s.q))) s.fac = [page.slice(8)];
    const gap = GAPS.find(g => g[0].test(s.q) && !(s.prog && /رسوم/.test(s.q))), real = sc.length && sc[0][1] >= 4.4;
    const free = /التكلفة/.test(gap && gap[1]) ? sc[0] && /^(?:grants|infra|labs)$/.test(sc[0][0][0]) : real && gap && !/المصروفات|الحد الأدنى|الاتصال|المرتبات|الميزانية|توظيف|روابط|مكاتب/.test(gap[1]);
    if (gap && !free) { const n = none(s, gap[1]); if (gap[2]) { n.src = [gap[2][0]]; n.next = [gap[2][1], ...START.slice(0, 2)]; } return { ...n, s }; }
    if (NOFAC.test(s.q) && !s.fac.length) { const f = facList(); f.text.unshift('لا تضم كليات الجامعة الواردة في التقرير هذه الكلية.'); return { ...f, s, next: START.slice(0, 3) }; }
    if (OTHER.test(s.q) && !(sc[0] && /partners|activities|sice/.test(sc[0][0][0]))) { const x = !T('كم|كام|عدد|ترتيب|مركز|نسبه').test(s.q) && search(s, { min: .85 }); return { ...(x || none(s, 'جامعات أخرى، فهو يخص الجامعة المصرية الروسية')), s }; }
    const done = (o, id) => { const a = ALIAS[o.topic] || o.topic, k = s.fac.length === 1 ? s.fac[0] : s.prog ? s.prog.k : null; o.next = o.next || (NEXT[a] ? NEXT[a](k) : START.slice(0, 3)); o.next = o.next.filter(n => norm(n) !== norm(raw)).slice(0, 3); o.s = s; o.id = id; o.keep = s.rest.replace(/\d{2,4}(?:\/\d{2,4})?|(?:ال)?سنه (?:اللي )?(?:ال)?(?:فاتت|دي|ماضيه)|(?:^| )(?:في|كام|كم)(?= |$)/g, ' ').replace(/\s+/g, ' ').trim(); return o; };
    if (T('فين|اين|مكان|عنوان|موقع').test(s.q) && T('جامعه').test(s.q) && toks(s.q).filter(t => !['فين', 'اين', 'مكان', 'عنوان', 'تقع', 'موقع', 'بالظبط'].includes(t)).length === 0) return { topic: 'place', text: [`تقع الجامعة المصرية الروسية في ${b('مدينة بدر')}.`], src: ['home'], s, next: START.slice(0, 3) };
    if (T('تاسست|تاسيس|اتاسست|انشيت|افتتحت').test(s.q) && T('جامعه').test(s.q) && !s.fac.length) return { ...none(s, 'تاريخ تأسيس الجامعة، والمذكور فيه تاريخ تأسيس كلية طب الفم والأسنان'), next: ['متى تأسست كلية طب الأسنان؟', ...START.slice(0, 2)], s };
    if (T('رييس (?:ال)?جامعه').test(s.q)) return { ...none(s, 'اسم رئيس الجامعة'), s };
    const role = T('رييس|مدير|مشرف|من اعد|الذي اعد|اللي عمل (?:ال)?تحليل|معد').test(s.q);
    if (WHO.test(s.q) && (role || !(sc[0] && sc[0][1] >= 3)) && !(sc[0] && sc[0][0][0] === 'annual')) { const x = who(s); if (x) return done(x, 'search'); if (T('مين|من هو|من هي|من الذي|رييس|مدير').test(s.q) && !T('اعلي|اكتر|اكثر|اكبر|انت').test(s.q)) return { ...none(s, 'هذا الاسم أو المنصب'), s }; }
    if (s.prog && !(sc[0] && sc[0][1] >= 3)) return done(students(s), 'students');
    for (const [t, v] of sc) {
      if (v < 1) break; if (t[0] === 'faculties' && v < 4) continue;
      const o = t[2](s); if (o && o.text) { /* كلام كتير في السؤال ومش مفهوم؟ نراجع البحث النصي الأول */
        const free = toks(s.q).filter(x => !known2(x)); if (v < 3 && free.length) { const x = search(s, { min: .75 }); if (x) return done(x, 'search'); if (free.length > 1) continue; }
        return done(o, t[0]); }
    }
    if (s.fac.length === 1 && !toks(s.rest).length) return done(profile(s.fac[0]), 'profile');
    const x = search(s); if (x) return done(x, 'search');
    if (s.prog) return done(students(s), 'students');
    if (s.fac.length === 1 && toks(s.q).length <= 3) return done(profile(s.fac[0]), 'profile');
    if (s.fac.length > 1 && (s.op.cmp || toks(s.q).length <= 5)) { const ks = s.fac.slice(0, 3); return done({ topic: 'profile', text: [`مقارنة بين ${ks.map(k => b(fn(k))).join(' و')}:`], table: { h: ['المؤشر', ...ks.map(k => F[k])], r: ['students', 'admitted', 'staff', 'assist', 'scopus', 'grants'].map(i => [M[i].t, ...ks.map(k => vtx(M[i], M[i].get(k, 'cur')))]) }, src: ks.map(k => 'faculty-' + k) }, 'profile'); }
    return { ...none(s), s };
  };
  const STEMV = new Set(); const known2 = t => { if (!STEMV.size) VOC.forEach((w, v) => { if (w > 2) STEMV.add(stem(v)); }); return STEMV.has(t) || /^\d/.test(t); };
  return { ask, load, start: START, pageName, norm, has };
})();
