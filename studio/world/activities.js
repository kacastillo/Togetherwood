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
    const themes = {
        Grocery: { reward:'Market Coupon', games:[['Produce Picker','Pick ripe fruit, avoid spoiled produce.','🍎 Ripe','🍂 Spoiled'],['Basket Orders','Remember the customer’s shopping list.',['🍎','🥕','🍞','🥛','🍇']]] },
        Restaurant: { reward:'Meal Voucher', games:[['Kitchen Rush','Tap ready dishes, avoid burnt ones.','🍲 Ready','🔥 Burnt'],['Boba Orders','Remember the ingredients in the customer’s drink.',['🍵','🥛','🧋','🍓','🧊']]] },
        'General Store': { reward:'Furniture Voucher', games:[['Parcel Patrol','Collect labeled parcels, avoid damaged parcels.','📦 Ready','💥 Damaged'],['Decor Memory','Remember the requested furniture arrangement.',['🪑','🛋️','🪴','💡','🖼️']]] },
        Library: { reward:'Knowledge Token', games:[['Book Rescue','Collect misplaced books, leave bookmarks alone.','📚 Book','🔖 Bookmark'],['Shelf Recall','Remember the order of books on the shelf.',['📕','📗','📘','📙','📓']]] },
        Hotel: { reward:'Guest Souvenir', games:[['Luggage Rush','Collect tagged luggage, avoid untagged luggage.','🧳 Tagged','🎒 Untagged'],['Guest Requests','Remember the guest’s requested amenities.',['🧼','🛏️','🍵','🧴','🔑']]] },
        Arcade: { reward:'Arcade Ticket', games:[['Star Catch','Catch stars, avoid clouds.','⭐ Star','☁️ Cloud'],['Light Sequence','Repeat the sequence of arcade lights.',['🔴','🟢','🔵','🟡','🟣']]] }
    };
    for (const [shop,theme] of Object.entries(themes)) {
        const [a,b]=theme.games;
        games[shop]=[
            {id:'pick',title:a[0],help:a[1],good:a[2],bad:a[3],seconds:20,target:12,excellent:18},
            {id:'sequence',title:b[0],help:b[1],symbols:b[2],seconds:45,target:3,excellent:5}
        ];
    }
    // Additional activities use dedicated mechanics, not reskinned reflex games.
    games.Library.push({id:'words',title:'Word Workshop',help:'Unscramble woodland words by choosing the correct letters.',seconds:60,target:3,excellent:5});
    games.Restaurant.push({id:'boba',title:'Boba Bar',help:'Read the customer order and choose tea, milk and toppings.',seconds:45,target:4,excellent:6});
    games.Grocery.push({id:'sort',title:'Stock the Shelf',help:'Send each item to its correct department.',seconds:35,target:12,excellent:20,items:[['Carrot','Produce'],['Apple','Produce'],['Bread','Bakery'],['Croissant','Bakery'],['Milk','Chilled'],['Yogurt','Chilled'],['Tea','Drinks'],['Juice','Drinks']]});
    games.Hotel.push({id:'sort',title:'Room Service',help:'Deliver each item to the correct department.',seconds:35,target:12,excellent:20,items:[['Towel','Bath'],['Soap','Bath'],['Pillow','Bedroom'],['Blanket','Bedroom'],['Tea','Kitchen'],['Muffin','Kitchen'],['Key','Reception'],['Guest book','Reception']]});
    games['General Store'].push({id:'sort',title:'Delivery Day',help:'Sort the new delivery by department.',seconds:35,target:12,excellent:20,items:[['Chair','Furniture'],['Sofa','Furniture'],['Shovel','Tools'],['Hammer','Tools'],['Lamp','Lighting'],['Lantern','Lighting'],['Rug','Decor'],['Vase','Decor']]});
    games.Nursery.push({id:'sort',title:'Seed Shuffle',help:'Match each seed to its growing section.',seconds:35,target:12,excellent:20,items:[['Basil','Herbs'],['Mint','Herbs'],['Carrot','Vegetables'],['Tomato','Vegetables'],['Tulip','Flowers'],['Rose','Flowers'],['Guava','Fruit'],['Fig','Fruit']]});
    games.Arcade.push({id:'maze',title:'Star Maze',help:'Find the exit through a new maze. Tap an arrow or use arrow keys.',seconds:60,target:1,excellent:2});
    const data = Nature.data.activities ||= {};
    function count(shop, day=Nature.civilDay()) { return data[shop]?.day===day ? data[shop].count : 0; }
    function choose(shop) { const list=games[shop]||[]; return list[Math.floor(Math.random()*list.length)]; }
    function reward(shop, game, score, startedDay, practice=false) {
        if (practice || Developer.active || startedDay!==Nature.civilDay() || !games[shop]?.includes(game) || score<game.target || count(shop)>=3) return null;
        const item=shop!=='Nursery' ? themes[shop].reward : score>=game.excellent ? (Math.random()<.15?'Stardust Compost':'Bloom Boost') : 'Sprout Mix';
        data[shop]={day:startedDay,count:count(shop)+1};
        Nature.data.bag[item]=(Nature.data.bag[item]||0)+1;
        Journal.record('activity'); if(shop==='Nursery') Journal.record('nurseryActivity'); Nature.save(); return item;
    }
    return {fertilizers,games,count,choose,reward};
})();
