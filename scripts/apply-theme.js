// يضيف دعم الوضع الغامق/الفاتح لكل صفحات HTML. آمن تشغيله أكثر من مرة (مثلاً بعد استبدال index.html بنسخة جديدة).
// التشغيل: node scripts/apply-theme.js
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const BLOCK = [
    '    <!-- theme:start (يُضاف من scripts/apply-theme.js) -->',
    "    <script>(function(){var t=null;try{t=localStorage.getItem('almajd-theme')}catch(e){}if(t!=='light'&&t!=='dark')t=window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';document.documentElement.setAttribute('data-theme',t)})();</script>",
    '    <link rel="stylesheet" href="/assets/theme.css">',
    '    <script src="/assets/theme.js" defer></script>',
    '    <!-- theme:end -->'
].join('\n');

const list = dir => fs.existsSync(path.join(ROOT, dir)) ? fs.readdirSync(path.join(ROOT, dir)).filter(f => f.endsWith('.html')).map(f => path.join(dir, f)) : [];
let changed = 0;
for (const file of [...list('.'), ...list('guides'), ...list('scholarships')]) {
    const full = path.join(ROOT, file);
    const src = fs.readFileSync(full, 'utf8');
    const nl = src.includes('\r\n') ? '\r\n' : '\n';
    let html = src.replace(/\r\n/g, '\n').replace(/ *<!-- theme:start[\s\S]*?<!-- theme:end -->\n/, '');
    const at = html.indexOf('</head>');
    if (at < 0) continue;
    html = (html.slice(0, at) + BLOCK + '\n' + html.slice(at)).replace(/\n/g, nl);
    if (html !== src) { fs.writeFileSync(full, html); changed++; }
}
console.log('صفحات تعدّلت:', changed);
