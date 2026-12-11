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
    function oval(x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();}
    function text(t,x,y,size=14,color='#594638'){g.fillStyle=color;g.font=`600 ${size}px system-ui`;g.textAlign='center';g.fillText(t,x,y);}
    function plant(x,y,color,stage=3){rect(x-2,y-8,4,17,'#4e8254');if(stage>0){oval(x-7,y,8,4,'#7bac66');oval(x+7,y-5,8,4,'#61985d');}if(stage>1){for(let i=0;i<6;i++)oval(x+Math.cos(i*Math.PI/3)*7,y-13+Math.sin(i*Math.PI/3)*7,5,5,color);oval(x,y-13,4,4,'#f5d47b');}}
    function pot(x,y,c){round(x-11,y,22,19,4,'#c58e72');rect(x-13,y,26,4,'#e2b396');plant(x,y-7,c);}
    const plan=ShopDecor.plans[shop];
    const [cx,cy,cw,ch]=plan.counter;
    const counter={x:cx+cw/2,y:cy+ch/2};
    obstacles.push(plan.counter,...plan.fixtures.filter(f=>f[0]!=='rug').map(f=>f.slice(1)));
    for(const p of plots)obstacles.push([p.x-48,p.y-24,96,48]);
    function blocked(x,y){return x<55||x>745||y<116||y>642||obstacles.some(([a,b,w,h])=>x>a-9&&x<a+w+9&&y>b-6&&y<b+h+6);}
    function notify(t){$('notice').textContent=t;clearTimeout(notify.timer);notify.timer=setTimeout(()=>$('notice').textContent='',3800);}
    function show(title){held.clear();$('panelTitle').textContent=title;content.replaceChildren();if(!panel.open)panel.showModal();}
    function option(label,fn,disabled=false){const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;b.onclick=fn;content.append(b);}
    function tools(){show('Tools');for(const tool of Story.tools)option(tool+(Story.data.equipped===tool?' · Equipped':Story.data.tools.includes(tool)?' · Equip':' · Locked'),()=>{Story.data.equipped=Story.data.equipped===tool?'':tool;Nature.save();panel.close();notify(Story.data.equipped||'Tool put away');},!Story.data.tools.includes(tool));}
    function catalog(){held.clear();if(nursery&&Story.data.finished&&!Gardening.data.lesson){Gardening.lesson();notify('Gardening lesson complete! Shovel, watering can and 3 seeds received.');}if(Economy.shops[shop]||Economy.exchanges[shop])window.dispatchEvent(new CustomEvent('togetherwood-shop',{detail:shop}));else {ActivityUI.open(shop);};}
    function plotAction(p){const state=Gardening.state(p.id);if(!Gardening.data.lesson){notify('Finish Maple’s tour, then visit the nursery counter.');return;}if(!state.dug){notify(Gardening.dig(p.id)?'Soil prepared. Press E again to plant.':'Equip your shovel first.');return;}if(!state.seed){show('Choose a seed');let available=0;for(const [seed,info] of Object.entries(Gardening.plants)){const n=Nature.data.bag[seed]||0;if(n>0){available++;option(`${seed} ×${n} · ${info.days} watered days`,()=>{if(Gardening.plant(p.id,seed)){panel.close();notify('Planted! Equip your watering can.');}});}}if(!available)content.textContent='Buy seeds at the nursery counter.';return;}if(Gardening.growth(state)>=Gardening.plants[state.seed].days){const crop=Gardening.harvest(p.id);notify(crop?'Harvested '+crop+'!':'Unable to harvest.');return;}held.clear();PlantCare.open(p.id,notify);}
    function nearby(){if(Math.hypot(player.x-plan.activity[0],player.y-plan.activity[1])<45)return {label:'Shop challenge',run:()=>{held.clear();ActivityUI.open(shop);}};if(player.y>606&&Math.abs(player.x-400)<65)return {label:'Exit',run:()=>location.href='../'};if(Math.hypot(Math.max(cx-player.x,0,player.x-cx-cw),Math.max(cy-player.y,0,player.y-cy-ch))<30)return {label:'Speak to shopkeeper',run:catalog};const p=plots.find(p=>Math.hypot(player.x-p.x,player.y-p.y)<69);return p?{label:Gardening.action(p.id),run:()=>plotAction(p)}:null;}
    $('counter').textContent=Economy.shops[shop]?'Shop catalog':shop==='Library'?'Library desk':shop==='Hotel'?'Reception':'Prize counter';
    $('activity').hidden=false;$('activity').onclick=()=>{held.clear();ActivityUI.open(shop);};
    $('exit').onclick=()=>location.href='../';$('tools').onclick=tools;$('counter').onclick=catalog;$('bag').onclick=()=>{show('Bag');for(const [name,n] of Journal.inventory()) {const p=document.createElement('div');p.textContent=name+' × '+n;content.append(p);}};
    $('action').onclick=()=>nearby()?.run();
    window.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]'))return;const k=map[e.key]||map[e.key.toLowerCase()];if(k){e.preventDefault();held.add(k);}if(e.key.toLowerCase()==='e'&&!e.repeat)nearby()?.run();});
    window.addEventListener('keyup',e=>held.delete(map[e.key]||map[e.key.toLowerCase()]));window.addEventListener('blur',()=>held.clear());
    for(const b of document.querySelectorAll('[data-dir]')){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held.add(b.dataset.dir);};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>held.delete(b.dataset.dir);}
    function draw(){
        ShopDecor.draw(shop,{rect,round,oval,text,pot});
        if(nursery){for(const [i,p] of plots.entries()){const s=Gardening.state(p.id),info=Gardening.plants[s.seed],stage=Gardening.growth(s);round(p.x-48,p.y-24,96,48,7,'#a27a54');round(p.x-43,p.y-19,86,38,5,s.watered?.includes(Nature.civilDay())?'#8f7058':'#bc966f');for(let a=0;a<4;a++)rect(p.x-35+a*20,p.y+10,12,2,'#96704e');if(s.dug&&!s.seed)oval(p.x,p.y,13,5,'#785538');if(info){if(stage===0)oval(p.x,p.y,5,3,'#705139');else plant(p.x,p.y,info.color,stage>=info.days?3:1);}text(info?info.crop+(stage>=info.days?' · Ready':''):s.dug?'Prepared soil':(['Flower','Herb','Vegetable'][Math.floor(i/4)]+' plot'),p.x,p.y+43,12);}}



        oval(player.x,player.y,13,5,'#5e755d55');if(img.complete&&img.naturalWidth)g.drawImage(img,player.x-20,player.y-52,40,52);if(Story.data.equipped==='Shovel'){rect(player.x+18,player.y-34,3,27,'#8e6345');round(player.x+13,player.y-10,12,10,3,'#8d9fa7');}if(Story.data.equipped==='Watering Can'){round(player.x+15,player.y-24,17,12,4,'#7ca99d');rect(player.x+29,player.y-29,4,10,'#7ca99d');}}
    let last=performance.now();function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(!document.querySelector('dialog[open]')){const dx=Number(held.has('right'))-Number(held.has('left')),dy=Number(held.has('down'))-Number(held.has('up')),v=145*dt/(Math.hypot(dx,dy)||1);if(!blocked(player.x+dx*v,player.y))player.x+=dx*v;if(!blocked(player.x,player.y+dy*v))player.y+=dy*v;}draw();const target=nearby();$('action').hidden=!target;$('action').textContent=target?target.label+' · E':'';requestAnimationFrame(frame);}requestAnimationFrame(frame);
})();
