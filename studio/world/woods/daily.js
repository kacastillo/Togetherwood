// Persistent research trails, chosen by the player. Supplies refresh daily.
const DailyWoods = (() => {
    const destinations = [
        { name:'Petal Hollow', ground:'#a9c38e', leaf:'#dba4bc', fruit:'Petalpear', color:'#f0a6be', description:'A quiet grove of pink blossoms.' },
        { name:'Amber Grove', ground:'#c3b77e', leaf:'#d69c64', fruit:'Amberfig', color:'#efc56a', description:'Golden leaves and warm woodland trails.' },
        { name:'Frostfern Glade', ground:'#c4d9d9', leaf:'#83a7b3', fruit:'Frostberry', color:'#acd9ed', description:'A little forest dusted with frost.' },
        { name:'Moonmoss Hollow', ground:'#91ac99', leaf:'#8e93bf', fruit:'Starplum', color:'#c4b0ea', description:'Soft purple trees and mysterious moss.' },
        { name:'Honeybloom Woods', ground:'#b9c989', leaf:'#9eb666', fruit:'Honeydrop', color:'#e9b850', description:'Wildflowers surround a sheltered spring.' },
        { name:'Fernwhistle Grove', ground:'#9fc19b', leaf:'#6d9d76', fruit:'Mistberry', color:'#91d4bf', description:'A green hideaway filled with ferns.' }
        ,{name:'Mystery Wood',ground:'#a1bd77',leaf:'#58855c',description:'A quiet clearing with a single hidden treasure.',kind:'mystery'},
        {name:'Honeycomb Kingdom',ground:'#c4c987',leaf:'#839c52',description:'Golden hives and gentle buzzing bees.',kind:'honey'},
        {name:'Gem Grove',ground:'#a2b592',leaf:'#638778',description:'A secluded clearing with a precious gem.',kind:'gem'},
        {name:'Timber Trouble',ground:'#a7bc79',leaf:'#477a50',description:'Dodge rolling logs for ten seconds.',kind:'timber'},
        {name:'Petal Parade',ground:'#b3ce8c',leaf:'#729d69',description:'Reach the indicated flower every five seconds.',kind:'petal'},
        {name:'Memory Forest',ground:'#9ba9a1',leaf:'#9e91bd',description:'Recover forgotten stories and meet the woodland owl.',kind:'memory'},
        {name:'Whispering Garden',ground:'#b3cb9c',leaf:'#d4a6c2',description:'Discover petals in a quiet magical garden.',kind:'whisper'},
        {name:'Colorless Forest',ground:'#b5b8b2',leaf:'#929895',description:'Find a trace of color in a silent forest.',kind:'colorless'},
        {name:'Reflection Lake',ground:'#a8c7cc',leaf:'#93b6be',description:'Discover a pearl beside mirrored waters.',kind:'reflection'},
        {name:'Cloud Garden',ground:'#e2ddec',leaf:'#c1b3dd',description:'Follow the bridges between floating gardens.',kind:'cloud'},
        {name:'Darkwood',ground:'#688878',leaf:'#3e6658',description:'Ancient pines surround a dark lake and a hidden woodland discovery.',kind:'darkwood'}
    ];
    function current(now = new Date()) {
        const day = Nature.civilDay(now);
        const index = 7;
        const route = Number(new URLSearchParams(location.search).get('trail'));
        const selected = Developer.active ? Developer.index : (new URLSearchParams(location.search).has('trail') && Number.isInteger(route) && destinations[route] ? route : (destinations[Nature.data.trail] ? Number(Nature.data.trail) : index));
        return { ...destinations[selected], day, index: selected };
    }
    const previewClaims = {};
    function claims(day, index = current().index) {
        const all = Developer.active ? previewClaims : (Nature.data.woodsClaims ||= {});
        const record = all[day] ||= {};
        const legacyIndex = ((day + Nature.data.affinity) % 16 + 16) % 16;
        if (!Developer.active && !record['trail:'+legacyIndex]) {
            record['trail:'+legacyIndex] = Object.fromEntries(Object.entries(record).filter(([k,v])=>!k.startsWith('trail:') && v===true));
        }
        return record['trail:'+index] ||= {};
    }
    function claim(destination, id, item, count = 1) {
        const live = current();
        if (destination.day !== live.day || destination.index !== live.index) return false;
        const record = claims(destination.day, destination.index);
        if (record[id]) return false;
        record[id] = true;
        Nature.data.bag[item] = (Nature.data.bag[item] || 0) + count;
        Journal.record("discovery");
        if (id === "trial") Journal.record("trial");
        Nature.save();
        return true;
    }
    return { current, claims, claim, destinations };
})();
