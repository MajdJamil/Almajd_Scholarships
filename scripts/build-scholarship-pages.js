#!/usr/bin/env node
// يولّد صفحات المنح الكاملة في scholarships/ من data/scholarship-pages.json + بيانات scholarshipsData في index.html
// ويحدّث sitemap.xml و assets/scholarship-pages.js (روابط الصفحات وعناوينها، تستخدمها الصفحة الرئيسية ولوحة التحكم).
// التشغيل: node scripts/build-scholarship-pages.js
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const write = (f, s) => { fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true }); fs.writeFileSync(path.join(ROOT, f), s); };
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// 1) بيانات المنح من index.html
function loadScholarships() {
    const s = read('index.html');
    const i = s.indexOf('const scholarshipsData = [');
    let j = s.indexOf('[', i), d = 0, k = j;
    for (; k < s.length; k++) { if (s[k] === '[') d++; else if (s[k] === ']') { d--; if (!d) break; } }
    return Function('return ' + s.slice(j, k + 1))();
}
const all = loadScholarships();
const data = JSON.parse(read('data/scholarship-pages.json'));
const dates = fs.existsSync(path.join(ROOT, 'data/scholarship-dates.json')) ? JSON.parse(read('data/scholarship-dates.json')).cycles || {} : {};

// 2) قالب الهيدر والفوتر من صفحة مقال موجودة
const tpl = read('guides/romanian-government-scholarship.html');
const headTpl = tpl.slice(0, tpl.indexOf('<meta charset="UTF-8">'));
const bodyHeader = tpl.slice(tpl.indexOf('<body'), tpl.indexOf('    <main class="flex-grow">'))
    .replace('border-b-2 border-gold-500 text-gold-400">أسرار القبول', 'border-b-2 border-transparent">أسرار القبول')
    .replace('href="/#scholarships" class="hover:text-gold-400 transition-colors py-2 border-b-2 border-transparent">دليل المنح', 'href="/#scholarships" class="hover:text-gold-400 transition-colors py-2 border-b-2 border-gold-500 text-gold-400">دليل المنح');
const footer = tpl.slice(tpl.indexOf('    <footer'))
    .replace(/<script>recordArticleView\([^)]*\);<\/script>\n/, '');
const tailHead = (() => { // ما بعد الوصف من رأس الصفحة: الخطوط والتنسيق والسكربتات (بدون العناوين الخاصة بالمقال)
    const h = tpl.slice(0, tpl.indexOf('</head>'));
    return h.slice(h.indexOf('    <link rel="preconnect" href="https://fonts.googleapis.com">'));
})();

const WA = 'https://wa.me/970567892330?text=';
const list = (arr, icon, color) => `<ul class="space-y-2.5 not-prose">${arr.map(x => `<li class="flex items-start gap-3 bg-slateLight border border-slate-200 rounded-xl p-3.5"><i class="fa-solid ${icon} ${color} mt-1"></i><span class="text-slate-700 text-[15px] leading-relaxed">${esc(x)}</span></li>`).join('')}</ul>`;

function pageHtml(p, sch) {
    const url = `https://almajdedu.com/scholarships/${p.slug}`;
    const img = (sch.image || '').replace('w=800', 'w=1200');
    const wa = WA + encodeURIComponent(`مرحباً، أرغب بالتقديم على ${p.short} مع منصة المجد`);
    const statusData = sch.statusType === 'rolling' ? `data-rolling="${/دوري/.test(sch.deadline || '') ? 'announce' : '1'}"` : `data-open="${sch.openMonth}" data-close="${sch.closeMonth}"`;
    const related = all.filter(x => x.id !== sch.id && data.pages.some(q => q.id === x.id)).slice(0, 3);
    const relatedGuides = Object.entries(data.guideLinks).map(([id, link]) => ({ sch: all.find(x => x.id == id), link })).filter(x => x.sch);
    const relCards = related.map(r => { const q = data.pages.find(z => z.id === r.id); return { title: q.short, flag: q.flag, link: `/scholarships/${q.slug}` }; })
        .concat(relatedGuides.map(g => ({ title: g.sch.title, flag: '📘', link: g.link }))).slice(0, 3);
    const toc = [['about', 'نبذة عن المنحة'], ['benefits', 'المزايا والتغطية'], ['eligibility', 'شروط التقديم'], ['documents', 'المستندات المطلوبة'], ['timeline', 'المواعيد'], ['steps', 'خطوات التقديم'], ['tips', 'نصائح ترفع فرصك'], ['almajd', 'كيف ترافقك منصة المجد؟'], ['faq', 'أسئلة شائعة']];

    return `${headTpl}<meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="icon" type="image/png" href="../logo-icon.png">
    <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">

    <title>${esc(p.title)} | منصة المجد التعليمية</title>
    <meta name="description" content="${esc(p.description)}">
    <link rel="canonical" href="${url}">

    <meta property="og:type" content="article">
    <meta property="og:title" content="${esc(p.title)} | منصة المجد التعليمية">
    <meta property="og:description" content="${esc(p.description)}">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${esc(img)}">
    <meta property="og:site_name" content="منصة المجد التعليمية">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${esc(p.title)}">
    <meta name="twitter:description" content="${esc(p.description)}">
    <meta name="twitter:image" content="${esc(img)}">

    <script type="application/ld+json">
    ${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: p.title, description: p.description, image: img, author: { '@type': 'Organization', name: 'منصة المجد التعليمية' }, publisher: { '@type': 'Organization', name: 'منصة المجد التعليمية', logo: { '@type': 'ImageObject', url: 'https://almajdedu.com/logo-full.png' } }, datePublished: '2026-12-01', dateModified: data.updated || '2026-12-01', mainEntityOfPage: url })}
    </script>
    <script type="application/ld+json">
    ${JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'الرئيسية', item: 'https://almajdedu.com/' }, { '@type': 'ListItem', position: 2, name: 'دليل المنح', item: 'https://almajdedu.com/#scholarships' }, { '@type': 'ListItem', position: 3, name: p.short, item: url }] })}
    </script>

${tailHead}</head>
${bodyHeader}    <main class="flex-grow">
        <article class="py-10 sm:py-14">
            <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

                <nav class="flex items-center gap-2 text-xs sm:text-sm text-slate-500 font-semibold mb-6 overflow-x-auto whitespace-nowrap" aria-label="breadcrumb">
                    <a href="/" class="hover:text-gold-700 transition-colors">الرئيسية</a>
                    <i class="fa-solid fa-chevron-left text-[10px]"></i>
                    <a href="/#scholarships" class="hover:text-gold-700 transition-colors">دليل المنح</a>
                    <i class="fa-solid fa-chevron-left text-[10px]"></i>
                    <span class="text-navy-900">${esc(p.short)}</span>
                </nav>

                <div class="relative rounded-3xl overflow-hidden shadow-2xl mb-10 fade-slide-up">
                    <img src="${esc(img)}" alt="${esc(p.short)} - ${esc(p.country)}" width="1200" height="630" fetchpriority="high" class="absolute inset-0 w-full h-full object-cover">
                    <div class="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/85 to-navy-900/40"></div>
                    <div class="relative p-6 sm:p-10 pt-24 sm:pt-32 space-y-4 text-white">
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur text-white text-xs font-bold px-3 py-1.5 rounded-full">${p.flag} ${esc(p.country)}</span>
                            <span id="sch-status" data-id="${sch.id}" data-open-month="${sch.openMonth || ''}" ${statusData} class="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-white/15"></span>
                        </div>
                        <h1 class="text-3xl sm:text-4xl lg:text-5xl font-black leading-tight">${esc(p.title)}</h1>
                        <p class="text-slate-200 text-base sm:text-lg leading-relaxed max-w-3xl">${esc(p.description)}</p>
                        <p class="text-xs text-slate-300 font-semibold"><i class="fa-solid fa-calendar ml-1"></i>آخر تحديث: ${esc(data.updatedLabel || 'ديسمبر 2026')}</p>
                    </div>
                </div>

                <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-10 fade-slide-up">
                    ${p.facts.map(([k, v]) => `<div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><p class="text-xs font-bold text-slate-500">${esc(k)}</p><p class="text-navy-900 font-black mt-1 leading-snug">${esc(v)}</p></div>`).join('\n                    ')}
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    <div class="lg:col-span-8 order-2 lg:order-1">
                        <div class="article-content bg-white rounded-3xl border border-slate-200 shadow-lg p-6 sm:p-10 fade-slide-up" style="overflow-wrap:anywhere">

                            <h2 id="about">نبذة عن ${esc(p.short)}</h2>
                            ${p.intro.map(x => `<p>${esc(x)}</p>`).join('\n                            ')}

                            <h2 id="benefits">المزايا: ماذا تغطي المنحة؟</h2>
                            ${list(p.benefits, 'fa-circle-check', 'text-brandGreen-600')}
                            ${p.notCovered && p.notCovered.length ? `<h3>ما لا تغطيه المنحة (على حسابك)</h3>\n                            ${list(p.notCovered, 'fa-circle-minus', 'text-slate-400')}` : ''}

                            <h2 id="eligibility">شروط التقديم</h2>
                            ${list(p.eligibility, 'fa-user-check', 'text-gold-700')}

                            <h2 id="documents">المستندات المطلوبة</h2>
                            ${list(p.documents, 'fa-file-lines', 'text-navy-700')}
                            <div class="tip-box"><p><i class="fa-solid fa-lightbulb text-gold-700 ml-1"></i> ترجمة الشهادات وتصديقها تأخذ وقتاً، خصوصاً من غزة وفلسطين. ابدأ بها قبل فتح التقديم بأسابيع، ولا تنتظر الإعلان.</p></div>

                            <h2 id="timeline">المواعيد</h2>
                            <div class="not-prose space-y-2.5">${p.timeline.map(([k, v]) => `<div class="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 bg-slateLight border border-slate-200 rounded-xl p-3.5"><span class="font-black text-navy-900 sm:w-48 shrink-0"><i class="fa-regular fa-calendar text-gold-700 ml-1.5"></i>${esc(k)}</span><span class="text-slate-700 text-[15px]">${esc(v)}</span></div>`).join('')}</div>

                            <h2 id="steps">خطوات التقديم</h2>
                            <ol class="not-prose space-y-3">${p.steps.map((x, i) => `<li class="flex items-start gap-3"><span class="w-8 h-8 shrink-0 rounded-full bg-navy-900 text-gold-400 font-black flex items-center justify-center text-sm">${i + 1}</span><span class="text-slate-700 text-[15px] leading-relaxed pt-1">${esc(x)}</span></li>`).join('')}</ol>
                            <p class="mt-5"><a href="${esc(sch.link)}" target="_blank" rel="noopener" class="inline-flex items-center gap-2 bg-navy-900 text-white font-bold px-5 py-3 rounded-xl hover:bg-navy-800 transition no-underline">الموقع الرسمي للمنحة <i class="fa-solid fa-arrow-up-right-from-square text-gold-400"></i></a></p>

                            <h2 id="tips">نصائح ترفع فرصة قبولك</h2>
                            ${list(p.tips, 'fa-star', 'text-gold-600')}
                            ${(p.warnings || []).map(w => `<div class="warning-box"><p><i class="fa-solid fa-triangle-exclamation text-red-500 ml-1"></i> ${esc(w)}</p></div>`).join('\n                            ')}
                            <div class="tip-box"><p><i class="fa-solid fa-gauge-high text-gold-700 ml-1"></i> بدك تعرف قدّيش أنت جاهز؟ جرّب <a href="/readiness" class="text-gold-700 font-bold hover:underline">اختبار الجاهزية للمنحة</a> خلال دقيقة.</p></div>

                            <h2 id="almajd">كيف ترافقك منصة المجد من الألف إلى الياء؟</h2>
                            <p>يرافقك فريق منصة المجد في كل خطوة: تقييم ملفك واختيار البرنامج المناسب، وتجهيز الشهادات وترجمتها وتصديقها، وكتابة رسالة الدوافع والخطة الدراسية، وتعبئة الطلب ومراجعته، والتحضير للمقابلة، وحتى التأشيرة والسفر.</p>
                            <p><a href="${esc(wa)}" target="_blank" rel="noopener" class="text-gold-700 font-bold hover:underline"><i class="fa-brands fa-whatsapp ml-1"></i>تواصل معنا عبر واتساب</a> لحجز استشارة.</p>
                            <div class="warning-box"><p><i class="fa-solid fa-circle-info text-red-500 ml-1"></i> للتوضيح: منصة المجد جهة استشارية مستقلة وغير تابعة للجهة المانحة. خدمات المرافقة التي نقدمها مدفوعة، ونوضح لك تفاصيلها وتكلفتها في الاستشارة. قرار القبول يعود للجهة المانحة وحدها، فاحذر من أي جهة تعدك بـ"قبول مضمون".</p></div>

                            <h2 id="faq">أسئلة شائعة</h2>
                            ${p.faq.map(([q, a]) => `<h3>${esc(q)}</h3>\n                            <p>${esc(a)}</p>`).join('\n                            ')}

                            ${(p.sources || []).map(s => `<p class="text-xs text-slate-400 mt-8"><i class="fa-solid fa-circle-info ml-1"></i>${esc(s)} تأكد دائماً من الموقع الرسمي قبل التقديم.</p>`).join('')}
                        </div>

                        <div class="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8">
                            <button onclick="shareArticle()" class="w-full sm:w-auto flex items-center justify-center gap-2 bg-white border border-slate-200 hover:border-gold-500 text-navy-900 font-bold px-6 py-3 rounded-xl shadow-sm transition-all duration-300"><i class="fa-solid fa-share-nodes"></i> مشاركة المنحة</button>
                            <a href="/#scholarships" class="w-full sm:w-auto text-center flex items-center justify-center gap-2 bg-navy-900 hover:bg-navy-800 text-white font-bold px-6 py-3 rounded-xl shadow-sm transition-all duration-300"><i class="fa-solid fa-arrow-right"></i> العودة لدليل المنح</a>
                        </div>
                    </div>

                    <div class="lg:col-span-4 order-1 lg:order-2">
                        <div class="lg:sticky lg:top-28 space-y-6">
                            <div class="bg-slateLight border border-slate-200 rounded-2xl p-5">
                                <h5 class="font-black text-navy-900 text-sm mb-3 flex items-center gap-2"><i class="fa-solid fa-list-ul text-gold-700"></i> محتويات الصفحة</h5>
                                <ul class="space-y-2 text-sm text-slate-600 font-medium">
                                    ${toc.map(([id, t], i) => `<li><a href="#${id}" class="hover:text-gold-700 transition-colors">${i + 1}. ${t}</a></li>`).join('\n                                    ')}
                                </ul>
                            </div>
                            <a href="${esc(wa)}" target="_blank" rel="noopener" class="block bg-navy-900 rounded-2xl p-5 text-center shadow-lg hover:shadow-xl transition-all duration-300">
                                <i class="fa-brands fa-whatsapp text-gold-400 text-2xl mb-2"></i>
                                <p class="text-white font-black text-sm mb-1">بدك نرافقك بالتقديم؟</p>
                                <p class="text-slate-300 text-xs">احجز استشارة مع فريق المجد</p>
                            </a>
                        </div>
                    </div>
                </div>

                ${relCards.length ? `<div class="mt-14">
                    <h3 class="text-xl sm:text-2xl font-black text-navy-900 mb-6">منح قد تهمك</h3>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        ${relCards.map(r => `<a href="${r.link}" class="group bg-white rounded-2xl border border-slate-200 shadow-sm p-5 hover:shadow-md hover:-translate-y-1 transition-all duration-300"><div class="text-2xl mb-2">${r.flag}</div><h5 class="font-bold text-navy-900 text-sm group-hover:text-gold-700 transition-colors">${esc(r.title)}</h5></a>`).join('\n                        ')}
                    </div>
                </div>` : ''}
            </div>
        </article>
    </main>

    <script src="/assets/scholarship-pages.js"></script>
    <script>
        // حالة المنحة: بالتواريخ الدقيقة إن وُجدت (data/scholarship-dates.json)، وإلا حسب الأشهر
        (function () {
            var el = document.getElementById('sch-status'); if (!el) return;
            var GREEN = '<i class="fa-solid fa-circle text-[8px] text-brandGreen-400"></i> ', CLOCK = '<i class="fa-regular fa-clock"></i> ';
            var ds = window.almajdDateStatus ? window.almajdDateStatus(el.dataset.id) : null;
            if (ds) {
                var f = window.almajdFormatDate, txt;
                if (ds.type === 'open') txt = GREEN + (ds.daysLeft === 0 ? 'آخر يوم للتقديم اليوم!' : 'التقديم مفتوح — يغلق ' + f(ds.close) + ' (باقي ' + window.almajdDays(ds.daysLeft) + ')');
                else if (ds.type === 'upcoming') txt = CLOCK + 'مغلق حالياً — يفتح ' + f(ds.open);
                else txt = CLOCK + 'مغلق حالياً — الدورة القادمة لم تُعلن بعد';
                el.innerHTML = txt; el.className += ds.type === 'open' ? ' text-brandGreen-100' : ' text-slate-200'; return;
            }
            if (el.dataset.rolling) { el.innerHTML = el.dataset.rolling === 'announce' ? '<i class="fa-regular fa-bell"></i> الدورات تُعلن دورياً' : '<i class="fa-solid fa-rotate"></i> متاحة على مدار العام'; return; }
            var m = new Date().getMonth() + 1, o = +el.dataset.open, c = +el.dataset.close;
            var open = o <= c ? (m >= o && m <= c) : (m >= o || m <= c);
            el.innerHTML = open ? GREEN + 'التقديم مفتوح الآن' : CLOCK + 'التقديم مغلق حالياً';
            el.className += open ? ' text-brandGreen-100' : ' text-slate-200';
        })();
    </script>
${footer}`;
}

// 3) توليد الصفحات
const generated = [];
for (const p of data.pages) {
    const sch = all.find(x => x.id === p.id);
    if (!sch) { console.warn('لا توجد منحة بالرقم', p.id); continue; }
    write(`scholarships/${p.slug}.html`, pageHtml(p, sch));
    generated.push(p);
}

// 4) روابط الصفحات للصفحة الرئيسية ولوحة التحكم
const map = {}; const titles = {};
for (const [id, link] of Object.entries(data.guideLinks)) map[id] = link;
for (const p of generated) { map[p.id] = `/scholarships/${p.slug}`; titles['scholarships~' + p.slug] = 'منحة: ' + p.short; }
const STATUS_JS = `
// حالة المنحة بالتواريخ الدقيقة. ترجع null إذا ما في تواريخ (أو صارت قديمة جداً) فيرجع الموقع لحساب الأشهر.
window.almajdDateStatus = function (id, now) {
    var cs = window.SCHOLARSHIP_DATES[id]; if (!cs || !cs.length) return null;
    now = now || new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate()), DAY = 864e5, up = null, last = null;
    function d(s) { var p = s.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
    for (var i = 0; i < cs.length; i++) {
        var o = d(cs[i].open), c = d(cs[i].close);
        if (today >= o && today <= c) return { type: 'open', open: o, close: c, daysLeft: Math.round((c - today) / DAY), label: cs[i].label };
        if (o > today && (!up || o < up.open)) up = { type: 'upcoming', open: o, close: c, daysToOpen: Math.round((o - today) / DAY), label: cs[i].label };
        if (c < today && (!last || c > last)) last = c;
    }
    if (up) return up;
    if (last && (today - last) / DAY < 330) return { type: 'ended', lastClose: last };
    return null;
};
window.almajdFormatDate = function (dt) {
    var M = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
    return dt.getDate() + ' ' + M[dt.getMonth()] + ' ' + dt.getFullYear();
};
window.almajdDays = function (n) { return n === 1 ? 'يوم واحد' : n === 2 ? 'يومان' : (n >= 3 && n <= 10 ? n + ' أيام' : n + ' يوماً'); };
`;
write('assets/scholarship-pages.js', `// مُولَّد تلقائياً من scripts/build-scholarship-pages.js — لا تعدّله يدوياً\nwindow.SCHOLARSHIP_PAGES = ${JSON.stringify(map)};\nwindow.SCHOLARSHIP_PAGE_TITLES = ${JSON.stringify(titles)};\nwindow.SCHOLARSHIP_DATES = ${JSON.stringify(dates)};\n${STATUS_JS}`);

// 5) خريطة الموقع
const today = new Date().toISOString().slice(0, 10);
const guides = fs.readdirSync(path.join(ROOT, 'guides')).filter(f => f.endsWith('.html')).map(f => '/guides/' + f.replace(/\.html$/, '')).sort();
const urls = ['/', '/book/', '/readiness', '/privacy', ...guides, ...generated.map(p => '/scholarships/' + p.slug)];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>https://almajdedu.com${u === '/' ? '/' : u}</loc></url>`).join('\n')}\n</urlset>\n`);

console.log(`تم توليد ${generated.length} صفحة منحة، والخريطة فيها ${urls.length} رابط.`);
