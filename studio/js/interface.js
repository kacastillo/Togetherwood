function patch(k, v) { if (state[k] === v)
    return; history.push({ ...state }); future = []; state[k] = v; draw(); }
function choose(k, arr, label, preview) { return `<section class="section"><h2>${label}</h2><div class="tiles">${arr.map(v => `<button class="tile ${state[k] === v ? 'selected' : ''}" data-key="${k}" data-value="${esc(v)}" aria-pressed="${state[k] === v}">${preview ? preview(v) : ''}<span>${esc(v)}</span></button>`).join('')}</div></section>`; }
function swatches(k, arr, label) { const customOn = (k === 'hairColor' && state.customHair) || (k === 'cloth' && state.customCloth) || (k === 'eyeColorLeft' && state.customEyeLeft) || (k === 'eyeColorRight' && state.customEyeRight) || (k === 'eyeColorLeft' && state.matchEyes && (state.customEyeLeft || state.customEyeRight)); return `<section class="section"><h2>${label}</h2><div class="swatches">${arr.map((c, i) => `<button class="swatch ${state[k] === i && !customOn ? 'selected' : ''}" style="background:${c}" data-key="${k}" data-value="${i}" aria-label="${label} ${i + 1}" aria-pressed="${state[k] === i && !customOn}"></button>`).join('')}</div></section>`; }
function thumb(k, v, view = 'face') { let s = { ...state, [k]: v, hat: 'None', accessory: 'None' }; if (k === 'accessory')
    s.accessory = v; if (k === 'hat')
    s.hat = v; if (k === 'species') {
    s.hair = 'Fluffy';
    s.frontHair = 'Matching style';
    s.expression = 'Neutral';
} if (k === 'clothes')
    view = 'full'; if (k === 'hair' || k === 'frontHair')
    s.species = 'Human'; if (k === 'hair')
    s.frontHair = 'Matching style'; return renderAvatar(s, view); }
function range(k, label) { return `<div class="range"><label for="${k}">${label}</label><input type="range" id="${k}" data-range="${k}" min="0" max="100" value="${state[k]}"><output id="${k}Out">${state[k]}%</output></div>`; }
function faceThumb(k, v) { return thumb(k, v); }
function colorControl(key, label, value) { return `<div class="custom-color"><label class="color-circle" style="--chosen:${esc(value)}"><input type="color" data-color="${key}" value="${esc(value)}" aria-label="${label}"></label><div><strong>${label}</strong><small>Choose any color · <span data-hex="${key}">${esc(value)}</span></small></div></div>`; }
function drawPanel() { let p = $('panel'), scroll = p.scrollTop; let html = ''; if (tab === 'Body')
    html = choose('species', species, 'Human / animal hybrid', v => thumb('species', v)) + `<section class="section"><h2>Proportions</h2>${range('height', 'Height')}${range('build', 'Body width')}</section>` + swatches('skin', C.skin, 'Skin tone') + swatches('fur', C.fur, 'Animal feature color'); if (tab === 'Hair' && canHair(state))
    html = choose('hair', hair, 'Main hairstyle', v => thumb('hair', v)) + choose('frontHair', frontStyles, 'Front hair / bangs', v => thumb('frontHair', v)) + swatches('hairColor', C.hair, 'Hair color') + `<section class="section">${colorControl('customHair', 'Custom hair color', hairValue(state))}</section><section class="section"><h2>Ombré color</h2><label class="ombre-toggle"><input type="checkbox" data-check="ombre" ${state.ombre ? 'checked' : ''}> Enable two-tone gradient</label>${state.ombre ? colorControl('ombreColor', 'Tip color', validColor(state.ombreColor, '#deaaa9')) + range('ombreAmount', 'Gradient length') : ''}</section>`; if (tab === 'Face')
    html = choose('eyes', eyes, 'Eye shape', v => faceThumb('eyes', v)) + `<section class="section"><h2>Eye colors</h2><label><input type="checkbox" data-check="matchEyes" ${state.matchEyes ? 'checked' : ''}> Match both eyes</label></section>` + swatches('eyeColorLeft', C.eye, state.matchEyes ? 'Eye color' : 'Left eye color') + `<section class="section">${colorControl('customEyeLeft', state.matchEyes ? 'Custom eye color' : 'Custom left eye color', leftEyeValue(state))}</section>` + (state.matchEyes ? '' : swatches('eyeColorRight', C.eye, 'Right eye color') + `<section class="section">${colorControl('customEyeRight', 'Custom right eye color', rightEyeValue(state))}</section>`) + choose('nose', noses, 'Nose shape', v => faceThumb('nose', v)) + choose('mouth', mouths, 'Mouth shape', v => faceThumb('mouth', v)) + choose('brows', ['Soft', 'Straight', 'Angled'], 'Eyebrows', v => faceThumb('brows', v)) + `<section class="section"><h2>Details</h2><label><input type="checkbox" data-check="blush" ${state.blush ? 'checked' : ''}> Blush</label> &nbsp; <label><input type="checkbox" data-check="freckles" ${state.freckles ? 'checked' : ''}> Freckles</label></section>`; if (tab === 'Clothes')
    html = choose('clothes', clothes, 'Outfit', v => thumb('clothes', v)) + swatches('cloth', C.cloth, 'Outfit color') + `<section class="section">${colorControl('customCloth', 'Custom outfit color', clothValue(state))}</section><section class="section"><p class="notice" style="margin:0">Outfits now scale with body width and height so they fit better across body types.</p></section>`; if (tab === 'Extras')
    html = choose('hat', hats, 'Headwear', v => thumb('hat', v)) + choose('accessory', accessories, 'Accessories', v => thumb('accessory', v, ['Satchel', 'Scarf'].includes(v) ? 'full' : 'face')); p.innerHTML = html; p.scrollTop = scroll; }
function drawPreview() { $('avatar').innerHTML = renderAvatar(state, zoomed ? 'face' : 'full'); updatePixelPreview(); $('portrait').innerHTML = renderAvatar(state); $('speaker').textContent = state.name || 'Your villager'; $('speciesLabel').textContent = state.species + ' · ' + state.expression; $('previewLabel').textContent = zoomed ? 'Face detail' : 'Your villager · Front view'; $('zoom').textContent = zoomed ? 'Full body' : 'Zoom face'; }
function draw() { if (tab === 'Hair' && !canHair(state))
    tab = 'Body'; $('tabs').style.gridTemplateColumns = `repeat(${canHair(state) ? 5 : 4},minmax(0,1fr))`; $('tabs').innerHTML = Object.keys(icons).filter(t => t !== 'Hair' || canHair(state)).map(t => `<button data-tab="${t}" class="${tab === t ? 'selected' : ''}" aria-pressed="${tab === t}"><svg viewBox="0 0 24 24">${icons[t]}</svg>${t}</button>`).join(''); drawPreview(); drawPanel(); $('name').value = state.name; $('undo').disabled = !history.length; $('redo').disabled = !future.length; }

// Live preview uses the very same sprite generator as the game.
let pixelPreview, pixelSheet, pixelDirection=0, pixelWalking=true;
function updatePixelPreview(){
    if(!pixelPreview){
        const panel=document.createElement('section');panel.className='pixel-preview';
        panel.innerHTML='<strong>In-game walking preview</strong><canvas width="96" height="128" aria-label="Animated pixel character"></canvas><div><button data-facing="1">←</button><button data-facing="3">↑</button><button data-facing="0">↓</button><button data-facing="2">→</button><button data-pause>Pause / walk</button></div>';
        document.querySelector('.stage').append(panel);pixelPreview=panel.querySelector('canvas');
        panel.onclick=e=>{if(e.target.dataset.facing!==undefined)pixelDirection=Number(e.target.dataset.facing);if(e.target.hasAttribute('data-pause'))pixelWalking=!pixelWalking;};
        function animate(now){const g=pixelPreview.getContext('2d');g.clearRect(0,0,96,128);PixelActors.draw(g,pixelSheet,{x:48,y:126,facing:pixelDirection,walking:pixelWalking},now,96,128);requestAnimationFrame(animate);}requestAnimationFrame(animate);
    }
    pixelSheet=PixelActors.sheet(state);
}
