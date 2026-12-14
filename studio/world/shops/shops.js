// Shared walkable shop rooms; nursery plots use the same persistent garden save.
(async () => {
    const allowed=['Nursery','Grocery','General Store','Restaurant','Library','Hotel','Arcade','Hearth & Hollow'];
    const rawShop=new URLSearchParams(location.search).get('shop');
    const requested=rawShop==='Witch Cottage'?'Hearth & Hollow':rawShop;
    if(requested==='Library'&&!Community.available('Library')) { location.replace('../'); return; }
    const shop=allowed.includes(requested)?requested:'Nursery';
    if(EnvironmentArt.style!=='legacy')await EnvironmentArt.load();
    const reconstructed=EnvironmentArt.style!=='legacy'&&await InteriorV5.load(shop);
    const roomArt=InteriorV5Data[shop];
    const nursery=shop==='Nursery', witch=shop==='Hearth & Hollow';
    const outside=witch?'../swamp/?from=cottage':'../';
    if(witch&&(!Story.data.finished||!Hannah.unlocked())){location.replace('../');return;}
    const witchImage=new Image();if(witch)witchImage.src='../assets/characters/hannah/idle.png?v=0125';
    const canvas=$('room'),g=canvas.getContext('2d'),panel=$('panel'),content=$('panelContent');
    $('shopTitle').textContent=nursery?'Blossom & Bloom · Nursery':shop;
    const plots=nursery?Gardening.plots.filter(p=>p.id.startsWith('nursery-')):[];
    const player={x:400,y:shop==='Hotel'&&reconstructed?560:605,seated:null},held=new Set(),obstacles=[];
    const map={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',a:'left',s:'down',d:'right'};
    const img=PixelActors.sheet(state);
    const actorHeight=EnvironmentArt.style==='legacy'?54:(shop==='Hotel'&&reconstructed?68:76);
    const actorWidth=Math.round(actorHeight*40/54);
    function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
    function round(x,y,w,h,r,c){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();}
    function oval(x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();}
    function text(t,x,y,size=14,color='#594638'){g.fillStyle=color;g.font=`600 ${size}px system-ui`;g.textAlign='center';g.fillText(t,x,y);}
    function plant(x,y,color,stage=3){rect(x-2,y-8,4,17,'#4e8254');if(stage>0){oval(x-7,y,8,4,'#7bac66');oval(x+7,y-5,8,4,'#61985d');}if(stage>1){for(let i=0;i<6;i++)oval(x+Math.cos(i*Math.PI/3)*7,y-13+Math.sin(i*Math.PI/3)*7,5,5,color);oval(x,y-13,4,4,'#f5d47b');}}
    function pot(x,y,c){round(x-11,y,22,19,4,'#c58e72');rect(x-13,y,26,4,'#e2b396');plant(x,y-7,c);}
    const plan=(reconstructed&&roomArt.plan)||ShopDecor.plans[shop];
    const [cx,cy,cw,ch]=plan.counter;
    const counter={x:cx+cw/2,y:cy+ch/2};
    obstacles.push(plan.counter,...plan.fixtures.filter(f=>f[0]!=='rug').map(f=>f.slice(1)));
    if(witch)obstacles.push([362,397,76,46]);
    if(reconstructed)obstacles.push(...roomArt.extraObstacles);
    const seats=reconstructed?roomArt.seats:[];
    for(const p of plots)obstacles.push([p.x-48,p.y-24,96,48]);
    // Tooltip hit areas use the same logical canvas coordinates as collision.
    const fixtureNames = {'plant rack':'Plant rack','seed shelf':'Seed shelf','workbench':'Potting workbench','fridge':'Refrigerated goods','bakery':'Bakery shelf','produce':'Fresh produce','pantry':'Pantry shelf','drinks':'Drink shelf','boba':'Boba preparation','oven':'Bakery oven','pastry':'Pastry display','table':'Table','booth':'Booth seating','books':'Bookshelf','armchair':'Reading chair','study':'Study table','doors':'Guest rooms','sofa':'Sofa','luggage':'Luggage storage','tools':'Tool display','crates':'Storage crates','lamp':'Lighting display','rug':'Decorative rug','cabinet':'Arcade cabinet','claw':'Crane machine','prizes':'Prize display','cauldron':'Brewing cauldron','bed':'Bed','nightstand':'Nightstand','wardrobe':'Wardrobe','stool':'Stool','picture':'Wall picture'};
    const tooltip = $('fixtureTooltip');
    const targets = plan.fixtures.map(([kind,x,y,w,h])=>({rect:[x,y,w,h],label:()=>(shop==='Grocery'&&kind==='fridge'?'Dairy fridge':fixtureNames[kind]||kind)}));
    targets.push({rect:plan.counter,label:()=>({Grocery:'Checkout',Nursery:'Seeds & supplies',Library:'Library checkout',Hotel:'Reception',Arcade:'Prize counter'}[shop]||'Shop counter')});
    targets.push({rect:[plan.activity[0]-49,plan.activity[1]-16,98,32],label:()=>witch?'Brewing table':'Activities'});
    targets.push({rect:[346,613,108,35],label:()=>'Exit'});
    for(const [i,p] of plots.entries())targets.push({rect:[p.x-48,p.y-24,96,48],label:()=>{
        const soil=Gardening.state(p.id),info=Gardening.plants[soil.seed];
        return info?info.crop+(Gardening.growth(soil)>=info.days?' · Ready to harvest':''):soil.dug?'Prepared soil':['Flower','Herb','Vegetable'][Math.floor(i/4)]+' plot';
    }});
    let pointer=null;
    function updateTooltip(){
        if(!pointer||document.querySelector('dialog[open]')){tooltip.hidden=true;return;}
        const bounds=canvas.getBoundingClientRect();
        const x=(pointer.x-bounds.left)*canvas.width/bounds.width,y=(pointer.y-bounds.top)*canvas.height/bounds.height;
        const target=targets.slice().reverse().find(({rect:[a,b,w,h]})=>x>=a&&x<=a+w&&y>=b&&y<=b+h);
        tooltip.hidden=!target;
        if(!target)return;
        tooltip.textContent=target.label();
        tooltip.style.left=Math.max(8,Math.min(window.innerWidth-tooltip.offsetWidth-8,pointer.x+12))+'px';
        tooltip.style.top=Math.max(8,Math.min(window.innerHeight-tooltip.offsetHeight-8,pointer.y-tooltip.offsetHeight-10))+'px';
    }
    canvas.addEventListener('pointermove',e=>{pointer={x:e.clientX,y:e.clientY};updateTooltip();});
    canvas.addEventListener('pointerdown',e=>{pointer={x:e.clientX,y:e.clientY};updateTooltip();});
    canvas.addEventListener('pointerleave',()=>{pointer=null;tooltip.hidden=true;});
    window.addEventListener('blur',()=>{pointer=null;tooltip.hidden=true;});
    window.addEventListener('resize',()=>{pointer=null;tooltip.hidden=true;});
    function blocked(x,y){return x<55||x>745||y<116||y>642||obstacles.some(([a,b,w,h])=>x>a-9&&x<a+w+9&&y>b-6&&y<b+h+6);}
    function stand(){if(!player.seated)return;const seat=player.seated;player.seated=null;[player.x,player.y]=seat.exit;player.walking=false;}
    function sit(seat){if(blocked(...seat.exit))return;held.clear();player.seated=seat;player.x=seat.x;player.y=seat.y;player.facing=0;player.walking=false;}
    function notify(t){$('notice').textContent=t;clearTimeout(notify.timer);notify.timer=setTimeout(()=>$('notice').textContent='',3800);}
    function show(title){held.clear();panel.classList.remove('merch-panel');$('panelTitle').textContent=title;content.replaceChildren();if(!panel.open)panel.showModal();}
    function option(label,fn,disabled=false){const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;b.onclick=fn;content.append(b);}
    function tools(){show('Tools');for(const tool of Story.tools)option(tool+(Story.data.equipped===tool?' · Equipped':Story.data.tools.includes(tool)?' · Equip':' · Locked'),()=>{Story.data.equipped=Story.data.equipped===tool?'':tool;Nature.save();panel.close();notify(Story.data.equipped||'Tool put away');},!Story.data.tools.includes(tool));}
    function legacyCatalog(){held.clear();if(nursery&&Story.data.finished&&!Gardening.data.lesson){Gardening.lesson();notify('Gardening lesson complete! Shovel, watering can and 3 seeds received.');}if(Economy.shops[shop]||Economy.exchanges[shop])window.dispatchEvent(new CustomEvent('togetherwood-shop',{detail:shop}));else {ActivityUI.open(shop);};}
    function plotAction(p){const state=Gardening.state(p.id);if(!Gardening.data.lesson){notify('Finish Finn’s tour, then visit the nursery counter.');return;}if(!state.dug){notify(Gardening.dig(p.id)?'Soil prepared. Press E again to plant.':'Equip your shovel first.');return;}if(!state.seed){show('Choose a seed');let available=0;for(const [seed,info] of Object.entries(Gardening.plants)){const n=Nature.data.bag[seed]||0;if(n>0){available++;option(`${seed} ×${n} · ${info.days} watered days`,()=>{if(Gardening.plant(p.id,seed)){panel.close();notify('Planted! Equip your watering can.');}});}}if(!available)content.textContent='Buy seeds at the nursery counter.';return;}if(Gardening.growth(state)>=Gardening.plants[state.seed].days){const crop=Gardening.harvest(p.id);notify(crop?'Harvested '+crop+'!':'Unable to harvest.');return;}held.clear();PlantCare.open(p.id,notify);}
    const hasShopping = !!Shopping.sections[shop];
    const sectionLabel = (kind,index) => shop==='Grocery' && index===0 ? 'Dairy fridge' : fixtureNames[kind] || kind;
    function paragraph(value) { const p=document.createElement('p');p.textContent=value;content.append(p);return p; }
    function errandCard() {
        show('Neighbor shopping lists');
        const list=Neighbors.shoppingList();
        if(!Object.keys(list).length){paragraph('Speak to neighbors in the village to receive shopping requests.');return;}
        paragraph('Find these products, pay at checkout, then return to the requesting neighbor.');
        for(const [name,n] of Object.entries(list)) paragraph(`${name} · ${Math.min(Nature.data.bag[name]||0,n)}/${n} paid · ${Shopping.basket('Grocery')[name]||0} in basket`);
        if(Errands.data.stage==='active')paragraph('Maple · Baking errand');
        for(const r of Neighbors.active())paragraph(r.name+' · '+Object.keys(r.required).join(', ')+' · '+r.reward+' coins');
    }
    function browse(index) {
        const kind = plan.fixtures[index][0];
        show(sectionLabel(kind,index));
        panel.classList.add('merch-panel');
        const goods = Shopping.goods(shop,index);
        if (!goods.length) { paragraph('Nothing for sale on this display today.'); return; }
        const active = shop === 'Grocery' && Object.keys(Neighbors.shoppingList()).length > 0;
        const display = document.createElement('section');
        display.className = 'merch-display';
        display.dataset.shop = shop;
        display.dataset.fixture = kind;
        content.append(display);
        const heading = document.createElement('div');
        heading.className = 'merch-heading';
        heading.textContent = 'Select merchandise · Pay at the register';
        display.append(heading);
        const grid = document.createElement('div');
        grid.className = 'merch-shelves';
        display.append(grid);
        const footer = document.createElement('div');
        footer.className = 'merch-footer';
        display.append(footer);
        const feedback = paragraph('');
        feedback.setAttribute('role','status');
        function refresh() {
            footer.replaceChildren();
            const list = document.createElement('section');
            list.className = 'merch-list';
            const title = document.createElement('strong');
            title.textContent = active ? 'Neighbor shopping lists' : 'Shopping notes';
            list.append(title);
            if (active) {
                for (const [name,n] of Object.entries(Neighbors.shoppingList())) {
                    const row = document.createElement('div');
                    const paid = Nature.data.bag[name] || 0;
                    const pending = Shopping.basket(shop)[name] || 0;
                    row.className = 'merch-list-row';
                    row.append(ProductArt.element(name), document.createTextNode(`${name} · ${Math.min(paid+pending,n)}/${n}`));
                    if (paid+pending >= n) row.classList.add('found');
                    list.append(row);
                }
            } else {
                const note = document.createElement('p');
                note.textContent = 'Browse at your own pace. Select an item to add it to your basket.';
                list.append(note);
            }
            const basket = document.createElement('section');
            basket.className = 'merch-basket';
            const basketTitle = document.createElement('strong');
            basketTitle.textContent = 'Your basket';
            basket.append(basketTitle);
            const items = document.createElement('div');
            items.className = 'merch-basket-items';
            for (const [name,n] of Object.entries(Shopping.basket(shop))) {
                const remove = document.createElement('button');
                remove.type = 'button';
                remove.title = `Remove one ${name}`;
                remove.setAttribute('aria-label',remove.title);
                remove.append(ProductArt.element(name),document.createTextNode(`×${n} −`));
                remove.onclick = () => { Shopping.remove(shop,name); refresh(); };
                items.append(remove);
            }
            if (!items.children.length) items.textContent = 'Empty';
            basket.append(items);
            const total = document.createElement('small');
            total.textContent = `${Shopping.total(shop)} coins · ${Economy.data.coins} available`;
            basket.append(total);
            footer.append(list,basket);
            for (const card of grid.children) {
                const n = Shopping.basket(shop)[card.dataset.item] || 0;
                card.querySelector('.merch-quantity').textContent = n ? `×${n} in basket` : '';
            }
        }
        function add(name) {
            if (Shopping.add(shop,index,name)) {
                feedback.textContent = `${name} added to basket.`;
                refresh();
            } else feedback.textContent = 'Unable to add this item.';
        }
        for (const [name,price] of goods) {
            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'merch-product';
            card.dataset.item = name;
            card.title = `${name} · ${price} coins`;
            card.setAttribute('aria-label',`Add ${name}, ${price} coins`);
            const art = ProductArt.element(name);
            const tag = document.createElement('span');
            tag.className = 'merch-tag';
            tag.textContent = `${price} coins`;
            const label = document.createElement('span');
            label.className = 'merch-name';
            label.textContent = name;
            const qty = document.createElement('span');
            qty.className = 'merch-quantity';
            card.append(art,tag,label,qty);
            card.onclick = () => add(name);
            card.draggable = true;
            card.ondragstart = e => e.dataTransfer.setData('text/plain',name);
            grid.append(card);
        }
        footer.ondragover = e => e.preventDefault();
        footer.ondrop = e => { e.preventDefault(); add(e.dataTransfer.getData('text/plain')); };
        refresh();
        if (active && index === 0) option('Try picture matching',()=>matchDairy(index));
        option('View basket',()=>basketPanel(false));
    }
    function matchDairy(index) {
        const missing=Shopping.goods(shop,index).map(([name])=>name).filter(name=>(Nature.data.bag[name]||0)+(Shopping.basket(shop)[name]||0)<(Neighbors.shoppingList()[name]||0));
        show('Find the requested groceries');
        if(!missing.length){paragraph('All requested products on this shelf are accounted for. Continue shopping or visit checkout.');option('View basket',()=>basketPanel(false));return;}
        const target=missing[0];
        paragraph('Find the picture for: '+target);
        const grid=document.createElement('div');grid.className='product-grid';content.append(grid);
        const choices=Shopping.goods(shop,index).slice();
        for(let i=choices.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]];}
        for(const [name] of choices){
            const b=document.createElement('button');b.type='button';b.className='product-card product-icon';b.append(ProductArt.element(name));b.setAttribute('aria-label',name);
            b.onclick=()=>{if(name!==target){feedback.textContent='Not quite — try another picture.';return;}if(Shopping.add(shop,index,name))matchDairy(index);};grid.append(b);
        }
        const feedback=paragraph('');feedback.setAttribute('role','status');
        option('Back to normal shopping',()=>browse(index));
    }
    function basketPanel(atCounter, message='') {
        show(atCounter?'Checkout':'Shopping basket');
        if(message) paragraph(message);
        const entries=Object.entries(Shopping.basket(shop));
        if(!entries.length)paragraph('Your basket is empty. Browse the shelves to find items.');
        for(const [name,n] of entries)option(`${Shopping.icons[name]||'•'} ${name} × ${n} · Remove one`,()=>{Shopping.remove(shop,name);basketPanel(atCounter);});
        paragraph('Total: '+Shopping.total(shop)+' coins · Available: '+Economy.data.coins);
        if(atCounter&&entries.length)option('Pay for basket',()=>{const ok=Shopping.pay(shop);basketPanel(true,ok?'Payment complete. Items are now in your bag.':'Unable to pay. Check balance or remove unavailable items.');},Economy.data.coins<Shopping.total(shop));
        if(!atCounter)paragraph('Walk to the checkout counter to pay.');
        if(atCounter)option('Sell items / exchange rewards',()=>{panel.close();window.dispatchEvent(new CustomEvent('togetherwood-shop',{detail:{shop,mode:'services'}}));});
    }
    function catalog() {
        if(witch){held.clear();Hannah.talk('../');return;}
        if(nursery&&Story.data.finished&&!Gardening.data.lesson){Gardening.lesson();notify('Gardening lesson complete! Shovel, watering can and 3 seeds received.');}
        if(hasShopping)basketPanel(true);else legacyCatalog();
    }
    function nearby(){
        if(player.seated)return {label:'Stand up',run:stand};
        const seat=seats.filter(s=>!blocked(...s.exit)).map(s=>({s,d:Math.hypot(player.x-s.exit[0],player.y-s.exit[1])})).sort((a,b)=>a.d-b.d)[0];
        if(seat&&seat.d<18)return {label:seat.s.label,run:()=>sit(seat.s)};
        if(witch){
            if(player.y>606&&Math.abs(player.x-400)<65)return {label:'Exit',run:()=>location.href=outside};
            if(Math.hypot(player.x-400,player.y-420)<60)return {label:'Brewing table',run:()=>{held.clear();Hannah.brewUI();}};
            if(Math.hypot(player.x-400,player.y-260)<48)return {label:'Talk to Hannah',run:catalog};
            if(Math.hypot(player.x-620,player.y-420)<55)return {label:'Research desk',run:()=>{held.clear();Hannah.notes();}};
            if(Math.hypot(player.x-620,player.y-205)<55)return {label:'Ingredient shelf',run:()=>{held.clear();Hannah.brewUI();}};
            return null;
        }
        if(Math.hypot(player.x-plan.activity[0],player.y-plan.activity[1])<38)return {label:'Shop challenge',run:()=>{held.clear();ActivityUI.open(shop);}};
        if(player.y>606&&Math.abs(player.x-400)<65)return {label:'Exit',run:()=>location.href=outside};
        const dist=([x,y,w,h])=>Math.hypot(Math.max(x-player.x,0,player.x-x-w),Math.max(y-player.y,0,player.y-y-h));
        if(dist(plan.counter)<30)return {label:hasShopping?'Checkout':'Speak to shopkeeper',run:catalog};
        const p=plots.find(p=>Math.hypot(player.x-p.x,player.y-p.y)<69);
        if(p)return {label:Gardening.action(p.id),run:()=>plotAction(p)};
        const fixtures=plan.fixtures.map((f,i)=>({f,i,d:dist(f.slice(1))})).filter(a=>a.d<32).sort((a,b)=>a.d-b.d);
        for(const {f,i} of fixtures){
            if(hasShopping&&Shopping.sections[shop][i])return {label:'Browse '+sectionLabel(f[0],i),run:()=>browse(i)};
            if(['boba','oven','workbench','books','study','luggage','cabinet','claw'].includes(f[0]))return {label:'Try '+sectionLabel(f[0],i)+' activity',run:()=>{held.clear();ActivityUI.open(shop);}};
        }
        return null;
    }
    $('basket').hidden=!hasShopping;$('basket').onclick=()=>basketPanel(false);
    $('errand').hidden=shop!=='Grocery';$('errand').onclick=errandCard;
    $('exit').onclick=()=>location.href=outside;$('tools').onclick=tools;$('bag').onclick=()=>{show('Bag');for(const [name,n] of Journal.inventory())paragraph(name+' × '+n);};
    $('action').onclick=()=>nearby()?.run();
    window.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]'))return;const k=map[e.key]||map[e.key.toLowerCase()];if(k){e.preventDefault();stand();held.add(k);}if(e.key.toLowerCase()==='e'&&!e.repeat)nearby()?.run();});
    window.addEventListener('keyup',e=>held.delete(map[e.key]||map[e.key.toLowerCase()]));window.addEventListener('blur',()=>held.clear());
    for(const b of document.querySelectorAll('[data-dir]')){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);stand();held.add(b.dataset.dir);};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>held.delete(b.dataset.dir);}
    function draw(){
        if(reconstructed){InteriorV5.ground(g,shop);InteriorV5.objects(g,shop,player.seated?player.y+25:player.y,false);}else ShopDecor.draw(shop,{rect,round,oval,text,pot,g});
        if(witch&&!reconstructed){
            // Copper brewing vessel, glass vials, wooden work surface.
            round(350,398,100,48,8,'#77566b');round(355,401,90,39,6,'#d9aeb1');
            oval(400,428,28,12,'#644e62');round(380,402,40,25,8,'#82647c');oval(400,402,23,9,'#59465a');oval(400,402,18,6,'#a5c8a4');
            for(let j=0;j<3;j++){oval(393+j*7,398-Math.sin(performance.now()/500+j)*4,2,2,'#f4e5b9');}
            for(const [x,c] of [[361,'#d591af'],[433,'#8fa6bb']]){round(x,410,9,16,3,c);rect(x+2,405,5,6,'#fff1d7');}
        }
        if(witch&&witchImage.complete&&witchImage.naturalWidth){g.imageSmoothingEnabled=false;g.drawImage(witchImage,376,100,Math.round(actorWidth),actorHeight);}
        if(nursery){for(const [i,p] of plots.entries()){const s=Gardening.state(p.id),info=Gardening.plants[s.seed],stage=Gardening.growth(s);oval(p.x,p.y+24,50,7,'#74563c20');
            round(p.x-48,p.y-24,96,48,7,'#a27a54');
            round(p.x-45,p.y-21,90,42,6,'#ddba8c');
            const soil=g.createLinearGradient(0,p.y-17,0,p.y+17);
            const wet=s.watered?.includes(Nature.civilDay());
            soil.addColorStop(0,wet?'#82634c':'#a88462');soil.addColorStop(1,wet?'#9b7c61':'#c8a47b');
            round(p.x-40,p.y-16,80,32,5,soil);
            for(let a=0;a<22;a++){const sx=p.x-35+(a*19+i*7)%70,sy=p.y-12+(a*11+i*3)%24;oval(sx,sy,1.5,1,a%3?'#9b79564d':'#e2c29a80');}
            for(let a=0;a<4;a++)round(p.x-35+a*20,p.y+9,12,2,1,'#96704e');
            for(const a of [-43,43]){oval(p.x+a,p.y-19,2,2,'#94704e');oval(p.x+a,p.y+19,2,2,'#94704e');}
            round(p.x-39,p.y+19,78,2,1,'#f3d5a5');if(s.dug&&!s.seed)oval(p.x,p.y,13,5,'#785538');if(info){if(stage===0)oval(p.x,p.y,5,3,'#705139');else plant(p.x,p.y,info.color,stage>=info.days?3:1);}}}



        if(player.seated){g.save();g.beginPath();g.rect(player.x-actorWidth,player.y-actorHeight,actorWidth*2,actorHeight);g.clip();PixelActors.draw(g,img,{...player,y:player.y+Math.round(actorHeight*.27),walking:false},performance.now(),actorWidth,actorHeight);g.restore();}else{oval(player.x,player.y,Math.round(13*actorHeight/54),5,'#5e755d55');PixelActors.draw(g,img,player,performance.now(),actorWidth,actorHeight);}g.save();g.translate(player.x,player.y);g.scale(actorHeight/54,actorHeight/54);g.translate(-player.x,-player.y);if(!player.seated&&Story.data.equipped==='Shovel'){rect(player.x+18,player.y-34,3,27,'#8e6345');round(player.x+13,player.y-10,12,10,3,'#8d9fa7');}if(!player.seated&&Story.data.equipped==='Watering Can'){round(player.x+15,player.y-24,17,12,4,'#7ca99d');rect(player.x+29,player.y-29,4,10,'#7ca99d');}g.restore();if(reconstructed)InteriorV5.objects(g,shop,player.seated?player.y+25:player.y,true);}
    let last=performance.now();function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;const px=player.x,py=player.y;if(!document.querySelector('dialog[open]')&&!player.seated){const dx=Number(held.has('right'))-Number(held.has('left')),dy=Number(held.has('down'))-Number(held.has('up')),v=145*dt/(Math.hypot(dx,dy)||1);if(!blocked(player.x+dx*v,player.y))player.x+=dx*v;if(!blocked(player.x,player.y+dy*v))player.y+=dy*v;}PixelActors.track(player,px,py);draw();updateTooltip();const target=nearby();$('action').hidden=!target;$('action').textContent=target?target.label+' · E':'';requestAnimationFrame(frame);}requestAnimationFrame(frame);
})();
