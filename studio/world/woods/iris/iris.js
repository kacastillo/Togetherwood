(() => {
    if (!Story.data.finished) { location.replace('../../'); return; }
    const progress = Nature.data.iris ||= {met:false};
    const canvas = document.getElementById('world'), g = canvas.getContext('2d');
    const W=960,H=640, player={x:480,y:560,facing:3}, iris={x:480,y:235,facing:0};
    const actor=PixelActors.sheet(state);
    const companion=PixelActors.sheet({...defaults,name:'Iris',species:'Human',hair:'Bob',frontHair:'Side bangs',customHair:'#d98283',wings:'Seraph',wingColor:'#fff2df',wingAccent:'#c8a6b7',clothes:'Garden dress',customCloth:'#40394b',customEyeLeft:'#7294bf',customEyeRight:'#bf9c61',matchEyes:false,faceMark:'Celestial',accessory:'Star clip'});
    const bg=document.createElement('canvas');bg.width=W;bg.height=H;const t=bg.getContext('2d');
    let seed=32415;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);}
    function oval(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();}
    function line(c,pts,color,width){c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
    rect(t,0,0,W,H,'#182c50');
    for(let i=0;i<6500;i++){const x=rand()*W,y=rand()*H;rect(t,x,y,2+rand()*7,2,['#243d65','#294b73','#20375c','#355775'][i%4]);}
    const path=[[480,640],[480,535],[535,450],[510,365],[480,270]];
    line(t,path,'#263b60',86);line(t,path,'#526786',66);line(t,path,'#7184a0',48);
    oval(t,480,221,165,92,'#263f66');oval(t,480,215,150,78,'#839bbb');oval(t,480,207,142,69,'#b4c5d7');
    for(let i=0;i<1800;i++){const x=rand()*W,y=rand()*H;if(Math.abs(x-480)<95&&y>260||Math.hypot((x-480)/1.5,y-220)<105)continue;rect(t,x,y,2,7,'#32678a');oval(t,x,y,6,5,'#3c9abb44');rect(t,x-3,y-2,6,4,['#6acbff','#a3ecfa','#548df0'][i%3]);rect(t,x,y-4,2,2,'#d4faff');}
    const solids=[];
    function tree(x,y){solids.push([x-11,y-14,22,18]);rect(t,x-8,y-60,16,60,'#25364d');for(let i=0;i<13;i++){const a=rand()*6.28,r=rand()*43;oval(t,x+Math.cos(a)*r,y-60+Math.sin(a)*r,24,21,['#132741','#204365','#2e577b'][i%3]);}}
    for(let i=0;i<52;i++){let x=rand()*W,y=70+rand()*550;if(x<210||x>750||y<100)tree(x,y);}
    function column(x,y,h){solids.push([x-13,y-8,26,16]);rect(t,x-12,y-h,24,h,'#a6bed6');rect(t,x-7,y-h,5,h,'#e0e8ee');rect(t,x+7,y-h,5,h,'#7792b4');rect(t,x-17,y-h,34,9,'#e0e8ee');rect(t,x-17,y-7,34,7,'#c8d7e6');}
    column(365,200,118);column(595,200,118);column(440,168,133);column(520,168,133);
    line(t,[[365,82],[385,53],[420,43],[440,35]],'#dbe5ee',17);line(t,[[520,35],[557,45],[584,63],[595,82]],'#dbe5ee',17);
    line(t,[[440,35],[470,16]],'#b8d2e6',13);line(t,[[500,19],[520,35]],'#b8d2e6',13);
    for(let i=0;i<18;i++){let x=300+rand()*360,y=110+rand()*165;if(Math.abs(x-480)<50)continue;rect(t,x,y,8,5,'#c1d2e0');}
    const held=new Set(), keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',a:'left',s:'down',d:'right'};
    const dialog=document.getElementById('conversation'),talk=document.getElementById('talk'),next=document.getElementById('next'),trails=document.getElementById('trails');
    const pages=['Oh… a new traveler. The moonbells have been waiting for someone to notice them.','I’m Iris. These ruins remember the quiet things that once lived here. Each woodland trail holds a different story.','Explore gently. Collect your observations, listen to the melodies, and return whenever you need a moment of peace.'];
    let page=0;function update(){trails.hidden=!progress.met&&!Nature.demo;document.getElementById('objective').textContent=progress.met?'Sanctuary discovered · research trails available':'Find Iris among the moonbells.';}
    function speak(){if(Math.hypot(player.x-iris.x,player.y-iris.y)>75||dialog.open)return;held.clear();page=0;document.getElementById('words').textContent=progress.met?'The moonbells remember you. Take your time exploring.':pages[0];next.textContent=progress.met?'Close':'Continue ▾';dialog.showModal();}
    next.onclick=()=>{if(progress.met){dialog.close();return;}if(++page<pages.length){document.getElementById('words').textContent=pages[page];next.textContent=page===pages.length-1?'Finish encounter':'Continue ▾';}else{progress.met=true;Nature.save();dialog.close();update();}};
    talk.onclick=speak;window.addEventListener('keydown',e=>{if(dialog.open)return;if(keys[e.key]){e.preventDefault();held.add(keys[e.key]);}if(e.key.toLowerCase()==='e')speak();});window.addEventListener('keyup',e=>held.delete(keys[e.key]));window.addEventListener('blur',()=>held.clear());document.querySelectorAll('[data-dir]').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held.add(b.dataset.dir);};b.onpointerup=b.onpointercancel=()=>held.delete(b.dataset.dir);});
    const valid=(x,y)=>x>22&&x<W-22&&y>110&&y<H-18&&Math.hypot(x-iris.x,y-iris.y)>25&&!solids.some(([a,b,w,h])=>x+8>a&&x-8<a+w&&y+5>b&&y-5<b+h);
    let last=0;function frame(now){const dt=Math.min(40,now-last||16);last=now;const x=player.x,y=player.y;let dx=(held.has('right')?1:0)-(held.has('left')?1:0),dy=(held.has('down')?1:0)-(held.has('up')?1:0);const speed=.17*dt/(Math.hypot(dx,dy)||1);if(!dialog.open){if(valid(x+dx*speed,y))player.x+=dx*speed;if(valid(player.x,y+dy*speed))player.y+=dy*speed;}PixelActors.track(player,x,y);g.drawImage(bg,0,0);for(let i=0;i<50;i++){const x=(i*173+Math.sin(now/1900+i)*12)%W,y=(i*109+Math.cos(now/1700+i)*9)%H;oval(g,x,y,2,2,'#bdf6ff');}for(const [a,s] of [[iris,companion],[player,actor]].sort((a,b)=>a[0].y-b[0].y))PixelActors.draw(g,s,a,now,a===iris?86:65,a===iris?114:86);g.fillStyle='#fff4d4';g.textAlign='center';g.font='bold 15px system-ui';g.fillText('Iris',iris.x,iris.y-112);talk.disabled=Math.hypot(player.x-iris.x,player.y-iris.y)>75;requestAnimationFrame(frame);}
    update();requestAnimationFrame(frame);
})();
