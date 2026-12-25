// يضيف دعم الوضع الغامق/الفاتح لكل صفحات HTML. آمن تشغيله أكثر من مرة (مثلاً بعد استبدال index.html بنسخة جديدة).
// التشغيل: node scripts/apply-theme.js
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const BLOCK = [
    '    <!-- theme:start (يُضاف من scripts/apply-theme.js) -->',
    "    <script>(function(){var t=null;try{t=localStorage.getItem('almajd-theme')}catch(e){}if(t!=='light'&&t!=='dark')t=window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';document.documentElement.setAttribute('data-theme',t)})();</script>",
    '    <link rel="stylesheet" href="/assets/theme.css">',
    '    <!-- theme:end -->'
].join('\n');

// زر التبديل: كود assets/theme.js مضمّن بعد </header> مباشرة، حتى يظهر مع أول رسم للصفحة حتى على النت البطيء
const code = ['theme.js', 'header-fit.js'].map(f => fs.readFileSync(path.join(ROOT, 'assets', f), 'utf8')).join('\n').replace(/\r\n/g, '\n')
    .split('\n').filter(l => l.trim() && !l.trim().startsWith('//')).join('\n');
const TOGGLE = '    <!-- theme-toggle:start (من assets/theme.js و header-fit.js — عدّل هناك ثم شغّل scripts/apply-theme.js) -->\n    <script>\n' + code + '\n    </script>\n    <!-- theme-toggle:end -->';

const list = dir => fs.existsSync(path.join(ROOT, dir)) ? fs.readdirSync(path.join(ROOT, dir)).filter(f => f.endsWith('.html')).map(f => path.join(dir, f)) : [];
let changed = 0;
for (const file of [...list('.'), ...list('guides'), ...list('scholarships')]) {
    const full = path.join(ROOT, file);
    const src = fs.readFileSync(full, 'utf8');
    const nl = src.includes('\r\n') ? '\r\n' : '\n';
    let html = src.replace(/\r\n/g, '\n').replace(/ *<!-- theme:start[\s\S]*?<!-- theme:end -->\n/, '').replace(/\n *<!-- theme-toggle:start[\s\S]*?<!-- theme-toggle:end -->/, '');
    const at = html.indexOf('</head>');
    if (at < 0) continue;
    html = html.slice(0, at) + BLOCK + '\n' + html.slice(at);
    html = html.replace('</header>', () => '</header>\n' + TOGGLE).replace(/\n/g, nl);
    if (html !== src) { fs.writeFileSync(full, html); changed++; }
}
console.log('صفحات تعدّلت:', changed);
