const art = document.querySelector('#art'), animate = document.querySelector('#animate');
let enabled = !matchMedia('(prefers-reduced-motion: reduce)').matches;
try {
    const saved = localStorage.getItem('togetherwood.home.motion');
    if (saved !== null)
        enabled = saved === 'true';
}
catch { }
function update() { animate.checked = enabled; if (enabled)
    art.play().catch(() => { });
else
    art.pause(); }
animate.onchange = () => { enabled = animate.checked; try {
    localStorage.setItem('togetherwood.home.motion', String(enabled));
}
catch { } update(); };
document.querySelector('#settings').onclick = () => document.querySelector('#prefs').showModal();
document.querySelector('#play').onclick = () => { let saved; try {
    saved = JSON.parse(localStorage.getItem('togetherwood.studio.v1'));
}
catch { } if (!saved)
    location.href = '../index.html';
else
    document.querySelector('#next').showModal(); };
update();
