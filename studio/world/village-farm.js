// Community farm: uses the existing calendar, currency and inventory.
const VillageFarm = (() => {
    const animals=[{id:'hen',name:'Clover · Chicken',product:'Fresh Egg',feed:3},
                   {id:'sheep',name:'Bramble · Sheep',product:'Wool',feed:5}];
    const data=Nature.data.farm ||= {care:{}};
    data.care ||= {};
    const bag=Nature.data.bag;
    function near(p){const loc=CustomWorld.locations.find(l=>l.name==='Farm');return !!loc&&Math.hypot(p.x-loc.x,p.y-loc.y)<35;}
    function permitted(){return Story.data.finished&&!Climate.isPreview()&&!(typeof Developer!=='undefined'&&Developer.active);}
    function state(id,day=Nature.syncDate()){
        const c=data.care[id]||{};
        return {fed:c.fed===day,collected:c.collected===day};
    }
    function feed(id){
        const animal=animals.find(a=>a.id===id);if(!animal||!permitted())return 'Unavailable in preview or before the tour.';
        const day=Nature.syncDate();const c=data.care[id] ||= {};
        if(c.fed===day)return 'Already fed today.';
        if(Economy.data.coins<animal.feed)return 'Not enough coins for feed.';
        Economy.data.coins-=animal.feed;c.fed=day;Nature.save();return animal.name+' has been fed.';
    }
    function collect(id){
        const animal=animals.find(a=>a.id===id);if(!animal||!permitted())return 'Unavailable in preview or before the tour.';
        const day=Nature.syncDate();const c=data.care[id] ||= {};
        if(c.fed!==day)return 'Feed this animal first.';
        if(c.collected===day)return 'Already collected today.';
        c.collected=day;bag[animal.product]=(bag[animal.product]||0)+1;Nature.save();return 'Collected 1 × '+animal.product+'.';
    }
    let dialog;
    function open(){
        if(!dialog){dialog=document.createElement('dialog');dialog.id='communityFarmDialog';dialog.className='panel';dialog.style.cssText='max-width:440px;width:90vw;padding:22px;color:#594638;background:#fff5df;border:2px solid #b79a70;border-radius:16px';document.body.appendChild(dialog);}
        function render(message=''){
            dialog.replaceChildren();
            const h=document.createElement('h2');h.textContent='Community Farm';dialog.append(h);
            const p=document.createElement('p');p.textContent='Care for the village animals once per day. Coins: '+Economy.data.coins;dialog.append(p);
            if(!permitted()){const warning=document.createElement('p');warning.textContent='Return to live mode to care for animals.';dialog.append(warning);}
            for(const a of animals){
                const box=document.createElement('section');box.style.cssText='border-top:1px solid #d7c3a4;padding:12px 0';
                const title=document.createElement('strong');title.textContent=a.name;box.append(title);
                const status=state(a.id), desc=document.createElement('p');desc.textContent=status.collected?'Cared for today':status.fed?'Ready to collect':'Needs feed';box.append(desc);
                for(const [label,disabled,fn] of [[`Feed · ${a.feed} coins`,status.fed,()=>feed(a.id)],[`Collect ${a.product}`,!status.fed||status.collected,()=>collect(a.id)]]){
                    const b=document.createElement('button');b.textContent=label;b.disabled=disabled||!permitted();b.style.marginRight='8px';b.onclick=()=>render(fn());box.append(b);
                }dialog.append(box);
            }
            const feedback=document.createElement('p');feedback.setAttribute('aria-live','polite');feedback.textContent=message;dialog.append(feedback);
            const close=document.createElement('button');close.textContent='Close';close.onclick=()=>dialog.close();dialog.append(close);
        }
        render();if(!dialog.open)dialog.showModal();
    }
    return {near,state,feed,collect,open,animals};
})();
