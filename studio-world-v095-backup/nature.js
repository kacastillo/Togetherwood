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
    function save() { try { localStorage.setItem(key, JSON.stringify(data)); } catch {} }
    function nextDay() { data.day++; data.minute = 360; save(); }
    save();
    return { data, affinity: affinities[data.affinity], save, nextDay };
})();
