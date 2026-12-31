/* ==========================================================================
 * tour.js — Eeru المرشد: جولة تعريفية، وشرح لكل صفحة، و«دليلك إلى الموقع»
 *
 *   TOUR   محطات الجولة. كل خطوة: [الصفحة، الهدف، العنوان، الشرح، {خيارات}]
 *   PAGES  شرح كل صفحة تقرير: [الاسم، الوصف، [[الهدف، الشرح]، …]]
 * الهدف: selector (أو كذا واحد مفصولين بـ | والأول الظاهر هو اللي بيتاخد)، أو h:بداية عنوان الكارت.
 * الخيارات: ask/ok تجربة يعملها الزائر بنفسه · in/out قبل الخطوة وبعدها · wide للشاشات الكبيرة بس.
 * الشرح من غير أرقام عن قصد، علشان ما يقدمش لما البيانات تتغير.
 * التقدم محفوظ في متصفح الزائر لكل حساب (eru-tour:<id>).
 * لو غيّرت عنوان كارت أو selector، عدّله هنا كمان: الخطوة اللي هدفها مش موجود بتتعدّى، وبيظهر في الـ console «tour: missing».
 * ========================================================================== */
window.ERU_TOUR = (() => {
  'use strict';
  if (!window.ERU_PAGES || document.querySelector('.tr')) return null;
  if (!document.querySelector('link[href*="tour.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'assets/css/tour.css'; document.head.append(l); }
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), HR = document.documentElement.classList, B = document.body.classList;
  const E = window.ERU_EERU || {}, me = (window.ERU_AUTH && window.ERU_AUTH.user) || {}, admin = !!(window.ERU_AUTH && window.ERU_AUTH.isAdmin);
  const $ = s => document.querySelector(s), click = s => { const e = $(s); if (e) e.click(); };
  const seen = e => e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const phone = () => !seen($('.mainnav'));
  const menu = o => { const c = phone() ? 'menu' : 'mega'; if (B.contains(c + '-open') !== o) click(`.hdr [data-act=${c}]`); };
  const files = o => { if (B.contains('files-open') !== o) click(o ? '.ph [data-act=files]' : '[data-act=files-close]'); };
  const type = v => { const i = $('#main [data-search]'); if (i) { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); } };

  /* ---------- محطات الجولة ---------- */
  const TOUR = [
    ['home', 'الرئيسية والتنقل', [
      ['home', '.mainnav|.bnav|.menubtn', 'القائمة الرئيسية', 'أربعة أقسام تصل منها إلى كل محتوى الدليل: الرئيسية، والكليات، والبحث العلمي وتصنيفات الجامعة، وتقارير الجامعة.'],
      ['home', '.mega|.mnav', 'قائمة التقارير', () => phone() ? 'يفتح زر القائمة أعلى الشاشة كل الأقسام، ومنه تصل إلى التقارير والبحث ودليل الاستخدام.' : 'تفتح «تقارير الجامعة» هذه القائمة، ومع كل تقرير سطر يلخّص محتواه.', { in: () => menu(true), out: () => menu(false) }],
      ['home', '#main .stats', 'أبرز الأرقام', 'نظرة سريعة على حجم الجامعة: الكليات، والطلاب المقيدون، والأبحاث المنشورة، ومنافذ الخدمات داخل الحرم.'],
      ['home', '#main .dash', 'لوحة الأداء والمؤشرات', () => `رسوم بيانية تقارن بين الكليات في مؤشرات التقرير. ${matchMedia('(hover:hover)').matches ? 'مرّر المؤشر فوق' : 'اضغط على'} أي جزء من الرسم لتظهر قيمته.`],
      ['home', '#main .areas', 'أقسام الموقع', 'بطاقات تنقلك مباشرة إلى كل قسم، ومع كل بطاقة وصف لما ستجده فيه.']
    ]],
    ['find', 'البحث في الموقع', [
      ['home', '#main .hero form', 'مربع البحث', 'اكتب اسم كلية أو تقرير، أو عنوان بحث، أو اسم كافيه، وستظهر لك النتائج المطابقة.'],
      ['home', '.searchbtn|.mnav [data-act=search-open]', 'البحث من أي صفحة', () => phone() ? 'لا يلزمك الرجوع إلى الرئيسية: ستجد البحث داخل القائمة في كل صفحات الموقع.' : 'هذا الزر متاح في كل صفحات الموقع، ويفتحه أيضًا الضغط على <kbd>Ctrl</kbd> + <kbd>K</kbd>.', { in: () => { if (phone()) menu(true); }, out: () => { if (phone()) menu(false); } }]
    ]],
    ['fac', 'الكليات', [
      ['faculties', '#main .toolbar', 'الوصول إلى كلية أو برنامج', 'اكتب جزءًا من اسم الكلية أو البرنامج، وستبقى البطاقات المطابقة فقط.', { ask: 'جرّب الآن: اكتب «هندسة».', ok: () => /هندس/.test(($('#main [data-search]') || {}).value), in: () => type(''), out: () => type('') }],
      ['faculties', () => { const a = $('#main a[href="#faculty-ai"]'); return a && (a.closest('.card') || a); }, 'بطاقة الكلية', 'تلخّص عدد الطلاب والأبحاث والبرامج. اضغط «عرض الكلية» لفتح صفحتها الكاملة.'],
      ['faculty-eng', '#main .tabs', 'تبويبات صفحة الكلية', 'كل تبويب يعرض جانبًا من الكلية: الطلاب، والقبول والمنح، وهيئة التدريس، والأبحاث، والمعامل، والأنشطة، والشراكات.', { ask: 'جرّب الآن: اضغط أي تبويب آخر.', ok: () => { const t = $('#main .tabs .on'); return t && t.dataset.v !== '0'; }, in: () => click('#main .tabs [data-v="0"]'), out: () => click('#main .tabs [data-v="0"]') }],
      ['faculty-eng', '#main .enr-sw', 'المقارنة بين عامين', 'اختر العام الجامعي الذي تريد عرض أرقامه، أو اعرض العامين جنبًا إلى جنب.', { ask: 'جرّب الآن: اضغط «المقارنة بين العامين».', ok: () => !!$('.enr-sw .on[data-v=cmp]'), in: () => { click('#main .tabs [data-v="0"]'); click('.enr-sw [data-v=cur]'); }, out: () => click('.enr-sw [data-v=cur]') }],
      ['faculty-eng', '#main .pn', 'السابق والتالي', 'ينقلانك بين الكليات بالترتيب دون الرجوع إلى القائمة، وستجد مثلهما أسفل كل تقرير.']
    ]],
    ['rep', 'التقارير وملفاتها', [
      ['reports', '#main .chm', 'فصول التقرير السنوي', 'الفصول مرتبة كما وردت في ملفات الجامعة، وكل فصل يفتح صفحته في الموقع.'],
      ['reports', '#main .toolbar', 'تصفية التقارير', 'اعرض تقارير مجال واحد، أو ابحث عن التقرير باسمه.'],
      ['admission', '#main .snav', 'التنقل داخل التقرير', 'في التقارير الطويلة تنقلك هذه القائمة إلى الجزء الذي تريده، وتوضّح موضعك أثناء القراءة.'],
      ['admission', '.ph [data-act=pdf]', 'تحميل الصفحة PDF', 'يحفظ الصفحة كاملة في ملف PDF بهوية الجامعة، جاهز للطباعة أو الإرسال.'],
      ['admission', '.ph [data-act=files]', 'ملفات الصفحة', 'لكل صفحة ملفاتها الأصلية التي أُخذت منها الأرقام.', { ask: 'جرّب الآن: اضغط «ملفات الصفحة».', ok: () => B.contains('files-open'), auto: 1, in: () => files(false) }],
      ['admission', '#drw', 'المصادر الأصلية', 'افتح أي ملف للاطلاع عليه، أو حمّله على جهازك.', { in: () => files(true), out: () => files(false) }]
    ]],
    ['res', 'البحث العلمي والتصنيفات', [
      ['research', '#main .rs-tabs', 'قسمان في مكان واحد', 'انتقل من هنا بين أبحاث الجامعة وموقعها في التصنيفات العربية والدولية.'],
      ['research', '#pubcard .toolbar', 'قائمة الأبحاث المنشورة', 'ابحث بالعنوان أو المؤلف أو المجلة، وغيّر ترتيب النتائج من القائمة المجاورة.'],
      ['ranking', '#g-1', 'موقع الجامعة في التصنيفات', 'يعرض كل صف تصنيفًا واحدًا وموقع الجامعة بين المؤسسات المدرجة فيه.'],
      ['ranking', '#main .rk-sub', 'التصنيف العربي بالتفصيل', 'يفتح «التصنيف العربي» تحليلًا لأداء الجامعة: المحاور، والتطور عبر الإصدارات، والأولويات المقترحة.']
    ]],
    ['ask', 'المساعد Eeru', [
      ['home', '.ast-btn', 'ستجدني هنا دائمًا', 'أنا في هذا الركن من كل صفحة. اضغط عليّ واسألني عن أي رقم في التقرير، بالفصحى أو بالعامية.', { seat: 1 }],
      ['home', '.ast-panel', 'إجابة ومعها مصدرها', 'مع كل إجابة رابط للصفحة التي جاءت منها. ومن زر البوصلة أعلى النافذة تعود إلى هذه الجولة أو تطلب شرح أي صفحة.', { wide: 1, in: () => window.ERU_BOT && window.ERU_BOT.open(), out: () => window.ERU_BOT && window.ERU_BOT.close(false) }]
    ]]
  ];

  /* ---------- شرح الصفحات ---------- */
  const SNAV = ['#main .snav', 'قائمة أجزاء التقرير. اضغط أي عنوان لتنتقل إليه مباشرة.'], STATS = ['#main .stats', 'الأرقام الرئيسية في هذه الصفحة.'];
  const PAGES = {
    admission: ['التنسيق والقبول', 'كل ما يخص التقديم إلى الجامعة: المواعيد، والمتقدمون، والمقبولون، والتحويلات.', [SNAV, STATS, ['h:مواعيد وإجراءات', 'مراحل التقديم وموعد كل مرحلة.'], ['h:المتقدمون والمقبولون', 'أعداد المتقدمين والمقبولين في كل كلية، ونسبة القبول.'], ['h:تكوين المقبولين', 'توزيع المقبولين بين المستجدين وطلاب المنح والمحولين.'], ['h:مقارنة المقبولين', 'تغيّر أعداد المقبولين الجدد بين العامين، والكليات مرتبة حسب نسبة النمو.'], ['h:التحويلات إلى', 'الطلاب المحولون إلى الجامعة، ويليهم في الجزء التالي المحولون منها.']]],
    grants: ['المنح والدعم الطلابي', 'المنح والتخفيضات المقدمة للطلاب، وقيمتها، والمستفيدون منها.', [STATS, ['h:قيمة المنح', 'نصيب كل كلية من قيمة المنح والتخفيضات بالجنيه.'], ['h:حسب نوع المنحة', 'لكل نوع: عدد المستفيدين، والمبلغ، ومتوسط الدعم.'], ['h:أبرز الملاحظات', 'أهم ما يُستخلص من أرقام الصفحة.']]],
    research: ['البحث العلمي', 'أبحاث الجامعة المنشورة: حسب الكلية، ثم قائمة الأبحاث كاملة.', [['#main .rs-tabs', 'للانتقال بين البحث العلمي وتصنيفات الجامعة.'], STATS, ['h:أبحاث Scopus', 'عدد أبحاث كل كلية على منصة Scopus.'], ['#pubcard .toolbar', 'ابحث في قائمة الأبحاث بالعنوان أو المؤلف أو المجلة، وغيّر الترتيب كما تريد.'], ['#pubs', 'لكل بحث عنوانه ومؤلفوه ومجلته، وعدد الاستشهادات به.']]],
    ranking: ['تصنيفات الجامعة', 'موقع الجامعة في التصنيفات العالمية والعربية.', [['#main .rk-sub', 'للانتقال بين كل التصنيفات وتحليل التصنيف العربي وTop 1000 Scholar.'], STATS, ['#g-1', 'موقع الجامعة في كل تصنيف عالمي بين المؤسسات المدرجة فيه.'], ['#g-2', 'موقعها بين الجامعات العربية المدرجة.'], ['#g-3', 'الملفات الأصلية التي أُخذت منها النتائج.']]],
    scholars: ['Top 1000 Scholar', 'باحثو الجامعة المدرجون ضمن أفضل الباحثين.', [['#main .rk-sub', 'للانتقال بين كل التصنيفات والتصنيف العربي وTop 1000 Scholar.'], STATS, ['#schcard .toolbar', 'ابحث باسم الباحث أو المجال، أو اختر فئة تميز.'], ['#schcard .tbl-w', 'لكل باحث فئته ومجاله وعدد أبحاثه والاستشهادات بها. اضغط على الاسم لفتح ملفه.']]],
    aru: ['التصنيف العربي (ARU)', 'تحليل أداء الجامعة في التصنيف العربي للجامعات عبر إصداراته.', [SNAV, ['#r-1', 'النتيجة الإجمالية وأهم ما تغيّر فيها.'], ['#r-2', 'الدرجة وموقع الجامعة في كل إصدار.'], ['#r-3', 'درجة الجامعة في كل محور ونسبتها من الحد الأقصى، والعلامة الذهبية تمثل الإصدار السابق.'], ['#r-4', 'مقارنة درجات الجامعة بمتوسط الجامعات المصرية.'], ['#r-6', 'أولويات التحسين والإجراءات المقترحة لكل محور.'], ['#r-7', 'النطاق المستهدف لكل محور في الإصدار القادم.']]],
    partners: ['الشراكات والتعاون الدولي', 'اتفاقيات الجامعة وكلياتها مع الجهات المحلية والدولية.', [STATS, ['h:الاتفاقيات حسب الجهة', 'عدد اتفاقيات الجامعة وكل كلية.'], ['h:وُقّعت', 'أحدث الاتفاقيات الموقّعة.'], ['#main .toolbar', 'ابحث باسم الجهة، أو اعرض اتفاقيات كلية بعينها.']]],
    annual: ['التقرير السنوي لكلية طب الفم والأسنان', 'تقرير الكلية وفق معايير الاعتماد المؤسسي.', [SNAV, STATS, ['#s-ov', 'تعريف بالكلية وبرنامجها.'], ['#s-acc', 'مراحل الاعتماد وضمان الجودة.'], ['#s-labs', 'المعامل التعليمية وما تخدمه.']]],
    digital: ['التحول الرقمي', 'مشروعات ميكنة الجامعة وأنظمتها.', [SNAV, ['#d-1', 'خدمات بوابة الطالب، وما تتيحه لإدارة الجامعة.'], ['#d-2', 'قواعد البيانات ومجال كل منها.'], ['#d-3', 'الاتفاقيات التي تدعم التحول الرقمي.']]],
    'before-after': ['البنية التحتية: قبل وبعد 2026', 'أعمال التطوير في الحرم بالفيديو والصور والأرقام.', [['#main .in-tabs', 'للانتقال بين الوضع الحالي وصفحة قبل وبعد.'], STATS, ['#ba-video', 'فيديو قصير عن أعمال التطوير.'], ['#ba-dash', 'تكلفة الإضافات، وتوزيع المقارنات وأجهزة التكييف.'], ['#ba-pairs', 'اسحب الخط الفاصل على أي صورة لترى الحالة قبل التطوير وبعده.']]],
    infra: ['البنية التحتية', 'منشآت الجامعة وما أُضيف إليها.', [['#main .in-tabs', 'للانتقال بين الوضع الحالي وصفحة قبل وبعد 2026.'], STATS, ['h:مناطق الخدمات', 'مناطق الخدمات الطلابية داخل الحرم.'], ['h:أهم إضافات', 'أبرز ما أُضيف خلال العام وتكلفته بالجنيه.'], ['h:موقف الأعمال', 'حالة تنفيذ بنود الأعمال الفنية.'], ['#grn-pics', 'موقف الزراعة: صور من أعمال الزراعة وتنسيق الموقع، ويليها إنتاج المشتل وصيانة الملاعب ومكافحة الآفات.']]],
    cafes: ['الكافيهات والخدمات', 'منافذ المأكولات والخدمات الطلابية داخل الحرم.', [['#main .toolbar', 'ابحث باسم المنفذ أو اعرض نوعًا واحدًا من الخدمات.'], ['#main .cafe', 'لكل منفذ اسمه ونوعه، ويضيفه الزر المجاور إلى مفضلتك.']]],
    hr: ['الموارد البشرية', 'أعضاء هيئة التدريس والهيئة المعاونة والجهاز الإداري.', [STATS, ['h:أعضاء هيئة التدريس', 'الأعداد في كل كلية، مقارنةً بالعام السابق.'], ['h:تكوين هيئة التدريس', 'نسبة أعضاء هيئة التدريس إلى الهيئة المعاونة في كل كلية.'], ['h:الدرجات العلمية', 'توزيع أعضاء هيئة التدريس حسب الدرجة.'], ['h:التعيينات', 'المعيّنون ومن انتهت خدمتهم خلال الفترة.'], ['h:الجهاز الإداري', 'أكبر الإدارات من حيث عدد الموظفين.']]],
    activities: ['الأنشطة الطلابية', 'أنشطة العام والجوائز وقصص النجاح، ثم سجل تفصيلي بكل نشاط.', [STATS, ['h:التوزيع المجالي', 'عدد الأنشطة في كل مجال.'], ['h:الأنشطة حسب الكلية', 'مشاركة كل كلية في الأنشطة.'], ['h:الجوائز والمراكز', 'المراكز والجوائز التي حصل عليها الطلاب.'], ['h:قصص النجاح', 'نماذج مختارة من إنجازات الطلاب.'], ['#actq^.toolbar', 'ابحث في سجل الأنشطة، أو اعرض أنشطة كلية بعينها.']]],
    marketing: ['التسويق والتواصل الاجتماعي', 'تحليل منشورات الحسابات الرسمية للجامعة وتفاعل الجمهور معها.', [STATS, ['h:الملخص التنفيذي', 'أهم النتائج في سطور قليلة.'], ['h:المؤشرات حسب المنصة', 'مقارنة الأداء بين المنصات.'], ['h:مجال المحتوى', 'موضوعات المنشورات وعدد كل منها.'], ['h:وسيط الإعجابات حسب يوم', 'أيام النشر الأعلى تفاعلًا.'], ['#mkq^.toolbar', 'ابحث في سجل المنشورات أو اعرض شهرًا بعينه.'], ['h:تغطية المصادر', 'مصدر كل بيان وحالة التحقق منه.']]],
    qa: ['مركز ضمان الجودة', 'أعمال المركز خلال العام: الخطة الاستراتيجية، والتدريب، وزيارات الاعتماد.', [SNAV, ['#q-1', 'مراحل إعداد الخطة الاستراتيجية واعتمادها.'], ['#q-2', 'فعاليات المركز مرتبة زمنيًا.'], ['h:زيارات الاعتماد', 'زيارات الاعتماد ونتائجها.'], ['h:الخطة التدريبية', 'البرامج التدريبية المخططة.']]],
    sice: ['مركز تميز العلوم والابتكار', 'أداء المركز في التدريب والبحث والابتكار.', [SNAV, STATS, ['#c-1', 'المحاضرات العامة التي قدمها المركز.'], ['#c-4', 'المشروعات الممولة والمقترحات المقدمة.'], ['#c-5', 'المنتجات والنماذج الأولية.'], ['#c-6', 'أبحاث المركز المنشورة.'], ['#c-8', 'براءات الاختراع وحالة كل منها.']]],
    future: ['المشروعات المستقبلية', 'خطط التوسع والمشروعات قيد التنفيذ أو التصميم.', [['#main .toolbar', 'اعرض المشروعات حسب مرحلة التنفيذ.']]]
  };
  if (admin) PAGES.users = ['المستخدمون', 'هذه الصفحة لمديري الموقع: إنشاء الحسابات وتحديد صلاحياتها.', [['h:إضافة مستخدم', 'من هنا تضيف مستخدمًا جديدًا، وتحدد صلاحيته: مستخدم للاطلاع فقط، أو مدير.'], ['h:الحسابات الحالية', 'غيّر صلاحية أي حساب أو كلمة مروره، أو أوقفه عند الحاجة.']]];

  /* ---------- التقدم ---------- */
  const KEY = 'eru-tour:' + (me.id || 'x');
  let st = { done: [] }; try { st = { done: [], ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (_) { /* تصفح خاص */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (_) { /* تصفح خاص */ } };
  const mark = id => { if (!st.done.includes(id)) st.done.push(id); save(); };
  const ALL = [...TOUR.map(t => t[0]), ...Object.keys(PAGES).map(k => 'p:' + k)], known = () => ALL.filter(x => st.done.includes(x)).length;
  const route = () => { const r = decodeURIComponent((location.hash || '#home').slice(1)).split('+')[0] || 'home'; return r.startsWith('search') ? 'search' : r; };

  // خطوات صفحة: من شرحها، أو من محطات الجولة للرئيسية والكليات والتقارير
  const stepsOf = r => {
    if (PAGES[r]) return [[r, '.ph', PAGES[r][0], PAGES[r][1]], ...PAGES[r][2].map(s => [r, s[0], null, s[1], {}])];
    const like = r.startsWith('faculty-') ? 'faculty-eng' : r;
    return TOUR.filter(t => t[0] !== 'ask').flatMap(t => t[2]).filter(s => s[0] === like).map(s => [r, ...s.slice(1)]);
  };
  const can = r => stepsOf(r).length > 0;
  const pageTitle = r => PAGES[r] ? PAGES[r][0] : ($('#main h1') || {}).textContent || '';

  /* ---------- العناصر ---------- */
  const IC = { x: 'M6 6l12 12M18 6 6 18', ok: 'M5 12.5l4.5 4.5L19 7.5', go: 'M15 6l-6 6 6 6', hand: 'M9 11V5.5a1.5 1.5 0 0 1 3 0V10l5 1.2a2.5 2.5 0 0 1 1.9 2.9l-.7 3.6A4 4 0 0 1 14.3 21H12a4 4 0 0 1-3.2-1.6L5 14.3a1.500 1.500 0 0 1 2.3-1.9L9 14z' };
  const ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[k]}"/></svg>`;
  const el = document.createElement('div'); el.className = 'tr'; el.hidden = true;
  el.innerHTML = `<div class="tr-shut"></div><div class="tr-hole"></div><div class="tr-go"><div class="tr-e hr" aria-hidden="true">${E.svg ? E.svg('tr', true) : ''}</div><div class="tr-card" role="dialog" aria-modal="true" aria-labelledby="tr-h" aria-describedby="tr-p" tabindex="-1"></div></div>`;
  const note = document.createElement('div'); note.className = 'tr-note'; note.hidden = true; note.setAttribute('role', 'status');
  document.body.append(el, note);
  const [shut, hole, go] = el.children, her = go.firstChild, card = go.lastChild, svg = her.querySelector('svg');
  const hop = h => { if (svg && E.hop) E.hop(svg, h); }, wave = () => { if (E.wave) E.wave(her); };
  // الجولة فوق كل حاجة: ضغطاتها ما توصلش لمستمعات الصفحة (قفل القوائم مثلًا)
  ['click', 'pointerdown'].forEach(n => el.addEventListener(n, e => e.stopPropagation()));

  /* ---------- الهدف ومكان الكارت ---------- */
  const find = t => {
    if (!t) return null; if (typeof t === 'function') return t();
    if (t.startsWith('h:')) {
      const h = [...document.querySelectorAll('#main .card-h h3, #main h2')].find(x => x.textContent.trim().startsWith(t.slice(2))); if (!h) return null;
      return h.tagName === 'H2' ? h.closest('.card') || (h.nextElementSibling || h.parentElement.nextElementSibling || h) : h.closest('.card');
    }
    if (t.includes('^')) { const [a, b] = t.split('^'), x = $(a); return x && (x.closest(b) || x); }
    return t.split('|').map(s => [...document.querySelectorAll(s)].find(seen)).find(Boolean) || null;
  };
  const fixed = e => !!(e && e.closest('.hdr,.bnav,#drw,.ast'));
  const top = () => { const h = $('.hdr'); return (h ? h.offsetHeight : 0) + 16; };
  const clamp = (v, a, b) => Math.max(a, Math.min(Math.max(a, b), v));
  let cur = null, target = null, now = null, raf = 0, side = '', prevFocus = null, token = 0;   // cur: {list, c, i, one}

  // أقصى ارتفاع ظاهر للهدف علشان الكارت ياخد مكانه من غير ما يغطيه
  const roomy = r => innerWidth > 760 && (r.left > go.offsetWidth + 40 || innerWidth - r.right > go.offsetWidth + 40);
  const box = r => {
    if (!r) return { x: innerWidth / 2, y: innerHeight / 2, w: 0, h: 0 };
    const p = 8, x = Math.max(4, r.left - p), y = Math.max(4, r.top - p), w = Math.min(innerWidth - 4, r.right + p) - x;
    let b = Math.min(innerHeight - 4, r.bottom + p);
    if (!fixed(target) && !roomy(r)) b = Math.min(b, Math.max(y + 90, innerHeight - go.offsetHeight - 34));
    return { x, y, w: Math.max(0, w), h: Math.max(0, b - y) };
  };
  const pick = h => {
    const W = go.offsetWidth, H = go.offsetHeight, g = 18;
    if (!target) return 'mid';
    if (h.y + h.h + g + H <= innerHeight - 6) return 'down';
    if (h.y - g - H >= 6) return 'up';
    if (h.x - g - W >= 6) return 'left';
    if (h.x + h.w + g + W <= innerWidth - 6) return 'right';
    return 'down';
  };
  const spot = h => {
    const W = go.offsetWidth, H = go.offsetHeight, g = 18, m = innerWidth <= 760 ? 0 : 12;
    let x = h.x + h.w / 2 - W / 2, y = h.y + h.h + g;
    if (side === 'mid') { x = (innerWidth - W) / 2; y = (innerHeight - H) / 2; }
    if (side === 'up') y = h.y - g - H;
    if (side === 'left' || side === 'right') { x = side === 'left' ? h.x - g - W : h.x + h.w + g; y = h.y + Math.min(h.h, innerHeight * .7) / 2 - H / 2; }
    return { x: clamp(x, m, innerWidth - W - m), y: clamp(y, 8, innerHeight - H - 8) };
  };
  const paint = () => {
    const { h, c } = now;
    hole.style.transform = `translate(${h.x.toFixed(1)}px,${h.y.toFixed(1)}px)`; hole.style.width = h.w.toFixed(1) + 'px'; hole.style.height = h.h.toFixed(1) + 'px';
    go.style.transform = `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px)`;
    shut.style.clipPath = cur && cur.free ? `polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,${h.x}px ${h.y}px,${h.x + h.w}px ${h.y}px,${h.x + h.w}px ${h.y + h.h}px,${h.x}px ${h.y + h.h}px,${h.x}px ${h.y}px)` : '';
  };
  let last = 0;
  const loop = t => {
    raf = requestAnimationFrame(loop); const dt = Math.min(60, t - last); last = t;
    if (cur && cur.step && target && !target.isConnected) target = find(cur.step[1]) || target;
    const h = box(target && target.isConnected ? target.getBoundingClientRect() : null), c = spot(h), k = calm.matches ? 1 : 1 - Math.exp(-dt / 95);
    if (!now) now = { h, c };
    [[now.h, h], [now.c, c]].forEach(([a, b]) => Object.keys(b).forEach(n => { a[n] = Math.abs(b[n] - a[n]) < .4 ? b[n] : a[n] + (b[n] - a[n]) * k; }));
    paint();
    // العينين على الهدف
    const e = her.getBoundingClientRect(), dx = h.x + h.w / 2 - e.left - e.width / 2, dy = h.y + h.h / 2 - e.top - e.height / 2, d = Math.max(140, Math.hypot(dx, dy));
    her.style.setProperty('--ex', (target ? dx / d * 5 : 0).toFixed(1) + 'px'); her.style.setProperty('--ey', (target ? dy / d * 3.5 : 0).toFixed(1) + 'px');
    if (cur && cur.free && !cur.did && cur.step[4].ok()) praise();
  };
  const praise = () => {
    cur.did = true; const a = card.querySelector('.tr-ask'); if (a) { a.classList.add('ok'); a.innerHTML = `${ic('ok')}<span>أحسنت!</span>`; }
    hop(20); wave(); const n = card.querySelector('[data-t=next]'); if (n) n.classList.add('beat');
    if (cur.step[4].auto) { const k = token; setTimeout(() => { if (k === token) next(); }, calm.matches ? 0 : 550); }
  };

  /* ---------- فتح وقفل ---------- */
  const enter = () => {
    hush(); if (!el.hidden) return;
    prevFocus = document.activeElement; if (window.ERU_BOT) window.ERU_BOT.close(false);
    el.hidden = false; HR.add('tr-on'); now = null; last = performance.now();
    // Eeru بينزل من زره تحت على اليمين
    const b = $('.ast-btn'), r = b && b.getBoundingClientRect(); if (r && r.width) now = { h: box(null), c: { x: r.left - 120, y: r.top - 80 } };
    raf = requestAnimationFrame(loop); addEventListener('keydown', key, true);
  };
  const leave = () => {
    token++; if (el.hidden) return; undo(); cur = null; target = null; cancelAnimationFrame(raf); el.hidden = true; el.className = 'tr'; HR.remove('tr-on', 'tr-seat'); removeEventListener('keydown', key, true);
    const b = $('.ast-btn'), s = b && b.querySelector('svg'); if (s && E.hop) E.hop(s, 12);
    (prevFocus && prevFocus.isConnected && prevFocus !== document.body ? prevFocus : b || document.body).focus({ preventScroll: true });
  };
  const undo = () => { if (cur && cur.step && cur.ran) { const o = cur.step[4]; cur.ran = false; if (o && o.out) try { o.out(); } catch (e) { console.error('tour', e); } } };
  const key = e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); return e.stopPropagation(); }
    const inp = /^(?:INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName);
    if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); return cur ? pause() : close(); }
    if (cur && !inp && !cur.end && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); return e.key === 'ArrowLeft' ? next() : back(); }
    if (e.key === 'Tab') {
      const q = 'button:not([disabled]),a[href],input,select', f = [...card.querySelectorAll(q), ...(cur && cur.free && target ? target.querySelectorAll(q) : [])].filter(seen), i = f.indexOf(document.activeElement);
      if (f.length) { e.preventDefault(); f[(i < 0 ? (e.shiftKey ? f.length - 1 : 0) : i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
    }
  };

  /* ---------- الخطوات ---------- */
  const until = (f, ms) => new Promise(r => { const t0 = performance.now(), t = () => { const v = f(); v || performance.now() - t0 > ms ? r(v || null) : setTimeout(t, 40); }; t(); });
  const ready = r => route() === r && $('#main') && painted === r;
  let painted = route(); document.addEventListener('eru:render', e => { painted = e.detail.page; });
  const usable = s => !(s[4] && s[4].wide && innerWidth <= 760);
  const aim = smooth => {
    if (!target || fixed(target)) return; const r = target.getBoundingClientRect(), max = document.documentElement.scrollHeight - innerHeight;
    const small = r.height < 160 && !phone() ? Math.max(0, innerHeight * .28 - top()) : 0;   // العناصر القصيرة تنزل شوية عن الهيدر
    const y = clamp(scrollY + r.top - top() - small, 0, max), far = y - scrollY, near = innerHeight * .7;
    if (Math.abs(far) > near * 2) scrollTo({ top: y - Math.sign(far) * near, behavior: 'auto' });       // المسافات الطويلة: نقرّب مرة واحدة وبعدين حركة ناعمة
    const left = y - scrollY; if (Math.abs(left) > 4) scrollTo({ top: y, behavior: smooth && !calm.matches ? 'smooth' : 'auto' });
    return left;
  };
  async function show(c, i, dir = 1) {
    const k = ++token; undo(); const L = cur.list, ch = L[c], s = ch.steps[i];
    cur.c = c; cur.i = i; cur.step = null; cur.free = cur.did = false;
    if (!cur.one) { st.at = [ch.id, i]; save(); }
    if (route() !== s[0]) { el.classList.add('hop'); cur.nav = s[0]; location.hash = s[0]; }
    await until(() => k !== token || ready(s[0]), 6000); if (k !== token) return; cur.nav = null;
    const o = s[4] || (s[4] = {});
    if (o.in) try { o.in(); } catch (e) { console.error('tour', e); }
    const t = await until(() => k !== token || (x => seen(x) && x)(find(s[1])), 2500); if (k !== token) return;
    cur.step = s; cur.ran = true;
    if (!t) { console.warn('tour: missing', s[0], s[1]); return move(dir); }        // الهدف مش موجود: نعدّي الخطوة
    target = t; cur.free = !!o.ok; el.classList.remove('hop', 'mid'); el.classList.toggle('seat', !!o.seat); HR.toggle('tr-seat', !!o.seat);
    const n = ch.steps.length, end = c === L.length - 1 && i === n - 1, first = !c && !i;
    const h = s[2] || (target.querySelector('h3,h2') || {}).textContent || (/snav/.test(s[1]) ? 'أجزاء التقرير' : /stats/.test(s[1]) ? 'أبرز الأرقام' : /tabs|rk-sub/.test(s[1]) ? 'التنقل داخل القسم' : /toolbar/.test(s[1]) ? 'البحث والتصفية' : /pubs/.test(s[1]) ? 'قائمة الأبحاث' : /cafe/.test(s[1]) ? 'بطاقة المنفذ' : ch.name);
    card.innerHTML = `<div class="tr-top"><span>${cur.one ? `${i + 1} من ${n}` : `المحطة ${c + 1} من ${L.length} · ${ch.name}`}</span><button type="button" class="tr-x" data-t="pause" aria-label="${cur.one ? 'إغلاق الشرح' : 'إيقاف الجولة'}">${ic('x')}</button></div>
  <h2 id="tr-h">${h}</h2><p id="tr-p">${typeof s[3] === 'function' ? s[3]() : s[3]}</p>
  ${o.ask ? `<p class="tr-ask" role="status">${ic('hand')}<span>${o.ask}</span></p>` : ''}
  <div class="tr-bar" aria-hidden="true">${ch.steps.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</div>
  <div class="tr-act"><button type="button" class="tr-main" data-t="next">${end ? 'إنهاء' : 'التالي'}</button>${first ? '' : '<button type="button" class="tr-sub" data-t="back">السابق</button>'}${cur.one || c === L.length - 1 ? '' : '<button type="button" class="tr-lnk" data-t="skip">تخطي المحطة</button>'}</div>`;
    const d = aim(true) || 0, r = target.getBoundingClientRect(); side = pick(box({ left: r.left, right: r.right, top: r.top - d, bottom: r.bottom - d }));
    hop(10); if (first) wave(); card.focus({ preventScroll: true });
    // الصفحة ممكن تطوّل بعد الرسم (صور أو رسوم بيانية): نظبط مرة كمان
    setTimeout(() => { if (k !== token || !target) return; const q = target.getBoundingClientRect(); if (!fixed(target) && (q.top < top() - 30 || q.top > innerHeight * .55)) aim(true); side = pick(box(target.getBoundingClientRect())); }, 900);
    if (fixed(target)) setTimeout(() => { if (k === token && target) side = pick(box(target.getBoundingClientRect())); }, 320);
  }
  const move = d => {
    let { c, i, list } = cur; i += d;
    if (d > 0 && i >= list[c].steps.length) { mark(list[c].id); if (++c >= list.length) return finish(); i = 0; }
    if (d < 0 && i < 0) { if (--c < 0) return; i = list[c].steps.length - 1; }
    show(c, i, d);
  };
  const next = () => cur && !cur.end && move(1), back = () => cur && !cur.end && (cur.c || cur.i) && move(-1);
  const start = (list, one, c = 0, i = 0) => { list = list.filter(x => x.steps.length); if (!list.length) return; enter(); undo(); cur = { list, one }; st.seen = 1; if (!one) { st.help = 1; st.x = 0; } else if (st.help == null) st.help = 1; save(); show(c, Math.min(i, list[c].steps.length - 1)); };
  const chapters = () => TOUR.map(t => ({ id: t[0], name: t[1], steps: t[2].filter(usable) }));
  // الجولة كاملة، أو من آخر مكان وقف فيه الزائر
  const tour = id => {
    const L = chapters(); if (id) return start([L.find(x => x.id === id)], true);
    const c = st.at ? L.findIndex(x => x.id === st.at[0]) : -1; c >= 0 ? start(L, false, c, st.at[1]) : start(L, false);
  };
  const page = async (r = route()) => {
    if (r !== route()) { location.hash = r; await until(() => ready(r), 6000); }
    const s = stepsOf(r).filter(usable); if (!s.length) return hub(); start([{ id: 'p:' + r, name: pageTitle(r), steps: s }], true);
  };
  const pause = () => {
    const one = cur.one, end = cur.end; leave(); if (!one && !end) tip('توقفت الجولة عند هذه الخطوة.', 'إكمال الجولة', () => tour(), 9000);
  };
  const finish = () => {
    const one = cur.one; if (one) { leave(); return known() < ALL.length ? tip('هل تريد التعرّف على صفحة أخرى؟', 'دليلك إلى الموقع', hub, 8000) : null; }
    delete st.at; save(); undo(); cur.end = true; cur.step = null; cur.free = false; token++;
    mid(`<h2 id="tr-h">انتهت الجولة</h2><p id="tr-p">تعرّفت الآن على أقسام الموقع وأدواته. بقيت صفحات التقارير، وسأعرض عليك شرح كل صفحة عند فتحها لأول مرة.</p>
  <div class="tr-act"><button type="button" class="tr-main" data-t="hub">استعراض الصفحات</button><button type="button" class="tr-sub" data-t="close">إنهاء</button></div>`); hop(26); wave();
  };

  /* ---------- الدعوة والدليل ---------- */
  const mid = (html, cls = '') => { target = null; side = 'mid'; HR.remove('tr-seat'); el.className = 'tr mid ' + cls; card.innerHTML = html; card.scrollTop = 0; card.focus({ preventScroll: true }); };
  const close = () => leave();
  const invite = () => {
    enter(); mid(`<h2 id="tr-h">أهلًا ومرحبًا بك</h2><p id="tr-p">أنا <bdi>Eeru</bdi>، مرشدك داخل الدليل الرقمي. إن كانت هذه زيارتك الأولى، فيمكنني أن أعرّفك على أقسام الموقع خطوة بخطوة، في نحو ثلاث دقائق.</p>
  <div class="tr-act"><button type="button" class="tr-main" data-t="tour">ابدأ الجولة</button><button type="button" class="tr-sub" data-t="later">سأتصفح بنفسي</button></div>`); hop(22); wave();
  };
  const later = () => { st.seen = 1; save(); leave(); tip('متى احتجت إلى الجولة، ستجدها عندي هنا.', null, null, 7000); };
  const hub = () => {
    enter(); undo(); cur = null; token++;
    const n = known(), has = x => st.done.includes(x), li = (id, name, t, sub) => `<li><button type="button" data-t="${t}" data-v="${id}" class="${has(t === 'page' ? 'p:' + id : id) ? 'ok' : ''}"><i>${has(t === 'page' ? 'p:' + id : id) ? ic('ok') + '<span class="ast-sr">تم</span>' : ''}</i><span>${name}${sub ? `<small>${sub}</small>` : ''}</span></button></li>`;
    const steps = k => k === 2 ? 'خطوتان' : k === 1 ? 'خطوة واحدة' : k + ' خطوات', r = route();
    mid(`<button type="button" class="tr-x" data-t="close" aria-label="إغلاق">${ic('x')}</button><h2 id="tr-h">دليلك إلى الموقع</h2>
  <p id="tr-p">${n === ALL.length ? 'تعرّفت على الموقع بالكامل. يمكنك إعادة أي جزء متى شئت.' : `تعرّفت على ${n} من ${ALL.length}. اختر ما تريد أن أشرحه لك.`}</p><div class="tr-pro" aria-hidden="true"><i style="width:${(n / ALL.length * 100).toFixed(1)}%"></i></div>
  <div class="tr-act"><button type="button" class="tr-main" data-t="tour">${st.at ? 'إكمال الجولة' : TOUR.every(t => has(t[0])) ? 'إعادة الجولة' : 'ابدأ الجولة كاملة'}</button>${can(r) ? '<button type="button" class="tr-sub" data-t="page">اشرح لي هذه الصفحة</button>' : ''}</div>
  <h3>محطات الجولة</h3><ul>${chapters().map(c => li(c.id, c.name, 'stop', steps(c.steps.length))).join('')}</ul>
  <h3>صفحات الدليل</h3><ul>${Object.keys(PAGES).map(k => li(k, PAGES[k][0], 'page')).join('')}</ul>`, 'hub');
  };
  card.addEventListener('click', e => {
    const b = e.target.closest('[data-t]'); if (!b) return; const v = b.dataset.v;
    ({ next, back, pause: () => pause(), close, later, hub, tour: () => tour(), stop: () => tour(v), page: () => page(v || route()), skip: () => { mark(cur.list[cur.c].id); show(cur.c + 1, 0); } })[b.dataset.t]();
  });
  // الزائر راح لصفحة تانية من نفسه (زر الرجوع مثلًا): الجولة تقف من غير ما تعطّله
  document.addEventListener('eru:render', e => { if (cur && !cur.end && !cur.nav && cur.step && e.detail.page !== cur.step[0]) pause(); });

  /* ---------- فقاعة جنب Eeru ---------- */
  let noteT = 0, noteNo = null;
  const hush = () => { clearTimeout(noteT); note.hidden = true; noteNo = null; };
  const tip = (text, btn, fn, ms, no) => {
    hush(); const h = $('.ast-hint'); if (h) h.hidden = true;
    note.innerHTML = `<span>${text}</span>${btn ? `<button type="button" class="tr-yes">${btn}</button>` : ''}<button type="button" class="tr-no" aria-label="إخفاء">${ic('x')}</button>`;
    note.hidden = false; noteNo = no; if (btn) note.querySelector('.tr-yes').onclick = () => { hush(); fn(); };
    note.querySelector('.tr-no').onclick = () => { const f = noteNo; hush(); if (f) f(); }; noteT = setTimeout(hush, ms);
  };
  // بعد قبول الجولة: عرض شرح كل صفحة أول مرة تتفتح. لو الزائر قفل الفقاعة 3 مرات ورا بعض بنبطّل نعرض
  let askT = 0;
  document.addEventListener('eru:render', e => {
    clearTimeout(askT); if (!note.hidden) hush(); const r = e.detail.page;
    if (st.help !== 1 || !PAGES[r] || st.done.includes('p:' + r) || (st.no || []).includes(r)) return;
    askT = setTimeout(() => {
      if (!el.hidden || route() !== r || $('.ast.open') || $('.mdl') || B.contains('files-open')) return;
      tip('هل أشرح لك هذه الصفحة؟', 'نعم، اشرحها', () => { st.x = 0; page(r); }, 12000, () => { st.no = [...(st.no || []), r]; st.x = (st.x || 0) + 1; if (st.x >= 3) st.help = 0; save(); });
    }, 1600);
  });

  // أول دخول: الدعوة بتستنى الافتتاحية وانتقال Eeru يخلصوا
  if (!st.seen) (async () => {
    await until(() => !HR.contains('op-on') && !HR.contains('hr-fly') && !document.querySelector('.op') && !document.hidden && painted, 9e5);
    await new Promise(r => setTimeout(r, 900)); if (el.hidden && !st.seen && !$('.ast.open') && !$('.mdl')) invite();
  })();
  return { hub, tour, page, can, first: !st.seen, TOUR, PAGES, stepsOf, find };
})();
