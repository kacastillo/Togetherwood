// Shared cozy-home interior. Kept deliberately separate from NPC art/rendering files.
(() => {
    const room = document.getElementById('room');
    const actor = document.getElementById('actor');
    const status = document.getElementById('status');
    const action = document.getElementById('action');
    const resident = new URLSearchParams(location.search).get('resident');
    const homeTitle = document.getElementById('homeTitle');
    const homeKicker = document.getElementById('homeKicker');
    if (resident) {
        const safeName = resident.replace(/[<>]/g, '').slice(0, 40);
        homeTitle.textContent = `${safeName}'s Cottage`;
        homeKicker.textContent = 'TOGETHERWOOD · NEIGHBOR HOME';
        document.title = `Togetherwood · ${safeName}'s Cottage`;
    }

    const player = { x: 50, y: 89 };
    // Rectangles are normalized to the square illustration. They cover solid furniture only,
    // not rugs, floor decoration or the clear approach tiles in front of interactive objects.
    const furniture = [
        { name: 'Bed', rect: [6, 31, 26, 56], point: [17, 59], message: 'You take a quiet rest. The village clock stays synced to real-world time.' },
        { name: 'Dresser', rect: [75, 29, 94, 44], point: [73, 37], message: 'Your clothes and keepsakes are neatly stored here.' },
        { name: 'Vanity', rect: [76, 46, 94, 66], point: [85, 69], message: 'You check your reflection and tidy up before heading out.' },
        { name: 'Kitchen', rect: [52, 6, 78, 28], point: [65, 30], message: 'A cozy kitchen, ready for the next village recipe.' },
        { name: 'Fireplace', rect: [29, 7, 47, 28], point: [38, 30], message: 'The fire crackles softly. It makes the whole cottage feel warm.' },
        { name: 'Dining table', rect: [41, 35, 64, 52], point: [52, 55], message: 'A place to share a meal with friends.' },
        { name: 'Bookshelf', rect: [4, 10, 20, 27], point: [21.5, 29], message: 'Stories and little treasures collected over time.' },
        { name: 'Reading nook', rect: [18, 76, 30, 90], point: [31.5, 88], message: 'A quiet corner for a good book.' },
        { name: 'Living room', rect: [34, 66, 45, 78], point: [39, 80], message: 'A comfortable spot to unwind.' },
        { name: 'Coffee table', rect: [46, 68, 56, 77], point: [51, 79], message: 'A warm drink and a favorite book.' },
        { name: 'Armchair', rect: [58, 66, 70, 78], point: [64, 80], message: 'A soft seat beside the living room rug.' },
        { name: 'Lower bookshelf', rect: [5, 67, 17, 84], point: [18.5, 65], message: 'More books, journals and keepsakes.' },
        { name: 'Potted plant', rect: [85, 76, 96, 88], point: [82.5, 88], message: 'A little greenery makes the room feel alive.' },
        { name: 'Outside', point: [50, 96], message: 'Step back into the village.' }
    ];

    const sheet = PixelActors.sheet(state);
    const sprite = document.createElement('canvas');
    sprite.width = 48; sprite.height = 64; actor.replaceChildren(sprite);
    const held = new Set();
    const keys = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', a: 'left', s: 'down', d: 'right' };
    const margin = 1.15;
    function blocked(x, y) {
        if (x < 3 || x > 97 || y < 4 || y > 97.5) return true;
        if (y > 94 && x > 42 && x < 58) return false;
        return furniture.some(({ rect }) => rect && x > rect[0] - margin && x < rect[2] + margin && y > rect[1] - margin && y < rect[3] + margin);
    }
    function nearby() {
        if (player.y > 94 && Math.abs(player.x - 50) < 10) return furniture.find(f => f.name === 'Outside');
        return furniture.filter(f => f.point).find(f => Math.hypot(player.x - f.point[0], player.y - f.point[1]) < 6.5);
    }
    let messageUntil = 0;
    function interact() {
        const item = nearby();
        if (item?.name === 'Outside') { location.href = '../'; return; }
        if (!item) { status.textContent = 'Move closer to the bed, dresser, vanity or another furnishing.'; messageUntil = performance.now() + 2600; return; }
        status.textContent = item.message;
        messageUntil = performance.now() + 3600;
    }
    window.addEventListener('keydown', e => {
        const dir = keys[e.key] || keys[e.key.toLowerCase()];
        if (dir) { e.preventDefault(); held.add(dir); }
        if (e.key.toLowerCase() === 'e' && !e.repeat) interact();
    });
    window.addEventListener('keyup', e => held.delete(keys[e.key] || keys[e.key.toLowerCase()]));
    window.addEventListener('blur', () => held.clear());
    document.querySelectorAll('[data-dir]').forEach(button => {
        button.onpointerdown = e => { button.setPointerCapture(e.pointerId); held.add(button.dataset.dir); };
        button.onpointerup = button.onpointercancel = button.onlostpointercapture = () => held.delete(button.dataset.dir);
    });
    action.onclick = interact;
    let last = performance.now();
    function frame(now) {
        const dt = Math.min(.05, (now - last) / 1000); last = now;
        const dx = Number(held.has('right')) - Number(held.has('left'));
        const dy = Number(held.has('down')) - Number(held.has('up'));
        const px = player.x, py = player.y;
        const speed = 22 * dt / (Math.hypot(dx, dy) || 1);
        const nx = player.x + dx * speed, ny = player.y + dy * speed;
        // Axis-separated movement lets the player slide along furniture edges instead of snagging.
        if (!blocked(nx, player.y)) player.x = nx;
        if (!blocked(player.x, ny)) player.y = ny;
        PixelActors.track(player, px, py);
        const g = sprite.getContext('2d'); g.clearRect(0, 0, 48, 64);
        PixelActors.draw(g, sheet, { ...player, x: 24, y: 62 }, now, 48, 64);
        actor.style.left = `${player.x}%`;
        actor.style.top = `${player.y}%`;
        const item = nearby();
        action.textContent = item?.name === 'Outside' ? 'Exit · E' : item ? `${item.name} · E` : 'Interact · E';
        if (now > messageUntil) status.textContent = item ? `Nearby: ${item.name}` : 'Explore your home';
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
