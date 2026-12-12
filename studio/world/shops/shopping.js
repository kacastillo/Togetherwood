// Physical shelf browsing and persistent unpaid baskets.
const Shopping = (() => {
    const baskets = Nature.data.shoppingBaskets ||= {};
    const sections = {
        Grocery: {
            0: ['Milk','Butter','Eggs','Yogurt','Cheese'],
            1: ['Bread','Honey Toast'],
            2: ['Fruit Basket','Carrot Bundle'],
            3: ['Garden Greens'],
            4: ['Flour','Sugar'],
            5: ['Berry Tea','Apple Juice']
        },
        Nursery: {0:['Flower Pot','Hydrangea Bush'],1:['Fruit Sapling'],2:['Blossom Seeds','Fern Seeds','Tulip Seeds','Sunflower Seeds','Lavender Seeds','Carrot Seeds','Basil Seeds','Mint Seeds','Tomato Seeds','Pollinator Seeds']},
        Restaurant: {0:['Garden Boba','Driftseed Tea'],1:['Mushroom Soup'],2:['Berry Pastry','Honeycloud Pastry']},
        'General Store': {2:['Reading Lamp'],3:['Flower Shelf'],4:['Petal Rug'],5:['Cozy Sofa'],6:['Wooden Chair']}
    };
    const icons = {Milk:'🥛',Butter:'🧈',Eggs:'🥚',Yogurt:'🥣',Cheese:'🧀',Bread:'🍞','Honey Toast':'🍯','Fruit Basket':'🧺','Carrot Bundle':'🥕','Garden Greens':'🥬',Flour:'🌾',Sugar:'🧂','Berry Tea':'🫖','Apple Juice':'🧃','Garden Boba':'🧋','Mushroom Soup':'🍲','Berry Pastry':'🥐','Honeycloud Pastry':'🧁','Wooden Chair':'🪑','Cozy Sofa':'🛋️','Reading Lamp':'💡','Petal Rug':'🧶','Flower Shelf':'🪴','Flower Pot':'🪴','Hydrangea Bush':'🌸','Fruit Sapling':'🌳'};
    function basket(shop) { return baskets[shop] ||= {}; }
    function goods(shop,index) {
        const names = sections[shop]?.[index] || [];
        return Economy.stock(shop).filter(([name]) => names.includes(name));
    }
    function total(shop) {
        const prices = Object.fromEntries(Economy.stock(shop));
        return Object.entries(basket(shop)).reduce((sum,[name,n]) => sum + (prices[name] || 0)*n, 0);
    }
    function add(shop,index,name) {
        if (Developer.active || !goods(shop,index).some(([item])=>item===name)) return false;
        const b = basket(shop);
        if ((b[name] || 0) >= 99) return false;
        b[name] = (b[name] || 0) + 1;
        Nature.save(); return true;
    }
    function remove(shop,name) {
        if (Developer.active) return;
        const b = basket(shop);
        if (b[name] > 1) b[name]--; else delete b[name];
        Nature.save();
    }
    function pay(shop) {
        if (!Economy.checkout(shop,basket(shop))) return false;
        baskets[shop] = {};
        Nature.save(); return true;
    }
    return {basket,goods,total,add,remove,pay,icons,sections};
})();
