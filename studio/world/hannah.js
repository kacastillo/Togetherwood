// Hannah's persistent research and brewing services. Field samples are never spent.
const Hannah = (() => {
    const data = Nature.data.hannah ||= { completed: false };
    data.brewed ||= {};
    const samples = ['Waxroot Field Sample', 'Quietflower Field Sample'];
    const recipes = {
        sprout: { name: 'Sprout Mix', ingredients: {'Mint':1,'Fern Frond':1}, count:2 },
        bloom: { name: 'Bloom Boost', ingredients: {'Honey':1,'Lavender':1}, count:2 },
        stardust: { name: 'Stardust Compost', ingredients: {'Beeswax':1,'Blossom Flower':1,'Whisper Petal':1}, count:1 }
    };
    const live = () => Story.data.finished && !Developer.active && !Climate.isPreview();
    const owns = items => Object.entries(items).every(([name,n]) => (Nature.data.bag[name] || 0) >= n);
    const ready = () => samples.every(name => (Nature.data.bag[name] || 0) > 0);
    function claim() {
        if (!live() || data.completed || !ready()) return false;
        data.completed = true;
        Nature.data.bag['Bloom Boost'] = (Nature.data.bag['Bloom Boost'] || 0) + 2;
        Nature.save(); return true;
    }
    function brew(id) {
        const recipe = Object.hasOwn(recipes,id) ? recipes[id] : null;
        if (!live() || !recipe || !data.completed || !owns(recipe.ingredients)) return false;
        for (const [name,n] of Object.entries(recipe.ingredients)) Nature.data.bag[name] -= n;
        Nature.data.bag[recipe.name] = (Nature.data.bag[recipe.name] || 0) + recipe.count;
        data.brewed[id] = (data.brewed[id] || 0) + 1;
        Nature.save(); return true;
    }
    function element(parent,tag,value) { const e=document.createElement(tag);e.textContent=value;parent.append(e);return e; }
    function button(parent,label,fn,disabled=false){const b=element(parent,'button',label);b.type='button';b.disabled=disabled;b.onclick=fn;return b;}
    function modal(title){const d=document.createElement('dialog');d.className='witch-workshop';d.setAttribute('aria-label',title);document.body.append(d);d.onclose=()=>d.remove();return d;}
    function notes(){const d=modal('Hannah’s field notebook');element(d,'h2','Field notebook');element(d,'p',data.completed?'Study completed. Your field samples are still in your bag.':'Explore Waxroot Grotto and Quietflower Courtyard. Complete their habitat experiments to obtain field samples.');for(const sample of samples)element(d,'p',`${Nature.data.bag[sample]>0?'✓':'○'} ${sample}`);element(d,'p','Water plants before applying the fertilizers you brew.');button(d,'Close',()=>d.close());d.showModal();}
    function brewUI(){const d=modal('Brewing table');function render(message=''){d.replaceChildren();element(d,'h2','Botanical brewing table');element(d,'p',data.completed?'Choose a recipe. Ingredients are consumed only when you brew successfully.':'Complete Hannah’s field sample study to unlock brewing.');if(message)element(d,'p',message).setAttribute('role','status');for(const [id,recipe] of Object.entries(recipes)){const section=element(d,'section','');element(section,'h3',`${recipe.name} ×${recipe.count}`);for(const [name,n] of Object.entries(recipe.ingredients))element(section,'p',`${name}: ${Nature.data.bag[name]||0}/${n}`);button(section,'Brew',()=>{if(brew(id))render(`Brewed ${recipe.count} × ${recipe.name}.`);},!live()||!data.completed||!owns(recipe.ingredients));}button(d,'Close',()=>d.close());}render();d.showModal();}
    function talk(base='') {
        const d=document.createElement('dialog');d.className='finn-dialog hannah-dialog';d.setAttribute('aria-label','Conversation with Hannah');
        const portrait=element(d,'div','');portrait.className='finn-portrait hannah-portrait';const img=document.createElement('img');img.src=base+'assets/characters/hannah/portrait.png?v=0125';img.alt='';portrait.append(img);
        const content=element(d,'section','');content.className='finn-message';
        let page=0;
        function render(){content.replaceChildren();element(content,'h2','Hannah · Local witch');const body=element(content,'div','');body.className='hannah-copy';const footer=element(content,'div','');footer.className='hannah-actions';
            if(data.completed){element(body,'p','Your observations helped me understand the woodland blooms. Try a botanical mixture at my brewing table.');button(footer,'Brewing recipes',()=>{d.close();brewUI();});}
            else if(page===0){element(body,'p','Magic begins with noticing small things. Bring your field notes from Waxroot Grotto and Quietflower Courtyard.');button(footer,'Next ▾',()=>{page=1;render();});}
            else {element(body,'p','We can study them together without taking your samples.');for(const name of samples)element(body,'p',`${Nature.data.bag[name]>0?'✓':'○'} ${name}`);button(footer,'Study · +2 Bloom Boost',()=>{if(claim())render();},!ready()||!live());button(footer,'Back',()=>{page=0;render();});}
            button(footer,'Close',()=>d.close());
        }
        d.onclose=()=>d.remove();document.body.append(d);render();d.showModal();
    }
    return {data,recipes,ready,claim,brew,talk,brewUI,notes};
})();
