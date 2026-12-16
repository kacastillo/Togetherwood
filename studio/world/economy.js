// Local beta economy. Prices and stock are deliberately data-driven.
const Economy = (() => {
    const data = Nature.data.economy ||= { coins: 150, claimed: {}, daily: {}, gifts: {}, stock: {} };
    data.claimed ||= {}; data.daily ||= {}; data.gifts ||= {}; data.stock ||= {};
    const shops = {
        'Restaurant': { accepts: [], goods: [['Mushroom Soup',32],['Garden Boba',24],['Berry Pastry',28]] },
        'Grocery': { accepts: ['Fruit','Material','Crop'], goods: [['Berry Tea',18],['Honey Toast',25],['Fruit Basket',35],['Milk',8],['Butter',12],['Eggs',10],['Yogurt',9],['Cheese',14],['Bread',10],['Flour',9],['Sugar',8],['Apple Juice',12],['Carrot Bundle',10],['Garden Greens',8]] },
        'General Store': { accepts: ['Gem'], goods: [['Wooden Chair',65],['Petal Rug',90],['Reading Lamp',80],['Cozy Sofa',180],['Flower Shelf',110]] },
        'Nursery': { accepts: [], goods: [['Blossom Seeds',20],['Fern Seeds',15],['Flower Pot',35],['Fruit Sapling',75],['Hydrangea Bush',55],['Tulip Seeds',20],['Sunflower Seeds',25],['Lavender Seeds',30],['Carrot Seeds',15],['Basil Seeds',18],['Mint Seeds',18],['Tomato Seeds',22]] }
    };
    if(Nature.data.community?.completed?.honey)shops.Restaurant.goods.push(['Honeycloud Pastry',45]);
    if(Nature.data.community?.completed?.maple) shops.Nursery.goods.push(['Pollinator Seeds',30]);
    if(Nature.data.community?.completed?.mochi) shops.Restaurant.goods.push(['Driftseed Tea',32]);
    const prices = {'Fresh Egg':9,'Wool':16,'Pollinator Bloom':36,'Jade Gem':120,'Amber Gem':150,'Rainbow Gem':200,'Honey':18,'Beeswax':12,'Blossom Flower':24,'Fern Frond':18,'Tulip':25,'Sunflower':28,'Lavender':30,'Carrot':20,'Basil':22,'Mint':22,'Tomato':28};
    const villageFruits = ['Blushbell','Lychee','Strawberry','Bumbleberry','Mulberry','Fig','Moonplum','Blueberry','Blackberry','Sunpetal','Guava','Apricot','Cloudberry Puff','White strawberry','Raspberry','Jadewisp','Kiwi','Gooseberry'];
    const special = ['Petalpear','Amberfig','Frostberry','Starplum','Honeydrop','Mistberry'];
    function merchandise(name) { return Object.values(shops).some(s=>s.goods.some(([n])=>n===name)); }
    function type(name) { if(name==='Fresh Egg'||name==='Wool')return 'Material'; return merchandise(name) ? (/Seeds|Sapling|Bush/.test(name)?'Plant':/Tea|Toast|Basket|Soup|Boba|Pastry|Milk|Butter|Eggs|Yogurt|Cheese|Bread|Flour|Sugar|Juice|Bundle|Greens/.test(name)?'Food':'Decor') : special.includes(name)||villageFruits.includes(name)?'Fruit':Journal.itemType(name); }
    function price(name) { if(merchandise(name))return 0; if(Object.hasOwn(prices,name))return prices[name]; if(special.includes(name)||villageFruits.includes(name))return 10; return 0; }
    function allowed() { return !Developer.active; }
    function validCount(n) { return Number.isSafeInteger(n)&&n>0; }
    function sell(shop,name,n=1) {
        if(!allowed()||!validCount(n)||!shops[shop]?.accepts.includes(type(name))||!price(name)||(Nature.data.bag[name]||0)<n)return false;
        Nature.data.bag[name]-=n; data.coins+=price(name)*n; if(type(name)==='Crop') Journal.record('gardenSale',n); Nature.save(); return true;
    }
    function stock(shop) { const goods=shops[shop]?.goods||[]; const offset=Nature.civilDay()%goods.length; if(shop==='Nursery'||shop==='Restaurant'||shop==='Grocery')return goods; return goods.length<=3?goods:Array.from({length:3},(_,i)=>goods[(offset+i)%goods.length]); }
    function buy(shop,name,n=1) {
        const listing=stock(shop).find(([item])=>item===name);
        if(!allowed()||!listing||!validCount(n)||data.coins<listing[1]*n)return false;
        data.coins-=listing[1]*n; Nature.data.bag[name]=(Nature.data.bag[name]||0)+n; Nature.save(); return true;
    }
    // Validate the entire basket before changing either coins or inventory.
    function checkout(shop, basket) {
        if (!allowed() || !shops[shop] || !basket || typeof basket !== 'object') return false;
        const entries = Object.entries(basket);
        if (!entries.length) return false;
        let total = 0;
        for (const [name, count] of entries) {
            const listing = stock(shop).find(([item]) => item === name);
            if (!listing || !validCount(count) || count > 99) return false;
            total += listing[1] * count;
        }
        if (!Number.isSafeInteger(total) || data.coins < total) return false;
        data.coins -= total;
        for (const [name, count] of entries) Nature.data.bag[name] = (Nature.data.bag[name] || 0) + count;
        Nature.save();
        return true;
    }
    function claim(task,daily=false) {
        if(!allowed()||!(daily?Journal.dailies:Journal.tasks).includes(task))return false;
        const counts=daily?Journal.day():Journal.data.totals;
        if(data.daily.date!==Nature.civilDay())data.daily={date:Nature.civilDay(),claimed:{}};
        const claims=daily?data.daily.claimed:data.claimed;
        if(claims[task.key]||(counts[task.key]||0)<task.target)return false;
        claims[task.key]=true; if(daily) Journal.data.totalDailyCompleted=(Journal.data.totalDailyCompleted||0)+1; data.coins+=daily?25:75; Nature.save(); return true;
    }
    function claimed(task,daily=false) { return daily?data.daily.date===Nature.civilDay()&&!!data.daily.claimed?.[task.key]:!!data.claimed[task.key]; }
    function gift(id) { if(!allowed()||id!=='welcome'||!Journal.data.mail[id]||data.gifts[id])return false;data.gifts[id]=true;data.coins+=100;Nature.save();return true; }
    // Reward exchange uses the existing bag and never consumes coins.
    const exchanges = {
        Grocery: ['Market Coupon', [['Fruit Basket',2],['Berry Tea',1]]],
        Restaurant: ['Meal Voucher', [['Garden Boba',1],['Mushroom Soup',1],['Berry Pastry',1]]],
        'General Store': ['Furniture Voucher', [['Wooden Chair',3],['Petal Rug',4],['Reading Lamp',3]]],
        Library: ['Knowledge Token', [['Woodland Field Guide',2],['Botanical Journal',3]]],
        Hotel: ['Guest Souvenir', [['Travel Postcard',2],['Robin Keepsake',3]]],
        Arcade: ['Arcade Ticket', [['Star Plush',3],['Cloud Plush',5]]]
    };
    function redeem(shop,item) {
        const exchange=exchanges[shop];
        const offer=exchange?.[1].find(([name])=>name===item);
        if(!allowed()||!offer||(Nature.data.bag[exchange[0]]||0)<offer[1])return false;
        Nature.data.bag[exchange[0]]-=offer[1];
        Nature.data.bag[item]=(Nature.data.bag[item]||0)+1;
        Nature.save();return true;
    }
    Nature.save();
    return {data,shops,type,price,sell,buy,stock,checkout,claim,claimed,gift,exchanges,redeem};
})();
