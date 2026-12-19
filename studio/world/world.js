// Keep world helpers separate from the character renderer.
(async () => {
    const landscape=true;
    const loadImage=src=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('Missing map asset: '+src));img.src=src;});
    const artSelect=document.getElementById('worldArt');if(artSelect){artSelect.replaceChildren(new Option('Custom Woodland','custom'));artSelect.disabled=true;}
    const [ground,...loaded]=await Promise.all([loadImage('custom-map/approved-map.png?v=46'),...Array.from(new Set(CustomWorld.layout.objects.map(o=>o.asset))).map(async k=>[k,await loadImage('custom-map/assets/'+k+'.png')])]);
    const images=Object.fromEntries(loaded);

    // Pixel-art village prototype. Canvas coordinates are native pixels, scaled crisply.
    const canvas = $('world'), ctx = canvas.getContext('2d');
    const terrain = document.createElement('canvas');
    terrain.width = terrain.height = SIZE;
    const t = terrain.getContext('2d');
    let seed = (2841 ^ WorldLayout.seed) >>> 0;
    function random() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }
    function box(g, x, y, w, h, color) { g.fillStyle = color; g.fillRect(Math.round(x), Math.round(y), w, h); }
    function ellipse(g, x, y, rx, ry, color) { g.fillStyle = color; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); }
    function polygon(g, points, color) { g.fillStyle = color; g.beginPath(); points.forEach(([x,y],i) => i ? g.lineTo(x,y) : g.moveTo(x,y)); g.closePath(); g.fill(); }
    function path(g, points, color, width) { g.strokeStyle = color; g.lineWidth = width; g.lineJoin = g.lineCap = 'round'; g.beginPath(); points.forEach(([x,y],i) => i ? g.lineTo(x,y) : g.moveTo(x,y)); g.stroke(); }
    const obstacles = [], objects = [], fruitTrees = [], lights = [], buildingBounds = [];
    function solid(x,y,w,h) { obstacles.push({x,y,w,h}); }
    function sprite(w,h,draw) { const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d')); return c; }
    function place(img,x,y) { objects.push({img,x,y}); }
    t.imageSmoothingEnabled=false;t.fillStyle='#29452f';t.fillRect(0,0,SIZE,SIZE);t.drawImage(ground,...CustomWorld.artBounds);
    const canopyVariants=[],deepTree=null,crossings=[];
    function flower(g,x,y,color='#fff2d5'){box(g,x+2,y+3,1,5,'#648c49');box(g,x,y+1,5,3,color);box(g,x+1,y,3,5,color);box(g,x+2,y+2,1,1,'#e5ac4c');}
    for(const o of CustomWorld.layout.objects){
        const r=o.rotation*Math.PI/180,w=Math.ceil(Math.abs(Math.cos(r)*o.w)+Math.abs(Math.sin(r)*o.h)),h=Math.ceil(Math.abs(Math.sin(r)*o.w)+Math.abs(Math.cos(r)*o.h));
        const im=sprite(w,h,g=>{g.imageSmoothingEnabled=false;g.translate(w/2,h/2);g.rotate(r);g.drawImage(images[o.asset],-o.w/2,-o.h/2,o.w,o.h);});
        const x=o.cx-w/2,y=o.cy-h/2;
        if(['v24-deck','v26-stairs'].includes(o.asset)){t.drawImage(im,x,y);crossings.push({im,x,y});continue;}
        const item={img:im,x,y,snowRoof:['Homes','Shops & landmarks'].includes(o.category)};
        if(o.asset==='lamp')lights.push([o.cx,o.y-25]);
        if(o.category==='Nature'&&/oak|pine|blossom|autumn/.test(o.asset))canopyVariants.push(im);
        if(o.asset==='autumn'&&o.y>1650){Object.assign(item,{fruit:true,id:'custom-orchard-'+o.id,type:o.id%3,baseX:o.x,baseY:o.y,shake:0});fruitTrees.push(item);}
        objects.push(item);
    }
    lights.push(...LivingWorld.lights);
    const waterPoints=[];for(let i=0;i<CustomWorld.water.length;i+=103)if(CustomWorld.water[i]==='1')waterPoints.push([i%512*4+2,Math.floor(i/512)*4+2]);
    function wet(x,y){return x>=0&&y>=0&&x<SIZE&&y<SIZE&&CustomWorld.water[Math.floor(y/4)*512+Math.floor(x/4)]==='1';}
    function drawWaterLife(now){ctx.save();for(const [i,[x,y]] of waterPoints.entries()){const xx=x+Math.sin(now/1300+i)*4;if(wet(xx,y)&&wet(xx+4,y)){ctx.globalAlpha=.15+.18*(1+Math.sin(now/850+i))/2;box(ctx,xx,y,4,1,'#d4f5ef');}}ctx.restore();}
    function drawWaterfall(now){ctx.save();ctx.globalAlpha=.55;for(const [x,y] of CustomWorld.layout.falls){const yy=y-8+(now/45+x)%16;if(wet(x,yy))box(ctx,x,yy,2,5,'#e4fff5');}ctx.restore();}
    function ripe(tree) { return Nature.syncDate() >= (Nature.data.harvested[tree.id] ?? -10) + 3; }
    function fruitIcon(g,x,y,type) {
        const color = Nature.affinity.colors[type];
        box(g,x-3,y-3,7,7,'#594638'); box(g,x-2,y-2,5,5,color);
        box(g,x-2,y-2,2,2,'#fff5df'); box(g,x,y-5,2,2,'#567b45');
        if(type===0){box(g,x-4,y,2,3,color);box(g,x+3,y,2,3,color);}
    }
    function drawButterflies(now){
        for(const [i,p] of locations.filter(p=>['garden','plaza','camp','woods'].includes(p.kind)).entries()){
            for(let j=0;j<4;j++){
                const a=now/1900+j*1.6+i,x=p.x+Math.cos(a)* (45+j*12),y=p.y+45+Math.sin(a*1.3)*24;
                const w=1+Math.round(Math.abs(Math.sin(now/100+j))*3),c=['#f4d5a0','#eab0c7','#d2c5f1'][j%3];
                box(ctx,x-w,y-2,w,4,c);box(ctx,x+1,y-2,w,4,c);box(ctx,x,y-1,1,3,'#785d51');
            }
        }
    }
    const player={x:CustomWorld.layout.spawn[0],y:CustomWorld.layout.spawn[1],dir:0};
    try{const saved=JSON.parse(localStorage.getItem((Nature.demo?'togetherwood.demo.custom.position.v40':'togetherwood.world.custom.position.v40')));if(saved&&Number.isFinite(saved.x)&&Number.isFinite(saved.y)&&saved.x>20&&saved.y>20&&saved.x<SIZE-20&&saved.y<SIZE-20)Object.assign(player,saved);}catch{}
    function blocked(x,y){return WorldMotion.blocked(CustomWorld.blocked,x,y);}
    if(blocked(player.x,player.y)){const origin={...player};let found=false;for(let r=4;r<=160&&!found;r+=4)for(let i=0;i<32;i++){const a=i*Math.PI/16,x=origin.x+Math.cos(a)*r,y=origin.y+Math.sin(a)*r;if(!blocked(x,y)){Object.assign(player,{x,y});found=true;break;}}if(!found)Object.assign(player,{x:CustomWorld.layout.spawn[0],y:CustomWorld.layout.spawn[1]});}
    const mailboxSprite=sprite(25,32,g=>{box(g,10,15,5,16,"#79573e");box(g,2,5,21,15,"#75523d");box(g,3,3,19,14,"#c78d85");box(g,5,5,15,10,"#e3b2a1");box(g,8,8,9,2,"#79573e");box(g,20,0,2,10,"#b55751");box(g,15,0,7,4,"#b55751");});
    // Mail interaction is at the existing home approach; do not draw a duplicate prop.
    const avatarImage=PixelActors.sheet(state);
    const finnWalkImage=new Image(); finnWalkImage.src='assets/characters/finn/walk.png';
    const actors=villagers.map(([name,species,fur,cloth,x,y],i)=>{
        const profile=(typeof getResidentProfile==='function') ? getResidentProfile(name) : normalizeAtelierProfile({ ...defaults, species, fur, cloth, name });
        const img = name==='Finn' ? finnWalkImage : VillageGuests.residentSheet(name,profile);
        return {name,x,y,baseX:x,baseY:y,phase:i*1.7,img,profile};
    });
    $('playerName').textContent=state.name||'Villager';$('avatar').innerHTML=renderAvatar(state,'face');
    // Guide uses a collision-aware grid route, with a pause when the player falls behind.
    // Pick an accessible standing point beside the northern trail, outside the gateway.

    const hannahImage=new Image();hannahImage.src='assets/characters/hannah/idle.png';
    actors.push({name:'Hannah',x:CustomWorld.extras['Deep Woods'][0]-10,y:CustomWorld.extras['Deep Woods'][1]+28,stationary:true,img:hannahImage});
    const activeActor=a=>!a.stationary||!Hannah.unlocked();
    // Footprint separation, allowing actors already overlapping to move apart.
    function actorBlocked(actor,x,y){
        // Narrow crossings must not be sealed by a stationary or passing villager.
        if(CustomWorld.crossings.some(c=>{const [l,t,r,b]=c.deck;return x>=l&&x<r&&y>=t&&y<b;}))return false;
        return [player,...actors].some(other=>other!==actor && activeActor(other) && !(other.stationary&&!Story.data.finished) &&
            Math.hypot((x-other.x)/10,(y-other.y)/6)<1 &&
            Math.hypot((x-other.x)/10,(y-other.y)/6)<Math.hypot((actor.x-other.x)/10,(actor.y-other.y)/6));
    }
    function actorStep(actor,x,y){
        if(!blocked(x,y)&&!actorBlocked(actor,x,y)){actor.x=x;actor.y=y;return true;}
        const dx=x-actor.x,dy=y-actor.y;
        for(const sign of [1,-1]){const nx=actor.x-dy*sign,ny=actor.y+dx*sign;
            if(!blocked(nx,ny)&&!actorBlocked(actor,nx,ny)){actor.x=nx;actor.y=ny;break;}}
        return false;
    }
    const guide = actors.find(a => a.name === 'Finn');
    const finnWalk = new Image();
    finnWalk.src = 'assets/characters/finn/walk.png';
    function faceRoute(actor, x, y) {
        const dx=x-actor.x, dy=y-actor.y;
        if (Math.abs(dx)+Math.abs(dy)>0.1) actor.facing=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0);
    }
    let guideRoute = [], guideTarget = -1, guideReady = false;
    const gridStep = 4;
    function routeTo(sx, sy, tx, ty) {
        const n = SIZE / gridStep;
        const id = (x,y) => y*n+x;
        const point = k => [(k%n)*gridStep+gridStep/2, Math.floor(k/n)*gridStep+gridStep/2];
        function nearest(x,y) {
            let best=-1, distance=Infinity;
            for(let j=-12;j<=12;j++) for(let i=-12;i<=12;i++) {
                const a=Math.floor(x/gridStep)+i,b=Math.floor(y/gridStep)+j;
                if(a<0||b<0||a>=n||b>=n)continue;
                const k=id(a,b),[px,py]=point(k),d=Math.hypot(px-x,py-y);
                if(d<distance&&!blocked(px,py)){best=k;distance=d;}
            }
            return best;
        }
        const start=nearest(sx,sy), end=nearest(tx,ty);
        if(start<0||end<0)return [];
        const prev=new Int32Array(n*n).fill(-1), queue=[start];prev[start]=start;
        for(let q=0;q<queue.length;q++) {
            const k=queue[q]; if(k===end)break;
            const x=k%n,y=Math.floor(k/n);
            for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
                const a=x+dx,b=y+dy;if(a<0||b<0||a>=n||b>=n)continue;
                const next=id(a,b),[px,py]=point(next);
                const [ox,oy]=point(k);
                if(prev[next]!==-1||[.25,.5,.75,1].some(u=>blocked(ox+(px-ox)*u,oy+(py-oy)*u)))continue;
                prev[next]=k;queue.push(next);
            }
        }
        if(prev[end]===-1)return [];
        const result=[];for(let k=end;k!==start;k=prev[k])result.push(point(k));
        return [point(start),...result.reverse()];
    }
    function startGuide() {
        const stop=Story.stops[Story.data.step];
        const route=routeTo(stop[1],stop[2],stop[1],stop[2]);
        const pos=route[0]||CustomWorld.layout.spawn;
        Object.assign(guide,{x:pos[0],y:pos[1]});guideReady=true;guideTarget=Story.data.step;guideRoute=[];
    }
    if(!Story.data.finished) {
        startGuide();
        if(!Story.data.met) {const y=guide.y+12;Object.assign(player,{x:guide.x,y:blocked(guide.x,y)?guide.y:y});}
    }
    function guideTick(dt) {
        if(Story.data.finished)return;
        guide.walking=false;
        if(guideTarget!==Story.data.step){
            const stop=Story.stops[Story.data.step];
            guideRoute=routeTo(guide.x,guide.y,stop[1],stop[2]);
            guideTarget=Story.data.step;guideReady=guideRoute.length===0;
        }
        if(guideRoute.length && Math.hypot(player.x-guide.x,player.y-guide.y)<110 && !document.querySelector('dialog[open]')){
            const [x,y]=guideRoute[0],d=Math.hypot(x-guide.x,y-guide.y),speed=65*dt;
            faceRoute(guide,x,y);guide.walking=d>0.1;
            const nx=d<=speed?x:guide.x+(x-guide.x)*speed/d,ny=d<=speed?y:guide.y+(y-guide.y)*speed/d;
            if(actorStep(guide,nx,ny)&&d<=speed)guideRoute.shift();
            if(!guideRoute.length)guideReady=true;
        }
    }
    function talkGuide(){
        if(Story.data.finished||Math.hypot(player.x-guide.x,player.y-guide.y)>55)return false;
        if(!guideReady){notify('Follow Finn to the next stop.');return true;}
        keys.clear();
        const dialog=document.getElementById('storyDialogue');
        dialog.querySelector('p').textContent=Story.stops[Story.data.step][3];
        dialog.showModal();
        dialog.querySelector('button').onclick=()=>{
            dialog.close();Story.data.met=true;
            if(Story.data.step===Story.stops.length-1)Story.finish();
            else {Story.data.step++;guideReady=false;}
            Nature.save();
        };
        return true;
    }
    const keys=new Set(), mapping={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',a:'left',s:'down',d:'right'};
    window.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]')||e.target?.matches?.('select,input,textarea'))return;const k=mapping[e.key]||mapping[e.key.toLowerCase()];if(k){e.preventDefault();keys.add(k);}if(e.key.toLowerCase()==='e'&&!e.repeat)interact();if(e.key.toLowerCase()==='f'&&!e.repeat&&Story.data.finished){const s=LivingWorld.near(player);if(s||LivingWorld.isSeated())LivingWorld.interact(s,player,notify);else notify('Move closer to an outdoor activity.');}});
    window.addEventListener('keyup',e=>keys.delete(mapping[e.key]||mapping[e.key.toLowerCase()]));
    window.addEventListener('blur',()=>keys.clear());
    for(const b of document.querySelectorAll('[data-dir]')){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.dir);};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys.delete(b.dataset.dir);}
    function save(){try{localStorage.setItem((Nature.demo?'togetherwood.demo.custom.position.v40':'togetherwood.world.custom.position.v40'),JSON.stringify(player));}catch{}}
    window.addEventListener('pagehide',()=>{save();Nature.save();});setInterval(()=>{save();Nature.save();},2000);
    let toastTimer;
    $('affinity').textContent = Nature.affinity.name + ' affinity';
    $('worldDay').textContent = Climate.current().date;
    function notify(message) {
        $('toast').textContent=message; $('toast').hidden=false;
        clearTimeout(toastTimer); toastTimer=setTimeout(()=>$('toast').hidden=true,2400);
    }
    function nearbyFruit() {
        for (const [id, drop] of Object.entries(Nature.data.drops)) {
            if (Math.hypot(player.x-drop.x,player.y-drop.y)<28) return { id, drop };
        }
        const tree = fruitTrees.find(f=>Math.hypot(player.x-f.baseX,player.y-f.baseY)<38);
        return tree ? {tree} : null;
    }
    function harvest(target) {
        if (target.drop) {
            const name=Nature.affinity.fruits[target.drop.type];
            Nature.data.bag[name]=(Nature.data.bag[name]||0)+3;
            delete Nature.data.drops[target.id]; Journal.record("fruit",3); Nature.save(); notify('Collected 3 '+name+'!'); return;
        }
        const tree=target.tree;
        if(!ripe(tree)){notify('Fruit grows back after three calendar days.');return;}
        tree.shake=performance.now()+500;
        Nature.data.harvested[tree.id]=Nature.syncDate();
        Nature.data.drops[tree.id]={x:tree.baseX,y:tree.baseY+19,type:tree.type};
        Nature.save(); notify('Fruit fell! Walk closer and press E to collect.');
    }
    function refreshBag() {
        const list=$('fruitBag'); list.replaceChildren();
        for(const [name,count] of Object.entries(Nature.data.bag)) {
            const li=document.createElement('li');li.textContent=name+' × '+count;list.append(li);
        }
        if(!list.children.length){const li=document.createElement('li');li.textContent='No fruit yet. Find an orchard tree!';list.append(li);}
    }

    function nearGarden(){return Gardening.plots.filter(p=>p.id.startsWith('garden-')).sort((a,b)=>Math.hypot(player.x-a.x,player.y-a.y)-Math.hypot(player.x-b.x,player.y-b.y)).find(p=>Math.hypot(player.x-p.x,player.y-p.y)<48);}
    function gardenAction(p){const plot=Gardening.state(p.id);if(!Gardening.data.lesson){notify('Visit the Nursery counter after Finn’s tour.');return;}if(!plot.dug){notify(Gardening.dig(p.id)?'Plot prepared.':'Equip the shovel first.');return;}if(!plot.seed){const d=document.createElement('dialog');const h=document.createElement('h2');h.textContent='Choose a seed';d.append(h);for(const seed of Object.keys(Gardening.plants)){if(!(Nature.data.bag[seed]>0))continue;const b=document.createElement('button');b.textContent=seed+' × '+Nature.data.bag[seed];b.onclick=()=>{Gardening.plant(p.id,seed);d.close();notify('Seed planted.');};d.append(b);}const close=document.createElement('button');close.textContent='Cancel';close.onclick=()=>d.close();d.append(close);d.onclose=()=>d.remove();document.body.append(d);keys.clear();d.showModal();return;}if(Gardening.growth(plot)>=Gardening.plants[plot.seed].days){notify('Harvested '+Gardening.harvest(p.id));return;}keys.clear();PlantCare.open(p.id,notify);}
    function nearMailbox(){return Math.hypot(player.x-CustomWorld.mail[0],player.y-CustomWorld.mail[1])<32;}
    const FOREST_GATE=[1060,396];CustomWorld.extras['Hannah’s Forest']||=FOREST_GATE;if(!locations.some(p=>p.name==='Hannah’s Forest'))locations.push({name:'Hannah’s Forest',x:FOREST_GATE[0],y:FOREST_GATE[1],kind:'gate',color:'#9bbf86'});
    function atForest(){const f=CustomWorld.extras['Hannah’s Forest'];return !!f&&Math.hypot(player.x-f[0],player.y-f[1])<28;}
    // ANCIENT_OAK_RELOCATED: the grove is a distinct area reached through Hannah’s Forest.
    for(let i=locations.length-1;i>=0;i--)if(locations[i].name.toLowerCase()==='ancient oak')locations.splice(i,1);
    delete CustomWorld.extras['Ancient oak'];
    function atSwamp(){return Math.hypot(player.x-CustomWorld.extras.Shroomswamp[0],player.y-CustomWorld.extras.Shroomswamp[1])<30;}
    function atWoods(){return Math.hypot(player.x-CustomWorld.extras["Deep Woods"][0],player.y-CustomWorld.extras["Deep Woods"][1])<24;}
    let enteringWoods=false;
    function enterWoods(){if(enteringWoods)return;enteringWoods=true;save();Nature.save();keys.clear();location.href=(Nature.demo||Nature.data.iris?.met)?"woods/":"woods/iris/";}
    function nearHouse(){return locations.filter(p=>p.kind==='house'&&p.name!=='Your Home'&&Math.hypot(player.x-p.x,player.y-p.y)<42).sort((a,b)=>Math.hypot(player.x-a.x,player.y-a.y)-Math.hypot(player.x-b.x,player.y-b.y))[0];}
    function nearShop(){return locations.filter(p=>p.kind==='shop'&&Math.hypot(player.x-p.x,player.y-p.y)<52).sort((a,b)=>Math.hypot(player.x-a.x,player.y-a.y)-Math.hypot(player.x-b.x,player.y-b.y))[0];}
    function nearNeighbor(){return Story.data.finished && actors.filter(a=>activeActor(a)&&Math.hypot(a.x-player.x,a.y-player.y)<48).sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y))[0];}
    function nearCelebration(){return Story.data.finished && Community.pendingCelebrations().length && Math.hypot(player.x-CustomWorld.extras["Town Plaza"][0],player.y-CustomWorld.extras["Town Plaza"][1])<48;}
    function celebration(){
        const id=Community.pendingCelebrations()[0];if(!id)return;
        keys.clear();const d=document.createElement('dialog');d.className='journal-dialog';
        const h=document.createElement('h2');h.textContent='A community celebration';
        const p=document.createElement('p');p.textContent=Community.definitions[id].title+' · Thank you for helping our village grow!';
        const b=document.createElement('button');b.textContent='Celebrate together';
        b.onclick=()=>{if(Climate.isPreview()){p.textContent='Return to live weather and time to record this celebration.';return;}if(Community.celebrate(id)){p.textContent='A shared milestone, remembered forever.';b.disabled=true;}};
        const close=document.createElement('button');close.textContent='Close';close.onclick=()=>d.close();d.append(h,p,b,close);d.onclose=()=>d.remove();document.body.append(d);d.showModal();
    }
    function outdoorTarget(){if(!Story.data.finished)return null;const spot=LivingWorld.near(player);if(!spot)return null;const others=[nearShop(),nearHouse(),nearGarden()].filter(Boolean);return others.some(p=>Math.hypot(p.x-player.x,p.y-player.y)<Math.hypot(spot.x-player.x,spot.y-player.y))?null:spot;}
    function interact(){if(LivingWorld.isSeated()){LivingWorld.interact(null,player,notify);return;}if(talkGuide())return;const guest=nearNeighbor();if(guest?.guest){keys.clear();VillageGuests.talk(guest);return;}if(Story.data.finished&&ExpandedPlaza.near(player)&&!nearCelebration()){ExpandedPlaza.open({avatar:avatarImage,save,clear:()=>keys.clear()});return;}if(Story.data.finished&&VillageFarm.near(player)){keys.clear();VillageFarm.open();return;}if(atWoods()){if(Story.data.finished)enterWoods();else notify("Finish Finn’s tour first.");return;}if(atForest()){if(!Story.data.finished){notify("Finish Finn’s tour first.");return;}if(!Hannah.unlocked()){notify("Complete Hannah’s three requests near Deep Woods first.");return;}save();Nature.save();keys.clear();location.href="hannah-forest/";return;}if(atSwamp()){if(!Story.data.finished){notify("Finish Finn’s tour first.");return;}if(!Hannah.unlocked()){notify("Complete Hannah’s three requests near Deep Woods first.");return;}save();Nature.save();keys.clear();location.href="swamp/";return;}if(nearCelebration()){celebration();return;}const neighbor=nearNeighbor();if(neighbor){keys.clear();if(neighbor.stationary)Hannah.gateTalk();else Neighbors.talk(neighbor.name);return;}const outdoor=outdoorTarget();if(outdoor&&LivingWorld.interact(outdoor,player,notify))return;const garden=nearGarden();if(garden){gardenAction(garden);return;}const shop=nearShop();if(shop){if(shop.name==='Library'&&!Community.available('Library')){notify('Complete the community library project first.');return;}if(shop.name==='Witch Cottage'&&!Story.data.finished){notify('Finish Finn’s tour first.');return;}keys.clear();save();Nature.save();location.href=(["Thread & Thistle","Adventure Guild","Petal & Fern Salon"].includes(shop.name)?"plaza/?shop=":"shops/?shop=")+encodeURIComponent(shop.name);return;}if(nearMailbox()){keys.clear();window.dispatchEvent(new Event("togetherwood-mailbox"));return;}if(atWoods()){if(Story.data.finished)enterWoods();else notify("Finish Finn’s tour first.");return;}const target=nearbyFruit();if(target){harvest(target);return;}const house=nearHouse();if(house&&Story.data.finished){save();keys.clear();location.href='interiors/?resident='+encodeURIComponent(house.name.replace(/'s House$/,''));return;}const home=locations.find(p=>p.name==='Your Home'); if(Math.hypot(player.x-home.x,player.y-home.y)<85){save();keys.clear();location.href='interiors/';return;} const npc=actors.find(a=>Math.hypot(a.x-player.x,a.y-player.y)<42);const nearest=[...locations].sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y))[0];$('toast').textContent=npc?`${npc.name} is enjoying the village. Conversations are coming later.`:Math.hypot(nearest.x-player.x,nearest.y-player.y)<100?`${nearest.name} · Interior interactions coming later.`:'Explore the paths to discover more places.';$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2400);}
    $('interact').onclick=interact;$('bag').onclick=()=>{keys.clear();refreshBag();$('bagDialog').showModal();};
    function openMap(){keys.clear();drawMap($('full'),true);$('mapDialog').showModal();}
    $('expand').onclick=$('mapButton').onclick=openMap;$('mini').onclick=openMap;$('closeMap').onclick=()=>$('mapDialog').close();
    const mapSymbols = {'Hannah’s Forest':'♣','Shroomswamp':'S','Nursery':'✿','Grocery':'B','General Store':'T','Restaurant':'R','Library':'L','Hotel':'H','Arcade':'★','Garden':'✿','Deep Woods':'▲','Campground':'△','Fishing Pond':'~','Your Home':'⌂','Willow Falls':'≈','Fernbrook Bridge':'═','Farm':'F','Town Plaza':'●','Thread & Thistle':'T','Adventure Guild':'G','Petal & Fern Salon':'S'};
    // Status and merchandise are drawn live, not baked into the storefront sprite.
    function shopDetails(o, now, climate) {
        const x=o.x,y=o.y, name=o.shop;
        const staffed=climate.minute>=8*60&&climate.minute<20*60;
        if(!o.newFacade&&(climate.minute<360||climate.minute>=1140)){
            for(const dx of [23,95]){box(ctx,x+dx+1,y+86,22,24,'#f6cd85');box(ctx,x+dx+11,y+85,2,26,'#ad855d');box(ctx,x+dx,y+97,24,2,'#ad855d');}
        }
        const stock=Economy.stock(name);
        const status=stock.length?(staffed?'OPEN':'SELF-SERVICE'):'COMING SOON';
        ctx.font='bold 7px sans-serif';ctx.textAlign='center';
        if(o.newFacade){const width=Math.max(60,Math.ceil(ctx.measureText(name.toUpperCase()).width)+12);box(ctx,x+71-width/2,y+2,width,19,'#594638');box(ctx,x+72-width/2,y+3,width-2,17,'#e8c69b');ctx.fillStyle='#594638';ctx.fillText(name.toUpperCase(),x+71,y+10);ctx.fillText(status,x+71,y+18);return;}
        box(ctx,x+47,y+78,48,10,'#66513f');box(ctx,x+48,y+79,46,8,stock.length?(staffed?'#c9df9e':'#f1d6a4'):'#ddd0bd');ctx.fillStyle='#514637';ctx.fillText(status,x+71,y+85);
        if(name==='Restaurant')for(let i=0;i<3;i++){const f=(now/900+i/3)%1;ellipse(ctx,x+116+f*9,y+7-f*20,3+f*4,2+f*3,`rgba(230,223,209,${(1-f)*.48})`);}
        if(name==='Nursery')for(let i=0;i<3;i++){const f=(now/1500+i/3)%1;box(ctx,x+12+f*33,y+100+Math.sin(f*6.28)*12,3,2,'#f6cad6');}
    }
    function drawMap(target,full){const g=target.getContext('2d'),w=target.width,h=target.height;g.clearRect(0,0,w,h);const span=full?SIZE:650;const sx=full?0:Math.max(0,Math.min(SIZE-span,player.x-span/2)),sy=full?0:Math.max(0,Math.min(SIZE-span,player.y-span/2));g.imageSmoothingEnabled=false;g.drawImage(terrain,sx,sy,span,span,0,0,w,h);g.save();g.scale(w/span,h/span);g.translate(-sx,-sy);for(const o of objects)g.drawImage(o.img,o.x,o.y);g.restore();const fx=x=>(x-sx)/span*w,fy=y=>(y-sy)/span*h;g.textAlign='center';g.font=full?'bold 11px sans-serif':'bold 8px sans-serif';for(const p of locations){const x=fx(p.x),y=fy(p.y);if(x<8||x>w-8||y<8||y>h-8)continue;ellipse(g,x,y,7,7,'#fff5df');ellipse(g,x,y,6,6,p.color);g.save();g.font='bold 9px sans-serif';g.fillStyle='#fffaf0';g.fillText(mapSymbols[p.name]||'⌂',x,y+3);g.restore();const name=p.name; if(full||Math.hypot(p.x-player.x,p.y-player.y)<220){g.fillStyle='#fff7e5';g.fillRect(x-g.measureText(name).width/2-2,y+7,g.measureText(name).width+4,full?13:10);g.fillStyle='#594638';g.fillText(name,x,y+(full?17:15));}}if(Story.data.finished)for(const a of actors){const ax=fx(a.x),ay=fy(a.y);if(ax>4&&ay>4&&ax<w-4&&ay<h-4){ellipse(g,ax,ay,3,3,'#785e92');if(full){g.fillStyle='#594638';g.fillText(a.name,ax,ay-5);}}}const x=fx(player.x),y=fy(player.y);polygon(g,[[x,y-7],[x+6,y],[x,y+7],[x-6,y]],'#fff9ef');polygon(g,[[x,y-5],[x+4,y],[x,y+5],[x-4,y]],'#c65f55');}
    function resize(){canvas.width=Math.max(1,Math.round(canvas.clientWidth/2));canvas.height=Math.max(1,Math.round(canvas.clientHeight/2));ctx.imageSmoothingEnabled=false;}
    window.addEventListener('resize',resize);resize();
    // Lighting is drawn over the world, leaving the HUD readable.
    const lightLayer = document.createElement('canvas');
    const lg = lightLayer.getContext('2d');
    const particles = Array.from({length: 120}, (_,i)=>({x:random(),y:random(),speed:0.5+random(),phase:i*2.4}));
    function atmosphere(now,cx,cy) {
        const climate=Climate.current();const {minute,weather}=climate,season=LivingWorld.season(climate);
        const w=canvas.width,h=canvas.height;
        const night=Math.max(0,Math.min(1,(360-minute)/120,(minute<720?1:0))) || Math.max(0,Math.min(1,(minute-1140)/120));
        const dawn=Math.max(0,1-Math.abs(minute-390)/120);
        const dusk=Math.max(0,1-Math.abs(minute-1080)/150);
        if(lightLayer.width!==w||lightLayer.height!==h){lightLayer.width=w;lightLayer.height=h;}
        lg.clearRect(0,0,w,h);
        lg.fillStyle=`rgba(31,40,91,${night*.57})`;lg.fillRect(0,0,w,h);
        if(night>0){
            lg.globalCompositeOperation='destination-out';
            for(const [x,y] of [...lights,[player.x,player.y-12]]){
                const sx=x-cx,sy=y-cy,r= x===player.x?42:34;
                if(sx<-r||sy<-r||sx>w+r||sy>h+r)continue;
                const glow=lg.createRadialGradient(sx,sy,2,sx,sy,r);glow.addColorStop(0,'rgba(0,0,0,.92)');glow.addColorStop(1,'rgba(0,0,0,0)');lg.fillStyle=glow;lg.fillRect(sx-r,sy-r,r*2,r*2);
            }
            lg.globalCompositeOperation='source-over';
        }
        ctx.drawImage(lightLayer,0,0);
        ctx.fillStyle=`rgba(255,174,99,${(dawn+dusk)*.17})`;ctx.fillRect(0,0,w,h);
        if(['Rain','Storm'].includes(weather)){ctx.fillStyle='rgba(69,91,112,.20)';ctx.fillRect(0,0,w,h);}
        if(weather==='Heat'){ctx.fillStyle='rgba(255,221,135,.16)';ctx.fillRect(0,0,w,h);}
        const wrap=(v,m)=>((v%m)+m)%m;
        for(const p of particles){
            const t=now/1000;
            if(weather==='Rain'||weather==='Storm'){
                const x=wrap(p.x*w-t*30*p.speed,w),y=wrap(p.y*h+t*150*p.speed,h);
                ctx.strokeStyle='rgba(215,236,249,.65)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-4,y+12);ctx.stroke();
            }else if(weather==='Snow'||weather==='Wind'||season==='Spring'||season==='Autumn'){
                const snow=weather==='Snow', wind=weather==='Wind';
                if(!snow&&!wind&&p.phase%5>1)continue;
                const x=wrap(p.x*w+t*(wind?38:8)*p.speed+Math.sin(t+p.phase)*8,w),y=wrap(p.y*h+t*(snow?12:7)*p.speed,h);
                ctx.fillStyle=snow?'rgba(255,255,255,.85)':season==='Autumn'?'#d79854':'#f5c5d7';ctx.fillRect(x,y,snow?2:3,2);
            }
            if(night>.4&&weather==='Clear'&&p.phase%7<1){const x=wrap(p.x*w+Math.sin(t+p.phase)*12,w),y=wrap(p.y*h+Math.cos(t+p.phase)*10,h);ctx.fillStyle=`rgba(255,245,150,${.35+.3*Math.sin(t*2+p.phase)})`;ctx.fillRect(x,y,2,2);}
        }
        if(weather==='Storm' && now%13000<90){ctx.fillStyle='rgba(245,245,255,.32)';ctx.fillRect(0,0,w,h);}
    }
    function updateClimate(){
        const c=Climate.current();
        $('clockTime').textContent=Climate.format(c.minute);
        $('clockWeather').textContent=LivingWorld.season(c)+' · '+c.weather+(LivingWorld.preview()?' · Preview':'');
        $('worldDay').textContent=c.date;
    }
    function applyPreview(){Climate.preview($('previewTime').value,$('previewWeather').value);LivingWorld.setSeason($('previewSeason').value);updateClimate();}
    $('clock').onclick=()=>{keys.clear();$('climateDialog').showModal();};
    $('previewTime').onchange=$('previewWeather').onchange=$('previewSeason').onchange=applyPreview;
    $('resetClimate').onclick=()=>{$('previewTime').value=$('previewWeather').value=$('previewSeason').value='live';applyPreview();};
    $('closeClimate').onclick=()=>$('climateDialog').close();
    updateClimate();
    let last=performance.now(), mapTime=0, cameraX=player.x, cameraY=player.y;
    let guestSyncAt=-Infinity;
    
    function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(!document.hidden&&!document.querySelector('dialog[open]'))Climate.advance(dt);const dx=Number(keys.has('right'))-Number(keys.has('left')),dy=Number(keys.has('down'))-Number(keys.has('up'));const moving=!!(dx||dy);const px=player.x,py=player.y;if(moving)LivingWorld.stand();if(moving&&!document.querySelector('dialog[open]')){const speed=95*dt/(Math.hypot(dx,dy)||1);WorldMotion.sweep(player,dx*speed,dy*speed,(x,y)=>blocked(x,y)||actorBlocked(player,x,y));}
        PixelActors.track(player,px,py);
        guideTick(dt);
        if (Story.data.finished && !document.querySelector('dialog[open]')) {
            const c=Climate.current();
            if(now-guestSyncAt>1000){VillageGuests.sync(actors,locations,blocked,player);guestSyncAt=now;}
            for(const a of actors){
                a.walking=false;
                if(a.stationary)continue;
                const name=a.guest?a.guest.destination:Neighbors.destination(a.name,c);
                if(a.destination!==name){
                    a.destination=name;
                    const p=locations.find(l=>l.name===name);
                    a.route=p?routeTo(a.x,a.y,p.x,p.y):[];
                    if(a.route.length && blocked(a.x,a.y)){[a.x,a.y]=a.route[0];a.route.shift();}
                }
                if(a.route?.length){const ax=a.x,ay=a.y;const [x,y]=a.route[0],d=Math.hypot(x-a.x,y-a.y),speed=48*dt;
                    faceRoute(a,x,y);a.walking=d>0.1;
                    const nx=d<=speed?x:a.x+(x-a.x)*speed/d,ny=d<=speed?y:a.y+(y-a.y)*speed/d;
                    if(actorStep(a,nx,ny)&&d<=speed)a.route.shift();
                    PixelActors.track(a,ax,ay);
                }
            }
        }
        cameraX+=(player.x-cameraX)*Math.min(1,dt*9);cameraY+=(player.y-cameraY)*Math.min(1,dt*9);const cx=Math.round(Math.max(0,Math.min(SIZE-canvas.width,cameraX-canvas.width/2))),cy=Math.round(Math.max(0,Math.min(1792-canvas.height,Math.max(256,cameraY-canvas.height/2))));
        ctx.clearRect(0,0,canvas.width,canvas.height);const frameClimate=Climate.current(),snow=frameClimate.weather==='Snow'||LivingWorld.season(frameClimate)==='Winter';const seasonalTerrain=LivingWorld.makeSeason(terrain,LivingWorld.season(frameClimate),snow);ctx.drawImage(seasonalTerrain,cx,cy,canvas.width,canvas.height,0,0,canvas.width,canvas.height);ctx.save();ctx.translate(-cx,-cy);
        drawWaterfall(now);
        drawWaterLife(now);
        for(const o of crossings)ctx.drawImage(o.im,o.x,o.y);
        
        if(Community.pendingCelebrations().length){for(let i=0;i<7;i++){const x=CustomWorld.extras["Town Plaza"][0]-30+i*10,y=CustomWorld.extras["Town Plaza"][1]+Math.sin(i+now/350)*3;box(ctx,x,y,5,5,['#e5b0c2','#e9cc7f','#a9c6a0'][i%3]);}}
        const visible=objects.filter(o=>o.x+o.img.width>cx&&o.x<cx+canvas.width&&o.y+o.img.height>cy&&o.y<cy+canvas.height).map(o=>({...o,depth:o.y+o.img.height}));
        const depthActors=[...actors.filter(activeActor),player];
        visible.push(...LivingWorld.depthParts(cx,cy,canvas.width,canvas.height,depthActors));
        for(const a of [...actors.filter(activeActor),{...player,name:'',img:avatarImage,seated:LivingWorld.isSeated()}])visible.push({...a,actor:true,depth:a.y});visible.sort((a,b)=>a.depth-b.depth);
        const climate=Climate.current();
        const actorHeight=EnvironmentArt.style==='legacy'?46:56;
        const actorWidth=Math.round(actorHeight*34/46);
        for(const o of visible){if(o.foreground){LivingWorld.foreground(seasonalTerrain,ctx,o.foreground);continue;}if(!o.actor){const sway=o.fruit&&o.shake>now?Math.round(Math.sin(now/25)*3):0;ctx.drawImage(snow&&(o.snowRoof||canopyVariants.includes(o.img)||o.img===deepTree)?SnowArt.capped(o.img,o.snowRoof?8:12):o.img,Math.round(o.x+sway),Math.round(o.y));if(o.shop)shopDetails(o,now,climate);if(o.fruit&&ripe(o)){for(const [dx,dy] of [[-12,-43],[11,-38],[0,-52]])fruitIcon(ctx,o.baseX+dx+sway,o.baseY+dy,o.type);}continue;}ellipse(ctx,o.x,o.y,Math.round(actorWidth*10/34),3,'#52694777');if(o.stationary){if(o.img.complete&&o.img.naturalWidth)ctx.drawImage(o.img,Math.round(o.x-actorWidth/2),Math.round(o.y-actorHeight+2),actorWidth,actorHeight);}else PixelActors.draw(ctx,o.name==='Finn'&&finnWalk.complete&&finnWalk.naturalWidth?finnWalk:o.img,{...o,y:o.y+(o.seated?5:0),walking:!o.seated&&o.walking&&!document.querySelector('dialog[open]')},now,actorWidth,o.seated?actorHeight-5:actorHeight);if(o.name&&Math.hypot(o.x-player.x,o.y-player.y)<120){ctx.font='bold 8px sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff5df';ctx.fillRect(o.x-ctx.measureText(o.name).width/2-2,o.y-actorHeight-9,ctx.measureText(o.name).width+4,10);ctx.fillStyle='#594638';ctx.fillText(o.name,o.x,o.y-actorHeight-1);}}
        // Previous-map fruit drops remain saved but are not rendered at obsolete coordinates.
        // Crop artwork is baked into the approved map; garden interactions remain at the farm approach.
        LivingWorld.life(ctx,now,frameClimate,wet);
        if(!snow)drawButterflies(now);
        {const [fx,fy]=CustomWorld.extras['Hannah’s Forest'];box(ctx,fx-14,fy-22,5,24,'#7d786b');box(ctx,fx+9,fy-22,5,24,'#7d786b');box(ctx,fx-16,fy-26,32,5,'#5c4635');const gl=.5+.5*Math.sin(now/420);box(ctx,fx-2,fy-20,4,6,gl>.5?'#f3dc86':'#d8c06f');}
        ctx.restore();atmosphere(now,cx,cy);if(now-mapTime>180){mapTime=now;updateClimate();drawMap($('mini'),false);const near=[...locations].sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y));$('area').textContent=near[0].name; $('interact').innerHTML=near[0].name==='Your Home'&&Math.hypot(player.x-near[0].x,player.y-near[0].y)<85?'Enter home <small>E</small>':'Explore <small>E</small>'; if(atWoods())$('interact').innerHTML='Enter Deep Woods <small>E</small>'; const fruit=nearbyFruit();if(fruit&&!atWoods())$('interact').innerHTML=(fruit.drop?'Collect fruit':ripe(fruit.tree)?'Shake tree':'Inspect tree')+' <small>E</small>'; if(nearGarden())$('interact').textContent=Gardening.action(nearGarden().id)+' · E'; if(nearHouse()&&Story.data.finished)$('interact').textContent='Enter '+nearHouse().name+' · E'; if(nearShop())$('interact').innerHTML='Enter '+nearShop().name+' <small>E</small>'; if(nearMailbox())$('interact').innerHTML='Check mail <small>E</small>'; $('nearby').textContent='Nearby: '+near.slice(1,4).map(p=>p.name).join(' · '); if(!Story.data.finished&&Math.hypot(player.x-guide.x,player.y-guide.y)<55)$('interact').innerHTML='Talk to Finn <small>E</small>'; if(nearNeighbor())$('interact').textContent='Talk to '+nearNeighbor().name+' · E';if(atSwamp())$('interact').textContent=(Hannah.unlocked()?'Enter Shroomswamp':'Shroomswamp · Locked')+' · E';if(nearCelebration())$('interact').textContent='Community celebration · E'; const outdoor=outdoorTarget();if(outdoor&&!nearNeighbor()&&!atWoods()&&!atSwamp()&&!nearCelebration())$('interact').textContent=LivingWorld.action(outdoor)+' · E';if(Story.data.finished&&VillageFarm.near(player))$('interact').textContent='Community Farm · E';if(Story.data.finished&&ExpandedPlaza.near(player)&&!nearCelebration())$('interact').textContent='Enter Grand Market Plaza · E';if(nearNeighbor()?.guest)$('interact').textContent=(nearNeighbor().guest.goods?'Trade with ':'Talk to ')+nearNeighbor().name+' · E';if(LivingWorld.isSeated())$('interact').textContent='Stand up · E';const nearbyOutdoor=Story.data.finished&&LivingWorld.near(player);$('outdoorHint').textContent=nearbyOutdoor?LivingWorld.action(nearbyOutdoor)+' · F':'';$('outdoorHint').hidden=!nearbyOutdoor;$('interact').hidden=$('interact').textContent.trim()==='Explore E'; if(atForest()){ $('interact').textContent='Enter Hannah’s Forest · E'; $('interact').hidden=false; }const objective=$('storyObjective'); objective.hidden=Story.data.finished; objective.textContent=Story.data.met?(guideReady?'Talk to Finn · ':'Follow Finn · ')+Story.stops[Story.data.step][0]:'Meet Finn at the village entrance';}
        requestAnimationFrame(frame);
    }
    if(['localhost','127.0.0.1'].includes(location.hostname))window.worldV14={player,blocked,routeTo,locations,terrain,objects,obstacles,routes,layout:CustomWorld.layout,actors,interact};
    requestAnimationFrame(frame);
})();
