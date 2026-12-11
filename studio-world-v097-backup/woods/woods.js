(() => {
    const canvas = document.getElementById('world');
    const ctx = canvas.getContext('2d');
    const get = id => document.getElementById(id);
    const W = 760, H = 580;
    let destination = DailyWoods.current();
    const player = {x:380,y:500};
    const held = new Set();
    const keys = {ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',a:'left',s:'down',d:'right'};
    const terrain = document.createElement('canvas');
    terrain.width = W; terrain.height = H;
    const g = terrain.getContext('2d');
    const avatar = new Image();
    avatar.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(renderAvatar(state).replace('<svg ', '<svg width="370" height="475" '));
    const visitor = new Image();
    visitor.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(renderAvatar({...defaults,species:'Rabbit',hat:'None',accessory:'None'}).replace('<svg ', '<svg width="370" height="475" '));
    const objects = [
        {id:'chest',x:180,y:205,name:'Treasure chest',action:'Open chest',item:'Woodland Token',count:2},
        {id:'fruit',x:580,y:200,name:'Exotic fruit tree',action:'Harvest fruit',count:3},
        {id:'wish',x:380,y:130,name:'Wishing fountain',action:'Make a wish',item:'Wish Petal'},
        {id:'guest',x:570,y:390,name:'Traveling visitor',action:'Receive gift',item:'Traveler Ribbon'},
        {id:'exit',x:380,y:530,name:'Village trail',action:'Return to village'}
    ];
    let obstacles = [];
    let seed = 1;
    function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
    function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);}
    function oval(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();}
    function line(c,points,color,width){c.strokeStyle=color;c.lineWidth=width;c.lineJoin=c.lineCap='round';c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
    function tree(c,x,y,color){oval(c,x,y,25,7,'#42654b55');rect(c,x-5,y-35,10,35,'#795d46');rect(c,x-2,y-30,3,26,'#b89060');for(const [dx,dy,r] of [[-15,-36,20],[15,-37,20],[0,-53,25],[0,-31,24]]){oval(c,x+dx,y+dy,r,r*.8,'#48664e');oval(c,x+dx,y+dy-4,r-2,r*.7,color);oval(c,x+dx-4,y+dy-10,r*.45,r*.23,'#ffffff30');} }
    function build(){
        seed=destination.day>>>0;obstacles=[];
        rect(g,0,0,W,H,destination.ground);
        for(let i=0;i<2400;i++){const x=rand()*W,y=rand()*H;rect(g,x,y,2+rand()*4,1,i%3?'#577f5830':'#fff7c955');}
        const trails=[[[380,550],[380,130]],[[180,235],[380,260],[580,230]],[[380,420],[570,420]]];
        trails.forEach(p=>{line(g,p,'#ad9874',42);line(g,p,'#ead6a9',34);});
        for(let i=0;i<105;i++){const x=24+rand()*(W-48),y=55+rand()*(H-75);if((x>120&&x<640&&y>75&&y<550)||objects.some(o=>Math.hypot(x-o.x,y-o.y)<65))continue;tree(g,x,y,i%4?destination.leaf:'#749976');obstacles.push({x,y,r:18});}
        for(let i=0;i<180;i++){const x=35+rand()*(W-70),y=35+rand()*(H-70);if(Math.abs(x-380)<28)continue;rect(g,x,y,2,5,'#668d59');oval(g,x,y-2,3,3,i%2?'#fff3cc':'#eca6be');}
        get('destination').textContent=destination.name;
        get('description').textContent=destination.description;
        get('date').textContent=new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
    }
    function nearby(){return objects.find(o=>Math.hypot(player.x-o.x,player.y-o.y)<48);}
    function blocked(x,y){return x<28||x>W-28||y<45||y>H-25||obstacles.some(o=>Math.hypot(x-o.x,y-o.y)<o.r)||objects.some(o=>o.id!=='exit'&&Math.hypot(x-o.x,y-o.y)<15);}
    let timer;
    function notify(text){get('toast').textContent=text;get('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>get('toast').hidden=true,3500);}
    function interact(){const o=nearby();if(!o){notify('Follow the trails to discover something.');return;}if(o.id==='exit'){location.href='../';return;}const item=o.id==='fruit'?destination.fruit:o.item;if(DailyWoods.claim(destination,o.id,item,o.count||1)){notify('Found '+(o.count||1)+' × '+item+'!');}else notify('Already discovered today. Come back tomorrow.');}
    get('interact').onclick=interact;
    get('bag').onclick=()=>{held.clear();const list=get('fruitBag');list.replaceChildren();for(const [name,count] of Object.entries(Nature.data.bag)){const li=document.createElement('li');li.textContent=name+' × '+count;list.append(li);}get('bagDialog').showModal();};
    window.addEventListener('keydown',e=>{if(get('bagDialog').open)return;const k=keys[e.key]||keys[e.key.toLowerCase()];if(k){held.add(k);e.preventDefault();}if(e.key.toLowerCase()==='e'&&!e.repeat)interact();});
    window.addEventListener('keyup',e=>held.delete(keys[e.key]||keys[e.key.toLowerCase()]));
    window.addEventListener('blur',()=>held.clear());
    document.querySelectorAll('[data-dir]').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held.add(b.dataset.dir);};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>held.delete(b.dataset.dir);});
    function drawObject(o,now){const {x,y}=o,done=DailyWoods.claims(destination.day)[o.id];
        if(o.id==='fruit'){tree(ctx,x,y,destination.leaf);if(!done)for(const [dx,dy] of [[-15,-38],[15,-43],[0,-57]]){oval(ctx,x+dx,y+dy,6,6,destination.color);rect(ctx,x+dx,y+dy-8,2,4,'#5c8652');}}
        if(o.id==='chest'){oval(ctx,x,y+4,24,6,'#53664966');rect(ctx,x-21,y-20,42,25,'#6c4939');rect(ctx,x-18,y-17,36,19,'#c29459');rect(ctx,x-19,y-20,38,9,done?'#6c4939':'#d9a96c');rect(ctx,x-3,y-11,6,8,'#f5d277');}
        if(o.id==='wish'){oval(ctx,x,y,40,19,'#827f75');oval(ctx,x,y-5,36,16,'#c8c4b7');oval(ctx,x,y-7,30,12,'#77bbcc');rect(ctx,x-4,y-29,8,23,'#a5a9a6');oval(ctx,x,y-29,14,6,'#d7d4c8');for(let j=0;j<8;j++){const a=j*Math.PI/4;oval(ctx,x+Math.cos(a)*12,y-24+(now/90+j*3)%15,1.5,2,'#ecfaff');}}
        if(o.id==='guest'){line(ctx,[[x-56,y+8],[x-34,y-36],[x-12,y+8]],'#795b4a',4);ctx.fillStyle='#d7a77a';ctx.beginPath();ctx.moveTo(x-56,y+8);ctx.lineTo(x-34,y-36);ctx.lineTo(x-12,y+8);ctx.fill();oval(ctx,x+22,y+5,12,5,'#87715b');oval(ctx,x+22,y-2,6,9+Math.sin(now/150)*2,'#efab59');if(visitor.complete&&visitor.naturalWidth)ctx.drawImage(visitor,x-14,y-40,28,36);}
        if(o.id==='exit'){rect(ctx,x-30,y-12,60,4,'#937453');rect(ctx,x-28,y-12,4,19,'#937453');rect(ctx,x+24,y-12,4,19,'#937453');}
        ctx.font='bold 10px sans-serif';ctx.textAlign='center';const label=o.name+(done?' ✓':'');const w=ctx.measureText(label).width;rect(ctx,x-w/2-4,y+13,w+8,15,'#fff4dd');ctx.fillStyle='#594638';ctx.fillText(label,x,y+24);
    }
    build();let last=performance.now(),journalTime=0;
    function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;const next=DailyWoods.current();if(next.day!==destination.day){destination=next;player.x=380;player.y=500;build();notify('A new daily destination has arrived!');}
        const dx=Number(held.has('right'))-Number(held.has('left')),dy=Number(held.has('down'))-Number(held.has('up'));const speed=110*dt/(Math.hypot(dx,dy)||1);if(!blocked(player.x+dx*speed,player.y))player.x+=dx*speed;if(!blocked(player.x,player.y+dy*speed))player.y+=dy*speed;
        const cw=Math.max(1,Math.round(canvas.clientWidth/2)),ch=Math.max(1,Math.round(canvas.clientHeight/2));if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}ctx.imageSmoothingEnabled=false;const scale=Math.max(cw/W,ch/H);const vw=cw/scale,vh=ch/scale;const cx=Math.max(0,Math.min(W-vw,player.x-vw/2)),cy=Math.max(0,Math.min(H-vh,player.y-vh/2));ctx.setTransform(scale,0,0,scale,-cx*scale,-cy*scale);ctx.drawImage(terrain,0,0);objects.filter(o=>o.y<=player.y).forEach(o=>drawObject(o,now));oval(ctx,player.x,player.y,10,3,'#42654b77');if(avatar.complete&&avatar.naturalWidth)ctx.drawImage(avatar,player.x-15,player.y-39,30,39);objects.filter(o=>o.y>player.y).forEach(o=>drawObject(o,now));ctx.resetTransform();const hour=new Date().getHours();if(hour<6||hour>=19)rect(ctx,0,0,cw,ch,'#27345b55');
        const o=nearby();get('interact').textContent=(o?o.action:'Explore')+' · E';if(now-journalTime>200){journalTime=now;const journal=get('journal');journal.replaceChildren();for(const o of objects.filter(o=>o.id!=='exit')){const li=document.createElement('li');li.textContent=(DailyWoods.claims(destination.day)[o.id]?'✓ ':'○ ')+o.name;journal.append(li);}const mini=get('mini'),m=mini.getContext('2d');m.drawImage(terrain,0,0,mini.width,mini.height);for(const o of objects)oval(m,o.x/W*mini.width,o.y/H*mini.height,4,4,'#a67c54');oval(m,player.x/W*mini.width,player.y/H*mini.height,4,4,'#d65e66');}requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
