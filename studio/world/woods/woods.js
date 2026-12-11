(() => {
    const canvas = document.getElementById('world');
    const ctx = canvas.getContext('2d');
    const get = id => document.getElementById(id);
    const W = 760, H = 580;
    let destination = DailyWoods.current();
    if (!Developer.active) { Nature.data.trail=destination.index; Nature.save(); }
    Journal.record("visit");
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
    const originalObjects = [
        {id:'chest',x:180,y:205,name:'Treasure chest',action:'Open chest',item:'Woodland Token',count:2},
        {id:'fruit',x:580,y:200,name:'Exotic fruit tree',action:'Harvest fruit',count:3},
        {id:'wish',x:380,y:130,name:'Wishing fountain',action:'Make a wish',item:'Wish Petal'},
        {id:'guest',x:570,y:390,name:'Traveling visitor',action:'Receive gift',item:'Traveler Ribbon'},
        {id:'exit',x:380,y:530,name:'Village trail',action:'Return to village'}
    ];
    let objects = [], trial = null, layout;
    const exit = originalObjects[4];
    function configure(){
        const k=destination.kind;
        trial=null;
        if(k==='mystery'||k==='gem')objects=[{id:'chest',x:380,y:240,name:'Hidden chest',action:'Open chest',item:k==='gem'?'Jade Gem':'Woodland Token',count:k==='gem'?1:5},exit];
        else if(k==='honey')objects=[...[[230,190],[530,190],[380,340]].map(([x,y],i)=>({id:'hive'+i,x,y,name:'Honeycomb hive',action:'Gather honey',item:'Honey',count:2})),exit];
        else if(k==='timber'||k==='petal')objects=[{id:'trial',x:380,y:465,name:'Trial stone',action:'Start trial'},exit];
        else if(k==='memory')objects=[{id:'chest',name:'Lost memory',action:'Recover memory',item:'Memory Fragment'}, {id:'owl',name:'Woodland owl',action:'Speak with owl'},exit];
        else if(['whisper','colorless','reflection','cloud'].includes(k)) {
            const items={whisper:'Whisper Petal',colorless:'Rainbow Essence',reflection:'Mirror Pearl',cloud:'Cloud Cotton'};
            objects=[{id:'chest',name:'Woodland discovery',action:'Collect discovery',item:items[k]}, {id:'token',name:'Woodland tokens',action:'Collect tokens',item:'Woodland Token',count:3},exit];
        } else objects=originalObjects;
        layout=WoodsLayouts.layouts[destination.index];
        objects=objects.map((o,i)=>o.id==='exit'?{...o}:{...o,x:layout.spots[i][0],y:layout.spots[i][1]});
        get('trialStatus').hidden=true;
    }
    let obstacles = [];
    let seed = 1;
    function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
    function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);}
    function oval(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();}
    function line(c,points,color,width){c.strokeStyle=color;c.lineWidth=width;c.lineJoin=c.lineCap='round';c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
    function tree(c,x,y,color){oval(c,x,y,25,7,'#42654b55');rect(c,x-5,y-35,10,35,'#795d46');rect(c,x-2,y-30,3,26,'#b89060');for(const [dx,dy,r] of [[-15,-36,20],[15,-37,20],[0,-53,25],[0,-31,24]]){oval(c,x+dx,y+dy,r,r*.8,'#48664e');oval(c,x+dx,y+dy-4,r-2,r*.7,color);oval(c,x+dx-4,y+dy-10,r*.45,r*.23,'#ffffff30');} }
    function build(){
        configure();seed=destination.day>>>0;obstacles=[];
        const restored=destination.kind==='colorless'&&Research.done('colorless');
        if(restored)destination={...destination,ground:'#b4c98b',leaf:'#d8a4c9'};
        rect(g,0,0,W,H,layout.water?'#568da8':'#365f49');
        function shape(s,color){if(s.oval)oval(g,s.x+s.w/2,s.y+s.h/2,s.w/2,s.h/2,color);else rect(g,s.x,s.y,s.w,s.h,color);}
        if(layout.water)for(let i=0;i<250;i++){const x=rand()*W,y=rand()*H;rect(g,x,y,5+rand()*15,1,'#95cbd2');}
        for(const s of layout.land)shape(s,layout.water?'#d7c49a':'#76955b');
        for(const s of layout.land)shape({...s,x:s.x+3,y:s.y+3,w:s.w-6,h:s.h-6},destination.ground);
        for(const s of layout.holes||[])shape(s,'#568da8');
        if(destination.index===2||destination.kind==='cloud'){rect(g,300,245,160,65,'#b58b60');for(let x=302;x<460;x+=10)rect(g,x,248,8,59,'#d3aa77');}
        line(g,[[380,570],[380,480]],'#dac99f',34);
        for(let i=0;i<2400;i++){const x=rand()*W,y=rand()*H;if(WoodsLayouts.walkable(layout,x,y))rect(g,x,y,2+rand()*4,1,i%3?'#577f5830':'#fff7c955');}
        if(destination.kind==='gem')for(const [x,y] of [[170,120],[610,340],[330,420]]){oval(g,x,y,20,9,'#7c887d');for(let j=0;j<3;j++){g.fillStyle=['#6b9ca5','#a7d9cd','#c5e8d9'][j];g.beginPath();g.moveTo(x-12+j*10,y);g.lineTo(x-8+j*10,y-28+j*5);g.lineTo(x+1+j*10,y-13);g.lineTo(x+4+j*10,y);g.fill();}obstacles.push({x,y,r:16});}
        for(let i=0;i<220;i++){const x=24+rand()*(W-48),y=55+rand()*(H-75);if(WoodsLayouts.walkable(layout,x,y)||objects.some(o=>Math.hypot(x-o.x,y-o.y)<65)||obstacles.some(o=>Math.hypot(x-o.x,y-o.y)<35))continue;if(layout.water)continue;tree(g,x,y,i%4?destination.leaf:'#284f3d');obstacles.push({x,y,r:18});}
        for(let i=0;i<200;i++){const x=35+rand()*(W-70),y=35+rand()*(H-70);if(!WoodsLayouts.walkable(layout,x,y)||Math.abs(x-380)<28)continue;rect(g,x,y,2,5,'#668d59');oval(g,x,y-2,3,3,destination.kind==='colorless'&&!restored?'#b9bab8':i%2?'#fff3cc':'#eca6be');}
        if(destination.kind==='petal'){for(const f of WoodlandTrials.flowers)line(g,[[380,440],[f.x, f.y]],'#e0d3a6',14);}
        if(destination.kind==='timber'){for(let x=90;x<680;x+=30){rect(g,x,85,15,3,'#d6bd8d');rect(g,x,463,15,3,'#d6bd8d');}}
        get('destination').textContent=destination.name;
        get('description').textContent=destination.description+' · '+layout.name+(Research.done(destination.kind)?' · Research complete':'');
        get('date').textContent=new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
    }
    function nearby(){return objects.find(o=>Math.hypot(player.x-o.x,player.y-o.y)<48);}
    function blocked(x,y){if(trial&&['countdown','running'].includes(trial.status))return x<88||x>672||y<90||y>465;return x<28||x>W-28||y<45||y>H-25||!WoodsLayouts.walkable(layout,x,y)||obstacles.some(o=>Math.hypot(x-o.x,y-o.y)<o.r)||objects.some(o=>o.id!=='exit'&&Math.hypot(x-o.x,y-o.y)<15);}
    let timer;
    function notify(text){get('toast').textContent=text;get('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>get('toast').hidden=true,3500);}
    function interact(){if(trial&&['countdown','running'].includes(trial.status)){notify('Finish the trial first.');return;}const o=nearby();if(!o){notify('Follow the trails to discover something.');return;}if(o.id==='exit'){location.href='../';return;}
        if (Research.definitions[destination.kind] && (o.id==='chest' || o.id.startsWith('hive'))) {
            if (!Research.done(destination.kind)) {
                held.clear(); Research.open(destination.kind, () => { notify('Research recorded in your journal!'); build(); }); return;
            }
        }if(o.id==='owl') {
            if(Community.data.residents.some(r=>r.id==='owl')){notify('The library wish is waiting in your village journal.');return;}
            if(Developer.active){notify('Preview only: invitations are not saved.');return;}
            if(!Research.done('memory')){notify('Reconstruct the reading room story first, then return to the owl.');return;}
            if(!Nature.data.story?.finished||Story.rank().chapter<2){notify('The owl hopes to meet you again after you reach First Sprouts.');return;}
            held.clear();const d=document.createElement('dialog');const h=document.createElement('h2');h.textContent='The keeper of forgotten stories';const p=document.createElement('p');p.textContent='I dream of a library where everyone can share the stories of these woods. Would you welcome me to your village?';d.append(h,p);
            for(const [label,yes] of [['Invite the owl',true],['Maybe later',false]]){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{if(yes)notify(Community.invite('owl')?'Invitation accepted! Open Wishes in your village journal.':'No available resident slot.');d.close();};d.append(b);}d.onclose=()=>d.remove();document.body.append(d);d.showModal();return;
        }if(o.id==='trial'){
        if(DailyWoods.claims(destination.day).trial){notify('Reward already claimed today.');return;}
        player.x=380;player.y=410;trial=WoodlandTrials.create(destination.kind,performance.now(),destination.day);get('trialStatus').hidden=false;return;
        }const item=o.id==='fruit'?destination.fruit:o.item;if(DailyWoods.claim(destination,o.id,item,o.count||1)){if(o.id.startsWith('hive')){Nature.data.bag.Beeswax=(Nature.data.bag.Beeswax||0)+1;Nature.save();notify('Found 2 Honey and 1 Beeswax!');}else notify('Found '+(o.count||1)+' × '+item+'!');}else notify('Already discovered today. Come back tomorrow.');}
    get('interact').onclick=interact;
    get('trails').onclick=()=>{
        if (trial && ['countdown','running'].includes(trial.status)) return;
        held.clear(); const d=document.createElement('dialog');
        const h=document.createElement('h2'); h.textContent='Choose a woodland research trail'; d.append(h);
        DailyWoods.destinations.forEach((t,i)=>{
            const b=document.createElement('button'); b.textContent=t.name+(Research.done(t.kind)?' · Researched':'');
            b.onclick=()=>{location.href='?'+(Developer.active?'preview':'trail')+'='+i;}; d.append(b);
        });
        const close=document.createElement('button'); close.textContent='Close'; close.onclick=()=>d.close(); d.append(close);
        d.onclose=()=>d.remove(); document.body.append(d); d.showModal();
    };
    get('bag').onclick=()=>{if(trial&&['countdown','running'].includes(trial.status)){notify('Finish the trial before opening your bag.');return;}held.clear();const list=get('fruitBag');list.replaceChildren();for(const [name,count] of Object.entries(Nature.data.bag)){const li=document.createElement('li');li.textContent=name+' × '+count;list.append(li);}get('bagDialog').showModal();};
    window.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]'))return;const k=keys[e.key]||keys[e.key.toLowerCase()];if(k){held.add(k);e.preventDefault();}if(e.key.toLowerCase()==='e'&&!e.repeat)interact();});
    window.addEventListener('keyup',e=>held.delete(keys[e.key]||keys[e.key.toLowerCase()]));
    window.addEventListener('blur',()=>held.clear());
    document.querySelectorAll('[data-dir]').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held.add(b.dataset.dir);};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>held.delete(b.dataset.dir);});
    function drawObject(o,now){const {x,y}=o,done=DailyWoods.claims(destination.day)[o.id];
        if(o.id==='fruit'){tree(ctx,x,y,destination.leaf);if(!done)for(const [dx,dy] of [[-15,-38],[15,-43],[0,-57]]){oval(ctx,x+dx,y+dy,6,6,destination.color);rect(ctx,x+dx,y+dy-8,2,4,'#5c8652');}}
        if(o.id==='chest'||o.id==='token'){oval(ctx,x,y+4,24,6,'#53664966');rect(ctx,x-21,y-20,42,25,'#6c4939');rect(ctx,x-18,y-17,36,19,'#c29459');rect(ctx,x-19,y-20,38,9,done?'#6c4939':'#d9a96c');rect(ctx,x-3,y-11,6,8,'#f5d277');}
        if(o.id==='wish'){oval(ctx,x,y,40,19,'#827f75');oval(ctx,x,y-5,36,16,'#c8c4b7');oval(ctx,x,y-7,30,12,'#77bbcc');rect(ctx,x-4,y-29,8,23,'#a5a9a6');oval(ctx,x,y-29,14,6,'#d7d4c8');for(let j=0;j<8;j++){const a=j*Math.PI/4;oval(ctx,x+Math.cos(a)*12,y-24+(now/90+j*3)%15,1.5,2,'#ecfaff');}}
        if(o.id==='owl'){
            oval(ctx,x,y,17,5,'#53664966');oval(ctx,x,y-16,15,19,'#967a62');oval(ctx,x-6,y-24,8,8,'#f3dfbc');oval(ctx,x+6,y-24,8,8,'#f3dfbc');oval(ctx,x-6,y-24,2,3,'#493d39');oval(ctx,x+6,y-24,2,3,'#493d39');rect(ctx,x-2,y-19,4,4,'#dbac64');
        }
        if(o.id==='guest'){line(ctx,[[x-56,y+8],[x-34,y-36],[x-12,y+8]],'#795b4a',4);ctx.fillStyle='#d7a77a';ctx.beginPath();ctx.moveTo(x-56,y+8);ctx.lineTo(x-34,y-36);ctx.lineTo(x-12,y+8);ctx.fill();oval(ctx,x+22,y+5,12,5,'#87715b');oval(ctx,x+22,y-2,6,9+Math.sin(now/150)*2,'#efab59');if(visitor.complete&&visitor.naturalWidth)ctx.drawImage(visitor,x-14,y-40,28,36);}
        if(o.id.startsWith('hive')){tree(ctx,x,y,'#78964e');for(let j=0;j<5;j++)oval(ctx,x,y-36+j*5,15-Math.abs(2-j)*2,5,done?'#aa9560':'#e6b84f');oval(ctx,x,y-18,5,3,'#775634');for(let j=0;j<4;j++){const a=now/420+j*1.6,bx=x+Math.cos(a)*27,by=y-35+Math.sin(a*1.2)*16;oval(ctx,bx,by,4,2,'#eabf4c');rect(ctx,bx-1,by-2,2,4,'#594638');oval(ctx,bx,by-4,3,2,'#fff8dd');}}
        if(o.id==='trial'){oval(ctx,x,y,19,10,'#8a9381');oval(ctx,x,y-5,15,8,'#c1c9a5');ctx.fillStyle='#fff4cc';ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillText('✦',x,y-1);}
        if(o.id==='exit'){rect(ctx,x-30,y-12,60,4,'#937453');rect(ctx,x-28,y-12,4,19,'#937453');rect(ctx,x+24,y-12,4,19,'#937453');}
        ctx.font='bold 10px sans-serif';ctx.textAlign='center';const label=o.name+(done?' ✓':'');const w=ctx.measureText(label).width;rect(ctx,x-w/2-4,y+13,w+8,15,'#fff4dd');ctx.fillStyle='#594638';ctx.fillText(label,x,y+24);
    }
    function drawTrial(now){
        if(destination.kind==='petal')for(const f of WoodlandTrials.flowers){
            oval(ctx,f.x,f.y,36,22,'#7b9c62');
            for(let j=0;j<7;j++){const a=j/7*Math.PI*2;oval(ctx,f.x+Math.cos(a)*19,f.y+Math.sin(a)*13,13,10,'#6c805a');oval(ctx,f.x+Math.cos(a)*19,f.y+Math.sin(a)*13-2,12,9,f.color);}
            oval(ctx,f.x,f.y,10,8,'#e6b94f');ctx.textAlign='center';ctx.font='bold 12px sans-serif';ctx.fillStyle='#594638';ctx.fillText(f.symbol,f.x,f.y+4);ctx.fillText(f.name,f.x,f.y+35);
        }
        if(!trial||!['countdown','running'].includes(trial.status))return;
        const elapsed=(now-trial.start)/1000;
        if(elapsed>=0&&trial.kind==='timber')for(const l of WoodlandTrials.logs(elapsed)){
            if(l.warning){oval(ctx,l.x,l.y,20,12,'#f2bb6688');continue;}
            ctx.save();ctx.translate(l.x,l.y);if(!l.horizontal)ctx.rotate(Math.PI/2);rect(ctx,-34,-10,68,20,'#694c39');rect(ctx,-32,-8,64,16,'#a77a50');line(ctx,[[-30,-4],[26,-4]],'#d6a372',2);oval(ctx,30,0,8,10,'#e0b881');oval(ctx,30,0,4,6,'#a77a50');ctx.restore();
        }
        const f=WoodlandTrials.flowers[trial.order[trial.round]];
        get('trialStatus').textContent=elapsed<0?'Ready… '+Math.ceil(-elapsed):trial.kind==='timber'?'Dodge logs · '+Math.max(0,Math.ceil(10-elapsed))+'s':f?'Reach '+f.name+' '+f.symbol+' · '+Math.max(0,Math.ceil((trial.round+1)*5-elapsed))+'s · '+(trial.round+1)+'/6':'';
    }
    function updateTrial(now){
        if(!trial||!['countdown','running'].includes(trial.status))return;
        WoodlandTrials.tick(trial,now,player);
        if(trial.status==='won'){
            const item=trial.kind==='timber'?'Amber Gem':'Rainbow Gem';DailyWoods.claim(destination,'trial',item);get('trialStatus').textContent='Success! '+item+' collected.';notify('Trial complete!');player.x=380;player.y=440;
        }else if(trial.status==='lost'){get('trialStatus').textContent='Try again at the trial stone.';notify('Trial ended — no items lost.');player.x=380;player.y=440;}
    }
    build();let last=performance.now(),journalTime=0;
    function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;const next=DailyWoods.current();if(next.day!==destination.day){destination=next;player.x=380;player.y=500;build();notify('Trail supplies have refreshed.');}
        const dx=Number(held.has('right'))-Number(held.has('left')),dy=Number(held.has('down'))-Number(held.has('up'));const speed=110*dt/(Math.hypot(dx,dy)||1);if(!blocked(player.x+dx*speed,player.y))player.x+=dx*speed;if(!blocked(player.x,player.y+dy*speed))player.y+=dy*speed;
        updateTrial(now);
        const cw=Math.max(1,Math.round(canvas.clientWidth/2)),ch=Math.max(1,Math.round(canvas.clientHeight/2));if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}ctx.imageSmoothingEnabled=false;const fit=destination.kind==='timber'||destination.kind==='petal';const scale=fit?Math.min(cw/W,ch/H):Math.max(cw/W,ch/H);const vw=cw/scale,vh=ch/scale;const cx=Math.max(0,Math.min(W-vw,player.x-vw/2)),cy=Math.max(0,Math.min(H-vh,player.y-vh/2));ctx.resetTransform();rect(ctx,0,0,cw,ch,'#365f49');ctx.setTransform(scale,0,0,scale,fit?(cw-W*scale)/2:-cx*scale,fit?(ch-H*scale)/2:-cy*scale);ctx.drawImage(terrain,0,0);drawTrial(now);objects.filter(o=>o.y<=player.y).forEach(o=>drawObject(o,now));oval(ctx,player.x,player.y,10,3,'#42654b77');if(avatar.complete&&avatar.naturalWidth)ctx.drawImage(avatar,player.x-15,player.y-39,30,39);objects.filter(o=>o.y>player.y).forEach(o=>drawObject(o,now));ctx.resetTransform();const hour=new Date().getHours();if(hour<6||hour>=19)rect(ctx,0,0,cw,ch,'#27345b55');
        const o=nearby();get('interact').textContent=(o?o.action:'Explore')+' · E';if(now-journalTime>200){journalTime=now;const journal=get('journal');journal.replaceChildren();if(Research.definitions[destination.kind]){const entry=document.createElement('li');entry.textContent=(Research.done(destination.kind)?'✓ ':'○ ')+Research.definitions[destination.kind].title;journal.append(entry);}for(const o of objects.filter(o=>o.id!=='exit')){const li=document.createElement('li');li.textContent=(DailyWoods.claims(destination.day)[o.id]?'✓ ':'○ ')+o.name;journal.append(li);}const mini=get('mini'),m=mini.getContext('2d');m.drawImage(terrain,0,0,mini.width,mini.height);for(const o of objects)oval(m,o.x/W*mini.width,o.y/H*mini.height,4,4,'#a67c54');oval(m,player.x/W*mini.width,player.y/H*mini.height,4,4,'#d65e66');}requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
