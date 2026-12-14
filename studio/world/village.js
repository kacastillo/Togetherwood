// Single source of truth for the playable geography and both maps.
const SIZE = 2048;
const locations = [
    { name: 'Thread & Thistle', x: 820, y: 1010, kind: 'shop', color: '#a47789' },
    { name: 'Adventure Guild', x: 1245, y: 1010, kind: 'shop', color: '#6e8b64' },
    { name: 'Petal & Fern Salon', x: 1245, y: 1320, kind: 'shop', color: '#bd9875' },
    { name: 'Town Plaza', x: 1024, y: 1040, kind: 'plaza', color: '#81748c' },
    { name: 'Restaurant', x: 1130, y: 735, kind: 'shop', color: '#bd6a67' },
    { name: 'Hotel', x: 1500, y: 735, kind: 'shop', color: '#b77a9e' },
    { name: 'Nursery', x: 650, y: 1080, kind: 'shop', color: '#79a397' },
    { name: 'Grocery', x: 1450, y: 1080, kind: 'shop', color: '#6485b1' },
    { name: 'General Store', x: 810, y: 1410, kind: 'shop', color: '#9878aa' },
    { name: 'Your Home', x: 990, y: 1780, kind: 'house', color: '#b98761' },
    { name: 'Campground', x: 390, y: 400, kind: 'camp', color: '#e2bb79' },
    { name: 'Shroomswamp', x: 440, y: 110, kind: 'swamp', color: '#bd8da9' },
    { name: 'Deep Woods', x: 1024, y: 160, kind: 'woods', color: '#49784d' },
    { name: 'Farm', x: 1560, y: 360, kind: 'farm', color: '#b75f55' },
    { name: 'Garden', x: 400, y: 1450, kind: 'garden', color: '#8eae66' },
    { name: 'Fishing Pond', x: 1350, y: 1640, kind: 'pond', color: '#78b7cd' },
    { name: "Maple's House", x: 355, y: 1080, kind: 'house', color: '#d39a9c' },
    { name: "Oliver's House", x: 680, y: 400, kind: 'house', color: '#a7a1c5' },
    { name: "Mochi's House", x: 440, y: 1810, kind: 'house', color: '#bc8a66' },
    { name: "Finn's House", x: 220, y: 690, kind: 'house', color: '#c5a26b' },
    { name: "Honey's House", x: 1330, y: 450, kind: 'house', color: '#d3ac61' },
    { name: "Willow's House", x: 1190, y: 300, kind: 'house', color: '#89a582' },
    { name: "Poppy's House", x: 1810, y: 550, kind: 'house', color: '#c28477' },
    { name: "Luna's House", x: 1810, y: 1050, kind: 'house', color: '#a4a0c9' }
];
locations.push({ name: 'Willow Falls', x: 1700, y: 1680, kind: 'waterfall', color: '#78b7cd' });
locations.push({ name: 'Fernbrook Bridge', x: 420, y: 1250, kind: 'bridge', color: '#bc9765' });
const villagers = [
    ['Maple', 'Rabbit', 0, 1, 650, 1160], ['Oliver', 'Human', 2, 5, 815, 815],
    ['Mochi', 'Cat', 4, 2, 440, 1890], ['Finn', 'Fox', 2, 0, 390, 480],
    ['Honey', 'Bear', 2, 3, 1130, 815], ['Willow', 'Deer', 1, 0, 1024, 280],
    ['Poppy', 'Dog', 1, 8, 1560, 440], ['Luna', 'Sheep', 0, 2, 400, 1530]
];

const residentProfiles = {
    Maple: {
        species: 'Rabbit', fur: 0, hair: 'Braids', frontHair: 'Straight bangs', addOnHair: 'Mini braid',
        customHair: '#bc8b7d', eyes: 'Sparkly', pupilStyle: 'Flower', customEyeLeft: '#8f7b52', customEyeRight: '#8f7b52',
        clothes: 'Cottage pinafore', customCloth: '#d89ba3', accessory: 'Flower clip', blush: true
    },
    Oliver: {
        species: 'Human', skin: 1, hair: 'Side part', frontHair: 'Curtain bangs', customHair: '#dcc2a0',
        eyes: 'Almond', pupilStyle: 'Gem', customEyeLeft: '#7d93be', customEyeRight: '#7d93be',
        clothes: 'Scholar uniform', customCloth: '#7b88b2', accessory: 'Round glasses', brows: 'Soft'
    },
    Mochi: {
        species: 'Cat', fur: 4, hair: 'Bob', frontHair: 'Side bangs', customHair: '#8777a8',
        eyes: 'Sleepy', pupilStyle: 'Moon', customEyeLeft: '#8f78ac', customEyeRight: '#8f78ac',
        clothes: 'Ribbon cardigan', customCloth: '#b19fd1', accessory: 'Bow'
    },
    Finn: {
        species: 'Fox', fur: 2, hair: 'Wild wolf', frontHair: 'Asymmetric sweep', customHair: '#efede8',
        eyes: 'Almond', pupilStyle: 'Slit', customEyeLeft: '#8ba8d7', customEyeRight: '#c9a564', matchEyes: false,
        clothes: 'Explorer', customCloth: '#8e9a71', accessory: 'Scarf'
    },
    Honey: {
        species: 'Bear', fur: 2, hair: 'Curly', frontHair: 'Wispy bangs', customHair: '#d4ad77',
        eyes: 'Round', pupilStyle: 'Sunburst', customEyeLeft: '#c48c42', customEyeRight: '#c48c42',
        clothes: 'Bakery uniform', customCloth: '#c69774', accessory: 'Bow', blush: true
    },
    Willow: {
        species: 'Deer', fur: 1, hair: 'Long waves', frontHair: 'Curtain bangs', customHair: '#97ad8f',
        eyes: 'Droopy', pupilStyle: 'Star', customEyeLeft: '#6a855f', customEyeRight: '#6a855f',
        hornStyle: 'Antlers', clothes: 'Forest ranger', customCloth: '#7b9370', accessory: 'Flower clip'
    },
    Poppy: {
        species: 'Dog', fur: 1, hair: 'Feathered mullet', frontHair: 'Comet fringe', customHair: '#d39b86',
        eyes: 'Happy', pupilStyle: 'Cross', customEyeLeft: '#c77f62', customEyeRight: '#c77f62',
        clothes: 'Rain traveler', customCloth: '#9a806f', accessory: 'Satchel'
    },
    Luna: {
        species: 'Sheep', fur: 0, hair: 'Twin tails', frontHair: 'Straight bangs', customHair: '#b6acd8',
        eyes: 'Sparkly', pupilStyle: 'Moon', customEyeLeft: '#9188c5', customEyeRight: '#9188c5',
        hornStyle: 'Ram', clothes: 'Moon priestess', customCloth: '#8d80b0', accessory: 'Star clip'
    },
    Iris: {
        species: 'Human', skin: 0, hair: 'Long waves', frontHair: 'Side bangs', addOnHair: 'Side locks', customHair: '#d98283',
        eyes: 'Almond', pupilStyle: 'Gem', customEyeLeft: '#7294bf', customEyeRight: '#bf9c61', matchEyes: false,
        clothes: 'Moonlace dress', customCloth: '#40394b', wings: 'Seraph', wingColor: '#fff2df', wingAccent: '#c8a6b7',
        faceMark: 'Celestial', accessory: 'Star clip'
    }
};
function getResidentProfile(name) {
    const key = String(name || '').replace(/'s House$/, '');
    return normalizeAtelierProfile({ ...defaults, ...(residentProfiles[key] || {}), name: key });
}
window.TogetherwoodResidentProfiles = residentProfiles;
window.getResidentProfile = getResidentProfile;
for (const plot of Community.plots) {
    const status = Community.state(plot);
    locations.push({ ...plot, name: status === 'built' ? 'Library' : status === 'garden' ? plot.garden : status === 'reserved' ? 'Library project' : 'Open plot', kind: status === 'built' ? 'shop' : 'community', status, color:'#638b72' });
}
// Shared street network, with short front-door approaches rather than a
// separate road from each destination to the center of town.
const routes = [
    [[820,1040],[820,1160]],
    [[820,1090],[1245,1090]],
    [[1024,1370],[1245,1370],[1245,1350]],
    [[1024,190],[1024,930],[1135,930],[1135,1160],[1024,1160],[1024,1495]],
    [[520,510],[520,300],[440,270],[440,240]],
    [[520,510],[1710,510]],
    [[520,510],[520,1160]],
    [[220,865],[1820,865]],
    [[230,1160],[1810,1160]],
    [[1710,510],[1710,1495]],
    [[520,1495],[1710,1495]],
    [[420,1160],[420,1330],[460,1330],[460,1495],[520,1495]],
    [[520,1495],[520,1915],[1500,1915]],
    [[440,1915],[520,1915]],
    [[1175,1495],[1175,1915]],
    [[990,1915],[1024,1915],[1024,2000]],
    [[1175,1740],[1590,1740],[1590,1718]],
    [[1710,625],[1810,625]],
    [[1190,375],[1024,375]],
    [[390,475],[390,510],[520,510]],
    [[460,1495],[460,1525],[400,1525]],
    [[1350,1715],[1350,1740]]
];
const streetY = {
    'Restaurant':865, 'Hotel':865, 'Nursery':1160, 'Grocery':1160,
    'General Store':1495, 'Your Home':1915,
    'Farm':510, "Maple's House":1160, "Oliver's House":510,
    "Mochi's House":1915, "Finn's House":865, "Honey's House":510,
    "Willow's House":375, "Poppy's House":625, "Luna's House":1160,
    library:865, north:865, east:865, west:1160, south:1915, orchard:1915
};
// Stable world seed per local save, independent of character appearance or date.
const WorldLayout = (() => {
    const key='togetherwood.world.layout.v17';
    let seed=0;
    try { const saved=localStorage.getItem(key); if(saved!==null && /^\d+$/.test(saved)) seed=Number(saved)>>>0; else { seed=crypto.getRandomValues(new Uint32Array(1))[0]; localStorage.setItem(key,String(seed)); } } catch {}
    const style=seed%3;
    function apply(){
        // Exchange identities only between vetted lots. Keep quest-critical shops, home and roads fixed.
        for(const group of [["Maple's House","Oliver's House","Mochi's House","Finn's House","Honey's House","Willow's House","Poppy's House","Luna's House"],['Thread & Thistle','Adventure Guild','Petal & Fern Salon']]){
            const slots=group.map(name=>locations.find(p=>p.name===name));
            const identities=slots.map(p=>({name:p.name,color:p.color}));
            const shift=seed===0?0:1+((seed>>> (group.length===8?3:11))%(group.length-1));
            const approaches=slots.map(p=>streetY[p.name]);
            slots.forEach((p,i)=>Object.assign(p,identities[(i+shift)%slots.length]));
            slots.forEach((p,i)=>{ if(approaches[i]!==undefined)streetY[p.name]=approaches[i]; });
        }
    }
    const groves=[ [110,275,160,110],[755,260,125,120],[1400,245,100,100],[335,650,95,120],[670,970,95,90],[1850,780,110,95],[220,1500,120,130],[720,1630,130,95],[1200,1830,90,75],[1900,1240,80,130],[900,600,110,85],[1360,1270,90,75] ];
    function plantingPoints(spacing=48){const points=[];for(const [i,[cx,cy,rx,ry]] of groves.entries()){const offset=((seed>>> (i%24))%19)-9;for(let y=-ry;y<=ry;y+=spacing)for(let x=-rx;x<=rx;x+=spacing){if((x/rx)**2+(y/ry)**2>1)continue;points.push([cx+x+offset+(Math.round(y/spacing)%2)*spacing/2,cy+y+offset,(i+style)%7]);}}return points;}
    return {seed,style,apply,plantingPoints};
})();
WorldLayout.apply();
// The west plot sits away from Maple's roof and front garden.
// Empty plots get no driveway until they have an actual use.
for (const p of locations) {
    const y = streetY[p.id || p.name];
    if (y === undefined || (p.kind === 'community' && p.status === 'empty')) continue;
    if (['house','shop','farm'].includes(p.kind)) {
        routes.push([[p.x,p.y+24],[p.x,y]]);
    } else if (p.kind === 'community') {
        routes.push([[p.x,p.y+42],[p.x,y]]);
    }
}
