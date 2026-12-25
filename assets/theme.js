// زر تبديل الوضع الغامق/الفاتح. الوضع نفسه بينضبط قبل أول رسم من السكربت الصغير داخل <head> (scripts/apply-theme.js).
(function () {
    var KEY = 'almajd-theme', root = document.documentElement;
    var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
    var buttons = [];

    function stored() { try { var t = localStorage.getItem(KEY); return t === 'light' || t === 'dark' ? t : null; } catch (e) { return null; } }
    function current() { return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }

    function paint() {
        var light = current() === 'light';
        var en = root.lang === 'en';
        var label = light ? (en ? 'Switch to dark mode' : 'التبديل للوضع الغامق') : (en ? 'Switch to light mode' : 'التبديل للوضع الفاتح');
        buttons.forEach(function (b) { b.textContent = light ? '🌙' : '☀️'; b.setAttribute('aria-label', label); b.title = label; });
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', light ? '#FFFFFF' : '#150B33');
    }

    var timer;
    function apply(theme) {
        root.classList.add('theme-anim');
        root.setAttribute('data-theme', theme);
        clearTimeout(timer);
        timer = setTimeout(function () { root.classList.remove('theme-anim'); }, 350);
        paint();
    }

    function make() {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'theme-toggle';
        b.addEventListener('click', function () {
            var next = current() === 'light' ? 'dark' : 'light';
            try { localStorage.setItem(KEY, next); } catch (e) {}
            apply(next);
        });
        buttons.push(b);
        return b;
    }

    // زر واحد بالشريط العلوي، ظاهر على كل المقاسات (قبل زر القائمة على الجوال)
    var menu = document.getElementById('menu-btn');
    var bar = menu ? menu.parentNode : document.querySelector('header .flex.items-center.justify-between');
    if (bar) {
        var wrap = document.createElement('div');
        wrap.className = 'flex items-center gap-2';
        wrap.appendChild(make());
        if (menu) { bar.insertBefore(wrap, menu); wrap.appendChild(menu); } else bar.appendChild(wrap);
    } else {
        var fixed = make();
        fixed.style.cssText = 'position:fixed;bottom:1rem;inset-inline-end:1rem;z-index:60';
        document.body.appendChild(fixed);
    }
    paint();

    // ما دام الزائر ما اختار بنفسه، منتبع إعداد الجهاز
    if (media && media.addEventListener) media.addEventListener('change', function (e) { if (!stored()) apply(e.matches ? 'light' : 'dark'); });
    window.addEventListener('storage', function (e) { if (e.key === KEY && stored()) apply(stored()); });
})();
