// Story progression is independent of the player's location and existing inventory.
const Story = (() => {
    const data = Nature.data.story ||= { step: 0, met: false, finished: false, tools: [], equipped: '', chapter: 1 };
    const stops = [
        ['Village entrance', 1024, 1980, 'Oh, you made it! Welcome to Togetherwood. I’m Finn, a woodland explorer. Come along — I’ll show you around your new village.'],
        ['Garden & Nursery', 650, 1155, 'Grow flowers here and visit the nursery for seeds and saplings.'],
        ['General Store', 810, 1485, 'Buy furniture and sell gems at the general store.'],
        ['Grocery', 1450, 1155, 'Sell your harvest and find something delicious.'],
        ['Restaurant', 1130, 810, 'This is our village restaurant.'],
        ['Town Plaza', 1024, 1100, 'The plaza is the heart of the village.'],
        ['Future library plot', 815, 810, 'One day, a woodland resident may help us build a library here.'],
        ['Hotel', 1500, 810, 'Travelers will stay at our hotel.'],
        ['Deep Woods', 1024, 260, 'Beyond these trees, choose a research trail and uncover its secrets.'],
        ['Your Home', 990, 1855, 'This is your new home! Visit the Nursery to learn gardening and receive your first tools.']
    ];
    const tools = ['Watering Can','Shovel','Fishing Rod','Bug Net','Axe','Honey Collector','Gem Pickaxe','Wishing Lantern'];
    function finish() {
        if (data.finished) return;
        data.finished = true;
        Nature.save();
    }
    const chapters = ['New Roots', 'First Sprouts', 'Branching Paths', 'In Full Bloom', 'Evergrowing'];
    // Migrate earned progress, never downgrade an existing save.
    data.chapter = Math.max(1, Math.min(5, Number(data.chapter || data.stars) || 1));
    delete data.stars;
    function rank() {
        const discoveries = Object.keys(Nature.data.research || {}).filter(k => Nature.data.research[k]).length;
        const wishes = Object.values(Nature.data.community?.completed || {}).filter(Boolean).length;
        let chapter = 1;
        if (data.finished && Nature.data.garden?.lesson) chapter = 2;
        if (chapter >= 2 && discoveries >= 2 && wishes >= 1) chapter = 3;
        if (chapter >= 3 && discoveries >= 4 && wishes >= 2) chapter = 4;
        if (chapter >= 4 && discoveries >= 6) chapter = 5;
        data.chapter = Math.max(data.chapter, chapter);
        Nature.save();
        return { chapter: data.chapter, name: chapters[data.chapter - 1], discoveries, wishes };
    }
    return { data, stops, tools, finish, rank, chapters };
})();
