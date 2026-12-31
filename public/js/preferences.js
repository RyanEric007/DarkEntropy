const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

let saved = null;

try {
    saved = localStorage.getItem('darkentropy-motion-v8');
} catch {}

function apply(off) {
    root.classList.toggle('off', off);

    const btn = document.getElementById('fx');

    if (btn) {
        btn.hidden = false;
        btn.textContent = off ? 'Enable FX' : 'Pause FX';
        btn.setAttribute('aria-pressed', String(!off));
        btn.title = off ? 'Enable animation' : 'Pause animation';
    }
}

// Enable FX by default on desktop and mobile
apply(reduce.matches || saved === 'off');

document.addEventListener('DOMContentLoaded', () => {

    apply(root.classList.contains('off'));

    const btn = document.getElementById('fx');

    if (btn) {
        btn.onclick = () => {
            const off = !root.classList.contains('off');

            apply(off);

            saved = off ? 'off' : 'on';

            try {
                localStorage.setItem('darkentropy-motion-v8', saved);
            } catch {}
        };
    }

    reduce.addEventListener('change', e => {
        apply(e.matches || saved === 'off');
    });

});