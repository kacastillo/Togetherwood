// Wardrobe progression follows the existing shared village save.
const Wardrobe = (() => {
    const starters = ['Ferntrail mantle', 'Dewthread tunic'];
    const levels = [starters, ['Cardigan','Overalls','Garden dress','Sailor','Hoodie','Explorer','Woodland cloak','Linen tunic','Work apron','Cottage pinafore'], ['Witch dress','Tailored vest','Ruffled blouse','Long coat','Festival kimono','Ribbon cardigan','Scholar uniform','Traveler coat','Mushroom poncho'], ['Moonlace dress','Rose court','Forest ranger','Rain traveler','Bakery uniform'], ['Moon priestess','Royal guard','Mix & match']];
    function chapter(data) {
        const story = data?.story || {};
        const discoveries = Object.values(data?.research || {}).filter(Boolean).length;
        const wishes = Object.values(data?.community?.completed || {}).filter(Boolean).length;
        let n = story.finished && data?.garden?.lesson ? 2 : 1;
        if(n>=2 && discoveries>=2 && wishes>=1)n=3;
        if(n>=3 && discoveries>=4 && wishes>=2)n=4;
        if(n>=4 && discoveries>=6)n=5;
        return Math.max(n, Math.min(5, Number(story.chapter || story.stars)||1));
    }
    function access() {
        try {
            if(['localhost','127.0.0.1','[::1]'].includes(location.hostname) && sessionStorage.getItem('togetherwood.demo')==='1')return 5;
            return chapter(JSON.parse(localStorage.getItem('togetherwood.nature.v1')||'{}'));
        } catch {return 1;}
    }
    function required(name){const i=levels.findIndex(group=>group.includes(name));return i<0?Infinity:i+1;}
    function enforce(profile, rank=access()) {
        if(required(profile.clothes)>rank)profile.clothes=starters[0];
        if(rank<5){profile.top='Embroidered vest';profile.lower='Pleated skirt';profile.sleeve='Puff';}
        if(rank===1){Object.assign(profile,{bottoms:'Matching outfit',outerwear:'None',shoes:'Boots',socks:'Cream',hat:'None',accessory:'None',extraAccessory:'None'});}
        return profile;
    }
    return {starters,levels,chapter,access,required,enforce};
})();
