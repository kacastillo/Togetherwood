// Shared village journal and inventory UI. Existing Bag handler keeps trial guards.
(() => {
    const get = id => document.getElementById(id);
    const tools = document.querySelector('.tools');
    const bag = get('bagDialog');
    if (!tools || !bag) return;
    const inWoods = location.pathname.includes('/woods/');
    let sort = 'obtained', filter = 'all';
    function el(tag, text, className) {
        const node = document.createElement(tag);
        if (text !== undefined) node.textContent = text;
        if (className) node.className = className;
        return node;
    }
    function renderBag() {
        const list = get('fruitBag');
        list.replaceChildren();
        const items = Journal.inventory(sort).filter(([name]) => filter === 'all' || (filter === 'sellable' ? Journal.sellable(name) : !Journal.sellable(name)));
        for (const [name, count] of items) {
            const row = el('li', undefined, 'journal-item');
            const detail = el('div');
            detail.append(el('strong',name),el('small',Journal.itemType(name)+(Journal.sellable(name)?' · '+Economy.price(name)+' coins each':'')));
            row.append(detail,el('strong','× '+count));
            list.append(row);
        }
        if (!items.length) list.append(el('li','No matching items yet.'));
    }
    bag.classList.add('journal-dialog');
    const options = el('div',undefined,'journal-filters');
    for (const [label, values, change] of [
        ['Sort', [['obtained','First obtained'],['alphabetical','A–Z'],['quantity','Quantity'],['sellable','Sellable first'],['category','Category']], value => sort=value],
        ['Filter', [['all','All items'],['sellable','Sellable'],['other','Other items']], value => filter=value]
    ]) {
        const field=el('label',label); const select=el('select');
        for(const [value,title] of values){const option=el('option',title);option.value=value;select.append(option);}
        select.onchange=()=>{change(select.value);renderBag();};field.append(select);options.append(field);
    }
    get('fruitBag').before(options);
    get('fruitBag').classList.add('journal-list');
    new MutationObserver(()=>{if(bag.open)renderBag();}).observe(bag,{attributes:true,attributeFilter:['open']});
    if(inWoods) return;
    const dialog=el('dialog',undefined,'journal-dialog');dialog.id='journalDialog';
    const title=el('h2'); const content=el('div');const form=el('form');form.method='dialog';form.append(el('button','Close'));
    dialog.append(title,content,form);document.body.append(dialog);
    let current='';
    function unread(){return Journal.letters.filter(letter=>!Journal.data.mail[letter.id]).length;}
    function updateBadge(){mail.textContent='✉ Mail'+(unread()?' · '+unread():'');}
    function renderMail(){
        content.replaceChildren();
        const intro=el('p','Letters from neighbors, event notices and the developers.');content.append(intro);
        for(const letter of Journal.letters){
            const card=el('details',undefined,'journal-letter');
            const summary=el('summary',(!Journal.data.mail[letter.id]?'● ':'')+letter.title);
            card.append(summary,el('small',letter.type+' · '+letter.from),el('p',letter.body));
            card.addEventListener('toggle',()=>{if(card.open&&!Journal.data.mail[letter.id]){Journal.read(letter.id);summary.textContent=letter.title;updateBadge();}});
            if(letter.id==='welcome'){const gift=el('button',Economy.data.gifts.welcome?'Gift claimed':'Claim 100 coins');gift.disabled=!!Economy.data.gifts.welcome;gift.onclick=()=>{if(Economy.gift(letter.id))renderMail();};card.append(gift);}
            content.append(card);
        }
    }
    let taskTab="Story";
    function renderTasks(){
        content.replaceChildren();
        const tabs=el('div',undefined,'journal-filters');
        for(const name of ['Story','Wishes','Tasks','Dailies']){const b=el('button',name);b.onclick=()=>{taskTab=name;renderTasks();};tabs.append(b);}content.append(tabs);
        if(taskTab==='Wishes') {
            content.append(el('h3','Community Wishes'),el('p','Rare woodland residents: '+Community.data.residents.length+'/'+Community.rareSlots()+' unlocked slots (5 maximum)'));
            if(!Community.data.residents.length)content.append(el('p','Meet the owl in Memory Forest after reaching two stars. More residents will be added later.'));
            if(Story.data.finished&&!Object.hasOwn(Community.data.wishes,'honey')){
                content.append(el('h3','Honey · The Perfect Dessert'),el('p','Help Honey develop a new signature pastry.'));
                const start=el('button','Begin wish');start.onclick=()=>{Community.start('honey');renderTasks();};content.append(start);
            }
            const active=[...Community.data.residents];if(Object.hasOwn(Community.data.wishes,'honey'))active.push({id:'honey'});
            for(const resident of active){
                const def=Community.definitions[resident.id];if(!def)continue;
                const index=Community.data.wishes[resident.id]||0;
                content.append(el('h3',def.title),el('p',index+'/'+def.stages.length+' chapters completed'));
                if(Community.data.completed[resident.id]){content.append(el('p',resident.id==='owl'?'Library opened!':'Honeycloud Pastry added to the restaurant menu!'));continue;}
                const step=def.stages[index];content.append(el('p',step.label));
                const button=el('button','Contribute');button.onclick=()=>{if(Community.advance(resident.id)){if(Community.data.completed[resident.id])location.reload();else renderTasks();}else{button.textContent='More materials or coins needed';}};content.append(button);
            }return;
        }
        if(taskTab==='Story'){const r=Story.rank();content.append(el('h3','Chapter 1 · A Place to Call Home'),el('p',Story.data.finished?'Village tour complete. '+(Nature.data.garden?.lesson?'Plant, water, harvest and sell your first crop.':'Visit the Nursery for your gardening tools and seeds.')+'':'Next stop: '+Story.stops[Story.data.step][0]),el('p','Tour progress: '+(Story.data.finished?Story.stops.length:Story.data.step)+'/'+Story.stops.length),el('p','Gardening: planted '+Math.min(1,Journal.data.totals.plant||0)+'/1 · watered '+Math.min(1,Journal.data.totals.water||0)+'/1 · harvested '+Math.min(1,Journal.data.totals.gardenHarvest||0)+'/1 · sold '+Math.min(1,Journal.data.totals.gardenSale||0)+'/1'),el('h3','Next star requirements'),el('p','Tour: '+(Story.data.finished?'Complete':'Incomplete')+' · Tasks '+r.tasks+'/5 · Daily rewards '+r.daily+'/3 · Tools '+Story.data.tools.length+'/2'));if(r.stars>=2)content.append(el('p','Further story chapters are coming soon.'));return;}
        for(const [heading,items,counts] of [['Important tasks',Journal.tasks,Journal.data.totals],['Daily tasks',Journal.dailies,Journal.day()]]){
            if((taskTab==='Tasks')!==(heading==='Important tasks'))continue;
            content.append(el('h3',heading));
            if(heading==='Daily tasks')content.append(el('p','Available through 11:59 PM local time; reset at midnight.'));
            for(const task of items){const count=Math.min(task.target,counts[task.key]||0);const row=el('div',undefined,'journal-item');const detail=el('div');detail.append(el('strong',task.title));const bar=el('progress');bar.max=task.target;bar.value=count;detail.append(bar);row.append(detail,el('strong',count===task.target?'✓ Done':count+'/'+task.target));if(count===task.target){const daily=heading==='Daily tasks';const reward=el('button',Economy.claimed(task,daily)?'Claimed':'Claim '+(daily?25:75)+' coins');reward.disabled=Economy.claimed(task,daily);reward.onclick=()=>{Economy.claim(task,daily);renderTasks();};row.append(reward);}content.append(row);}
        }
    }
    function open(kind){
        window.dispatchEvent(new Event('blur')); current=kind;title.textContent=kind;content.replaceChildren();
        if(kind==='Mailbox')renderMail();else if(kind==='Tasks & dailies')renderTasks();else content.append(el('p','Coming soon · TBA'));
        if(!dialog.open)dialog.showModal();
    }
    const dock=el('nav',undefined,'journal-dock');dock.setAttribute('aria-label','Village journal');
    const mail=el('button','✉ Mail');mail.onclick=()=>open('Mailbox');dock.append(mail);
    const events=el('button','☆ Events');events.onclick=()=>open('Events');dock.append(events);
    const friends=el('button','♧');friends.title='Friends · Coming soon';friends.setAttribute('aria-label','Friends · Coming soon');friends.onclick=()=>open('Friends');dock.append(friends);
    const tasks=el('button','✓ Tasks');tasks.onclick=()=>open('Tasks & dailies');dock.append(tasks);
    document.querySelector('.game').append(dock);updateBadge();
    window.addEventListener('togetherwood-mailbox',()=>open('Mailbox'));
    let date=Nature.civilDay();setInterval(()=>{const next=Nature.civilDay();if(next!==date){date=next;Journal.day();Nature.save();if(dialog.open&&current==='Tasks & dailies')renderTasks();}},1000);
})();
