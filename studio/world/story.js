// Story progression is independent of the player's location and existing inventory.
const Story = (() => {
    const data = Nature.data.story ||= { step: 0, met: false, finished: false, tools: [], equipped: '', stars: 1 };
    const stops = [
        ['Village entrance', 1024, 1980, 'Welcome to Togetherwood! Follow me and I will show you around.'],
        ['Garden & Nursery', 650, 1155, 'Grow flowers here and visit the nursery for seeds and saplings.'],
        ['General Store', 810, 1485, 'Buy furniture and sell gems at the general store.'],
        ['Grocery', 1450, 1155, 'Sell your harvest and find something delicious.'],
        ['Restaurant', 1130, 810, 'This is our village restaurant.'],
        ['Town Plaza', 1024, 1100, 'The plaza is the heart of the village.'],
        ['Future library plot', 815, 810, 'One day, a woodland resident may help us build a library here.'],
        ['Hotel', 1500, 810, 'Travelers will stay at our hotel.'],
        ['Deep Woods', 1024, 260, 'Beyond these trees, a different mystery awaits every day.'],
        ['Your Home', 990, 1855, 'This is your new home! Visit the Nursery to learn gardening and receive your first tools.']
    ];
    const tools = ['Watering Can','Shovel','Fishing Rod','Bug Net','Axe','Honey Collector','Gem Pickaxe','Wishing Lantern'];
    function finish() {
        if (data.finished) return;
        data.finished = true;
        Nature.save();
    }
    function rank() {
        const tasks = Journal.tasks.filter(t => (Journal.data.totals[t.key] || 0) >= t.target).length;
        const daily = Journal.data.totalDailyCompleted || 0;
        if (data.finished && Nature.data.garden?.lesson && (Journal.data.totals.plant||0)>=1 && (Journal.data.totals.water||0)>=1 && (Journal.data.totals.gardenHarvest||0)>=1 && (Journal.data.totals.gardenSale||0)>=1 && tasks >= 5 && daily >= 3 && data.tools.length >= 2) data.stars = Math.max(2,data.stars);
        Nature.save();
        return { tasks, daily, stars: data.stars };
    }
    return { data, stops, tools, finish, rank };
})();
