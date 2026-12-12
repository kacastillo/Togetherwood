// Original vector merchandise. Each product is rendered as a small illustrated object.
const ProductArt = (() => {
    const ink = '#82634e';
    const rect = (x,y,w,h,fill,r=3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
    const ellipse = (x,y,rx,ry,fill) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
    const path = (d,fill) => `<path d="${d}" fill="${fill}"/>`;
    const leaf = (x,y) => path(`M${x} ${y}q-15 -17 -20 -3q9 9 20 3q18 -16 21 -2q-10 9 -21 2`,'#86a477');
    const label = (name,x=60,y=76) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia,serif" font-size="10" font-weight="bold" fill="${ink}" stroke="none">${name}</text>`;
    const carton = (color,word) => path('M35 33L46 15H76L88 33V101H35Z','#fff6de')+path('M35 33L46 15H76L65 33Z',color)+path('M65 33L76 15L88 33V101L65 101Z','#dfcbb4')+rect(39,44,23,43,color)+label(word,51,67)+rect(48,10,20,7,'#eee3cb');
    const bag = (color,word) => path('M34 19H86L82 30L91 99Q60 108 29 99L38 30Z',color)+rect(39,40,42,42,'#fff4d7',6)+label(word,60,65)+path('M34 22H86M30 97H90','none');
    const bottle = (color,word) => rect(49,12,22,13,'#b88b65')+path('M49 25H71V37Q85 42 85 54V98Q60 108 35 98V54Q35 42 49 37Z',color)+rect(39,56,42,26,'#fff1d3',5)+label(word,60,73)+path('M43 44V53M43 86V95','none');
    const pot = (color) => leaf(60,48)+ellipse(60,34,15,19,color)+ellipse(44,42,12,11,color)+ellipse(77,43,12,12,color)+path('M36 58H84L77 99H43Z','#ce9875')+rect(32,54,56,11,'#e5b18d');
    function art(name) {
        let s;
        switch(name) {
            case 'Milk': s=carton('#a8c7db','MILK');break;
            case 'Butter': s=path('M22 64L76 48L98 65L98 89L44 105L22 87Z','#efcf78')+path('M22 64L76 48L98 65L44 81Z','#fff0aa')+path('M44 81L98 65V89L44 105Z','#e2b65f')+label('BUTTER',61,75);break;
            case 'Eggs': s=path('M17 69H103L94 99H26Z','#c3ad91')+[35,60,85].map(x=>ellipse(x,65,13,20,'#f8ebd3')).join('')+path('M17 73L29 88H92L103 73Z','#ddc5a5');break;
            case 'Yogurt': s=path('M34 43H86L78 99H42Z','#e8c6d3')+ellipse(60,43,29,8,'#fff5e2')+rect(43,62,34,23,'#fff5e2')+label('YOGURT',60,76);break;
            case 'Cheese': s=path('M21 67L73 42L101 69V96H21Z','#eec05e')+path('M21 67L73 42L101 69Z','#ffe69c')+[[38,83],[65,90],[87,80],[68,60]].map(([x,y])=>ellipse(x,y,5,4,'#c99b48')).join('');break;
            case 'Bread': case 'Honey Toast': s=path('M26 99V53Q7 33 30 25Q60 11 89 25Q113 36 94 54V99Z','#c98b56')+path('M34 91V48Q20 34 35 32Q60 22 84 32Q99 37 86 48V91Z','#f5dba4')+(name==='Honey Toast'?rect(45,48,30,25,'#efbd69',6):'');break;
            case 'Flour': s=bag('#e9c8a2','FLOUR');break;
            case 'Sugar': s=bag('#b7d6d9','SUGAR');break;
            case 'Driftseed Tea': s=bottle('#b1c5d4','DRIFT');break;
            case 'Berry Tea': s=bottle('#b98ca8','BERRY');break;
            case 'Apple Juice': s=bottle('#e2b36b','APPLE');break;
            case 'Garden Boba': s=path('M35 34H85L77 100H43Z','#c1cd92')+rect(32,29,56,10,'#e5ba88')+rect(65,8,7,25,'#b78fa5')+[[50,84],[60,91],[70,84],[57,75],[72,72]].map(([x,y])=>ellipse(x,y,5,5,'#927365')).join('');break;
            case 'Mushroom Soup': s=ellipse(60,63,43,16,'#f1d49a')+path('M17 63Q20 102 60 102Q100 102 103 63Z','#b9c9bc')+ellipse(60,62,37,11,'#e6b983')+ellipse(47,59,10,5,'#9e765a')+ellipse(73,64,9,5,'#f6e3b8');break;
            case 'Berry Pastry': case 'Honeycloud Pastry': s=path('M31 65H89L79 100H41Z','#d9a36c')+path('M28 64Q24 48 44 45Q34 28 60 23Q82 28 77 43Q100 47 92 64Z',name==='Berry Pastry'?'#d9a3b9':'#f3d994')+ellipse(60,24,8,8,'#bf7b89');break;
            case 'Carrot Bundle': s=[34,59,84].map(x=>path(`M${x-11} 43Q${x} 34 ${x+11} 43L${x} 99Z`,'#de9863')+leaf(x,42)).join('');break;
            case 'Garden Greens': s=leaf(60,73)+ellipse(44,49,17,27,'#a5b984')+ellipse(76,48,17,29,'#90aa77')+ellipse(60,64,18,31,'#b4c995');break;
            case 'Fruit Basket': s=[36,59,84].map((x,i)=>ellipse(x,55-i%2*12,16,17,['#d69b93','#e4c779','#a7bc85'][i])).join('')+path('M19 64H101L90 100H30Z','#c7a078')+path('M25 76H95M29 87H91M42 66L47 99M60 66V99M78 66L73 99','none');break;
            case 'Wooden Chair': s=rect(37,18,46,43,'#ca9e75')+rect(43,24,34,29,'#e7c49a')+rect(34,58,52,13,'#b78c66')+rect(37,71,8,31,'#a98260')+rect(76,71,8,31,'#a98260');break;
            case 'Cozy Sofa': s=rect(18,35,84,59,'#a8be9b',12)+rect(25,45,70,34,'#d0dcbc',7)+rect(13,59,17,34,'#92ad8b',6)+rect(90,59,17,34,'#92ad8b',6)+rect(25,94,8,9,'#9b785c')+rect(86,94,8,9,'#9b785c');break;
            case 'Reading Lamp': s=rect(57,45,6,48,'#a18b73')+ellipse(60,96,21,6,'#b48c69')+path('M39 19H81L94 57H26Z','#f2d492');break;
            case 'Petal Rug': s=ellipse(60,67,46,30,'#d4a5b8')+ellipse(60,67,37,22,'#f0d4ce')+[0,1,2,3,4].map(i=>ellipse(60+12*Math.cos(i*1.256),67+10*Math.sin(i*1.256),7,6,'#d5a3b3')).join('')+ellipse(60,67,5,5,'#e3c47e');break;
            case 'Flower Shelf': s=rect(18,22,84,78,'#cba57c')+rect(24,30,72,61,'#f1d8af')+rect(24,59,72,5,'#ab815e')+ellipse(42,46,10,10,'#93ac81')+rect(34,48,16,10,'#c99775')+ellipse(77,77,12,12,'#cba4bc')+rect(69,80,16,10,'#c99775');break;
            case 'Flower Pot': s=path('M32 41H88L78 99H42Z','#d9a27e')+rect(27,36,66,14,'#ebbc98');break;
            case 'Hydrangea Bush': s=pot('#b5acd8');break;
            case 'Fruit Sapling': s=rect(57,39,6,49,'#ad8764')+ellipse(60,35,27,24,'#a1bb87')+ellipse(46,39,6,6,'#db9b8d')+ellipse(74,29,6,6,'#db9b8d')+path('M37 78H83L75 104H45Z','#d8aa87');break;
            default: {
                const seed=name.replace(' Seeds','');
                const colors={Blossom:'#dda8b9',Fern:'#9cb88c',Tulip:'#d3a3af',Sunflower:'#e5c67a',Lavender:'#b9a7d1',Carrot:'#e2ac7a',Basil:'#96b18a',Mint:'#a5c8b6',Tomato:'#d99b8d'};
                s=rect(31,16,58,88,'#e9dfc5')+rect(36,22,48,59,colors[seed]||'#b2c49b')+leaf(60,62)+ellipse(60,47,10,10,'#fff0c9')+label(seed,60,94);
            }
        }
        return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="60" cy="108" rx="37" ry="5" fill="#806d55" opacity=".13"/><g stroke="${ink}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${s}</g></svg>`;
    }
    function element(name) {
        const span=document.createElement('span');
        span.className='merch-art';span.innerHTML=art(name);return span;
    }
    return {element,art};
})();
