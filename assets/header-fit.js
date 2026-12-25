// الشريط العلوي: بيقيس العرض الفعلي اللي بيحتاجه المحتوى وبيختار أوسع شكل بيساع بدون ما ينضغط أو ينكسر سطر.
// يُضمَّن بعد </header> من scripts/apply-theme.js. التنسيقات المقابلة (.hdr-*) بآخر assets/theme.css.
(function () {
    var header = document.querySelector('header'), nav = header && header.querySelector('nav'), menu = document.getElementById('menu-btn');
    if (!nav || !menu) return;
    var row = nav.parentElement, brand = row.firstElementChild, actions = nav.nextElementSibling;
    var suffix = brand.querySelector('.tracking-wide > span');
    if (suffix) suffix.classList.add('hdr-suffix');
    var icon = actions.querySelector('.fa-calendar-check');
    if (icon) icon.parentElement.classList.add('hdr-book');
    row.classList.add('hdr-row');
    actions.classList.add('hdr-actions');
    header.classList.add('hdr-fit');

    // من الأوسع للأضيق: القائمة كاملة ← مضغوطة ← مع اسم قصير ← زر ☰ (باسم كامل ← قصير ← الشعار لحاله)
    var LEVELS = [['hdr-nav'], ['hdr-nav', 'hdr-compact'], ['hdr-nav', 'hdr-compact', 'hdr-short'],
        [], ['hdr-compact'], ['hdr-compact', 'hdr-short'], ['hdr-compact', 'hdr-icon']];
    var ALL = ['hdr-nav', 'hdr-compact', 'hdr-short', 'hdr-icon'];

    function fits() {
        var need = 0, n = 0;
        Array.prototype.forEach.call(row.children, function (el) { if (el.offsetWidth) { need += el.offsetWidth; n++; } });
        var cs = getComputedStyle(row);
        return need + (n - 1) * 12 <= row.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    }
    function fit() {
        for (var i = 0; i < LEVELS.length; i++) {
            ALL.forEach(function (c) { header.classList.toggle(c, LEVELS[i].indexOf(c) > -1); });
            if (fits()) return;
        }
    }
    var queued = false;
    function queue() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; fit(); }); }

    fit();
    window.addEventListener('resize', queue);
    window.addEventListener('load', queue);
    if (document.fonts) { document.fonts.ready.then(queue); if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', queue); }
    // اسم المستخدم بعد تسجيل الدخول بيغيّر عرض الأزرار
    new MutationObserver(queue).observe(actions, { childList: true, subtree: true, characterData: true });
})();
