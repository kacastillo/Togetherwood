const $ = id => document.getElementById(id);
const C = { skin: ['#ffdfc9', '#f4c8ad', '#e3ad8b', '#c98d68', '#a76c4e', '#754a38'], fur: ['#f9e6ce', '#d7b18a', '#b48461', '#e49a60', '#9e9ba7', '#725b50', '#f3c9ce', '#a4b49b'], hair: ['#59463e', '#846252', '#b58b70', '#e4bc83', '#e9d8c5', '#a4a0ad', '#b2a0c5', '#deaaa9', '#819baf', '#9ba77e'], eye: ['#70543e', '#3c2f2f', '#b78c55', '#81925b', '#789cb1', '#9178a4', '#e07aa8', '#7ac7b5'], cloth: ['#a9ba7d', '#f7c8b2', '#c2a4d8', '#efa96c', '#f9f6f0', '#7ec8e3', '#70543e', '#8f9779', '#d8a15b', '#bcd4f6'] };
const defaults = { wingColor: '#91c9e5', wingAccent: '#f2d9ed', hornColor: '#554753', hairAccent: '#e6d8f5', hairPattern: 'Solid', faceMark: 'None', wardrobeGroup: 'All', top: 'Embroidered vest', lower: 'Pleated skirt', sleeve: 'Puff', topColor: '#839578', lowerColor: '#78677b', sleeveColor: '#f1dfce', shoeColor: '#725749', pupilColor: '#382939', irisAccent: '#e6c5ef', species: 'Human', earStyle: 'Species default', tailStyle: 'Species default', hornStyle: 'Species default', wings: 'None', bottoms: 'Matching outfit', shoes: 'Boots', socks: 'Cream', extraAccessory: 'None', skin: 0, fur: 0, height: 50, build: 50, outerwear: 'None', outerColor: '#78845a', hair: 'None', backHair: 'Matching style', frontHair: 'Matching style', addOnHair: 'None', hairColor: 5, customHair: null, ombre: false, ombreColor: '#deaaa9', ombreAmount: 50, eyes: 'Round', pupilStyle: 'Oval', matchEyes: true, eyeColorLeft: 0, eyeColorRight: 0, customEyeLeft: null, customEyeRight: null, nose: 'Button', mouth: 'Smile', brows: 'Soft', blush: true, freckles: false, clothes: 'Ferntrail mantle', cloth: 0, customCloth: null, accessory: 'None', hat: 'None', name: '', expression: 'Neutral' };
let state = { ...defaults };
try {
    const old = JSON.parse(localStorage.getItem('togetherwood.studio.v1'));
    if (old && typeof old === 'object') {
        state = { ...defaults, ...old };
        if (typeof old.eyeColor === 'number' && typeof old.eyeColorLeft !== 'number') {
            state.eyeColorLeft = old.eyeColor;
            state.eyeColorRight = old.eyeColor;
        }
        if (old.customEye) {
            state.customEyeLeft = old.customEye;
            state.customEyeRight = old.customEye;
        }
    }
}
catch { }
if (state.species === 'Hybrid') state.species = 'Fox';
if (state.hair === 'Bald') state.hair = 'None';
if(typeof Wardrobe !== 'undefined') Wardrobe.enforce(state);
// The illustrated collection is separate from the legacy studio and demo saves.
try {
    const isDemo = sessionStorage.getItem('togetherwood.demo') === '1';
    const selected = JSON.parse(localStorage.getItem('togetherwood.illustrated.active.v1') || 'null');
    if (!isDemo && selected?.appearance && typeof selected.portrait === 'string' && selected.portrait.startsWith('data:image/png;base64,')) {
        const a = selected.appearance;
        state = {...state, name: String(a.name || '').slice(0,40), illustratedPortrait: selected.portrait, illustratedSlot: selected.slot, illustratedAppearance: a};
    }
} catch { /* Keep legacy profile if storage is unavailable. */ }
try { if(sessionStorage.getItem('togetherwood.demo')==='1' && ['localhost','127.0.0.1','[::1]'].includes(location.hostname)){const look=JSON.parse(localStorage.getItem('togetherwood.demo.nature.v1')||'{}').plaza?.looks?.demo;if(look)Object.assign(state,look);} } catch {}
let history = [], future = [], tab = 'Hair', zoomed = false;
const species = ['Human', 'Cat', 'Dog', 'Rabbit', 'Fox', 'Bear', 'Deer', 'Sheep', 'Goat'];
const hair = ['None', 'Fluffy', 'Side part', 'Bob', 'Long waves', 'Bun', 'Twin tails', 'Braids', 'Straight', 'Curly', 'Wild wolf', 'Comet fringe', 'Asymmetric sweep', 'Rose buns', 'Feathered mullet'];
const hairAddOns = ['None', 'Ahoge', 'Side locks', 'Ribbon clip', 'Mini braid'];
const frontStyles = ['Matching style', 'Straight bangs', 'Side bangs', 'Curtain bangs', 'Wispy bangs', 'Swept back', 'No bangs', 'Comet fringe', 'Asymmetric sweep', 'Wild wolf'];
const canHair = s => true;
const validColor = (v, f) => /^#[0-9a-f]{6}$/i.test(v || '') ? v : f;
const hairValue = s => validColor(s.customHair, C.hair[s.hairColor] || C.hair[0]);
const clothValue = s => validColor(s.customCloth, C.cloth[s.cloth] || C.cloth[0]);
const leftEyeValue = s => validColor(s.customEyeLeft, C.eye[s.eyeColorLeft] || C.eye[0]);
const rightEyeValue = s => validColor(s.customEyeRight, C.eye[s.eyeColorRight] || C.eye[0]);
const clothes = ['Ferntrail mantle','Dewthread tunic','Cardigan', 'Overalls', 'Garden dress', 'Sailor', 'Hoodie', 'Explorer', 'Woodland cloak', 'Witch dress', 'Tailored vest', 'Linen tunic', 'Ruffled blouse', 'Long coat', 'Festival kimono', 'Work apron', 'Cottage pinafore', 'Moonlace dress', 'Ribbon cardigan', 'Scholar uniform', 'Traveler coat', 'Mushroom poncho','Mix & match','Rose court','Moon priestess','Forest ranger','Royal guard','Rain traveler','Bakery uniform'];
const wardrobeGroups={Feminine:['Garden dress','Witch dress','Ruffled blouse','Cottage pinafore','Moonlace dress','Ribbon cardigan','Rose court','Moon priestess'],Masculine:['Explorer','Tailored vest','Linen tunic','Long coat','Traveler coat','Forest ranger','Royal guard'],Neutral:['Cardigan','Overalls','Sailor','Hoodie','Woodland cloak','Festival kimono','Work apron','Scholar uniform','Mushroom poncho','Rain traveler','Bakery uniform','Mix & match']};
const eyes = ['Round', 'Almond', 'Sleepy', 'Happy', 'Sparkly', 'Droopy'];
const noses = ['Button', 'Tiny', 'Triangle', 'Round', 'Heart', 'None'];
const mouths = ['Smile', 'Neutral', 'Cat smile', 'Pout', 'Open', 'Fangs'];
const accessories = ['None', 'Round glasses', 'Monocle', 'Cat-ear glasses', 'Bow', 'Flower clip', 'Star clip', 'Satchel', 'Scarf', 'Eye mask', 'Bandage'];
const hats = ['None', 'Beret', 'Frog hat', 'Flower crown', 'Horns', 'Beanie', 'Mushroom cap', 'Straw hat', 'Ribbon headband'];
const expr = ['Neutral', 'Happy', 'Surprised', 'Sleepy'];
const icons = { Outerwear: '<path d="M8 3L3 9L5 22L12 18L19 22L21 9L16 3Z"/>', Body: '<circle cx="12" cy="5" r="3"/><path d="M7 21l1-8-3 2 1-5 6-2 6 2 1 5-3-2 1 8m-5-7v7"/>', Face: '<circle cx="12" cy="12" r="9"/><path d="M8 10h.1m8 0h.1m-7 5q3 3 6 0"/>', Hair: '<path d="M5 17Q0 5 9 3Q17-1 21 8L19 20 15 17 17 9Q11 14 6 9Z"/>', Clothes: '<path d="M8 4l4 3 4-3 6 5-4 5-2-2v9H8v-9l-2 2-4-5Z"/>', Extras: '<path d="m12 2 3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z"/>' };

function normalizeAtelierProfile(p) {
    const value = {...defaults, ...p};
    if (value.species === 'Hybrid') value.species = 'Fox';
    if (value.hair === 'Bald') value.hair = 'None';
    if (p && typeof p.eyeColor === 'number' && typeof p.eyeColorLeft !== 'number') value.eyeColorLeft = value.eyeColorRight = p.eyeColor;
    if (p && p.customEye) value.customEyeLeft = value.customEyeRight = p.customEye;
    return value;
}
