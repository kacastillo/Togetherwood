// Single source of truth for the playable geography and both maps.
const SIZE = 2048;
const locations = [
    { name: 'Town Plaza', x: 1024, y: 1040, kind: 'plaza', color: '#81748c' },
    { name: 'Restaurant', x: 1130, y: 735, kind: 'shop', color: '#bd6a67' },
    { name: 'Hotel', x: 1500, y: 735, kind: 'shop', color: '#b77a9e' },
    { name: 'Nursery', x: 650, y: 1080, kind: 'shop', color: '#79a397' },
    { name: 'Grocery', x: 1450, y: 1080, kind: 'shop', color: '#6485b1' },
    { name: 'General Store', x: 810, y: 1410, kind: 'shop', color: '#9878aa' },
    { name: 'Arcade', x: 1610, y: 1390, kind: 'shop', color: '#b78bb0' },
    { name: 'Your Home', x: 990, y: 1780, kind: 'house', color: '#b98761' },
    { name: 'Campground', x: 390, y: 400, kind: 'camp', color: '#e2bb79' },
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
    ['Mochi', 'Cat', 4, 2, 440, 1890], ['Finn', 'Hybrid', 2, 0, 390, 480],
    ['Honey', 'Bear', 2, 3, 1130, 815], ['Willow', 'Deer', 1, 0, 1024, 280],
    ['Poppy', 'Dog', 1, 8, 1560, 440], ['Luna', 'Hybrid', 0, 2, 400, 1530]
];
for (const plot of Community.plots) {
    const status = Community.state(plot);
    locations.push({ ...plot, name: status === 'built' ? 'Library' : status === 'garden' ? plot.garden : status === 'reserved' ? 'Library project' : 'Open plot', kind: status === 'built' ? 'shop' : 'community', status, color:'#638b72' });
}
const routes = locations.slice(1).filter(p => !['waterfall','bridge'].includes(p.kind)).map(p => [[p.x, p.y + (p.kind === 'woods' ? 30 : 75)], [p.x, 1040], [1024, 1040]]);
