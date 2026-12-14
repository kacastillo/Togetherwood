// Watercolor storybook. Each part of the story is one painting across the open book,
// with the villagers drawn from the same artwork the village uses.
const BookArt = (() => {
    const S = 3, W = 300, H = 156, HALF = W / 2, X = 18, Y = 14;
    const layer = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    let g, rand;
    const random = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    // ---- Villagers -------------------------------------------------------
    const people = {}, cache = new Map();
    function trim(source) {
        const x = source.getContext('2d').getImageData(0, 0, source.width, source.height).data;
        let l = source.width, t = source.height, r = 0, b = 0;
        for (let y = 0; y < source.height; y++) for (let i = 0; i < source.width; i++)
            if (x[(y * source.width + i) * 4 + 3] > 60) { l = Math.min(l, i); r = Math.max(r, i); t = Math.min(t, y); b = Math.max(b, y); }
        const out = layer(r - l + 1, b - t + 1);
        out.getContext('2d').drawImage(source, -l, -t);
        return out;
    }
    const image = src => new Promise((done, fail) => { const i = new Image(); i.onload = () => done(i); i.onerror = fail; i.src = src; });
    async function loadPeople() {
        // Finn uses his own painted sprite, exactly as in the village.
        const finn = await image('../world/assets/characters/finn/walk.png');
        const f = layer(finn.width / 3, finn.height / 4); f.getContext('2d').drawImage(finn, 0, 0); people.Finn = trim(f);
        // Everyone else is read from village.js, so changes to a villager show up here too.
        const code = await (await fetch('../world/village.js', { cache: 'no-cache' })).text();
        const block = code.match(/const residentProfiles = (\{[\s\S]*?\n\});/);
        const profiles = Function('return ' + block[1])();
        for (const name of ['Maple', 'Oliver', 'Mochi', 'Honey', 'Willow', 'Poppy', 'Luna']) {
            const svg = renderAvatar(normalizeAtelierProfile({ ...defaults, ...profiles[name], name }), 'full', 0, 0)
                .replace('<svg ', '<svg width="470" height="600" ');
            const img = await image('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
            const c = layer(470, 600); c.getContext('2d').drawImage(img, 0, 0, 470, 600); people[name] = trim(c);
        }
    }
    loadPeople().catch(error => console.warn('Storybook villagers could not load:', error)).finally(() => cache.clear());

    function villager(name, x, ground, height) {
        const art = people[name];
        if (!art) return;
        const width = height * art.width / art.height;
        wash(oval(x, ground, width * .55, 2.6), '#4d3b52', .35);
        g.drawImage(art, x - width / 2, ground - height, width, height);
    }

    // ---- Watercolor brush ------------------------------------------------
    // Break each edge into smaller, wandering pieces.
    function rough(points, amount, depth = 3) {
        let p = points;
        for (let d = 0; d < depth; d++) {
            const next = [];
            p.forEach((a, i) => {
                const b = p[(i + 1) % p.length], length = Math.hypot(b[0] - a[0], b[1] - a[1]);
                const push = (rand() - .5) * Math.min(amount, length * .45);
                next.push(a, [(a[0] + b[0]) / 2 - (b[1] - a[1]) / (length || 1) * push, (a[1] + b[1]) / 2 + (b[0] - a[0]) / (length || 1) * push]);
            });
            p = next; amount *= .6;
        }
        return p;
    }
    function trace(p) {
        g.beginPath(); g.moveTo(p[0][0], p[0][1]);
        for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]);
        g.closePath();
    }
    // A wash is a few see-through layers with slightly different edges, then a soft rim of pigment.
    function wash(points, color, alpha = .9, bleed = 5) {
        g.save(); g.fillStyle = g.strokeStyle = color;
        g.globalAlpha = alpha * .72; trace(rough(points, bleed * .6)); g.fill();
        g.globalAlpha = alpha * .2;
        for (let i = 0; i < 4; i++) { trace(rough(points, bleed)); g.fill(); }
        g.globalAlpha = alpha * .22; g.lineWidth = .7; trace(rough(points, bleed * .6)); g.stroke();
        g.restore();
    }
    const oval = (x, y, rx, ry, n = 16) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.283) * rx, y + Math.sin(i / n * 6.283) * ry]);
    const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    const blot = (x, y, rx, ry, color, alpha, bleed) => wash(oval(x, y, rx, ry), color, alpha, bleed);
    const rect = (x, y, w, h, color, alpha, bleed = 2) => wash(box(x, y, w, h), color, alpha, bleed);
    function sky(colors, bottom = H) {
        const fade = g.createLinearGradient(0, 0, 0, bottom);
        colors.forEach((c, i) => fade.addColorStop(i / (colors.length - 1), c));
        g.fillStyle = fade; g.fillRect(0, 0, W, H);
        for (let i = 0; i < 16; i++) blot(rand() * W, rand() * bottom * .8, 20 + rand() * 45, 5 + rand() * 13, i % 3 ? colors[Math.floor(rand() * colors.length)] : '#fff6e6', .13, 16);
    }
    const hill = (base, amp, phase, color, alpha = .95) => {
        const p = [];
        for (let x = -10; x <= W + 10; x += 20) p.push([x, base + Math.sin(x / 41 + phase) * amp + Math.sin(x / 17 + phase * 2) * amp / 3]);
        wash([...p, [W + 10, H + 10], [-10, H + 10]], color, alpha, 6);
    };
    function limb(a, b, c, w1, w2, color, alpha = .95) {
        const left = [], right = [];
        for (let i = 0; i <= 8; i++) {
            const t = i / 8, u = 1 - t;
            const x = u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], y = u * u * a[1] + 2 * u * t * b[1] + t * t * c[1];
            const dx = 2 * u * (b[0] - a[0]) + 2 * t * (c[0] - b[0]), dy = 2 * u * (b[1] - a[1]) + 2 * t * (c[1] - b[1]);
            const d = Math.hypot(dx, dy) || 1, w = (w1 + (w2 - w1) * t) / 2;
            left.push([x - dy / d * w, y + dx / d * w]); right.unshift([x + dy / d * w, y - dx / d * w]);
        }
        wash([...left, ...right], color, alpha, 3);
    }
    function foliage(x, y, rx, ry, [dark, mid, light]) {
        blot(x, y, rx, ry, dark, .75, 9);
        blot(x - rx * .08, y - ry * .18, rx * .78, ry * .72, mid, .68, 9);
        blot(x - rx * .22, y - ry * .42, rx * .48, ry * .38, light, .55, 8);
        for (let i = 0; i < rx; i++) {
            const a = rand() * 6.283, d = .7 + rand() * .4;
            blot(x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d, 1.5 + rand() * 2, 1 + rand() * 1.5, [dark, mid, light][i % 3], .5, 2);
        }
    }
    const LEAF = ['#4f7a68', '#86ab74', '#d3d88f'];
    function worldTree(x, ground, s, leaves = LEAF) {
        const X = v => x + v * s, Y = v => ground + v * s;
        for (const [dx, tx] of [[-9, -44], [9, 46], [-3, -20], [3, 24]]) limb([X(dx), Y(-10)], [X(dx * 1.8), Y(3)], [X(tx), Y(5)], 10 * s, 1, '#7c5949');
        limb([X(0), Y(2)], [X(-6), Y(-30)], [X(0), Y(-62)], 23 * s, 11 * s, '#8c654e');
        for (const [bx, by, cx] of [[-52, -74, -16], [54, -78, 16], [-30, -100, -6], [28, -102, 8], [0, -108, -4]])
            limb([X(0), Y(-52)], [X(cx), Y(by + 18)], [X(bx), Y(by)], 10 * s, 2 * s, '#8c654e');
        limb([X(-3), Y(-3)], [X(-8), Y(-30)], [X(-1), Y(-55)], 3 * s, 1, '#6a4a42', .5);
        [[-52, -76, 30, 21], [54, -80, 31, 22], [-33, -102, 33, 23], [32, -104, 33, 23], [0, -117, 37, 24], [-13, -84, 27, 19], [20, -82, 26, 18]]
            .forEach(([cx, cy, rx, ry]) => foliage(X(cx), Y(cy), rx * s, ry * s, leaves));
    }
    const pine = (x, y, h, color, alpha) => { for (let i = 0; i < 3; i++) wash([[x - h / 3 + i * 1.5, y - i * h / 4], [x, y - h / 2 - i * h / 4], [x + h / 3 - i * 1.5, y - i * h / 4]], color, alpha, 3); };
    function house(x, y, w, roof, lit) {
        const h = w * .65;
        rect(x + w * .7, y - h - w * .32, 4, 11, '#8b6b68', .9, 1);
        rect(x, y - h, w, h, '#f6e2bd', 1);
        rect(x + w - 6, y - h, 6, h, '#d3ae8c', .55, 1);
        wash([[x - 5, y - h + 1], [x + w / 2, y - h - w * .52], [x + w + 5, y - h + 1]], roof, .95, 3);
        rect(x + w / 2 - 3, y - 11, 7, 11, '#9a6c55', 1, 1);
        for (const wx of [x + 3, x + w - 9]) rect(wx, y - h + 5, 6, 6, lit ? '#f8c768' : '#9fc0c4', 1, 1);
    }
    function flowers(n, x0, x1, y0, y1) {
        const colors = ['#e998ac', '#fff3cf', '#b9a0e0', '#ee9079'];
        for (let i = 0; i < n; i++) {
            const x = x0 + rand() * (x1 - x0), y = y0 + rand() * (y1 - y0);
            blot(x, y + 2, .5, 2, '#587d52', .8, 1);
            blot(x, y, 1.8, 1.6, colors[i % 4], .95, 2);
        }
    }
    // Soft light, used both in the painting and in the moving layer.
    function glow(x, y, r, rgb, strength) {
        const light = g.createRadialGradient(x, y, 0, x, y, r);
        light.addColorStop(0, `rgba(${rgb},${strength})`); light.addColorStop(1, `rgba(${rgb},0)`);
        g.fillStyle = light; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    const dot = (x, y, r, color) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); };
    function drift(t, seed, n, color, speed = 1) {
        const r = random(seed);
        for (let i = 0; i < n; i++) {
            const x = (r() * W + Math.sin(t / 1100 + i) * 9 + W) % W, y = (r() * H + t / 110 * speed * (.5 + r())) % H;
            g.save(); g.translate(x, y); g.rotate(t / 900 + i); g.fillStyle = color; g.beginPath(); g.ellipse(0, 0, 1.8, .9, 0, 0, 6.283); g.fill(); g.restore();
        }
    }
    function stars(t, seed, n, maxY) {
        const r = random(seed);
        for (let i = 0; i < n; i++) {
            const x = r() * W, y = r() * maxY, on = .5 + Math.sin(t / 700 + i * 2.3) * .4;
            glow(x, y, 3, '255,246,216', on * .5); dot(x, y, .55, `rgba(255,250,232,${on + .1})`);
        }
    }
    function lantern(x, y, t, i, s = 1) {
        const flicker = 1 + Math.sin(t / 230 + i * 1.7) * .07;
        glow(x, y, 20 * s * flicker, '255,196,110', .45);
        g.fillStyle = '#8a5a44'; g.fillRect(x - .3, y - 10 * s, .6, 5 * s); g.fillRect(x - 3.5 * s, y - 6 * s, 7 * s, 1.6 * s); g.fillRect(x - 3 * s, y + 5 * s, 6 * s, 1.6 * s);
        const paper = g.createRadialGradient(x, y, 0, x, y, 6 * s);
        paper.addColorStop(0, '#fff3c4'); paper.addColorStop(.6, '#ffc866'); paper.addColorStop(1, '#e58b57');
        g.fillStyle = paper; g.beginPath(); g.ellipse(x, y, 4.8 * s, 5.8 * s, 0, 0, 6.283); g.fill();
    }
    const rope = x => 30 + Math.sin(x / W * Math.PI) * 20;

    // ---- The seven paintings: `paint` stays still, `live` moves. ---------
    const scenes = {
        tree: {
            paint() {
                sky(['#a9c6da', '#c9dcd8', '#f3e8c4', '#f8d9ad']);
                glow(235, 40, 55, '255,244,200', .9); blot(235, 40, 11, 11, '#fff2c4', 1, 2);
                hill(108, 8, 1, '#a9c3ae', .85); hill(122, 7, 3, '#8fb394', .85);
                for (let i = 0; i < 22; i++) pine((i * 41) % W, 126 + (i % 5) * 2, 15 + (i % 4) * 4, '#628d78', .65);
                hill(137, 4, 2, '#a2bd79');
                worldTree(150, 140, 1.02); flowers(60, 0, W, 141, 154);
            },
            live: t => drift(t, 5, 16, 'rgba(236,205,120,.85)', .7),
        },
        roots: {
            paint() {
                sky(['#343b68', '#5a5788', '#8b739c'], 74);
                hill(70, 2, 4, '#7f9b72');
                hill(80, 2, 1, '#76576a'); hill(108, 4, 3, '#5b4260'); hill(134, 3, 5, '#46345a');
                worldTree(150, 74, .5);
                for (let x = -10; x < W; x += 34) limb([x, 101 + Math.sin(x / 23) * 4], [x + 18, 107 + Math.sin((x + 18) / 23) * 4], [x + 40, 101 + Math.sin((x + 40) / 23) * 4], 8, 8, '#78b0cf', .7);
                [[18, 134], [66, 147], [112, 122], [162, 149], [214, 124], [248, 146], [286, 114]].forEach(([x, y], i) => {
                    const mid = [150 + (x - 150) * .35, 80 + (i % 3) * 14];
                    limb([150, 72], mid, [x, y], 11, 1.5, '#b08466');
                    limb(mid, [x - 14, y - 8], [x - 24 + i * 7, y + 6], 3.5, .5, '#9a715e', .85);
                });
            },
            live(t) {
                stars(t, 11, 55, 58); stars(t, 29, 16, H);
                [[18, 134], [66, 147], [112, 122], [162, 149], [214, 124], [248, 146], [286, 114]].forEach(([x, y], i) => { glow(x, y, 15, '176,230,255', .6 + Math.sin(t / 600 + i) * .2); dot(x, y, 1.4, '#effcff'); });
                for (let i = 0; i < 16; i++) { const x = (i * 23 + t / 80) % W; dot(x, 104 + Math.sin(x / 23) * 4, .8, 'rgba(235,250,255,.8)'); }
            },
        },
        village: {
            paint() {
                sky(['#b4aed1', '#e3bccb', '#f7d2b4', '#fbe2b4']);
                hill(92, 9, 2, '#aaa9bf', .85);
                worldTree(150, 108, .78);
                hill(108, 5, 5, '#9cb787');
                house(20, 122, 31, '#c97f70', true); house(66, 113, 24, '#8d9fbf', true);
                house(210, 114, 26, '#ab87b4', true); house(248, 124, 33, '#d29b66', true);
                wash([[141, 108], [159, 108], [195, 162], [102, 162]], '#ecd2a2', .9, 7);
                flowers(30, 0, 92, 134, 154); flowers(30, 208, W, 136, 154);
                villager('Maple', 116, 147, 42); villager('Oliver', 178, 144, 43); villager('Mochi', 199, 151, 34);
            },
            live(t) {
                for (const [x, y] of [[44, 90], [276, 88]]) for (let i = 0; i < 4; i++) { const rise = (t / 250 + i * 8) % 32; dot(x + Math.sin(t / 800 + i) * 2 + rise / 5, y - rise, 2 + rise / 10, `rgba(255,248,238,${.55 * (1 - rise / 32)})`); }
                drift(t, 33, 8, 'rgba(240,170,185,.8)', .5);
            },
        },
        lanterns: {
            paint() {
                sky(['#3c396b', '#6a548a', '#b3759a', '#e79c88']);
                glow(40, 28, 30, '255,240,200', .5); blot(40, 28, 11, 11, '#fbeec2', 1, 2); blot(45, 24, 9, 9, '#48427a', 1, 2);
                hill(112, 8, 3, '#74618a', .9);
                worldTree(150, 122, .82, ['#3f6168', '#628474', '#a3ad7e']);
                hill(122, 4, 1, '#718a6e');
                house(12, 133, 27, '#a46a80', true); house(261, 135, 28, '#7a7ea8', true);
                flowers(45, 30, 270, 146, 155);
                villager('Willow', 68, 148, 46); villager('Maple', 98, 151, 41); villager('Poppy', 128, 153, 33);
                villager('Honey', 176, 151, 43); villager('Finn', 208, 149, 43); villager('Luna', 236, 147, 40);
            },
            live(t) {
                stars(t, 19, 40, 60);
                g.strokeStyle = 'rgba(120,85,75,.8)'; g.lineWidth = .7; g.beginPath(); for (let x = 0; x <= W; x += 6) g.lineTo(x, rope(x)); g.stroke();
                [28, 80, 122, 178, 222, 272].forEach((x, i) => lantern(x, rope(x) + 10, t, i));
                for (let i = 0; i < 6; i++) lantern(40 + i * 45 + Math.sin(t / 1100 + i) * 5, 82 - ((t / 180 + i * 23) % 76), t, i, .48);
            },
        },
        friends: {
            paint() {
                sky(['#efb694', '#f7cda0', '#fbe2ae', '#fdefc8']);
                glow(150, 92, 90, '255,247,214', .85);
                hill(112, 9, 6, '#d6bd8a', .85); hill(126, 6, 2, '#b0bc7c');
                limb([20, 162], [34, 80], [18, 24], 36, 20, '#93685a'); limb([24, 66], [70, 36], [132, 30], 11, 2, '#93685a');
                limb([284, 162], [266, 90], [286, 22], 27, 16, '#93685a'); limb([280, 62], [232, 34], [176, 30], 10, 2, '#93685a');
                [[16, 16, 48, 30], [72, 13, 42, 24], [124, 12, 36, 19], [180, 14, 40, 20], [232, 9, 42, 25], [288, 20, 44, 32]].forEach(([x, y, rx, ry]) => foliage(x, y, rx, ry, ['#6f8a56', '#a3b265', '#e4d581']));
                hill(138, 3, 0, '#9cb56c');
                flowers(60, 36, 266, 143, 154);
                villager('Oliver', 88, 146, 47); villager('Luna', 118, 149, 44); villager('Mochi', 141, 152, 34);
                villager('Honey', 180, 149, 46); villager('Finn', 213, 146, 47);
            },
            live(t) {
                const s = 1 + Math.sin(t / 450) * .05;
                g.save(); g.translate(151, 66); g.scale(s, s); glow(0, 0, 24, '255,160,150', .5);
                g.fillStyle = 'rgba(218,104,118,.85)'; g.beginPath(); g.moveTo(0, 12); g.bezierCurveTo(-20, -2, -10, -17, 0, -6); g.bezierCurveTo(10, -17, 20, -2, 0, 12); g.fill(); g.restore();
                drift(t, 9, 14, 'rgba(255,244,190,.9)', .5);
            },
        },
        missing: {
            paint() {
                sky(['#2f4766', '#426a78', '#649087', '#8fb29a']);
                glow(228, 34, 38, '225,245,225', .6); blot(228, 34, 9, 9, '#eef7dc', 1, 2);
                for (let i = 0; i < 24; i++) pine(6 + (i * 53) % W, 94 + (i % 6) * 3, 40 + (i % 5) * 9, i % 2 ? '#3d6668' : '#4c7a6e', .72);
                hill(112, 4, 1, '#567f68'); hill(130, 3, 4, '#3d5a5a');
                for (const [x, tx, ty] of [[-10, 108, 150], [310, 196, 152], [20, 84, 116], [280, 214, 118]]) limb([x, 92], [(x + tx) / 2, 108], [tx, ty], 22, 2, '#7a5d58');
                glow(150, 114, 62, '205,255,225', .65);
                wash([[132, 92], [169, 89], [173, 133], [165, 128], [159, 136], [151, 129], [143, 137], [136, 131], [130, 134]], '#f3e3bb', 1, 2);
                for (const [x, y, w] of [[138, 99, 25], [137, 105, 21], [138, 111, 27], [137, 117, 14], [137, 123, 8]]) limb([x, y], [x + w / 2, y + .8], [x + w, y], 1.1, .8, '#9a8268', .75);
                blot(150, 142, 27, 4, '#567b70', .9); blot(150, 138, 7, 5, '#8edbc4', 1, 2); blot(148, 136, 3, 2, '#e8fff5', 1, 1);
            },
            live(t) {
                const r = random(71);
                for (let i = 0; i < 26; i++) {
                    const x = 40 + r() * 220 + Math.sin(t / 1100 + i) * 6, y = 50 + r() * 90 + Math.cos(t / 900 + i * 2) * 5, on = .5 + Math.sin(t / 500 + i * 3) * .5;
                    glow(x, y, 5, '214,255,190', on * .8); dot(x, y, .7, `rgba(246,255,215,${on})`);
                }
                glow(150, 138, 16, '170,255,225', .3 + Math.sin(t / 700) * .15);
            },
        },
        dawn: {
            paint() {
                rect(-5, -5, W + 10, H + 10, '#c99a8c', 1);
                for (let i = 0; i < 24; i++) blot(rand() * W, rand() * 110, 15 + rand() * 30, 8 + rand() * 18, i % 2 ? '#b9817a' : '#e2bcaa', .2, 14);
                rect(90, 12, 120, 97, '#8d6255', 1); rect(95, 17, 110, 87, '#f0ca9c', 1, 1);
                g.save(); g.beginPath(); g.rect(98, 20, 104, 81); g.clip();
                sky(['#b5cce0', '#e9cfd0', '#f9dcac', '#fdecc0'], 100);
                glow(170, 68, 40, '255,240,185', .95); blot(170, 68, 10, 10, '#fff4be', 1, 2);
                hill(82, 5, 2, '#a9c196', .9);
                worldTree(132, 91, .34); house(164, 97, 18, '#c97f70', false);
                hill(98, 2, 1, '#8aa873');
                g.restore();
                rect(148, 18, 4, 85, '#f0ca9c', 1, 1); rect(96, 58, 108, 4, '#f0ca9c', 1, 1);
                rect(86, 103, 128, 7, '#a57561', 1);
                wash([[70, 8], [101, 8], [95, 58], [104, 112], [70, 114]], '#d98d97', .95);
                wash([[230, 8], [199, 8], [205, 58], [196, 112], [230, 114]], '#d98d97', .95);
                rect(70, 59, 29, 4, '#f2cd82', 1); rect(201, 59, 29, 4, '#f2cd82', 1); rect(66, 5, 168, 4, '#7d5245', 1);
                rect(-5, 117, W + 10, 45, '#9d7061', 1);
                for (let x = 0; x < W; x += 31) limb([x, 117], [x + 1, 137], [x - 1, 160], 1.2, 1.2, '#7d5549', .5);
                blot(160, 142, 42, 9, '#d69c84', .95); blot(160, 142, 30, 6, '#eec59c', .95);
                // The bed, with someone still fast asleep.
                rect(14, 90, 9, 60, '#845a4e', 1); rect(20, 124, 102, 18, '#845a4e', 1); rect(22, 114, 96, 15, '#fbefdc', 1);
                blot(39, 112, 15, 7, '#fffaf2', 1, 3); blot(41, 107, 8, 7.5, '#f0c3a2', 1, 1.5);
                blot(39, 102, 11, 6, '#8a5f4c', 1, 3); blot(32, 108, 4, 7, '#8a5f4c', 1, 2);
                limb([41, 108], [43, 110], [45, 108], .8, .8, '#5c3d3a'); blot(45, 111, 2, 1.2, '#e59a92', .7, 1);
                wash([[48, 109], [70, 104], [96, 108], [119, 113], [118, 137], [46, 137]], '#a795c6', 1);
                wash([[47, 109], [57, 108], [57, 137], [46, 137]], '#f1e3ee', 1, 2);
                for (let x = 66; x < 114; x += 13) for (let y = 116; y < 134; y += 9) blot(x + (y % 18) / 3, y, 1.8, 1.8, '#d6c8e8', 1, 1.5);
                rect(115, 112, 7, 37, '#845a4e', 1);
                rect(246, 119, 34, 27, '#8d6255', 1); rect(242, 114, 42, 6, '#e3b78f', 1); rect(257, 101, 13, 14, '#cb8268', 1);
                foliage(263, 92, 14, 11, LEAF); flowers(8, 252, 274, 84, 97);
            },
            live(t) {
                wash_light(t);
                g.strokeStyle = 'rgba(255,248,230,.95)'; g.lineWidth = .9;
                for (let i = 0; i < 3; i++) {
                    const lift = (t / 140 + i * 9) % 27, x = 52 + lift / 3, y = 98 - lift, s = 2 + lift / 14;
                    g.beginPath(); g.moveTo(x, y); g.lineTo(x + s, y); g.lineTo(x, y + s); g.lineTo(x + s, y + s); g.stroke();
                }
                drift(t, 15, 10, 'rgba(255,240,200,.75)', .25);
            },
        },
    };
    // Morning sun slanting across the bedroom floor.
    function wash_light(t) {
        g.fillStyle = `rgba(255,233,170,${.13 + Math.sin(t / 1600) * .03})`;
        g.beginPath(); g.moveTo(116, 108); g.lineTo(184, 108); g.lineTo(236, H); g.lineTo(96, H); g.fill();
    }

    // ---- Paper, pages and the book ---------------------------------------
    const grain = layer(W * S, H * S);
    {
        const c = grain.getContext('2d'), r = random(97), data = c.createImageData(grain.width, grain.height);
        for (let i = 0; i < data.data.length; i += 4) { const v = 232 + r() * 23; data.data.set([v, v - 2, v - 7, 255], i); }
        c.putImageData(data, 0, 0);
        for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(${i % 2 ? '150,120,100' : '255,255,255'},.09)`; c.beginPath(); c.ellipse(r() * grain.width, r() * grain.height, 2 + r() * 9, 1 + r() * 6, r() * 3, 0, 6.283); c.fill(); }
    }
    function painting(name) {
        if (!cache.has(name)) {
            const c = layer(W * S, H * S);
            g = c.getContext('2d'); g.scale(S, S); g.imageSmoothingQuality = 'high';
            rand = random(1000 + Object.keys(scenes).indexOf(name) * 77);
            scenes[name].paint();
            cache.set(name, c);
        }
        return cache.get(name);
    }
    function compose(target, name, t) {
        const still = painting(name);
        g = target.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(still, 0, 0);
        g.setTransform(S, 0, 0, S, 0, 0); scenes[name].live(t);
        g.save(); g.globalCompositeOperation = 'multiply'; g.drawImage(grain, 0, 0, W, H); g.restore();
        // Cream paper showing around the edge of the paint, and the dip between the pages.
        const fade = (x0, x1, x, w, color) => { const f = g.createLinearGradient(x0, 0, x1, 0); f.addColorStop(0, color); f.addColorStop(1, color.replace(/[\d.]+\)$/, '0)')); g.fillStyle = f; g.fillRect(x, 0, w, H); };
        fade(0, 14, 0, 14, 'rgba(251,240,214,.85)'); fade(W, W - 14, W - 14, 14, 'rgba(251,240,214,.85)');
        for (const [y0, y1, y] of [[0, 11, 0], [H, H - 11, H - 11]]) { const f = g.createLinearGradient(0, y0, 0, y1); f.addColorStop(0, 'rgba(251,240,214,.8)'); f.addColorStop(1, 'rgba(251,240,214,0)'); g.fillStyle = f; g.fillRect(0, y, W, 11); }
        fade(HALF, HALF - 16, HALF - 16, 16, 'rgba(92,58,48,.34)'); fade(HALF, HALF + 16, HALF, 16, 'rgba(92,58,48,.3)');
        g.fillStyle = 'rgba(80,48,40,.3)'; g.fillRect(HALF - .4, 0, .8, H);
        return target;
    }
    const round = (x, y, w, h, r, color) => { g.fillStyle = color; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
    function cover() {
        round(5, 9, 326, 176, 8, '#3b2528'); round(8, 5, 320, 176, 8, '#9a6158'); round(11, 8, 314, 170, 6, '#ae7265');
        for (const [x, y] of [[9, 6], [317, 6], [9, 170], [317, 170]]) round(x, y, 10, 10, 3, '#ddb878');
        round(14, 12, 308, 165, 3, '#d8c09a'); round(16, 13, 304, 161, 2, '#fbf0d6');
        g.fillStyle = '#cbb08a'; for (const y of [171.4, 173.2]) g.fillRect(17, y, 302, .5);
    }
    function ribbon() { g.fillStyle = '#c9717a'; g.beginPath(); g.moveTo(212, 170); g.lineTo(220, 170); g.lineTo(222, 194); g.lineTo(217.5, 189); g.lineTo(213, 194); g.fill(); }

    const pageLayer = layer(W * S, H * S), nextLayer = layer(W * S, H * S);
    // Draws the open book. While turning, `turn` is { to, direction, progress }.
    function draw(canvas, name, t, turn) {
        compose(pageLayer, name, t);
        if (turn) compose(nextLayer, turn.to, t);
        const ctx = canvas.getContext('2d');
        g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); g.setTransform(S, 0, 0, S, 0, 0);
        cover();
        if (!turn) { g.drawImage(pageLayer, X, Y, W, H); ribbon(); return; }
        const forward = turn.direction > 0, half = HALF * S;
        g.drawImage(forward ? pageLayer : nextLayer, 0, 0, half, H * S, X, Y, HALF, H);
        g.drawImage(forward ? nextLayer : pageLayer, half, 0, half, H * S, X + HALF, Y, HALF, H);
        const p = forward ? turn.progress : 1 - turn.progress;
        const angle = Math.cos(Math.PI * p), width = Math.round(Math.abs(angle) * half), lift = Math.sin(Math.PI * p) * 10 * S;
        const source = angle > 0 ? (forward ? pageLayer : nextLayer) : (forward ? nextLayer : pageLayer);
        g.setTransform(1, 0, 0, 1, 0, 0);
        for (let i = 0; i < width; i++) {
            const distance = i / width, x = (X + HALF) * S + (angle > 0 ? i : -1 - i);
            const sx = angle > 0 ? half + distance * half : (1 - distance) * half - 1;
            const top = Y * S - lift * distance;
            g.drawImage(source, Math.max(0, Math.floor(sx)), 0, 1, H * S, x, top, 1.5, H * S);
            g.fillStyle = `rgba(92,55,45,${.25 * Math.sin(Math.PI * p) * (1 - distance)})`; g.fillRect(x, top, 1, H * S);
        }
        g.setTransform(S, 0, 0, S, 0, 0); ribbon();
    }
    return { draw, ready: () => Object.keys(people).length };
})();
