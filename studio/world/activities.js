// Shared shop activity rewards. Daily successful claims are limited per shop.
const Activities = (() => {
    const fertilizers = {'Sprout Mix':6, 'Bloom Boost':12, 'Stardust Compost':24};
    const games = {
        Nursery: [
            {id:'mole', title:'Mole Patrol', seconds:20, target:12, excellent:18},
            {id:'petal', title:'Petal Match', seconds:45, target:30, excellent:48},
            {id:'water', title:'Thirsty Sprouts', seconds:30, target:12, excellent:18}
        ]
    };
    const data = Nature.data.activities ||= {};
    function count(shop, day=Nature.civilDay()) { return data[shop]?.day===day ? data[shop].count : 0; }
    function choose(shop) { const list=games[shop]||[]; return list[Math.floor(Math.random()*list.length)]; }
    function reward(shop, game, score, startedDay, practice=false) {
        if (practice || Developer.active || startedDay!==Nature.civilDay() || !games[shop]?.includes(game) || score<game.target || count(shop)>=3) return null;
        const item=score>=game.excellent ? (Math.random()<.15?'Stardust Compost':'Bloom Boost') : 'Sprout Mix';
        data[shop]={day:startedDay,count:count(shop)+1};
        Nature.data.bag[item]=(Nature.data.bag[item]||0)+1;
        Journal.record('activity'); Nature.save(); return item;
    }
    return {fertilizers,games,count,choose,reward};
})();
