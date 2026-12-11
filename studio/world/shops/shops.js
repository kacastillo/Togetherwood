// Shared walkable shop rooms; nursery plots use the same persistent garden save.
(() => {
    const allowed=['Nursery','Grocery','General Store','Restaurant','Library','Hotel','Arcade'];
    const requested=new URLSearchParams(location.search).get('shop');
    const shop=allowed.includes(requested)?requested:'Nursery';
    const nursery=shop==='Nursery';
    const canvas=$('room'),g=canvas.getContext('2d'),panel=$('panel'),content=$('panelContent');
    $('shopTitle').textContent=nursery?'Blossom & Bloom · Nursery':shop;
    const plots=nursery?Gardening.plots.filter(p=>p.id.startsWith('nursery-')):[];
    const player={x:400,y:605},held=new Set(),obstacles=[];
    const map={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',a:'left',s:'down',d:'right'};
    const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(renderAvatar(state).replace('<svg ','<svg width="370" height="475" '));
    function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
    function round(x,y,w,h,r,c){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();}
    function oval(x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,Math.PI*2);g.fill();}
    function text(t,x,y,size=14,color='#594638'){g.fillStyle=color;g.font=`600 ${size}px system-ui`;g.textAlign='center';g.fillText(t,x,y);}
    function plant(x,y,color,stage=3){rect(x-2,y-8,4,17,'#4e8254');if(stage>0){oval(x-7,y,8,4,'#7bac66');oval(x+7,y-5,8,4,'#61985d');}if(stage>1){for(let i=0;i<6;i++)oval(x+Math.cos(i*Math.PI/3)*7,y-13+Math.sin(i*Math.PI/3)*7,5,5,color);oval(x,y-13,4,4,'#f5d47b');}}
    function pot(x,y,c){round(x-11,y,22,19,4,'#c58e72');rect(x-13,y,26,4,'#e2b396');plant(x,y-7,c);}
    const counter={x:400,y:105};
    obstacles.push([270,45,260,70]);
    for(const p of plots)obstacles.push([p.x-48,p.y-24,96,48]);
    if(!nursery)for(const x of [150,650])for(const y of [210,360,510])obstacles.push([x-70,y-35,140,70]);
    function blocked(x,y){return x<55||x>745||y<116||y>642||obstacles.some(([a,b,w,h])=>x>a-9&&x<a+w+9&&y>b-6&&y<b+h+6);}
    function notify(t){$('notice').textContent=t;clearTimeout(notify.timer);notify.timer=setTimeout(()=>$('notice').textContent='',3800);}
    function show(title){held.clear();$('panelTitle').textContent=title;content.replaceChildren();if(!panel.open)panel.showModal();}
    function option(label,fn,disabled=false){const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;b.onclick=fn;content.append(b);}
    function tools(){show('Tools');for(const tool of Story.tools)option(tool+(Story.data.equipped===tool?' · Equipped':Story.data.tools.includes(tool)?' · Equip':' · Locked'),()=>{Story.data.equipped=Story.data.equipped===tool?'':tool;Nature.save();panel.close();notify(Story.data.equipped||'Tool put away');},!Story.data.tools.includes(tool));}
    function catalog(){held.clear();if(nursery&&Story.data.finished&&!Gardening.data.lesson){Gardening.lesson();notify('Gardening lesson complete! Shovel, watering can and 3 seeds received.');}if(Economy.shops[shop])window.dispatchEvent(new CustomEvent('togetherwood-shop',{detail:shop}));else notify('This interior is open for exploration. Services are coming later.');}
    function plotAction(p){const state=Gardening.state(p.id);if(!Gardening.data.lesson){notify('Finish Maple’s tour, then visit the nursery counter.');return;}if(!state.dug){notify(Gardening.dig(p.id)?'Soil prepared. Press E again to plant.':'Equip your shovel first.');return;}if(!state.seed){show('Choose a seed');let available=0;for(const [seed,info] of Object.entries(Gardening.plants)){const n=Nature.data.bag[seed]||0;if(n>0){available++;option(`${seed} ×${n} · ${info.days} watered days`,()=>{if(Gardening.plant(p.id,seed)){panel.close();notify('Planted! Equip your watering can.');}});}}if(!available)content.textContent='Buy seeds at the nursery counter.';return;}if(Gardening.growth(state)>=Gardening.plants[state.seed].days){const crop=Gardening.harvest(p.id);notify(crop?'Harvested '+crop+'!':'Unable to harvest.');return;}held.clear();PlantCare.open(p.id,notify);}
    function nearby(){if(nursery&&Math.hypot(player.x-400,player.y-545)<45)return {label:'Gardening challenge',run:()=>{held.clear();ActivityUI.open(shop);}};if(player.y>606&&Math.abs(player.x-400)<65)return {label:'Exit',run:()=>location.href='../'};if(Math.hypot(player.x-counter.x,player.y-130)<75)return {label:'Speak to shopkeeper',run:catalog};const p=plots.find(p=>Math.hypot(player.x-p.x,player.y-p.y)<69);return p?{label:Gardening.action(p.id),run:()=>plotAction(p)}:null;}
    $('activity').hidden=!nursery;$('activity').onclick=()=>{held.clear();ActivityUI.open(shop);};
    $('exit').onclick=()=>location.href='../';$('tools').onclick=tools;$('counter').onclick=catalog;$('bag').onclick=()=>{show('Bag');for(const [name,n] of Journal.inventory()) {const p=document.createElement('div');p.textContent=name+' × '+n;content.append(p);}};
    $('action').onclick=()=>nearby()?.run();
    window.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]'))return;const k=map[e.key]||map[e.key.toLowerCase()];if(k){e.preventDefault();held.add(k);}if(e.key.toLowerCase()==='e'&&!e.repeat)nearby()?.run();});
    window.addEventListener('keyup',e=>held.delete(map[e.key]||map[e.key.toLowerCase()]));window.addEventListener('blur',()=>held.clear());
    for(const b of document.querySelectorAll('[data-dir]')){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held.add(b.dataset.dir);};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>held.delete(b.dataset.dir);}
    function draw(){rect(0,0,800,680,'#668e78');round(26,18,748,642,20,'#e6d1ad');rect(38,36,724,610,'#f0e4ca');for(let y=36;y<646;y+=32)for(let x=38;x<762;x+=32)if(((x-38)/32+(y-36)/32)%2===0)rect(x,y,32,32,'#e7dbbe');rect(38,36,724,78,'#b8d6b4');for(let x=53;x<740;x+=83){round(x,43,72,55,5,'#759f91');rect(x+4,47,64,47,'#d2e9de');rect(x+35,47,3,47,'#8bb8a7');rect(x+4,68,64,3,'#8bb8a7');}for(const x of [57,743])for(const y of [145,300,455,580])pot(x,y,nursery?'#e7a0bd':'#f4cc80');round(270,46,260,69,9,'#9c775a');round(278,50,244,48,7,'#e2bd91');text(nursery?'SEEDS & SUPPLIES':shop.toUpperCase(),400,79,15);for(const x of [293,507])pot(x,75,'#d7a5ca');round(346,613,108,35,5,'#b2c298');text('EXIT',400,637,12);
        if(nursery){for(const [i,p] of plots.entries()){const s=Gardening.state(p.id),info=Gardening.plants[s.seed],stage=Gardening.growth(s);round(p.x-48,p.y-24,96,48,7,'#a27a54');round(p.x-43,p.y-19,86,38,5,s.watered?.includes(Nature.civilDay())?'#8f7058':'#bc966f');for(let a=0;a<4;a++)rect(p.x-35+a*20,p.y+10,12,2,'#96704e');if(s.dug&&!s.seed)oval(p.x,p.y,13,5,'#785538');if(info){if(stage===0)oval(p.x,p.y,5,3,'#705139');else plant(p.x,p.y,info.color,stage>=info.days?3:1);}text(info?info.crop+(stage>=info.days?' · Ready':''):s.dug?'Prepared soil':(['Flower','Herb','Vegetable'][Math.floor(i/4)]+' plot'),p.x,p.y+43,12);}}
        else {for(const x of [150,650])for(const y of [210,360,510]){round(x-70,y-35,140,70,8,'#ae8966');round(x-64,y-29,128,58,5,'#e3c3a0');for(let j=0;j<4;j++){if(shop==='Grocery'){round(x-54+j*28,y-16,24,25,3,'#a77a55');for(let k=0;k<3;k++)oval(x-48+j*28+k*6,y-8,4,5,['#d98562','#e2bb59','#91b16d'][j%3]);}else if(shop==='Library'){rect(x-54+j*28,y-20,20,35,['#9c9fc4','#c78b99','#94b38a'][j%3]);}else {pot(x-44+j*28,y-5,['#c5b4df','#e3a8b9','#f2d18b'][j%3]);}}}text(Economy.shops[shop]?'Browse displays · Visit the counter':'Interior preview · Services TBA',400,310,15);}
        if(nursery){round(355,526,90,30,6,'#d6b77c');text('Activities',400,546,13);}
        oval(player.x,player.y,13,5,'#5e755d55');if(img.complete&&img.naturalWidth)g.drawImage(img,player.x-20,player.y-52,40,52);if(Story.data.equipped==='Shovel'){rect(player.x+18,player.y-34,3,27,'#8e6345');round(player.x+13,player.y-10,12,10,3,'#8d9fa7');}if(Story.data.equipped==='Watering Can'){round(player.x+15,player.y-24,17,12,4,'#7ca99d');rect(player.x+29,player.y-29,4,10,'#7ca99d');}}
    let last=performance.now();function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(!document.querySelector('dialog[open]')){const dx=Number(held.has('right'))-Number(held.has('left')),dy=Number(held.has('down'))-Number(held.has('up')),v=145*dt/(Math.hypot(dx,dy)||1);if(!blocked(player.x+dx*v,player.y))player.x+=dx*v;if(!blocked(player.x,player.y+dy*v))player.y+=dy*v;}draw();const target=nearby();$('action').hidden=!target;$('action').textContent=target?target.label+' · E':'';requestAnimationFrame(frame);}requestAnimationFrame(frame);
})();
