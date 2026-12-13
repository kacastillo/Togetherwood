$('tabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) {
    tab = b.dataset.tab;
    zoomed = tab === "Face";
    $('panel').scrollTop = 0;
    draw();
} };
$('panel').onclick = e => { const b = e.target.closest('[data-key]'); if (b) {
    let k = b.dataset.key, v = b.dataset.value;
    if (k === 'hairColor') {
        history.push({ ...state });
        future = [];
        state.hairColor = Number(v);
        state.customHair = null;
        draw();
    }
    else if (k === 'cloth') {
        history.push({ ...state });
        future = [];
        state.cloth = Number(v);
        state.customCloth = null;
        draw();
    }
    else if (k === 'eyeColorLeft') {
        history.push({ ...state });
        future = [];
        state.eyeColorLeft = Number(v);
        state.customEyeLeft = null;
        if (state.matchEyes) {
            state.eyeColorRight = Number(v);
            state.customEyeRight = null;
        }
        draw();
    }
    else if (k === 'eyeColorRight') {
        history.push({ ...state });
        future = [];
        state.eyeColorRight = Number(v);
        state.customEyeRight = null;
        draw();
    }
    else
        patch(k, typeof state[k] === 'number' ? Number(v) : v);
} };
let drag = null, colorBefore = null;
$('panel').addEventListener('pointerdown', e => { if (e.target.dataset.range)
    drag = { ...state }; });
$('panel').oninput = e => { const color = e.target.dataset.color; if (color) {
    if (!colorBefore)
        colorBefore = { ...state };
    if (['topColor','lowerColor','sleeveColor'].includes(color)) state.clothes='Mix & match';
    if (color === 'customEyeLeft' && state.matchEyes) {
        state.customEyeLeft = e.target.value;
        state.customEyeRight = e.target.value;
    }
    else {
        state[color] = e.target.value;
    }
    e.target.parentElement.style.setProperty('--chosen', e.target.value);
    $('panel').querySelector(`[data-hex="${color}"]`).textContent = e.target.value;
    drawPreview();
    return;
} let k = e.target.dataset.range; if (k) {
    if (!drag)
        drag = { ...state };
    state[k] = Number(e.target.value);
    $(k + 'Out').textContent = state[k] + '%';
    drawPreview();
} };
$('panel').onchange = e => { if (e.target.dataset.color) {
    if (colorBefore) {
        history.push(colorBefore);
        future = [];
        colorBefore = null;
    }
    else {
        history.push({ ...state });
        state[e.target.dataset.color] = e.target.value;
        future = [];
    }
    if (e.target.dataset.color === 'customEyeLeft' && state.matchEyes) {
        state.customEyeRight = state.customEyeLeft;
    }
    draw();
    return;
} let k = e.target.dataset.range; if (k) {
    if (drag) {
        history.push(drag);
        drag = null;
        future = [];
    }
    draw();
} if (e.target.dataset.check) {
    if (e.target.dataset.check === 'matchEyes' && e.target.checked) {
        history.push({ ...state });
        future = [];
        state.matchEyes = true;
        state.eyeColorRight = state.eyeColorLeft;
        state.customEyeRight = state.customEyeLeft;
        draw();
    }
    else
        patch(e.target.dataset.check, e.target.checked);
} };
$('name').onchange = e => patch('name', e.target.value.trim());
$('name').oninput = e => { $('speaker').textContent = e.target.value || 'Your villager'; };
$('zoom').onclick = () => { zoomed = !zoomed; drawPreview(); };
$('expression').onclick = () => patch('expression', expr[(expr.indexOf(state.expression) + 1) % expr.length]);
$('dialogueBtn').onclick = () => { $('dialogue').classList.add('open'); drawPreview(); };
$('closeDialogue').onclick = () => $('dialogue').classList.remove('open');
$('undo').onclick = () => { if (history.length) {
    future.push({ ...state });
    state = history.pop();
    draw();
} };
$('redo').onclick = () => { if (future.length) {
    history.push({ ...state });
    state = future.pop();
    draw();
} };
$('reset').onclick = () => { history.push({ ...state }); future = []; state = { ...defaults }; draw(); };
$('random').onclick = () => { history.push({ ...state }); future = []; const pick = a => a[Math.floor(Math.random() * a.length)]; const match = Math.random() > .35; const left = Math.floor(Math.random() * C.eye.length), right = match ? left : Math.floor(Math.random() * C.eye.length); state = { ...state, species: pick(species), height: Math.round(Math.random() * 100), build: Math.round(Math.random() * 100), hair: pick(hair), frontHair: pick(frontStyles), addOnHair: pick(hairAddOns), customHair: null, ombre: false, hairColor: Math.floor(Math.random() * C.hair.length), skin: Math.floor(Math.random() * C.skin.length), fur: Math.floor(Math.random() * C.fur.length), eyes: pick(eyes), matchEyes: match, eyeColorLeft: left, eyeColorRight: right, customEyeLeft: null, customEyeRight: null, nose: pick(noses), mouth: pick(mouths), clothes: pick(clothes.filter(v=>Wardrobe.required(v)<=Wardrobe.access())), cloth: Math.floor(Math.random() * C.cloth.length), customCloth: null, hat: pick(hats), accessory: pick(accessories) }; draw(); };
// Character slots store appearances only; village progress remains shared.
const slotKey = 'togetherwood.character-slots.v1';
const activeKey = 'togetherwood.studio.v1';
const selectedKey = 'togetherwood.character-slot-selected.v1';
let slots = [];
let selectedSlot = 0;
try {
    const stored = JSON.parse(localStorage.getItem(slotKey) || '[]');
    if (Array.isArray(stored)) slots = stored.slice(0, 8);
    selectedSlot = Math.max(0, Math.min(7, Number(localStorage.getItem(selectedKey)) || 0));
    if (!slots[selectedSlot] && localStorage.getItem(activeKey)) slots[selectedSlot] = {...state};
} catch {}
function refreshSlots() {
    const select = $('characterSlot');
    select.replaceChildren(...Array.from({length:8}, (_,i) => {
        const option = document.createElement('option');
        option.value = String(i);
        option.textContent = `${i+1} · ${slots[i] ? (slots[i].name || 'Unnamed character') : 'Empty slot'}`;
        return option;
    }));
    select.value = String(selectedSlot);
}
$('characterSlot').onchange = e => {
    selectedSlot = Number(e.target.value);
    history = []; future = [];
    state = normalizeAtelierProfile(slots[selectedSlot] || defaults);
    draw();
    $('notice').textContent = 'Editing slot ' + (selectedSlot+1) + '. Save to use this appearance in the world.';
};
function saveCharacter() {
    Wardrobe.enforce(state);
    state.name = $('name').value.trim();
    try {
        slots[selectedSlot] = {...state};
        localStorage.setItem(slotKey, JSON.stringify(slots));
        localStorage.setItem(activeKey, JSON.stringify(state));
        localStorage.setItem(selectedKey, String(selectedSlot));
        refreshSlots();
        $('notice').textContent = 'Saved! This appearance is active in Togetherwood.';
        drawPreview();
        return true;
    } catch {
        $('notice').textContent = 'Browser storage is unavailable. Your character is not saved.';
        return false;
    }
}
$('save').onclick = saveCharacter;
$('enterWorld').onclick = () => { if (saveCharacter()) location.href = './world/'; };
refreshSlots();
draw();
