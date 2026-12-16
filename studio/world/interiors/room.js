// Room coordinates are normalized to the illustration's dimensions.
(() => {
    const room = document.getElementById('room');
    if(EnvironmentArt.style!=='legacy'){const art=room.querySelector('.art');const original=art.src;art.onerror=()=>{art.onerror=null;art.src=original;};art.src='bedroom-pixel.png';art.alt='Timber bedroom with pixel-art furniture';}
    const actor = document.getElementById('actor');
    if(EnvironmentArt.style!=='legacy') actor.classList.add('scaled-actor');
    const status = document.getElementById('status');
    const action = document.getElementById('action');
    const player = { x: 50, y: 88 };
    const furniture = [
        { name: 'Bed', rect: [2, 35, 26, 58], point: [29, 59], message: 'Rest without changing the real-world clock.' },
        { name: 'Nightstand', rect: [28, 29, 38, 41], point: [35, 45], message: 'A little lamp and flowers.' },
        { name: 'Teddy bear', rect: [38, 32, 46, 41], point: [43, 45], message: 'A soft little friend.' },
        { name: 'Plant', rect: [62, 30, 73, 41], point: [67, 45], message: 'A happy houseplant.' },
        { name: 'Wardrobe', rect: [72, 22, 91, 41], point: [82, 45], message: 'Wardrobe customization is coming later.' },
        { name: 'Vanity', rect: [83, 45, 100, 70], point: [80, 70], message: 'A place to get ready.' },
        { name: 'Bookshelf', rect: [0, 62, 13, 90], point: [17, 75], message: 'A shelf full of little treasures.' },
        { name: 'Flower pot', rect: [6, 83, 20, 98], point: [23, 88], message: 'Fresh pink flowers.' },
        { name: 'Bunny basket', rect: [88, 74, 100, 89], point: [85, 85], message: 'A sleepy bunny plush.' }
    ];
    const sheet=PixelActors.sheet(state), sprite=document.createElement('canvas');sprite.width=48;sprite.height=64;actor.replaceChildren(sprite);
    const held = new Set();
    const keys = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', a: 'left', s: 'down', d: 'right' };
    function blocked(x, y) {
        return x < 3 || x > 97 || y < 38 || y > 98 || furniture.some(({rect:[l,t,r,b]}) => x > l-1.5 && x < r+1.5 && y > t && y < b+1);
    }
    function nearby() {
        if (player.y > 91 && Math.abs(player.x-50) < 12) return { name: 'Outside' };
        return furniture.find(f => Math.hypot(player.x-f.point[0], player.y-f.point[1]) < 7);
    }
    let messageUntil = 0;
    function interact() {
        const item = nearby();
        if (item?.name === 'Outside') { location.href = '../'; return; }
        if (item?.name === 'Bed') { Nature.syncDate(); status.textContent = 'Rested! Your village follows real-world time.'; messageUntil = performance.now()+3000; return; }
        status.textContent = item?.message || 'Walk closer to a piece of furniture.';
        messageUntil = performance.now()+3000;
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
        const dt = Math.min(.05, (now-last)/1000); last=now;
        const dx = Number(held.has('right'))-Number(held.has('left'));
        const dy = Number(held.has('down'))-Number(held.has('up'));
        const px=player.x,py=player.y;
        const speed = 22*dt/(Math.hypot(dx,dy)||1);
        if (!blocked(player.x+dx*speed,player.y)) player.x += dx*speed;
        if (!blocked(player.x,player.y+dy*speed)) player.y += dy*speed;
        PixelActors.track(player,px,py);
        const g=sprite.getContext('2d');g.clearRect(0,0,48,64);PixelActors.draw(g,sheet,{...player,x:24,y:62},now,48,64);
        actor.style.left = `${player.x}%`;
        actor.style.top = `${player.y}%`;
        const item = nearby();
        action.textContent = item?.name === 'Outside' ? 'Exit · E' : item ? `${item.name} · E` : 'Interact · E';
        if (now > messageUntil) status.textContent = item ? `Nearby: ${item.name}` : 'Explore your room';
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
