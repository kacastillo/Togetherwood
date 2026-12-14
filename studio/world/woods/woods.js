(async () => {
    await EnvironmentArt.load();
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
    const avatar = PixelActors.sheet(state);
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
        if(k==='mystery'||k==='gem'||k==='darkwood')objects=[{id:'chest',x:380,y:240,name:'Hidden discovery',action:'Open chest',item:k==='gem'?'Jade Gem':'Woodland Token',count:k==='gem'?1:5},exit];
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
    let obstacles = [], hedges = [], mazePaths = [];
    const isChest = o => o.id === 'chest' || o.id === 'token';
    const hiddenObject = o => isChest(o) || o.id==='secretGate';
    function clearSight(o){
        const steps=Math.ceil(Math.hypot(player.x-o.x,player.y-o.y)/4);
        for(let i=1;i<steps;i++){
            const x=player.x+(o.x-player.x)*i/steps,y=player.y+(o.y-player.y)*i/steps;
            if(hedges.some(h=>x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h))return false;
        }
        return true;
    }
    const visible = o => !hiddenObject(o) || (Math.hypot(player.x-o.x,player.y-o.y)<110&&clearSight(o));
    let seed = 1;
    function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
    function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);}
    function oval(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();}
    function line(c,points,color,width){c.strokeStyle=color;c.lineWidth=width;c.lineJoin=c.lineCap='round';c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
    function fillLandPattern(alpha=.4,name=EnvironmentArt.config.ground||'v22-grass-soft'){ const p=EnvironmentArt.pattern(g,name); if(!p)return; g.save(); g.globalAlpha=alpha; g.beginPath(); for(const s of layout.land){ if(s.oval){ g.moveTo(s.x+s.w,s.y+s.h/2); g.ellipse(s.x+s.w/2,s.y+s.h/2,s.w/2,s.h/2,0,0,Math.PI*2);} else { g.rect(s.x,s.y,s.w,s.h);} } g.clip(); g.fillStyle=p; g.fillRect(0,0,W,H); g.restore(); }
    function tree(c,x,y,color){if(EnvironmentArt.style!=='legacy'&&destination.kind!=='colorless'&&destination.kind!=='cloud'){const palette=destination.index===0?['oak','blossom','whiteblossom','smalloak']:destination.index===1?['autumn','oak','pine','smalloak']:['oak','pine','pine2','smalloak'];let n=palette[Math.abs(Math.floor(x*7+y*3))%4];if(destination.kind==='mystery'||destination.kind==='memory'||destination.kind==='darkwood'||destination.index===3)n=n==='pine'||n==='pine2'?'dark-pine':'dark-oak';if(EnvironmentArt.fitted(c,n,x-35,y-94,70,94))return;}oval(c,x,y,25,7,'#42654b55');rect(c,x-5,y-35,10,35,'#795d46');rect(c,x-2,y-30,3,26,'#b89060');for(const [dx,dy,r] of [[-15,-36,20],[15,-37,20],[0,-53,25],[0,-31,24]]){oval(c,x+dx,y+dy,r,r*.8,'#48664e');oval(c,x+dx,y+dy-4,r-2,r*.7,color);oval(c,x+dx-4,y+dy-10,r*.45,r*.23,'#ffffff30');} }
    // A seeded depth-first maze. Every cell is connected to the entrance.
    function makeMaze(){
        const cols=7, rows=5, stepX=80, stepY=80, left=100, top=70;
        const cells=Array.from({length:cols*rows},()=>({seen:false,open:new Set()}));
        const start=4*cols+3, stack=[start];cells[start].seen=true;
        const dirs=[[0,-1,'n','s'],[1,0,'e','w'],[0,1,'s','n'],[-1,0,'w','e']];
        const distance=Array(cells.length).fill(0);
        while(stack.length){
            const i=stack.at(-1), x=i%cols,y=Math.floor(i/cols);
            const next=dirs.filter(([dx,dy])=>x+dx>=0&&x+dx<cols&&y+dy>=0&&y+dy<rows&&!cells[(y+dy)*cols+x+dx].seen);
            if(!next.length){stack.pop();continue;}
            const [dx,dy,a,b]=next[Math.floor(rand()*next.length)], j=(y+dy)*cols+x+dx;
            cells[i].open.add(a);cells[j].open.add(b);cells[j].seen=true;distance[j]=distance[i]+1;stack.push(j);
        }
        function wall(x,y,w,h){hedges.push({x,y,w,h});}
        for(let i=0;i<cells.length;i++){
            const x=left+i%cols*stepX,y=top+Math.floor(i/cols)*stepY,c=cells[i];
            for(const [dx,dy,a] of dirs)if(c.open.has(a))mazePaths.push([[x+40,y+40],[x+40+dx*40,y+40+dy*40]]);
            if(i===start)mazePaths.push([[x+40,y+40],[380,500]]);
            if(!c.open.has('n'))wall(x-6,y-6,stepX+12,12);
            if(!c.open.has('w'))wall(x-6,y-6,12,stepY+12);
            if(i%cols===cols-1)wall(x+stepX-6,y-6,12,stepY+12);
            if(Math.floor(i/cols)===rows-1&&i!==start)wall(x-6,y+stepY-6,stepX+12,12);
        }
        const far=distance.map((d,i)=>({d,i})).sort((a,b)=>b.d-a.d);
        objects.filter(isChest).forEach((o,j)=>{const i=far[j*5].i;o.x=left+(i%cols+.5)*stepX;o.y=top+(Math.floor(i/cols)+.5)*stepY;});
    }
    function hedge(c,h){
        rect(c,h.x,h.y,h.w,h.h,'#385b43');
        for(let y=h.y+5;y<h.y+h.h;y+=9)for(let x=h.x+5;x<h.x+h.w;x+=9){
            oval(c,x,y,7,7,'#52784e');oval(c,x-1,y-2,5,4,'#779d5c');
            if((x+y)%5===0)oval(c,x,y-3,2,2,'#f2c5d5');
        }
    }
    let snowyTerrain;
    let secretRoom = false, returnPoint = null;
    function enterSecret(o) {
        returnPoint = {x:player.x,y:player.y};
        secretRoom = true; held.clear(); player.x=380;player.y=500;buildSecret();
    }
    function leaveSecret() {
        secretRoom=false;held.clear();build();
        if(returnPoint&&!blocked(returnPoint.x,returnPoint.y)){Object.assign(player,returnPoint);}else{player.x=380;player.y=500;}
    }
    function buildSecret(){
        snowyTerrain=null; obstacles=[];hedges=[];mazePaths=[];
        const d=WoodlandSecrets.definitions[destination.kind], restored=WoodlandSecrets.complete(destination.kind);
        const island=d.theme==='island', water=d.theme==='cascade'||island;
        layout={name:d.title,land:water?[{x:100,y:65,w:560,h:300,oval:true},{x:345,y:270,w:70,h:310},{x:250,y:385,w:260,h:125,oval:true}]:[{x:100,y:65,w:560,h:425,oval:true},{x:345,y:425,w:70,h:155}],water};
        objects=[{id:'secretStudy',x:380,y:180,name:'Habitat experiment',action:'Observe habitat'}, {id:'secretExit',x:380,y:530,name:'Return trail',action:'Return to woodland'}];
        rect(g,0,0,W,H,island?'#afc8e1':water?'#527f99':d.theme==='cave'?'#524b58':'#355b49');
        for(const s of layout.land){if(s.oval)oval(g,s.x+s.w/2,s.y+s.h/2,s.w/2,s.h/2,d.ground);else rect(g,s.x,s.y,s.w,s.h,d.ground);}
        line(g,[[380,555],[380,205]],water?'#cab79d':'#dfcda5',36);
        seed=destination.index*731+19;
        for(let i=0;i<350;i++){
            const x=90+rand()*580,y=75+rand()*425;
            if(!WoodsLayouts.walkable(layout,x,y)||Math.abs(x-380)<45)continue;
            oval(g,x,y,3+rand()*5,2+rand()*3,restored?[d.color,'#f2d7a0','#a9d8a7'][i%3]:'#71856b55');
        }
        for(const x of [190,270,490,570]){
            const y=230+Math.abs(x-380)/8;
            if(d.theme==='cave'){oval(g,x,y,27,14,'#777078');for(let i=0;i<5;i++)oval(g,x-18+i*9,y-12-i%2*8,5,12,restored?d.color:'#a99b8c');}
            else if(water){oval(g,x,y,30,16,'#789eb0');for(let i=0;i<7;i++)oval(g,x-21+i*7,y-i%2*5,7,4,restored?d.color:'#b7c4a7');}
            else tree(g,x,y,restored?d.color:destination.leaf);
            obstacles.push({x,y,r:24});
        }
        if(d.theme==='cascade'){
            rect(g,325,72,110,36,'#75868b');rect(g,341,78,78,52,'#a1d5e0');
            for(let x=344;x<419;x+=9)rect(g,x,82,3,42,'#d7f0ed');
            oval(g,380,132,55,15,'#8dbecf');obstacles.push({x:380,y:112,r:34});
        }
        if(restored&&water){
            layout.land.push({x:414,y:390,w:125,h:34},{x:520,y:360,w:170,h:120,oval:true});
            oval(g,605,420,85,60,d.ground);
            for(let x=420;x<540;x+=15)oval(g,x,407,11,14,'#d5c9ad');
            for(let i=0;i<12;i++){const a=i*Math.PI/6;oval(g,605+Math.cos(a)*45,420+Math.sin(a)*28,6,5,d.color);}
        }
        if(restored)for(let i=0;i<12;i++){const a=i*Math.PI/6;oval(g,380+Math.cos(a)*60,180+Math.sin(a)*36,7,5,d.color);}
        get('destination').textContent=d.title;get('description').textContent=restored?d.result:'A sheltered field site. Investigate the habitat.';
    }
    function build(){
        snowyTerrain=null;
        configure();seed=(destination.day+destination.index*7919)>>>0;obstacles=[];hedges=[];mazePaths=[];if(layout.maze)makeMaze();
        const restored=destination.kind==='colorless'&&Research.done('colorless');
        if(restored)destination={...destination,ground:'#b4c98b',leaf:'#d8a4c9'};
        rect(g,0,0,W,H,destination.kind==='cloud'?'#adc9df':layout.water?'#568da8':'#365f49');
        function shape(s,color){if(s.oval)oval(g,s.x+s.w/2,s.y+s.h/2,s.w/2,s.h/2,color);else rect(g,s.x,s.y,s.w,s.h,color);}
        if(destination.kind==='cloud'){for(let i=0;i<34;i++){const x=rand()*W,y=rand()*H;for(let j=0;j<3;j++)oval(g,x+j*14,y+(j%2)*4,20,9,'#f0f4fc88');}}
        else if(layout.water)for(let i=0;i<250;i++){const x=rand()*W,y=rand()*H;rect(g,x,y,5+rand()*15,1,'#95cbd2');}
        for(const s of layout.land)shape(s,layout.water?'#d7c49a':'#76955b');
        for(const s of layout.land)shape({...s,x:s.x+3,y:s.y+3,w:s.w-6,h:s.h-6},destination.ground);
        fillLandPattern(layout.water?.34:.46,destination.kind==='memory'?'grass':'v22-grass-soft');
        for(const s of layout.holes||[]){shape({...s,x:s.x-5,y:s.y-5,w:s.w+10,h:s.h+10},'#a99d76');shape(s,destination.kind==='darkwood'?'#3b697a':'#568da8');}
        for(const s of layout.land.slice(0,3)){
            const cx=s.x+s.w/2, cy=s.y+s.h/2, rx=Math.max(30,s.w/2-18), ry=Math.max(16,s.h/2-18);
            oval(g,cx,cy,rx,ry,layout.water?'#ffffff0a':'#4c644f15');
            oval(g,cx,cy,rx-18,Math.max(10,ry-12),layout.water?'#00000008':'#edf0c012');
        }
        // Small moss patches stay inside the land, never in water or across bridges.
        for(let i=0;i<240;i++){
            const x=30+rand()*(W-60),y=50+rand()*(H-100),r=6+rand()*12;
            if([[x-r,y],[x+r,y],[x,y-r],[x,y+r]].every(([a,b])=>WoodsLayouts.walkable(layout,a,b)))
                oval(g,x,y,r,r*.55,i%2?'#476c4a14':'#fff2bc25');
        }
        for(const points of mazePaths)line(g,points,'#ccb88b',25);
        for(const points of mazePaths)line(g,points,'#e2d0a4',20);
        if(destination.index===2||destination.kind==='cloud'){rect(g,300,245,160,65,'#b58b60');for(let x=302;x<460;x+=10)rect(g,x,248,8,59,'#d3aa77');}
        line(g,[[380,570],[380,480]],'#c4aa7b',36);line(g,[[380,570],[380,480]],'#e4d2aa',29);
        for(let i=0;i<2400;i++){const x=rand()*W,y=rand()*H;if(WoodsLayouts.walkable(layout,x,y))rect(g,x,y,2+rand()*4,1,i%3?'#577f5830':'#fff7c955');}
        if(destination.kind==='gem')for(const [x,y] of [[170,120],[610,340],[330,420]]){oval(g,x,y,20,9,'#7c887d');for(let j=0;j<3;j++){g.fillStyle=['#6b9ca5','#a7d9cd','#c5e8d9'][j];g.beginPath();g.moveTo(x-12+j*10,y);g.lineTo(x-8+j*10,y-28+j*5);g.lineTo(x+1+j*10,y-13);g.lineTo(x+4+j*10,y);g.fill();}obstacles.push({x,y,r:16});}
        for(let i=0;i<Math.ceil(W/58)*Math.ceil(H/66);i++){const cols=Math.ceil(W/58),row=Math.floor(i/cols),x=29+(i%cols)*58+(row%2)*14,y=55+row*66;if(x>W-24||y>H-20)continue;if(WoodsLayouts.walkable(layout,x,y)||objects.some(o=>Math.hypot(x-o.x,y-o.y)<65)||obstacles.some(o=>Math.hypot(x-o.x,y-o.y)<35))continue;if(layout.water)continue;tree(g,x,y,i%4?destination.leaf:'#284f3d');obstacles.push({x,y,r:18});}
        if(layout.water)for(let i=0;i<115;i++){
            const x=55+rand()*(W-110),y=70+rand()*(H-130);
            if(!WoodsLayouts.walkable(layout,x,y)||WoodsLayouts.walkable(layout,x-23,y)&&WoodsLayouts.walkable(layout,x+23,y)&&WoodsLayouts.walkable(layout,x,y+23))continue;
            if(Math.abs(x-380)<75||objects.some(o=>Math.hypot(x-o.x,y-o.y)<82)||obstacles.some(o=>Math.hypot(x-o.x,y-o.y)<58))continue;
            if((destination.index===2||destination.kind==='cloud')&&x>=260&&x<=500&&y>=205&&y<=345)continue;
            tree(g,x,y,destination.leaf);obstacles.push({x,y,r:15});
        }
        for(let i=0;i<200;i++){const x=35+rand()*(W-70),y=35+rand()*(H-70);if(!WoodsLayouts.walkable(layout,x,y)||Math.abs(x-380)<28||((destination.index===2||destination.kind==='cloud')&&x>=300&&x<=460&&y>=245&&y<=310)||hedges.some(h=>x>h.x-5&&x<h.x+h.w+5&&y>h.y-5&&y<h.y+h.h+5))continue;rect(g,x,y,2,5,'#668d59');oval(g,x,y-2,3,3,destination.kind==='colorless'&&!restored?'#b9bab8':i%2?'#fff3cc':'#eca6be');}
        // Woodland details: mossy rocks, mushrooms, flowering bushes and canopy clusters.
        if(EnvironmentArt.style!=='legacy'){
            const scenic=[[126,104,62,40,'rock'],[596,98,74,48,'rock'],[88,450,54,34,'bush'],[642,428,56,34,'bush']];
            for(const [x,y,w,h,name] of scenic){ if((destination.index===2||destination.kind==='cloud')&&x>280&&x<500&&y>220&&y<340) continue; EnvironmentArt.fitted(g,name,x,y,w,h,name==='bush'); }
            if(!layout.water){
                for(const ridge of [[[92,114],[222,86],[366,96],[522,80],[668,100]],[[104,440],[250,420],[404,436],[570,414],[672,428]]]){ line(g,ridge,'#617055',24); line(g,ridge,'#95a37e',14); }
            }
        }
        if(!['petal','timber'].includes(destination.kind)){
            for(let i=0;i<180;i++){
                const x=30+rand()*(W-60),y=65+rand()*(H-105);
                if(!WoodsLayouts.walkable(layout,x,y)||Math.abs(x-380)<48||objects.some(o=>Math.hypot(x-o.x,y-o.y)<40)||hedges.some(h=>x>h.x-18&&x<h.x+h.w+18&&y>h.y-18&&y<h.y+h.h+18))continue;
                if((destination.index===2||destination.kind==='cloud')&&x>=280&&x<=480&&y>=225&&y<=330)continue;
                if(i%4===0){oval(g,x,y,10,5,'#59735155');oval(g,x,y-3,8,5,'#8b9787');oval(g,x-2,y-5,5,2,'#c4ccaa');}
                else if(i%4===1){for(let k=0;k<3;k++){rect(g,x+k*6,y-k%2*3-4,2,6,'#e9d9b8');oval(g,x+k*6+1,y-k%2*3-5,4,3,'#bf837e');rect(g,x+k*6,y-k%2*3-6,2,1,'#f6e4c9');}}
                else {for(let k=0;k<3;k++){oval(g,x+k*6-6,y-k%2*5,6,5,'#63875b');oval(g,x+k*6-6,y-k%2*5-2,5,3,'#8fae75');if(i%3===0)oval(g,x+k*6-6,y-k%2*5-3,2,2,'#f3c0d2');}}
            }

        }
        // Repaint bridges last so ground decoration cannot overlap the planks.
        if(destination.index===2||destination.kind==='cloud'){
            rect(g,345,280,70,300,'#8a694b');
            for(let y=280;y<580;y+=10){rect(g,349,y+1,62,8,'#cda573');rect(g,350,y+1,60,2,'#e4c18a');}
            rect(g,345,280,4,300,'#9a764f');rect(g,411,280,4,300,'#9a764f');
            rect(g,300,245,160,65,'#8a694b');for(let x=303;x<458;x+=10){rect(g,x,249,8,57,'#cda573');rect(g,x,250,2,55,'#e4c18a');}
            rect(g,300,245,160,4,'#9a764f');rect(g,300,306,160,4,'#9a764f');
        }
        for(const h of hedges)hedge(g,h);
        if(destination.kind==='petal'){for(const f of WoodlandTrials.flowers)line(g,[[380,440],[f.x, f.y]],'#e0d3a6',14);}
        if(destination.kind==='timber'){for(let x=90;x<680;x+=30){rect(g,x,85,15,3,'#d6bd8d');rect(g,x,463,15,3,'#d6bd8d');}}
        // Find a reachable, unobstructed field-site entrance near the main trail.
        const secret=WoodlandSecrets.definitions[destination.kind];
        if(secret){
            const candidates=[[380,465],[380,490],[380,440],[365,500],[395,500]];
            const point=candidates.find(([x,y])=>!blocked(x,y)&&objects.every(o=>Math.hypot(x-o.x,y-o.y)>30));
            if(point)objects.push({id:'secretGate',x:point[0],y:point[1],name:'Unusual habitat trace',action:'Investigate trace'});
        }
        get('destination').textContent=destination.name;
        get('description').textContent=destination.description+' · '+layout.name+(Research.done(destination.kind)?' · Research complete':'');
        get('date').textContent=new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
    }
    function nearby(){return objects.filter(o=>Math.hypot(player.x-o.x,player.y-o.y)<(layout.maze?28:48)&&clearSight(o)).sort((a,b)=>Math.hypot(player.x-a.x,player.y-a.y)-Math.hypot(player.x-b.x,player.y-b.y))[0];}
    function blocked(x,y){if(trial&&['countdown','running'].includes(trial.status))return x<88||x>672||y<90||y>465;return x<28||x>W-28||y<45||y>H-25||!WoodsLayouts.walkable(layout,x,y)||hedges.some(h=>x>h.x-7&&x<h.x+h.w+7&&y>h.y-7&&y<h.y+h.h+7)||obstacles.some(o=>Math.hypot(x-o.x,y-o.y)<o.r)||objects.some(o=>!['exit','secretExit','secretGate'].includes(o.id)&&Math.hypot(x-o.x,y-o.y)<15);}
    let timer;
    function notify(text){get('toast').textContent=text;get('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>get('toast').hidden=true,3500);}
    function interact(){if(trial&&['countdown','running'].includes(trial.status)){notify('Finish the trial first.');return;}const o=nearby();if(!o){notify('Follow the trails to discover something.');return;}if(o.id==='secretExit'){leaveSecret();return;}
        if(o.id==='secretStudy'){held.clear();WoodlandSecrets.open(destination.kind,buildSecret);return;}
        if(o.id==='secretGate'){
            if(!Developer.active&&!WoodlandSecrets.eligible(destination.kind)){notify('Complete this trail’s research and learn its melody to interpret the habitat trace.');return;}
            if(!Developer.active&&!WoodlandSecrets.attuned(destination.kind)){
                held.clear();const id=destination.kind;
                Melodies.open(id,{practice:true,onSuccess:()=>{WoodlandSecrets.attune(id);notify('Habitat trace interpreted. Close the melody and interact again.');}});return;
            }
            enterSecret(o);return;
        }
        if(o.id==='exit'){location.href='../';return;}
        if(Melodies.songs[destination.kind]&&(o.id==='chest'||o.id==='hive0')&&Research.done(destination.kind)&&!Melodies.done(destination.kind)){held.clear();Melodies.open(destination.kind);return;}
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
    get('melodyBook').onclick=()=>{if(trial&&['countdown','running'].includes(trial.status))return;held.clear();Melodies.book();};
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
    function drawObject(o,now){if(!visible(o))return;const {x,y}=o,done=DailyWoods.claims(destination.day)[o.id];
        if(o.id==='secretGate'){const d=WoodlandSecrets.definitions[destination.kind];oval(ctx,x,y,15,8,'#668762');for(let i=0;i<5;i++){const a=i*Math.PI*2/5;oval(ctx,x+Math.cos(a)*10,y+Math.sin(a)*5-3,4,4,d.color);}return;}
        if(o.id==='secretStudy'){oval(ctx,x,y,31,13,'#748879');rect(ctx,x-22,y-19,44,20,'#a9a18d');rect(ctx,x-20,y-23,40,7,'#d9ccb0');oval(ctx,x,y-25,12,5,WoodlandSecrets.definitions[destination.kind].color);return;}
        if(o.id==='fruit'){tree(ctx,x,y,destination.leaf);if(!done)for(const [dx,dy] of [[-15,-38],[15,-43],[0,-57]]){oval(ctx,x+dx,y+dy,6,6,destination.color);rect(ctx,x+dx,y+dy-8,2,4,'#5c8652');}}
        if(o.id==='chest'||o.id==='token'){oval(ctx,x,y+4,24,6,'#53664966');rect(ctx,x-21,y-20,42,25,'#6c4939');rect(ctx,x-18,y-17,36,19,'#c29459');rect(ctx,x-19,y-20,38,9,done?'#6c4939':'#d9a96c');rect(ctx,x-3,y-11,6,8,'#f5d277');}
        if(o.id==='wish'){oval(ctx,x,y,40,19,'#827f75');oval(ctx,x,y-5,36,16,'#c8c4b7');oval(ctx,x,y-7,30,12,'#77bbcc');rect(ctx,x-4,y-29,8,23,'#a5a9a6');oval(ctx,x,y-29,14,6,'#d7d4c8');for(let j=0;j<8;j++){const a=j*Math.PI/4;oval(ctx,x+Math.cos(a)*12,y-24+(now/90+j*3)%15,1.5,2,'#ecfaff');}}
        if(o.id==='owl'){
            oval(ctx,x,y,17,5,'#53664966');oval(ctx,x,y-16,15,19,'#967a62');oval(ctx,x-6,y-24,8,8,'#f3dfbc');oval(ctx,x+6,y-24,8,8,'#f3dfbc');oval(ctx,x-6,y-24,2,3,'#493d39');oval(ctx,x+6,y-24,2,3,'#493d39');rect(ctx,x-2,y-19,4,4,'#dbac64');
        }
        if(o.id==='guest'){line(ctx,[[x-56,y+8],[x-34,y-36],[x-12,y+8]],'#795b4a',4);ctx.fillStyle='#d7a77a';ctx.beginPath();ctx.moveTo(x-56,y+8);ctx.lineTo(x-34,y-36);ctx.lineTo(x-12,y+8);ctx.fill();oval(ctx,x+22,y+5,12,5,'#87715b');oval(ctx,x+22,y-2,6,9+Math.sin(now/150)*2,'#efab59');if(visitor.complete&&visitor.naturalWidth)ctx.drawImage(visitor,x-14,y-40,28,36);}
        if(o.id.startsWith('hive')){tree(ctx,x,y,'#78964e');for(let j=0;j<5;j++)oval(ctx,x,y-36+j*5,15-Math.abs(2-j)*2,5,done?'#aa9560':'#e6b84f');oval(ctx,x,y-18,5,3,'#775634');for(let j=0;j<4;j++){const a=now/420+j*1.6,bx=x+Math.cos(a)*27,by=y-35+Math.sin(a*1.2)*16;oval(ctx,bx,by,4,2,'#eabf4c');rect(ctx,bx-1,by-2,2,4,'#594638');oval(ctx,bx,by-4,3,2,'#fff8dd');}}
        if(o.id==='trial'){oval(ctx,x,y,19,10,'#8a9381');oval(ctx,x,y-5,15,8,'#c1c9a5');ctx.fillStyle='#fff4cc';ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillText('✦',x,y-1);}
        if(o.id==='exit'||o.id==='secretExit'){rect(ctx,x-30,y-12,60,4,'#937453');rect(ctx,x-28,y-12,4,19,'#937453');rect(ctx,x+24,y-12,4,19,'#937453');}
        // No floating object labels; nearby actions are shown in the interaction control.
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
    function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;const next=DailyWoods.current();if(next.day!==destination.day){destination=next;if(secretRoom){buildSecret();}else{player.x=380;player.y=500;build();}notify('Trail supplies have refreshed.');}
        if(document.querySelector('dialog[open]'))held.clear();const dx=Number(held.has('right'))-Number(held.has('left')),dy=Number(held.has('down'))-Number(held.has('up'));const px=player.x,py=player.y;const speed=110*dt/(Math.hypot(dx,dy)||1);if(!blocked(player.x+dx*speed,player.y))player.x+=dx*speed;if(!blocked(player.x,player.y+dy*speed))player.y+=dy*speed;
        PixelActors.track(player,px,py);
        updateTrial(now);
        const cw=Math.max(1,Math.round(canvas.clientWidth/2)),ch=Math.max(1,Math.round(canvas.clientHeight/2));if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}ctx.imageSmoothingEnabled=false;const fit=destination.kind==='timber'||destination.kind==='petal';const scale=fit?Math.min(cw/W,ch/H):Math.max(cw/W,ch/H);const vw=cw/scale,vh=ch/scale;const cx=Math.max(0,Math.min(W-vw,player.x-vw/2)),cy=Math.max(0,Math.min(H-vh,player.y-vh/2));ctx.resetTransform();rect(ctx,0,0,cw,ch,'#365f49');ctx.setTransform(scale,0,0,scale,fit?(cw-W*scale)/2:-cx*scale,fit?(ch-H*scale)/2:-cy*scale);const snow=Climate.current().weather==='Snow'&&!(secretRoom&&WoodlandSecrets.definitions[destination.kind].theme==='cave');if(snow&&!snowyTerrain)snowyTerrain=SnowArt.ground(terrain,[destination.ground,destination.leaf]);ctx.drawImage(snow?snowyTerrain:terrain,0,0);drawTrial(now);if(secretRoom&&WoodlandSecrets.definitions[destination.kind].theme==='cascade'){for(let i=0;i<8;i++)rect(ctx,346+i*9,80+(now/35+i*7)%43,2,8,'#e9fcf7aa');}objects.filter(o=>o.y<=player.y).forEach(o=>drawObject(o,now));oval(ctx,player.x,player.y,10,3,'#42654b77');PixelActors.draw(ctx,avatar,player,now);objects.filter(o=>o.y>player.y).forEach(o=>drawObject(o,now));ctx.resetTransform();if(snow){for(let i=0;i<65;i++){const x=(i*137+now*.012)%cw,y=(i*79+now*.025)%ch;rect(ctx,x,y,2,2,'#ffffffbb');}}const hour=new Date().getHours();if(hour<6||hour>=19)rect(ctx,0,0,cw,ch,'#27345b55');
        const o=nearby();get('interact').textContent=(o?(Melodies.songs[destination.kind]&&(o.id==='chest'||o.id==='hive0')&&Research.done(destination.kind)&&!Melodies.done(destination.kind)?'Learn woodland melody':o.action):'Explore')+' · E';if(now-journalTime>200){journalTime=now;const journal=get('journal');journal.replaceChildren();if(WoodlandSecrets.definitions[destination.kind]){const li=document.createElement('li');li.textContent=WoodlandSecrets.complete(destination.kind)?'✓ Habitat experiment complete':WoodlandSecrets.definitions[destination.kind].clue;journal.append(li);}if(Research.definitions[destination.kind]){const entry=document.createElement('li');entry.textContent=(Research.done(destination.kind)?'✓ ':'○ ')+Research.definitions[destination.kind].title;journal.append(entry);}for(const o of objects.filter(o=>o.id!=='exit'&&!hiddenObject(o))){const li=document.createElement('li');li.textContent=(DailyWoods.claims(destination.day)[o.id]?'✓ ':'○ ')+o.name;journal.append(li);}const hidden=document.createElement('li');const treasures=objects.filter(isChest);if(treasures.length){hidden.textContent='Hidden discoveries: '+treasures.filter(o=>DailyWoods.claims(destination.day)[o.id]).length+'/'+treasures.length;journal.append(hidden);}const mini=get('mini'),m=mini.getContext('2d');m.drawImage(terrain,0,0,mini.width,mini.height);for(const o of objects.filter(o=>!hiddenObject(o)))oval(m,o.x/W*mini.width,o.y/H*mini.height,4,4,'#a67c54');oval(m,player.x/W*mini.width,player.y/H*mini.height,4,4,'#d65e66');}requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
