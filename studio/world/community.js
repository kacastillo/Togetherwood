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
        { id: 'west', x: 230, y: 940, garden: 'Magnolia Grove' },
        { id: 'south', x: 650, y: 1750, garden: 'Blossom Grove' },
        { id: 'orchard', x: 1500, y: 1840, garden: 'Golden Orchard' }
    ];
    const definitions = {
        owl: { title: 'The Keeper of Forgotten Stories', plot: 'library', shop: 'Library', stages: [
            { label: 'Recover a Memory Fragment', item: 'Memory Fragment', count: 1 },
            { label: 'Bring three Woodland Tokens for the archives', item: 'Woodland Token', count: 3 },
            { label: 'Contribute 150 coins toward the library', coins: 150 },
            { label: 'Learn the reading-room refrain in Memory Forest', melody: 'memory' }
        ] },
        honey: { title: 'The Perfect Dessert', stages: [
            { label: 'Bring Honey two jars of honey', item: 'Honey', count: 2 },
            { label: 'Bring three ripe fruits for the recipe', fruit: 3 },
            { label: 'Contribute 50 coins for the first batch', coins: 50 },
            { label: 'Learn Willow’s welcome melody for the tasting celebration', melody: 'willow' }
        ] }
    };
    definitions.maple = { title: 'A Garden for Everyone', outcome: 'Pollinator seed selection unlocked at the nursery.', stages: [
        { label: 'Complete two recurring errands for Maple', neighbor: 'Maple', visits: 2 },
        { label: 'Study the Waxroot Grotto field sample (kept in bag)', sample: 'Waxroot Field Sample' },
        { label: 'Contribute two Blossom Flowers', item: 'Blossom Flower', count: 2 }
    ] };
    definitions.mochi = { title: 'A Cup for Every Season', outcome: 'Driftseed Tea added to the restaurant menu.', stages: [
        { label: 'Complete two recurring errands for Mochi', neighbor: 'Mochi', visits: 2 },
        { label: 'Study the Driftseed Terrace field sample (kept in bag)', sample: 'Driftseed Field Sample' },
        { label: 'Bring two jars of honey', item: 'Honey', count: 2 }
    ] };
    const standardWishes = ['honey','maple','mochi'];
    function state(plot) {
        const owner = data.residents.find(r => r.plot === plot.id);
        if (owner && data.completed[owner.id]) return 'built';
        if (owner) return 'reserved';
        return full() ? 'garden' : 'empty';
    }
    function available(shop) { return !!Nature.demo || shop !== 'Library' || !!data.completed.owl; }
    function invite(id) {
        const def = definitions[id];
        if (id==='owl' && !Nature.data.research?.memory) return false;
        if (!def?.plot || Developer.active || !Nature.data.story?.finished || Story.rank().chapter<2 || data.residents.length>=rareSlots() || full() || data.residents.some(r=>r.id===id || r.plot===def.plot)) return false;
        data.residents.push({id,plot:def.plot}); data.wishes[id]=0; Nature.save(); return true;
    }
    function start(id) {
        if (!standardWishes.includes(id) || Developer.active || !Nature.data.story?.finished || Object.hasOwn(data.wishes,id)) return false;
        data.wishes[id]=0;Nature.save();return true;
    }
    function advance(id) {
        if (Developer.active || !(data.residents.some(r=>r.id===id)||(standardWishes.includes(id)&&Object.hasOwn(data.wishes,id))) || data.completed[id]) return false;
        const def=definitions[id], index=data.wishes[id]||0, step=def?.stages[index];
        if (!step) return false;
        if (step.sample && !(Nature.data.bag[step.sample]>0)) return false;
        if (step.neighbor && (Nature.data.neighbors?.visits?.[step.neighbor]||0)<step.visits) return false;
        if (step.melody && !Nature.data.melodies?.[step.melody]) return false;
        if (step.item && (Nature.data.bag[step.item]||0)<step.count) return false;
        if (step.coins && Economy.data.coins<step.coins) return false;
        const fruits=Object.entries(Nature.data.bag).filter(([name,count])=>count>0&&Economy.type(name)==='Fruit');
        if(step.fruit && fruits.reduce((n,[,count])=>n+count,0)<step.fruit)return false;
        if(step.fruit){let remaining=step.fruit;for(const [name,count] of fruits){const take=Math.min(count,remaining);Nature.data.bag[name]-=take;remaining-=take;if(!remaining)break;}}
        if (step.item) Nature.data.bag[step.item]-=step.count;
        if (step.coins) Economy.data.coins-=step.coins;
        data.wishes[id]=index+1;
        if (index+1===def.stages.length) { data.completed[id]=true; (data.celebrations ||= {})[id]=false; }
        Nature.save(); return true;
    }
    function pendingCelebrations() {
        return Object.keys(data.celebrations||{}).filter(id=>data.completed[id] && data.celebrations[id]===false);
    }
    function celebrate(id) {
        if(Developer.active || !pendingCelebrations().includes(id)) return false;
        data.celebrations[id]=true; Nature.save(); return true;
    }
    return {pendingCelebrations,celebrate,data,plots,definitions,state,available,invite,start,advance,standardWishes,rareCapacity,totalCapacity,standardCount,rareSlots,full};
})();
