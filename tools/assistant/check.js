/* اختبار المساعد Eeru من غير متصفح: كل قيمة متوقعة محسوبة من ملفات data/ نفسها
 * التشغيل: node tools/assistant/check.js  (وبيشتغل مع npm run check) */
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '../..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const data = JSON.parse(rd('tools/protected.json')).filter(f => f.startsWith('data/'));
const c = vm.createContext({ console }); vm.runInContext('var window=globalThis;', c);
vm.runInContext([...data.map(rd), rd('assets/js/assistant-kb.js')].join('\n;\n') + `
;this.D={FAC,ENR,ENR_PREV,ADM,ADM_KEYS,GR_FAC,GR_TYPE,HR_FAC,HR_DEPT,SC,PARTNERS,MKT_FOL,MKT,CAFES,CAFE_SHOPS,ARU_YRS,RANKS,ACT_STAT,SICE_PAT,INFRA_COST,enrUG,enrPG,enrRow};`, c);
const { D } = c, A = c.ERU_ASK, nf = n => n.toLocaleString('en-US'), sum = (a, f) => a.reduce((t, x) => t + f(x), 0);
const tot = (k, e = D.ENR) => D.enrUG(e[k]) + D.enrPG(e[k]), all = e => sum(D.FAC, f => tot(f[0], e)), ad = k => D.ADM[D.ADM_KEYS.indexOf(k)], hr = n => D.HR_FAC.find(r => r[0] === n)[1];
const plain = o => [...(o.big || []), ...o.text, ...(o.bars || []).map(r => r[0] + ' ' + r[2]), ...(o.table ? o.table.r.map(r => r.join(' ')) : []), ...(o.list || [])].join(' ').replace(/<[^>]+>/g, '') + (o.also ? plain(o.also) : '');
let bad = 0, n = 0; const t = (q, ...must) => { n++; let ctx = null, o; for (const x of [].concat(q)) { o = A.ask(x, ctx); ctx = o.id ? { topic: o.id, s: o.s, keep: o.keep } : ctx; } const p = plain(o), miss = must[0] === null ? (o.none ? [] : ['none']) : must.filter(m => !p.includes(typeof m === 'number' ? nf(m) : m)); if (miss.length || (must[0] !== null && o.none)) { bad++; console.error(`✗ ${[].concat(q).join(' ← ')}\n   ناقص: ${miss.join('، ')}\n   الرد: ${p.slice(0, 160)}`); } };

t('كام طالب في الجامعة؟', all(D.ENR), all(D.ENR_PREV)); t('عدد الطلاب السنة اللي فاتت', all(D.ENR_PREV));
D.FAC.forEach(f => { t(`كم عدد طلاب كلية ${f[1]}؟`, tot(f[0])); t(`كام مقبول في ${f[1]}`, ad(f[0])[3] + ad(f[0])[4]); t(`كم عدد أعضاء هيئة التدريس في كلية ${f[1]}؟`, String(hr(f[1])[3])); t(`كم عضو هيئة معاونة في ${f[1]}`, String(hr(f[1])[6])); t(`قيمة منح كلية ${f[1]}`, D.GR_FAC[D.ADM_KEYS.indexOf(f[0])][1]); t(`كلية ${f[1]}`, tot(f[0])); });
t('كام واحد في علوم البيانات', D.enrRow(D.ENR.ai.rows.find(r => r[0].includes('علوم البيانات')))); t(['كام طالب في الصيدلة', 'طيب والهندسة؟'], tot('eng')); t(['كم عدد المقبولين في الألسن؟', 'والصيدلة؟'], ad('pharmacy')[3] + ad('pharmacy')[4]);
t('اجمالي المنح كام جنيه', sum(D.GR_TYPE, r => r[2])); t('كم بحثًا على سكوبس في 2026', sum(D.SC, r => r[2])); t('كام موظف في الجامعة', sum(D.HR_DEPT, r => r[1])); t('عدد الموظفين في إدارة الأمن', String(D.HR_DEPT.find(r => r[0].includes('الأمن'))[1]));
t('كام اتفاقية عندنا', String(D.PARTNERS.length)); t('متابعين الفيس بوك', D.MKT_FOL.fb); t('كام كافيه في الجامعة', String(D.CAFES.length)); t('درجة الجامعة في التصنيف العربي', D.ARU_YRS.at(-1)[6].toFixed(2)); t('الترتيب المصري في ARU', String(D.ARU_YRS.at(-1)[5])); t('كام نشاط طلابي', String(D.ACT_STAT.total)); t('براءات الاختراع', String(D.SICE_PAT.length)); t('عدد الطلبه في الهندسهه', tot('eng'));
['كام المصاريف؟', 'رقم تليفون الجامعة', 'مرتبات الدكاترة', 'عدد طلاب جامعة القاهرة', 'مين رئيس الجامعة', 'كم عدد سكان مصر', 'اكتب لي قصيدة', 'الحد الأدنى للقبول', 'جدول الامتحانات'].forEach(q => t(q, null));
t('ايه اللي اتغير في الجامعة قبل وبعد 2026', 'مبنى كلية الصيدلة المجدد', 'ملاعب البادل'); t('مين Eeru', 'Eeru'); t('اسمك ايه', 'Eeru');
t('ازاي استخدم الموقع', 'جولة'); t('اشرحلي الصفحة دي', 'أجزاء هذه الصفحة'); t('عايز جولة في الموقع', 'جولة'); t('ازاي احمل الصفحة pdf', 'تحميل PDF'); t('ازاي اقارن بين السنتين', 'المقارنة بين العامين'); t('فين الملفات الأصلية', 'ملفات الصفحة'); t('كيف أبحث في الموقع؟', 'مربع البحث'); t('نسيت الباسورد', 'مدير الموقع');
/* جوه صفحة كلية: السؤال من غير اسم كلية يبقى عنها، و«الجامعة» و«أي كلية» يفضلوا على الجامعة كلها */
const at = (page, q, ...must) => { n++; const o = A.ask(q, null, page), p = plain(o), miss = must.map(x => typeof x === 'number' ? nf(x) : x).filter(x => !p.includes(x)); if (miss.length) { bad++; console.log(`✗ [${page}] ${q}\n   ناقص: ${miss.join('، ')}\n   الرد: ${p.slice(0, 200)}`); } };
D.FAC.forEach(f => { const p = 'faculty-' + f[0]; at(p, 'كام طالب؟', tot(f[0])); at(p, 'كم عدد المقبولين؟', ad(f[0])[3] + ad(f[0])[4]); at(p, 'كم عدد أعضاء هيئة التدريس؟', String(hr(f[1])[3])); at(p, 'كم عدد الطلاب في الجامعة؟', all(D.ENR)); });
t('ما إجمالي تكلفة إضافات 2026', (sum(D.INFRA_COST, r => r[1]) / 1e6).toFixed(1)); t('ما إجمالي تكلفة إضافات 2026', 'مبنى الصيدلة (ب)');
/* دليل الأرقام على صفحات تجريبية: صف وعمود، والرد الأصلي مايتغيرش لو كان كافي */
A.load([{ r: 'hr', t: 'الموارد البشرية', s: '', rows: [['460', 'عضو هيئة تدريس'], ['799', 'موظف في 29 إدارة']] }, { r: 'marketing', t: 'التوزيع الشهري', s: 'عدد المنشورات', rows: [['مايو', 'إنستجرام: 5', 'تيك توك: 3', 'الإجمالي: 8'], ['يونيو', 'إنستجرام: 6', 'تيك توك: 1', 'الإجمالي: 7']] }, { r: 'infra', t: 'موقف الزراعة', s: '', rows: [['3,000', 'متر طولي من السور الشجري حول الجامعة']] }]);
at('marketing', 'كم مايو إنستجرام؟', '5', 'مايو'); at('marketing', 'كم الإجمالي في يونيو؟', '7'); at('home', 'كام متر من السور الشجري', '3,000'); at('hr', 'ما أهم الأرقام في هذه الصفحة؟', '460', '799'); at('hr', 'كم عدد أعضاء هيئة التدريس في كلية الهندسة؟', String(hr('الهندسة')[3]));
A.load([]);
/* كل سؤال مقترح لازم يكون له إجابة (اللي معتمد على نصوص الصفحات بيتجرب في المتصفح) */
const kb = rd('assets/js/assistant-kb.js'), ui = rd('assets/js/assistant.js'), need = /أهم الأرقام|تكلفة تطوير مبنى|الخطة الاستراتيجية|قواعد البيانات|المشروعات المستقبلية|كلية طب الأسنان\؟/;
const chips = [...(kb.match(/const NEXT = \{[\s\S]*?\n  \};/)[0] + kb.match(/const START = .*/)[0] + ui.match(/const P = \{.*/)[0] + ui.match(/return n \? .*/)[0]).matchAll(/['`]([^'`]*؟)['`]/g)].map(m => m[1].replace(/\$\{[^}]*\}/g, 'كلية الهندسة'));
[...new Set(chips)].filter(q => !need.test(q)).forEach(q => t(q));
console.log(bad ? `المساعد: ${bad} من ${n} فشلت` : `المساعد: ${n} سؤالًا سليمة`); process.exit(bad ? 1 : 0);
