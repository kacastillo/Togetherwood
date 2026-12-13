// Living village: deterministic local schedules and persistent collaborative errands.
const Neighbors = (() => {
    const data = Nature.data.neighbors ||= { requests: {}, completed: {}, visits: {} };
    data.requests ||= {}; data.completed ||= {}; data.visits ||= {};
    const profiles = {
        Maple: { stops: ['Garden','Nursery','Town Plaza'], lists: [['Carrot Bundle','Garden Greens'],['Milk','Eggs']] },
        Oliver: { stops: ['Town Plaza','Hotel','Garden'], lists: [['Berry Tea','Bread'],['Apple Juice','Cheese']] },
        Mochi: { stops: ['Grocery','Restaurant','Town Plaza'], lists: [['Milk','Sugar'],['Yogurt','Apple Juice']] },
        Finn: { stops: ['Deep Woods','Campground','Hotel'], lists: [['Bread','Cheese'],['Fruit Basket','Apple Juice']] },
        Honey: { stops: ['Grocery','Restaurant','Town Plaza'], lists: [['Flour','Butter'],['Eggs','Sugar']] },
        Willow: { stops: ['Garden','Town Plaza','Nursery'], lists: [['Berry Tea','Garden Greens'],['Honey Toast','Milk']] },
        Poppy: { stops: ['Farm','Grocery','Garden'], lists: [['Carrot Bundle','Eggs'],['Bread','Butter']] },
        Luna: { stops: ['Nursery','Garden','Campground'], lists: [['Yogurt','Sugar'],['Milk','Berry Tea']] }
    };
    function destination(name, climate) {
        const p = profiles[name];
        if (!p) return null;
        if (climate.weather === 'Storm' || climate.weather === 'Snow' || climate.minute < 420 || climate.minute >= 1260) return `${name}'s House`;
        return p.stops[climate.minute < 720 ? 0 : climate.minute < 1020 ? 1 : 2];
    }
    function offer(name, day = Nature.civilDay()) {
        const p = profiles[name];
        if (!p) return null;
        const items = p.lists[((day % p.lists.length) + p.lists.length + Object.keys(profiles).indexOf(name)) % p.lists.length];
        const required = Object.fromEntries(items.map(item => [item, 1]));
        const cost = items.reduce((sum,item) => sum + Economy.shops.Grocery.goods.find(g=>g[0]===item)[1],0);
        return { name, day, required, reward: cost + 15 };
    }
    function allowed() { return Story.data.finished && !Developer.active && !Climate.isPreview(); }
    function active() { return Object.values(data.requests); }
    function accept(name, day = Nature.civilDay()) {
        if (!allowed() || day !== Nature.civilDay() || data.requests[name] || data.completed[name] === day || (name === 'Maple' && Errands.data.stage !== 'complete')) return false;
        const request = offer(name,day);
        if (!request) return false;
        data.requests[name] = request;
        Nature.save(); return true;
    }
    function ready(name) {
        const request = data.requests[name];
        return !!request && Object.entries(request.required).every(([item,n]) => (Nature.data.bag[item]||0)>=n);
    }
    function deliver(name) {
        if (!allowed() || !ready(name)) return false;
        const request = data.requests[name];
        for (const [item,n] of Object.entries(request.required)) Nature.data.bag[item]-=n;
        Economy.data.coins += request.reward;
        delete data.requests[name]; data.completed[name]=Nature.civilDay();
        data.visits[name]=(data.visits[name]||0)+1;
        Nature.save(); return true;
    }
    function shoppingList() {
        const list = {};
        if (Errands.data.stage === 'active') Object.assign(list,Errands.required);
        for (const request of active()) for (const [item,n] of Object.entries(request.required)) list[item]=(list[item]||0)+n;
        return list;
    }
    function greeting(name, climate) {
        const weather = {Snow:'The snow is settling on the rooftops. I’m keeping close to home.',Storm:'The wind is fierce today. I’m staying near home.',Rain:'The rain makes the garden smell wonderful.',Heat:'Remember to rest somewhere cool today.',Wind:'Listen to the leaves today.',Clear:'It’s a lovely day for a walk.'};
        return `${weather[climate.weather]||weather.Clear} ${destination(name,climate)==="Town Plaza"?'I’m meeting friends at the plaza.':'I’m spending time near '+destination(name,climate)+'.'}`;
    }
    function talk(name) {
        const d=document.createElement('dialog'); d.className='finn-dialog resident-dialog';
        let content=d;
        function portraitSource() {
            if (name === 'Finn') return 'assets/characters/finn/portrait.png';
            if (name === 'Hannah') return 'assets/characters/hannah/portrait.png?v=0125';
            if (name === 'Iris') return 'assets/characters/iris/portrait.png';
            const profile = typeof getResidentProfile === 'function' ? getResidentProfile(name) : normalizeAtelierProfile({ ...defaults, name });
            const svg = renderAvatar({ ...profile, expression: 'Happy' }, 'face').replace('<svg ', '<svg width="760" height="680" ');
            return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
        }
        function add(tag,value) { const el=document.createElement(tag);el.textContent=value;content.append(el);return el; }
        function button(label,fn,disabled=false) { const b=add('button',label);b.disabled=disabled;b.onclick=fn;return b; }
        function render(message='') {
            d.replaceChildren();
            const portrait=document.createElement('div');portrait.className='finn-portrait';portrait.setAttribute('aria-hidden','true');
            const img=document.createElement('img');img.src=portraitSource();img.alt='';portrait.append(img);d.append(portrait);
            content=document.createElement('section');content.className='finn-message';d.append(content);
            add('h2',name);add('p',greeting(name,Climate.current()));
            if(message)add('p',message);
            if(name==='Maple' && Errands.data.stage!=='complete')button('Baking errand',()=>{d.close();Errands.talk();});
            else if(data.requests[name]) {
                const r=data.requests[name];add('p','Shopping request · '+r.reward+' coins');
                for(const [item,n] of Object.entries(r.required))add('p',`${item}: ${Math.min(n,Nature.data.bag[item]||0)}/${n}`);
                button('Deliver groceries',()=>render(deliver(name)?'Thank you! We can put these to use today.':'Unable to deliver.'),!ready(name)||!allowed());
            } else if(data.completed[name]===Nature.civilDay())add('p','Thank you for helping today.');
            else {const r=offer(name);add('p','Could you pick up '+Object.keys(r.required).join(' and ')+'? I’ll give you '+r.reward+' coins.');button('Accept request',()=>{accept(name);render();},!allowed());}
            if(name==='Willow')button('Practice melody',()=>{d.close();Melodies.open('willow');});
            const id=name.toLowerCase();
            if(Community.standardWishes.includes(id)&&!Object.hasOwn(Community.data.wishes,id))button('Discuss your wish',()=>{Community.start(id);render('The wish is in your Journal.');},!allowed());
            button('Close',()=>d.close());
            const actions=document.createElement('div');actions.className='conversation-actions';
            for(const b of content.querySelectorAll(':scope > button'))actions.append(b);
            content.append(actions);
        }
        d.onclose=()=>d.remove();document.body.append(d);render();d.showModal();
    }
    return {data,profiles,destination,offer,active,accept,ready,deliver,shoppingList,greeting,talk};
})();
