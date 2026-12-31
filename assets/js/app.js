/* الدليل الرقمي والتقرير السنوي — الجامعة المصرية الروسية
 * الواجهة والتنقل. البيانات في data/site-data.js و data/publications.js */
(()=>{
/* ---------- icons ---------- */
const P={home:'M3 10.5 12 3l9 7.5V21H3z M9 21v-6h6v6',building:'M3 21h18 M5 21V8l7-4 7 4v13 M9 21v-4h6v4 M9 10h.01 M15 10h.01 M9 14h.01 M15 14h.01',flask:'M9 3h6 M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21.5h11.6a2 2 0 0 0 1.7-3L14 9V3 M7 15h10',file:'M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z M14 3v5h5 M9 13h6 M9 17h6',cup:'M4 8h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z M17 10h2a2 2 0 0 1 0 4h-2 M8 2v3 M12 2v3',search:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M20 20l-3.5-3.5',download:'M12 4v11 M7 10l5 5 5-5 M5 20h14',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',x:'M6 6l12 12 M18 6 6 18',chev:'M15 6l-6 6 6 6',chevr:'M9 6l6 6-6 6',chevd:'M6 9l6 6 6-6',check:'M5 12l5 5 9-10',alert:'M12 8v5 M12 16h.01 M10.3 3.9 2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',users:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M22 21v-2a4 4 0 0 0-3-3.9 M16 3.1a4 4 0 0 1 0 7.8',cpu:'M6 6h12v12H6z M9 9h6v6H9z M9 2v4 M15 2v4 M9 18v4 M15 18v4 M2 9h4 M2 15h4 M18 9h4 M18 15h4',cal:'M4 5h16v16H4z M4 10h16 M8 3v4 M16 3v4',award:'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12z M8.5 14 7 22l5-3 5 3-1.5-8',grad:'M22 10 12 5 2 10l10 5 10-5z M6 12v5c3 2 9 2 12 0v-5',menu:'M4 6h16 M4 12h16 M4 18h16',trophy:'M8 21h8 M12 17v4 M7 4h10v5a5 5 0 0 1-10 0z M7 6H4v1a3 3 0 0 0 3 3 M17 6h3v1a3 3 0 0 1-3 3',heart:'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z',folder:'M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z',info:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 11v5 M12 8h.01',shield:'M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z M9 12l2 2 4-4',monitor:'M3 4h18v12H3z M8 20h8 M12 16v4',rocket:'M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2 M14 4c3-1 6-1 6-1s0 3-1 6l-7 7-4-4z M9 11H6l-2 2 3 1 M13 15v3l-2 2-1-3',chart:'M4 20V10 M10 20V4 M16 20v-7 M22 20H2',globe:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M3 12h18 M12 3c2.5 3 2.5 15 0 18 M12 3c-2.5 3-2.5 15 0 18',layers:'M12 3 2 8l10 5 10-5z M2 13l10 5 10-5 M2 18l10 5 10-5',ext:'M14 4h6v6 M20 4l-9 9 M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5'};
const I=(n,c='')=>`<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const N=x=>`<span class="num">${x}</span>`;
const facData=()=>{const a=FAC.filter(f=>f[3]!=null);return {n:a.length,sum:a.reduce((t,f)=>t+Number(String(f[3]).replace(/,/g,'')),0).toLocaleString('en-US')}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- state ---------- */
let favs=[];try{favs=JSON.parse(localStorage.getItem('eru-favs')||'[]')}catch(e){}
const S={sort:'cite',page:1,rq:'',tab:0,favs:new Set(favs)};
const PER=4;

/* ---------- shell ---------- */
const NAV=[['home','الرئيسية','home'],['faculties','الكليات','building'],['research','البحث العلمي وتصنيفات الجامعة','flask'],['reports','تقارير الجامعة','file',1]];
const REP=[['annual','التقرير السنوي لكلية طب الفم والأسنان','معتمد وفق معايير الاعتماد المؤسسي','award'],['research','تقرير الأبحاث العلمية 2026','326 بحثاً منشوراً','flask'],['digital','التحول الرقمي وميكنة الجامعة','البوابات وقواعد البيانات','monitor'],['admission','التنسيق والقبول 2026/2027','3,937 مقبول في 8 كليات','users'],['grants','المنح والدعم الطلابي','19.7 مليون جنيه منح وتخفيضات','award'],['partners','الشراكات والتعاون الدولي','69 اتفاقية وبروتوكول','globe'],['infra','الوضع الحالي للبنية التحتية','المنشآت والكافيهات وإضافات 2026','building'],['hr','الموارد البشرية','هيئة التدريس والجهاز الإداري','users'],['activities','الأنشطة الطلابية','ملفات الفصل التاسع','award'],['marketing','التسويق والتواصل الاجتماعي','منشورات الحسابات الرسمية 2026','chart'],['qa','مركز ضمان الجودة','أعمال يناير – أكتوبر 2026','shield'],['sice','مركز تميز العلوم والابتكار','يناير 2025 – نوفمبر 2026','flask'],['ranking','تصنيفات الجامعة','13 تصنيفًا عالميًا وعربيًا','trophy'],['future','المشروعات المستقبلية','8 مشروعات للتوسع','rocket'],['reports','كل التقارير والملفات','عرض موحد لكل التقارير','folder']];
const SEQ=[['annual','التقرير السنوي للكلية'],['admission','التنسيق والقبول'],['grants','المنح والدعم الطلابي'],['research','البحث العلمي'],['ranking','تصنيفات الجامعة'],['aru','التصنيف العربي للجامعات (ARU)'],['scholars','Top 1000 Scholar'],['partners','الشراكات والتعاون'],['digital','التحول الرقمي'],['infra','البنية التحتية'],['before-after','البنية التحتية: قبل وبعد 2026'],['cafes','الكافيهات والخدمات'],['hr','الموارد البشرية'],['activities','الأنشطة الطلابية'],['marketing','التسويق'],['qa','ضمان الجودة'],['sice','مركز تميز العلوم والابتكار'],['future','المشروعات المستقبلية']];
const navOf=p=>p.startsWith('faculty-')?'faculties':({users:'home',ranking:'research',aru:'research',scholars:'research',annual:'reports',digital:'reports',infra:'reports','before-after':'reports',future:'reports',partners:'reports',admission:'reports',grants:'reports',hr:'reports',activities:'reports',marketing:'reports',qa:'reports',sice:'reports',cafes:'reports',search:'home'}[p]||p);
const header=a=>`
<div class="topbar"><div class="container"><a href="#home">${I('globe')}الجامعة المصرية الروسية · مدينة بدر</a><span class="sp"></span><button class="tlink hide-t" data-act="help">${I('info')}دليل الاستخدام</button><button class="tlink" data-act="pdf">${I('download')}تحميل الصفحة PDF</button><span class="ubar"><span class="who hide-t">${I('users')}${esc(AU().user.full_name||AU().user.username||'')}</span>${AU().isAdmin?`<a class="tlink" href="#users">المستخدمون</a>`:''}<button class="tlink" data-act="logout">تسجيل الخروج</button></span></div></div>
<header class="hdr"><div class="container">
 <a class="brand" href="#home" aria-label="الرئيسية"><img src="assets/img/logo.png" alt="شعار الجامعة المصرية الروسية"><span><b>الجامعة المصرية الروسية</b><small>الدليل الرقمي والتقرير السنوي 2025/2026</small></span></a>
 <nav class="mainnav" aria-label="القائمة الرئيسية">${NAV.map(n=>n[3]?`<a href="#reports" class="${n[0]===a?'on':''}" data-act="mega" aria-haspopup="true" aria-expanded="false" aria-controls="mega">${n[1]}<svg class="ic cv" viewBox="0 0 24 24" aria-hidden="true"><path d="${P.chevd}"/></svg></a>`:`<a href="#${n[0]}" class="${n[0]===a?'on':''}"${n[0]==='research'?` title="${n[1]}"`:''}>${n[0]==='research'?`<span class="nl">${n[1]}</span><span class="ns">البحث والتصنيف</span>`:n[1]}</a>`).join('')}</nav>
 <span class="sp"></span>
 <button class="searchbtn" data-act="search-open">${I('search')}ابحث في الموقع…<kbd>Ctrl K</kbd></button>
 <button class="iconbtn menubtn" data-act="menu" aria-label="القائمة" aria-expanded="false" aria-controls="mnav">${I('menu')}</button>
</div>
<div class="mega" id="mega"><div class="container">
 ${REP.filter(m=>m[0]!=='annual').map(m=>`<a class="mi" href="#${m[0]}"><span class="tile">${I(m[3])}</span><span><b>${m[1]}</b><small>${m[2]}</small></span></a>`).join('')}
</div></div>
<nav class="mnav" id="mnav" aria-label="قائمة الموبايل">
 ${NAV.map(n=>n[3]?`<div class="mgrp"><button class="mrow ${n[0]===a?'on':''}" data-act="msub" aria-expanded="false">${I(n[2])}<span>${n[1]}</span>${I('chevd','cv')}</button><div class="msub">${REP.filter(r=>r[0]!=='annual').map(r=>`<a href="#${r[0]}">${r[1]}</a>`).join('')}</div></div>`:`<a class="mrow ${n[0]===a?'on':''}" href="#${n[0]}">${I(n[2])}<span>${n[1]}</span>${I('chev','go')}</a>`).join('')}
 <button class="mrow" data-act="search-open">${I('search')}<span>البحث في الموقع</span></button>
 <button class="mrow" data-act="help">${I('info')}<span>دليل الاستخدام</span></button>
</nav>
</header>`;
const footer=()=>`<footer class="footer"><div class="container">
 <div><a class="lt" href="#home"><img src="assets/img/logo.png" alt="شعار الجامعة المصرية الروسية"></a><p class="small" style="margin-top:14px">الدليل الرقمي والتقرير السنوي للجامعة المصرية الروسية للعام الجامعي 2025/2026، من ملفات مجلد ERU LINK files.</p></div>
 <div><h4>الأقسام</h4><a href="#faculties">الكليات</a><a href="#research">البحث العلمي</a><a href="#ranking">تصنيفات الجامعة</a><a href="#scholars">Top 1000 Scholar</a><a href="#reports">تقارير الجامعة</a><a href="#partners">الشراكات والتعاون</a><a href="#hr">الموارد البشرية</a><a href="#cafes">الكافيهات</a></div>
 <div><h4>التقارير</h4><a href="#annual">التقرير السنوي للكلية</a><a href="#digital">التحول الرقمي</a><a href="#infra">البنية التحتية</a><a href="#future">المشروعات المستقبلية</a></div>
 <div><h4>روابط</h4><a class="en" href="https://lms.eru.edu.eg" target="_blank" rel="noopener">lms.eru.edu.eg</a><a class="en" href="https://sis.eru.edu.eg" target="_blank" rel="noopener">sis.eru.edu.eg</a><a href="#" data-act="help">دليل الاستخدام</a></div>
</div><div class="bot"><div class="container"><span>© الجامعة المصرية الروسية</span><span>آخر تحديث للبيانات: ${N('24/12/2026')}</span></div></div></footer>`;
const bnav=a=>`<nav class="bnav" aria-label="تنقل سريع">${NAV.map(n=>`<a href="#${n[0]}" class="${n[0]===a?'on':''}">${I(n[2])}${n[0]==='reports'?'التقارير':n[0]==='research'?'البحث والتصنيف':n[1]}</a>`).join('')}</nav>`;
const crumbHref={'تقارير الجامعة':'#reports','الكليات':'#faculties','البحث العلمي وتصنيفات الجامعة':'#research','تصنيفات الجامعة':'#ranking','الكافيهات':'#cafes','الوضع الحالي':'#infra','البنية التحتية':'#infra'};
const pageHead=(crumbs,title,desc,meta=[],files=true)=>`<section class="ph"><div class="container"><div>
 <nav class="crumbs" aria-label="مسار الصفحة"><a href="#home" aria-label="الرئيسية">${I('home')}</a>${crumbs.map((c,i)=>i===crumbs.length-1?`<b aria-current="page">${c}</b>`:`<a href="${crumbHref[c]||'#home'}">${c}${I('chev')}</a>`).join('')}</nav>
 <h1>${title}</h1><p>${desc}</p>${meta.length?`<div class="meta">${meta.map(m=>`<span>${I(m[0])}${m[1]}</span>`).join('')}</div>`:''}</div>
 <div class="acts"><button class="btn btn-secondary" data-act="pdf">${I('download')}تحميل PDF</button>${files?`<button class="btn btn-secondary" data-act="files">${I('folder')}ملفات الصفحة</button>`:''}</div>
</div></section>`;
const fnm=s=>s.src?s.src:`<bdi>${D[s.file][0]}.${s.ext}</bdi>`;
const fm=v=>v==null?'—':v.toLocaleString('en-US');
const sumY=(rs,y)=>rs.reduce((s,r)=>s+(r[2+y]||0),0);
const dlt=(a,b)=>{const d=(b||0)-(a||0),p=a?(d/a*100):null;return `<span class="ac-d ${d>0?'up':d<0?'down':''}">${N((d>0?'+':d<0?'−':'')+Math.abs(d).toLocaleString('en-US'))}${p!=null?` <small>${N((p>0?'+':p<0?'−':'')+Math.abs(p).toFixed(1)+'%')}</small>`:''}</span>`};
const yb=y=>`<bdi dir="ltr" class="num">${y.replace('/',' / ')}</bdi>`;
const fkey=k=>k.startsWith('faculty-')?k.slice(8):null;
const hasSheet=()=>false;
const filesOf=k=>FILES[k]||(k.startsWith('faculty-')?FILES.faculties:null);
const drawer=k=>{const f=filesOf(k)||[];return `<div class="ov" data-act="files-close"></div><aside class="drw${hasSheet(k)&&fkey(k)!=='arts'?' drw-wide':''}" id="drw" role="dialog" aria-modal="true" aria-label="ملفات الصفحة"><div class="dh"><img src="assets/img/logo.png" alt=""><span><b>ملفات الصفحة</b><small>المستندات الأصلية الخاصة بهذا القسم فقط</small></span><button class="iconbtn" data-act="files-close" aria-label="إغلاق">${I('x')}</button></div>
<div class="bd"><div class="cnt"><span>المصدر: مجلد ERU LINK files</span><b style="color:var(--navy)">${N(f.length)} ملفات</b></div>
${!f.length?`<div class="empty"><span class="tile">${I('folder')}</span><b style="color:var(--head)">لا توجد ملفات خاصة بهذه الكلية</b>لم تُرسل ملفات لهذه الكلية في مجلد ERU LINK files بعد.</div>`:f.map(([id,ch])=>{const x=D[id];return `<div class="fileitem"><span class="ft ${x[1]}">${FT[x[1]]}</span><div><b>${x[0]}</b><small>${FT[x[1]]} · ${N(x[2])} · ${ch}</small></div><div class="a"><a class="btn btn-primary btn-sm" href="${view(x[3])}" target="_blank" rel="noopener">${I('eye')}فتح</a><a class="btn btn-secondary btn-sm" href="${dl(x[3])}" target="_blank" rel="noopener" data-act="dl" data-name="${esc(x[0])}" data-size="${x[2]}">${I('download')}تحميل</a></div></div>`}).join('')}
</div><div class="df">${I('info')}"فتح" يعرض الملف في Google Drive، و"تحميل" ينزّل نسخة منه.</div></aside>`};
const fab=k=>filesOf(k)?`<button class="fab" data-act="files" aria-controls="drw">${I('folder')}<span class="lbl">ملفات الصفحة</span><span class="n">${filesOf(k).length}</span></button>`:'';
const card=(h,sub,body,extra='',id='')=>`<div class="card card-b"${id?` id="${id}"`:''}>${h?`<div class="card-h"><div><h3>${h}</h3>${sub?`<p>${sub}</p>`:''}</div>${extra}</div>`:''}${body}</div>`;
const snav=(items,prog=true)=>`<nav class="card snav" aria-label="أقسام التقرير"><button class="snav-t" data-act="snav" aria-expanded="true">في هذا التقرير${I('chevd','cv')}</button><div class="snav-l">${items.map((s,i)=>`<a href="#" class="${i===0?'on':''}" data-act="to" data-t="${s[0]}">${s[1]}</a>`).join('')}${prog?`<div class="prog"><i></i></div><div class="pt">قرأت <span class="num pv">0%</span> من التقرير</div>`:''}</div></nav>`;
const pn=cur=>{const i=SEQ.findIndex(s=>s[0]===cur);const pr=SEQ[i-1],nx=SEQ[i+1];return `<nav class="pn" aria-label="التنقل بين التقارير">${pr?`<a class="card pnb" href="#${pr[0]}">${I('chevr','lg')}<span><small>التقرير السابق</small><b>${pr[1]}</b></span></a>`:'<span></span>'}${nx?`<a class="card pnb nx" href="#${nx[0]}"><span><small>التقرير التالي</small><b>${nx[1]}</b></span>${I('chev','lg')}</a>`:'<span></span>'}</nav>`};
const chips=list=>`<div class="chips" role="group">${list.map((c,i)=>`<button class="chip ${i===0?'on':''}" data-act="chip" data-v="${c[0]}" aria-pressed="${i===0}">${c[1]}${c[2]!=null?` <span class="n">${c[2]}</span>`:''}</button>`).join('')}</div>`;
const fempty=t=>`<div class="empty fempty" hidden><span class="tile">${I('search')}</span><b style="color:var(--head)">لا توجد نتائج</b>${t}<button class="btn btn-secondary btn-sm" data-act="fclear">مسح البحث</button></div>`;
const stat=s=>`<div class="card stat"><span class="tile">${I(s[0])}</span><span><span class="v">${s[1]}</span><span class="l">${s[2]}</span>${s[3]?`<span class="d ${s[4]}">${N(s[3])}</span>`:''}</span></div>`;

/* ---------- pages ---------- */
const PG={};
/* صور الهيرو: صور حقيقية من ملفات الجامعة وفيديوهات حفل التخرج · [الملف، التعليق] */
const HERO=[['campus','حرم الجامعة بمدينة بدر'],['pharmacy','كلية الصيدلة'],['graduation','حفل التخرج 2026'],['dentistry','كلية طب الفم والأسنان'],['courtyard','ساحة الخدمات الطلابية'],['ceremony','حفل التخرج 2026'],['padel','ملاعب البادل']];
const heroSlides=()=>`<div class="hero-sl" role="group" aria-label="صور من الجامعة">${HERO.map((h,i)=>`<img ${i?`data-src`:'src'}="assets/img/hero/${h[0]}.jpg" alt="${h[1]}" class="${i?'':'on'}"${i?' aria-hidden="true"':''}>`).join('')}</div>
<div class="hero-ct"><span class="cap">${HERO[0][1]}</span><span class="dots">${HERO.map((h,i)=>`<button type="button" class="${i?'':'on'}" aria-label="الصورة ${i+1}: ${h[1]}"${i?'':' aria-current="true"'}></button>`).join('')}</span><button type="button" class="pp" aria-label="إيقاف تبديل الصور"></button></div>`;
PG.home=()=>`
<section class="hero">${heroSlides()}<div class="container">
 <div><span class="eyebrow">العام الجامعي 2025/2026</span><h1>الدليل الرقمي والتقرير السنوي للجامعة المصرية الروسية</h1><p>الكليات وأبحاثها، وتقارير الجامعة المعتمدة، والخدمات داخل الحرم، في مكان واحد وبمصادرها الأصلية.</p>
 <form class="bigsearch" data-form="search" role="search"><label class="in">${I('search')}<input name="q" type="search" placeholder="ابحث عن كلية، تقرير، بحث، أو كافيه…" aria-label="بحث"></label><button class="btn btn-accent" type="submit">بحث</button></form>
 <div class="popular">الأكثر بحثاً: <a class="t" href="#research">أبحاث Scopus</a><a class="t" href="#annual">التقرير السنوي</a><a class="t" href="#faculty-ai">كلية الذكاء الاصطناعي</a></div></div>
</div></section>
<div class="container lift"><div class="stats">
 ${[['building','8','كليات بالجامعة'],['users',facData().sum,`طالب مقيّد في ${facData().n} كليات · ${ENR_YEAR}`],['flask','293','بحث على Scopus في 2026 (أولي)','يُستكمل الحصر في يوليو 2027',''],['cup','25','منفذ خدمة داخل الحرم']].map(stat).join('')}
</div>${homeDuo()}</div>
${window.ERU_DASH?ERU_DASH():''}${AU().isAdmin?`<div class="container"><a class="card pnb" href="#users" style="margin-top:16px"><span class="tile">${I('users','lg')}</span><span><small>لوحة الإدارة</small><b>إدارة المستخدمين وصلاحيات الدخول</b></span>${I('chev','lg')}</a></div>`:''}
<section class="sec"><div class="container">
 <div class="sec-h"><div><h2>أقسام الموقع</h2><p>كل قسم بمصادره وملفاته الأصلية</p></div></div>
 <div class="areas">
 ${[['faculties','building','الكليات','8 كليات: أعداد الطلاب والبرامج والمعامل ونسب النجاح','8 كليات'],['research','flask','البحث العلمي وتصنيفات الجامعة','أبحاث Scopus لكل كلية، وقائمة الأبحاث المنشورة في 2026، وموقف الجامعة في التصنيفات العربية والدولية','326 بحثاً'],['reports','file','تقارير الجامعة','فصول التقرير السنوي: التنسيق والقبول، البنية التحتية والكافيهات، الموارد البشرية، ضمان الجودة، وغيرها','14 تقريرًا'],['partners','globe','الشراكات والتعاون','اتفاقيات الجامعة مع جامعات روسية وجهات محلية وشركات','69 اتفاقية'],['admission','users','التنسيق والقبول','المتقدمون والمقبولون 2026/2027 والمنح والدعم الطلابي','3,937 مقبول']].map((a,i)=>`<a class="card area" href="#${a[0]}"><span class="tile ${i===2?'burg':''}">${I(a[1],'lg')}</span><h3>${a[2]}</h3><p>${a[3]}</p><span class="more"><span>${a[4]}</span>${I('chev')}</span></a>`).join('')}
 </div>
</div></section>
<section class="sec" style="padding-top:0"><div class="container">
 <div class="sec-h"><div><h2>أحدث التقارير المعتمدة</h2><p>اعرض التقرير داخل الموقع أو افتح الملف الأصلي</p></div><a class="link" href="#reports">كل التقارير ${I('chev')}</a></div>
 <div class="card rows">
 ${[['annual','pdf','التقرير السنوي لكلية طب الفم والأسنان 2025-2026','معتمد وفق معايير الاعتماد المؤسسي · 2.7 MB','تقرير كلية'],['research','pdf','تقرير الأبحاث العلمية 2026','ERU Scientific Researches 2026 · 1.4 MB','بحث علمي'],['digital','doc','تقرير التحول الرقمي وميكنة الجامعة','الفصل السادس · 18 KB','تحول رقمي'],['infra','pdf','تقرير الوضع الحالي للجامعة','الفصل السابع · 1.6 MB','بنية تحتية']].map(r=>`<div class="row"><span class="ft ${r[1]}">${FT[r[1]]}</span><span><b>${r[2]}</b><small>${r[3]}</small></span><span class="badge">${r[4]}</span><a class="btn btn-secondary btn-sm" href="#${r[0]}">عرض التقرير ${I('chev')}</a></div>`).join('')}
 </div>
</div></section>`;

PG.reports=()=>pageHead(['تقارير الجامعة'],'تقارير الجامعة','كل التقارير المعتمدة في مكان واحد: ملخص واضح لكل تقرير، وعرض تفصيلي، والملف الأصلي للتحميل.',[['file','14 تقريرًا'],['folder','مجلد ERU LINK files'],['cal','2025/2026']])+`
<div class="container" style="padding-block:28px">${chapterMap()}</div><div class="container" style="padding-bottom:28px" data-scope>
 <div class="toolbar"><label class="field">${I('search')}<input data-search type="search" placeholder="ابحث في التقارير…" aria-label="ابحث في التقارير"></label>${chips([['all','الكل',14],['acad','أكاديمي وطلاب',8],['build','البنية والمشروعات',2],['dq','تحول رقمي وجودة',2],['people','موارد بشرية',1],['media','إعلام وتسويق',1]])}</div>
 <div style="display:grid;gap:14px;margin-top:14px">
 ${[['annual','acad','award','','التقرير السنوي لكلية طب الفم والأسنان 2025-2026','تقرير معتمد مبني على معايير الاعتماد المؤسسي: التخطيط الاستراتيجي، القيادة والحوكمة، أعضاء هيئة التدريس، الطلاب والخريجون، وغيرها.',[['1,317','طالب'],['112','عضو هيئة تدريس'],['8','دفعات تخرجت']],'تقرير سنوي للكلية معتمد … (1-1-3).pdf · 2.7 MB','أكاديمي'],
 ['admission','acad','users','','التنسيق والقبول وشئون الطلاب 2026/2027','مواعيد التنسيق، والمتقدمون والمقبولون ونسب القبول في كل كلية، والتحويلات، ومقارنة المقبولين الجدد بـ 2025.',[['4,576','متقدم'],['3,937','مقبول'],['+45.4%','نمو عن 2025']],'أعداد المتقدمين والمقبولين والدعم الطلابي والتخفيضات.docx · 137 KB','طلاب','admDoc'],
 ['grants','acad','award','','المنح الدراسية والدعم الطلابي','المنح والتخفيضات من يناير حتى نوفمبر 2026 حسب الكلية ونوع المنحة.',[['19,687,781','جنيه إجمالي الدعم'],['1,355','استفادة'],['10','أنواع منح']],'نفس الملف · الفصل الثالث','طلاب','admDoc'],
 ['research','acad','flask','','تقرير الأبحاث العلمية 2026','قائمة الأبحاث المنشورة في 2026 بالمؤلفين والمجلات وعدد الاستشهادات.',[['326','بحثاً'],['26','أعلى استشهاد']],"ERU'Scientific Reseaches2026 Report.pdf · 1.4 MB",'أكاديمي'],
 ['partners','acad','globe','','الشراكات والتعاون الدولي','اتفاقيات الجامعة وكلياتها مع جامعات روسية وجهات حكومية وبحثية وشركات، بتواريخها ومجالاتها.',[['69','اتفاقية'],['6','دولية'],['13','في 2025–2026']],'بيان بالاتفاقيات.docx · 39 KB','شراكات','partnersDoc'],
 ['digital','dq','monitor','','التحول الرقمي وميكنة الجامعة','بوابة الطالب الإلكترونية (LMS وSIS) ومنظومة قواعد البيانات ونظم المعلومات.',[['2','بوابة'],['9','قواعد بيانات']],'تقرير التحول الرقمي وميكنة الجامعة.docx · 18 KB','تحول رقمي'],
 ['infra','build','building','burg','الوضع الحالي للبنية التحتية','المنشآت القائمة وموقف الأعمال الفنية وما تمت إضافته خلال 2026 بتكلفته.',[['6','معامل جديدة'],['151','جهاز تكييف'],['25','منفذ خدمة']],'تقرير الوضع الحالي ERU.pdf · 1.6 MB','بنية ومشروعات'],
 ['hr','people','users','','الموارد البشرية','أعضاء هيئة التدريس والهيئة المعاونة في الكليات الثماني لسنتين، والجهاز الإداري، والتعيينات وانتهاء الخدمة.',[['460','عضو هيئة تدريس'],['497','هيئة معاونة'],['799','موظف إداري']],'مجمع.xlsx · 30 KB','موارد بشرية','hrFaculty'],
 ['activities','acad','award','','الأنشطة الطلابية','ملف إنجازات الأنشطة المعتمد لعام 2026: الإحصاء والجوائز وقصص النجاح وسجل الأنشطة وأنشطة كل كلية.',[['241','نشاطًا'],['50','زيارة ميدانية'],['33','مشاركة دولية']],'ملف الإنجازات للأنشطة 2026 · 3 ملفات PDF','أنشطة','act1'],
 ['marketing','media','chart','','التسويق والتواصل الاجتماعي','منشورات الحسابات الرسمية على إنستجرام وفيسبوك وتيك توك منذ بداية 2026: التصنيف والتفاعل والسجل التفصيلي.',[[String(MKT.length),'منشورًا'],[String(mkIG.length),'محتوى فريدًا'],[String(MKT_EVENTS.length),'فعالية قيد التحقق']],'الحسابات الرسمية للجامعة · جُمعت في '+MKT_AT,'تسويق'],
 ['future','build','rocket','','المشروعات المستقبلية','ثمانية مشروعات للتوسع والتطوير، منها مبنى رقم 21 وامتداد مبنى المعامل.',[['8','مشروعات'],['17,515','م² مبنى 21']],'تقرير مشروعات ERU الجامعة المستقبلية.pdf · 4.4 MB','بنية ومشروعات'],
 ['sice','acad','flask','','مركز تميز العلوم والابتكار','أداء المركز من يناير 2025 حتى نوفمبر 2026: المحاضرات وورش العمل والتعاون مع الصناعة والمشروعات البحثية والنشر العلمي وبراءات الاختراع.',[[String(SICE_REFS.length),'بحثًا'],[String(SICE_PAT.length),'براءات اختراع'],[String(SICE_LECT.length),'محاضرات عامة']],'تقرير أداء مركز تميز العلوم والابتكار.pdf · 399 KB','بحث وابتكار'],
 ['ranking','acad','trophy','','تصنيفات الجامعة','موقف الجامعة في 13 تصنيفًا عالميًا وعربيًا، والتحليل الاستراتيجي لأدائها في التصنيف العربي للجامعات (ARU) 2023 – 2026.',[[String(RANKS.length),'تصنيفًا'],['<span dir="ltr">1601–1800</span>','الفئة في THE العالمي 2027'],['470.65','درجة ARU من 1000']],'التحليل الاستراتيجي … التصنيف العربي للجامعات.pdf · 726 KB','تصنيف','aru'],
 ['qa','dq','shield','gold','أعمال مركز ضمان الجودة','أعمال المركز من يناير حتى أكتوبر 2026: الخطة الاستراتيجية والتدريب وزيارات الاعتماد.',[['9','فعاليات تدريبية'],['4/3/2026','اعتماد الخطة']],'تقرير عن أعمال مركز ضمان الجودة.docx','جودة']].map(r=>{const fk=r[9]||r[0],F=D[fk];const v_=`<a class="btn btn-primary" href="#${r[0]}">عرض التقرير ${I('chev')}</a>`;return `<div class="card rep" data-item data-cat="${r[1]}"><span class="tile ${r[3]}">${I(r[2],'lg')}</span><div><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><h3>${r[4]}</h3><span class="badge gray">${r[8]}</span></div><p>${r[5]}</p><div class="kv">${r[6].map(k=>`<div><b>${k[0]}</b>${k[1]}</div>`).join('')}</div><div class="src">${I('file')}<span>${r[7]}</span></div></div><div class="acts">${v_}${F?`<a class="btn btn-secondary" href="${dl(F[3])}" target="_blank" rel="noopener" data-act="dl" data-name="${esc(F[0])}" data-size="${F[2]}">${I('download')}الملف الأصلي</a>`:''}</div></div>`}).join('')}
 ${fempty('جرّب كلمة أخرى أو اختر "الكل".')}
 </div>
</div>`;

PG.annual=(q,o={})=>pageHead(o.crumbs||['تقارير الجامعة','التقرير السنوي للكلية'],'التقرير السنوي لكلية طب الفم والأسنان 2025-2026','تقرير معتمد مبني على معايير الاعتماد المؤسسي · برنامج بكالوريوس طب الفم والأسنان (5 سنوات + سنة امتياز)',[['file','PDF · 2.7 MB'],['cal','2025-2026'],['award','معايير الاعتماد المؤسسي']])+`
<div class="container lay">
 ${snav([['s-num','أرقام الكلية'],['s-ov','نظرة عامة'],['s-acc','محطات الاعتماد'],['s-adm','الجهاز الإداري'],['s-lead','القيادات'],['s-labs','المعامل التعليمية']])}
 <div class="stack">
  <div class="stats" id="s-num">${[['users','1,317','طالب'],['award','112','عضو هيئة تدريس (62 معيّن + 50 منتدب)'],['users','116','هيئة معاونة (60 معيّن + 56 متعاقد)'],['grad','8','دفعات تخرجت']].map(stat).join('')}</div>
  ${card('نظرة عامة','من صفحات التعريف بالكلية',`<div class="facts">${[['سبتمبر 2013','تأسيس الكلية'],['سبتمبر 2014','بدء الدراسة'],['2018/2019','تخرج أول دفعة'],['بكالوريوس طب الفم والأسنان','البرنامج الوحيد بالكلية'],['5 سنوات + سنة امتياز','مدة الدراسة'],['ميدان الروسية · مدينة بدر','العنوان']].map(f=>`<div class="fact"><b>${f[0]}</b><span>${f[1]}</span></div>`).join('')}</div>`,'','s-ov')}
  <div class="split">
   ${card('الجهاز الإداري','عدد الإداريين بالكلية',`<div class="colbars"><div><b>131</b><i style="height:99px"></i></div><div><b>197</b><i style="height:150px"></i></div><div><b>191</b><i style="height:145px"></i></div></div><div class="colx"><span>2023/24</span><span>2024/25</span><span>2025/26</span></div><p class="cap" style="margin-top:8px">${I('info')} زيادة ${N('46%')} بين 2023/24 و2025/26</p>`,'','s-adm')}
   ${card('محطات الاعتماد والجودة','الخطة الاستراتيجية للكلية 2025–2030',`<div class="tl">${[['19/5/2025','عرض صياغة الرؤية والرسالة ونتيجة الاستبيان على مجلس الكلية'],['4/6/2025','اعتماد الرؤية والرسالة · قرار مجلس الكلية رقم 116'],['30/10/2025','المراجعة الخارجية من الهيئة القومية لضمان جودة التعليم والاعتماد'],['2025–2030','الخطة الاستراتيجية للكلية']].map(t=>`<div><b>${t[0]}</b><span>${t[1]}</span></div>`).join('')}</div>`,'','s-acc')}
  </div>
  ${card('قيادات الكلية والجودة','كما وردت في التقرير',`<div class="people">${[['أ.د. خالد محمد توفيق','عميد الكلية'],['أ.د. أحمد سمير خيرالله','وكيل الكلية لشئون التعليم والطلاب'],['أ.د. نورهان عبدالوهاب الدقي','وكيل الكلية لشئون خدمة المجتمع وتنمية البيئة'],['أ.م.د. رغدا عبدالحليم حلمي','مدير وحدة ضمان الجودة'],['أ.د. أميرة فريد','رئيس قسم العلاج التحفظي'],['د. أماني عامر','رئيس لجنة مكافحة العدوى']].map(p=>`<div class="person"><span class="av">${p[0].replace(/^\S+\s/,'').charAt(0)}</span><span><b>${p[0]}</b><small>${p[1]}</small></span></div>`).join('')}</div>`,'','s-lead')}
  ${card('المعامل التعليمية','10 معامل',`<div class="taglist">${DLABS.map(l=>`<span>${l}</span>`).join('')}</div>`,'','s-labs')}
  ${o.nav||pn('annual')}
 </div>
</div>`;

const RS_HOME='البحث العلمي وتصنيفات الجامعة';
const rsTabs=on=>`<nav class="tabs rs-tabs" aria-label="أقسام الصفحة">${[['research','flask','البحث العلمي'],['ranking','trophy','تصنيفات الجامعة']].map(t=>`<a href="#${t[0]}" class="${t[0]===on?'on':''}"${t[0]===on?' aria-current="page"':''}>${I(t[1])}${t[2]}</a>`).join('')}</nav>`;
const rkSub=on=>`<div class="chips rk-sub" role="group" aria-label="أجزاء التصنيف">${[['ranking','كل التصنيفات',RANKS.length],['aru','التصنيف العربي (ARU)'],['scholars','<span dir="ltr">Top 1000 Scholar</span>',SCHOLARS.length]].map(t=>`<a class="chip ${t[0]===on?'on':''}" href="#${t[0]}"${t[0]===on?' aria-current="page"':''}>${t[1]}${t[2]?` <span class="n">${t[2]}</span>`:''}</a>`).join('')}</div>`;
PG.research=()=>pageHead([RS_HOME],RS_HOME,'أبحاث كليات الجامعة على منصة Scopus لعامي 2025 و2026 وقائمة الأبحاث المنشورة في تقرير 2026، وموقف الجامعة في التصنيفات العربية والدولية.',[['flask','Scopus'],['trophy','13 تصنيفًا'],['file','4 ملفات مصدر']])+`
<div class="container" style="padding-block:20px 28px;display:grid;gap:20px">
 ${rsTabs('research')}
 <div class="stats">${[['flask','293','بحث على Scopus في 2026 (أولي)','يُستكمل الحصر في يوليو 2027',''],['chart','337','بحث على Scopus في 2025'],['file','326','بحثاً في تقرير الأبحاث 2026'],['award','26','استشهاداً لأكثر بحث مُستشهد به']].map(stat).join('')}</div>
 <div class="split">
  ${card('أبحاث Scopus حسب الكلية','من ملف أبحاث الكليات في منصة Scopus',`<div class="hbar h"><span>الكلية</span><span class="legend"><span><i style="background:var(--navy-100)"></i>2025</span><span><i style="background:var(--navy)"></i>2026</span></span><span class="v">2025</span><span class="v">2026</span></div>${SC.map(r=>`<div class="hbar"><span>${r[0]}</span><span class="t">${r[1]==null?'<span class="cap">لا توجد أبحاث مسجلة</span>':`<i class="a" style="width:${r[1]/227*100}%"></i><i class="b" style="width:${r[2]/227*100}%"></i>`}</span><span class="v">${r[1]??'–'}</span><span class="v b">${r[2]??'–'}</span></div>`).join('')}<div class="hbar tot"><span>الإجمالي</span><span></span><span class="v">337</span><span class="v b">293</span></div><p class="sc-note">${I('info')}<span>${SC_NOTE}، ومن ثَمّ فإن المقارنة بعام 2025 غير نهائية.</span></p>`)}
  ${card('الأبحاث المنشورة في 2026','من تقرير ERU Scientific Researches 2026',`<div class="toolbar"><label class="field">${I('search')}<input id="pq" type="search" placeholder="ابحث بالعنوان أو المؤلف أو المجلة…" aria-label="ابحث في الأبحاث" value="${esc(S.rq)}"></label><div class="dd"><button class="select" data-act="sort-t" aria-haspopup="listbox" aria-expanded="false"><span id="sortl"></span>${I('chevd','cv')}</button><div class="ddm" role="listbox"><button role="option" data-act="sort" data-v="cite">الأكثر استشهاداً</button><button role="option" data-act="sort" data-v="num">حسب الترتيب في التقرير</button></div></div></div><div id="pubs"></div><div class="pager"><span id="pinfo"></span><span class="p" id="pnums"></span></div>`,'','pubcard')}
 </div>
 <div class="note">${I('info')}<span>تقرير الأبحاث 2026 لا يحدد الكلية التابع لها كل بحث، لذلك تُعرض القائمة كاملة مع البحث والترتيب، وتُعرض أعداد كل كلية من ملف Scopus.</span></div>
 ${aruTeaser()}
 ${pn('research')}
</div>`;
const pubsFilter=()=>{const q=S.rq.trim().toLowerCase();let a=PUBS.filter(p=>!q||(p[1]&&(p[1]+' '+p[2]+' '+p[3]).toLowerCase().includes(q)));if(S.sort==='cite')a=a.slice().sort((x,y)=>(y[4]??-1)-(x[4]??-1)||x[0]-y[0]);return a};
const TOP=Math.max(...PUBS.map(p=>p[4]??0));
const renderPubs=()=>{const box=document.getElementById('pubs');if(!box)return;const a=pubsFilter();const pages=Math.max(1,Math.ceil(a.length/PER));S.page=Math.min(Math.max(1,S.page),pages);const st=(S.page-1)*PER;
 box.innerHTML=a.length?a.slice(st,st+PER).map(p=>p[1]?`<div class="pub"><div><div class="ti">${esc(p[1])}</div><div class="au">${esc(p[2])}</div><div class="jo"><span class="no">#${p[0]}</span>${esc(p[3])} · 2026</div></div><div class="cite ${p[4]===TOP?'top':''}"><b>${p[4]}</b><span>استشهاد</span></div></div>`:`<div class="pub"><div><div class="ti unread">تعذّر قراءة هذا البحث من الملف</div><div class="jo"><span class="no">#${p[0]}</span></div></div><div class="cite"><b>–</b><span>استشهاد</span></div></div>`).join(''):`<div class="empty" style="margin:12px 0"><span class="tile">${I('search')}</span><b style="color:var(--head)">لا توجد نتائج لـ "${esc(S.rq)}"</b>جرّب كلمة أخرى<button class="btn btn-secondary btn-sm" data-act="pclear">مسح البحث</button></div>`;
 document.getElementById('pinfo').innerHTML=a.length?`عرض ${N((st+1)+'–'+Math.min(st+PER,a.length))} من ${N(a.length)}`:'';
 const win=[];const add=n=>{if(n>=1&&n<=pages&&!win.includes(n))win.push(n)};add(1);for(let i=S.page-1;i<=S.page+1;i++)add(i);add(pages);win.sort((x,y)=>x-y);
 let h=`<button class="pa" data-act="pg" data-v="${S.page-1}" ${S.page<=1?'disabled':''} aria-label="الصفحة السابقة">${I('chevr')}</button>`;let prev=0;for(const n of win){if(n-prev>1)h+='<span class="gap">…</span>';h+=`<button data-act="pg" data-v="${n}" class="${n===S.page?'on':''}" ${n===S.page?'aria-current="page"':''}>${n}</button>`;prev=n}
 h+=`<button class="pa" data-act="pg" data-v="${S.page+1}" ${S.page>=pages?'disabled':''} aria-label="الصفحة التالية">${I('chev')}</button>`;document.getElementById('pnums').innerHTML=h;
 document.getElementById('sortl').textContent=S.sort==='cite'?'الأكثر استشهاداً':'حسب الترتيب في التقرير';
 document.querySelectorAll('[data-act=sort]').forEach(b=>b.setAttribute('aria-selected',b.dataset.v===S.sort))};

const facCmpAll=()=>{const R=FAC.filter(f=>ENR[f[0]]).map(f=>[f[1],enrTotalP(f[0]),enrTotal(f[0]),f[0]]),both=R.filter(r=>r[1]!=null),sa=both.reduce((t,r)=>t+r[1],0),sb=both.reduce((t,r)=>t+r[2],0),miss=R.filter(r=>r[1]==null);
 const rows=[...R].sort((x,y)=>(y[1]==null?-1e9:(y[2]-y[1])/y[1])-(x[1]==null?-1e9:(x[2]-x[1])/x[1]));
 return card('أعداد الطلاب بين العامين الجامعيين',`${N(ENR_PREV_YEAR)} مقارنة بـ ${N(ENR_YEAR)} · ${nf(both.length)} كليات تتوفر لها إحصائيتا العامين · مرتبة حسب نسبة التغير`,`<div class="split" style="grid-template-columns:repeat(auto-fit,minmax(320px,1fr))"><div>${cmpBars(rows.map(r=>[r[0],r[1],r[2]]))}</div>
<div class="tbl-w"><table class="ac-tb"><thead><tr><th>الكلية</th><th>${N(ENR_PREV_YEAR)}</th><th>${N(ENR_YEAR)}</th><th>التغير</th></tr></thead><tbody>${rows.map(r=>`<tr><th><a href="#faculty-${r[3]}">${r[0]}</a></th><td>${r[1]==null?'<span class="na">غير متاح</span>':nf(r[1])}</td><td>${nf(r[2])}</td><td>${r[1]==null?'<span class="na">–</span>':dlt(r[1],r[2])}</td></tr>`).join('')}</tbody>
<tfoot><tr><th>إجمالي الكليات المقارنة</th><td>${nf(sa)}</td><td>${nf(sb)}</td><td>${dlt(sa,sb)}</td></tr></tfoot></table></div></div>
${miss.length?`<p class="src-l">${I('info')}<span>لم تُرسل إحصائية ${N(ENR_PREV_YEAR)} لكلية ${miss.map(r=>r[0]).join(' وكلية ')}، ولذلك استُبعدت من إجمالي المقارنة. الأعداد تشمل طلاب الدراسات العليا حيثما وردت.</span></p>`:''}<p class="src-l">${I('info')}<span>لعرض المقارنة التفصيلية بالتخصصات والمستويات، افتح صفحة الكلية واختر «المقارنة بين العامين» في تبويب الطلاب.</span></p>`)};
PG.faculties=()=>pageHead(['الكليات'],'الكليات','ثماني كليات. اختر كلية لعرض أعداد طلابها وبرامجها وأبحاثها ومعاملها.',[['building','8 كليات'],['users',`${facData().sum} طالب مقيّد · ${ENR_YEAR}`]])+`
<div class="container" style="padding-block:28px" data-scope>
 <div class="toolbar"><label class="field">${I('search')}<input data-search type="search" placeholder="ابحث عن كلية أو برنامج…" aria-label="ابحث عن كلية"></label>${chips([['all','الكل',8],['data','لها بيانات طلاب',facData().n]])}</div>
 <div class="fgrid" style="margin-top:14px">${FAC.map(f=>`<a class="card fac" href="#faculty-${f[0]}" data-item data-cat="${f[3]?'data':''}"><div class="top"><span class="tile">${I(f[2])}</span><h3>كلية ${f[1]}</h3></div><div class="kv"><div>${f[3]?`<b>${f[3]}</b>`:'<span class="na">لا توجد بيانات</span><br>'}طالب</div><div>${f[4]?`<b>${f[4]}</b>`:'<span class="na">–</span><br>'}بحث Scopus 2026</div></div>${f[6].length?`<div class="tags">${f[6].map(t=>`<span>${t}</span>`).join('')}</div>`:'<span class="cap">بانتظار بيانات الكلية</span>'}<span class="link" style="font-size:14px">عرض الكلية ${I('chev')}</span></a>`).join('')}</div>
 ${fempty('جرّب اسم كلية أو برنامج آخر.')}
</div>
<div class="container" style="padding-bottom:28px">${facCmpAll()}</div>`;

const facNav=(pr,nx)=>`<nav class="pn" aria-label="التنقل بين الكليات">${pr?`<a class="card pnb" href="#faculty-${pr[0]}">${I('chevr','lg')}<span><small>الكلية السابقة</small><b>كلية ${pr[1]}</b></span></a>`:'<span></span>'}${nx?`<a class="card pnb nx" href="#faculty-${nx[0]}"><span><small>الكلية التالية</small><b>كلية ${nx[1]}</b></span>${I('chev','lg')}</a>`:'<span></span>'}</nav>`;
const facPage=k=>{const f=facBy(k);const i=FAC.indexOf(f),pr=FAC[i-1],nx=FAC[i+1];
 const meta=[];if(f[3])meta.push(['users',f[3]+' طالب · '+ENR_YEAR]);if(f[4]!=null)meta.push(['flask',f[4]+' بحث Scopus 2026']);if(k==='ai')meta.push(['cpu','6 معامل جديدة']);if(k==='dent')meta.push(['award','10 معامل تعليمية']);
 const desc=f[6].length?(f[6].length===1?f[6][0]:`${f[6].length} تخصصات: ${f[6].join(' · ')}`):'لم تتضمن الملفات بيانات تفصيلية عن هذه الكلية بعد.';
 const emp=(ic,t)=>`<div class="empty"><span class="tile">${I(ic)}</span><b style="color:var(--head)">${t}</b>لم تُرسل بعد. ستظهر هنا عند توفر ملفها.</div>`;
 const tabs=[['الطلاب',()=>facStudents(k)||emp('users','بيانات طلاب الكلية')],
  ['القبول والمنح',()=>facAdmission(k)||emp('check','بيانات القبول')],
  ['هيئة التدريس',()=>facStaff(k)||emp('users','أعداد أعضاء هيئة التدريس')],
  ['الأبحاث',()=>f[4]!=null?card('أبحاث Scopus','من ملف أبحاث الكليات',`<div class="colbars" style="height:140px"><div><b>${f[5]}</b><i style="height:${Math.max(6,Math.round(f[5]/Math.max(f[4],f[5])*100))}px"></i></div><div><b>${f[4]}</b><i style="height:${Math.max(6,Math.round(f[4]/Math.max(f[4],f[5])*100))}px"></i></div></div><div class="colx"><span>2025</span><span>2026</span></div><p class="sc-note">${I('info')}<span>${SC_NOTE}.</span></p><a class="link" href="#research" style="margin-top:14px">كل أبحاث الجامعة ${I('chev')}</a>`):`<div class="empty"><span class="tile">${I('flask')}</span><b style="color:var(--head)">لا توجد أبحاث مسجلة على Scopus</b>حسب ملف أبحاث الكليات لعامي 2025 و2026.</div>`],
  ['المعامل والتجهيزات',()=>k==='ai'?card('معامل الذكاء الاصطناعي الجديدة','من تقرير الوضع الحالي · 193 جهازاً بتكلفة 20,940,500 جنيه',`<div class="labs">${AILABS.map(l=>`<div><b>${l[1]}</b>معمل ${N(l[0])}</div>`).join('')}</div><a class="link" href="#infra" style="margin-top:14px">تقرير البنية التحتية ${I('chev')}</a>`):k==='dent'?card('المعامل التعليمية','10 معامل · من التقرير السنوي للكلية',`<div class="taglist">${DLABS.map(l=>`<span>${l}</span>`).join('')}</div><a class="link" href="#annual" style="margin-top:14px">التقرير السنوي للكلية ${I('chev')}</a>`):emp('cpu','بيانات معامل الكلية')]];
 if(actOf(k).length||actOf(k,ACTS25).length)tabs.push(['الأنشطة الطلابية',()=>facActs(k)]);
 if(facPartners(k))tabs.push(['الشراكات',()=>facPartners(k)]);
 if(S.tab>=tabs.length)S.tab=0;
 S.tabs=tabs;
 return pageHead(['الكليات','كلية '+f[1]],'كلية '+f[1],desc,meta)+`
<div class="container" style="padding-block:24px">
 ${k==='dent'?`<a class="card pnb" href="#annual" style="margin-bottom:16px;display:inline-flex">${I('award','lg')}<span><small>معتمد وفق معايير الاعتماد المؤسسي</small><b>التقرير السنوي للكلية 2025/2026</b></span></a>`:''}
 <div class="tabs" role="tablist">${tabs.map((t,j)=>`<button role="tab" data-act="tab" data-v="${j}" class="${j===S.tab?'on':''}" aria-selected="${j===S.tab}">${t[0]}</button>`).join('')}</div>
 <div id="tabp" role="tabpanel">${tabs[S.tab][1]()}</div>
 ${facNav(pr,nx)}
</div>`};

PG.digital=()=>pageHead(['تقارير الجامعة','التحول الرقمي'],'التحول الرقمي وميكنة الجامعة','مساران متكاملان: بوابة الطالب الإلكترونية، ومنظومة قواعد البيانات ونظم المعلومات، بالتعاون مع شركة انفورماتيك لبرمجيات التعليم.',[['globe','lms.eru.edu.eg'],['globe','sis.eru.edu.eg'],['file','Word · 18 KB']])+`
<div class="container lay">
 ${snav([['d-1','المسار الأول: بوابة الطالب'],['d-2','المسار الثاني: قواعد البيانات'],['d-3','شراكات التحول الرقمي']],false)}
 <div class="stack">
  ${card('المسار الأول: بوابة الطالب الإلكترونية','ما تقدمه لوحة الإدارة، وما يحصل عليه الطالب',`<div class="cmp"><div class="hd">${I('shield')}لوحة إدارة النظام · Admin Portal</div><div class="hd">${I('grad')}بوابة خدمات الطالب · Student Portal</div>${[['لوحة مؤشرات Dashboard','إحصاءات لحظية للطلاب حسب الكليات والبرامج والفرق','البيانات الشخصية','استعراض بيانات التواصل وتحديثها بأمان'],['المحتوى الأكاديمي','رفع المقررات والجداول وجداول الامتحانات','المقررات','الوصول للمقررات المسجلة وتوصيفاتها'],['أمن البيانات والصلاحيات','إنشاء الحسابات وتحديد الأدوار','الجداول','الاطلاع الفوري على الجداول والامتحانات'],['رصد النتائج','إدخال النتائج الفصلية والسنوية وإعلانها','النتائج','التقديرات والمعدلات التراكمية فور اعتمادها'],['الشكاوى والمقترحات','فرز آلي وتوجيه وتوثيق الردود','الشكاوى','تقديم الشكاوى ومتابعتها']].map(r=>`<div class="c"><b>${r[0]}</b>${r[1]}</div><div class="c"><b>${r[2]}</b>${r[3]}</div>`).join('')}</div>`,'','d-1')}
  ${card('المسار الثاني: منظومة قواعد البيانات','9 قواعد بيانات في 6 مجالات',`<div class="dbg">${[['الموارد البشرية والمالية','المرتبات، الحضور والانصراف، التقييم'],['الإدارة العليا والمراسلات','منظومة الاتصالات والمراسلات الإدارية'],['الموارد المالية','الحسابات العامة'],['المخازن والمشتريات','مراقبة المخزون'],['شئون الطلاب','أرشيف وثائق الطلاب'],['شئون الطلاب','أرشيف نتائج الطلاب'],['شئون الطلاب','تنسيق الطلاب Admission'],['البرامج الأكاديمية','تسجيل الطلاب بنظام الساعات المعتمدة'],['الخريجون','خريجو كليات الجامعة']].map((d,i)=>`<div class="dbi"><span class="n">${i+1}</span><span><b>${d[1]}</b><small>${d[0]}</small></span></div>`).join('')}</div>`,'','d-2')}
  ${card('شراكات داعمة للتحول الرقمي',`${PARTNERS.filter(p=>p[9]).length} اتفاقيات من بيان الاتفاقيات (الفصل الخامس)`,`<div class="dbg">${PARTNERS.filter(p=>p[9]).map((p,i)=>`<div class="dbi"><span class="n">${i+1}</span><span><b>${p[1]}</b><small>${p[3]} · ${p[6]}</small></span></div>`).join('')}</div><a class="link" href="#partners" style="margin-top:14px">كل الاتفاقيات ${I('chev')}</a>`,'','d-3')}
  ${pn('digital')}
 </div>
</div>`;

/* الزراعة وتنسيق الموقع ومكافحة الآفات · البيانات في data/green.js */
const greenSec=()=>{const tot=GRN_NURS.reduce((t,r)=>t+r[1],0),crt=GRN_COURTS.reduce((t,r)=>t+r[1],0),pots=GRN_POTS[0]+GRN_POTS[1],top=GRN_NURS.slice(0,8),rest=GRN_NURS.slice(8);
 return `<section class="grn" id="green"><div class="sec-h"><div><h2>موقف الزراعة</h2><p>المسطحات الخضراء وتنسيق الموقع ومكافحة الآفات · من تقرير إدارة الزراعة لعام 2026</p></div></div>
 <div class="stats">${[['award',nf(tot),`شتلة ونبات من إنتاج مشتل الجامعة، من ${nf(GRN_NURS.length)} نوعًا`],['building',nf(GRN_HEDGE),'متر طولي من السور الشجري حول الجامعة'],['home',nf(pots),`أصيص نبات: ${nf(GRN_POTS[0])} خارجي و${nf(GRN_POTS[1])} داخلي`],['shield',nf(GRN_BLD.length),'مبنى ضمن برنامج مكافحة الحشرات والقوارض']].map(stat).join('')}</div>
 ${card('صور من الموقع','',`<div class="grn-g">${GRN_PICS.map(p=>`<figure><a href="assets/img/green/${p[0]}.jpg" target="_blank" rel="noopener"><img src="assets/img/green/${p[0]}.jpg" alt="${p[1]}" width="960" height="720" loading="lazy"></a><figcaption>${p[1]}</figcaption></figure>`).join('')}</div>`,'','grn-pics')}
 <div class="split" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,440px),1fr))">
  ${card('إنتاج مشتل الجامعة',`أعلى ${nf(top.length)} أنواع من حيث العدد`,hbars(top,'شتلة')+`<details class="more"><summary>باقي الأنواع (${rest.length})</summary><div class="taglist">${rest.map(r=>`<span>${r[0]} · ${nf(r[1])}</span>`).join('')}</div></details>`,'','grn-nurs')}
  ${card('برنامج الصيانة الدوري','الأعمال الثابتة على مدار العام',`<div class="list2">${GRN_CARE.map(c=>`<div>${I(c[0])}<span><b>${c[1]}</b><br>${c[2]}</span></div>`).join('')}</div>`,'','grn-care')}
  ${card('صيانة الملاعب',`${nf(crt)} ملاعب، وفق تعليمات الشركة المنفذة`,`<div class="list2">${GRN_COURTS.map(c=>`<div>${I('check')}<span><b>${c[0]}${c[1]>1?` (${nf(c[1])})`:''}</b><br>${c[2]}</span></div>`).join('')}</div>`,'','grn-courts')}
  ${card('مكافحة الحشرات والقوارض',`${nf(GRN_BLD.length)} مبنى: الكليات والإدارة والمكتبة والسكن الجامعي`,`<div class="list2">${GRN_PEST.map(c=>`<div>${I('check')}<span>${c}</span></div>`).join('')}</div><details class="more"><summary>المباني المشمولة (${GRN_BLD.length})</summary><div class="taglist">${GRN_BLD.map(b=>`<span>${b}</span>`).join('')}</div></details>`,'','grn-pest')}
 </div>
 ${card('أبرز الأعمال خلال 2026','بخلاف أعمال الصيانة والنظافة اليومية',`<details class="more"><summary>عرض الأعمال شهرًا بشهر</summary><div class="tbl-w"><table class="ac-tb grn-tb"><thead><tr><th>الشهر</th><th>أبرز الأعمال</th></tr></thead><tbody>${GRN_MONTHS.map(m=>`<tr><th>${m[0]}</th><td>${m[1]}</td></tr>`).join('')}</tbody></table></div></details>`,'','grn-year')}
 <p class="src-l">${I('file')}<span>المصدر: تقرير إدارة الزراعة ومكافحة الآفات 2026، الجامعة المصرية الروسية.</span></p></section>`};

PG.infra=()=>pageHead(['تقارير الجامعة','البنية التحتية'],'الوضع الحالي للجامعة','المنشآت القائمة، وموقف الأعمال الفنية، وما تم تحديثه وإضافته خلال 2026، وأعمال الزراعة ومكافحة الآفات.',[['file','PDF · 1.6 MB'],['shield','مستوفية لمتطلبات الدفاع المدني']])+`
<div class="container" style="padding-block:20px 28px;display:grid;gap:20px">
 ${inTabs('infra')}
 <div class="stats">${[['building','8','كليات متخصصة'],['cpu','193','جهازاً في 6 معامل للذكاء الاصطناعي'],['cal','151','جهاز تكييف جديد'],['cup','25','منفذ خدمة (حسب التقرير)']].map(stat).join('')}</div>
 <a class="card pnb" href="#infra" data-act="to" data-t="green"><span class="tile">${I('award','lg')}</span><span><small>المشتل والمسطحات الخضراء والملاعب ومكافحة الآفات، مع الصور</small><b>موقف الزراعة</b></span>${I('chevd','lg')}</a>
 ${card('مناطق الخدمات الطلابية والكافيتريات','القسم ثانياً-1 في التقرير · مع إحصائية الكافتريات',`<div class="cafe-sum"><div class="kvs">${[[CAFES.length,'مأكولات ومشروبات','cup'],[CAFE_SHOPS.filter(c=>c[1]==='lib').length,'مكتبات خدمات طلابية','file'],[CAFE_SHOPS.filter(c=>c[1]==='dent').length,'مستلزمات طب الأسنان','award']].map(k=>`<div><span class="tile">${I(k[2])}</span><b>${nf(k[0])}</b><small>${k[1]}</small></div>`).join('')}</div><p>تتوزع المنافذ على عدة مواقع داخل الحرم الجامعي بالقرب من أماكن تجمع الطلاب، وتتابعها الإدارة من حيث النظافة وجودة الخدمة والالتزام بالاشتراطات الصحية.</p><a class="btn btn-primary" href="#cafes">${I('cup')}كل الكافيهات والمكتبات (${nf(CAFES.length+CAFE_SHOPS.length)}) ${I('chev')}</a></div>`)}
 <div class="split" style="grid-template-columns:minmax(0,7fr) minmax(0,5fr)">
  ${card('أهم إضافات 2026 وتكلفتها','بالجنيه المصري كما وردت في التقرير',`<div class="money">${INFRA_COST.map(m=>`<div class="mo"><b>${m[0]}</b><span class="v">${m[2]}</span><span class="t"><i style="width:${(m[1]/INFRA_COST[0][1]*100).toFixed(1)}%"></i></span><small>${m[3]}</small></div>`).join('')}</div><h3 style="margin:22px 0 10px;font-size:15.5px">معامل الذكاء الاصطناعي · عدد الأجهزة</h3><div class="labs">${AILABS.map(l=>`<div><b>${l[1]}</b>معمل ${N(l[0])}</div>`).join('')}</div>`)}
  <div class="stack">
   ${card('موقف الأعمال الفنية','جميع البنود مكتملة',`<div class="checks">${['التشطيبات بجميع المباني','الأعمال الكهربائية','أنظمة التكييف','المصاعد','الإنذار والحريق','شبكات الإنترنت','مركز البيانات','كاميرات المراقبة','الصوتيات والمرئيات'].map(c=>`<div>${I('check')}${c}</div>`).join('')}</div>`)}
   ${card('إضافات أخرى في 2026','بدون تكلفة معلنة',`<div class="list2">${['تشغيل الطريق الخلفي للكليات لأول مرة','منطقة باركينج لسيارات الجولف','تطوير معامل كليتي الأسنان والفنون الجميلة','مظلات جديدة بالموقع العام','أبواب طوارئ جديدة وصيانة القائم','معمل التميز بالصيدلة و12 وحدة تخزين','تطوير السكن الجامعي'].map(c=>`<div>${I('check')}${c}</div>`).join('')}</div>`)}
  </div>
 </div>
 ${greenSec()}
 ${pn('infra')}
</div>`;

/* ---------- قبل وبعد 2026 · تبويب داخل البنية التحتية · البيانات في data/before-after.js ---------- */
const inTabs=on=>`<nav class="in-tabs" aria-label="أقسام البنية التحتية">${[['infra','الوضع الحالي','المنشآت والتكلفة والخدمات والزراعة',`<span class="tile">${I('building','lg')}</span>`],['before-after','قبل وبعد 2026',`فيديو و${nf(BA_PAIRS.length)} مقارنات بالصور ولوحة أرقام`,`<span class="in-ph"><img src="assets/img/ba/fine1-b.jpg" alt=""><img src="assets/img/ba/fine1-a.jpg" alt=""></span>`]].map(t=>`<a href="#${t[0]}" class="${t[0]===on?'on':''}${t[0]==='infra'?'':' hot'}"${t[0]===on?' aria-current="page"':''}>${t[3]}<span><b>${t[1]}</b><small>${t[2]}</small></span>${I('chev','lg')}</a>`).join('')}</nav>`;
const baImg=(f,alt)=>`<img src="assets/img/ba/${f}.jpg" alt="${esc(alt)}" width="820" height="634" loading="lazy" draggable="false">`;
const baCard=p=>`<article class="card ba" data-item data-cat="${p[1]}"><div class="ba-s" data-ba><div class="ba-i a">${baImg(p[0]+'-a',`${p[2]} بعد التطوير: ${p[4]}`)}<span class="ba-l">بعد</span></div><div class="ba-i b">${baImg(p[0]+'-b',`${p[2]} قبل التطوير: ${p[3]}`)}<span class="ba-l">قبل</span></div><input type="range" min="0" max="100" value="50" dir="ltr" aria-label="حدّ المقارنة بين صورتي قبل وبعد: ${esc(p[2])}"><span class="ba-h" aria-hidden="true"></span></div>
 <div class="ba-t"><h3>${p[2]}</h3><dl><div><dt>قبل</dt><dd>${p[3]}</dd></div><div class="a"><dt>بعد</dt><dd>${p[4]}</dd></div></dl>${p[5]?`<p>${I('info')}<span>${p[5]}</span></p>`:''}</div></article>`;
const baSet=(el,v)=>{v=Math.max(0,Math.min(100,v));el.style.setProperty('--p',v+'%');el.classList.toggle('no-a',v<12);el.classList.toggle('no-b',v>88);const i=el.querySelector('input');if(i)i.value=v};
const baGal=(A,n,cls='')=>{const f=a=>`<div class="ba-g ${cls}">${a.map(p=>`<figure><a href="assets/img/ba/${p[0]}.jpg" target="_blank" rel="noopener"><img src="assets/img/ba/${p[0]}.jpg" alt="${esc(p[1])}" loading="lazy"></a><figcaption><bdi>${p[1]}</bdi></figcaption></figure>`).join('')}</div>`;return f(A.slice(0,n))+(A.length>n?`<details class="more"><summary>باقي الصور (${A.length-n})</summary>${f(A.slice(n))}</details>`:'')};
PG['before-after']=()=>{const cnt=k=>BA_PAIRS.filter(p=>p[1]===k).length,tot=INFRA_COST.reduce((a,r)=>a+r[1],0),unc=INFRA_COST.filter(r=>r[5]).reduce((a,r)=>a+r[1],0),mil=v=>+(v/1e6).toFixed(1),ac=INFRA_AC.reduce((a,r)=>a+r[1],0),dev=AILABS.reduce((a,l)=>a+l[1],0),crt=GRN_COURTS.filter(c=>/البادل|البيكل/.test(c[0])).reduce((a,c)=>a+c[1],0);
 return pageHead(['تقارير الجامعة','البنية التحتية','قبل وبعد 2026'],'الجامعة قبل وبعد 2026','أعمال التطوير في الحرم الجامعي خلال 2026: فيديو، ومقارنات بالصور، وأرقام الإضافات وتكلفتها.',[['eye',`${BA_PAIRS.length} مقارنات بالصور`],['cal','2026']])+`
<div class="container" style="padding-block:20px 28px;display:grid;gap:20px" data-scope>
 ${inTabs('before-after')}
 <div class="stats">${[['eye',nf(BA_PAIRS.length),`مقارنات قبل وبعد في ${nf(BA_PLACES.length)} مواقع بالحرم`],['cpu',nf(dev),`جهازًا في ${nf(AILABS.length)} معامل جديدة للذكاء الاصطناعي`],['cal',nf(ac),'جهاز تكييف جديد'],['trophy',nf(crt),'ملاعب للبادل والبيكل بول']].map(stat).join('')}</div>
 <section class="ba-v" id="ba-video"><div class="ba-vt"><h2>إنجازات 2026 في فيديو</h2><p>جولة مصورة في أعمال التطوير: الموقع العام، والمباني والمنشآت، والخدمات الجامعية.</p><a class="btn btn-secondary" href="${view(D.baVideo[3])}" target="_blank" rel="noopener">${I('ext')}فتح على Google Drive</a></div>
 <video controls playsinline preload="none" poster="assets/img/ba/poster.jpg" width="1920" height="1080" aria-label="فيديو إنجازات 2026 قبل وبعد"><source src="assets/video/before-after-2026.mp4" type="video/mp4"></video></section>
 <div class="ba-d" id="ba-dash">
  ${card('تكلفة إضافات 2026','بالمليون جنيه، كما وردت في تقرير الوضع الحالي',`<p class="ba-tot"><b>${N(mil(tot))}</b><span>مليون جنيه إجمالي التكاليف المعلنة<small>منها ${nf(mil(unc))} مليون لمبنى الصيدلة تحتاج إلى تأكيد</small></span></p>`+hbars(INFRA_COST.map(r=>[r[4],mil(r[1])]),'مليون جنيه')+`<p class="src-l">${I('info')}<span>* رقم مبنى الصيدلة (${nf(mil(unc))} مليون) ورد في التقرير بصيغة غير واضحة "80,000,0000". الإجمالي من دونه ${nf(mil(tot-unc))} مليون جنيه.</span></p>`,'','ba-cost')}
  ${card('المقارنات حسب الموقع','عدد المقارنات المصورة في كل موقع',hbars(BA_PLACES.map(p=>[p[1],cnt(p[0])]),'مقارنة'))}
  ${card('أجهزة التكييف الجديدة',`${nf(ac)} جهازًا حسب القدرة`,hbars(INFRA_AC.map(r=>[`${N(r[0])} حصان`,r[1]]),'جهاز'))}
 </div>
 <div class="sec-h" style="margin:12px 0 0"><div><h2>قبل وبعد بالصور</h2><p>اسحب الخط الفاصل على الصورة للمقارنة بين الحالتين</p></div></div>
 ${chips([['all','الكل',BA_PAIRS.length],...BA_PLACES.map(p=>[p[0],p[1],cnt(p[0])])])}
 <div class="ba-w" id="ba-pairs">${BA_PAIRS.map(baCard).join('')}</div>
 ${card('لقطات من الحرم الجامعي','الموقع العام والمباني في 2026',baGal(BA_SCENES,8),'','ba-scenes')}
 ${card('منافذ الخدمات الجامعية','من صور التقرير',baGal(BA_OUTLETS,8,'w'),`<a class="link" href="#cafes">كل المنافذ ${I('chev')}</a>`,'ba-outlets')}
 <p class="src-l">${I('file')}<span>المصدر: الصور والفيديو من <a class="link" href="${view(D.beforeAfter[3])}" target="_blank" rel="noopener">${D.beforeAfter[0]}</a>. التكلفة وأعداد الأجهزة من <a class="link" href="${view(D.infra[3])}" target="_blank" rel="noopener">${D.infra[0]}</a>، وعدد الملاعب من تقرير إدارة الزراعة 2026.</span></p>
 ${pn('before-after')}
</div>`};

PG.future=()=>pageHead(['تقارير الجامعة','المشروعات المستقبلية'],'المشروعات المستقبلية والتوسعات','ثمانية مشروعات تطويرية. التقرير لا يتضمن تكاليف أو نسب إنجاز.',[['rocket','8 مشروعات'],['file','PDF · 4.4 MB']])+`
<div class="container" style="padding-block:28px" data-scope>
 <div class="toolbar">${chips([['all','الكل',8],['run','جارٍ التنفيذ',3],['plan','تصميم وتخطيط',3],['none','بدون تفاصيل',2]])}</div>
 <div class="pj" style="margin-top:14px">${[['استكمال السور والبوابات للأرض المضافة','badge gold','قارب الانتهاء','جارٍ استكمال التشطيب والمراجعة الفنية. الهدف تأمين حدود الأرض وتنظيم المداخل والمخارج.',0,'run'],['إنشاء مبنى رقم 21','badge','تصميم وتصاريح','الرسومات الهندسية وتصاريح الحفر وإدخال المرافق جارية. مدة المرحلة الثانية المعلنة 7 سنوات. كفاءة الأدوار 75%.',1,'plan'],['امتداد مبنى المعامل والورش','badge gold','الإنشاءات انتهت','جارٍ إعداد المواصفات الفنية تمهيداً لطرح مناقصة التشطيبات والتركيبات.',0,'run'],['امتداد مبنى كلية طب الأسنان','badge gray','بدون تفاصيل','ورد في التقرير بعنوان وصور فقط.',0,'none'],['استكمال امتداد المبنى الإداري','badge gray','بدون تفاصيل','ورد في التقرير بعنوان وصور فقط.',0,'none'],['تطوير الموقع العام والطريق الخلفي','badge gold','الطريق يعمل','تشغيل الطريق الخلفي للكليات لتخفيف الكثافات على الموقع العام.',0,'run'],['المخطط المرحلي للتوسعات','badge','تخطيط','توزيع المراحل على المخطط العام وتصور معماري للبوابة الرئيسية Gate No.1.',0,'plan'],['تطوير ميادين الجامعة · ERU Monument','badge','تصميم','نصب تذكاري للدوّار بثلاثة محاور: COLLABORATE · CONTAIN · ELEVATE.',0,'plan']].map((p,i)=>`<div class="card pjc" data-item data-cat="${p[5]}"><div class="top"><span class="n">${i+1}</span><h3>${p[0]}</h3><span class="${p[1]}">${p[2]}</span></div><p>${p[3]}</p>${p[4]?`<div class="areas4"><div><b>4,215</b>الأرضي م²</div><div><b>4,300</b>الأول</div><div><b>4,500</b>الثاني</div><div><b>4,500</b>الثالث</div></div>`:''}</div>`).join('')}</div>
 ${fempty('')}
 ${pn('future')}
</div>`;

PG.cafes=()=>{const all=[...CAFES.map(c=>[c,'food','مأكولات ومشروبات',CAFE_AR[c]]),...CAFE_SHOPS.map(c=>[c[0],c[1],c[2],''])],n=k=>all.filter(c=>c[1]===k).length;
 return pageHead(['تقارير الجامعة','الوضع الحالي','الكافيهات'],'الكافيهات والخدمات داخل الحرم','كل منافذ المأكولات والمشروبات ومكتبات الخدمات الطلابية ومستلزمات طب الأسنان، من إحصائية الكافتريات في الفصل السابع.',[['cup',`${n('food')} مأكولات ومشروبات`],['file',`${n('lib')+n('dent')} مكتبات ومستلزمات`]])+`
<div class="container" style="padding-block:28px;display:grid;gap:14px" data-scope>
 <div class="toolbar"><label class="field">${I('search')}<input data-search type="search" placeholder="ابحث باسم الكافيه…" aria-label="ابحث باسم الكافيه"></label>${chips([['all','الكل',all.length],['food','مأكولات ومشروبات',n('food')],['lib','مكتبات',n('lib')],['dent','مستلزمات أسنان',n('dent')],['fav',I('heart')+'المفضلة',null]])}</div>
 <div class="cgrid">${all.map(([c,k,t,ar])=>`<div class="card cafe" data-item data-cat="${k}${S.favs.has(c)?' fav':''}"><span class="lg ${k}"><bdi>${k==='food'?c.split(' ')[0]:I(k==='lib'?'file':'award')}</bdi></span><span><b><bdi>${c}</bdi></b><small>${ar?`<bdi>${ar}</bdi> · `:''}${t}</small></span><button class="fav ${S.favs.has(c)?'on':''}" data-act="fav" data-v="${esc(c)}" aria-pressed="${S.favs.has(c)}" aria-label="أضف ${esc(c)} للمفضلة">${I('heart')}</button></div>`).join('')}</div>
 ${fempty('لا توجد عناصر في هذا التصنيف.')}
 <a class="card pnb" href="#infra" style="justify-self:start">${I('chevr','lg')}<span><small>جزء من تقرير</small><b>الوضع الحالي للبنية التحتية</b></span></a>
</div>`};

/* ---------- رسوم مشتركة لصفحات الفصول ---------- */
const nf=v=>N(Number(v).toLocaleString('en-US'));
const hbars=(rows,unit)=>{const mx=Math.max(1,...rows.map(r=>r[1]));return `<div class="bl chv">${rows.map(r=>`<div class="r" data-tip="${esc(`${r[0]}: ${r[1].toLocaleString('en-US')} ${unit}`)}"><span>${r[0]}</span><span class="t"><i style="width:${(r[1]/mx*100).toFixed(1)}%"></i></span><span class="v">${nf(r[1])}</span></div>`).join('')}</div>`};
const srcLine=(key,extra='')=>{const x=D[key];return `<p class="src-l">${I('file')}<span>المصدر: <a class="link" href="${view(x[3])}" target="_blank" rel="noopener">${x[0]}</a>${extra}</span></p>`};
const noteBox=items=>`<div class="card card-b nbox"><b>${I('info')}ملاحظات على البيانات</b><ul>${items.map(t=>`<li>${t}</li>`).join('')}</ul></div>`;

/* ---------- كارتا الشراكات والموارد البشرية في الرئيسية ---------- */
const homeDuo=()=>{const A=PARTNERS,sum=j=>HR_FAC.reduce((a,r)=>a+r[1][j],0);
 const box=(href,icon,title,sub,kv)=>`<a class="card duo" href="${href}"><div class="duo-h"><span class="tile">${I(icon)}</span><span><b>${title}</b><small>${sub}</small></span>${I('chev')}</div><div class="duo-k">${kv.map(k=>`<div><b>${nf(k[0])}</b><small>${k[1]}</small></div>`).join('')}</div></a>`;
 return `<div class="duo-g">${box('#partners','globe','الاتفاقيات والبروتوكولات','الشراكات والتعاون الدولي',[[A.length,'اتفاقية وبروتوكول'],[A.filter(p=>p[0]==='intl').length,'دولية مع جامعات روسية'],[A.filter(p=>p[7]>=2025).length,'وُقّعت 2025–2026']])}${box('#hr','users','الموارد البشرية',`أعداد ${HR_YEARS[0]}`,[[sum(3),'عضو هيئة تدريس'],[sum(6),'عضو هيئة معاونة'],[HR_DEPT.reduce((a,r)=>a+r[1],0),'موظف إداري وفني']])}</div>`};

/* ---------- الفصل الثاني: التنسيق والقبول وشئون الطلاب 2026/2027 ---------- */
const pct=(a,b,d=1)=>N((a/b*100).toFixed(d)+'%');
const ACOL=['#1F5FAD','#E0A526','#14917F','#8E5BB5'];
PG.admission=()=>{const S=f=>ADM.reduce((a,r)=>a+f(r),0),app=r=>r[1]+r[2],adm=r=>r[3]+r[4];
 const tA=S(app),tM=S(adm),tAl=S(r=>r[5]),t25=S(r=>r[10]),parts=['مستجدون','طلاب منح','مقابل المنح','محولون'],pv=[6,7,8,9].map(j=>S(r=>r[j]));
 const top=[...ADM].sort((a,b)=>adm(b)-adm(a));
 const growth=[...ADM].map(r=>[r[0],adm(r)-r[10],(adm(r)-r[10])/r[10]*100]).sort((a,b)=>b[2]-a[2]);
 const tin=TR_IN.reduce((a,r)=>a.map((v,i)=>v+r[i]),[0,0,0]),tout=TR_OUT.reduce((a,r)=>a.map((v,i)=>v+r[i]),[0,0,0,0]);
 return pageHead(['تقارير الجامعة','التنسيق والقبول'],'التنسيق والقبول وشئون الطلاب 2026/2027','مواعيد التنسيق، والمتقدمون والمقبولون في كل كلية، والتحويلات، ومقارنة المقبولين الجدد بين 2025 و2026.',[['users',`${tM.toLocaleString('en-US')} مقبول`],['cal','2026/2027']])+`
<div class="container lay">
 ${snav([['a-1','مواعيد التنسيق'],['a-2','المتقدمون والمقبولون'],['a-3','تكوين المقبولين'],['a-4','النمو 2025 – 2026'],['a-5','التحويلات']],false)}
 <div class="stack">
  <div class="stats">${[['users',nf(tA),'متقدم لتنسيق 2026/2027'],['check',nf(tM),'مقبول (الموقف النهائي)'],['chart',pct(tM,tA),'نسبة المقبولين إلى المتقدمين'],['grad',`+${pct(tM-t25,t25)}`,`نمو المقبولين الجدد عن 2025 (${t25.toLocaleString('en-US')})`]].map(stat).join('')}</div>
  ${card('مواعيد وإجراءات التقديم والقبول','تنسيق 2026/2027',`<div class="tl">${ADM_DATES.map(d=>`<div><span class="d adm-d">${d[0]}</span><b>${d[2]}</b><small>${d[1]}</small></div>`).join('')}</div>`,'','a-1')}
  ${card('المتقدمون والمقبولون حسب الكلية','الثانوية العامة والشهادات المعادلة، ونسب القبول',`<div class="tbl-w"><table class="ac-tb hr-tb"><thead><tr><th rowspan="2">الكلية</th><th colspan="3">المتقدمون</th><th colspan="3">المقبولون</th><th rowspan="2">المسموح به</th><th rowspan="2">المقبولون ÷ المتقدمين</th><th rowspan="2">المقبولون ÷ المسموح به</th></tr><tr><th>ثانوية عامة</th><th>معادلة</th><th>الإجمالي</th><th>ثانوية عامة</th><th>معادلة</th><th>الإجمالي</th></tr></thead><tbody>
${ADM.map(r=>`<tr><th>${r[0]}</th><td>${nf(r[1])}</td><td>${nf(r[2])}</td><td><b>${nf(app(r))}</b></td><td>${nf(r[3])}</td><td>${nf(r[4])}</td><td><b>${nf(adm(r))}</b></td><td>${nf(r[5])}</td><td>${pct(adm(r),app(r))}</td><td>${pct(adm(r),r[5])}</td></tr>`).join('')}</tbody>
<tfoot><tr><th>الإجمالي</th><td>${nf(S(r=>r[1]))}</td><td>${nf(S(r=>r[2]))}</td><td>${nf(tA)}</td><td>${nf(S(r=>r[3]))}</td><td>${nf(S(r=>r[4]))}</td><td>${nf(tM)}</td><td>${nf(tAl)}</td><td>${pct(tM,tA)}</td><td>${pct(tM,tAl)}</td></tr></tfoot></table></div>
<h4 class="sub-h">المقبولون في كل كلية</h4>${hbars(top.map(r=>[r[0],adm(r)]),'مقبول')}${srcLine('admDoc')}`,'','a-2')}
  ${card('تكوين المقبولين',`${tM.toLocaleString('en-US')} طالب، يشملون المستجدين وطلاب المنح والمحولين`,`<div class="sg dviz chv">${pv.map((v,i)=>`<i style="--w:${(v/tM*100).toFixed(2)}%;background:${ACOL[i]};--i:${i}" data-tip="${esc(`${parts[i]}: ${v.toLocaleString('en-US')} (${(v/tM*100).toFixed(1)}%)`)}"></i>`).join('')}</div><ul class="sgl sgl-h">${parts.map((p,i)=>`<li><i style="background:${ACOL[i]}"></i>${p}<b>${nf(pv[i])}</b></li>`).join('')}</ul>
<div class="tbl-w" style="margin-top:16px"><table class="ac-tb"><thead><tr><th>الكلية</th>${parts.map(p=>`<th>${p}</th>`).join('')}<th>الإجمالي</th></tr></thead><tbody>${ADM.map(r=>`<tr><th>${r[0]}</th>${[6,7,8,9].map(j=>`<td>${nf(r[j])}</td>`).join('')}<td><b>${nf(adm(r))}</b></td></tr>`).join('')}</tbody><tfoot><tr><th>الإجمالي</th>${pv.map(v=>`<td>${nf(v)}</td>`).join('')}<td>${nf(tM)}</td></tr></tfoot></table></div>`,'','a-3')}
  ${card('مقارنة المقبولين الجدد 2025 – 2026','الكليات مرتبة حسب نسبة النمو',`<div class="tbl-w"><table class="ac-tb"><thead><tr><th>الكلية</th><th>2025</th><th>2026</th><th>التغيير</th></tr></thead><tbody>${growth.map(g=>{const r=ADM.find(x=>x[0]===g[0]);return `<tr><th>${g[0]}</th><td>${nf(r[10])}</td><td>${nf(adm(r))}</td><td>${dlt(r[10],adm(r))}</td></tr>`}).join('')}</tbody><tfoot><tr><th>الإجمالي</th><td>${nf(t25)}</td><td>${nf(tM)}</td><td>${dlt(t25,tM)}</td></tr></tfoot></table></div>
<div class="list2" style="margin-top:14px">${[`ارتفع عدد المقبولين بمقدار ${nf(tM-t25)} طالب مقارنة بعام 2025.`,`أعلى نمو: ${growth.slice(0,3).map(g=>`${g[0]} (+${g[2].toFixed(1)}%)`).join('، ')}.`,`تصدرت كلية الألسن الكليات في عدد المقبولين الجدد (${nf(662)})، تليها كلية الهندسة (${nf(643)}).`].map(t=>`<div>${I('check')}${t}</div>`).join('')}</div>`,'','a-4')}
  <div id="a-5" class="split" style="grid-template-columns:minmax(0,5fr) minmax(0,7fr)">
   ${card('التحويلات إلى الجامعة',`${nf(tin[0]+tin[1]+tin[2])} طالب قُبل تحويلهم`,`<table class="ac-tb"><thead><tr><th>الكلية</th><th>الأولى</th><th>الثانية</th><th>الثالثة</th><th>الإجمالي</th></tr></thead><tbody>${ADM.map((r,i)=>`<tr><th>${r[0]}</th>${TR_IN[i].map(v=>`<td>${nf(v)}</td>`).join('')}<td><b>${nf(TR_IN[i][0]+TR_IN[i][1]+TR_IN[i][2])}</b></td></tr>`).join('')}</tbody><tfoot><tr><th>الإجمالي</th>${tin.map(v=>`<td>${nf(v)}</td>`).join('')}<td>${nf(tin[0]+tin[1]+tin[2])}</td></tr></tfoot></table>`)}
   ${card('التحويلات من الجامعة إلى جامعات أخرى',`${nf(tout[2]+tout[3])} طالب حُوِّلوا فعليًا من أصل ${nf(tout[0]+tout[1])} تقدموا بطلب التحويل`,`<div class="tbl-w"><table class="ac-tb"><thead><tr><th rowspan="2">الكلية</th><th colspan="3">طلبات التحويل</th><th colspan="3">المحولون فعليًا</th></tr><tr><th>الأولى</th><th>الثانية</th><th>الإجمالي</th><th>الأولى</th><th>الثانية</th><th>الإجمالي</th></tr></thead><tbody>${ADM.map((r,i)=>{const t=TR_OUT[i];return `<tr><th>${r[0]}</th><td>${nf(t[0])}</td><td>${nf(t[1])}</td><td><b>${nf(t[0]+t[1])}</b></td><td>${nf(t[2])}</td><td>${nf(t[3])}</td><td><b>${nf(t[2]+t[3])}</b></td></tr>`}).join('')}</tbody><tfoot><tr><th>الإجمالي</th><td>${nf(tout[0])}</td><td>${nf(tout[1])}</td><td>${nf(tout[0]+tout[1])}</td><td>${nf(tout[2])}</td><td>${nf(tout[3])}</td><td>${nf(tout[2]+tout[3])}</td></tr></tfoot></table></div>`)}
  </div>
  ${noteBox([`صُحِّحت ثلاثة أرقام واردة في الملف استنادًا إلى مجاميع جداوله: إجمالي المتقدمين ${tA.toLocaleString('en-US')} (ورد في جدول نسب القبول 4,620، إذ سُجل فيه عدد متقدمي الصيدلة 638 بدلًا من 594)، والعدد المسموح به ${tAl.toLocaleString('en-US')} (ورد في النص 3,835)، وعدد المقبولين بكلية الذكاء الاصطناعي لعام 2026 وهو 513 في جميع الجداول (ورد في جدول النمو 506 بإجمالي 3,930).`,'يشمل عدد المقبولين المستجدين من التقديم، وطلاب المنح، ومقابل المنح، والمحولين، وفقًا لما ورد في الملف.'])}
  ${pn('admission')}
 </div>
</div>`};

/* ---------- الفصل الثالث: المنح الدراسية والدعم الطلابي ---------- */
PG.grants=()=>{const tN=GR_FAC.reduce((a,r)=>a+r[0],0),tV=GR_FAC.reduce((a,r)=>a+r[1],0),fac=ADM.map((r,i)=>[r[0],GR_FAC[i][0],GR_FAC[i][1]]).sort((a,b)=>b[2]-a[2]);
 const egp=v=>Math.round(v).toLocaleString('en-US'),mil=v=>(v/1e6).toFixed(1);
 return pageHead(['تقارير الجامعة','المنح والدعم الطلابي'],'المنح الدراسية والدعم الطلابي','المنح والتخفيضات من يناير حتى نوفمبر 2026 لكل الفرق الدراسية: للمتفوقين، وأبناء العاملين، والأشقاء، وحالات الدعم الاجتماعي، والتميز في الأنشطة.',[['award',`${egp(tV)} جنيه`],['cal','يناير – نوفمبر 2026']])+`
<div class="container" style="padding-block:28px;display:grid;gap:20px">
 <div class="stats">${[['award',egp(tV),'جنيه إجمالي المنح والتخفيضات'],['users',nf(tN),'استفادة (قد يحصل الطالب على أكثر من تخفيض)'],['chart',pct(fac[0][2],tV,2),`نصيب ${fac[0][0]}، الأعلى`],['heart',nf(GR_TYPE.find(t=>t[0]==='تخفيض أشقاء')[1]),'استفادة من تخفيض الأشقاء، الأكثر عدداً']].map(stat).join('')}</div>
 <div class="split" style="grid-template-columns:minmax(0,6fr) minmax(0,6fr)">
  ${card('قيمة المنح والتخفيضات حسب الكلية','بالجنيه',hbars(fac.map(f=>[f[0],f[2]]),'جنيه')+`<details class="more"><summary>عدد المستفيدين في كل كلية</summary><table class="ac-tb"><thead><tr><th>الكلية</th><th>المستفيدون</th><th>المبلغ (جنيه)</th><th>النصيب</th></tr></thead><tbody>${fac.map(f=>`<tr><th>${f[0]}</th><td>${nf(f[1])}</td><td>${N(egp(f[2]))}</td><td>${pct(f[2],tV)}</td></tr>`).join('')}</tbody><tfoot><tr><th>الإجمالي</th><td>${nf(tN)}</td><td>${N(egp(tV))}</td><td>${N('100%')}</td></tr></tfoot></table></details>`)}
  ${card('حسب نوع المنحة','عدد المستفيدين والمبلغ ومتوسط الدعم',`<div class="tbl-w"><table class="ac-tb"><thead><tr><th>النوع</th><th>المستفيدون</th><th>المبلغ (جنيه)</th><th>متوسط للطالب</th></tr></thead><tbody>${GR_TYPE.map(t=>`<tr><th>${t[0]}</th><td>${nf(t[1])}</td><td>${N(egp(t[2]))}</td><td>${N(egp(t[2]/t[1]))}</td></tr>`).join('')}</tbody><tfoot><tr><th>الإجمالي</th><td>${nf(tN)}</td><td>${N(egp(tV))}</td><td>${N(egp(tV/tN))}</td></tr></tfoot></table></div>`)}
 </div>
 ${card('أبرز الملاحظات','',`<div class="list2">${[`تمثل منح 100% وحدها ${pct(GR_TYPE[0][2],tV)} من إجمالي الدعم (${nf(GR_TYPE[0][1])} طالب)، وتتيح كل منحة منها قبول طالب مقابلها.`,`يأتي تخفيض الأشقاء في المرتبة الأولى من حيث العدد (${nf(487)} استفادة)، تليه منح 100% (${nf(292)}).`,`${fac[0][0]} الأعلى في عدد المستفيدين وقيمة الدعم (${N(egp(fac[0][2]))} جنيه).`].map(t=>`<div>${I('check')}${t}</div>`).join('')}</div>${srcLine('admDoc')}`)}
 ${noteBox(['يعبّر عدد المستفيدين (1,355) عن عدد مرات الاستفادة لا عن عدد الطلاب، إذ قد يحصل الطالب الواحد على أكثر من تخفيض، ولا سيما تخفيض الأشقاء.','يشير الملف إلى نسبة الدعم من إجمالي المصروفات دون أن يذكر قيمتها.'])}
 ${pn('grants')}
</div>`};

/* ---------- ملف الكلية: الطلاب، القبول والمنح، هيئة التدريس، الشراكات ---------- */
const LCOL=['#1F5FAD','#E0A526','#14917F','#8E5BB5','#C0392B'];
const enrInt=e=>e.nat?e.nat.int.reduce((a,b)=>a+b,0):e.sex?Object.values(e.sex).flat().filter(Boolean).reduce((a,x)=>a+x[1]+x[3],0):null;
const enrFem=e=>e.sex?Object.values(e.sex).flat().filter(Boolean).reduce((a,x)=>a+x[2]+x[3],0):null;
const enrSp=r=>!/^المستوى الأول|^الفرقة الإعدادية|^تخصص عام|^عام إدارة|^الباقون/.test(r[0]);
const enrSgn=(a,b)=>{const d=a-b;return `${d>0?'+':d<0?'−':''}${nf(Math.abs(d))} عن ${ENR_PREV_YEAR}`};
/* أعمدة مزدوجة للمقارنة بين عامين: rows=[[الاسم، السابق، الحالي]] */
const cmpBars=(rows,ya=ENR_PREV_YEAR,yb=ENR_YEAR,unit='طالب')=>{const mx=Math.max(1,...rows.flatMap(r=>[r[1]||0,r[2]||0])),w=v=>((v||0)/mx*100).toFixed(1)+'%',b=(c,v,y,n)=>`<div class="b ${c}${v==null?' na':''}" data-tip="${esc(`${n} · ${y}: ${v==null?'غير متاح':v.toLocaleString('en-US')+' '+unit}`)}"><span class="t"><i style="width:${w(v)}"></i></span><b>${v==null?'–':nf(v)}</b></div>`;
 return `<div class="cmpb"><div class="lg"><span><i class="p"></i>${N(ya)}</span><span><i class="c"></i>${N(yb)}</span></div>${rows.map(r=>`<div class="r"><span class="l">${r[0]}</span><div class="bb">${b('p',r[1],ya,r[0])}${b('c',r[2],yb,r[0])}</div></div>`).join('')}</div>`};
const enrYear=(k,prev)=>{const e=prev?ENR_PREV[k]:ENR[k],Y=prev?ENR_PREV_YEAR:ENR_YEAR,P=!prev&&ENR_PREV[k],lvT=enrLv(e),ug=enrUG(e),pg=enrPG(e),tot=ug+pg,ai=ADM_KEYS.indexOf(k),A=!prev&&ai>=0?ADM[ai]:null;
 const active=e.rows.filter(r=>enrRow(r)>0),c=v=>v==null?'<span class="na">–</span>':nf(v),sp=active.filter(enrSp).length;
 const extra=e.nat?['globe',nf(enrInt(e)),'طالب وافد']:e.sex?['users',pct(enrFem(e),ug,0),'نسبة الطالبات']:pg?['grad',nf(pg),'طالب دراسات عليا']:A?['check',nf(A[3]+A[4]),'مقبول جديد في تنسيق 2026']:['layers',nf(lvT.filter(Boolean).length),'مستويات دراسية بها طلاب'];
 const pT=P?enrUG(P)+enrPG(P):0,p1=P?enrLv(P)[0]:0;
 const st=[['users',nf(tot),`طالب مقيّد في ${Y}`,...(P?[enrSgn(tot,pT),tot>=pT?'up':'down']:[])],['layers',nf(active.length),`تخصص به طلاب من أصل ${nf(e.rows.length)}`],['grad',nf(lvT[0]),'طالب في المستوى الأول',...(P?[enrSgn(lvT[0],p1),lvT[0]>=p1?'up':'down']:[])],extra];
 const tbl=`<div class="tbl-w"><table class="ac-tb enr-tb"><thead><tr><th>التخصص</th>${LV.slice(0,e.lv).map(l=>`<th>${l.replace('المستوى ','')}</th>`).join('')}<th>الإجمالي</th></tr></thead><tbody>
${e.rows.map(r=>{const t=enrRow(r);return `<tr class="${t?'':'mute'}"><th>${r[0]}</th>${r[1].map(v=>`<td>${c(v)}</td>`).join('')}<td><b>${t?nf(t):'<span class="na">لا يوجد طلاب</span>'}</b></td></tr>`}).join('')}</tbody>
<tfoot><tr><th>الإجمالي</th>${lvT.map(v=>`<td>${nf(v)}</td>`).join('')}<td>${nf(ug)}</td></tr></tfoot></table></div>`;
 const byLv=hbars(lvT.map((v,j)=>[LV[j],v]),'طالب'),bySp=hbars(active.filter(r=>e.rows.length>1).map(r=>[r[0],enrRow(r)]).sort((a,b)=>b[1]-a[1]),'طالب');
 let more='';
 if(e.pg)more+=card('الدراسات العليا',`${nf(pg)} طالب · ضمن إجمالي الكلية`,`<table class="ac-tb"><thead><tr><th>البرنامج</th><th>عدد الطلاب</th></tr></thead><tbody>${e.pg.map(r=>`<tr><th>${r[0]}</th><td>${nf(r[1])}</td></tr>`).join('')}</tbody><tfoot><tr><th>الإجمالي</th><td>${nf(pg)}</td></tr></tfoot></table>`);
 if(e.nat){const eg=e.nat.eg,it=e.nat.int;more+=card('الطلاب المصريون والوافدون','حسب المستوى',`<table class="ac-tb"><thead><tr><th>المستوى</th><th>مصريون</th><th>وافدون</th><th>الإجمالي</th></tr></thead><tbody>${eg.map((v,j)=>`<tr><th>${LV[j]}</th><td>${nf(v)}</td><td>${nf(it[j])}</td><td><b>${nf(v+it[j])}</b></td></tr>`).join('')}</tbody><tfoot><tr><th>الإجمالي</th><td>${nf(eg.reduce((a,b)=>a+b,0))}</td><td>${nf(it.reduce((a,b)=>a+b,0))}</td><td>${nf(ug)}</td></tr></tfoot></table>`)}
 if(e.sex){const S4=(fn)=>e.rows.map(r=>[r[0],(e.sex[r[0]]||[]).filter(Boolean).reduce((a,x)=>a+fn(x),0)]),m=S4(x=>x[0]+x[1]),w=S4(x=>x[2]+x[3]),fo=S4(x=>x[1]+x[3]),sm=a=>a.reduce((t,x)=>t+x[1],0);
  more+=card('الطلاب حسب النوع والجنسية','ذكور وإناث، ومنهم الوافدون',`<div class="tbl-w"><table class="ac-tb"><thead><tr><th>${e.rows.length>1?'التخصص':'البرنامج'}</th><th>ذكور</th><th>إناث</th><th>منهم وافدون</th><th>الإجمالي</th></tr></thead><tbody>${e.rows.map((r,i)=>`<tr><th>${r[0]}</th><td>${nf(m[i][1])}</td><td>${nf(w[i][1])}</td><td>${nf(fo[i][1])}</td><td><b>${nf(enrRow(r))}</b></td></tr>`).join('')}</tbody><tfoot><tr><th>الإجمالي</th><td>${nf(sm(m))}</td><td>${nf(sm(w))}</td><td>${nf(sm(fo))}</td><td>${nf(ug)}</td></tr></tfoot></table></div>`)}
 const srcT=`${ENR_SRC} · العام الجامعي ${Y}${e.date?' · '+e.date:''}`;
 const nt=t=>`<p class="src-l">${I('info')}<span>${t}</span></p>`;
 const notes=prev?(k==='pharmacy'?nt('يشمل المستوى الأول طلاب تحويلات الـ 5% (5 طلاب في فارم دي و4 في الصيدلة الإكلينيكية).'):k==='fine'?nt('الباقون للإعادة: 3 طلاب من الفرقة الأولى وطالبان من الفرقة الثانية مقيدون مع الفرقة الثالثة. ضمت الكلية في هذا العام أربع فرق دراسية فقط.'):''):(k==='fine'?nt('صف «النحت والتجهيز في الفراغ» غير واضح في صورة الإحصائية، ولذلك حُسبت قيمته من مجاميع الأعمدة (طالبان في المستوى الخامس).'):k==='alsun'?nt('ورد في عنوان الإحصائية «الفصل الدراسي ربيع 2026/2025»، غير أنها محررة في 15/11/2026 بإجمالي 1,850، وعليه فهي تخص خريف 2026/2027.'):'');
 return `<div class="stats">${st.map(stat).join('')}</div>
<div style="margin-top:20px">${card(`الطلاب المقيدون بالتخصصات في كل مستوى`,srcT,tbl+notes)}</div>
<div class="split" style="grid-template-columns:${e.rows.length>1?'minmax(0,5fr) minmax(0,7fr)':'1fr'};margin-top:20px">${card('حسب المستوى',`${nf(ug)} طالب مرحلة جامعية أولى`,byLv)}${e.rows.length>1?card('حسب التخصص','التخصصات التي تضم طلابًا مقيدين',bySp):''}</div>
${more?`<div class="split" style="grid-template-columns:repeat(auto-fit,minmax(320px,1fr));margin-top:20px">${more}</div>`:''}`};
const enrN=d=>{const n=Math.abs(d),s=d>0?'+':'−';return n===1?`${s}طالب واحد`:n===2?`${s}طالبان`:n<=10?`${N(s+n)} طلاب`:`${N(s+n.toLocaleString('en-US'))} طالبًا`};
const enrCmp=k=>{const a=ENR_PREV[k],b=ENR[k],ta=enrUG(a)+enrPG(a),tb=enrUG(b)+enrPG(b),la=enrLv(a),lb=enrLv(b),n=Math.max(a.lv,b.lv);
 const lv=Array.from({length:n},(_,j)=>[LV[j],j<a.lv?la[j]:null,j<b.lv?lb[j]:null]).filter(r=>r[1]||r[2]);
 const ma=new Map(a.rows.map(r=>[r[0],enrRow(r)])),mb=new Map(b.rows.map(r=>[r[0],enrRow(r)]));
 const names=[...new Set([...b.rows.map(r=>r[0]),...a.rows.map(r=>r[0])])].map(x=>[x,ma.has(x)?ma.get(x):null,mb.has(x)?mb.get(x):null]).filter(r=>r[1]||r[2]);
 const cell=v=>v==null?'<span class="na">غير وارد</span>':nf(v),ch=(x,y)=>x==null||y==null?'<span class="na">–</span>':dlt(x,y);
 const sp=names.filter(r=>r[1]!=null&&r[2]!=null&&enrSp([r[0]])&&r[1]>0).map(r=>[r[0],r[2]-r[1],(r[2]-r[1])/r[1]*100]).sort((x,y)=>y[1]-x[1]);
 const ex=[['طلاب الدراسات العليا',a.pg||b.pg?enrPG(a):null,a.pg||b.pg?enrPG(b):null],['الطلاب الوافدون',enrInt(a),enrInt(b)],['الطالبات',enrFem(a),enrFem(b)]].filter(r=>r[1]!=null||r[2]!=null);
 const d=tb-ta,l1=[la[0],lb[0]];
 const st=[['users',nf(tb),`طالب في ${ENR_YEAR}`,enrSgn(tb,ta),d>=0?'up':'down'],['users',nf(ta),`طالب في ${ENR_PREV_YEAR}`],['chart',N((d>=0?'+':'−')+Math.abs(d/ta*100).toFixed(1)+'%'),'نسبة التغير في إجمالي الطلاب'],['grad',nf(l1[1]),`طالب في المستوى الأول ${ENR_YEAR}`,enrSgn(l1[1],l1[0]),l1[1]>=l1[0]?'up':'down']];
 const sent=[`${d>=0?'ارتفع':'انخفض'} إجمالي طلاب الكلية من ${nf(ta)} طالب في ${N(ENR_PREV_YEAR)} إلى ${nf(tb)} طالب في ${N(ENR_YEAR)}، بنسبة ${N(Math.abs(d/ta*100).toFixed(1))}%.`];
 if(sp.length>1){const up=sp[0],dn=sp[sp.length-1];if(up[1]>0)sent.push(`أعلى زيادة في تخصص «${up[0]}» (${enrN(up[1])}).`);if(dn[1]<0)sent.push(`أكبر انخفاض في تخصص «${dn[0]}» (${enrN(dn[1])}).`)}
 const tbl=(h,rows,foot)=>`<div class="tbl-w"><table class="ac-tb"><thead><tr><th>${h}</th><th>${N(ENR_PREV_YEAR)}</th><th>${N(ENR_YEAR)}</th><th>التغير</th></tr></thead><tbody>${rows.map(r=>`<tr><th>${r[0]}</th><td>${cell(r[1])}</td><td>${cell(r[2])}</td><td>${ch(r[1],r[2])}</td></tr>`).join('')}</tbody>${foot?`<tfoot><tr><th>الإجمالي</th><td>${nf(foot[0])}</td><td>${nf(foot[1])}</td><td>${dlt(foot[0],foot[1])}</td></tr></tfoot>`:''}</table></div>`;
 const src=`<p class="src-l">${I('info')}<span>${N(ENR_PREV_YEAR)}: ${ENR_SRC}${a.date?' · '+a.date:''}. ${N(ENR_YEAR)}: ${ENR_SRC}${b.date?' · '+b.date:''}.${k==='pharmacy'?' إحصائية 2025/2026 تخص الفصل الدراسي الثاني.':''}</span></p>`;
 return `<div class="stats">${st.map(stat).join('')}</div>
<div style="margin-top:20px">${card('ملخص المقارنة',`${N(ENR_PREV_YEAR)} مقارنة بـ ${N(ENR_YEAR)}`,`<div class="list2">${sent.map(s=>`<div>${I('check')}<span>${s}</span></div>`).join('')}</div>`)}</div>
<div class="split" style="grid-template-columns:repeat(auto-fit,minmax(320px,1fr));margin-top:20px">${card('المقارنة حسب المستوى','عدد الطلاب في كل مستوى خلال العامين',cmpBars(lv))}${card('أعداد المستويات','مرحلة جامعية أولى',tbl('المستوى',lv,[enrUG(a),enrUG(b)])+(ex.length?tbl('مؤشر',ex):''))}</div>
${b.rows.length>1||a.rows.length>1?`<div style="margin-top:20px">${card('المقارنة حسب التخصص','الصفوف كما وردت في إحصائيتي العامين',cmpBars(names)+`<div style="margin-top:18px">${tbl('التخصص',names,[enrUG(a),enrUG(b)])}</div>`+src)}</div>`:`<div style="margin-top:20px">${card('المصدر','',src)}</div>`}`};
const facStudents=k=>{if(!ENR[k])return '';const has=!!ENR_PREV[k],v=has?(S.enrV||'cur'):'cur';
 const sw=has?`<div class="chips enr-sw" role="group" aria-label="العام الجامعي">${[['cur',ENR_YEAR],['prev',ENR_PREV_YEAR],['cmp','المقارنة بين العامين']].map(c=>`<button class="chip ${c[0]===v?'on':''}" data-act="enr-y" data-v="${c[0]}" aria-pressed="${c[0]===v}">${N(c[1])}</button>`).join('')}</div>`:`<p class="src-l enr-sw">${I('info')}<span>لم تُرسل إحصائية الكلية لعام ${N(ENR_PREV_YEAR)} بعد، ولذلك تُعرض أعداد ${N(ENR_YEAR)} فقط.</span></p>`;
 return sw+(v==='cmp'?enrCmp(k):enrYear(k,v==='prev'))};

const facAdmission=k=>{const i=ADM_KEYS.indexOf(k);if(i<0)return '';const r=ADM[i],app=r[1]+r[2],adm=r[3]+r[4],tin=TR_IN[i],to=TR_OUT[i],g=GR_FAC[i];
 const uni={app:ADM.reduce((a,x)=>a+x[1]+x[2],0),adm:ADM.reduce((a,x)=>a+x[3]+x[4],0),grN:GR_FAC.reduce((a,x)=>a+x[0],0),grV:GR_FAC.reduce((a,x)=>a+x[1],0)};
 const rank=(arr)=>[...arr].sort((a,b)=>b-a).indexOf(arr[i])+1;
 const parts=[['مستجدون',r[6]],['طلاب منح',r[7]],['مقابل المنح',r[8]],['محولون',r[9]]];
 return `<div class="stats">${[['users',nf(app),'متقدم لتنسيق 2026/2027'],['check',nf(adm),`مقبول · الترتيب ${nf(rank(ADM.map(x=>x[3]+x[4])))} من 8 كليات`],['chart',pct(adm,app),'نسبة المقبولين إلى المتقدمين'],['building',pct(adm,r[5],0),`من العدد المسموح به (${r[5].toLocaleString('en-US')})`]].map(stat).join('')}</div>
<div class="split" style="grid-template-columns:minmax(0,6fr) minmax(0,6fr);margin-top:20px">
 ${card('المتقدمون والمقبولون','الثانوية العامة والشهادات المعادلة',`<table class="ac-tb"><thead><tr><th></th><th>ثانوية عامة</th><th>معادلة</th><th>الإجمالي</th></tr></thead><tbody><tr><th>المتقدمون</th><td>${nf(r[1])}</td><td>${nf(r[2])}</td><td><b>${nf(app)}</b></td></tr><tr><th>المقبولون</th><td>${nf(r[3])}</td><td>${nf(r[4])}</td><td><b>${nf(adm)}</b></td></tr><tr><th>نسبة القبول</th><td>${pct(r[3],r[1])}</td><td>${pct(r[4],r[2])}</td><td>${pct(adm,app)}</td></tr></tbody></table>
<p class="src-l">${I('info')}<span>نصيب الكلية: ${pct(app,uni.app)} من متقدمي الجامعة، و${pct(adm,uni.adm)} من المقبولين.</span></p>`)}
 ${card('تكوين المقبولين',`${nf(adm)} طالب`,`<div class="sg dviz chv">${parts.map((p,j)=>`<i style="--w:${(p[1]/adm*100).toFixed(2)}%;background:${ACOL[j]};--i:${j}" data-tip="${esc(`${p[0]}: ${p[1]}`)}"></i>`).join('')}</div><ul class="sgl sgl-h">${parts.map((p,j)=>`<li><i style="background:${ACOL[j]}"></i>${p[0]}<b>${nf(p[1])}</b></li>`).join('')}</ul>
<div class="ac-t" style="margin-top:16px"><span>المقبولون الجدد ${N('2025')} ← ${N('2026')}</span><span>${nf(r[10])} ← ${nf(adm)} ${dlt(r[10],adm)}</span></div>`)}
</div>
<div class="split" style="grid-template-columns:minmax(0,6fr) minmax(0,6fr);margin-top:20px">
 ${card('التحويلات','إلى الكلية ومنها',`<table class="ac-tb"><thead><tr><th></th><th>الأولى</th><th>الثانية</th><th>الثالثة</th><th>الإجمالي</th></tr></thead><tbody>
<tr><th>محولون إلى الكلية</th>${tin.map(v=>`<td>${nf(v)}</td>`).join('')}<td><b>${nf(tin[0]+tin[1]+tin[2])}</b></td></tr>
<tr><th>طلبات التحويل منها</th><td>${nf(to[0])}</td><td>${nf(to[1])}</td><td><span class="na">–</span></td><td><b>${nf(to[0]+to[1])}</b></td></tr>
<tr><th>المحولون منها فعليًا</th><td>${nf(to[2])}</td><td>${nf(to[3])}</td><td><span class="na">–</span></td><td><b>${nf(to[2]+to[3])}</b></td></tr></tbody></table>`)}
 ${card('المنح والتخفيضات','يناير – نوفمبر 2026',`<div class="kvs">${[[g[0],'استفادة','users'],[g[1],'جنيه إجمالي قيمة الدعم','award'],[Math.round(g[1]/g[0]),'جنيه متوسط الدعم للاستفادة','chart']].map(x=>`<div><span class="tile">${I(x[2])}</span><b>${nf(x[0])}</b><small>${x[1]}</small></div>`).join('')}</div>
<p class="src-l">${I('info')}<span>${pct(g[1],uni.grV)} من إجمالي منح الجامعة (الترتيب ${nf(rank(GR_FAC.map(x=>x[1])))} من 8 كليات). وقد يحصل الطالب الواحد على أكثر من تخفيض.</span></p>`)}
</div>
<p class="src-l">${I('file')}<span>المصدر: <a class="link" href="${view(D.admDoc[3])}" target="_blank" rel="noopener">${D.admDoc[0]}</a> · التفاصيل على مستوى الجامعة في <a class="link" href="#admission">التنسيق والقبول</a> و<a class="link" href="#grants">المنح والدعم الطلابي</a></span></p>`};

const facDepts=(k,h)=>{const D0=HR_DEPTS[k];if(!D0)return '';const S=(y,j)=>D0.reduce((a,r)=>a+r[1+y][j],0),[c,p]=[h[1],h[2]];
 const gap=[[0,c,3,'أعضاء هيئة التدريس'],[0,c,6,'الهيئة المعاونة'],[1,p,3,'أعضاء هيئة التدريس'],[1,p,6,'الهيئة المعاونة']].filter(([y,t,j])=>S(y,j)!==t[j]).map(([y,t,j,l])=>`مجموع أعداد الأقسام في ${N(HR_YEARS[y])} لفئة «${l}» هو ${nf(S(y,j))}، بينما الإجمالي المدوَّن في الملف ${nf(t[j])}، وقد عُرض الإجمالي كما ورد في الملف.`);
 return `<div style="margin-top:20px">${card('أعداد هيئة التدريس والهيئة المعاونة حسب القسم',`${D0.length} أقسام وتخصصات · ${HR_YEARS[1]} مقارنة بـ ${HR_YEARS[0]}`.replace(/^(1[1-9]) أقسام وتخصصات/,'$1 قسمًا وتخصصًا'),`<div class="tbl-w"><table class="ac-tb hr-tb"><thead><tr><th rowspan="2">القسم</th><th colspan="3">أعضاء هيئة التدريس</th><th colspan="3">الهيئة المعاونة</th></tr><tr>${`<th>${N(HR_YEARS[1])}</th><th>${N(HR_YEARS[0])}</th><th>التغيير</th>`.repeat(2)}</tr></thead><tbody>
${D0.map(([n,a,b])=>`<tr><th>${n}</th><td>${nf(b[3])}</td><td>${nf(a[3])}</td><td>${dlt(b[3],a[3])}</td><td>${nf(b[6])}</td><td>${nf(a[6])}</td><td>${dlt(b[6],a[6])}</td></tr>`).join('')}</tbody>
<tfoot><tr><th>الإجمالي</th><td>${nf(p[3])}</td><td>${nf(c[3])}</td><td>${dlt(p[3],c[3])}</td><td>${nf(p[6])}</td><td>${nf(c[6])}</td><td>${dlt(p[6],c[6])}</td></tr></tfoot></table></div>
<details class="more"><summary><span>الدرجات العلمية في كل قسم · ${N(HR_YEARS[0])}</span></summary><div class="tbl-w"><table class="ac-tb hr-tb"><thead><tr><th>القسم</th><th>أستاذ</th><th>أستاذ مساعد</th><th>مدرس</th><th>مدرس مساعد</th><th>معيد</th></tr></thead><tbody>${D0.map(([n,a])=>`<tr><th>${n}</th>${[0,1,2,5,4].map(j=>`<td>${nf(a[j])}</td>`).join('')}</tr>`).join('')}</tbody><tfoot><tr><th>الإجمالي</th>${[0,1,2,5,4].map(j=>`<td>${nf(S(0,j))}</td>`).join('')}</tr></tfoot></table></div></details>
${gap.map(g=>`<p class="src-l">${I('info')}<span>${g}</span></p>`).join('')}${srcLine('hrFaculty')}`)}</div>`};
const facStaff=k=>{const f=facBy(k),h=HR_FAC.find(x=>x[0]===f[1]);if(!h)return '';const [cur,prv]=[h[1],h[2]],stu=enrTotal(k);
 const rows=[['معيّنون',0],['معارون',1],['منتدبون',2]],ta=[['معيد',4],['مدرس مساعد',5]];
 return `<div class="stats">${[['grad',nf(cur[3]),`عضو هيئة تدريس ${HR_YEARS[0]}`,`${cur[3]-prv[3]>=0?'+':'−'}${Math.abs(cur[3]-prv[3])} عن ${HR_YEARS[1]}`,cur[3]>=prv[3]?'up':'down'],['users',nf(cur[6]),'عضو هيئة معاونة',`${cur[6]-prv[6]>=0?'+':'−'}${Math.abs(cur[6]-prv[6])} عن ${HR_YEARS[1]}`,cur[6]>=prv[6]?'up':'down'],['chart',N((stu/cur[3]).toFixed(1)),'طالب لكل عضو هيئة تدريس'],['layers',N((stu/(cur[3]+cur[6])).toFixed(1)),'طالب لكل عضو (تدريس + معاونة)']].map(stat).join('')}</div>
<div style="margin-top:20px">${card('أعضاء هيئة التدريس والهيئة المعاونة',`${HR_YEARS[1]} مقارنة بـ ${HR_YEARS[0]}`,`<table class="ac-tb"><thead><tr><th></th><th>${N(HR_YEARS[1])}</th><th>${N(HR_YEARS[0])}</th><th>التغيير</th></tr></thead><tbody>
<tr class="lv"><th>أعضاء هيئة التدريس</th><td>${nf(prv[3])}</td><td>${nf(cur[3])}</td><td>${dlt(prv[3],cur[3])}</td></tr>${rows.map(([l,j])=>`<tr class="sub"><th>${l}</th><td>${nf(prv[j])}</td><td>${nf(cur[j])}</td><td>${dlt(prv[j],cur[j])}</td></tr>`).join('')}
<tr class="lv"><th>الهيئة المعاونة</th><td>${nf(prv[6])}</td><td>${nf(cur[6])}</td><td>${dlt(prv[6],cur[6])}</td></tr>${ta.map(([l,j])=>`<tr class="sub"><th>${l}</th><td>${nf(prv[j])}</td><td>${nf(cur[j])}</td><td>${dlt(prv[j],cur[j])}</td></tr>`).join('')}</tbody></table>
<p class="src-l">${I('info')}<span>نسبة الطلاب لأعضاء هيئة التدريس محسوبة من إحصائية شئون الطلاب ${ENR_YEAR} (${stu.toLocaleString('en-US')} طالب) وأعداد ${HR_YEARS[0]}.${k==='dent'?' أسماء القيادات في التقرير السنوي للكلية.':''}</span></p>${srcLine('hrFaculty')}`)}</div>${facDepts(k,h)}`};

const PSEC_OF={pharmacy:'pharm',dent:'dent',eng:'eng',mgmt:'biz'};
const facPartners=k=>{const s=PSEC_OF[k];if(!s)return '';const A=PARTNERS.filter(p=>p[0]===s||(k==='dent'&&p[1].includes('القوات المسلحة')));if(!A.length)return '';
 return card('اتفاقيات وبروتوكولات الكلية',`${A.length} اتفاقية من بيان الاتفاقيات`,`<div class="plist">${A.map(p=>`<div class="card pc"><b>${p[1]}</b><p>${p[3]}</p><div class="pc-m"><span class="badge gray">${p[2]}</span><span>${I('cal')}${p[6]}</span><span>${I('users')}${p[5]}</span>${p[8]?`<span class="badge gold">${I('alert')}${PSTAT[p[8]]}</span>`:''}</div></div>`).join('')}</div><a class="link" href="#partners" style="margin-top:14px">كل اتفاقيات الجامعة ${I('chev')}</a>`)};

/* ---------- الفصل الخامس: الشراكات والتعاون الدولي ---------- */
PG.partners=()=>{const A=PARTNERS,cnt=k=>A.filter(p=>p[0]===k).length,yr=A.filter(p=>p[7]>=2025).sort((a,b)=>b[7]-a[7]),dig=A.filter(p=>p[9]);
 const ch=[['all','الكل',A.length],...Object.keys(PSEC).map(k=>[k,PSEC[k].replace('كلية ',''),cnt(k)]),['dig','تحول رقمي',dig.length],['new','وُقّعت 2025–2026',yr.length]];
 return pageHead(['تقارير الجامعة','الشراكات والتعاون'],'الشراكات والتعاون الدولي','اتفاقيات الجامعة وكلياتها مع الجهات المحلية والإقليمية والدولية، كما وردت في بيان الاتفاقيات.',[['globe',`${A.length} اتفاقية وبروتوكول`],['file','Word · 39 KB']])+`
<div class="container" style="padding-block:28px;display:grid;gap:20px">
 <div class="stats">${[['file',nf(A.length),'اتفاقية وبروتوكول ومذكرة تفاهم'],['globe',nf(cnt('intl')),'اتفاقيات دولية مع جامعات روسية'],['cal',nf(yr.length),'اتفاقية وُقّعت في 2025 و2026'],['monitor',nf(dig.length),'شراكات داعمة للتحول الرقمي']].map(stat).join('')}</div>
 <div class="split" style="grid-template-columns:minmax(0,6fr) minmax(0,6fr)">
  ${card('الاتفاقيات حسب الجهة','عدد الاتفاقيات في كل قسم من البيان',hbars(Object.keys(PSEC).map(k=>[PSEC[k],cnt(k)]),'اتفاقية')+srcLine('partnersDoc'))}
  ${card('وُقّعت في 2025 و2026',`${yr.length} اتفاقية جديدة`,`<div class="tl">${yr.map(p=>`<div><span class="d">${N(p[6].match(/\d+\/\d+\/\d{4}/)?.[0]||p[7])}</span><b>${p[1]}</b><small>${PSEC[p[0]]} · ${p[2]}</small></div>`).join('')}</div>`)}
 </div>
 <section data-scope style="display:grid;gap:14px">
  <div class="toolbar"><label class="field">${I('search')}<input data-search type="search" placeholder="ابحث باسم الجهة أو المجال…" aria-label="ابحث في الاتفاقيات"></label>${chips(ch)}</div>
  <div class="plist">${A.map(p=>`<div class="card pc" data-item data-cat="${p[0]}${p[9]?' dig':''}${p[7]>=2025?' new':''}"><small class="pc-s">${PSEC[p[0]]}</small><b>${p[1]}</b><p>${p[3]}</p><div class="pc-m"><span class="badge gray">${p[2]}</span><span>${I('cal')}${p[6]}</span><span>${I('users')}${p[5]}</span>${p[8]?`<span class="badge gold">${I('alert')}${PSTAT[p[8]]}</span>`:''}${p[9]?`<span class="badge">${I('monitor')}تحول رقمي</span>`:''}</div></div>`).join('')}</div>
  ${fempty('جرّب كلمة أخرى أو اختر "الكل".')}
 </section>
 ${noteBox(['لا يتضمن البيان تاريخ إصداره ولا الجهة التي أصدرته.','وردت «كلية الطب بالقوات المسلحة» مرتين في البيان (ضمن الصيدلة وضمن طب الأسنان)، وعُرضت هنا مرة واحدة، فأصبح العدد 69 اتفاقية بدلًا من 70 صفًا.','يعرض الموقع تاريخ كل اتفاقية ومدتها كما وردا في البيان. وقد انقضت مدة بعض الاتفاقيات وفقًا للتواريخ المدونة، ولم يوضح البيان ما إذا كانت قد جُددت، ولذلك لا يصنفها الموقع سارية أو منتهية.','الحالات المنصوص عليها صراحة في البيان: جامعة كازان (جارٍ التوقيع)، صيدلة أسيوط (لم يتم التوقيع)، تبادل ISTU (جارٍ الاتفاق على التجديد)، وMCS/COXO (تاريخ التوقيع غير مدون).'])}
 ${pn('partners')}
</div>`};

/* ---------- الفصل الثامن: الموارد البشرية ---------- */
const HCOL=['#1F5FAD','#E0A526','#14917F'];
PG.hr=()=>{const sum=(y,j)=>HR_FAC.reduce((a,r)=>a+r[1+y][j],0),mv=k=>HR_MOVES.filter(r=>!k||r[3]===k).reduce((a,r)=>[a[0]+r[1],a[1]+r[2]],[0,0]);
 const st=sum(0,3),stP=sum(1,3),ta=sum(0,6),taP=sum(1,6),M=mv(),adm=HR_DEPT.reduce((a,r)=>a+r[1],0);
 const sgn=(a,b)=>{const d=a-b;return (d>0?'+':d<0?'−':'')+Math.abs(d)+' عن '+HR_YEARS[1]};
 const warn=(r,y)=>{const v=r[1+y],m=[];if(v[0]+v[1]+v[2]!==v[3])m.push(`مجموع الفئات ${v[0]+v[1]+v[2]} والإجمالي المدوَّن ${v[3]}`);if(v[4]+v[5]!==v[6])m.push(`معيد + مدرس مساعد = ${v[4]+v[5]} والإجمالي المدوَّن ${v[6]}`);return m.length?` <span class="wrn" data-tip="${esc(m.join(' · '))}" tabindex="0" aria-label="${esc(m.join(' · '))}">${I('alert')}</span>`:''};
 const cats=['معيّنون','معارون','منتدبون'];
 const comp=HR_FAC.map(r=>{const v=r[1],t=v[0]+v[1]+v[2];return `<div class="hst"><span>${r[0]}</span><div class="sg dviz">${v.slice(0,3).map((x,i)=>`<i style="--w:${(x/t*100).toFixed(2)}%;background:${HCOL[i]};--i:${i}" data-tip="${esc(`${r[0]} · ${cats[i]}: ${x} من ${t}`)}"></i>`).join('')}</div><b>${nf(t)}</b></div>`}).join('');
 const grp={f:'أعضاء هيئة التدريس',t:'الهيئة المعاونة',a:'الإداريون والفنيون والخدمات'};
 const top=HR_DEPT.slice(0,10),rest=HR_DEPT.slice(10);
 return pageHead(['تقارير الجامعة','الموارد البشرية'],'الموارد البشرية','أعضاء هيئة التدريس والهيئة المعاونة في الكليات الثماني، والجهاز الإداري، والتعيينات وانتهاء الخدمة.',[['users',`${st} عضو هيئة تدريس`],['cal',HR_YEARS[0]]])+`
<div class="container" style="padding-block:28px;display:grid;gap:20px">
 <div class="stats">${[['grad',nf(st),`عضو هيئة تدريس في ${HR_YEARS[0]}`,sgn(st,stP),st>=stP?'up':'down'],['users',nf(ta),'عضو هيئة معاونة (معيد ومدرس مساعد)',sgn(ta,taP),ta>=taP?'up':'down'],['building',nf(adm),`موظف في ${HR_DEPT.length} إدارة ووحدة`],['chart',`${nf(M[0])} / ${nf(M[1])}`,'تعيين / انتهاء خدمة']].map(stat).join('')}</div>
 ${card('أعضاء هيئة التدريس والهيئة المعاونة حسب الكلية',`${HR_YEARS[1]} مقارنة بـ ${HR_YEARS[0]}`,`<div class="tbl-w"><table class="ac-tb hr-tb"><thead><tr><th rowspan="2">الكلية</th><th colspan="3">أعضاء هيئة التدريس</th><th colspan="3">الهيئة المعاونة</th></tr><tr><th>${N(HR_YEARS[1])}</th><th>${N(HR_YEARS[0])}</th><th>التغيير</th><th>${N(HR_YEARS[1])}</th><th>${N(HR_YEARS[0])}</th><th>التغيير</th></tr></thead><tbody>
${HR_FAC.map(r=>`<tr><th>${r[0]}${warn(r,1)}${warn(r,0)}</th><td>${nf(r[2][3])}</td><td>${nf(r[1][3])}</td><td>${dlt(r[2][3],r[1][3])}</td><td>${nf(r[2][6])}</td><td>${nf(r[1][6])}</td><td>${dlt(r[2][6],r[1][6])}</td></tr>`).join('')}</tbody>
<tfoot><tr><th>الإجمالي</th><td>${nf(stP)}</td><td>${nf(st)}</td><td>${dlt(stP,st)}</td><td>${nf(taP)}</td><td>${nf(ta)}</td><td>${dlt(taP,ta)}</td></tr></tfoot></table></div>${srcLine('hrFaculty')}`)}
 <div class="split" style="grid-template-columns:minmax(0,7fr) minmax(0,5fr)">
  ${card('تكوين هيئة التدريس في كل كلية',HR_YEARS[0],`<div class="hsts chv">${comp}</div><ul class="sgl sgl-h">${cats.map((c,i)=>`<li><i style="background:${HCOL[i]}"></i>${c}<b>${nf(sum(0,i))}</b></li>`).join('')}</ul>`)}
  ${card('الدرجات العلمية',`أعضاء هيئة التدريس ${HR_YEARS[0]}`,hbars(HR_RANKS,'عضو')+`<p class="src-l">${I('info')}<span>مجموع المعيّنين والمعارين والمنتدبين لكل درجة.</span></p>`)}
 </div>
 <div class="split" style="grid-template-columns:minmax(0,5fr) minmax(0,7fr)">
  ${card('التعيينات وانتهاء الخدمة','حسب ملف «ملخص بالتعيينات والاستقالات»',`<table class="ac-tb"><thead><tr><th>الفئة</th><th>معيّنون</th><th>انتهت خدمتهم</th><th>الصافي</th></tr></thead><tbody>${Object.keys(grp).map(k=>{const m=mv(k);return `<tr><th>${grp[k]}</th><td>${nf(m[0])}</td><td>${nf(m[1])}</td><td>${dlt(0,m[0]-m[1])}</td></tr>`}).join('')}</tbody><tfoot><tr><th>الإجمالي</th><td>${nf(M[0])}</td><td>${nf(M[1])}</td><td>${dlt(0,M[0]-M[1])}</td></tr></tfoot></table>
<details class="more"><summary>التفاصيل لكل إدارة وكلية (${HR_MOVES.length} بند)</summary><table class="ac-tb"><thead><tr><th>الجهة</th><th>معيّنون</th><th>انتهت خدمتهم</th></tr></thead><tbody>${HR_MOVES.map(r=>`<tr><th>${r[0]}</th><td>${nf(r[1])}</td><td>${nf(r[2])}</td></tr>`).join('')}</tbody></table></details>${srcLine('hrMoves')}`)}
  ${card('الجهاز الإداري',`${nf(adm)} موظف · أكبر 10 إدارات`,hbars(top,'موظف')+`<details class="more"><summary>باقي الإدارات والوحدات (${rest.length})</summary>${hbars(rest,'موظف')}</details>${srcLine('hrMoves')}`)}
 </div>
 ${noteBox(['أعداد أعضاء هيئة التدريس والهيئة المعاونة منقولة من صفوف «الإجمالي» في النسخة المحدثة من ملف «مجمع» بتاريخ 15/12/2026.','لا يحدد ملف التعيينات والاستقالات الفترة التي يغطيها ولا يتضمن إجماليًا، ولذلك فالإجماليات المعروضة هنا محسوبة.','ورد بند «خارجية» (65 تعيينًا) في الملف دون توضيح، وأُدرج ضمن فئة الإداريين.','لا تتضمن الملفات توزيعًا حسب النوع أو المؤهل، ولا بيانات عن برامج التدريب.'])}
 ${pn('hr')}
</div>`};

/* ---------- الفصل التاسع: الأنشطة الطلابية ---------- */
const AF=Object.fromEntries(ACT_FIELDS.map(f=>[f[0],f]));
const AMON=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const ACT_SRC='المصدر: ملف الإنجازات للأنشطة بالجامعة المصرية الروسية 2026 · معتمد من رئيس الجامعة',ACT_SRC25='المصدر: بيان بالأنشطة الطلابية للعام الدراسي 2025/2026 · إدارة رعاية الشباب';
const ACT_PERIOD={26:['يناير – نوفمبر 2026',ACTS,ACT_SRC],25:['أغسطس – ديسمبر 2025',ACTS25,ACT_SRC25]};
const actSrc=t=>`<p class="src-l">${I('file')}<span>${t}</span></p>`;
const actOf=(k,A=ACTS)=>A.filter(a=>a[4].split(' ').includes(k));
const actRow=a=>`<div><span class="d">${N(a[2])}</span><b dir="auto">${esc(a[3])}</b><small>${AF[a[0]][1]}${a[4]?' · '+a[4].split(' ').map(k=>facBy(k)[1]).join('، '):''}${a[5]?` · ص ${N(a[5])}`:''}</small></div>`;
const actTable=A=>`<table class="ac-tb p-acts"><thead><tr><th>التاريخ</th><th>النشاط</th><th>المجال</th></tr></thead><tbody>${A.map(a=>`<tr><td dir="ltr">${N(a[2])}</td><td class="l">${esc(a[3])}</td><td>${AF[a[0]][3]}</td></tr>`).join('')}</tbody></table>`;
const actWins=W=>`<div class="awins">${W.map(w=>`<div class="card aw aw-${w[0]}"><span class="tile">${I('award')}</span><div><b>${w[1]}</b><span>${w[2]}</span><small>${w[3]}</small></div></div>`).join('')}</div>`;
const ACT_PER=20,AS={p:26,f:'all',k:'',q:'',n:ACT_PER};
const actFilter=()=>{const q=AS.q.trim().toLowerCase();return ACT_PERIOD[AS.p][1].filter(a=>(AS.f==='all'||a[0]===AS.f)&&(!AS.k||a[4].split(' ').includes(AS.k))&&(!q||a[3].toLowerCase().includes(q)))};
const renderActs=()=>{const box=document.getElementById('actlist');if(!box)return;const A=actFilter(),V=A.slice(0,AS.n);let m='';
 box.innerHTML=A.length?`<p class="act-n" role="status">عدد النتائج: ${nf(A.length)}${A.length>V.length?` · المعروض ${V.length}`:''}</p><div class="tl act-tl">${V.map(a=>{const k=a[1].slice(0,7),h=k!==m?`<h4 class="act-m">${AMON[+k.slice(5)-1]} ${N(k.slice(0,4))}</h4>`:'';m=k;return h+actRow(a)}).join('')}</div>${A.length>V.length?`<div class="act-more"><button class="btn btn-secondary" data-act="act-more">عرض المزيد (${nf(A.length-V.length)})</button></div>`:''}`:`<div class="empty"><span class="tile">${I('search')}</span><b style="color:var(--head)">لا توجد نتائج</b>جرّب كلمة أخرى أو غيّر المجال أو الكلية.</div>`;
 document.querySelectorAll('[data-act=act-f]').forEach(c=>{const o=c.dataset.v===AS.f;c.classList.toggle('on',o);c.setAttribute('aria-pressed',o);c.querySelector('.n').textContent=c.dataset.v==='all'?ACT_PERIOD[AS.p][1].length:ACT_PERIOD[AS.p][1].filter(a=>a[0]===c.dataset.v).length});
 document.querySelectorAll('[data-act=act-p]').forEach(c=>{const o=+c.dataset.v===AS.p;c.classList.toggle('on',o);c.setAttribute('aria-pressed',o)});
 const sl=document.getElementById('actsrc');if(sl)sl.innerHTML=actSrc(ACT_PERIOD[AS.p][2])};
const facActs=k=>{const W=ACT_WINS.filter(w=>w[4]===k);
 return `<div style="display:grid;gap:16px">${W.length?card('إنجازات طلاب الكلية','أبرز الجوائز والمراكز',actWins(W)):''}${[26,25].map(p=>{const[t,R,src]=ACT_PERIOD[p],A=actOf(k,R);return A.length?card('أنشطة الكلية · '+t,`عدد الأنشطة: ${A.length}`,`<div class="tl act-tl">${A.map(actRow).join('')}</div>${actSrc(src)}${p===26?`<a class="link" href="#activities" style="margin-top:14px">كل أنشطة الجامعة ${I('chev')}</a>`:''}`):''}).join('')}</div>`};
PG.activities=()=>{Object.assign(AS,{p:26,f:'all',k:'',q:'',n:ACT_PER});const cnt=f=>ACTS.filter(a=>a[0]===f).length;
 const fac=FAC.map(f=>['كلية '+f[1],actOf(f[0]).length]).sort((a,b)=>b[1]-a[1]);const intl=ACT_INTL.reduce((a,r)=>a+r[1],0);
 const sec=(h,p)=>`<div class="sec-h" style="margin-bottom:0"><div><h2>${h}</h2><p>${p}</p></div></div>`;
 return pageHead(['تقارير الجامعة','الأنشطة الطلابية'],'الأنشطة الطلابية','ملف إنجازات الأنشطة الطلابية المعتمد لعام 2026: إحصاء الأنشطة، والجوائز، وقصص النجاح، والسجل التفصيلي لأنشطة الجامعة وكلياتها.',[['cal','يناير – 3 نوفمبر 2026'],['shield','معتمد من رئيس الجامعة']])+`
<div class="container" style="padding-block:28px;display:grid;gap:20px">
 <div class="stats">${[['layers',nf(ACT_STAT.total),'نشاطًا موثقًا في عام 2026'],['globe',nf(intl),'مشاركة ونشاطًا ذا بُعد دولي 2025/2026'],['building',nf(ACT_STAT.visits),'زيارة ميدانية وفعالية 2025/2026'],['award','<span class="v-ar">الفئة الذهبية</span>','بين الجامعات الخاصة في الأنشطة الطلابية']].map(stat).join('')}</div>
 ${sec('توزيع الأنشطة','التقرير الإحصائي والتحليلي لمنظومة الأنشطة والإنجازات، يناير – 3 نوفمبر 2026')}
 <div class="g2">
  ${card('التوزيع المجالي للأنشطة',`الإجمالي ${ACT_STAT.total} نشاطًا`,hbars(ACT_STAT.field,'نشاط')+actSrc(ACT_SRC+' · ص 260'))}
  ${card('التوزيع الشهري للأنشطة',`الإجمالي ${ACT_STAT.total} نشاطًا`,hbars(ACT_STAT.month,'نشاط')+actSrc(ACT_SRC+' · ص 258'))}
  ${card('الأنشطة حسب الكلية','محسوبة من سجل 2026 لكل نشاط ذُكرت فيه الكلية · النشاط المشترك يُحسب لكل كلية',hbars(fac,'نشاط'))}
  ${card('المشاركات ذات البُعد الدولي',`${intl} مشاركة ونشاطًا`,hbars(ACT_INTL,'مشاركة')+actSrc('المصدر: الدراسة الذاتية للمعيار الثالث · الإجمالي مذكور في ملف الإنجازات ص 6'))}
 </div>
 ${sec('الجوائز والمراكز','أبرز ما حققه طلاب الجامعة في المسابقات العلمية والفنية والرياضية، من الأحدث إلى الأقدم بين عامي 2026 و2025')}
 ${actWins(ACT_WINS)}
 ${sec('قصص النجاح','نماذج ملهمة من الأنشطة الطلابية كما وردت في ملف الإنجازات')}
 <div class="g2">${ACT_STORIES.map(x=>`<div class="card card-b a-story"><span class="tile">${I(x[0])}</span><div><h3>${x[1]}</h3><p>${x[2]}</p></div></div>`).join('')}</div>
 ${sec('سجل الأنشطة','جميع الأنشطة مرتبة زمنيًا مع رقم الصفحة في ملف الإنجازات، وإمكانية البحث والتصفية حسب المجال والكلية')}
 <section class="card card-b" id="actlog">
  <div class="chips" role="group" aria-label="الفترة" style="margin-bottom:14px">${[26,25].map(p=>`<button class="chip ${p===26?'on':''}" data-act="act-p" data-v="${p}" aria-pressed="${p===26}">${ACT_PERIOD[p][0]} <span class="n">${ACT_PERIOD[p][1].length}</span></button>`).join('')}</div>
  <div class="toolbar"><label class="field">${I('search')}<input id="actq" type="search" placeholder="ابحث في الأنشطة…" aria-label="ابحث في الأنشطة"></label><select class="select" id="actk" aria-label="الكلية"><option value="">كل الكليات</option>${FAC.map(f=>`<option value="${f[0]}">كلية ${f[1]}</option>`).join('')}</select></div>
  <div class="chips" role="group" aria-label="المجال" style="margin-block:12px">${[['all','الكل',ACTS.length],...ACT_FIELDS.map(f=>[f[0],f[3],cnt(f[0])])].map((c,i)=>`<button class="chip ${i?'':'on'}" data-act="act-f" data-v="${c[0]}" aria-pressed="${!i}">${c[1]} <span class="n">${c[2]}</span></button>`).join('')}</div>
  <div id="actlist"></div>
  <div id="actsrc"></div>
 </section>
 ${sec('ملفات التوثيق','ملف الإنجازات المصور في ثلاثة أجزاء')}
 <div class="card rows">${['act1','act2','act3'].map(k=>{const x=D[k];return `<div class="row"><span class="ft pdf">PDF</span><span><b>${x[0]}</b><small>PDF · ${N(x[2])} · يُفضَّل فتح الملف عبر شبكة Wi-Fi لكبر حجمه</small></span><a class="btn btn-primary btn-sm" href="${view(x[3])}" target="_blank" rel="noopener">${I('eye')}فتح</a></div>`}).join('')}</div>
 ${noteBox([`الإحصاء المعتمد في ملف الإنجازات ${ACT_STAT.total} نشاطًا، بينما يضم السجل ${ACTS.length} نشاطًا نُقلت من صفحات الملف (10 – 256)، ولذلك تختلف أعداد بعض الأشهر اختلافًا طفيفًا. لم تُدرج صفحتان تلخصان أنشطة واردة في صفحات أخرى، ولا صفحتا تهنئة أعضاء هيئة التدريس غير المؤرختين.`,'تصنيف الأنشطة داخل السجل إلى ستة مجالات أُعد لأغراض التصفح والبحث، أما التوزيع المجالي المعتمد فهو الموضح أعلى الصفحة.','تغطي فترة أغسطس – ديسمبر 2025 الأنشطة السابقة على ملف الإنجازات، وهي منقولة من بيان إدارة رعاية الشباب للعام الدراسي 2025/2026.','عُرضت الجوائز والأنشطة دون أسماء الطلاب حفاظًا على الخصوصية.'])}
 ${pn('activities')}
</div>`};

/* ---------- التسويق: منشورات الحسابات الرسمية ---------- */
const MK_PER=15,MS={p:'all',m:'',c:'',f:'',q:'',n:MK_PER};
const MK_NA='<span class="na">غير متاح</span>';
const mkV=v=>v==null?MK_NA:nf(v);
const mkSum=(A,j)=>A.reduce((s,r)=>s+(r[j]||0),0);
const mkMed=a=>{const s=[...a].sort((x,y)=>x-y),n=s.length;return n?(n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2):0};
const mkIG=MKT.filter(r=>r[0]==='ig'),mkTT=MKT.filter(r=>r[0]==='tt');
const mkUrl=r=>r[0]==='tt'?`https://www.tiktok.com/@erucampus/video/${r[1]}`:`https://www.instagram.com/${r[15]||'egyptianrussianuniversity'}/${r[3]==='reel'?'reel':'p'}/${r[1]}/`;
const mkDate=s=>{const[y,m,d]=s.slice(0,10).split('-');return `${+d}/${+m}/${y}`};
const mkA=(u,t)=>`<a class="link" href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`;
const mkWhere=r=>r[0]==='tt'?'TikTok':`Instagram & Facebook<small>${r[9]!=null?'النشر على فيسبوك مؤكد':'النشر على فيسبوك مفترض'}${r[15]?' · منشور مشترك مع '+esc(r[15]):''}</small>`;
const mkFmt=r=>`${MKT_FMT[r[3]]}${r[3]==='car'?` · ${nf(r[6])} صور`:''}<small>${MKT_CR[r[4]]} · ${MKT_CAT[r[5]]}</small>`;
const mkCount=r=>[['الإعجابات',r[7]],['التعليقات',r[8]],['المشاهدات',r[11]],['المشاركات',r[12]],['الحفظ',r[13]]].filter(x=>x[1]!=null).map(x=>`${x[0]}: ${nf(x[1])}`).join(' · ');
const mkCut=t=>{const a=Array.from(t);return a.length>80?a.slice(0,80).join('').replace(/\s+\S*$/,'').replace(/[.,:;—-]+$/,'')+'…':t};
const mkCap=(r,all)=>{const L=r[16].split('\n'),one=L.length===1&&r[16].length<90;return all||one?`<div class="mk-full" dir="auto">${esc(r[16])}</div>`:`<details class="mk-cap"><summary dir="auto">${esc(mkCut(L[0]))}</summary><div class="mk-full" dir="auto">${esc(r[16])}</div></details>`};
const mkTable=(A,all)=>`<div class="tbl-w"><table class="ac-tb mk-tb${all?' p-mk':''}"><thead><tr><th>التاريخ</th><th>نوع المنشور</th><th>مكان النشر</th><th>النص الأصلي</th><th>الرابط</th></tr></thead><tbody>${A.map(r=>`<tr><td>${N(mkDate(r[2]))}<small>${N(r[2].slice(11))}</small></td><td>${mkFmt(r)}</td><td>${mkWhere(r)}</td><td class="l">${mkCap(r,all)}<small>${mkCount(r)}</small></td><td>${mkA(mkUrl(r),all?r[1]:'فتح المنشور')}</td></tr>`).join('')}</tbody></table></div>`;
const mkFilter=()=>{const q=MS.q.trim().toLowerCase();return MKT.filter(r=>(MS.p==='all'||r[0]===MS.p)&&(!MS.m||r[2].slice(5,7)===MS.m)&&(!MS.c||r[5]===MS.c)&&(!MS.f||r[3]===MS.f)&&(!q||r[16].toLowerCase().includes(q)))};
const renderMk=()=>{const box=document.getElementById('mklist');if(!box)return;const A=mkFilter(),V=A.slice(0,MS.n);
 box.innerHTML=A.length?`<p class="act-n" role="status">عدد النتائج: ${nf(A.length)}${A.length>V.length?` · المعروض ${V.length}`:''}</p>${mkTable(V)}${A.length>V.length?`<div class="act-more"><button class="btn btn-secondary" data-act="mk-more">عرض المزيد (${nf(A.length-V.length)})</button></div>`:''}`:`<div class="empty"><span class="tile">${I('search')}</span><b style="color:var(--head)">لا توجد نتائج</b>جرّب كلمة أخرى أو غيّر عوامل التصفية.</div>`;
 document.querySelectorAll('[data-act=mk-p]').forEach(c=>{const o=c.dataset.v===MS.p;c.classList.toggle('on',o);c.setAttribute('aria-pressed',o)})};
const mkGroup=(A,f,L)=>Object.entries(A.reduce((o,r)=>(o[f(r)]=(o[f(r)]||0)+1,o),{})).map(([k,v])=>[L?L[k]:k,v]).sort((a,b)=>b[1]-a[1]);
const mkEvents=()=>`<div class="tbl-w"><table class="ac-tb mk-tb mk-ev"><thead><tr><th>التاريخ</th><th>الفعالية</th><th>الفئة</th><th>مساهمة الفريق</th><th>رابط الفعالية</th><th>الصورة</th></tr></thead><tbody>${MKT_EVENTS.map(e=>{const p=MKT.find(r=>r[1]===e[4][e[4].length-1]);return `<tr><td>${N(e[1])}</td><td class="l"><b>${e[2]}</b><small>ملف إنجازات الأنشطة ص ${N(e[6])} · ${e[7]===2?'مطابقة المنشور للفعالية واضحة':'مطابقة المنشور للفعالية مرجّحة'}</small></td><td>${e[3]}</td><td>قيد التحقق<small>التغطية المنشورة على إنستجرام: ${nf(e[4].length)}</small></td><td>${e[5]?mkA(e[5],'خبر موقع الجامعة'):MK_NA}</td><td>${mkA(mkUrl(p),'منشور التغطية')}</td></tr>`}).join('')}</tbody></table></div>`;
/* تقرير الفعاليات والأنشطة السنوي · البيانات MKT_REP في data/marketing.js */
const mkRep=()=>{const R=MKT_REP,cnt=k=>R.filter(r=>r[4]===k).length;
 return `<section class="grn" id="mkrep"><div class="sec-h"><div><h2>تقرير الفعاليات والأنشطة السنوي 2026</h2><p>من تقرير إدارة التسويق المقدم إلى الإدارة العليا · يناير – ديسمبر 2026</p></div></div>
 <div class="stats">${[['cal',nf(R.length),'فعالية ومبادرة خلال العام'],['users',nf(cnt('campus')),MKT_REP_AREAS.campus],['globe',nf(cnt('ext')),MKT_REP_AREAS.ext],['chart',nf(cnt('mkt')),MKT_REP_AREAS.mkt]].map(stat).join('')}</div>
 ${card('أبرز النتائج','',`<div class="list2">${['حصل فريق إيناكتس بالجامعة على المركز الثاني على مستوى مصر.','أقيم حفل تخرج 2026 في الهواء الطلق داخل الحرم لأول مرة منذ عام 2006.'].map(t=>`<div>${I('award')}<span>${t}</span></div>`).join('')}</div>`)}
 ${card('الفعاليات والأنشطة',`${nf(R.length)} فعالية ومبادرة بترتيب التقرير`,`<div class="tbl-w"><table class="ac-tb mkrep-tb"><thead><tr><th>#</th><th>الشهر</th><th>الفعالية</th><th>التفاصيل</th><th>دور إدارة التسويق</th><th>الصور والفيديو</th></tr></thead><tbody>${R.map((r,i)=>`<tr><td>${N(i+1)}</td><td>${r[0]}</td><th>${r[1]}<small>${MKT_REP_AREAS[r[4]]}</small></th><td>${r[2]}</td><td>${r[3]||'—'}</td><td>${r[5]?`<a class="link" href="https://www.instagram.com/share/${r[5]}" target="_blank" rel="noopener" aria-label="صور وفيديو ${r[1]} على إنستجرام">إنستجرام</a>`:'—'}</td></tr>`).join('')}</tbody></table></div>`)}
 <p class="src-l">${I('file')}<span>المصدر: <span dir="ltr" style="display:inline-block">2026 Annual Events and Activities Report</span>، بتاريخ 28 ديسمبر 2026. الشهور كما وردت في التقرير.</span></p></section>`};
PG.marketing=()=>{Object.assign(MS,{p:'all',m:'',c:'',f:'',q:'',n:MK_PER});
 const sec=(h,p)=>`<div class="sec-h" style="margin-bottom:0"><div><h2>${h}</h2><p>${p}</p></div></div>`;
 const reels=mkIG.filter(r=>r[3]==='reel'),imgs=mkSum(mkIG.filter(r=>r[3]!=='reel'),6),fb=mkIG.filter(r=>r[9]!=null),eng=r=>r[7]+r[8]+(r[12]||0)+(r[13]||0);
 const tot=MKT.reduce((s,r)=>s+eng(r),0),ttR=mkTT.reduce((s,r)=>s+eng(r),0)/mkSum(mkTT,11)*100;
 const mon=AMON.map((n,i)=>{const k=String(i+1).padStart(2,'0'),f=A=>A.filter(r=>r[2].slice(5,7)===k),a=f(mkIG),b=f(mkTT);return{n,a,b,t:a.length+b.length,e:[...a,...b].reduce((s,r)=>s+eng(r),0)}});
 const med=(f,L)=>{const o={};mkIG.forEach(r=>(o[f(r)]=o[f(r)]||[]).push(r[7]));return Object.entries(o).map(([k,v])=>[L?L[k]:k,Math.round(mkMed(v)),v.length])};
 const days=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
 const mF=med(r=>r[3],MKT_FMT).sort((a,b)=>b[1]-a[1]),mC=med(r=>r[5],MKT_CAT).filter(x=>x[2]>=3).sort((a,b)=>b[1]-a[1]);
 const mD=med(r=>new Date(r[2].slice(0,10)+'T00:00Z').getUTCDay(),days).sort((a,b)=>b[1]-a[1]);
 const slot=h=>h<16?'قبل الرابعة مساءً':h<18?'من الرابعة إلى السادسة مساءً':h<20?'من السادسة إلى الثامنة مساءً':'بعد الثامنة مساءً';
 const mH=med(r=>slot(+r[2].slice(11,13))).sort((a,b)=>b[1]-a[1]);
 const lab=A=>A.map(x=>[`${x[0]} (${x[2]})`,x[1]]);
 const top=(A,j)=>[...A].sort((a,b)=>b[j]-a[j]).slice(0,10);
 const topT=(A,j,u)=>`<div class="tbl-w"><table class="ac-tb mk-top"><thead><tr><th>المنشور</th><th>التاريخ</th><th>${u}</th></tr></thead><tbody>${top(A,j).map(r=>`<tr><td class="l" dir="auto">${mkA(mkUrl(r),esc(mkCut(r[16].split('\n')[0])))}</td><td>${N(mkDate(r[2]))}</td><td>${nf(r[j])}</td></tr>`).join('')}</tbody></table></div>`;
 const best=[...mon].sort((a,b)=>b.t-a.t)[0],bestE=[...mon].sort((a,b)=>b.e-a.e)[0],hi=top(reels,11).slice(0,3),cats=mkGroup(mkIG,r=>r[5],MKT_CAT),none=mon.slice(0,12).filter(m=>!m.b.length).map(m=>m.n);
 const row=(l,a,b,c)=>`<tr><th>${l}</th><td>${a}</td><td>${b}</td><td>${c}</td></tr>`;
 const opt=o=>Object.entries(o).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
 return pageHead(['تقارير الجامعة','التسويق'],'التسويق والتواصل الاجتماعي','تحليل منشورات الحسابات الرسمية للجامعة على إنستجرام وفيسبوك وتيك توك منذ بداية عام 2026، مع سجل تفصيلي بالنصوص الأصلية وروابط المنشورات.',[['cal','1 يناير – 15 ديسمبر 2026'],['shield',`تاريخ جمع البيانات ${MKT_AT}`]],false)+`
<div class="container" style="padding-block:28px;display:grid;gap:20px">
 <div class="stats">${[['layers',nf(MKT.length),`منشورًا: ${mkIG.length} على إنستجرام و${mkTT.length} على تيك توك`],['check',nf(mkIG.length),'محتوى فريدًا بعد استبعاد المكرر بين المنصتين'],['monitor',nf(reels.length),'مقطع Reel على إنستجرام'],['heart',nf(tot),'تفاعلًا ظاهرًا على إنستجرام وتيك توك']].map(stat).join('')}</div>
 <a class="card pnb" href="#marketing" data-act="to" data-t="mkrep"><span class="tile">${I('cal','lg')}</span><span><small>${nf(MKT_REP.length)} فعالية ومبادرة نظمتها أو دعمتها إدارة التسويق</small><b>تقرير الفعاليات والأنشطة السنوي 2026</b></span>${I('chevd','lg')}</a>
 ${card('الملخص التنفيذي','مستخلص من البيانات المتحقق منها فقط',`<div class="list2">${[
  `نشرت الجامعة ${nf(mkIG.length)} منشورًا على إنستجرام، وأعادت نشر ${nf(mkTT.length)} مقطعًا منها على تيك توك، فبلغ إجمالي مرات النشر ${nf(MKT.length)}.`,
  best===bestE?`${best.n} هو الشهر الأكثر نشرًا والأعلى تفاعلًا (${nf(best.t)} منشورًا و${nf(best.e)} تفاعلًا).`:`${best.n} هو الشهر الأكثر نشرًا (${nf(best.t)} منشورًا)، و${bestE.n} هو الأعلى تفاعلًا (${nf(bestE.e)} تفاعلًا).`,
  `يتصدر مجال «${cats[0][0]}» عدد المنشورات (${nf(cats[0][1])})، بينما يسجل مجال «${mC[0][0]}» أعلى وسيط للإعجابات على إنستجرام (${nf(mC[0][1])} إعجابًا للمنشور).`,
  `شكل النشر الأعلى تفاعلًا على إنستجرام هو ${mF[0][0]}، بوسيط ${nf(mF[0][1])} إعجابًا للمنشور.`,
  `لم يظهر على تيك توك أي منشور في ${none.join(' و')}.`,
  `تستحوذ ثلاثة مقاطع على ${nf(Math.round(mkSum(hi,11)/mkSum(reels,11)*100))}% من مشاهدات إنستجرام، ولذلك لا يعبّر إجمالي المشاهدات عن أداء المنشور المعتاد.`].map(t=>`<div>${I('check')}<span>${t}</span></div>`).join('')}</div>`)}
 ${card('المؤشرات حسب المنصة','الإجمالي يجمع مرات النشر على المنصتين، أما المحتوى الفريد فيُحسب مرة واحدة',`<div class="tbl-w"><table class="ac-tb"><thead><tr><th>المؤشر</th><th>إنستجرام</th><th>تيك توك</th><th>الإجمالي</th></tr></thead><tbody>${[
  row('المنشورات',nf(mkIG.length),nf(mkTT.length),nf(MKT.length)),row('المحتوى الفريد',nf(mkIG.length),'المقاطع نفسها',nf(mkIG.length)),
  row('الصور داخل المنشورات',nf(imgs),nf(0),nf(imgs)),row('مقاطع الفيديو',nf(reels.length),nf(mkTT.length),`${nf(reels.length)} فريدًا`),
  row('الإعجابات',nf(mkSum(mkIG,7)),nf(mkSum(mkTT,7)),nf(mkSum(MKT,7))),row('التعليقات',nf(mkSum(mkIG,8)),nf(mkSum(mkTT,8)),nf(mkSum(MKT,8))),
  row('المشاركات',MK_NA,nf(mkSum(mkTT,12)),MK_NA),row('مرات الحفظ',MK_NA,nf(mkSum(mkTT,13)),MK_NA),
  row('مشاهدات الفيديو (تقريبية)',nf(mkSum(reels,11)),nf(mkSum(mkTT,11)),nf(mkSum(MKT,11))),row('وسيط مشاهدات المقطع',nf(Math.round(mkMed(reels.map(r=>r[11])))),nf(Math.round(mkMed(mkTT.map(r=>r[11])))),'—'),
  row('معدل التفاعل إلى المشاهدات',MK_NA,N(ttR.toFixed(1)+'%'),MK_NA),row('الوصول والانطباعات',MK_NA,MK_NA,MK_NA),row('المتابعون',nf(MKT_FOL.ig),nf(MKT_FOL.tt),'لا يُجمع')].join('')}</tbody></table></div><p class="src-l">${I('info')}<span>فيسبوك: ${nf(MKT_FOL.fb)} متابع. تأكد النشر المتقاطع في ${nf(fb.length)} منشورًا سجلت على فيسبوك ${nf(mkSum(fb,9))} إعجابًا و${nf(mkSum(fb,10))} تعليقات، وهي غير مضافة إلى أرقام الجدول. والنشر المتقاطع مفترض في ${nf(mkIG.length-fb.length)} منشورًا.</span></p>`)}
 ${card('التوزيع الشهري','نسبة التغير محسوبة على عدد المنشورات مقارنة بالشهر السابق',`<div class="tbl-w"><table class="ac-tb"><thead><tr><th>الشهر</th><th>إنستجرام</th><th>تيك توك</th><th>الإجمالي</th><th>التغير</th><th>التفاعل</th></tr></thead><tbody>${mon.map((m,i)=>`<tr><th>${m.n}${i===11?' <small>(غير مكتمل)</small>':''}</th><td>${nf(m.a.length)}</td><td>${nf(m.b.length)}</td><td>${nf(m.t)}</td><td>${i&&i<11?dlt(mon[i-1].t,m.t):'—'}</td><td>${nf(m.e)}</td></tr>`).join('')}</tbody></table></div>`)}
 ${sec('تصنيف المحتوى',`تصنيف ${nf(mkIG.length)} محتوى فريدًا وفق الشكل المرئي والنص المنشور`)}
 <div class="g2">
  ${card('شكل النشر','على إنستجرام',hbars(mkGroup(mkIG,r=>r[3],MKT_FMT),'منشور'))}
  ${card('نوع التصميم','من معاينة صورة المنشور أو غلاف المقطع',hbars(mkGroup(mkIG,r=>r[4],MKT_CR),'منشور'))}
  ${card('مجال المحتوى','لكل منشور مجال واحد هو الأقرب إلى موضوعه',hbars(cats,'منشور'))}
  ${card('وسيط الإعجابات حسب المجال','المجالات التي تضم ثلاثة منشورات فأكثر · العدد بين القوسين',hbars(lab(mC),'إعجاب'))}
  ${card('وسيط الإعجابات حسب يوم النشر','إنستجرام · عدد المنشورات بين القوسين',hbars(lab(mD),'إعجاب'))}
  ${card('وسيط الإعجابات حسب وقت النشر','بتوقيت القاهرة · عدد المنشورات بين القوسين',hbars(lab(mH),'إعجاب'))}
 </div>
 ${sec('الأعلى أداءً','أعلى عشرة منشورات في كل منصة')}
 <div class="g2">${card('إنستجرام','حسب الإعجابات',topT(mkIG,7,'الإعجابات'))}${card('تيك توك','حسب المشاهدات',topT(mkTT,11,'المشاهدات'))}</div>
 ${sec('سجل المنشورات','جميع المنشورات من الأحدث إلى الأقدم بنصوصها الأصلية وروابطها')}
 <section class="card card-b" id="mklog">
  <div class="chips" role="group" aria-label="المنصة" style="margin-bottom:14px">${[['all','الكل',MKT.length],['ig','إنستجرام وفيسبوك',mkIG.length],['tt','تيك توك',mkTT.length]].map((c,i)=>`<button class="chip ${i?'':'on'}" data-act="mk-p" data-v="${c[0]}" aria-pressed="${!i}">${c[1]} <span class="n">${c[2]}</span></button>`).join('')}</div>
  <div class="toolbar" style="margin-bottom:12px"><label class="field">${I('search')}<input id="mkq" type="search" placeholder="ابحث في نصوص المنشورات…" aria-label="ابحث في نصوص المنشورات"></label>
   <select class="select" data-mk="m" aria-label="الشهر"><option value="">كل الشهور</option>${AMON.map((m,i)=>`<option value="${String(i+1).padStart(2,'0')}">${m}</option>`).join('')}</select>
   <select class="select" data-mk="f" aria-label="شكل النشر"><option value="">كل الأشكال</option>${opt(MKT_FMT)}</select>
   <select class="select" data-mk="c" aria-label="المجال"><option value="">كل المجالات</option>${opt(MKT_CAT)}</select></div>
  <div id="mklist"></div>
 </section>
 ${mkRep()}
 ${sec('الفعاليات الميدانية','فعاليات غطّتها الحسابات الرسمية، مع تاريخ انعقادها الفعلي')}
 ${card('قائمة قيد التحقق',`${nf(MKT_EVENTS.length)} فعالية · الفعاليات المعتمد فيها إسهام الفريق رسميًا: ${nf(0)}`,mkEvents()+`<p class="src-l">${I('info')}<span>يثبت النشر على الحسابات الرسمية وجود تغطية للفعالية، ولا يثبت طبيعة مساهمة فريق التسويق فيها، ولذلك لم تُحتسب أي فعالية ضمن الإجمالي الرسمي.</span></p>`)}
 ${sec('جودة البيانات ومصادرها','ما شمله الجمع وما تعذّر الوصول إليه')}
 <div class="g2">
  ${card('تغطية المصادر',`حالة كل مصدر في ${MKT_AT}`,`<div class="tl">${[['إنستجرام','مكتمل','جميع المنشورات الظاهرة على الحساب من 1/1 إلى 15/12/2026'],['تيك توك','مكتمل','جميع المقاطع الظاهرة على الحساب في الفترة نفسها'],['فيسبوك','جزئي','عدد المتابعين وتفاعل المنشورات المرتبطة بإنستجرام، دون المنشورات الخاصة بفيسبوك'],['موقع الجامعة','جزئي','استُخدمت أخبار عام 2026 لربط الفعاليات بأخبارها الرسمية'],['مجلد التسويق','فارغ','لا توجد ملفات في مجلد التسويق على Drive']].map(s=>`<div><span class="d">${s[1]}</span><b>${s[0]}</b><small>${s[2]}</small></div>`).join('')}</div>`)}
  ${card('تقرير التنفيذ','حصر السجلات بعد المراجعة',`<div class="tbl-w"><table class="ac-tb"><tbody>${[['سجلات جُمعت',MKT.length],['سجلات مكررة داخل المنصة الواحدة',0],['محتوى مشترك بين إنستجرام وتيك توك',mkTT.length],['محتوى فريد',mkIG.length],['منشورات تأكد نشرها على فيسبوك',fb.length],['منشورات نشرها على فيسبوك مفترض',mkIG.length-fb.length],['فعاليات معتمدة',0],['فعاليات قيد التحقق',MKT_EVENTS.length]].map(x=>`<tr><th>${x[0]}</th><td>${nf(x[1])}</td></tr>`).join('')}</tbody></table></div>`)}
 </div>
 ${noteBox([`جُمعت الأرقام من الصفحات الرسمية بتاريخ ${MKT_AT}، وهي قابلة للتغير بعد هذا التاريخ.`,'لا تشمل البيانات الوصول والانطباعات ومرات الحفظ والمشاركة على إنستجرام، وتتطلب تصدير تقرير Meta Business Suite بصلاحية الاطلاع على إحصاءات الحساب. وتتطلب بيانات وصول تيك توك تصديرها من TikTok Studio.','لا تظهر المنشورات المحذوفة أو المؤرشفة ولا القصص (Stories) في هذا السجل.','مشاهدات الفيديو منقولة كما تعرضها المنصة، وهي مقربة فيما زاد على عشرة آلاف.','صُنّفت مقاطع الفيديو على إنستجرام من صورة الغلاف، ودرجة الثقة في نوع تصميمها متوسطة.','يظهر للحساب منشوران على إنستجرام بإجمالي إعجابات أعلى من إعجابات إنستجرام وحدها دون بيان المصدر، وعُرضت إعجابات إنستجرام فقط.','أوقات النشر المفضلة مؤشرات وصفية مبنية على عدد محدود من المنشورات، ولا تثبت علاقة سببية.'])}
 ${pn('marketing')}
</div>`};

/* ---------- الفصل الحادي عشر: مركز ضمان الجودة ---------- */
PG.qa=()=>{const ev=QA_EVENTS,lbl={plan:'الخطة الاستراتيجية',train:'تدريب',visit:'زيارة'};
 return pageHead(['تقارير الجامعة','ضمان الجودة'],'مركز ضمان الجودة والاعتماد الأكاديمي','أعمال المركز من 1 يناير حتى 30 أكتوبر 2026، من تقرير مدير المركز أ.د/ هشام فتحي علي حامد.',[['shield','يناير – أكتوبر 2026'],['file','Word · 110 KB']])+`
<div class="container lay">
 ${snav([['q-1','الخطة الاستراتيجية'],['q-2','التسلسل الزمني'],['q-3','باقي الأعمال']],false)}
 <div class="stack">
  <div class="stats">${[['award','4/3/2026','اعتماد الخطة الاستراتيجية 2025–2030'],['users','7','ورش عمل وتدريب'],['shield','2','كليتان زارتهما الهيئة للاعتماد المشروط'],['check','2','كليتان بدأت فيهما زيارات الكنترولات']].map(stat).join('')}</div>
  ${card('الخطة الاستراتيجية للجامعة 2025–2030','أُعدت على مراحل، واعتُمدت في 4/3/2026',`<ol class="steps">${QA_PLAN.map(s=>`<li>${s}</li>`).join('')}<li class="ok">${I('check')}اعتماد الخطة الاستراتيجية 4/3/2026</li></ol>`,'','q-1')}
  ${card('التسلسل الزمني لأعمال المركز','الفعاليات المؤرخة في التقرير',`<div class="tl">${ev.map(e=>`<div><span class="d">${N(e[0])}</span><b>${e[1]}</b><small>${lbl[e[3]]}${e[2]?' · '+e[2]:''}</small></div>`).join('')}</div>`,'','q-2')}
  <div id="q-3" class="qa-g">${QA_MORE.map(m=>card(m[0],'',`<div class="list2">${m[1].map(c=>`<div>${I('check')}${c}</div>`).join('')}</div>`)).join('')}</div>
  ${srcLine('qa')}
  ${pn('qa')}
 </div>
</div>`};

/* ---------- مركز تميز العلوم والابتكار ---------- */
PG.sice=()=>{const P=SICE_PUB,y25=P.reduce((a,r)=>a+r[1],0),y26=P.reduce((a,r)=>a+r[2],0),sc=P.reduce((a,r)=>a+r[3],0),cit=SICE_CIT.reduce((a,r)=>a+r[1],0),pk=[...SICE_CIT].sort((a,b)=>b[1]-a[1])[0];
 const stS={done:['ok','نُفذت'],prep:['gold','قيد الإعداد']},indT={proto:['ok','بروتوكول موقّع'],visit:['gray','زيارة علمية'],letter:['gray','مخاطبة رسمية'],agree:['gray','اتفاق على تجربة']};
 const yrs=['2026','2025','2024'],refs=yrs.map(y=>[y,SICE_REFS.filter(r=>r[0]===y)]).filter(x=>x[1].length);
 const nt=t=>`<p class="src-l">${I('info')}<span>${t}</span></p>`;
 return pageHead(['تقارير الجامعة','مركز تميز العلوم والابتكار'],'مركز تميز العلوم والابتكار','أداء المركز من يناير 2025 حتى نوفمبر 2026: المحاضرات وورش العمل والتعاون مع الصناعة والمشروعات البحثية والابتكار والنشر العلمي وبراءات الاختراع.',[['flask',SICE_PERIOD],['file','PDF · 14 صفحة']])+`
<div class="container lay">
 ${snav([['c-1','محاضرات عامة'],['c-2','ورش العمل'],['c-3','التعاون مع الصناعة'],['c-4','المشروعات البحثية'],['c-5','الابتكار'],['c-6','النشر العلمي'],['c-7','متابعة الاقتباس'],['c-8','براءات الاختراع']])}
 <div class="stack">
  <div class="stats">${[['users',nf(SICE_LECT.length),'محاضرة عامة داخل مصر وخارجها'],['flask',nf(y25+y26),`بحثًا لباحثي المركز في 2025 و2026 (${nf(sc)} على Scopus)`],['award',nf(SICE_PAT.length),'براءات اختراع'],['globe',nf(SICE_IND.length),'جهات صناعية تعاون معها المركز']].map(stat).join('')}</div>
  ${card('المحاضرات العامة',`${nf(SICE_LECT.length)} محاضرات · ${nf(SICE_LECT.filter(l=>l[3]===2025).length)} في 2025 و${nf(SICE_LECT.filter(l=>l[3]===2026).length)} في 2026`,`<div class="tl">${SICE_LECT.map(l=>`<div><span class="d">${N(l[0])}</span><b>${l[1]}</b>${l[2]?`<small>${l[2]}</small>`:'<small>محاضرة عامة</small>'}</div>`).join('')}</div>`,'','c-1')}
  ${card('ورش العمل','ورشة منفذة وأخرى قيد الإعداد',`<div class="list2">${SICE_WS.map(w=>`<div>${I(w[3]==='done'?'check':'cal')}<span><b>${w[1]}</b> <span class="badge ${stS[w[3]][0]}">${stS[w[3]][1]}</span><br><small class="cap"><span dir="ltr">${w[0]}</span></small><br>${w[2]}</span></div>`).join('')}</div>`,'','c-2')}
  ${card('التعاون العلمي مع الشركات والمؤسسات الصناعية',`${nf(SICE_IND.length)} جهات · ${nf(SICE_IND.filter(x=>x[3]==='proto').length)} بروتوكولا تعاون موقّعان`,`<div class="list2">${SICE_IND.map(x=>`<div>${I('globe')}<span><b>${x[0]}</b> <span class="badge ${indT[x[3]][0]}">${indT[x[3]][1]}</span><br>${x[1]}<br><small class="cap">الموقف الحالي: ${x[2]}</small></span></div>`).join('')}</div>`,'','c-3')}
  ${card('المشروعات البحثية','الدراسات والمشروعات الممولة والمقترحات المقدمة',`<div class="tbl-w"><table class="ac-tb"><thead><tr><th>المشروع</th><th>جهة التمويل</th><th>الفترة</th></tr></thead><tbody>${SICE_PROJ.map(p=>`<tr><th>${p[0]}</th><td>${p[1]}</td><td>${p[2]?N(p[2]):`<span class="badge gold">${stS[p[3]][1]}</span>`}</td></tr>`).join('')}</tbody></table></div>`,'','c-4')}
  ${card('الابتكار','منتجات ونماذج أولية بدائلَ للمستورد',`<div class="list2">${SICE_INNOV.map(x=>`<div>${I('rocket')}<span>${x[0]}<br><small class="cap">${x[1]}</small></span></div>`).join('')}</div>`,'','c-5')}
  ${card('النشر العلمي لباحثي المركز',`${nf(y25)} بحثًا في 2025 و${nf(y26)} في 2026، منها ${nf(sc)} على Scopus`,`<div class="split" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))"><div>${cmpBars(P.map(r=>[r[0],r[1],r[2]]),'2025','2026','بحث')}</div>
<div class="tbl-w"><table class="ac-tb"><thead><tr><th>الباحث</th><th>2025</th><th>2026</th><th>Scopus</th><th>محلي</th></tr></thead><tbody>${P.map(r=>`<tr><th>${r[0]}</th>${r.slice(1).map(v=>`<td>${v==null?'<span class="na">–</span>':nf(v)}</td>`).join('')}</tr>`).join('')}</tbody><tfoot><tr><th>الإجمالي</th>${SICE_PUB_TOT.map(v=>`<td>${nf(v)}</td>`).join('')}</tr></tfoot></table></div></div>
${nt(`ورد إجمالي عمود «محلي» في التقرير ${nf(SICE_PUB_TOT[3])} أبحاث، بينما الخانة الوحيدة المعبأة في العمود ${nf(11)} بحثًا. ولا يوضح التقرير سبب الفرق.`)}
<details class="more"><summary><span>قائمة الأبحاث كما وردت في التقرير · ${nf(SICE_REFS.length)} بحثًا</span></summary>${refs.map(([y,a])=>`<h4 class="sice-y">${N(y)} · ${nf(a.length)} ${a.length>10?'بحثًا':a.length>2?'أبحاث':'بحث'}</h4><ol class="sice-refs">${a.map(r=>`<li dir="ltr">${esc(r[2])}${r[1]?` <span class="badge gray" dir="rtl">${r[1]}</span>`:''}</li>`).join('')}</ol>`).join('')}
${nt(`حُذف من القائمة بندان مكرران حرفيًا (31 و32 مكرران مع 3 و2). عدد البنود بعد الحذف ${nf(SICE_REFS.length)} بحثًا، ويطابق مجموع عمودي 2025 و2026 في الجدول. يختلف التوزيع على السنوات قليلًا: بند واحد في القائمة منشور في 2024.`)}</details>`,'','c-6')}
  ${card('متابعة اقتباس الأبحاث والرسائل لأعضاء هيئة التدريس',`${nf(cit)} بحثًا ورسالة من يناير حتى أكتوبر 2025 · أعلى شهر ${pk[0]} (${nf(pk[1])})`,hbars(SICE_CIT.map(r=>[r[0]+' 2025',r[1]]),'بحث ورسالة'),'','c-7')}
  ${card('براءات الاختراع',`${nf(SICE_PAT.length)} براءات · ${nf(SICE_PAT.filter(p=>p[2]).length)} برقم إيداع`,`<div class="list2">${SICE_PAT.map(p=>`<div>${I('award')}<span>${p[0]}<br><small class="cap">${p[1]}${p[2]?` · رقم الإيداع <span dir="ltr">${p[2]}</span>`:' · لم يرد رقم الإيداع في التقرير'}</small></span></div>`).join('')}</div>`,'','c-8')}
  ${srcLine('sice')}
  ${pn('sice')}
 </div>
</div>`};

/* ---------- Top Scholar · البيانات في data/scholars.js ---------- */
const SCH_T=[['Top 2%','t2','gold'],['Top 5%','t5','burg'],['Top 10%','t10',''],['Top 20%','t20','gray'],['Topic Top 1,000','tt','ok']];
PG.scholars=()=>{const R=SCHOLARS,cnt=t=>R.filter(r=>r[3]===t).length,mx=i=>Math.max(...R.map(r=>r[i])),en=t=>`<span dir="ltr" style="display:inline-block">${t}</span>`,T=t=>SCH_T.find(x=>x[0]===t);
 return pageHead([RS_HOME,'تصنيفات الجامعة','Top 1000 Scholar'],'Top 1000 Scholar','باحثو الجامعة المصرية الروسية المدرجون ضمن أفضل الباحثين في Scholarly Index، بفئة التميز والمجال الرئيسي ومؤشرات النشر والاستشهاد لكل باحث.',[['users',`${R.length} باحثًا`],['award',`${cnt('Top 2%')} ضمن أفضل 2%`]],false)+`
<div class="container" style="padding-top:20px">${rsTabs('ranking')}${rkSub('scholars')}</div>
<div class="container rk"><div class="stack">
 <div class="stats">${[['users',nf(R.length),'باحثًا مدرجًا'],['award',nf(cnt('Top 2%')),`باحثين ضمن فئة ${en('Top 2%')}`],['flask',nf(mx(6)),'أعلى عدد أبحاث لباحث واحد'],['chart',nf(mx(7)),'أعلى عدد استشهادات لباحث واحد']].map(stat).join('')}</div>
 <div data-scope>${card(en('Top Scholars at Egyptian Russian University'),`${nf(R.length)} باحثًا · مرتبون حسب عدد الأبحاث`,`<div class="toolbar"><label class="field">${I('search')}<input data-search type="search" placeholder="ابحث باسم الباحث أو المجال…" aria-label="ابحث في الباحثين"></label>${chips([['all','الكل',R.length],...SCH_T.map(t=>[t[1],en(t[0]),cnt(t[0])])])}</div>
 <div class="tbl-w"><table class="ac-tb sch-tb"><thead><tr><th>#</th><th>الباحث</th><th>فئة التميز</th><th>المجال الرئيسي <small>(الترتيب فيه)</small></th><th>الأبحاث</th><th>الاستشهادات</th><th>${en('Global H')}</th><th>الاستشهاد الذاتي</th></tr></thead><tbody>${R.map((r,i)=>`<tr data-item data-cat="${T(r[3])[1]}"><td>${N(i+1)}</td><td class="l"><a class="link" href="https://scholarlyindex.com/scholar/${r[1]}" target="_blank" rel="noopener">${esc(r[0])}</a><small>${r[1]}</small>${r[2]?`<small>ORCID ${r[2]}</small>`:''}</td><td><span class="badge ${T(r[3])[2]}">${en(r[3])}</span></td><td class="l">${esc(r[4])}${r[5]==null?'':`<small>#${r[5].toLocaleString('en-US')}</small>`}</td><td><b>${nf(r[6])}</b></td><td>${nf(r[7])}</td><td>${N(r[8])}</td><td>${N(r[9].toFixed(1)+'%')}</td></tr>`).join('')}</tbody></table></div>
 <div class="empty fempty" hidden><span class="tile">${I('search')}</span><b style="color:var(--head)">لا توجد نتائج مطابقة</b><button class="btn btn-secondary btn-sm" data-act="fclear">مسح البحث</button></div>`,'','schcard')}</div>
 <p class="src-l">${I('file')}<span>المصدر: بيانات <a class="link" href="https://scholarlyindex.com/university/I67337280?inst_win=5y&scope=all" target="_blank" rel="noopener">Scholarly Index</a> لعام 2026.</span></p>
 ${pn('scholars')}
</div></div>`};

/* ---------- التصنيف العربي للجامعات (ARU) · البيانات في data/ranking.js ---------- */
const f2=v=>Number(v).toFixed(2),aruPct=(v,m)=>f2(v/m*100)+'%',aruRank=y=>y[3]===y[4]?String(y[3]):`${y[3]}–${y[4]}`;
const rkFiles=a=>`<div class="rk-files">${a.map(k=>`<div class="fileitem"><span class="ft ${D[k][1]}">${FT[D[k][1]]}</span><div><b>${D[k][0]}</b><small>${FT[D[k][1]]} · ${N(D[k][2])}</small></div><div class="a">${drvBtns(k)}</div></div>`).join('')}</div>`;
const drvBtns=k=>`<a class="btn btn-primary" href="${view(D[k][3])}" target="_blank" rel="noopener">${I('eye')}فتح على Google Drive</a><a class="btn btn-secondary" href="${dl(D[k][3])}" target="_blank" rel="noopener" data-act="dl" data-name="${esc(D[k][0])}" data-size="${D[k][2]}">${I('download')}تحميل</a>`;
const aruTeaser=()=>{const y=ARU_YRS.at(-1),w=RANKS[0];return `<div class="card card-b rk rk-tz"><span class="tile">${I('trophy','lg')}</span><div><h3>تصنيفات الجامعة</h3><p>موقف الجامعة في ${nf(RANKS.length)} تصنيفًا عالميًا وعربيًا، منها الفئة ${N(rkVal(w))} في تصنيف ${N('THE')} العالمي ${N(w[2])}، و${N(f2(y[6]))} درجة من ${N('1000')} في التصنيف العربي للجامعات ${N(y[0])}.</p></div><a class="btn btn-primary" href="#ranking">عرض التصنيفات ${I('chev')}</a></div>`};
/* التصنيف العام: كل التصنيفات العالمية والعربية */
const rkVal=r=>r[4]===r[3]?nf(r[3]):r[4]==null?`${r[3]}+`:`${r[3]}–${r[4]}`;
PG.ranking=()=>{const G=['world','arab'].map(k=>RANKS.filter(r=>r[1]===k)),y=ARU_YRS.at(-1),p=ARU_YRS.at(-2),nt=t=>`<p class="src-l">${I('info')}<span>${t}</span></p>`,by=n=>RANKS.find(r=>r[0]===n);
 const row=r=>{const pt=r[4]===r[3],a=r[3]/r[5]*100,b=(r[4]??r[5])/r[5]*100;return `<div class="r" data-tip="${esc(`${r[0]}: ${pt?'المركز':'الفئة'} ${r[4]==null?r[3]+'+':pt?r[3]:r[3]+'–'+r[4]} من ${r[5]}`)}"><div class="nm"><b dir="ltr">${r[0]}</b><small>${r[2]?`إصدار ${N(r[2])}`:'تصنيف اتحاد الجامعات العربية'}${r[7]?` · ${r[7]}`:''}</small></div><span class="t"><i class="${pt?'pt':'band'}" style="right:${a.toFixed(1)}%;${pt?'':`width:${(b-a).toFixed(1)}%`}"></i></span><div class="v"><b>${N(rkVal(r))}</b><small>${pt?'المركز':'الفئة'} · من ${nf(r[5])} ${r[6]}</small></div></div>`};
 const list=(a,id,h,sub,extra='')=>card(h,sub,`<div class="rk-all">${a.map(row).join('')}<div class="ax"><span>المركز الأول</span><span>آخر المصنفين</span></div></div><div class="rk-key"><span><i class="pt"></i>مركز محدد</span><span><i class="band"></i>فئة ترتيبية</span></div>${extra}`,'',id);
 const st=(ic,n,l,d='')=>[ic,N(rkVal(by(n))),l,d,''];
 return pageHead([RS_HOME,'تصنيفات الجامعة'],'تصنيفات الجامعة','موقف الجامعة المصرية الروسية في أبرز التصنيفات العالمية والعربية، والتحليل التفصيلي لأدائها في التصنيف العربي للجامعات (ARU).',[['trophy',`${RANKS.length} تصنيفًا`],['globe',`${G[0].length} عالمية`],['building',`${G[1].length} عربية`]])+`
<div class="container" style="padding-top:20px">${rsTabs('ranking')}${rkSub('ranking')}</div>
<div class="container rk rk-gen"><div class="stack">
 <div class="stats">${[['trophy',nf(RANKS.length),`تصنيفًا: ${nf(G[0].length)} عالمية و${nf(G[1].length)} عربية`],st('globe','Times Higher Education (THE WUR)','الفئة في تصنيف THE العالمي 2027','إدراج للمرة الأولى'),st('award','THE Arab University Rankings','الفئة في تصنيف THE العربي 2027'),st('building','UI GreenMetric World University Rankings','المركز في تصنيف GreenMetric 2026 للجامعات الخضراء')].map(stat).join('')}</div>
 ${list(G[0],'g-1','التصنيفات العالمية',`${nf(G[0].length)} تصنيفات · موقع الجامعة بين إجمالي المؤسسات المدرجة في كل تصنيف`,nt('تختلف منهجيات التصنيفات ومعاييرها وأعداد المؤسسات المدرجة فيها، ولذلك يُقرأ موقع الجامعة داخل كل تصنيف على حدة، ولا تصح المقارنة المباشرة بين تصنيف وآخر.'))}
 ${list(G[1],'g-2','التصنيفات العربية',`${nf(G[1].length)} تصنيفات · موقع الجامعة بين الجامعات العربية المدرجة`,nt(`نتيجة تصنيف اتحاد الجامعات العربية وفق إصدار ${N(y[0])}، وكانت الجامعة في المركز ${N(aruRank(p))} من ${nf(p[1])} جامعة في إصدار ${N(p[0])}. <a class="link" href="#aru">عرض التحليل التفصيلي</a>`))}
 ${card('الملفات الأصلية','محفوظة على Google Drive في مجلد التصنيف داخل ERU LINK files',rkFiles(['ranksImg','aru']),'','g-3')}
 <a class="card pnb" href="#aru"><img src="assets/img/aru.png" alt="شعار التصنيف العربي للجامعات" width="90" height="72"><span><small>التحليل الاستراتيجي 2023 – 2026</small><b>أداء الجامعة في التصنيف العربي للجامعات (ARU)</b></span>${I('chev','lg')}</a>
 <a class="card pnb" href="#scholars"><span class="tile">${I('award','lg')}</span><span><small>${nf(SCHOLARS.length)} باحثًا من الجامعة في Scholarly Index</small><b dir="ltr">Top 1000 Scholar</b></span>${I('chev','lg')}</a>
 <p class="src-l">${I('file')}<span>المصدر: جدول موقف الجامعة في أبرز التصنيفات، مكتب رئيس الجامعة؛ أما نتيجة تصنيف اتحاد الجامعات العربية فمحدّثة إلى إصدار 2026 من تقرير التحليل الاستراتيجي (ARU)، ويعرض الجدول الأصلي نتيجة إصدار 2025.</span></p>
 ${pn('ranking')}
</div></div>`};
PG.aru=()=>{const Y=ARU_YRS,y=Y.at(-1),p=Y.at(-2),A=ARU_AX,gain=y[6]-p[6],best=[...A].sort((a,b)=>b[5]/b[1]-a[5]/a[1])[0],mx=Math.max(...Y.map(r=>r[6]));
 const nt=t=>`<p class="src-l">${I('info')}<span>${t}</span></p>`,na='<span class="na">غير ظاهر</span>';
 const T=[['الإجمالي',1000,...Y.map(r=>r[6])]];
 return pageHead([RS_HOME,'تصنيفات الجامعة','التصنيف العربي للجامعات'],'التصنيف العربي للجامعات','التحليل الاستراتيجي لأداء الجامعة المصرية الروسية في التصنيف العربي للجامعات (ARU) عبر الإصدارات الأربعة من 2023 إلى 2026.',[['trophy','ARU 2023 – 2026'],['file','PDF · 9 صفحات'],['chart','36 مؤشرًا في 4 محاور']])+`
<div class="container" style="padding-top:20px">${rsTabs('ranking')}${rkSub('aru')}</div>
<div class="container lay rk" style="padding-top:0">
 ${snav([['r-1','ملخص الأداء'],['r-2','التطور عبر الإصدارات'],['r-3','المحاور الأربعة'],['r-4','المقارنة بالمتوسط المصري'],['r-5','نتائج التحليل'],['r-6','الأولويات والإجراءات'],['r-7','مستهدفات الإصدار القادم'],['r-8','التوصية المؤسسية'],['r-9','الملفات الأصلية']])}
 <div class="stack">
  <div class="card rk-hero" id="r-1"><div class="rk-lg"><img src="assets/img/aru.png" alt="شعار التصنيف العربي للجامعات" width="150" height="120"><img src="assets/img/logo.png" alt="شعار الجامعة المصرية الروسية" width="96" height="96"></div>
   <div><span class="badge gold">${I('trophy')}إصدار ${N(y[0])}</span><h2>ارتفاع الدرجة الإجمالية من ${N(f2(p[6]))} إلى ${N(f2(y[6]))}</h2><p>زادت درجة الجامعة ${N(f2(gain))} نقطة بين إصداري ${N(p[0])} و${N(y[0])}، بنسبة ${N((gain/p[6]*100).toFixed(1)+'%')}. ولم يصاحب ذلك تقدم في الموقع الترتيبي، إذ جاءت الجامعة ضمن الشريحة ${N(aruRank(y))} بعد المركز ${N(p[3])} في الإصدار السابق.</p>
   <small>إعداد: أ.د. عصام خميس إبراهيم، مستشار رئيس الجامعة للتطوير الأكاديمي</small><div class="rk-btn">${drvBtns('aru')}</div></div></div>
  <div class="stats">${[['trophy',f2(y[6]),'درجة من 1000 في إصدار 2026',N('+'+f2(gain))+' عن 2025','up'],['globe',N(aruRank(y)),`الشريحة الترتيبية بين ${y[1]} جامعة عربية`],['rocket',aruPct(best[5],best[1]),`نسبة الإنجاز في محور ${best[0]}، وهي الأعلى`],['building',y[1],`جامعة مصنفة من ${y[2]} دولة`,N('+'+(y[1]-p[1]))+' عن 2025','']].map(stat).join('')}</div>
  ${card('التطور عبر الإصدارات','الدرجة الإجمالية من 1000، وموقع الجامعة بين الجامعات المصنفة في كل إصدار',`<div class="rk-2"><div><h4 class="rk-h">الدرجة الإجمالية</h4><div class="colbars rk-cols">${Y.map(r=>`<div data-tip="${r[0]}: ${f2(r[6])} من 1000"><b>${f2(r[6])}</b><i style="height:${Math.round(r[6]/mx*150)}px"></i></div>`).join('')}</div><div class="colx">${Y.map(r=>`<span>${r[0]}</span>`).join('')}</div></div>
<div><h4 class="rk-h">الموقع الترتيبي العربي</h4><div class="rk-pos">${Y.map(r=>{const a=r[3]/r[1]*100,b=r[4]/r[1]*100,band=r[3]!==r[4];return `<div class="r" data-tip="${r[0]}: ${band?'الشريحة':'المركز'} ${aruRank(r)} من ${r[1]} جامعة"><b>${N(r[0])}</b><span class="t"><i class="${band?'band':'pt'}" style="right:${a.toFixed(1)}%;${band?`width:${(b-a).toFixed(1)}%`:''}"></i></span><span class="v">${N(aruRank(r))}<small>من ${nf(r[1])}</small></span></div>`}).join('')}<div class="ax"><span>المركز الأول</span><span>آخر المصنفين</span></div></div></div></div>
<div class="tbl-w"><table class="ac-tb"><thead><tr><th>المؤشر</th>${Y.map(r=>`<th>${r[0]}</th>`).join('')}</tr></thead><tbody>
<tr><th>عدد الجامعات المصنفة</th>${Y.map(r=>`<td>${nf(r[1])}</td>`).join('')}</tr><tr><th>عدد الدول</th>${Y.map(r=>`<td>${nf(r[2])}</td>`).join('')}</tr><tr><th>الترتيب العربي</th>${Y.map(r=>`<td>${N(aruRank(r))}</td>`).join('')}</tr><tr><th>الترتيب المصري</th>${Y.map(r=>`<td>${r[5]==null?na:nf(r[5])}</td>`).join('')}</tr></tbody><tfoot><tr><th>الدرجة الإجمالية من ${N('1000')}</th>${Y.map(r=>`<td>${N(f2(r[6]))}</td>`).join('')}</tr></tfoot></table></div>
${nt(`الشريحة ${N(aruRank(y))} نطاق ترتيبي ولا تعبّر عن مركز محدد. وباستخدام منتصفها (${N('138')}) لأغراض المقارنة الحسابية فقط، يقع موقع الجامعة عند نحو ${N('50.4%')} من إجمالي الجامعات المصنفة، مقابل نحو ${N('47%')} في إصدار ${N('2025')}.`)}${nt(`الترتيب المصري لإصدار ${N(y[0])}: المركز ${N(y[5])} من ${N('71')} جامعة مصرية، وفق صفحة الجامعة على موقع التصنيف.`)}`,'','r-2')}
  ${card('المحاور الأربعة للتصنيف','الدرجة ونسبة الإنجاز من الحد الأقصى لكل محور في إصدار 2026، والعلامة الذهبية تمثل نسبة 2025',`<div class="rk-ax">${A.map(a=>`<div class="a" data-tip="${a[0]}: ${aruPct(a[4],a[1])} في 2025، و${aruPct(a[5],a[1])} في 2026"><div class="h"><b>${a[0]}</b><span class="badge ${a[5]-a[4]>5?'ok':'gray'}">${N('+'+f2(a[5]-a[4]))}</span></div><div class="s">${N(f2(a[5]))}<small>من ${nf(a[1])}</small></div><div class="m"><i style="width:${(a[5]/a[1]*100).toFixed(1)}%"></i><u style="right:${(a[4]/a[1]*100).toFixed(1)}%"></u></div><div class="k"><span>${N('2025')}: ${N(aruPct(a[4],a[1]))}</span><span><b>${N('2026')}: ${N(aruPct(a[5],a[1]))}</b></span></div></div>`).join('')}</div>
<div class="tbl-w"><table class="ac-tb"><thead><tr><th>المحور</th><th>الحد الأقصى</th>${Y.map(r=>`<th>${r[0]}</th>`).join('')}<th>التغير عن 2025</th></tr></thead><tbody>${A.map(a=>`<tr><th>${a[0]}</th><td>${nf(a[1])}</td>${a.slice(2,6).map(v=>`<td>${N(f2(v))}</td>`).join('')}<td><span class="ac-d up">${N('+'+f2(a[5]-a[4]))}</span></td></tr>`).join('')}</tbody><tfoot>${T.map(a=>`<tr><th>${a[0]}</th><td>${nf(a[1])}</td>${a.slice(2,6).map(v=>`<td>${N(f2(v))}</td>`).join('')}<td>${N('+'+f2(gain))}</td></tr>`).join('')}</tfoot></table></div>
${nt('يشير التقرير إلى أن ارتفاع الدرجة وحده لا يكفي للحكم على تحسن القدرة التنافسية، إذ يلزم النظر إلى أداء الجامعات الأخرى وتوزيع الدرجات وأي تعديلات طرأت على منهجية التصنيف.')}`,'','r-3')}
  ${card('المقارنة بمتوسط الجامعات المصرية',`إصدار 2026 · متوسط 71 جامعة مصرية كما يظهر في صفحة الجامعة على موقع التصنيف`,`<div class="cmpb rk-cmp"><div class="lg"><span><i class="c"></i>الجامعة المصرية الروسية</span><span><i class="p"></i>متوسط الجامعات المصرية</span></div>${A.map(a=>{const d=a[5]-a[6];return `<div class="r"><span class="l">${a[0]}<small>من ${nf(a[1])}</small></span><div class="bb"><div class="b c"><span class="t"><i style="width:${(a[5]/a[1]*100).toFixed(1)}%"></i></span><b>${N(f2(a[5]))}</b></div><div class="b p"><span class="t"><i style="width:${(a[6]/a[1]*100).toFixed(1)}%"></i></span><b>${N(f2(a[6]))}</b></div></div><span class="badge ${d>0?'ok':'gray'}">${N((d>0?'+':'−')+f2(Math.abs(d)))}</span></div>`}).join('')}</div>${nt('طول كل شريط يمثل نسبة الدرجة إلى الحد الأقصى للمحور. تتجاوز درجة الجامعة المتوسط المصري في محور التعليم والتعلم، وتقل عنه في المحاور الثلاثة الأخرى.')}`,'','r-4')}
  ${card('أبرز نتائج التحليل','قراءة التقرير لنتائج المحاور الأربعة',`<div class="list2">${ARU_FIND.map(x=>`<div>${I(x[0])}<span><b>${x[1]}</b><br>${x[2]}</span></div>`).join('')}</div>`,'','r-5')}
  ${card('الأولويات والإجراءات المقترحة','ترتيب الأولويات وفق حجم الفجوة في كل محور ووزنه النسبي',`<ol class="rk-pri">${ARU_PRI.map((x,i)=>`<li><span class="n">${i+1}</span><b>${x[0]}</b><span class="badge ${x[2]}">${x[1]}</span><span class="v">${N(x[3])}</span></li>`).join('')}</ol><div class="tbl-w"><table class="ac-tb rk-act"><thead><tr><th>المجال</th><th>الإجراءات المقترحة</th></tr></thead><tbody>${ARU_ACT.map(x=>`<tr><th>${x[0]}</th><td>${x[1]}</td></tr>`).join('')}</tbody></table></div>`,'','r-6')}
  ${card('المستهدفات المقترحة للإصدار القادم','نتيجة 2026 مقارنة بالنطاق المستهدف لكل محور',`<div class="rk-tg">${[...A.map(a=>[a[0],a[1],a[5]]),['الإجمالي',1000,y[6]]].map((a,i)=>{const g=ARU_TGT[i];return `<div class="r${i===4?' tot':''}" data-tip="${a[0]}: ${f2(a[2])} في 2026، والمستهدف ${g[0]}–${g[1]}"><span class="l">${a[0]}</span><span class="t"><i style="width:${(a[2]/a[1]*100).toFixed(1)}%"></i><u style="right:${(g[0]/a[1]*100).toFixed(1)}%;width:${((g[1]-g[0])/a[1]*100).toFixed(1)}%"></u></span><span class="v">${N(f2(a[2]))}</span><span class="g">${N(g[0]+'–'+g[1])}</span></div>`}).join('')}<div class="lgd"><span><i></i>نتيجة ${N('2026')}</span><span><u></u>النطاق المستهدف</span></div></div>${nt('مستهدفات تخطيطية مقترحة في التقرير، تُراجع بعد الاطلاع على التوزيع الفعلي لدرجات الجامعات المنافسة، وتُربط بخطة تحسين كل مؤشر على حدة.')}`,'','r-7')}
  ${card('التوصية المؤسسية','«الجامعة المصرية الروسية نحو التميز والتنافسية في التصنيف العربي للجامعات» · خطة تطوير الأداء المؤسسي 2027–2029',`<div class="list2">${ARU_PLAN.map(x=>`<div>${I('check')}<span>${x}</span></div>`).join('')}</div>`,'','r-8')}
  ${card('الملفات الأصلية','محفوظة على Google Drive في مجلد التصنيف داخل ERU LINK files',rkFiles(['aru','aruImg']),'','r-9')}
  ${srcLine('aru')}
  ${pn('aru')}
 </div>
</div>`};

/* ---------- المستخدمون (للمديرين) ---------- */
const AU=()=>window.ERU_AUTH||{user:{},isAdmin:false};
const fmtD=t=>t?new Date(t).toLocaleString('en-GB',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'—';
PG.users=()=>{if(!AU().isAdmin)return pageHead(['المستخدمون'],'المستخدمون','هذه الصفحة متاحة لمديري الموقع فقط.',[],false)+`<div class="container"><div class="card card-b">${fempty('ليست لديك صلاحية إدارة المستخدمين.')}</div></div>`;
 return pageHead(['لوحة الأداء','المستخدمون'],'إدارة المستخدمين','الحسابات المسموح لها بالاطلاع على محتوى الدليل. المدير يضيف المستخدمين ويعدّل صلاحياتهم، والمستخدم العادي يطّلع على المحتوى فقط.',[['users','حسابات الدخول']],false)+`
<div class="container"><div class="stack">
 ${card('إضافة مستخدم جديد','اسم المستخدم بالحروف الإنجليزية الصغيرة والأرقام، وكلمة المرور 10 أحرف على الأقل',`<form class="u-form" data-form="u-add" autocomplete="off">
  <label>اسم المستخدم<input name="username" dir="ltr" required pattern="[a-z0-9._\\-]{3,32}" autocapitalize="none" spellcheck="false" placeholder="ahmed.ali"></label>
  <label>الاسم الكامل<input name="full_name" placeholder="أ. أحمد علي"></label>
  <label>كلمة المرور<input name="password" type="text" dir="ltr" required minlength="10" autocomplete="new-password"></label>
  <label>الصلاحية<select name="role"><option value="viewer">مستخدم (اطلاع فقط)</option><option value="admin">مدير (يدير المستخدمين)</option></select></label>
  <button class="btn btn-primary" type="submit">${I('check')}إضافة المستخدم</button>
 </form>`)}
 ${card('الحسابات الحالية','',`<div id="ulist"><p class="src-l">${I('info')}<span>جارٍ التحميل…</span></p></div>`)}
</div></div>`};
const loadUsers=async()=>{const box=document.getElementById('ulist');if(!box)return;
 try{const r=await AU().admin('list');const me=r.me;
  box.innerHTML=`<div class="tbl-w"><table class="ac-tb u-tb"><thead><tr><th>المستخدم</th><th>الصلاحية</th><th>الحالة</th><th>آخر دخول</th><th>إجراءات</th></tr></thead><tbody>${r.users.map(u=>`<tr class="${u.active?'':'u-off'}"><th><b dir="ltr">${esc(u.username)}</b>${u.full_name?`<br><small class="cap">${esc(u.full_name)}</small>`:''}${u.id===me?' <span class="badge gray">أنت</span>':''}</th>
<td><span class="badge ${u.role==='admin'?'gold':'gray'}">${u.role==='admin'?'مدير':'مستخدم'}</span></td><td><span class="badge ${u.active?'ok':'burg'}">${u.active?'نشط':'معطّل'}</span></td><td><span class="num" dir="ltr">${fmtD(u.last_login)}</span></td>
<td><div class="acts">${u.id===me?`<button class="btn btn-secondary" data-act="u-pw" data-v="${u.id}" data-n="${esc(u.username)}">تغيير كلمة المرور</button>`:`<button class="btn btn-secondary" data-act="u-role" data-v="${u.id}" data-r="${u.role==='admin'?'viewer':'admin'}">${u.role==='admin'?'جعله مستخدمًا':'جعله مديرًا'}</button><button class="btn btn-secondary" data-act="u-act" data-v="${u.id}" data-a="${u.active?0:1}">${u.active?'تعطيل':'تفعيل'}</button><button class="btn btn-secondary" data-act="u-pw" data-v="${u.id}" data-n="${esc(u.username)}">كلمة مرور جديدة</button><button class="btn btn-secondary" data-act="u-del" data-v="${u.id}" data-n="${esc(u.username)}">حذف</button>`}</div></td></tr>`).join('')}</tbody></table></div>`}
 catch(e){box.innerHTML=`<p class="src-l">${I('info')}<span>${esc(e.message)}</span></p>`}};
const uDo=async(action,body,okMsg)=>{try{await AU().admin(action,body);toast('ok',okMsg,'');closeModal();loadUsers();return true}catch(e){toast('er','لم تتم العملية',esc(e.message));return false}};

/* ---------- خريطة فصول التقرير ---------- */
const chapterMap=()=>`<section class="card card-b chm" aria-label="فصول التقرير السنوي"><div class="card-h"><div><h3>فصول التقرير السنوي</h3><p>كل فصل في مجلد ERU LINK files وصفحته في الموقع</p></div><span class="badge">${N(CHAPTERS.filter(c=>c[2]).length)} من ${N(CHAPTERS.length)} لها صفحة في الموقع</span></div>
<div class="chm-g">${CHAPTERS.map(c=>c[2]?`<a class="chm-i" href="#${c[2]}"><small>${c[0]}</small><b>${c[1]}</b><span>${c[3]?`${N(c[3])} ${c[3]===1?'ملف':c[3]===2?'ملفان':'ملفات'}`:'من الحسابات الرسمية'}${I('chev')}</span></a>`:`<div class="chm-i off"><small>${c[0]}</small><b>${c[1]}</b><span>لا توجد ملفات في المجلد حتى الآن</span></div>`).join('')}</div></section>`;

PG.search=q=>{const t=q.trim().toLowerCase();const idx=[...NAV.map(n=>[n[1],'قسم',`#${n[0]}`]),...REP.filter(r=>r[0]!=='reports').map(r=>[r[1],'تقرير',`#${r[0]}`]),['أعمال مركز ضمان الجودة','تقرير','#qa'],['أبحاث Scopus لكليات الجامعة 2025 و2026','قسم','#research'],...FAC.map(f=>['كلية '+f[1],'كلية',`#faculty-${f[0]}`]),...FAC.flatMap(f=>f[6].map(p=>[p+' · كلية '+f[1],'برنامج',`#faculty-${f[0]}`])),...CAFES.map(c=>[c+(CAFE_AR[c]?' '+CAFE_AR[c]:''),'كافيه','#cafes']),...CAFE_SHOPS.map(c=>[c[0]+' · '+c[2],'كافيه','#cafes']),['الكافيهات والخدمات','قسم','#cafes'],['تقرير الفعاليات والأنشطة السنوي · التسويق','قسم','#marketing'],['البنية التحتية قبل وبعد 2026 · صور وفيديو','قسم','#before-after'],['موقف الزراعة وتنسيق الموقع ومكافحة الآفات','قسم','#infra'],['مشتل الجامعة والمسطحات الخضراء','قسم','#infra'],['صيانة الملاعب','قسم','#infra'],...RANKS.map(r=>[r[0],'\u062a\u0635\u0646\u064a\u0641','#ranking']),['Top 1000 Scholar · أفضل الباحثين','تصنيف','#scholars'],...SCHOLARS.map(r=>[r[0],'باحث · Top 1000 Scholar','#scholars']),...PARTNERS.map(p=>[p[1],'اتفاقية','#partners'])];
 const hits=t?idx.filter(x=>x[0].toLowerCase().includes(t)):[];const pubs=t?PUBS.filter(p=>p[1]&&(p[1]+' '+p[2]+' '+p[3]).toLowerCase().includes(t)).length:0;
 return pageHead(['نتائج البحث'],'نتائج البحث',t?`عن "${esc(q)}"`:'اكتب كلمة للبحث في الكليات والتقارير والأبحاث والكافيهات.',[],false)+`<div class="container" style="padding-block:28px;display:grid;gap:14px">
 <form class="bigsearch" data-form="search" role="search" style="max-width:none;box-shadow:var(--sh)"><label class="in">${I('search')}<input name="q" type="search" value="${esc(q)}" placeholder="ابحث عن كلية، تقرير، بحث، أو كافيه…" aria-label="بحث"></label><button class="btn btn-accent" type="submit">بحث</button></form>
 ${hits.length||pubs?`<div class="card rows">${hits.map(h=>`<a class="row srow" href="${h[2]}" ${h[2].startsWith('http')?'target="_blank" rel="noopener"':''}><span class="tile">${I(h[1]==='كافيه'?'cup':h[1]==='كلية'||h[1]==='برنامج'?'building':'file')}</span><span><b>${esc(h[0])}</b><small>${h[1]}</small></span>${I('chev')}</a>`).join('')}${pubs?`<a class="row srow" href="#research" data-act="pubq" data-v="${esc(q)}"><span class="tile">${I('flask')}</span><span><b>${pubs} بحثاً تطابق "${esc(q)}"</b><small>في تقرير الأبحاث العلمية 2026</small></span>${I('chev')}</a>`:''}</div>`:t?`<div class="empty"><span class="tile">${I('search')}</span><b style="color:var(--head)">لا توجد نتائج لـ "${esc(q)}"</b>جرّب كلمة أخرى أو تصفّح الأقسام<a class="btn btn-secondary btn-sm" href="#home">الرئيسية</a></div>`:''}
</div>`};

/* ---------- modal / toast ---------- */
const toast=(kind,title,sub)=>{const t=document.createElement('div');t.className='toast '+(kind==='ok'?'ok':'er');t.innerHTML=`<span class="s">${I(kind==='ok'?'check':'alert')}</span><span><b>${title}</b><small>${sub}</small></span><button class="tx" aria-label="إغلاق">${I('x')}</button>`;t.querySelector('.tx').onclick=()=>t.remove();document.getElementById('toasts').append(t);setTimeout(()=>t.remove(),5000)};
const closeModal=()=>document.querySelectorAll('.mdl').forEach(m=>m.remove());
const modal=(title,body)=>{closeModal();const m=document.createElement('div');m.className='mdl';m.innerHTML=`<div class="mdl-b card" role="dialog" aria-modal="true" aria-label="${title}"><div class="card-h"><h3>${title}</h3><button class="iconbtn" data-act="mclose" aria-label="إغلاق">${I('x')}</button></div>${body}</div>`;m.addEventListener('click',e=>{if(e.target===m)closeModal()});document.body.append(m);(m.querySelector('input')||m.querySelector('button')).focus()};
const HELP=`<div class="list2">${['القائمة العلوية تنقلك بين الأقسام، وسهم "تقارير الجامعة" يفتح قائمة التقارير ويغلقها.','زر "ملفات الصفحة" يعرض الملفات الأصلية الخاصة بالصفحة الحالية فقط، مع "فتح" و"تحميل".','في التقارير الطويلة، استخدم قائمة "في هذا التقرير" للانتقال إلى أي جزء، ويفتحها السهم ويغلقها.','أسفل كل تقرير وكل كلية سهمان للانتقال للسابق والتالي.','اضغط Ctrl + K في أي وقت للبحث في الموقع.'].map(t=>`<div>${I('check')}<span>${t}</span></div>`).join('')}</div><div class="acts" style="margin-top:16px"><button class="btn btn-accent" data-act="tour">جولة في الموقع مع <bdi>Eeru</bdi></button></div>`;
const SEARCH_M=`<form data-form="search" role="search" style="display:flex;gap:8px"><label class="field" style="min-width:0">${I('search')}<input name="q" type="search" placeholder="ابحث عن كلية، تقرير، بحث، أو كافيه…" aria-label="بحث"></label><button class="btn btn-accent" type="submit">بحث</button></form>`;

/* ---------- filters ---------- */
const applyFilter=scope=>{const ch=scope.querySelector('.chip.on')?.dataset.v||'all';const q=(scope.querySelector('[data-search]')?.value||'').trim().toLowerCase();let n=0;
 scope.querySelectorAll('[data-item]').forEach(el=>{const okc=ch==='all'||el.dataset.cat.split(' ').includes(ch);const okq=!q||el.textContent.toLowerCase().includes(q);el.hidden=!(okc&&okq);if(!el.hidden)n++});
 const e=scope.querySelector('.fempty');if(e)e.hidden=n>0};

/* ---------- router ---------- */
let cur='';let spyOff=null;
const setMega=o=>{document.body.classList.toggle('mega-open',o);document.querySelectorAll('[data-act=mega]').forEach(b=>b.setAttribute('aria-expanded',o))};
const setMenu=o=>{document.body.classList.toggle('menu-open',o);document.querySelectorAll('[data-act=menu]').forEach(b=>b.setAttribute('aria-expanded',o))};
const setFiles=o=>{document.body.classList.toggle('files-open',o);if(o)document.querySelector('#drw .iconbtn')?.focus()};
const setupSpy=()=>{if(spyOff)spyOff();spyOff=null;const links=[...document.querySelectorAll('.snav [data-t]')];if(!links.length)return;const secs=links.map(l=>document.getElementById(l.dataset.t));
 const on=()=>{const y=window.scrollY+140;let k=0;secs.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top+window.scrollY<=y)k=i});if(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-4)k=secs.length-1;links.forEach((l,i)=>{l.classList.toggle('on',i===k);if(i===k)l.setAttribute('aria-current','true');else l.removeAttribute('aria-current')});
  const st=document.querySelector('.lay .stack');const pv=document.querySelector('.snav .pv');if(st&&pv){const r=st.getBoundingClientRect();const p=Math.max(0,Math.min(1,(window.innerHeight-r.top)/r.height));pv.textContent=Math.round(p*100)+'%';document.querySelector('.snav .prog i').style.width=Math.round(p*100)+'%'}};
 window.addEventListener('scroll',on,{passive:true});on();spyOff=()=>window.removeEventListener('scroll',on)};
/* ---------- تحميل الصفحة PDF بهوية «التمبلت غير التقليدي» ----------
 * غلاف داكن بدوائر وسداسيات، رأس وذيل في كل صفحة، عناوين أقسام بسداسي مرقّم، والأرقام في دوائر.
 * المحتوى من نفس بيانات الصفحة؛ صفحة الكلية بكل تبويباتها، وصفحة البحث العلمي بقائمة الأبحاث كاملة.
 * الصفحات بتتبني جوه إطار مخفي بمقاس A4، وكل صفحة بتتصوّر وتتحط في ملف PDF بيتحمّل مباشرة. */
const pdfDate=()=>new Date().toLocaleDateString('ar-EG-u-nu-latn',{year:'numeric',month:'long',day:'numeric'});
const ORD=['أولًا','ثانيًا','ثالثًا','رابعًا','خامسًا','سادسًا','سابعًا','ثامنًا','تاسعًا','عاشرًا','حادي عشر','ثاني عشر'];
const HEX=(n,cls='')=>`<span class="hx ${cls}"><svg viewBox="0 0 17.32 20"><polygon points="8.66,0 17.32,5 17.32,15 8.66,20 0,15 0,5"/></svg><b>${n}</b></span>`;
const buildPrint=route=>{const raw=route||decodeURIComponent((location.hash||'#home').slice(1)).split('+')[0]||'home';let pg=raw,q='';
 if(pg.startsWith('search')){q=new URLSearchParams(pg.split('?')[1]||'').get('q')||'';pg='search'}
 const isFac=pg.startsWith('faculty-')&&facBy(pg.slice(8));if(!PG[pg]&&!isFac)pg='home';
 const keepTab=S.tab,keepTabs=S.tabs;
 const t=document.createElement('div');t.innerHTML=isFac?facPage(pg.slice(8)):PG[pg](q);
 if(isFac){const tabs=S.tabs;const p=t.querySelector('#tabp');if(p){p.removeAttribute('id');p.innerHTML=tabs.map(x=>`<section class="p-sec"><h2 class="p-h">${x[0]}</h2>${x[1]()}</section>`).join('')}}
 S.tab=keepTab;S.tabs=keepTabs;
 if(pg==='research'){const box=t.querySelector('#pubs');if(box){box.removeAttribute('id');box.innerHTML=`<table class="ac-tb p-pubs"><thead><tr><th>#</th><th>البحث</th><th>المجلة</th><th>الاستشهادات</th></tr></thead><tbody>${PUBS.map(p=>`<tr><td>${N(p[0])}</td><td class="l">${p[1]?`<b>${esc(p[1])}</b><small>${esc(p[2]||'')}</small>`:'<span class="na">النص غير مقروء في الملف المصدر</span>'}</td><td class="l">${esc(p[3]||'')}</td><td>${N(p[4]??'')}</td></tr>`).join('')}</tbody></table>`}}
 /* ملف PDF لصفحة البحث العلمي بيضم التصنيف العربي كمان */
 if(pg==='research'){const add=(k,h2)=>{const r=document.createElement('div');r.innerHTML=PG[k]();const sec=document.createElement('section');sec.className='p-sec rk';sec.innerHTML=`<h2 class="p-h">${h2}</h2>`;sec.append(...r.querySelector('.stack').children);t.append(sec)};t.querySelector('.rk-tz')?.remove();const h=document.createElement('h2');h.className='p-h';h.textContent='البحث العلمي';t.querySelector('.stats').before(h);add('ranking','التصنيف العام: العالمي والعربي');add('aru','التصنيف العربي للجامعات (ARU)');add('scholars','Top 1000 Scholar')}
 t.querySelectorAll('.stat .v').forEach(v=>v.textContent.trim().length>8&&v.classList.add('lg'));
 if(pg==='activities'){const box=t.querySelector('#actlist');if(box)box.innerHTML=[26,25].map(p=>`<h4 class="act-m">${ACT_PERIOD[p][0]}</h4>${actTable(ACT_PERIOD[p][1])}${actSrc(ACT_PERIOD[p][2])}`).join('')}
 if(pg==='marketing'){const box=t.querySelector('#mklist');if(box)box.innerHTML=mkTable(MKT,true)}
 t.querySelectorAll('#g-3,.acts,.tabs,.in-tabs,.ba-v,.ba-h,select,.chips,.toolbar,.pn,.snav,.fempty,.pager,.crumbs,[data-act=fav],.popular,form,.search,input,.ix-replay,.areas,.btn,button').forEach(e=>e.remove());
 t.querySelectorAll('details').forEach(d=>{const b=document.createElement('div'),s=d.querySelector(':scope>summary');b.className='p-det';if(s){const h=document.createElement('h4');h.innerHTML=s.innerHTML;b.append(h);s.remove()}b.append(...d.childNodes);d.replaceWith(b)});
 /* html2canvas بيلزق الكلمات الإنجليزية في السطر العربي، فبنربط العبارة القصيرة بمسافات غير منقسمة */
 {const w=document.createTreeWalker(t,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(n.parentElement.closest('.p-pubs,.mk-full'))continue;const v=n.nodeValue.replace(/[A-Za-z][A-Za-z0-9&.:+'’–-]*(?: (?:&|–|-|[A-Za-z0-9][A-Za-z0-9&.:+'’–-]*))+/g,m=>m.length<=44?m.replace(/ /g,'\u00a0'):m);if(v!==n.nodeValue)n.nodeValue=v}}
 t.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
 /* الصور المؤجلة (lazy) تحت الشاشة مش بتتحمّل جوه إطار الطباعة، فتجهيز الملف كان بيفضل مستنيها */
 t.querySelectorAll('img[loading]').forEach(e=>e.removeAttribute('loading'));
 const h1=t.querySelector('h1'),title=(h1?.textContent||'الدليل الرقمي').trim().replace(/\s+/g,' ');
 const head=t.querySelector('.ph')||h1?.closest('section')||null;
 const desc=(head?.querySelector('h1+p, p')?.textContent||'').trim();
 const kick=(head?.querySelector('.eyebrow,.kick,small')?.textContent||'').trim();
 const crumb=[...document.querySelectorAll('#main .crumbs a,#main .crumbs b')].map(e=>e.textContent.trim()).filter(x=>x&&x!==title).join(' · ');
 const stats=[...t.querySelectorAll('.stat')].slice(0,3).map(s=>[s.querySelector('.v')?.textContent.trim()||'',s.querySelector('.l')?.textContent.trim()||'']);
 if(head)head.remove();else if(h1)h1.remove();
 /* عناوين الأقسام: سداسي مرقّم + ترتيب + خط منقّط */
 let k=0;t.querySelectorAll('.p-h,.sec-h').forEach(h=>{const ttl=(h.matches('.p-h')?h:h.querySelector('h2'))?.textContent.trim()||'';const sub=h.matches('.sec-h')?(h.querySelector('p')?.textContent.trim()||''):'';
  const d=document.createElement('div');d.className='psec';d.innerHTML=`${HEX(String(++k).padStart(2,'0'),'shex')}<div class="pst"><span class="ord">${ORD[k-1]||''}</span><h2>${esc(ttl)}</h2>${sub?`<small>${esc(sub)}</small>`:''}</div><span class="dots"></span>`;h.replaceWith(d)});
 /* الإجمالي في آخر الجدول بس (مش متكرر في كل صفحة) */
 t.querySelectorAll('table').forEach(tb=>{const f=tb.tFoot;if(!f)return;let b=tb.tBodies[tb.tBodies.length-1];if(!b){b=document.createElement('tbody');tb.append(b)}[...f.rows].forEach(r=>{r.classList.add('tf');b.append(r)});f.remove()});
 return {title,desc,kick,crumb,stats,html:t.innerHTML}};
/* محتوى كل الصفحات للمساعد Eeru (assistant.js): نفس نسخة الطباعة، من غير ما نغيّر فلاتر الصفحة المفتوحة */
window.ERU_PAGES={routes:()=>['home','reports','faculties',...FAC.map(f=>'faculty-'+f[0]),'research',...SEQ.map(s=>s[0]).filter(k=>PG[k]&&k!=='research'),'ranking','aru','cafes'].filter((k,i,a)=>a.indexOf(k)===i),
 html:k=>{const a={...AS},m={...MS};try{return buildPrint(k)}finally{Object.assign(AS,a);Object.assign(MS,m)}}};
const PDF_LIBS=['https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js','https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js'];
const loadJS=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)});
const hxp=(x,y)=>[[8.66,0],[17.32,5],[17.32,15],[8.66,20],[0,15],[0,5]].map(([a,b])=>`${(x+a).toFixed(2)},${(y+b).toFixed(2)}`).join(' ');
const coverHTML=m=>`<section class="ppg cover">
<svg class="cv-art" viewBox="0 0 210 297" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <circle cx="12" cy="50" r="60" fill="none" stroke="#fff" stroke-opacity=".06" stroke-width="16"/><circle cx="12" cy="50" r="30" fill="#fff" fill-opacity=".04"/>
 <circle cx="207" cy="216" r="54" fill="none" stroke="#E4B96B" stroke-opacity=".3" stroke-width=".5"/><circle cx="207" cy="216" r="41" fill="none" stroke="#E4B96B" stroke-opacity=".12" stroke-width="9"/>
 ${[[6,150],[24.2,150],[15.1,165.8],[51.5,165.8],[6,181.6],[42.4,181.6],[15.1,197.4],[33.3,197.4]].map(([x,y])=>`<polygon points="${hxp(x,y)}" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width=".45"/>`).join('')}
 <polygon points="${hxp(33.3,165.8)}" fill="#E4B96B" fill-opacity=".92"/><polygon points="${hxp(24.2,181.6)}" fill="#fff" fill-opacity=".1"/>
 <g fill="none" stroke="#183153" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" transform="translate(36.6 170.4) scale(.44)"><path d="M3 9.5 12 5l9 4.5-9 4.5z"/><path d="M7 11.5v4c0 1.4 2.2 2.5 5 2.5s5-1.1 5-2.5v-4M21 9.5v5"/></g>
 <path d="M-5 236 Q 50 214 104 236 T 215 224" fill="none" stroke="#E4B96B" stroke-opacity=".5" stroke-width=".5"/><path d="M-5 241 Q 50 219 104 241 T 215 229" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width=".5"/></svg>
<div class="cv-top"><span class="cv-logo"><span class="cv-lc"><img src="assets/img/logo.png" alt=""></span><span><b>الجامعة المصرية الروسية</b><small>Egyptian Russian University</small></span></span><span class="cv-tag">الدليل الرقمي 2025/2026</span></div>
<div class="cv-mid"><span class="cv-kick">${esc(m.kick||m.crumb||'تقرير من الدليل الرقمي والتقرير السنوي')}</span><h1>${esc(m.title)}</h1>${m.desc?`<p class="cv-line">${esc(m.desc)}</p>`:''}
 ${m.stats.length?`<div class="cv-stats">${m.stats.map(s=>`<div class="cv-stat"><b${s[0].length>6?' style="font-size:23px"':''}>${esc(s[0])}</b><span>${esc(s[1])}</span></div>`).join('')}</div>`:''}</div>
<div class="cv-bot"><div class="cv-party"><i>الجهة</i><b>الجامعة المصرية الروسية · مدينة بدر</b></div><div class="cv-party"><i>المصدر</i><b>الدليل الرقمي والتقرير السنوي للجامعة</b></div>
 <div class="cv-meta"><span>${esc(pdfDate())}</span><span dir="ltr">mohamedbeheri.github.io/eru-site</span></div></div></section>`;
const pageShell=(title)=>{const s=document.createElement('section');s.className='ppg';s.innerHTML=`<div class="p-hd"><img src="assets/img/logo.png" alt=""><span class="hs"></span><span class="hd">${esc(title)}</span></div><div class="cnt"></div><div class="p-ft"><span>الجامعة المصرية الروسية · الدليل الرقمي والتقرير السنوي 2025/2026</span><span class="p-no"></span></div>`;return s};
/* توزيع المحتوى على الصفحات: اللي يتقسم (جداول/كروت/حاويات) بيكمل في الصفحة اللي بعدها برأسه، والباقي بينزل كامل، والعنوان مايفضلش لوحده آخر الصفحة */
const ATOM='tr,.stat,.aw,.a-story,.bl .r,p,li,h1,h2,h3,h4,.psec,.card-h,svg,img,canvas,.kp,.pc,.tl>div,.chip,.meta,.sg,.dn,.colbars,.hbar,.sgl,.kvs,.ac-t,.list2>div,.rk-ax .a,.rk-tg .r,.rk-pos .r,.rk-cmp .r,.rk-pri li,.rk-all .r,.pnb';
const HEADS='.card-h,.psec,h2,h3,h4,.h3';
const paginate=(doc,src,title)=>{const body=doc.getElementById('pages'),pages=[],hasSec=!!src.querySelector('.psec');let cnt,placed=0,secName=hasSec?'نظرة عامة':title;const hdText=hasSec?title:'الدليل الرقمي والتقرير السنوي 2025/2026';const stack=[];
 const newPage=()=>{const p=pageShell(hdText);body.append(p);pages.push(p);cnt=p.querySelector('.cnt');p.querySelector('.hs').textContent=secName;placed=0;let par=cnt;for(const lv of stack){const [s,tg]=lv.mk();par.append(s);lv.shell=s;lv.target=tg;par=tg}};
 const cur=()=>stack.length?stack.at(-1).target:cnt;
 const fits=()=>cnt.scrollHeight<=cnt.clientHeight+1;
 const kids=n=>n.tagName==='TABLE'?[...n.tBodies].flatMap(b=>[...b.rows]):[...n.childNodes].filter(c=>c.nodeType===1||(c.nodeType===3&&c.textContent.trim())).map(c=>{if(c.nodeType===3){const s=doc.createElement('span');s.textContent=c.textContent;return s}return c});
 const splittable=n=>n.tagName==='TABLE'?kids(n).length>1:!n.matches(ATOM)&&n.children.length>=1&&(n.children.length>1||!n.matches('.stat,.kvs>div'));
 const shellOf=n=>()=>{if(n.tagName==='TABLE'){const t=n.cloneNode(false);t.dataset.shell=1;if(n.tHead)t.append(n.tHead.cloneNode(true));const b=doc.createElement('tbody');t.append(b);return [t,b]}const s=n.cloneNode(false);s.dataset.shell=1;return [s,s]};
 /* انقل لصفحة جديدة ومعاك العناوين اللي كانت هتفضل لوحدها آخر الصفحة (حتى لو جوه كارت) */
 const breakCarry=()=>{const moves=[];let ok=false;
  for(let lvl=stack.length;lvl>=0;lvl--){const par=lvl?stack[lvl-1].target:cnt;
   if(lvl<stack.length&&stack[lvl].shell!==par.lastElementChild){ok=true;break}
   let p=lvl===stack.length?par.lastElementChild:stack[lvl].shell.previousElementSibling;const got=[];
   while(p&&p.matches(HEADS)){got.unshift(p);p=p.previousElementSibling}
   if(got.length)moves.push([lvl,got]);if(p){ok=true;break}}
  if(!ok)moves.length=0;
  moves.forEach(([,g])=>g.forEach(e=>e.remove()));newPage();
  for(const [lvl,g] of moves){g.forEach(e=>lvl===stack.length?cur().append(e):stack[lvl].shell.before(e));placed+=g.length}};
 const place=n=>{const sp=splittable(n); /* قبل ما يتفصل من أبوه: محددات زي .tl>div محتاجة الأب */
  if(n.matches('.p-sec')&&placed>0)newPage();
  if(n.matches('.psec'))secName=n.querySelector('h2')?.textContent.trim()||secName;
  if(n.matches('.psec')){const pgEl=cnt.closest('.ppg');if(placed===0)pgEl.querySelector('.hs').textContent=secName}
  cur().append(n);if(fits()){placed++;return}
  n.remove();
  if(sp){const lv={mk:shellOf(n)};const ch=kids(n);const [s,tg]=lv.mk();cur().append(s);
   if(!fits()&&placed>0){s.remove();breakCarry();const [s2,t2]=lv.mk();cur().append(s2);lv.shell=s2;lv.target=t2}else{lv.shell=s;lv.target=tg}
   stack.push(lv);ch.forEach(place);stack.pop();return}
  if(placed===0){cur().append(n);placed++;return}
  breakCarry();
  if(n.matches('.psec')){secName=n.querySelector('h2')?.textContent.trim()||secName;cnt.closest('.ppg').querySelector('.hs').textContent=secName}
  cur().append(n);placed++};
 newPage();[...src.children].forEach(place);
 /* شيل الأغلفة الفاضية */
 for(let r=0;r<4;r++)body.querySelectorAll('[data-shell]').forEach(e=>{if(!e.querySelector('tr,td,th,*')||(e.tagName==='TABLE'&&!e.tBodies[0]?.rows.length))e.remove()});
 const pagesLeft=pages.filter(p=>p.querySelector('.cnt').children.length);pages.filter(p=>!pagesLeft.includes(p)).forEach(p=>p.remove());
 pagesLeft.forEach((p,i)=>p.querySelector('.p-no').textContent=i+2);return pagesLeft};
const pdfFrame=async m=>{const f=document.createElement('iframe');f.setAttribute('aria-hidden','true');f.tabIndex=-1;
 f.style.cssText='position:absolute;top:0;left:0;width:794px;height:1200px;border:0;z-index:-1;pointer-events:none;opacity:0';document.body.append(f);
 const css=[...document.querySelectorAll('link[rel=stylesheet],style')].map(e=>e.outerHTML).join('');
 const doc=f.contentDocument;doc.open();doc.write(`<!doctype html><html lang="ar" dir="ltr"><head><meta charset="utf-8"><base href="${esc(location.href.split('#')[0])}">${css}<link rel="stylesheet" href="assets/css/pdf.css"></head><body class="pdfdoc"><div id="pages"></div><div id="src" dir="rtl">${m.html}</div></body></html>`);doc.close();
 await Promise.race([Promise.all([...doc.querySelectorAll('link[rel=stylesheet]')].map(l=>l.sheet?0:new Promise(r=>{l.onload=l.onerror=r}))),new Promise(r=>setTimeout(r,8000))]);
 for(let i=0;i<40&&doc.defaultView.getComputedStyle(doc.body).getPropertyValue('--deep').trim()!=='#183153';i++)await new Promise(r=>setTimeout(r,100));
 try{await doc.fonts.load('700 16px CairoPDF');await doc.fonts.load('900 16px CairoPDF')}catch(_){}
 if(doc.fonts)await doc.fonts.ready;
 await Promise.all([...doc.images].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})));
 const cv=doc.createElement('div');cv.innerHTML=coverHTML(m);doc.getElementById('pages').append(cv.firstElementChild);
 const pages=[doc.querySelector('.ppg.cover'),...paginate(doc,doc.getElementById('src'),m.title)];doc.getElementById('src').remove();
 await Promise.all([...doc.images].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})));
 f.style.height=doc.getElementById('pages').scrollHeight+20+'px';await new Promise(r=>setTimeout(r,200));return [f,pages]};
let pdfBusy=false;
const savePDF=async()=>{if(pdfBusy)return;pdfBusy=true;const m=buildPrint();
 const ov=document.createElement('div');ov.className='pdf-ov';ov.innerHTML='<div><span class="spin"></span><b>جارٍ تجهيز ملف PDF</b><small>تحميل الأدوات…</small></div>';document.body.append(ov);const st=ov.querySelector('small');let f;
 try{if(!window.html2canvas||!window.jspdf)for(const u of PDF_LIBS)await loadJS(u);
  st.textContent='ترتيب الصفحات…';const [fr,pages]=await pdfFrame(m);f=fr;const n=pages.length;
  const pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4',compress:true});
  for(let i=0;i<n;i++){st.textContent=`صفحة ${i+1} من ${n}`;
   const cv=await html2canvas(pages[i],{scale:1.7,backgroundColor:'#ffffff',useCORS:true,logging:false,width:794,height:1123,windowWidth:794,scrollX:0,scrollY:0});
   if(i)pdf.addPage();pdf.addImage(cv.toDataURL('image/jpeg',.82),'JPEG',0,0,210,297,undefined,'FAST')}
  pdf.setProperties({title:`${m.title} · الجامعة المصرية الروسية`,author:'الجامعة المصرية الروسية'});
  pdf.save(`${m.title.replace(/[\\/:*?"<>|]+/g,' ').trim()} - الجامعة المصرية الروسية.pdf`);
  toast('ok','تم تحميل ملف PDF',`${m.title} · ${N(n)} صفحة`)}
 catch(e){console.error(e);toast('er','تعذّر تجهيز ملف PDF','تأكد من الاتصال بالإنترنت وحاول مرة أخرى.')}
 finally{f&&f.remove();ov.remove();pdfBusy=false}};
const render=()=>{const raw=decodeURIComponent((location.hash||'#home').slice(1)).split('+');let pg=raw[0]||'home';const flags=raw.slice(1);let q='';
 if(pg.startsWith('search')){q=new URLSearchParams(pg.split('?')[1]||'').get('q')||'';pg='search'}
 if(!PG[pg]&&!(pg.startsWith('faculty-')&&facBy(pg.slice(8))))pg='home';
 const changed=pg!==cur||pg==='search';if(pg!==cur){S.tab=0;if(pg!=='research')S.page=1}
 const active=navOf(pg);
 const main=pg.startsWith('faculty-')?facPage(pg.slice(8)):PG[pg](q);
 document.getElementById('app').innerHTML=header(active)+`<main id="main">${main}</main>`+footer()+bnav(active)+fab(pg)+drawer(pg);
 document.body.classList.remove('files-open','mega-open','menu-open');closeModal();
 if(flags.includes('files'))document.body.classList.add('files-open');
 if(flags.includes('mega'))setMega(true);
 if(flags.includes('menu'))setMenu(true);
 if(flags.includes('pdf'))setTimeout(savePDF,700);

 if(pg==='users')loadUsers();
 if(pg==='research'){renderPubs();const inp=document.getElementById('pq');let tm;inp.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(()=>{S.rq=inp.value;S.page=1;renderPubs()},150)})}
 if(pg==='marketing'){renderMk();const q=document.getElementById('mkq');let tm;q.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(()=>{MS.q=q.value;MS.n=MK_PER;renderMk()},150)});document.querySelectorAll('[data-mk]').forEach(s=>s.addEventListener('change',()=>{MS[s.dataset.mk]=s.value;MS.n=MK_PER;renderMk()}))}
 if(pg==='activities'){renderActs();const q=document.getElementById('actq'),k=document.getElementById('actk');let tm;q.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(()=>{AS.q=q.value;AS.n=ACT_PER;renderActs()},150)});k.addEventListener('change',()=>{AS.k=k.value;AS.n=ACT_PER;renderActs()})}
 document.querySelectorAll('[data-scope]').forEach(sc=>sc.querySelectorAll('[data-search]').forEach(i=>i.addEventListener('input',()=>applyFilter(sc))));
 setupSpy();
 if(changed){window.scrollTo(0,0);cur=pg}
 document.title=(document.querySelector('.ph h1,.hero h1')?.textContent||'')+' · الجامعة المصرية الروسية';
 document.dispatchEvent(new CustomEvent('eru:render',{detail:{page:pg,changed}}))};

/* ---------- events ---------- */
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');
 if(!e.target.closest('.mega')&&!(a&&a.dataset.act==='mega'))setMega(false);
 if(!e.target.closest('.dd'))document.querySelectorAll('.dd.open').forEach(d=>{d.classList.remove('open');d.querySelector('.select').setAttribute('aria-expanded',false)});
 if(e.target.closest('.mnav a'))setMenu(false);
 if(!a)return;
 const act=a.dataset.act,v=a.dataset.v;
 switch(act){
  case 'mega':e.preventDefault();setMega(!document.body.classList.contains('mega-open'));break;
  case 'menu':setMenu(!document.body.classList.contains('menu-open'));break;
  case 'msub':{const g=a.closest('.mgrp');const o=!g.classList.contains('open');g.classList.toggle('open',o);a.setAttribute('aria-expanded',o);break}
  case 'files':setFiles(true);break;
  case 'files-close':setFiles(false);break;
  case 'dl':toast('ok','بدأ تحميل الملف',`${a.dataset.name} · ${a.dataset.size}`);break;
  case 'snav':{const n=a.closest('.snav');const c=n.classList.toggle('closed');a.setAttribute('aria-expanded',!c);break}
  case 'to':{e.preventDefault();const t=document.getElementById(a.dataset.t);if(t)window.scrollTo({top:t.getBoundingClientRect().top+window.scrollY-100,behavior:'smooth'});break}
  case 'sort-t':{const d=a.closest('.dd');const o=!d.classList.contains('open');d.classList.toggle('open',o);a.setAttribute('aria-expanded',o);break}
  case 'sort':{S.sort=v;S.page=1;const d=a.closest('.dd');d.classList.remove('open');d.querySelector('.select').setAttribute('aria-expanded',false);renderPubs();break}
  case 'pg':S.page=+v;renderPubs();document.getElementById('pubcard').scrollIntoView({block:'start',behavior:'smooth'});break;
  case 'pclear':S.rq='';document.getElementById('pq').value='';S.page=1;renderPubs();break;
  case 'pubq':S.rq=v;S.page=1;break;
  case 'chip':{const sc=a.closest('[data-scope]');sc.querySelectorAll('.chip').forEach(c=>{c.classList.toggle('on',c===a);c.setAttribute('aria-pressed',c===a)});applyFilter(sc);break}
  case 'enr-y':S.enrV=v;document.getElementById('tabp').innerHTML=S.tabs[S.tab][1]();break;
  case 'mk-p':MS.p=v;MS.n=MK_PER;renderMk();break;
  case 'mk-more':MS.n+=30;renderMk();break;
  case 'act-p':AS.p=+v;AS.n=ACT_PER;renderActs();break;
  case 'act-f':AS.f=v;AS.n=ACT_PER;renderActs();break;
  case 'act-more':AS.n+=40;renderActs();break;
  case 'fclear':{const sc=a.closest('[data-scope]');const i=sc.querySelector('[data-search]');if(i)i.value='';sc.querySelector('.chip').click();break}
  case 'fav':{const was=S.favs.has(v);was?S.favs.delete(v):S.favs.add(v);try{localStorage.setItem('eru-favs',JSON.stringify([...S.favs]))}catch(_){}a.classList.toggle('on',!was);a.setAttribute('aria-pressed',!was);a.closest('[data-item]').dataset.cat='food'+(!was?' fav':'');toast('ok',was?'أُزيل من المفضلة':'أُضيف للمفضلة',v);applyFilter(a.closest('[data-scope]'));break}
  case 'facyear':{const fk=a.dataset.k;S.facY=S.facY||{};S.facY[fk]=+v;const bars=[...document.querySelectorAll('#facchart .bl i')].map(i=>i.style.width);document.getElementById('tabp').innerHTML=S.tabs[S.tab][1]();
   document.querySelectorAll('#facchart .bl i').forEach((i,j)=>{const w=i.style.width;i.style.width=bars[j]||'0';requestAnimationFrame(()=>requestAnimationFrame(()=>{i.style.width=w}))});
   if(innerWidth<900)document.getElementById('facchart').scrollIntoView({behavior:'smooth',block:'start'});break}
  case 'tab':S.tab=+v;document.querySelectorAll('[data-act=tab]').forEach(t=>{t.classList.toggle('on',t===a);t.setAttribute('aria-selected',t===a)});document.getElementById('tabp').innerHTML=S.tabs[S.tab][1]();break;
  case 'pdf':e.preventDefault();savePDF();break;
  case 'tour':closeModal();if(window.ERU_TOUR)ERU_TOUR.hub();break;
  case 'help':e.preventDefault();setMenu(false);modal('دليل الاستخدام',HELP);break;
  case 'search-open':setMenu(false);modal('البحث في الموقع',SEARCH_M);break;
  case 'mclose':closeModal();break;
  case 'logout':e.preventDefault();AU().signOut&&AU().signOut();break;
  case 'u-role':uDo('update',{id:v,role:a.dataset.r},'تم تعديل الصلاحية');break;
  case 'u-act':uDo('update',{id:v,active:a.dataset.a==='1'},a.dataset.a==='1'?'تم تفعيل الحساب':'تم تعطيل الحساب');break;
  case 'u-del':modal('حذف المستخدم',`<p>سيُحذف الحساب <b dir="ltr">${a.dataset.n}</b> نهائيًا ولن يتمكن صاحبه من الدخول. لا يمكن التراجع عن هذه العملية.</p><div class="acts" style="display:flex;gap:8px;margin-top:14px"><button class="btn btn-primary" data-act="u-del-ok" data-v="${v}">تأكيد الحذف</button><button class="btn btn-secondary" data-act="mclose">إلغاء</button></div>`);break;
  case 'u-del-ok':uDo('delete',{id:v},'تم حذف المستخدم');break;
  case 'u-pw':modal('كلمة مرور جديدة',`<form data-form="u-pw" data-v="${v}" class="u-form" style="grid-template-columns:1fr"><p style="margin:0">الحساب: <b dir="ltr">${a.dataset.n}</b></p><label>كلمة المرور الجديدة (10 أحرف على الأقل)<input name="password" dir="ltr" required minlength="10" autocomplete="new-password"></label><button class="btn btn-primary" type="submit">حفظ كلمة المرور</button></form>`);break;
 }});
document.addEventListener('submit',e=>{const uf=e.target.closest('[data-form=u-add],[data-form=u-pw]');if(uf){e.preventDefault();const b=uf.querySelector('button[type=submit]');b.disabled=true;
 const done=()=>{b.disabled=false};
 if(uf.dataset.form==='u-add'){const d=Object.fromEntries(new FormData(uf));d.username=d.username.trim().toLowerCase();uDo('create',d,`تمت إضافة المستخدم ${d.username}`).then(ok=>{done();if(ok)uf.reset()})}
 else uDo('reset',{id:uf.dataset.v,password:uf.password.value},'تم تغيير كلمة المرور').then(done);return}
 const f=e.target.closest('[data-form=search]');if(!f)return;e.preventDefault();const q=f.q.value.trim();if(!q){toast('er','اكتب كلمة للبحث','مثال: الصيدلة، Scopus، كافيه');return}closeModal();location.hash='#search?q='+encodeURIComponent(q)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeModal();setMega(false);setFiles(false);setMenu(false);document.querySelectorAll('.dd.open').forEach(d=>d.classList.remove('open'))}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();modal('البحث في الموقع',SEARCH_M)}});
/* مقارنة قبل وبعد: سحب بالماوس أو اللمس، والأسهم من الكيبورد على الـ input */
{let el=null;const at=e=>{const r=el.getBoundingClientRect();baSet(el,(e.clientX-r.left)/r.width*100)};
 document.addEventListener('pointerdown',e=>{const t=e.button?null:e.target.closest('[data-ba]');if(!t)return;el=t;at(e)});
 document.addEventListener('pointermove',e=>{if(el)at(e)});
 ['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,()=>{el=null}));
 document.addEventListener('input',e=>{const t=e.target.closest('[data-ba]');if(t)baSet(t,+e.target.value)})}
window.addEventListener('hashchange',()=>window.ERU_MOTION?ERU_MOTION.transition(render):render());
render();
})();
