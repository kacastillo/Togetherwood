// Shared outdoor and indoor nature save. One affinity per browser world.
const Nature = (() => {
    const affinities = [
        { name: 'Blossom', fruits: ['Blushbell', 'Lychee', 'Strawberry'], colors: ['#e99bb6', '#c95778', '#e85765'] },
        { name: 'Woodland', fruits: ['Bumbleberry', 'Mulberry', 'Fig'], colors: ['#e5b849', '#80528b', '#a073a1'] },
        { name: 'Moonlight', fruits: ['Moonplum', 'Blueberry', 'Blackberry'], colors: ['#aaa0ed', '#6689ce', '#574166'] },
        { name: 'Sunshine', fruits: ['Sunpetal', 'Guava', 'Apricot'], colors: ['#f3bd54', '#a3c76e', '#eea06b'] },
        { name: 'Cloud', fruits: ['Cloudberry Puff', 'White strawberry', 'Raspberry'], colors: ['#e3eaf2', '#fff4d4', '#d96388'] },
        { name: 'Evergreen', fruits: ['Jadewisp', 'Kiwi', 'Gooseberry'], colors: ['#7bcaa2', '#a6a75a', '#b5d078'] }
    ];
    const demo = (() => { try { return ['localhost','127.0.0.1','[::1]'].includes(location.hostname) && sessionStorage.getItem('togetherwood.demo') === '1'; } catch { return false; } })();
    const key = demo ? 'togetherwood.demo.nature.v1' : 'togetherwood.nature.v1';
    let data;
    try { data = JSON.parse(localStorage.getItem(key)); } catch {}
    if (!data || !Number.isInteger(data.affinity) || !affinities[data.affinity]) {
        data = { affinity: Math.floor(Math.random() * affinities.length), day: 1, bag: {}, harvested: {}, drops: {} };
    }
    data.day = Math.max(1, Number(data.day) || 1);
    data.bag ||= {}; data.harvested ||= {}; data.drops ||= {};
    function save() { if (typeof Developer !== "undefined" && Developer.active) return; try { localStorage.setItem(key, JSON.stringify(data)); } catch {} }
    // Civil calendar days, independent of daylight-saving changes.
    function civilDay(now = new Date()) {
        return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
    }
    // Preserve remaining harvest cooldowns from the accelerated-clock beta.
    if (data.clockMode !== 'local-calendar-v1') {
        const oldDay = data.day;
        const today = civilDay();
        for (const id of Object.keys(data.harvested)) {
            const age = Math.max(0, Math.min(3, oldDay - Number(data.harvested[id])));
            data.harvested[id] = today - (Number.isFinite(age) ? age : 0);
        }
        data.clockMode = 'local-calendar-v1';
        delete data.minute;
    }
    function syncDate(now = new Date()) {
        const today = civilDay(now);
        if (data.day !== today) { data.day = today; save(); }
        return today;
    }
    if (demo && !data.demoInitialized) {
        data.demoInitialized = true;
        data.story = {step:9,met:true,finished:true,tools:['Watering Can','Shovel','Fishing Rod','Bug Net','Axe','Honey Collector','Gem Pickaxe','Wishing Lantern'],equipped:'',chapter:1};
        data.garden = {plots:{},lesson:true};
        data.economy = {coins:10000,claimed:{},daily:{},gifts:{},stock:{}};
        data.bag = {...data.bag,'Blossom Seeds':20,'Mint Seeds':20,'Fern Seeds':20,'Sprout Mix':20,'Bloom Boost':20,'Stardust Compost':20,'Milk':10,'Butter':10};
    }
    // Restore demo access on every load, including older demo saves and replayed tutorials.
    if (demo) {
        data.story ||= {};
        Object.assign(data.story, {step:9, met:true, finished:true, chapter:5});
        data.story.tools = [...new Set([...(data.story.tools || []),'Watering Can','Shovel','Fishing Rod','Bug Net','Axe','Honey Collector','Gem Pickaxe','Wishing Lantern'])];
        (data.garden ||= {plots:{}}).lesson = true;
        if (!data.demoAccessV2) {
            data.demoAccessV2 = true;
            for (const item of ['Mint','Fern Frond','Honey','Beeswax','Lavender','Blossom Flower','Whisper Petal','Waxroot Field Sample','Quietflower Field Sample','Memory Fragment','Woodland Token']) data.bag[item] = Math.max(data.bag[item] || 0, 10);
        }
    }
    syncDate();
    save();
    return { data, demo, affinity: affinities[data.affinity], save, syncDate, civilDay };
})();
