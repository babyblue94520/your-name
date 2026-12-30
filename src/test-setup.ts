import { readFileSync } from 'node:fs';

// 正式網頁由 index.html 先載入字典，測試時改在這裡載入
const source = readFileSync('src/assets/js/words.js', 'utf8');
(globalThis as any).Words = new Function(source + ';return Words;')();
