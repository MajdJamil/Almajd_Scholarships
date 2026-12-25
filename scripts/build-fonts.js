// ينسخ خطوط Cairo (للعربي) و Inter (للإنجليزي) من حزم @fontsource إلى assets/fonts ويولّد assets/fonts.css
// المتصفح بينزّل بس ملف الحروف اللي بيحتاجه (unicode-range). التشغيل: npm install && node scripts/build-fonts.js
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'assets/fonts');
fs.mkdirSync(OUT, { recursive: true });
const FAMILIES = [
    { pkg: 'cairo', weights: [300, 400, 500, 600, 700, 800, 900], subsets: ['arabic', 'latin', 'latin-ext'] },
    { pkg: 'inter', weights: [400, 500, 600, 700, 800, 900], subsets: ['latin', 'latin-ext'] }
];
let css = '/* مُولَّد من scripts/build-fonts.js — لا تعدّله يدوياً */\n';
for (const { pkg, weights, subsets } of FAMILIES) {
    const dir = path.join(ROOT, 'node_modules/@fontsource', pkg);
    for (const w of weights) {
        for (const block of fs.readFileSync(path.join(dir, `${w}.css`), 'utf8').match(/@font-face\s*{[^}]*}/g)) {
            const file = (block.match(/url\(\.\/files\/([^)]+\.woff2)\)/) || [])[1];
            if (!file || !subsets.some(s => file === `${pkg}-${s}-${w}-normal.woff2`)) continue;
            fs.copyFileSync(path.join(dir, 'files', file), path.join(OUT, file));
            css += block.replace(/src:[^;]+;/, `src: url(/assets/fonts/${file}) format('woff2');`) + '\n';
        }
    }
    fs.copyFileSync(path.join(dir, 'LICENSE'), path.join(OUT, `LICENSE-${pkg}.txt`)); // رخصة OFL لازم ترافق الخط
}
css += "html[lang='en'] body { font-family: 'Inter', 'Cairo', sans-serif; }\n";
fs.writeFileSync(path.join(ROOT, 'assets/fonts.css'), css);
console.log('fonts:', fs.readdirSync(OUT).filter(f => f.endsWith('.woff2')).length, 'files');
