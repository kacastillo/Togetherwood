// Permanent garden plots. Growth uses local calendar days, not time spent online.
const Gardening = (() => {
    const data = Nature.data.garden ||= { plots: {}, lesson: false };
    data.plots ||= {};
    const plants = {
        'Blossom Seeds': { crop: 'Blossom Flower', color: '#e7a0bd', days: 3, price: 24 },
        'Fern Seeds': { crop: 'Fern Frond', color: '#8aba6c', days: 2, price: 18 },
        'Tulip Seeds': { crop: 'Tulip', color: '#e28c83', days: 3, price: 25 },
        'Sunflower Seeds': { crop: 'Sunflower', color: '#f2cc58', days: 3, price: 28 },
        'Lavender Seeds': { crop: 'Lavender', color: '#a59bd4', days: 3, price: 30 },
        'Carrot Seeds': { crop: 'Carrot', color: '#e49a54', days: 2, price: 20 },
        'Basil Seeds': { crop: 'Basil', color: '#77a659', days: 2, price: 22 },
        'Mint Seeds': { crop: 'Mint', color: '#7dc7a5', days: 2, price: 22 },
        'Pollinator Seeds': { crop: 'Pollinator Bloom', color: '#e9b86d', days: 3, price: 36 },
        'Tomato Seeds': { crop: 'Tomato', color: '#d86959', days: 3, price: 28 }
    };
    const plots = Array.from({length: 6}, (_, i) => ({ id: 'garden-' + i, x: 280 + i%3*33, y: 1397 + Math.floor(i/3)*32 }));
    const indoor = Array.from({length:12}, (_,i)=>({id:'nursery-'+i,x:160+i%4*160,y:190+Math.floor(i/4)*132}));
    plots.push(...indoor);
    function lesson() {
        if (!Story.data.finished || data.lesson || Developer.active) return false;
        data.lesson = true;
        Story.data.tools = [...new Set([...Story.data.tools, 'Shovel', 'Watering Can'])];
        Nature.data.bag['Blossom Seeds'] = (Nature.data.bag['Blossom Seeds'] || 0) + 3;
        Nature.save(); return true;
    }
    function growth(plot, today = Nature.civilDay()) {
        if (!plot?.seed || !plants[plot.seed]) return 0;
        const needed = plants[plot.seed].days;
        let count = 0;
        // Limit the scan to elapsed days until maturity, even after long absences.
        for (let day = plot.planted; day < today && count < needed; day++) {
            if (plot.watered?.includes(day) || (!plot.indoor && ['Rain','Storm'].includes(Climate.weatherForDay(day)))) count++;
        }
        return Math.min(needed, count + (plot.boostHours || 0)/24);
    }
    function state(id) { return data.plots[id] || {}; }
    function valid(id) { return plots.some(p => p.id === id) && !Developer.active && Story.data.finished && data.lesson; }
    function dig(id) {
        if (!valid(id) || !Story.data.tools.includes('Shovel') || Story.data.equipped !== 'Shovel' || state(id).dug) return false;
        data.plots[id] = { dug: true }; Nature.save(); return true;
    }
    function plant(id, seed, today = Nature.civilDay()) {
        if (!valid(id) || !state(id).dug || state(id).seed || !Object.hasOwn(plants,seed) || !(Nature.data.bag[seed]>0)) return false;
        Nature.data.bag[seed]--; data.plots[id] = { dug: true, seed, planted: today, watered: [], indoor: id.startsWith('nursery-') };
        Journal.record('plant'); Nature.save(); return true;
    }
    function water(id, today = Nature.civilDay()) {
        const p = state(id);
        if (!valid(id) || !Story.data.tools.includes('Watering Can') || Story.data.equipped !== 'Watering Can' || !p.seed || growth(p,today)>=plants[p.seed].days || p.watered.includes(today)) return false;
        p.watered.push(today); Journal.record('water'); Nature.save(); return true;
    }
    function harvest(id, today = Nature.civilDay()) {
        const p = state(id);
        if (!valid(id) || !p.seed || growth(p,today)<plants[p.seed].days) return false;
        const name = plants[p.seed].crop;
        Nature.data.bag[name]=(Nature.data.bag[name]||0)+1;
        data.plots[id]={dug:true}; Journal.record('gardenHarvest'); Nature.save(); return name;
    }
    function fertilize(id, item) {
        const p=state(id), hours=Activities.fertilizers[item];
        if (!valid(id) || !p.seed || !hours || !p.watered?.length || !(Nature.data.bag[item]>0) || (p.boostUses||0)>=3 || growth(p)>=plants[p.seed].days) return false;
        Nature.data.bag[item]--; p.boostHours=(p.boostHours||0)+hours; p.boostUses=(p.boostUses||0)+1;
        Journal.record('fertilize'); Nature.save(); return true;
    }
    function action(id) {
        const p=state(id);
        if (!data.lesson) return 'Learn gardening at Nursery';
        if (!p.dug) return 'Dig plot';
        if (!p.seed) return 'Plant seed';
        if (growth(p)>=plants[p.seed].days) return 'Harvest '+plants[p.seed].crop;
        return 'Care for plant';
    }
    return { data, plants, plots, lesson, state, growth, dig, plant, water, harvest, fertilize, action };
})();
