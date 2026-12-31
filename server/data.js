/**
 * data.js — تحميل بيانات الموقع على السيرفر
 *
 * نفس ملفات data/*.js اللي المتصفح بيقراها، السيرفر بيشغّلها جوه بيئة معزولة
 * (vm sandbox) ويطلّع منها البيانات. يعني مصدر البيانات واحد للموقع وللـ API.
 * ولو عدّلت ملف بيانات والسيرفر شغّال، بيتقري تاني تلقائياً.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const FILES = ['data/site-data.js', 'data/publications.js', 'data/partners.js', 'data/chapters.js', 'data/enrollment.js', 'data/activities.js', 'data/marketing.js', 'data/sice.js', 'data/ranking.js', 'data/scholars.js', 'data/green.js', 'data/before-after.js'];
const NAMES = ['D', 'FILES', 'FT', 'FAC', 'DLABS', 'AILABS', 'CAFES', 'CAFE_SHOPS', 'SC', 'PUBS', 'PARTNERS', 'RANKS', 'SCHOLARS'];

let cache = null;
let version = 0;

function load() {
  const ctx = vm.createContext({});
  for (const f of FILES) {
    const code = fs.readFileSync(path.join(ROOT, f), 'utf8');
    vm.runInContext(code, ctx, { filename: f, timeout: 2000 });
  }
  // const على مستوى الملف بتفضل في نفس البيئة، فنقدر نقراها بسكريبت تالت
  const data = vm.runInContext(`({${NAMES.map(n => `${n}: typeof ${n} === 'undefined' ? null : ${n}`).join(',')}})`, ctx);
  // نحولها JSON ونرجعها علشان تبقى كائنات عادية من بيئة Node
  cache = Object.freeze(JSON.parse(JSON.stringify(data)));
  version++;
  return cache;
}

function get() { return cache || load(); }
function getVersion() { get(); return version; }

/** يراقب ملفات البيانات ويعيد تحميلها لو اتعدّلت */
function watch(log = () => {}) {
  let t = null;
  for (const f of FILES) {
    try {
      fs.watch(path.join(ROOT, f), () => {
        clearTimeout(t);
        t = setTimeout(() => {
          try { load(); log(`البيانات اتحدّثت من ${f} (نسخة ${version})`); }
          catch (e) { log(`خطأ في قراءة ${f}: ${e.message} — هنكمل بالنسخة القديمة`); }
        }, 150);
      });
    } catch (_) { /* بعض أنظمة الملفات مش بتدعم المراقبة */ }
  }
}

module.exports = { get, load, watch, getVersion, ROOT };
