// الأرقام اللي في الافتتاحية (وفي التسجيل الصوتي) لازم تطابق بيانات الموقع
const fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '..', '..');
const rd = f => fs.readFileSync(path.join(R, f), 'utf8'), c = vm.createContext({ window: {} });
const got = vm.runInContext(JSON.parse(rd('tools/protected.json')).filter(f => f.startsWith('data/')).map(rd).join('\n') + ';[FAC.length,FAC.reduce((s,f)=>s+(f[3]==null?0:Number(String(f[3]).replace(/,/g,""))),0),PUBS.length,PARTNERS.length]', c);
const said = JSON.parse(fs.readFileSync(path.join(__dirname, 'narration.json'), 'utf8')).numbers;
const shown = [...rd('assets/js/auth.js').match(/const NUMS = \[(.*?)\], END/)[1].matchAll(/\[(\d+), '/g)].map(m => +m[1]);
const bad = got.map((v, i) => v !== shown[i] ? `الرقم ${i + 1}: البيانات ${v} والافتتاحية ${shown[i]}` : i === 1 ? (Math.floor(v / 1000) !== said[1] / 1000 && 'عدد الطلاب المنطوق محتاج تسجيل جديد') : v !== said[i] && `الرقم ${i + 1} المنطوق ${said[i]} محتاج تسجيل جديد`).filter(Boolean);
if (bad.length) { console.error('✗ الافتتاحية مش مطابقة للبيانات (شوف tools/intro):\n' + bad.join('\n')); process.exit(1); }
