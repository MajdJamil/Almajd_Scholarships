// إحصائيات منصة المجد: عدّادات مجمّعة فقط (عدد الزيارات لكل يوم وصفحة ومصدر وجهاز).
// لا يُحفظ أي شيء يعرّف الزائر (لا IP، لا اسم، لا بريد)، ولا تُستخدم ملفات تعريف ارتباط.
(function () {
    try {
        if (typeof firebase === 'undefined' || !firebase.apps || !firebase.apps.length) return;
        if (navigator.webdriver) return; // تجاهل المتصفحات الآلية
        try { if (localStorage.getItem('almajd_owner_device') === '1') return; } catch (e) {} // جهاز مدير الموقع: لا تُحسب زياراته
        var host = location.hostname;
        if (host !== 'almajdedu.com' && host !== 'www.almajdedu.com') return; // لا نحسب التجارب المحلية

        var fs = firebase.firestore();
        var inc = firebase.firestore.FieldValue.increment(1);
        var date = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' }); // YYYY-MM-DD

        function hit(key) {
            key = String(key).replace(/[^a-zA-Z0-9؀-ۿ_~.-]/g, '-').slice(0, 100);
            fs.collection('siteStats').doc(date + '__' + key)
                .set({ count: inc, date: date, key: key }, { merge: true })
                .catch(function () {});
        }

        // الصفحة
        var path = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/') || '/';
        if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);
        hit('total');
        hit('page~' + (path === '/' ? 'home' : path.slice(1).replace(/\//g, '~')));

        // المصدر (فقط عند القدوم من خارج الموقع)
        var ref = document.referrer || '';
        var refHost = '';
        try { refHost = ref ? new URL(ref).hostname : ''; } catch (e) {}
        var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || /[?&]source=app/.test(location.search);
        if (!refHost || refHost.indexOf('almajdedu.com') === -1) {
            var src = 'direct';
            if (standalone) src = 'app';
            else if (/google\./.test(refHost)) src = 'google';
            else if (/instagram/.test(refHost)) src = 'instagram';
            else if (/facebook|fb\.|messenger/.test(refHost)) src = 'facebook';
            else if (/whatsapp|wa\.me/.test(refHost)) src = 'whatsapp';
            else if (/t\.me|telegram/.test(refHost)) src = 'telegram';
            else if (/bing\.|yahoo\.|duckduckgo|yandex/.test(refHost)) src = 'search-other';
            else if (refHost) src = 'other';
            hit('src~' + src);
        }

        // زائر فريد اليوم (يُحفظ تاريخ آخر زيارة في متصفح الزائر فقط)
        var seen = null;
        try { seen = localStorage.getItem('almajd_seen_day'); } catch (e) {}
        if (seen !== date) {
            hit('visitors');
            hit('dev~' + (/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'mobile' : 'desktop'));
            try {
                if (!localStorage.getItem('almajd_first_seen')) { hit('new-visitors'); localStorage.setItem('almajd_first_seen', date); }
                localStorage.setItem('almajd_seen_day', date);
            } catch (e) {}
        }
    } catch (e) {}
})();
