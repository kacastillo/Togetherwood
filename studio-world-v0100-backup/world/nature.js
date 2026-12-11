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
    const key = 'togetherwood.nature.v1';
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
    syncDate();
    save();
    return { data, affinity: affinities[data.affinity], save, syncDate, civilDay };
})();
