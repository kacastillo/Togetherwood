// Original top-down wetland scene. All artwork is drawn locally, not copied from references.
(async () => {
    await EnvironmentArt.load();
    if (!Story.data.finished || !Hannah.unlocked()) { location.replace('../'); return; }
    const W=960,H=768,canvas=$('swamp'),g=canvas.getContext('2d');
    const terrain=document.createElement('canvas');terrain.width=W;terrain.height=H;
    const t=terrain.getContext('2d'), objects=[], solids=[];
    let seed=81623;
    const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const rect=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
    function poly(c,pts,color){c.fillStyle=color;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
    function line(c,pts,color,width){c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
    function oval(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();}
    function inside(x,y,p){let a=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [xi,yi]=p[i],[xj,yj]=p[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)a=!a;}return a;}
    const islands=[[[50,470],[88,385],[180,340],[272,354],[345,410],[361,510],[425,554],[422,699],[350,752],[138,752],[52,682]],[[332,110],[414,45],[630,34],[770,74],[854,156],[840,268],[770,343],[652,366],[548,322],[464,350],[381,299],[310,225]],[[686,480],[742,424],[850,439],[925,490],[936,620],[858,700],[741,680],[678,604]]];
    const bridges=[[237,302,269,455],[618,350,663,479],[642,459,750,491]];
    const inBridge=(x,y)=>bridges.some(([a,b,c,d])=>x>=a&&x<=c&&y>=b&&y<=d);
    const land=(x,y)=>islands.some(p=>inside(x,y,p));
    // First crossing is angled, ending on a broad west bank of the north island.
    bridges[0]=[330,270,370,432];bridges[1]=[636,330,680,492];bridges[2]=[636,466,750,505];
    const walkable=(x,y)=>land(x,y)||inBridge(x,y);
    const blocked=(x,y)=>[[0,0],[-5,0],[5,0],[0,-4],[0,4]].some(([a,b])=>!walkable(x+a,y+b))||solids.some(([a,b,w,h])=>x+5>a&&x-5<a+w&&y+3>b&&y-3<b+h);
    const path=(pts)=>{line(t,pts,'#667c52',29);line(t,pts,EnvironmentArt.pattern(t,'v24-trail')||'#a8a777',21);};
    function fillIslandPattern(alpha=.38,name='v24-meadow'){ const p=EnvironmentArt.pattern(t,name); if(!p)return; t.save(); t.globalAlpha=alpha; t.beginPath(); for(const island of islands){ island.forEach(([x,y],i)=>i?t.lineTo(x,y):t.moveTo(x,y)); t.closePath(); } t.clip(); t.fillStyle=p; t.fillRect(0,0,W,H); t.restore(); }
    rect(t,0,0,W,H,'#28535a');
    for(let i=0;i<200;i++){oval(t,rand()*W,rand()*H,30+rand()*120,16+rand()*70,i%2?'#41756b33':'#7aa3a31a');}
    for(let i=0;i<2800;i++){const x=rand()*W,y=rand()*H;rect(t,x,y,2+rand()*10,1+rand()*2,['#315f60','#386d69','#487d73','#21484e'][i%4]);}
    for(const p of islands){line(t,[...p,p[0]],'#203d3c',19);line(t,[...p,p[0]],'#537d65',11);poly(t,p,'#788d56');line(t,[...p,p[0]],'#a4a26c',3);}
    fillIslandPattern(.36);
    for(let i=0;i<15500;i++){const x=rand()*W,y=rand()*H;if(!land(x,y))continue;const c=['#70844e','#83965b','#8da065','#5d784d','#9aa36a'][i%5];rect(t,x,y,1+rand()*4,1+rand()*3,c);}
    path([[245,708],[245,600],[292,548],[340,490],[350,406],[350,292],[425,245],[490,262],[568,280],[620,250]]);
    path([[620,250],[650,337],[658,480],[738,485],[795,540],[824,606]]);
    // Timber crossings have walkable interiors and decorative rails.
    for(const [a,b,c,d] of bridges){rect(t,a-3,b-3,c-a+6,d-b+6,'#3d4538');rect(t,a,b,c-a,d-b,'#9e8057');if(d-b>c-a){for(let y=b+2;y<d;y+=7){rect(t,a+2,y,c-a-4,5,'#b89a68');rect(t,a+3,y,c-a-6,1,'#d2b17b');}for(const x of [a,a+c-a-3]){rect(t,x,b,3,d-b,'#634c3b');for(let y=b;y<d;y+=24)rect(t,x-1,y,5,5,'#dfbc7a');}}else{for(let x=a+2;x<c;x+=7){rect(t,x,b+2,5,d-b-4,'#b89a68');rect(t,x,b+2,1,d-b-4,'#d2b17b');}for(const y of [b,d-3])rect(t,a,y,c-a,3,'#634c3b');}}
    function sprite(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));return c;}
    function place(img,x,y,hit){objects.push({img,x,y});if(hit)solids.push(hit);}
    function tree(willow=false){return sprite(110,145,c=>{
        oval(c,55,135,42,8,'#304b3e88');poly(c,[[43,75],[65,75],[65,116],[81,134],[59,127],[54,139],[44,128],[24,135],[43,116]],'#403b32');
        poly(c,[[48,74],[57,75],[55,114],[47,128],[42,127],[48,112]],'#795b41');line(c,[[55,93],[35,67],[24,52]],'#544735',7);line(c,[[58,90],[77,59],[92,49]],'#554635',7);
        const clusters=[[25,49,20],[44,25,23],[69,27,26],[83,54,23],[53,60,31],[19,70,15],[90,75,15]];
        for(const [x,y,r] of clusters){poly(c,[[x-r,y],[x-r+5,y-r/2],[x-r/2,y-r],[x+r/3,y-r],[x+r-3,y-r/2],[x+r,y+7],[x+r/2,y+r],[x-r/2,y+r]],'#284d43');}
        for(const [x,y,r] of clusters){for(let i=0;i<80;i++){const dx=(rand()-.5)*r*1.7,dy=(rand()-.5)*r*1.4;if(dx*dx+dy*dy<r*r*.75)rect(c,x+dx,y+dy-4,3+rand()*7,2+rand()*5,['#3b6651','#4e7b58','#668e5c','#7fa566','#a0b96f'][Math.floor(rand()*5)]);}}
        if(willow)for(let i=0;i<17;i++){const x=13+i*5,y=55+rand()*24;line(c,[[x,y],[x-3,y+20],[x+1,y+43+rand()*15]],i%3?'#3c6752':'#6b905f',3);}
    });}
    const trees=[tree(),tree(true),tree()];
    if(EnvironmentArt.style!=='legacy'){EnvironmentArt.replace(trees[0],'oak');EnvironmentArt.replace(trees[1],'oak');EnvironmentArt.replace(trees[2],'pine');}
    const treePoints=[[90,420],[150,390],[88,590],[117,690],[320,690],[382,627],[190,480],[318,150],[389,110],[455,90],[745,100],[823,180],[802,285],[460,306],[720,315],[880,500],[900,610],[738,640]];
    for(const [i,[x,y]] of treePoints.entries())place(trees[i%3],x-55,y-137,[x-13,y-12,26,15]);
    if(EnvironmentArt.style!=='legacy'){
        for(const [x,y,w,h,name] of [[254,356,44,28,'rock'],[356,368,44,28,'rock'],[706,468,50,30,'rock'],[472,242,44,26,'bush'],[786,528,44,26,'bush']]) EnvironmentArt.fitted(t,name,x,y,w,h,name==='bush');
    }
    // Reed tufts, mushrooms and lily pads, outside the paths and bridges.
    for(let i=0;i<270;i++){const x=rand()*W,y=rand()*H;if(bridges.some(([a,b,c,d])=>x>a-10&&x<c+10&&y>b-10&&y<d+10))continue;if(!land(x,y)){if(rand()<.3){oval(t,x,y,7,4,'#50785a');poly(t,[[x,y],[x+8,y-3],[x+8,y+3]],'#28535a');rect(t,x-3,y-2,3,1,'#84a673');}}else if(rand()<.65){for(let j=0;j<4;j++){line(t,[[x+j*2,y+4],[x+j*2-3,y-3-rand()*4]],'#4f7049',1);}if(i%4===0){rect(t,x,y-4,2,4,'#d3b68c');oval(t,x+1,y-5,4,2,'#d28e9e');}}}
    for(let i=0;i<120;i++){const x=rand()*W,y=rand()*H; if(land(x,y)||inBridge(x,y)) continue; if(i%2===0){oval(t,x,y,9,5,'#5f875d'); rect(t,x-1,y-1,3,1,'#cfe8b7');} else {oval(t,x,y,6,3,'#7bb3b4');}}
    // Crooked-roof cottage on the north island: original asymmetrical silhouette.
    const cottage=sprite(224,208,c=>{
        oval(c,112,193,104,11,'#30493b88');rect(c,18,169,190,19,'#614e3b');for(let x=22;x<204;x+=13){rect(c,x,171,11,13,'#a1845b');rect(c,x,171,11,1,'#c7a97b');}
        poly(c,[[30,82],[108,45],[188,84],[188,166],[30,166]],'#453c37');poly(c,[[35,87],[110,52],[183,89],[183,160],[35,160]],'#c3ac88');
        for(let y=95;y<160;y+=13)for(let x=40;x<183;x+=23)rect(c,x+(y%2)*4,y,15,2,'#ad9679');
        for(const x of [36,82,141,179])rect(c,x,90,5,71,'#725747');
        rect(c,155,22,17,67,'#535657');for(let y=24;y<80;y+=8){rect(c,157,y,13,6,'#797a73');rect(c,157,y,13,1,'#a0a092');}rect(c,151,19,25,6,'#393d3e');
        const roof=[[7,101],[23,77],[42,59],[66,55],[83,31],[102,6],[120,13],[127,32],[112,24],[114,49],[149,63],[176,67],[205,95],[216,104],[190,110],[161,101],[133,93],[107,91],[81,101],[53,111],[20,112]];
        poly(c,roof,'#393641');poly(c,roof.map(([x,y])=>[x*.95+5,y*.91+4]),'#656077');
        c.save();c.beginPath();roof.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();for(let y=16;y<112;y+=8)for(let x=4;x<222;x+=13){rect(c,x+(y%16?6:0),y,12,6,['#514d63','#69637b','#777087','#82778b'][Math.floor(rand()*4)]);rect(c,x,y,12,1,'#93839866');}c.restore();
        for(const x of [48,150]){poly(c,[[x,119],[x+10,107],[x+20,119],[x+20,143],[x,143]],'#544739');poly(c,[[x+3,120],[x+10,112],[x+17,120],[x+17,140],[x+3,140]],'#eacb86');rect(c,x+9,116,2,24,'#745e48');rect(c,x+3,129,14,2,'#745e48');}
        poly(c,[[94,165],[94,126],[106,113],[119,126],[119,165]],'#403a34');poly(c,[[98,163],[98,127],[106,119],[115,127],[115,163]],'#8d6a52');rect(c,109,145,3,3,'#dfc36f');
        for(let i=0;i<90;i++){const x=29+rand()*37,y=74+rand()*56;rect(c,x,y,3+rand()*5,2+rand()*4,['#43654c','#5e8155','#8b9b61'][i%3]);}
        for(const x of [78,131]){rect(c,x,151,7,13,'#5b4b37');rect(c,x+1,152,5,7,'#e5d58f');}for(let y=188;y<205;y+=5){rect(c,93-(y-188)/2,y,27+(y-188),4,'#a18560');}
    });
    place(cottage,509,86,[539,170,158,105]);
    // Waterfall and layered rock outcrops, drawn as world objects.
    function rock(c,x,y,w,h){poly(c,[[x,y+h],[x-4,y+h*.35],[x+w*.22,y],[x+w*.76,y-4],[x+w,y+h*.28],[x+w-2,y+h]],'#3a4d50');poly(c,[[x+2,y+h*.3],[x+w*.23,y+3],[x+w*.7,y],[x+w*.88,y+h*.3],[x+w*.54,y+h*.5],[x+w*.17,y+h*.45]],'#81918a');poly(c,[[x+w*.54,y+h*.5],[x+w*.88,y+h*.3],[x+w-3,y+h],[x+w*.54,y+h]],'#526368');rect(c,x+5,y+2,w*.5,3,'#70895d');}
    const falls=sprite(120,132,c=>{for(let j=0;j<3;j++)for(let i=0;i<4;i++)rock(c,4+i*29,4+j*27,31,33);poly(c,[[47,0],[73,0],[69,65],[82,106],[68,123],[36,116],[45,63]],'#76b7b5');line(c,[[55,0],[54,60],[48,105]],'#d3e8d0',4);line(c,[[66,7],[62,58],[71,105]],'#a6d8ca',3);for(let i=0;i<16;i++)oval(c,39+rand()*43,110+rand()*15,5,2,'#c1e4d2');});
    place(falls,747,360,[750,448,114,35]);
    // A quiet observation station, not a collectible chest.
    const frog=sprite(28,23,c=>{oval(c,14,19,13,4,'#365a4a');oval(c,14,12,11,8,'#679564');for(const x of [7,21]){oval(c,x,6,5,5,'#91b873');rect(c,x-1,4,3,3,'#353f37');}line(c,[[8,14],[14,16],[20,14]],'#3b5944',1);});
    place(frog,810,579,null);
    // Mossy ruin entrance and vine lanterns on the eastern island.
    const ruin=sprite(86,94,c=>{
        for(let row=0;row<6;row++)for(let col=0;col<5;col++){
            if(row>1&&col>0&&col<4)continue;
            rock(c,5+col*15,8+row*12,15,14);
        }
        poly(c,[[24,80],[24,39],[43,24],[62,39],[62,80]],'#242239');
        for(let i=0;i<8;i++){rect(c,10+i*8,14+(i%3)*3,4,11,'#59794b');}
        for(const x of [14,71]){rect(c,x,47,3,17,'#91e0d1');rect(c,x-3,53,9,2,'#91e0d1');}
        rect(c,23,81,40,5,'#9c9890');rect(c,18,87,50,4,'#716f73');
    });
    place(ruin,839,522,[846,560,72,44]);
    const lantern=sprite(28,55,c=>{rect(c,6,5,4,48,'#343c39');line(c,[[8,9],[20,9],[23,15]],'#3c433c',3);rect(c,15,15,12,17,'#313a37');rect(c,17,18,8,11,'#e8d996');for(let i=0;i<8;i++)rect(c,5+(i%2)*4,13+i*5,5,3,'#648759');});
    for(const [x,y] of [[221,632],[324,455],[390,275],[604,315],[780,560]])place(lantern,x,y-55,[x+4,y-7,8,8]);
    const player={x:245,y:700,facing:3};
    if(new URLSearchParams(location.search).get('from')==='cottage')Object.assign(player,{x:620,y:304,facing:0});
    if(new URLSearchParams(location.search).get('from')==='cavern')Object.assign(player,{x:878,y:626,facing:0});
    const actor=PixelActors.sheet(state), held=new Set(), keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',a:'left',s:'down',d:'right'};
    const targets=[{x:878,y:626,label:'Enter Crystal Cavern',run:()=>{if(!Nature.demo&&!CavernQuest.data.accepted){notice('Ask Hannah about her lost necklace first.');return;}location.href='../cavern/';}},{x:245,y:716,label:'Return to village',run:()=>location.href='../'},{x:615,y:306,label:'Enter Hearth & Hollow',run:()=>location.href='../shops/?shop=Hearth%20%26%20Hollow'},{x:824,y:604,label:'Observe marsh frog',run:()=>notice('The frog is resting on a damp moss bank. Hannah studies how wetlands shelter small creatures.') }];
    let timer;function notice(s){$('notice').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('notice').textContent='',4000);}
    function nearby(){return targets.find(p=>Math.hypot(p.x-player.x,p.y-player.y)<35);}
    function interact(){held.clear();nearby()?.run();}
    $('action').onclick=interact;
    window.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]'))return;const k=keys[e.key]||keys[e.key.toLowerCase()];if(k){e.preventDefault();held.add(k);}if(e.key.toLowerCase()==='e'&&!e.repeat)interact();});
    window.addEventListener('keyup',e=>held.delete(keys[e.key]||keys[e.key.toLowerCase()]));window.addEventListener('blur',()=>held.clear());
    for(const b of document.querySelectorAll('[data-dir]')){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held.add(b.dataset.dir);};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>held.delete(b.dataset.dir);}
    $('bag').onclick=()=>{held.clear();$('items').replaceChildren();for(const [name,count] of Object.entries(Nature.data.bag)){if(count<=0)continue;const p=document.createElement('p');p.textContent=name+' × '+count;$('items').append(p);}$('bagDialog').showModal();};
    let last=0;function frame(now){const dt=Math.min(0.05,(now-last)/1000||0);last=now;let dx=Number(held.has('right'))-Number(held.has('left')),dy=Number(held.has('down'))-Number(held.has('up'));if(dx&&dy){dx*=.707;dy*=.707;}const ox=player.x,oy=player.y;if(!blocked(ox+dx*100*dt,oy))player.x+=dx*100*dt;if(!blocked(player.x,oy+dy*100*dt))player.y+=dy*100*dt;PixelActors.track(player,ox,oy);
        const scale=Math.max(1,Math.min(2,Math.floor(Math.min(innerWidth/390,innerHeight/300)*2)/2));canvas.width=Math.ceil(innerWidth/scale);canvas.height=Math.ceil(innerHeight/scale);g.imageSmoothingEnabled=false;
        const cx=Math.max(0,Math.min(W-canvas.width,player.x-canvas.width/2)),cy=Math.max(0,Math.min(H-canvas.height,player.y-canvas.height/2-36));g.fillStyle='#193b40';g.fillRect(0,0,canvas.width,canvas.height);g.save();g.translate(-Math.round(cx),-Math.round(cy));g.drawImage(terrain,0,0);
        for(let i=0;i<75;i++){const x=(i*137+now/230)%W,y=(i*59+100)%H;if(!walkable(x,y))rect(g,x,y,5+(i%4)*2,1,'#91b8a077');}
        for(const o of [...objects,{player:true,y:player.y}].sort((a,b)=>(a.player?a.y:a.y+a.img.height)-(b.player?b.y:b.y+b.img.height))){if(o.player){oval(g,player.x,player.y,10,3,'#273c37aa');PixelActors.draw(g,actor,player,now,34,46);}else g.drawImage(o.img,o.x,o.y);}
        for(let i=0;i<22;i++){const x=(i*97+Math.sin(now/1800+i)*13)%W,y=(i*53+Math.cos(now/2200+i)*10)%H;if(Math.sin(now/500+i)>0){rect(g,x,y,1,1,'#e4df9a');rect(g,x-1,y-1,3,3,'#dce69a33');}}
        g.restore();const mini=$('swampMap'),m=mini.getContext('2d');m.imageSmoothingEnabled=false;m.drawImage(terrain,0,0,mini.width,mini.height);for(const [x,y,col] of [[878,626,'#b9a0ee'],[615,306,'#edb8c3'],[245,716,'#f5dc9b'],[player.x,player.y,'#fff']])oval(m,x/W*mini.width,y/H*mini.height,3,3,col);
        const p=nearby();$('action').hidden=!p;if(p)$('action').textContent=p.label+' · E';requestAnimationFrame(frame);}
    // Test hook only on localhost; geometry uses exactly the same predicate as gameplay.
    if(['localhost','127.0.0.1'].includes(location.hostname))window.swampGeometry={blocked,targets,player,W,H};
    requestAnimationFrame(frame);
})().catch(error=>{
    // AREA_LOAD_ERROR_V1: never leave an unexplained blank canvas.
    console.error('Shroomswamp failed to load:',error);
    const notice=document.getElementById('notice');
    if(notice)notice.textContent='Shroomswamp could not load: '+(error?.message||String(error))+' — return to Village or reload.';
});
