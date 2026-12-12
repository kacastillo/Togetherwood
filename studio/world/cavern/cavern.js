// A fixed, hand-authored maze. Open passages are also the collision map.
(() => {
    if(Nature.demo && !CavernQuest.data.accepted) CavernQuest.accept();
    if(!Story.data.finished || !Hannah.unlocked() || !CavernQuest.data.accepted){location.replace('../swamp/');return;}
    const map = [
        '#################',
        '#.....#.........#',
        '#.###.#.#######.#',
        '#...#.#.#.....#.#',
        '###.#.#.#.###.#.#',
        '#...#...#.#.#...#',
        '#.#######.#.###.#',
        '#.........#.....#',
        '#.#############.#',
        '#...............#',
        '#################'
    ];
    const S=64,W=map[0].length*S,H=map.length*S;
    const canvas=document.getElementById('swamp'),g=canvas.getContext('2d');
    const terrain=document.createElement('canvas');terrain.width=W;terrain.height=H;const t=terrain.getContext('2d');
    const $=id=>document.getElementById(id),q=CavernQuest.data;
    const center=(x,y)=>({x:(x+.5)*S,y:(y+.5)*S});
    const player={...center(1,9),facing:3};
    const actor=PixelActors.sheet(state), held=new Set();
    const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',a:'left',s:'down',d:'right'};
    const open=(x,y)=>map[Math.floor(y/S)]?.[Math.floor(x/S)]==='.';
    const blocked=(x,y)=>[[-7,-5],[7,-5],[-7,5],[7,5]].some(([a,b])=>!open(x+a,y+b));
    let seed=127;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const rect=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h);};
    const poly=(c,pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();};
    const ellipse=(c,x,y,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();};
    const colors={amber:'#ffd28a',violet:'#b79af1',cyan:'#84ebdd',rose:'#f2a1c9'};
    function gem(c,x,y,col,size=1){c.save();c.translate(x,y);c.scale(size,size);ellipse(c,0,0,17,7,col+'33');poly(c,[[-8,0],[-10,-13],[-3,-29],[4,-23],[9,-10],[5,0]],'#34334b');poly(c,[[-7,-2],[-7,-13],[-3,-25],[3,-21],[6,-10],[3,-2]],col);poly(c,[[-3,-25],[0,-12],[-7,-13]],'#fff3df');poly(c,[[0,-12],[3,-21],[6,-10],[3,-2]],'#51436e66');c.restore();}
    for(let y=0;y<map.length;y++)for(let x=0;x<map[y].length;x++){
        const px=x*S,py=y*S,wall=map[y][x]==='#';
        rect(t,px,py,S,S,wall?'#29283e':'#55465e');
        for(let i=0;i<30;i++){const a=px+rand()*60,b=py+rand()*60;rect(t,a,b,2+rand()*5,2+rand()*3,wall?'#39354d':i%2?'#66536d':'#493c54');}
        if(wall){for(let r=0;r<4;r++)for(let j=0;j<3;j++){const a=px+j*21+(r%2)*3,b=py+r*16;rect(t,a,b,19,14,'#433d55');rect(t,a+1,b+1,16,3,'#655b76');if(rand()<.3)rect(t,a+2,b+3,5,4,'#748354');}if(rand()<.65)gem(t,px+32,py+51,Object.values(colors)[Math.floor(rand()*4)],.8+rand()*.6);}
    }
    const targets=[{...center(1,7),id:'cap-a',label:'Spore guardian'},{...center(9,3),id:'cap-b',label:'Spore guardian'},{...center(15,7),id:'cap-c',label:'Spore guardian'},{...center(15,1),id:'gems',label:'Align crystal lattice'},{...center(13,1),id:'necklace',label:'Recover necklace'},{...center(1,9),id:'exit',label:'Return to Shroomswamp'}];
    // Guardians occupy branches of the maze; a pulse challenge calms them rather than harming them.
    let noticeTimer;function notice(s){$('notice').textContent=s;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').textContent='',4000);}
    const dialog=$('challenge');
    function button(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;$('choices').append(b);return b;}
    function challenge(title,copy){held.clear();$('challengeTitle').textContent=title;$('challengeText').textContent=copy;$('choices').replaceChildren();dialog.showModal();}
    function guardian(p){
        let hits=0, round=0;
        const signals=['Amber','Violet','Cyan'];
        const responses=['Shade','Mist','Warmth'];
        challenge('Spore guardian duel','Counter three spore attacks to defeat the guardian peacefully.');
        function next(){
            const signal=(round+targets.indexOf(p))%3;
            $('challengeText').textContent=`Incoming ${signals[signal]} spores! Counter with the right response. Wins ${hits}/3. Amber → Shade · Violet → Mist · Cyan → Warmth.`;
            $('choices').replaceChildren();
            for(const name of responses)button(name,()=>{
                if(name===responses[signal])hits++;else hits=Math.max(0,hits-1);
                round++;
                if(hits===3){if(CavernQuest.defeat(p.id))notice('Guardian defeated — it settles into a peaceful mushroom patch.');dialog.close();}else next();
            });
        }
        next();
    }
    function lattice(){if(!CavernQuest.enemies.every(id=>q.defeated.includes(id))){notice('Calm all three spore guardians first.');return;}if(q.gems){notice('The lattice is aligned.');return;}let seq=[];challenge('Crystal lattice','Follow the inscription: warm sun, violet dusk, cyan water, rose dawn.');function draw(){ $('choices').replaceChildren();for(const name of Object.keys(colors)){const b=button(name,()=>{seq.push(name);if(seq.length===4){if(CavernQuest.align(seq)){dialog.close();notice('The necklace chamber is ready.');}else{seq=[];$('challengeText').textContent='Try again: warm sun, violet dusk, cyan water, rose dawn.';draw();}}else{$('challengeText').textContent=`Selected: ${seq.join(' · ')}. Continue the inscription.`;}});b.style.borderColor=colors[name];}}draw();}
    function near(){return targets.filter(p=>!CavernQuest.enemies.includes(p.id)||!q.defeated.includes(p.id)).sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y)).find(p=>Math.hypot(p.x-player.x,p.y-player.y)<29);}
    function interact(){if(dialog.open)return;const p=near();if(!p)return;if(p.id==='exit')location.href='../swamp/?from=cavern';else if(p.id==='gems')lattice();else if(p.id==='necklace'){if(CavernQuest.collect())notice('Necklace recovered! Return to Hannah.');else notice(q.found?'The pedestal is empty.':'Align the crystal lattice first.');}else guardian(p);}
    $('action').onclick=interact;window.addEventListener('keydown',e=>{if(dialog.open)return;const k=keys[e.key]||keys[e.key.toLowerCase()];if(k){e.preventDefault();held.add(k);}if(e.key.toLowerCase()==='e'&&!e.repeat)interact();});window.addEventListener('keyup',e=>held.delete(keys[e.key]||keys[e.key.toLowerCase()]));window.addEventListener('blur',()=>held.clear());
    for(const b of document.querySelectorAll('[data-dir]')){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held.add(b.dataset.dir);};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>held.delete(b.dataset.dir);}
    function mushroom(x,y,now){const bob=Math.sin(now/260)*2;ellipse(g,x,y,12,4,'#27223888');rect(g,x-6,y-15+bob,12,14,'#e4c5a3');ellipse(g,x,y-17+bob,15,9,'#a6526c');ellipse(g,x-2,y-20+bob,11,5,'#d77c87');for(const [a,b] of [[-8,-20],[3,-23],[8,-17]])rect(g,x+a,y+b+bob,3,2,'#ffe5b9');rect(g,x-3,y-10+bob,2,3,'#473747');rect(g,x+3,y-10+bob,2,3,'#473747');}
    let last=0;function frame(now){const dt=Math.min(.05,(now-last)/1000||0);last=now;let dx=Number(held.has('right'))-Number(held.has('left')),dy=Number(held.has('down'))-Number(held.has('up'));if(dx&&dy){dx*=.707;dy*=.707;}const ox=player.x,oy=player.y;if(!dialog.open){if(!blocked(ox+dx*110*dt,oy))player.x+=dx*110*dt;if(!blocked(player.x,oy+dy*110*dt))player.y+=dy*110*dt;}PixelActors.track(player,ox,oy);
        const scale=Math.max(1,Math.min(2,Math.floor(Math.min(innerWidth/390,innerHeight/300)*2)/2));canvas.width=Math.ceil(innerWidth/scale);canvas.height=Math.ceil(innerHeight/scale);g.imageSmoothingEnabled=false;const cx=Math.max(0,Math.min(W-canvas.width,player.x-canvas.width/2)),cy=Math.max(0,Math.min(H-canvas.height,player.y-canvas.height/2));rect(g,0,0,canvas.width,canvas.height,'#191827');g.save();g.translate(-Math.round(cx),-Math.round(cy));g.drawImage(terrain,0,0);
        for(const p of targets){if(CavernQuest.enemies.includes(p.id)){if(!q.defeated.includes(p.id))mushroom(p.x,p.y,now);}else if(p.id==='gems'){Object.values(colors).forEach((c,i)=>gem(g,p.x-20+i*13,p.y,c,.8));}else if(p.id==='necklace'&&!q.found){rect(g,p.x-13,p.y-9,26,10,'#9c8a9a');ellipse(g,p.x,p.y-19,9,6,'#e7b96b');ellipse(g,p.x,p.y-19,6,4,'#55465e');gem(g,p.x,p.y-11,'#f2a1c9',.3);}else if(p.id==='exit'){rect(g,p.x-16,p.y+8,32,5,'#aa8f76');}}
        PixelActors.draw(g,actor,player,now,34,46);g.restore();const p=near();$('action').hidden=!p;if(p)$('action').textContent=p.label+' · E';$('progress').textContent=`Guardians ${q.defeated.length}/3 · Crystals ${q.gems?'aligned':'unaligned'} · ${q.found?'Necklace recovered':'Find the necklace'}`;requestAnimationFrame(frame);}
    if(Developer.enabled)window.cavernGeometry={map,targets,blocked,player};requestAnimationFrame(frame);
})();
