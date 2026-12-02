// خريطة المنح الحية — تلوّن الدول حسب حالة التقديم اليوم (من نفس دالة getScholarshipStatus بالصفحة الرئيسية)
// بيانات الخريطة (assets/world-map.js) بتنحمّل بس لما يوصل الزائر للقسم، عشان ما تبطّئ الصفحة.
(function () {
    'use strict';
    var root = document.getElementById('live-map');
    if (!root) return;

    // اسم الدولة كما في scholarshipsData ← رمز ISO الرقمي
    var COUNTRY_ISO = {
        'تركيا': '792', 'هنغاريا': '348', 'المملكة المتحدة': '826', 'ألمانيا': '276', 'رومانيا': '642', 'سنغافورة': '702',
        'أستراليا': '036', 'فرنسا': '250', 'السويد': '752', 'الولايات المتحدة الأمريكية': '840', 'المملكة العربية السعودية': '682',
        'الإمارات العربية المتحدة': '784', 'الإمارات': '784', 'قطر': '634', 'الصين': '156', 'اليابان': '392', 'كوريا الجنوبية': '410',
        'تايوان': '158', 'نيوزيلندا': '554', 'كندا': '124', 'بروناي': '096', 'ماليزيا': '458', 'سويسرا': '756', 'إيطاليا': '380',
        'مصر': '818', 'لبنان': '422', 'هولندا': '528', 'روسيا': '643'
    };
    var NAMES = {
        '826': 'المملكة المتحدة', '840': 'الولايات المتحدة', '682': 'السعودية', '784': 'الإمارات', '410': 'كوريا الجنوبية',
        '040': 'النمسا', '056': 'بلجيكا', '100': 'بلغاريا', '191': 'كرواتيا', '196': 'قبرص', '203': 'التشيك', '208': 'الدنمارك',
        '233': 'إستونيا', '246': 'فنلندا', '300': 'اليونان', '372': 'أيرلندا', '428': 'لاتفيا', '440': 'ليتوانيا', '442': 'لوكسمبورغ',
        '616': 'بولندا', '620': 'البرتغال', '703': 'سلوفاكيا', '705': 'سلوفينيا', '724': 'إسبانيا'
    };
    Object.keys(COUNTRY_ISO).forEach(function (n) { if (!NAMES[COUNTRY_ISO[n]]) NAMES[COUNTRY_ISO[n]] = n; });
    // دول الاتحاد الأوروبي (لإيراسموس موندوس)
    var EU = ['040', '056', '100', '191', '196', '203', '208', '233', '246', '250', '276', '300', '348', '372', '380', '428', '440', '442', '528', '616', '620', '642', '703', '705', '724', '752'];
    var FLAGS = { '792': '🇹🇷', '348': '🇭🇺', '826': '🇬🇧', '276': '🇩🇪', '642': '🇷🇴', '702': '🇸🇬', '036': '🇦🇺', '250': '🇫🇷', '752': '🇸🇪', '840': '🇺🇸', '682': '🇸🇦', '784': '🇦🇪', '634': '🇶🇦', '156': '🇨🇳', '392': '🇯🇵', '410': '🇰🇷', '158': '🇹🇼', '554': '🇳🇿', '124': '🇨🇦', '096': '🇧🇳', '458': '🇲🇾', '756': '🇨🇭', '380': '🇮🇹', '818': '🇪🇬', '422': '🇱🇧', '528': '🇳🇱', '643': '🇷🇺' };

    var COLORS = { open: '#22c55e', rolling: '#38bdf8', soon: '#f59e0b', closed: '#f87171' };
    var RANK = { open: 4, rolling: 3, soon: 2, closed: 1 };
    var LABELS = { open: 'مفتوحة الآن', rolling: 'متاحة طوال السنة', soon: 'تفتح قريباً', closed: 'مغلقة حالياً' };

    function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

    // حالة المنحة للخريطة: مفتوحة / متاحة دائماً / تفتح قريباً (خلال 45 يوم أو الشهر الجاي) / مغلقة
    function statusOf(sch) {
        var st = getScholarshipStatus(sch), t = st.type;
        if (t === 'closed') {
            var ds = window.almajdDateStatus ? window.almajdDateStatus(sch.id) : null;
            if (ds && ds.type === 'upcoming' && ds.daysToOpen <= 45) t = 'soon';
            else if (!ds && sch.openMonth) { var next = new Date().getMonth() + 2; if (next > 12) next = 1; if (next === sch.openMonth) t = 'soon'; }
        }
        return { t: t, st: st };
    }

    var byIso = {}, intl = [], openCount = 0, soonCount = 0;
    function prepare() {
        scholarshipsData.forEach(function (sch) {
            var s = statusOf(sch); sch._map = s;
            if (s.t === 'open') openCount++; else if (s.t === 'soon') soonCount++;
            if (sch.country === 'دول الاتحاد الأوروبي') { EU.forEach(function (iso) { (byIso[iso] = byIso[iso] || []).push(sch); }); return; }
            var iso = COUNTRY_ISO[sch.country];
            if (iso) (byIso[iso] = byIso[iso] || []).push(sch); else intl.push(sch);
        });
    }
    function bestStatus(list) { var b = 'closed'; list.forEach(function (s) { if (RANK[s._map.t] > RANK[b]) b = s._map.t; }); return b; }
    function ownList(iso) { return (byIso[iso] || []).filter(function (s) { return s.country !== 'دول الاتحاد الأوروبي'; }); }

    var svg, view, target, selected = null, M;
    function render() {
        M = window.ALMAJD_MAP;
        var box = document.getElementById('map-svg');
        box.innerHTML = '<svg viewBox="0 0 ' + M.w + ' ' + M.h + '" class="w-full h-full block" role="img" aria-label="خريطة العالم ملونة حسب حالة المنح">' +
            '<style>.mp-land path{fill:#1b2748;stroke:#0b1330;stroke-width:.5;transition:fill .2s,opacity .2s}.mp-land path.has{cursor:pointer}.mp-land path.has:hover{opacity:1!important;filter:brightness(1.15)}' +
            '.mp-land path.sel{stroke:#E0A808;stroke-width:1.4}.mp-dot{cursor:pointer}.mp-pulse{transform-box:fill-box;transform-origin:center;animation:mpP 2s ease-out infinite}' +
            '@keyframes mpP{0%{transform:scale(1);opacity:.75}100%{transform:scale(2.8);opacity:0}}@media (prefers-reduced-motion:reduce){.mp-pulse{animation:none;opacity:0}}</style>' +
            '<g class="mp-land">' + M.paths + '</g><g class="mp-dots"></g></svg>';
        svg = box.querySelector('svg');
        svg.querySelectorAll('.mp-land path').forEach(function (p) {
            var iso = p.getAttribute('data-iso'), list = byIso[iso];
            if (!list) return;
            var own = ownList(iso).length > 0, b = bestStatus(list);
            p.classList.add('has');
            p.style.fill = COLORS[b];
            p.style.opacity = !own ? '.28' : (b === 'closed' ? '.38' : '.7');
            p.addEventListener('click', function () { select(iso); });
            var tt = document.createElementNS('http://www.w3.org/2000/svg', 'title');
            tt.textContent = (NAMES[iso] || '') + ' — ' + list.length + ' منحة'; p.appendChild(tt);
        });
        drawDots();
        view = M.regions.world.slice(); target = view.slice();
        drawDots();
        var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(drawDots, 150); });
    }
    function drawDots() {
        var g = svg.querySelector('.mp-dots'), vw = view ? view[2] : M.w, k = vw / M.w, html = '';
        var px = vw / Math.max(svg.clientWidth || 1, 1); // كم وحدة خريطة = بكسل واحد على الشاشة
        Object.keys(M.points).forEach(function (iso) {
            var list = ownList(iso); if (!list.length) return;
            var b = bestStatus(list), pt = M.points[iso], r = Math.min(11 * px, Math.max(6 * px, (4 + Math.min(list.length, 4)) * k)), sw = px * (selected === iso ? 2.5 : 1.2);
            if (b === 'open') html += '<circle class="mp-pulse" cx="' + pt[0] + '" cy="' + pt[1] + '" r="' + r + '" fill="' + COLORS.open + '" pointer-events="none"/>';
            html += '<circle class="mp-dot" data-iso="' + iso + '" tabindex="0" role="button" aria-label="' + esc(NAMES[iso]) + ': ' + list.length + ' منحة، ' + LABELS[b] +
                '" cx="' + pt[0] + '" cy="' + pt[1] + '" r="' + r + '" fill="' + COLORS[b] + '" stroke="' + (selected === iso ? '#E0A808' : '#fff') + '" stroke-width="' + sw + '"><title>' + esc(NAMES[iso]) + ' — ' + list.length + ' منحة</title></circle>';
        });
        g.innerHTML = html;
        g.querySelectorAll('.mp-dot').forEach(function (c) {
            var iso = c.getAttribute('data-iso');
            c.addEventListener('click', function () { select(iso); });
            c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(iso); } });
        });
    }

    // تكبير ناعم لمنطقة
    var anim;
    function zoomTo(name) {
        target = M.regions[name].slice();
        root.querySelectorAll('[data-region]').forEach(function (b) { var on = b.getAttribute('data-region') === name; b.classList.toggle('bg-gold-500', on); b.classList.toggle('text-navy-900', on); b.classList.toggle('bg-white/5', !on); b.setAttribute('aria-pressed', on); });
        cancelAnimationFrame(anim);
        var from = view.slice(), t0 = performance.now();
        (function step(now) {
            var p = Math.min(1, (now - t0) / 450), e = 1 - Math.pow(1 - p, 3);
            view = from.map(function (v, i) { return v + (target[i] - v) * e; });
            svg.setAttribute('viewBox', view.join(' '));
            if (p < 1) anim = requestAnimationFrame(step); else drawDots();
        })(t0);
    }

    function card(sch) {
        var s = sch._map, page = window.SCHOLARSHIP_PAGES && window.SCHOLARSHIP_PAGES[sch.id];
        var sub = s.st.extraText || (s.t === 'open' ? (sch.deadline || '') : '');
        var href = page ? esc(page) : '#';
        return '<a href="' + href + '" data-sch="' + sch.id + '" class="map-card block bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-4 transition">' +
            '<div class="flex items-start justify-between gap-3"><div class="font-bold text-sm leading-relaxed">' + esc(sch.title) + '</div>' +
            '<span class="shrink-0 w-2.5 h-2.5 mt-1.5 rounded-full" style="background:' + COLORS[s.t] + '"></span></div>' +
            '<div class="text-xs text-slate-300 mt-1.5">' + esc(s.st.label) + (sub ? ' · ' + esc(sub) : '') + '</div></a>';
    }
    function bindCards(el) {
        el.querySelectorAll('.map-card').forEach(function (a) {
            if (a.getAttribute('href') !== '#') return;
            a.addEventListener('click', function (e) {
                e.preventDefault();
                var sch = scholarshipsData.find(function (x) { return x.id === +a.getAttribute('data-sch'); });
                if (sch && typeof openScholarshipModal === 'function') openScholarshipModal(sch.id);
            });
        });
    }
    function sortList(list) { return list.slice().sort(function (a, b) { return RANK[b._map.t] - RANK[a._map.t] || getClosingUrgencyDays(a) - getClosingUrgencyDays(b); }); }

    function showDefault() {
        selected = null;
        svg && svg.querySelectorAll('.mp-land path.sel').forEach(function (p) { p.classList.remove('sel'); });
        if (svg) drawDots();
        var open = sortList(scholarshipsData.filter(function (s) { return s._map.t === 'open'; }));
        var panel = document.getElementById('map-panel');
        panel.innerHTML = '<div class="flex items-center justify-between gap-3 mb-4"><h3 class="font-black text-lg">🟢 المنح المفتوحة الآن <span class="text-slate-400 text-sm font-bold">(' + open.length + ')</span></h3>' +
            '<span class="text-xs text-slate-400">اضغط على أي دولة لتشوف منحها</span></div>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">' + open.map(function (s, i) { return i < 6 ? card(s) : card(s).replace('class="map-card', 'class="map-card map-more hidden sm:block'); }).join('') + '</div>' +
            (open.length > 6 ? '<button type="button" id="map-more" class="sm:hidden w-full mt-3 text-sm font-bold text-gold-400 border border-gold-500/30 rounded-xl py-2.5">عرض كل المنح المفتوحة (' + open.length + ')</button>' : '');
        var more = document.getElementById('map-more');
        if (more) more.addEventListener('click', function () { panel.querySelectorAll('.map-more').forEach(function (a) { a.classList.remove('hidden'); }); more.remove(); });
        bindCards(panel);
    }
    function select(iso) {
        selected = iso;
        svg.querySelectorAll('.mp-land path').forEach(function (p) { p.classList.toggle('sel', p.getAttribute('data-iso') === iso); });
        drawDots();
        var list = sortList(byIso[iso] || []), panel = document.getElementById('map-panel');
        panel.innerHTML = '<div class="flex items-center justify-between gap-3 mb-4"><h3 class="font-black text-lg">' + (FLAGS[iso] || '🌍') + ' ' + esc(NAMES[iso] || '') +
            ' <span class="text-slate-400 text-sm font-bold">(' + list.length + ' منحة)</span></h3>' +
            '<button type="button" id="map-back" class="text-xs font-bold text-gold-400 hover:text-gold-300">← كل المنح المفتوحة</button></div>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">' + list.map(card).join('') + '</div>';
        document.getElementById('map-back').addEventListener('click', showDefault);
        bindCards(panel);
        if (window.innerWidth < 1024) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function init() {
        prepare();
        var countries = Object.keys(byIso).filter(function (iso) { return ownList(iso).some(function (s) { return s._map.t === 'open'; }); }).length;
        document.getElementById('map-stats').innerHTML =
            '<span class="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-2"><span class="w-2.5 h-2.5 rounded-full" style="background:' + COLORS.open + '"></span><b>' + openCount + '</b> منحة مفتوحة الآن' + (countries ? ' في <b>' + countries + '</b> دولة' : '') + '</span>' +
            '<span class="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-2"><span class="w-2.5 h-2.5 rounded-full" style="background:' + COLORS.soon + '"></span><b>' + soonCount + '</b> تفتح قريباً</span>';
        var chips = document.getElementById('map-intl');
        chips.innerHTML = intl.length ? '<div class="text-xs text-slate-400 font-bold mb-2">🌐 منح دولية لعدة دول:</div><div class="flex flex-wrap gap-2">' +
            intl.map(function (s) { var p = window.SCHOLARSHIP_PAGES && window.SCHOLARSHIP_PAGES[s.id]; return '<a href="' + (p ? esc(p) : '#') + '" data-sch="' + s.id + '" class="map-card inline-flex items-center gap-2 text-xs font-bold bg-white/5 hover:bg-white/10 border border-white/10 rounded-full px-3 py-1.5"><span class="w-2 h-2 rounded-full" style="background:' + COLORS[s._map.t] + '"></span>' + esc(s.title.replace(/\s*\(.*\)\s*/, '')) + '</a>'; }).join('') + '</div>' : '';
        bindCards(chips);
        showDefault();
        root.querySelectorAll('[data-region]').forEach(function (b) { b.addEventListener('click', function () { if (M) zoomTo(b.getAttribute('data-region')); }); });
        var s = document.createElement('script');
        s.src = '/assets/world-map.js'; s.async = true;
        s.onload = function () { render(); };
        s.onerror = function () { document.getElementById('map-svg').innerHTML = '<div class="h-full flex items-center justify-center text-slate-400 text-sm">تعذّر تحميل الخريطة، حدّث الصفحة.</div>'; };
        document.head.appendChild(s);
    }

    function start() {
        if (typeof scholarshipsData === 'undefined' || typeof getScholarshipStatus !== 'function') return;
        if ('IntersectionObserver' in window) {
            var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); init(); } }, { rootMargin: '400px' });
            io.observe(root);
        } else init();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
