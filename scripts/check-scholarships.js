#!/usr/bin/env node
// فحص دقة بيانات المنح — يشتغل أسبوعياً على GitHub Actions (أو يدوياً: node scripts/check-scholarships.js)
// ما بيغيّر أي معلومة لحاله؛ بيطلّع تقرير بالمشاكل اللي لازم تتراجع من المصدر الرسمي:
//   assets/scholarship-check.json  ← تقرأه لوحة التحكم (/panel)
//   reports/scholarship-check.md   ← نفس التقرير مقروء على GitHub
// خيارات: --no-links لتخطي فحص الروابط (بدون إنترنت)
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const write = (f, s) => { fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true }); fs.writeFileSync(path.join(ROOT, f), s); };
const NO_LINKS = process.argv.includes('--no-links');

// ---------- تحميل البيانات ----------
function loadScholarships() {
    const s = read('index.html');
    const start = s.indexOf('const scholarshipsData = [');
    let i = s.indexOf('[', start), depth = 0, j = i;
    for (; j < s.length; j++) { if (s[j] === '[') depth++; else if (s[j] === ']') { depth--; if (!depth) break; } }
    return Function('return ' + s.slice(i, j + 1))();
}
const all = loadScholarships();
const pagesData = JSON.parse(read('data/scholarship-pages.json'));
const pages = Object.fromEntries(pagesData.pages.map(p => [p.id, p]));
const guideLinks = pagesData.guideLinks || {};
const dates = fs.existsSync(path.join(ROOT, 'data/scholarship-dates.json')) ? JSON.parse(read('data/scholarship-dates.json')).cycles || {} : {};

const now = new Date();
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
const DAY = 864e5;
const d = s => { const p = s.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); };
const AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const fmt = dt => `${dt.getDate()} ${AR_MONTHS[dt.getMonth()]} ${dt.getFullYear()}`;

// يلقط "شهر سنة" من نص عربي (مثل: "فبراير 2027") ويرجع آخر يوم بهذاك الشهر
function monthYearsIn(text) {
    const out = [];
    const re = new RegExp(`(${AR_MONTHS.join('|')})\\s+(20\\d\\d)`, 'g');
    let m; while ((m = re.exec(text))) out.push({ text: m[0], end: new Date(+m[2], AR_MONTHS.indexOf(m[1]) + 1, 0) });
    return out;
}
// "أغسطس 2026" → عمر آخر تحقق بالأشهر
function monthsSince(text) {
    const m = monthYearsIn(text || '')[0]; if (!m) return null;
    return (today.getFullYear() - m.end.getFullYear()) * 12 + (today.getMonth() - m.end.getMonth());
}

// ---------- فحص الروابط ----------
async function checkLink(url) {
    if (!url) return { ok: false, status: 'لا يوجد رابط' };
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 20000);
    const opts = { redirect: 'follow', signal: ctrl.signal, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AlmajdLinkChecker/1.0; +https://almajdedu.com)', 'Accept-Language': 'en,ar' } };
    try {
        let r = await fetch(url, { ...opts, method: 'HEAD' });
        if (r.status === 405 || r.status === 403 || r.status === 400) r = await fetch(url, { ...opts, method: 'GET' });
        clearTimeout(t);
        if (r.status < 400) return { ok: true, status: r.status, finalUrl: r.url !== url ? r.url : undefined };
        if (r.status === 403 || r.status === 429) return { ok: true, blocked: true, status: r.status };
        return { ok: false, status: r.status };
    } catch (e) { clearTimeout(t); return { ok: false, status: e.name === 'AbortError' ? 'انتهت المهلة' : 'تعذّر الاتصال' }; }
}

// ---------- الفحوصات ----------
async function main() {
    const items = [];
    const links = NO_LINKS ? {} : Object.fromEntries(await Promise.all(all.map(async s => [s.id, await checkLink(s.link)])));

    for (const sch of all) {
        const issues = [];
        const add = (level, text) => issues.push({ level, text });
        const page = pages[sch.id];
        const cycles = dates[sch.id] || [];

        // 1) الرابط الرسمي
        if (!NO_LINKS) {
            const L = links[sch.id];
            const host = u => new URL(u).hostname.replace(/^www\./, '');
            if (!L.ok && (L.status === 404 || L.status === 'لا يوجد رابط')) add('error', `الرابط الرسمي غير موجود (${L.status}): ${sch.link} — ابحث عن الرابط الجديد`);
            else if (!L.ok) add('warn', `الرابط الرسمي ما رد على خوادم GitHub (${L.status}): ${sch.link} — كثير من المواقع الحكومية بتحجب الفحص الآلي أو بتكون مضغوطة؛ افتحه من متصفحك للتأكد`);
            else if (L.blocked) add('info', `الموقع الرسمي يمنع الفحص الآلي (${L.status}) — افتحه يدوياً للتأكد`);
            else if (L.finalUrl && host(L.finalUrl) !== host(sch.link)) add('warn', `الرابط الرسمي يحوّل لموقع آخر: ${L.finalUrl}`);
        }

        // 2) التواريخ الدقيقة
        let state = null;
        if (cycles.length) {
            const open = cycles.find(c => today >= d(c.open) && today <= d(c.close));
            const upcoming = cycles.filter(c => d(c.open) > today).sort((a, b) => d(a.open) - d(b.open))[0];
            for (const c of cycles) if (d(c.open) > d(c.close)) add('error', `تاريخ الفتح بعد تاريخ الإغلاق في «${c.label}»`);
            if (open) {
                const left = Math.round((d(open.close) - today) / DAY);
                state = `مفتوحة (تغلق ${fmt(d(open.close))})`;
                if (left <= 14) add('info', `تغلق خلال ${left} يوم — وقت مناسب لبوست تذكير`);
            } else if (upcoming) state = `تفتح ${fmt(d(upcoming.open))}`;
            else {
                const lastClose = cycles.map(c => d(c.close)).sort((a, b) => b - a)[0];
                const ago = Math.round((today - lastClose) / DAY);
                state = 'مغلقة — الدورة القادمة لم تُسجّل بعد';
                // متى تفتح الدورة الجديدة عادة؟ (أول openMonth بعد آخر إغلاق)
                let expected = null;
                if (sch.openMonth) { expected = new Date(lastClose.getFullYear(), sch.openMonth - 1, 1); if (expected <= lastClose) expected = new Date(lastClose.getFullYear() + 1, sch.openMonth - 1, 1); }
                if (ago > 330) add('error', `التواريخ قديمة جداً (آخر إغلاق ${fmt(lastClose)}) — الموقع رجع لحساب الأشهر. حدّث مواعيد الدورة الجديدة`);
                else if (expected && today >= new Date(expected - 21 * DAY)) add('warn', `الدورة الجديدة تفتح عادة في ${AR_MONTHS[expected.getMonth()]} ${expected.getFullYear()} — تحقق من الموقع الرسمي وأضف مواعيدها`);
                else if (expected) add('info', `مغلقة منذ ${fmt(lastClose)}، والدورة القادمة متوقعة حوالي ${AR_MONTHS[expected.getMonth()]} ${expected.getFullYear()}`);
                else add('warn', `آخر دورة أغلقت ${fmt(lastClose)} — أضف مواعيد الدورة الجديدة عند إعلانها`);
            }
        } else if (sch.statusType !== 'rolling') {
            add('info', 'بدون تواريخ دقيقة — الحالة تُحسب بالأشهر فقط');
        }

        // 3) اتساق بيانات الصفحة الرئيسية
        if (sch.statusType !== 'rolling' && !(sch.openMonth >= 1 && sch.openMonth <= 12 && sch.closeMonth >= 1 && sch.closeMonth <= 12))
            add('error', 'openMonth/closeMonth ناقصة أو غير صحيحة في index.html');
        if (cycles.length && sch.openMonth) {
            const months = new Set(); cycles.forEach(c => { let x = d(c.open); while (x <= d(c.close)) { months.add(x.getMonth() + 1); x = new Date(x.getFullYear(), x.getMonth() + 1, 1); } });
            if (!months.has(sch.openMonth) && !months.has(sch.closeMonth)) add('warn', `أشهر الصفحة الرئيسية (${AR_MONTHS[sch.openMonth - 1]}–${AR_MONTHS[sch.closeMonth - 1]}) لا تطابق التواريخ الدقيقة`);
        }
        const verifiedAge = monthsSince(sch.lastVerifiedDate);
        if (verifiedAge == null) add('warn', 'تاريخ آخر تحقق (lastVerifiedDate) غير موجود');
        else if (verifiedAge >= 6) add('warn', `آخر تحقق كان قبل ${verifiedAge} شهر (${sch.lastVerifiedDate}) — راجع المصدر الرسمي`);

        // 4) نص الصفحة: توقعات أو "الدورة القادمة" بتواريخ صارت ماضية
        if (page) {
            for (const [k, v] of page.timeline || []) {
                if (!/يُتوقع|يتوقع|القادمة|القادم/.test(k + ' ' + v)) continue;
                for (const my of monthYearsIn(v)) if (my.end < today) add('warn', `في الجدول الزمني: «${k}: ${my.text}» صار ماضياً — حدّث النص`);
            }
            if (!page.faq || page.faq.length < 2) add('info', 'الأسئلة الشائعة قليلة في صفحة المنحة');
            if (!page.sources || !page.sources.length) add('warn', 'لا يوجد ذكر للمصدر في صفحة المنحة');
        } else if (!guideLinks[sch.id]) add('warn', 'لا توجد صفحة كاملة ولا دليل لهذه المنحة');

        const rank = { error: 3, warn: 2, info: 1, ok: 0 };
        const level = issues.reduce((m, i) => rank[i.level] > rank[m] ? i.level : m, 'ok');
        items.push({ id: sch.id, title: sch.title, url: page ? `/scholarships/${page.slug}` : (guideLinks[sch.id] || '/'), state, level: level === 'ok' ? 'ok' : level, issues });
    }

    const order = { error: 0, warn: 1, info: 2, ok: 3 };
    items.sort((a, b) => order[a.level] - order[b.level] || a.id - b.id);
    const count = l => items.filter(i => i.level === l).length;
    const summary = { total: items.length, error: count('error'), warn: count('warn'), info: count('info'), ok: count('ok'), linksChecked: !NO_LINKS };
    const report = { generatedAt: now.toISOString(), summary, items };
    write('assets/scholarship-check.json', JSON.stringify(report, null, 1) + '\n');

    const icon = { error: '🔴', warn: '🟡', info: '🔵', ok: '🟢' };
    let md = `# تقرير فحص المنح\n\nآخر فحص: ${fmt(today)}${NO_LINKS ? ' (بدون فحص الروابط)' : ''}\n\n`;
    md += `| 🔴 أخطاء | 🟡 تحتاج مراجعة | 🔵 ملاحظات | 🟢 سليمة |\n|---|---|---|---|\n| ${summary.error} | ${summary.warn} | ${summary.info} | ${summary.ok} |\n\n`;
    for (const it of items.filter(i => i.level !== 'ok')) {
        md += `### ${icon[it.level]} ${it.title} (#${it.id})${it.state ? ` — ${it.state}` : ''}\n`;
        for (const is of it.issues) md += `- ${icon[is.level]} ${is.text}\n`;
        md += '\n';
    }
    write('reports/scholarship-check.md', md);
    if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
    console.log(`فحص ${summary.total} منحة: ${summary.error} أخطاء، ${summary.warn} تحتاج مراجعة، ${summary.info} ملاحظات، ${summary.ok} سليمة.`);
}

main().catch(e => { console.error(e); process.exit(1); });
