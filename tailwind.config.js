// ألوان تتبع الوضع الغامق/الفاتح — القيم في assets/theme.css
const v = n => `rgb(var(--t-${n}) / <alpha-value>)`;
const gold = { 700: v('gold'), 600: v('gold'), 500: v('gold'), 400: v('gold'), 300: v('gold-hi') };
const themedText = {
    white: v('ink'), black: '#000',
    navy: { 900: v('ink'), 800: v('ink'), 700: v('ink-2') },
    slate: { 100: v('ink'), 200: v('ink-2'), 300: v('ink-3'), 400: v('ink-4'), 500: v('ink-4'), 600: v('ink-3'), 700: v('ink-2'), 800: v('ink') },
    gold,
    brandGreen: { 600: v('green'), 500: v('green'), 400: v('green'), 100: v('green') },
    red: { 400: v('red'), 500: v('red'), 600: v('red'), 700: v('red') },
    amber: { 400: v('amber'), 600: v('amber'), 700: v('amber'), 800: v('amber') },
    sky: { 700: v('sky') }, blue: { 700: v('blue') }, indigo: { 700: v('violet') }, purple: { 700: v('violet') }, violet: { 700: v('violet') }, yellow: { 700: v('yellow') },
    rose: { 700: v('rose') }, pink: { 700: v('rose') }, fuchsia: { 700: v('fuchsia') }, cyan: { 700: v('cyan') }, teal: { 700: v('teal') }, lime: { 700: v('lime') }, orange: { 700: v('orange') }
};
const themedBg = {
    white: v('card'), slateLight: v('bg'),
    slate: { 50: v('soft'), 100: v('soft-2'), 200: v('soft-3') },
    navy: { 900: v('band'), 800: v('band-2'), 700: v('band-3') }
};
const themedBorder = { slate: { 100: v('line'), 200: v('line'), 300: v('line-2'), 700: v('line-2'), 800: v('line') }, navy: { 800: v('line') } };

/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./index.html",
        "./panel.html",
        "./readiness.html",
        "./privacy.html",
        "./delete-account.html",
        "./guides/*.html",
        "./scholarships/*.html",
        "./assets/*.js"
    ],
    theme: {
        extend: {
            colors: {
                navy: { 900: '#150B33', 800: '#241454', 700: '#3A1E82', 600: '#4828B0' },
                gold: { 700: '#8A6500', 600: '#C08F06', 500: '#E0A808', 400: '#EDC04D', 300: '#F5D889' },
                brandGreen: { 600: '#007A46', 500: '#00D078', 400: '#33DB94', 100: '#D9FBEB' },
                slateLight: '#F8FAFC'
            },
            textColor: themedText,
            backgroundColor: themedBg,
            borderColor: themedBorder,
            fontFamily: { cairo: ['Cairo', 'sans-serif'] },
            animation: {
                'marquee': 'marquee 25s linear infinite',
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
            },
            keyframes: {
                marquee: {
                    '0%': { transform: 'translateX(0%)' },
                    '100%': { transform: 'translateX(100%)' },
                }
            }
        }
    },
    plugins: []
}
