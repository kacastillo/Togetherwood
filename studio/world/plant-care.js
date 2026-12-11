// Shared plant care dialog for both greenhouse and community garden.
const PlantCare = (() => {
    function open(id, notify) {
        const p=Gardening.state(id), info=Gardening.plants[p.seed];
        if (!info || document.querySelector('dialog[open]')) return;
        const d=document.createElement('dialog'); d.className='plant-care';
        const h=document.createElement('h2'); h.textContent=info.crop; d.append(h);
        const status=document.createElement('p'); d.append(status);
        const options=document.createElement('div'); options.style.display='grid'; options.style.gap='8px'; d.append(options);
        function button(label,fn,disabled=false){const b=document.createElement('button');b.textContent=label;b.disabled=disabled;b.onclick=fn;options.append(b);}
        function refresh(){
            options.replaceChildren();
            const remaining=Math.max(0,Math.ceil((info.days-Gardening.growth(p))*24));
            status.textContent=`Growth credit remaining: ${remaining} hours · Fertilizer ${p.boostUses||0}/3 · ${p.watered.includes(Nature.civilDay())?'Watered today':'Not manually watered today'}`;
            if(!remaining) button('Harvest',()=>{const crop=Gardening.harvest(id);d.close();notify(crop?'Harvested '+crop+'!':'Unable to harvest.');});
            else {
                button('Water plant',()=>{notify(Gardening.water(id)?'Watered for today!':'Equip watering can, or check if already watered.');refresh();});
                for(const [item,hours] of Object.entries(Activities.fertilizers)) button(`${item} ×${Nature.data.bag[item]||0} · +${hours}h growth`,()=>{notify(Gardening.fertilize(id,item)?'Fertilizer applied!':'Unable to apply fertilizer.');refresh();},!(Nature.data.bag[item]>0)||!p.watered.length||(p.boostUses||0)>=3);
            }
            button('Close',()=>d.close());
        }
        d.onclose=()=>d.remove();document.body.append(d);refresh();d.showModal();
    }
    return {open};
})();
