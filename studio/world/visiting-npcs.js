// Permanent character art and rotating specialty village visitors.
const VillageGuests = (() => {
    const permanent = new Set(['Maple','Oliver','Mochi','Honey','Willow','Poppy','Luna']);
    const visitors = [
        {
            name:'Silk',
            role:'Style Merchant',
            species:'Rabbit',
            hair:'Braids',
            color:'#b07e84',
            cloth:'#8e6b7d',
            intro:'I bring one-of-a-kind outfits and accessories for villagers who want to stand out.',
            goods:[['Traveler Scarf',120],['Star Clip',95],['Petal Satchel',165]]
        },
        {
            name:'Pomelo',
            role:'Fruit Merchant',
            species:'Fox',
            hair:'Side part',
            color:'#9c684c',
            cloth:'#6a855d',
            intro:'My cart is filled with rare fruits and saplings from distant orchards.',
            goods:[['Lychee Sapling',145],['Persimmon Sapling',155],['Starfruit Basket',110]]
        },
        {
            name:'Quill',
            role:'Story Collector',
            species:'Human',
            hair:'Long waves',
            color:'#6a617b',
            cloth:'#7b8fb2',
            intro:'I travel from village to village collecting stories, memories, and little moments worth keeping.',
            storyLine:'Tell me something lovely about Togetherwood, and I will add it to my journal.'
        },
        {
            name:'Rune',
            role:'Curio Merchant',
            species:'Cat',
            hair:'Bob',
            color:'#8f7463',
            cloth:'#8a7a58',
            intro:'I trade in curious little charms and keepsakes you will not find in ordinary shops.',
            goods:[['Moon Charm',135],['Lantern Brooch',115],['Pocket Keepsake',145]]
        }
    ];
    const mod = (x,n) => ((x%n)+n)%n;
    const data = Nature.data.visitingNPCs ||= {day:null,purchases:{},met:{},stories:{}};
    data.purchases ||= {};
    data.met ||= {};
    data.stories ||= {};

    function destinationFor(visitor, minute) {
        if (visitor.role === 'Style Merchant') return minute < 960 ? 'Town Plaza' : 'Hotel';
        if (visitor.role === 'Fruit Merchant') return minute < 960 ? 'Garden' : 'Campground';
        if (visitor.role === 'Story Collector') return minute < 720 ? 'Hotel' : minute < 1020 ? 'Town Plaza' : 'Campground';
        return minute < 960 ? 'Town Plaza' : 'Campground';
    }

    function schedule(day, minute, weather) {
        if (!Number.isFinite(day) || !Number.isFinite(minute) || weather === 'Storm') return [];
        if (minute < 540 || minute >= 1140) return [];
        const visitor = visitors[mod(day, visitors.length)];
        return [{...visitor, destination: destinationFor(visitor, minute)}];
    }

    function current() {
        const c = Climate.current();
        return Story.data.finished ? schedule(Nature.civilDay(), c.minute, c.weather) : [];
    }

    function allowed() { return Story.data.finished && !Developer.active && !Climate.isPreview(); }

    function used(name,item,day=Nature.civilDay()) {
        return data.day === day ? (data.purchases[name]?.[item] || 0) : 0;
    }

    function resetDay(day) {
        if (data.day !== day) {
            data.day = day;
            data.purchases = {};
        }
    }

    function buy(name,item) {
        const guest = current().find(g => g.name === name && g.goods);
        const listing = guest?.goods.find(g => g[0] === item);
        const day = Nature.civilDay();
        if (!allowed() || !listing || used(name,item,day) >= 2 || !Number.isFinite(Economy.data.coins) || Economy.data.coins < listing[1]) return false;
        resetDay(day);
        const stock = data.purchases[name] ||= {};
        stock[item] = (stock[item] || 0) + 1;
        Economy.data.coins -= listing[1];
        Nature.data.bag[item] = (Nature.data.bag[item] || 0) + 1;
        Nature.save();
        return true;
    }

    function shareStory(name) {
        const guest = current().find(g => g.name === name && g.role === 'Story Collector');
        const day = Nature.civilDay();
        if (!allowed() || !guest || data.stories[name] === day) return false;
        data.stories[name] = day;
        Nature.data.bag['Story Page'] = (Nature.data.bag['Story Page'] || 0) + 1;
        Nature.save();
        return true;
    }

    function residentSheet(name,profile) {
        if(!permanent.has(name)) return PixelActors.sheet(profile);
        const image=new Image();
        image.src='assets/characters/permanent/'+name.toLowerCase()+'-walk.png';
        return image;
    }

    function profile(g) {
        return normalizeAtelierProfile({...defaults,name:g.name,species:g.species,hair:g.hair,customHair:g.color,customCloth:g.cloth,topColor:g.cloth,lowerColor:'#695b52',accessory:'Satchel'});
    }

    function sync(actors,locations,blocked,player) {
        const desired=current();
        const names=new Set(desired.map(g=>g.name));
        for(let i=actors.length-1;i>=0;i--) if(actors[i].guest && !names.has(actors[i].name)) actors.splice(i,1);
        for(const g of desired){
            let a=actors.find(a=>a.guest&&a.name===g.name);
            if(a){ a.guest=g; continue; }
            const p=locations.find(l=>l.name===g.destination);
            if(!p) continue;
            let pos=null;
            for(let r=20;r<=100&&!pos;r+=8) for(let i=0;i<16;i++){
                const angle=i*Math.PI/8, x=p.x+Math.cos(angle)*r, y=p.y+Math.sin(angle)*r;
                if(!blocked(x,y) && [player,...actors].every(o=>Math.hypot(o.x-x,o.y-y)>18)){ pos={x,y}; break; }
            }
            if(!pos) continue;
            const pr=profile(g);
            actors.push({...pos,name:g.name,guest:g,profile:pr,img:PixelActors.sheet(pr),baseX:pos.x,baseY:pos.y,facing:0});
        }
    }

    function talk(actor) {
        const guest=current().find(g=>g.name===actor.name);
        if(!guest) return;
        const d=document.createElement('dialog');
        d.className='finn-dialog resident-dialog';
        function render(message=''){
            d.replaceChildren();
            const section=document.createElement('section');
            section.className='finn-message';
            d.append(section);
            const add=(tag,txt)=>{ const el=document.createElement(tag); el.textContent=txt; section.append(el); return el; };
            const button=(txt,fn,disabled=false)=>{ const b=add('button',txt); b.type='button'; b.disabled=disabled; b.onclick=fn; };
            add('h2',guest.name);
            add('p',guest.role+' · Visiting '+guest.destination);
            add('p',guest.intro || guest.storyLine || '');
            if(message) add('p',message);
            if(guest.goods){
                add('p','Your coins: '+Economy.data.coins);
                for(const [item,price] of guest.goods){
                    const left = 2 - used(guest.name,item);
                    button(`${item} · ${price} coins · ${left} left`,()=>render(buy(guest.name,item)?'Thank you for your purchase!':'Purchase unavailable.'),!allowed()||left<=0||Economy.data.coins<price);
                }
            } else if(guest.role === 'Story Collector') {
                add('p',guest.storyLine);
                const alreadyShared = data.stories[guest.name] === Nature.civilDay();
                if (allowed() && !alreadyShared) button('Share a village story',()=>render(shareStory(guest.name)?'What a lovely story. Please take this Story Page in return.':'I have already recorded one story for today.'),false);
                else if (alreadyShared) add('p','You already shared a story with me today.');
            } else if(allowed() && data.met[guest.name]!==Nature.civilDay()) {
                button('Welcome to Togetherwood!',()=>{ if(allowed()&&current().some(g=>g.name===guest.name)&&data.met[guest.name]!==Nature.civilDay()){ data.met[guest.name]=Nature.civilDay(); Nature.save(); } render('Thank you for the warm welcome. I hope to visit again!'); });
            } else if(data.met[guest.name]===Nature.civilDay()) add('p','It was lovely meeting you today.');
            button('Close',()=>d.close());
        }
        d.addEventListener('close',()=>d.remove(),{once:true});
        document.body.append(d);
        render();
        d.showModal();
    }

    return {schedule,current,sync,buy,used,shareStory,talk,residentSheet};
})();
