// First-arrival layout prototype. The existing studio renderer supplies portraits.
const canvas = document.getElementById('world');
const ctx = canvas.getContext('2d');
const player = { x: 240, y: 220 };
const neighbor = { x: 310, y: 154 };
const keys = new Set();
let greeted = false;
const maple = { ...defaults, species: 'Rabbit', fur: 0, clothes: 'Garden dress', cloth: 0, hat: 'Flower crown', accessory: 'None', expression: 'Happy' };
try { greeted = localStorage.getItem('togetherwood.arrival.greeted') === 'true'; } catch {}
$('playerName').textContent = state.name || 'Villager';
$('avatar').innerHTML = renderAvatar(state, 'face');
$('portrait').innerHTML = renderAvatar(maple, 'face');
function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
}
function tree(x, y) {
    rect(x + 13, y + 27, 8, 18, '#9c7958');
    rect(x + 5, y + 7, 27, 26, '#708e58');
    rect(x, y + 13, 36, 16, '#708e58');
    rect(x + 8, y + 2, 22, 24, '#9fb979');
    rect(x + 3, y + 12, 25, 14, '#a9c386');
}
function house(x, y) {
    rect(x + 7, y + 25, 63, 48, '#e9cfaa');
    for (let i = 0; i < 24; i++) rect(x + i, y + 24 - i, 77 - i * 2, 1, '#a56f58');
    rect(x + 34, y + 45, 15, 28, '#9a775f');
    rect(x + 15, y + 38, 12, 13, '#c1dee1');
    rect(x + 55, y + 38, 8, 13, '#c1dee1');
    rect(x + 11, y + 72, 56, 3, '#c5aa81');
}
// Convert the saved avatar into a low-resolution transparent sprite.
function spriteFor(profile) {
    const img = new Image();
    const url = URL.createObjectURL(new Blob([renderAvatar(profile)], { type: 'image/svg+xml' }));
    img.onload = () => URL.revokeObjectURL(url);
    img.src = url;
    return img;
}
const sprite = spriteFor(state);
const npc = spriteFor(maple);
function drawSprite(img, p) {
    rect(p.x - 10, p.y - 2, 20, 3, '#839668');
    if (img.complete && img.naturalWidth) ctx.drawImage(img, Math.round(p.x - 15), Math.round(p.y - 40), 30, 40);
}
function drawWorld() {
    rect(0, 0, 480, 300, '#b4cb8c');
    for (let i = 0; i < 120; i++) {
        const x = (i * 67 + 23) % 480, y = (i * 43 + 19) % 300;
        rect(x, y, 3, 2, i % 3 ? '#a5bf80' : '#d9dda1');
        if (i % 9 === 0) { rect(x, y, 3, 3, '#fff1d4'); rect(x + 1, y + 1, 1, 1, '#dfb76a'); }
    }
    rect(213, 0, 54, 300, '#e7d5ac');
    rect(65, 140, 350, 38, '#e7d5ac');
    house(90, 45); house(300, 44);
    for (const [x, y] of [[22, 28], [48, 85], [400, 24], [425, 95], [32, 215], [398, 223], [150, 235]]) tree(x, y);
    rect(25, 140, 43, 48, '#8cc5cc'); rect(29, 144, 35, 40, '#a6d6d9');
    rect(35, 155, 15, 2, '#d7ece5'); rect(48, 172, 10, 2, '#d7ece5');
    ctx.imageSmoothingEnabled = false;
    for (const item of [{img: sprite, p: player}, {img: npc, p: neighbor}].sort((a,b) => a.p.y - b.p.y)) drawSprite(item.img, item.p);
    ctx.fillStyle = '#60483e'; ctx.font = '8px monospace'; ctx.textAlign = 'center'; ctx.fillText('Maple', neighbor.x, neighbor.y - 42);
}
const near = () => Math.hypot(player.x - neighbor.x, player.y - neighbor.y) < 44;
function interact() {
    if (!$('dialogue').hidden || $('menu').open) return;
    if (!near()) { $('hint').textContent = 'Move closer to Maple to talk.'; return; }
    keys.clear();
    $('speech').textContent = `Hello, ${state.name || 'friend'}! Take your time exploring. This little village is yours to discover.`;
    $('dialogue').hidden = false;
}
$('interact').onclick = interact;
$('close').onclick = () => {
    $('dialogue').hidden = true;
    greeted = true;
    try { localStorage.setItem('togetherwood.arrival.greeted', 'true'); } catch {}
    updateQuest();
};
function updateQuest() {
    $('quest').textContent = greeted ? 'Explore the village' : 'Meet your neighbor';
    $('hint').textContent = greeted ? 'Welcome home! More activities are coming.' : 'Walk toward Maple and say hello.';
}
function showMenu(title, message) {
    keys.clear(); $('menuTitle').textContent = title; $('menuText').textContent = message; $('menu').showModal();
}
$('bag').onclick = () => showMenu('Your bag', 'Your bag is empty. Collectible items are not implemented yet.');
$('journal').onclick = () => showMenu('Journal', greeted ? '✓ Meet Maple — completed.' : 'Meet Maple, your village guide.');
const mapping = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', a: 'left', s: 'down', d: 'right' };
window.addEventListener('keydown', e => {
    const dir = mapping[e.key] || mapping[e.key.toLowerCase()];
    if (dir) { e.preventDefault(); keys.add(dir); }
    if (e.key.toLowerCase() === 'e' || e.code === 'Space') { if (e.target.tagName !== 'BUTTON') { e.preventDefault(); if (!e.repeat) interact(); } }
});
window.addEventListener('keyup', e => keys.delete(mapping[e.key] || mapping[e.key.toLowerCase()]));
window.addEventListener('blur', () => keys.clear());
document.querySelectorAll('[data-dir]').forEach(button => {
    button.onpointerdown = e => { button.setPointerCapture(e.pointerId); keys.add(button.dataset.dir); };
    button.onpointerup = button.onpointercancel = button.onlostpointercapture = () => keys.delete(button.dataset.dir);
});
let last = performance.now();
function frame(now) {
    const dt = Math.min((now - last) / 1000, .05); last = now;
    if ($('dialogue').hidden && !$('menu').open) {
        const dx = Number(keys.has('right')) - Number(keys.has('left'));
        const dy = Number(keys.has('down')) - Number(keys.has('up'));
        const scale = 70 * dt / (Math.hypot(dx, dy) || 1);
        player.x = Math.max(18, Math.min(462, player.x + dx * scale));
        player.y = Math.max(42, Math.min(290, player.y + dy * scale));
    }
    drawWorld(); $('interact').style.opacity = near() ? '1' : '.65'; requestAnimationFrame(frame);
}
updateQuest(); requestAnimationFrame(frame);
