// Persistent journal state shares the existing world save, including preview isolation.
const Journal = (() => {
    const data = Nature.data.journal ||= { mail: {}, totals: {}, daily: {} };
    data.mail ||= {}; data.totals ||= {}; data.daily ||= {};
    const letters = [
        { id: 'welcome', from: 'Sugahboba · Developer', type: 'Developer', title: 'Welcome to Togetherwood!', body: 'Your little woodland adventure begins here. Thank you for exploring our beta!' },
        { id: 'maple', from: 'Maple', type: 'Neighbor', title: 'A little hello', body: 'Have you seen the flowers by the nursery? I hope you find something lovely on your walk today.' },
        { id: 'events', from: 'Togetherwood Noticeboard', type: 'Event', title: 'Village events', body: 'Seasonal festivals and special village events are coming in a future update. Stay tuned!' }
    ];
    function day(now = new Date()) {
        const date = Nature.civilDay(now);
        if (data.daily.date !== date) data.daily = { date, counts: {} };
        return data.daily.counts;
    }
    function record(key, count = 1, now = new Date()) {
        if (typeof Developer !== 'undefined' && Developer.active) return;
        const counts = day(now);
        data.totals[key] = (data.totals[key] || 0) + count;
        counts[key] = (counts[key] || 0) + count;
        Nature.save();
    }
    function read(id) {
        if (!letters.some(letter => letter.id === id)) return;
        if (typeof Developer !== 'undefined' && Developer.active) return;
        data.mail[id] = true;
        record('mail');
    }
    const tasks = [
        { title:'A friendly hello', key:'mail', target:1 },
        { title:'First harvest', key:'fruit', target:3 },
        { title:'Into the Deep Woods', key:'visit', target:1 },
        { title:'Woodland explorer', key:'discovery', target:5 },
        { title:'Trial champion', key:'trial', target:1 },
        { title:'Plant your first seed', key:'plant', target:1 },
        { title:'Water a plant', key:'water', target:1 },
        { title:'Harvest a garden crop', key:'gardenHarvest', target:1 },
        { title:'Sell a garden crop', key:'gardenSale', target:1 },
        { title:'Complete a shop activity', key:'activity', target:1 },
        { title:'Apply your first fertilizer', key:'fertilize', target:1 }
    ];
    const dailies = [
        { title:'Gather 3 village fruits', key:'fruit', target:3 },
        { title:'Visit Deep Woods', key:'visit', target:1 },
        { title:'Make a woodland discovery', key:'discovery', target:1 },
        { title:'Water a garden plant', key:'water', target:1 },
        { title:'Complete a shop activity', key:'activity', target:1 }
    ];
    function itemType(name) {
        if(name === "Hannah’s Necklace") return "Collectible";
        if (["Woodland Field Guide","Botanical Journal","Travel Postcard","Robin Keepsake","Star Plush","Cloud Plush"].includes(name)) return "Collectible";
        if (["Market Coupon","Meal Voucher","Furniture Voucher","Knowledge Token","Guest Souvenir","Arcade Ticket"].includes(name)) return "Collectible";
        if (["Sprout Mix","Bloom Boost","Stardust Compost"].includes(name)) return "Fertilizer";
        if (["Pollinator Bloom","Blossom Flower","Fern Frond","Tulip","Sunflower","Lavender","Carrot","Basil","Mint","Tomato"].includes(name)) return "Crop";
        if (typeof Economy !== 'undefined') {
            if (Object.values(Economy.shops).some(shop=>shop.goods.some(([item])=>item===name))) return Economy.type(name);
            if (Economy.price(name) && /petalpear|honeydrop/i.test(name)) return 'Fruit';
        }
        if (["Memory Fragment","Rainbow Essence","Mirror Pearl","Cloud Cotton","Whisper Petal"].includes(name)) return "Collectible";
        if (/gem|crystal/i.test(name)) return 'Gem';
        if (/field sample|token|ribbon|petal/i.test(name)) return 'Collectible';
        if (/honey|beeswax/i.test(name)) return 'Material';
        return 'Fruit';
    }
    function sellable(name) { return typeof Economy !== 'undefined' ? Economy.price(name)>0 : ['Gem','Material','Fruit'].includes(itemType(name)); }
    function inventory(sort = 'obtained') {
        const entries = Object.entries(Nature.data.bag).filter(([, count]) => count > 0);
        if (sort === 'alphabetical') entries.sort((a,b) => a[0].localeCompare(b[0]));
        if (sort === 'quantity') entries.sort((a,b) => b[1]-a[1]);
        if (sort === 'sellable') entries.sort((a,b) => Number(sellable(b[0]))-Number(sellable(a[0])));
        if (sort === 'category') entries.sort((a,b) => itemType(a[0]).localeCompare(itemType(b[0])));
        return entries;
    }
    return { data, letters, read, record, day, tasks, dailies, itemType, sellable, inventory };
})();
