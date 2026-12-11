// Saved community development, separate from the character artwork and roster.
const Community = (() => {
    const data = Nature.data.community ||= { residents: [], completed: {}, wishes: {} };
    data.residents ||= []; data.completed ||= {}; data.wishes ||= {};
    const rareCapacity = 5, totalCapacity = 15;
    // Until the dynamic roster is implemented the original eight standard residents remain.
    const standardCount = () => Array.isArray(Nature.data.standardResidents) ? Nature.data.standardResidents.length : 8;
    const full = () => standardCount() + data.residents.length >= totalCapacity;
    const rareSlots = () => [0,0,1,2,3,5][Math.min(5,Math.max(1,Story.rank().chapter))];
    const plots = [
        { id: 'library', x: 815, y: 735, garden: 'Storybook Garden' },
        { id: 'north', x: 430, y: 735, garden: 'Moonflower Garden' },
        { id: 'east', x: 1820, y: 790, garden: 'Butterfly Garden' },
        { id: 'west', x: 350, y: 940, garden: 'Magnolia Grove' },
        { id: 'south', x: 650, y: 1750, garden: 'Blossom Grove' },
        { id: 'orchard', x: 1500, y: 1840, garden: 'Golden Orchard' }
    ];
    const definitions = {
        owl: { title: 'The Keeper of Forgotten Stories', plot: 'library', shop: 'Library', stages: [
            { label: 'Recover a Memory Fragment', item: 'Memory Fragment', count: 1 },
            { label: 'Bring three Woodland Tokens for the archives', item: 'Woodland Token', count: 3 },
            { label: 'Contribute 150 coins toward the library', coins: 150 }
        ] },
        honey: { title: 'The Perfect Dessert', stages: [
            { label: 'Bring Honey two jars of honey', item: 'Honey', count: 2 },
            { label: 'Bring three ripe fruits for the recipe', fruit: 3 },
            { label: 'Contribute 50 coins for the first batch', coins: 50 }
        ] }
    };
    function state(plot) {
        const owner = data.residents.find(r => r.plot === plot.id);
        if (owner && data.completed[owner.id]) return 'built';
        if (owner) return 'reserved';
        return full() ? 'garden' : 'empty';
    }
    function available(shop) { return shop !== 'Library' || !!data.completed.owl; }
    function invite(id) {
        const def = definitions[id];
        if (id==='owl' && !Nature.data.research?.memory) return false;
        if (!def?.plot || Developer.active || !Nature.data.story?.finished || Story.rank().chapter<2 || data.residents.length>=rareSlots() || full() || data.residents.some(r=>r.id===id || r.plot===def.plot)) return false;
        data.residents.push({id,plot:def.plot}); data.wishes[id]=0; Nature.save(); return true;
    }
    function start(id) {
        if (id!=='honey' || Developer.active || !Nature.data.story?.finished || Object.hasOwn(data.wishes,id)) return false;
        data.wishes[id]=0;Nature.save();return true;
    }
    function advance(id) {
        if (Developer.active || !(data.residents.some(r=>r.id===id)||(id==='honey'&&Object.hasOwn(data.wishes,id))) || data.completed[id]) return false;
        const def=definitions[id], index=data.wishes[id]||0, step=def?.stages[index];
        if (!step) return false;
        if (step.item && (Nature.data.bag[step.item]||0)<step.count) return false;
        if (step.coins && Economy.data.coins<step.coins) return false;
        const fruits=Object.entries(Nature.data.bag).filter(([name,count])=>count>0&&Economy.type(name)==='Fruit');
        if(step.fruit && fruits.reduce((n,[,count])=>n+count,0)<step.fruit)return false;
        if(step.fruit){let remaining=step.fruit;for(const [name,count] of fruits){const take=Math.min(count,remaining);Nature.data.bag[name]-=take;remaining-=take;if(!remaining)break;}}
        if (step.item) Nature.data.bag[step.item]-=step.count;
        if (step.coins) Economy.data.coins-=step.coins;
        data.wishes[id]=index+1;
        if (index+1===def.stages.length) data.completed[id]=true;
        Nature.save(); return true;
    }
    return {data,plots,definitions,state,available,invite,start,advance,rareCapacity,totalCapacity,standardCount,rareSlots,full};
})();
