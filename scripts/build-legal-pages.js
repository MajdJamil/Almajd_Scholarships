// يولّد صفحتي /privacy و /delete-account (مطلوبتان لنشر التطبيق على Google Play) من قالب الأدلة.
// التشغيل: node scripts/build-legal-pages.js
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const tpl = read('guides/romanian-government-scholarship.html');
const headTpl = tpl.slice(0, tpl.indexOf('<meta charset="UTF-8">'));
const tailHead = (() => { const h = tpl.slice(0, tpl.indexOf('</head>')); return h.slice(h.indexOf('    <link rel="preconnect" href="https://fonts.googleapis.com">')); })();
const bodyHeader = tpl.slice(tpl.indexOf('<body'), tpl.indexOf('    <main class="flex-grow">')).replace('border-b-2 border-gold-500 text-gold-400">أسرار القبول', 'border-b-2 border-transparent">أسرار القبول');
const footer = tpl.slice(tpl.indexOf('    <footer')).replace(/<script>recordArticleView\([^)]*\);<\/script>\n/, '');
const EMAIL = 'almajd.admissions@gmail.com';
const sec = (t, body) => `<section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm"><h2 class="text-xl font-black text-navy-900 mb-3">${t}</h2><div class="text-slate-700 leading-loose space-y-3 text-[15px]">${body}</div></section>`;

function page(slug, title, desc, h1, sub, sections) {
    return `${headTpl}<meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title} | منصة المجد التعليمية</title>
    <meta name="description" content="${desc}">
    <link rel="canonical" href="https://almajdedu.com/${slug}">
${tailHead}</head>
${bodyHeader}    <main class="flex-grow">
        <div class="hero-gradient text-white py-14"><div class="max-w-3xl mx-auto px-4"><span class="inline-block text-xs font-bold bg-white/10 border border-gold-500/40 text-gold-400 rounded-full px-4 py-1.5 mb-4">صفحة قانونية</span>
            <h1 class="text-3xl sm:text-4xl font-black">${h1}</h1><p class="text-slate-300 mt-3">${sub}</p></div></div>
        <div class="max-w-3xl mx-auto px-4 py-10 space-y-5">
${sections.join('\n')}
        </div>
    </main>
${footer}`;
}

const privacy = page('privacy', 'سياسة الخصوصية', 'سياسة الخصوصية لموقع وتطبيق منصة المجد التعليمية: البيانات التي نجمعها، كيف نستخدمها، الإعلانات، وحقوقك في تعديل بياناتك أو حذف حسابك.',
    'سياسة الخصوصية', 'تنطبق على موقع almajdedu.com وتطبيق «منصة المجد» على Google Play · آخر تحديث: ديسمبر 2026', [
    sec('مقدمة', '<p>منصة المجد التعليمية تحترم خصوصية مستخدميها. توضح هذه السياسة نوع البيانات التي نجمعها عبر الموقع وتطبيق أندرويد، وكيف نستخدمها ونحميها. تطبيق أندرويد يعرض نفس محتوى الموقع، فتنطبق عليه هذه السياسة نفسها.</p>'),
    sec('البيانات التي نجمعها', '<ul class="list-disc pr-5 space-y-2"><li><b>عند إنشاء حساب:</b> الاسم الكامل والبريد الإلكتروني وكلمة المرور (مخزّنة مشفّرة عبر خدمة المصادقة، ولا نطّلع عليها كنص صريح).</li><li><b>عند تعبئة الملف الأكاديمي:</b> المعدل الدراسي والدرجة المستهدفة ومستوى اللغة الإنجليزية ورقم الهاتف.</li><li><b>عند حجز استشارة:</b> التفاصيل التي تُدخلها في النموذج.</li><li><b>إحصاءات زيارات مجهولة:</b> عدد الزيارات، والصفحات الأكثر زيارة، ونوع الجهاز، ومصدر الزيارة، بشكل مجمّع ودون أي بيانات تعرّف بشخصك.</li></ul>'),
    sec('كيف نستخدم بياناتك', '<p>لتشغيل حسابك ولوحة تحكمك الشخصية، ولمطابقتك مع المنح المناسبة عبر أدوات الموقع، وللتواصل معك بخصوص طلبات الاستشارة التي تقدّمها، ولتحسين الموقع من خلال الإحصاءات المجهولة.</p>'),
    sec('أين تُخزَّن بياناتك', '<p>تُخزَّن بيانات حسابك وملفك الأكاديمي عبر خدمات Firebase التابعة لشركة Google (Authentication وFirestore)، وتُنقل عبر اتصال مشفّر (HTTPS). <b>لا نبيع بياناتك لأي جهة خارجية.</b></p>'),
    sec('الإعلانات وملفات تعريف الارتباط', '<p>يعرض الموقع والتطبيق إعلانات عبر Google AdSense. تستخدم Google وشركاؤها ملفات تعريف الارتباط (Cookies) لعرض إعلانات بناءً على زياراتك السابقة لهذا الموقع أو لمواقع أخرى. يمكنك إيقاف الإعلانات المخصّصة من <a class="text-gold-700 font-bold underline" href="https://adssettings.google.com" target="_blank" rel="noopener">إعدادات الإعلانات في Google</a>، ولمعرفة المزيد اطّلع على <a class="text-gold-700 font-bold underline" href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">كيف تستخدم Google البيانات</a>.</p><p>نستخدم أيضاً التخزين المحلي بالمتصفح (localStorage) لحفظ قائمة منحك المفضلة إن لم تكن مسجلاً دخولك.</p>'),
    sec('الروابط الخارجية', '<p>يحتوي الموقع على روابط لمواقع المنح الرسمية ولقنوات واتساب وتيليجرام وانستقرام. عند استخدامها فأنت تخضع لسياسات الخصوصية الخاصة بتلك الجهات.</p>'),
    sec('الأطفال', '<p>خدماتنا موجّهة لطلاب المرحلة الثانوية والجامعية الراغبين بالدراسة في الخارج، وليست موجّهة للأطفال دون 13 عاماً، ولا نجمع بياناتهم عن قصد.</p>'),
    sec('حقوقك وحذف الحساب', `<p>يحق لك طلب تعديل بياناتك أو <b>حذف حسابك وكل بياناتك بالكامل</b> في أي وقت. التفاصيل في صفحة <a class="text-gold-700 font-bold underline" href="/delete-account">حذف الحساب والبيانات</a>.</p>`),
    sec('تحديثات السياسة والتواصل', `<p>قد نحدّث هذه السياسة من حين لآخر، وسننشر أي تعديل جوهري على هذه الصفحة. للتواصل بخصوص الخصوصية: <a class="text-gold-700 font-bold" href="mailto:${EMAIL}">${EMAIL}</a></p>`)
]);

const del = page('delete-account', 'حذف الحساب والبيانات', 'كيف تطلب حذف حسابك وكل بياناتك من منصة المجد التعليمية (الموقع وتطبيق أندرويد).',
    'حذف الحساب والبيانات', 'منصة المجد التعليمية — الموقع وتطبيق أندرويد «منصة المجد»', [
    sec('كيف تطلب حذف حسابك', `<ol class="list-decimal pr-5 space-y-2"><li>أرسل رسالة إلى <a class="text-gold-700 font-bold" href="mailto:${EMAIL}?subject=${encodeURIComponent('طلب حذف حساب')}">${EMAIL}</a> بعنوان <b>«طلب حذف حساب»</b>.</li><li>أرسلها من <b>نفس البريد الإلكتروني المسجّل في حسابك</b> حتى نتأكد أنك صاحب الحساب.</li><li>سنؤكد لك الحذف خلال <b>7 أيام</b> كحد أقصى.</li></ol>`),
    sec('ما الذي يُحذف', '<ul class="list-disc pr-5 space-y-2"><li>حسابك (الاسم والبريد الإلكتروني وكلمة المرور).</li><li>ملفك الأكاديمي (المعدل والدرجة المستهدفة ومستوى اللغة ورقم الهاتف).</li><li>قائمة المنح المفضلة وطلبات الاستشارة المرتبطة بحسابك.</li></ul>'),
    sec('ما الذي قد يبقى', '<p>إحصاءات الزيارات المجهولة والمجمّعة (مثل عدد زيارات الصفحات) لا ترتبط بشخصك ولا يمكن ربطها بحسابك، لذلك تبقى. ولا نحتفظ بأي بيانات شخصية بعد الحذف إلا إذا ألزمنا القانون بذلك.</p>'),
    sec('حذف جزء من بياناتك فقط', `<p>إذا أردت حذف بيانات معينة دون حذف الحساب (مثل رقم الهاتف أو الملف الأكاديمي)، اذكر ذلك في رسالتك إلى ${EMAIL}.</p>`)
]);

fs.writeFileSync(path.join(ROOT, 'privacy.html'), privacy);
fs.writeFileSync(path.join(ROOT, 'delete-account.html'), del);
console.log('privacy.html و delete-account.html جاهزين');
