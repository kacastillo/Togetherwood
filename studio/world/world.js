// Keep world helpers separate from the character renderer.
(async () => {
    await EnvironmentArt.load();
    EnvironmentArt.controls();
    const landscape=EnvironmentArt.style!=='legacy';
    if(landscape){routes.push([[1455,1915],[1455,1980]]);await LandscapeV14.load();LandscapeV14.setup(routes);}
    // Pixel-art village prototype. Canvas coordinates are native pixels, scaled crisply.
    const canvas = $('world'), ctx = canvas.getContext('2d');
    const terrain = document.createElement('canvas');
    terrain.width = terrain.height = SIZE;
    const t = terrain.getContext('2d');
    let seed = (2841 ^ WorldLayout.seed) >>> 0;
    function random() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }
    function box(g, x, y, w, h, color) { g.fillStyle = color; g.fillRect(Math.round(x), Math.round(y), w, h); }
    function ellipse(g, x, y, rx, ry, color) { g.fillStyle = color; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); }
    function polygon(g, points, color) { g.fillStyle = color; g.beginPath(); points.forEach(([x,y],i) => i ? g.lineTo(x,y) : g.moveTo(x,y)); g.closePath(); g.fill(); }
    function path(g, points, color, width) { g.strokeStyle = color; g.lineWidth = width; g.lineJoin = g.lineCap = 'round'; g.beginPath(); points.forEach(([x,y],i) => i ? g.lineTo(x,y) : g.moveTo(x,y)); g.stroke(); }
    const obstacles = [], objects = [], fruitTrees = [], lights = [], buildingBounds = [];
    function solid(x,y,w,h) { obstacles.push({x,y,w,h}); }
    function protectedRoute(x,y,r=0){return routes.some(route=>route.slice(1).some((b,i)=>segmentDistance(x,y,route[i],b)<r+22));}
    function safeDecoration(x,y,w,h){return !landscape||(!protectedRoute(x+w/2,y+h/2,Math.hypot(w,h)/2)&&!LandscapeV14.reserved(x+w/2,y+h/2,Math.hypot(w,h)/2));}
    function sprite(w,h,draw) { const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d')); return c; }
    function place(img,x,y) { objects.push({img,x,y}); }
    const trees = ['#6c9a53','#9ebc63','#cc9761','#c888a0'].map((color,i)=>sprite(56,76,g=>{
        ellipse(g,28,69,24,6,'#557b4a66');
        polygon(g,[[19,43],[37,43],[35,64],[43,69],[13,69],[21,62]],'#594e40');
        box(g,23,46,10,20,'#987052'); box(g,25,53,3,11,'#bb8a5d');
        polygon(g,[[8,12],[15,5],[39,5],[48,13],[54,29],[54,45],[46,55],[10,55],[2,45],[2,27]],'#3c594a');
        ellipse(g,28,31,25,25,'#477b58'); ellipse(g,28,23,22,19,color);
        ellipse(g,23,16,13,8,i===3?'#ecb4bd':i===2?'#edbb77':'#bfd484');
        for(let j=0;j<12;j++){const x=9+Math.floor(random()*38),y=26+Math.floor(random()*19); box(g,x,y,3,2,'#365e4b44');}
    }));
    // Additional silhouettes: conifer, willow, and flowering magnolia.
    trees.push(sprite(56,76,g=>{
        ellipse(g,28,69,23,6,'#557b4a66');
        box(g,24,43,8,25,'#805e44');
        for(const [y,w] of [[37,53],[23,44],[9,32]]){
            polygon(g,[[28,y-9],[28-w/2,y+19],[28+w/2,y+19]],'#365d4d');
            polygon(g,[[28,y-5],[31-w/2,y+15],[25+w/2,y+15]],'#64956a');
            path(g,[[28,y-1],[35-w/2,y+11],[28,y+8]],'#a3bd79',2);
        }
    }),sprite(56,76,g=>{
        ellipse(g,28,69,25,6,'#557b4a66');box(g,24,32,9,36,'#896447');
        ellipse(g,28,26,26,22,'#46745b');ellipse(g,26,21,22,17,'#96b66b');
        for(let i=0;i<9;i++){const x=5+i*5;path(g,[[x,27],[x+2,43],[x-1,55+(i%3)*4]],i%2?'#789f59':'#537d51',4);}
        ellipse(g,21,13,12,5,'#c3d58b');
    }),sprite(56,76,g=>{
        ellipse(g,28,69,24,6,'#557b4a66');box(g,24,37,9,31,'#987052');
        for(const [x,y,r] of [[14,31,13],[41,30,13],[28,16,17],[28,37,16]]){
            ellipse(g,x,y,r,r-2,'#9b657e');ellipse(g,x,y-3,r-2,r-4,'#e9a8bb');
            ellipse(g,x-3,y-6,r/2,r/3,'#f6d0d5');
        }
        for(let i=0;i<12;i++)flower(g,10+(i*13)%36,12+(i*7)%30,'#fff1e6');
    }));
    trees.forEach((img,i)=>EnvironmentArt.replace(img,EnvironmentArt.config.trees?.[i]));
    const canopyVariants = [...trees];
    const treeFamilies = { broad: trees[0], orchard: trees[1], amber: trees[2], pine: trees[4], willow: trees[0], blossom: trees[3] };
    const scaledTreeCache = new Map();
    function scaledTree(img, scale = 1) {
        if (Math.abs(scale - 1) < 0.001) return img;
        const key = `${trees.indexOf(img)}:${scale.toFixed(2)}`;
        if (!scaledTreeCache.has(key)) {
            scaledTreeCache.set(key, sprite(Math.round(img.width * scale), Math.round(img.height * scale), g => {
                g.imageSmoothingEnabled = false;
                g.drawImage(img, 0, 0, g.canvas.width, g.canvas.height);
            }));
        }
        return scaledTreeCache.get(key);
    }
    function flower(g,x,y,color='#fff2d5') { box(g,x+2,y+3,1,5,'#648c49'); box(g,x,y+1,5,3,color); box(g,x+1,y,3,5,color); box(g,x+2,y+2,1,1,'#e5ac4c'); }
    // Public buildings use distinct silhouettes and display items within their existing lots.
    function storefront(p) {
        const designs = {
            'Nursery': ['#588d76','#b9ded0','#e9b3c2','NURSERY'],
            'Grocery': ['#d6a34f','#fff0bb','#b85e43','GROCERY'],
            'General Store': ['#805c48','#e0b88b','#ab805c','GENERAL STORE'],
            'Restaurant': ['#a85d50','#f5d0a5','#e89978','RESTAURANT'],
            'Library': ['#526e99','#e8d9bb','#8b9d72','LIBRARY'],
            'Hotel': ['#957198','#f3d8ca','#c08a92','HOTEL'],
            'Witch Cottage': ['#a87895','#f4d9ce','#d7a6b5','WITCH COTTAGE'],
            'Arcade': ['#65518b','#e0b5d8','#f4ce71','ARCADE'],
            'Thread & Thistle': ['#a47789','#f1d6c2','#d2a8a7','TAILOR'],
            'Adventure Guild': ['#627c54','#dfc8a1','#a48b54','GUILD'],
            'Petal & Fern Salon': ['#b99370','#f4e3cb','#b7bd90','SALON']
        };
        const [roof,wall,accent,label] = designs[p.name];
        const w=142,h=142, mid=71;
        const image=sprite(w,h,g=>{
            const rect=(x,y,a,b,c)=>box(g,x,y,a,b,c);
            const poly=(pts,c)=>polygon(g,pts,c);
            const windowAt=(x,y,a=24,b=26)=>{
                rect(x-2,y-2,a+4,b+4,'#594b47');rect(x,y,a,b,'#93c6cc');
                rect(x+3,y+3,a-6,3,'#e0f1db');rect(x+a/2-1,y,2,b,'#f3dfbd');
                rect(x,y+b/2, a,2,'#f3dfbd');rect(x-3,y+b,a+6,4,'#966f53');
            };
            const pot=(x,y,c)=>{rect(x,y,13,11,'#986044');rect(x-2,y,17,3,'#d59c71');ellipse(g,x+6,y-4,9,6,'#55845a');flower(g,x+2,y-11,c);flower(g,x+8,y-8,c);};
            ellipse(g,71,135,68,6,'#4d704955');
            rect(8,51,126,83,'#594b47');rect(11,54,120,77,wall);
            for(let y=57;y<131;y+=9)rect(13,y,116,1,'#85694b22');
            // Distinct roof silhouettes, with pixel-scale tile and timber details.
            if(p.name==='Witch Cottage'){
                poly([[2,55],[28,30],[70,2],[105,26],[140,55]],'#594b47');
                poly([[7,53],[31,32],[70,8],[102,30],[135,53]],roof);
                for(let j=0;j<8;j++){const x=32+j*11,y=39-Math.max(0,25-Math.abs(x-70)*.65);ellipse(g,x,y,2,2,'#f6d69a');}
                ellipse(g,70,36,9,9,'#f3d89b');ellipse(g,74,33,8,8,roof);
            } else if(p.name==='Hotel'){
                rect(13,17,116,47,'#594b47');rect(17,21,108,43,wall);
                poly([[4,22],[24,3],[118,3],[138,22]],'#594b47');poly([[10,19],[27,6],[115,6],[132,19]],roof);
                for(let x=24;x<120;x+=9)rect(x,8,1,11,'#594b4744');
                windowAt(27,29,20,17);windowAt(95,29,20,17);windowAt(61,29,20,17);
                rect(18,49,106,4,'#a77e65');for(let x=20;x<124;x+=7)rect(x,43,2,10,'#f3dfbd');
            }else if(p.name==='Nursery'){
                poly([[3,55],[71,5],[139,55]],'#435f54');poly([[9,51],[71,11],[133,51]],'#a9d4c6');
                for(let x=24;x<133;x+=17)path(g,[[71,11],[x,51]],'#588d76',2);
                rect(25,36,92,2,'#588d76');
                for(let x=16;x<130;x+=23){rect(x,75,19,44,'#9fcac0');rect(x+8,75,2,44,'#588d76');}
            }else if(p.name==='Arcade'){
                rect(4,27,134,29,'#453e66');rect(7,30,128,22,roof);rect(11,33,120,3,'#f0afcf');rect(11,47,120,3,'#8cd8cd');
                for(let x=15;x<130;x+=15)rect(x,28,4,4,accent);
                rect(53,9,36,21,'#453e66');rect(56,12,30,15,'#b9e0cb');rect(62,17,18,4,'#65518b');rect(69,12,4,14,'#65518b');
            }else if(p.name==='Grocery'){
                poly([[2,54],[2,34],[41,34],[71,6],[103,34],[140,34],[140,54]],'#594b47');
                poly([[7,51],[7,38],[43,38],[71,12],[101,38],[135,38],[135,51]],roof);
                for(let y=39;y<52;y+=5)rect(8,y,126,1,'#69444b77');
                windowAt(64,27,14,17);
            }else if(p.name==='Restaurant'){
                poly([[2,55],[9,35],[29,25],[44,25],[71,4],[99,25],[117,25],[140,55]],'#594b47');
                poly([[8,51],[14,38],[31,29],[46,29],[71,10],[97,29],[114,29],[133,51]],roof);
                ellipse(g,71,34,13,15,'#594b47');ellipse(g,71,34,10,12,'#b6d7cf');rect(70,23,2,22,'#e9d4ad');rect(61,33,20,2,'#e9d4ad');
                rect(109,13,14,25,'#885d4b');rect(106,12,20,5,'#594b47');for(let y=16;y<33;y+=5)rect(109,y,14,1,'#bd9a7d');
            }else if(p.name==='Library'){
                poly([[1,55],[24,25],[46,25],[46,13],[71,0],[96,13],[96,25],[118,25],[141,55]],'#594b47');
                poly([[6,52],[26,29],[50,29],[50,16],[71,5],[92,16],[92,29],[116,29],[136,52]],roof);
                ellipse(g,71,25,12,14,'#d6b47b');ellipse(g,71,25,9,11,'#a9c8ca');rect(70,15,2,20,'#f6e2b5');
            }else{
                poly([[1,55],[13,13],[91,13],[110,31],[139,31],[141,55]],'#594b47');
                poly([[6,51],[17,17],[88,17],[107,35],[135,35],[136,51]],roof);
                for(let y=20;y<51;y+=6){const a=y<35?18:8;rect(a,y,y<35?70:124,1,'#d7ae8555');}
                rect(20,43,4,86,'#78553c');rect(118,43,4,86,'#78553c');
            }
            rect(19,58,104,17,'#594b47');rect(21,60,100,13,accent);rect(23,61,96,11,'#fff0d1');
            g.fillStyle='#594638';g.font='bold 10px monospace';g.textAlign='center';g.fillText(label,71,70);
            windowAt(23,85);windowAt(95,85);
            rect(58,92,26,42,'#594b47');rect(61,95,20,36,roof);rect(65,98,12,16,'#b8d9cf');rect(76,119,3,3,'#f5d184');
            // Individual facade materials and floral trim stay inside the sprite footprint.
            for(const x of [12,126]){rect(x,91,3,23,accent);rect(x-1,91,5,2,'#f5d7aa');}
            if(p.name==='Grocery'||p.name==='Restaurant'||p.name==='Library'){
                for(let j=0;j<12;j++){const x=15+j*10,y=76+Math.sin(j*.9)*4;ellipse(g,x,y,5,3,'#64895f');if(j%3===0)flower(g,x,y-2,'#f0b8a7');}
            }
            if(['Grocery','Restaurant'].includes(p.name)){
                rect(10,75,122,12,'#fff0ce');for(let x=10;x<132;x+=16)rect(x,75,8,12,accent);
                for(let x=10;x<132;x+=8)ellipse(g,x+4,87,4,3,(x-10)%16===0?accent:'#fff0ce');
            }
            if(p.name==='Nursery'){for(const x of [12,31,99,118])pot(x,121,accent);}
            else if(p.name==='Grocery'){for(const x of [13,101]){rect(x,119,28,12,'#986a45');rect(x+2,121,24,3,'#d5a36a');for(let j=0;j<5;j++)ellipse(g,x+4+j*5,118,3,4,j%2?'#d6774a':'#9bb75a');}}
            else if(p.name==='General Store'){rect(16,116,24,7,'#9b714e');rect(18,123,4,8,'#79563d');rect(34,123,4,8,'#79563d');rect(103,114,22,17,'#bc9364');rect(105,116,18,2,'#e3c18c');}
            else if(p.name==='Restaurant'){for(const x of [26,112]){rect(x-1,117,3,14,'#79563d');ellipse(g,x,117,13,5,'#bd9164');rect(x-2,111,5,5,'#fff0ce');}}
            else if(p.name==='Library'){for(const x of [14,121]){for(let y=81;y<125;y+=8)ellipse(g,x+(y%3)*2,y,5,7,'#74985e');}rect(18,123,29,6,'#a77e57');}
            else if(p.name==='Hotel'){pot(18,121,accent);pot(110,121,accent);rect(95,117,12,12,'#b48654');rect(98,114,6,4,'#805a42');}
            else {for(const x of [18,116]){rect(x,113,9,17,'#55426c');rect(x+2,115,5,7,'#e9c66e');rect(x+2,124,5,2,'#d7a8e1');}}
        });
        const newFacade=EnvironmentArt.replace(image,({'Hotel':'hotel','Restaurant':'restaurant','Grocery':'grocery','General Store':'general-store','Nursery':'greenhouse','Thread & Thistle':'plaza-tailor','Adventure Guild':'plaza-guild','Petal & Fern Salon':'plaza-salon'}[p.name]));
        place(image,p.x-w/2,p.y-h+15);
        objects[objects.length-1].shop=p.name;
        objects[objects.length-1].newFacade=newFacade;
        objects[objects.length-1].snowRoof=true;
        buildingBounds.push({x:p.x-w/2,y:p.y-h+15,w,h});
        lights.push([p.x-36,p.y-28],[p.x+36,p.y-28]);
        // Match the original shop footprint so story routes and doorway triggers remain unchanged.
        solid(p.x-62,p.y-61,124,75);
    }
    function cottage(p) {
        if (p.kind === 'shop') return storefront(p);
        const shop=p.kind==='shop', w=shop?142:(EnvironmentArt.style==='legacy'?106:p.x===440?176:p.x>=1800?190:238), h=shop?116:(EnvironmentArt.style==='legacy'?100:158);
        const image=sprite(w,h,g=>{
            ellipse(g,w/2,h-7,w/2-3,7,'#547a4866');
            box(g,10,41,w-20,h-49,'#624c46'); box(g,13,43,w-26,h-53,'#ebd3a3');
            for(let y=47;y<h-12;y+=9) box(g,14,y,w-28,1,'#d6b687');
            box(g,17,44,5,h-54,'#a97d56'); box(g,w-22,44,5,h-54,'#a97d56');
            polygon(g,[[1,42],[w/2-7,4],[w/2+7,4],[w-1,42],[w-1,48],[1,48]],'#544b4a');
            polygon(g,[[5,40],[w/2-6,8],[w/2+6,8],[w-5,40],[w-5,43],[5,43]],p.color);
            for(let y=16;y<41;y+=6){const a=Math.round((42-y)*w/76)+5;box(g,a,y,w-2*a,1,'#593f4544'); for(let x=a+8;x<w-a;x+=12)box(g,x,y+1,1,4,'#fff5df44');}
            box(g,w-34,12,11,20,'#8d6b58'); box(g,w-36,10,15,4,'#624c46'); box(g,w-32,16,2,12,'#bc9175');
            const mid=w/2; box(g,mid-12,h-42,24,35,'#624c46'); box(g,mid-9,h-39,18,32,'#a5764e'); box(g,mid+4,h-22,3,3,'#e9c879');
            for(const x of [24,w-43]){ box(g,x,57,19,21,'#6e5347');box(g,x+2,59,15,17,'#b6d8d7');box(g,x+9,59,2,17,'#f6e0b8');box(g,x+2,66,15,2,'#f6e0b8');box(g,x-2,78,23,5,'#986c4e'); for(let k=0;k<3;k++)flower(g,x+k*6,73,'#e9a2b0'); }
            if(shop){box(g,16,45,w-32,10,'#fff1d5');for(let x=16;x<w-16;x+=16)box(g,x,45,8,10,p.color);}
            box(g,mid-16,h-8,32,4,'#b39c80'); box(g,mid-14,h-7,28,2,'#ead5ad');
        });
        const resident=p.name.match(/^([A-Za-z]+)'s House$/)?.[1]?.toLowerCase();
        if(!EnvironmentArt.replace(image,p.kind==='farm'?'barn':resident?'cottage-'+resident:'cottage'))EnvironmentArt.replace(image,p.kind==='farm'?'barn':'cottage');
        place(image,p.x-w/2,p.y-h+15);
        objects[objects.length-1].snowRoof=true;
        buildingBounds.push({x:p.x-w/2,y:p.y-h+15,w,h});
        // Ground footprint, not the overhanging roof. Preserve doorstep clearance.
        solid(p.x-w/2+18,p.y-48,w-36,62);
    }
    function fence(x,y,w) {
        if(!safeDecoration(x,y,w,12))return;
        const posts = Math.max(2,Math.round(w/16)+1);
        solid(x,y,w,12);
        if(EnvironmentArt.fence(t,x,y,w))return;
        box(t,x+2,y+3,w-4,3,'#98704b');
        box(t,x+2,y+8,w-4,2,'#98704b');
        for(let i=0;i<posts;i++){
            const px=x+Math.round(i*(w-4)/(posts-1));
            box(t,px,y,4,12,'#6b4c3d');box(t,px+1,y,2,10,'#c5935f');
        }
    }
    function bench(x,y) {if(!safeDecoration(x,y+11,34,12))return;const img=sprite(34,23,g=>{box(g,2,2,30,8,'#6e4f3c');box(g,4,3,26,5,'#c79762');box(g,1,11,32,6,'#855c40');box(g,3,11,28,4,'#d4a36c');box(g,4,17,3,5,'#6e4f3c');box(g,27,17,3,5,'#6e4f3c');});EnvironmentArt.replace(img,'bench');place(img,x,y);solid(x,y+11,34,12);}
    function lamp(x,y){if(!safeDecoration(x+3,y+33,10,6))return;lights.push([x+8,y+10]);const img=sprite(16,39,g=>{box(g,6,10,4,28,'#645247');box(g,3,4,10,12,'#745d48');box(g,5,6,6,8,'#ffe3a0');polygon(g,[[1,5],[8,0],[15,5]],'#5e524b');box(g,3,36,10,3,'#645247');});EnvironmentArt.replace(img,'lamp');place(img,x,y);solid(x+3,y+33,10,6);}
    function water(x,y,rx,ry){ellipse(t,x,y,rx+9,ry+9,'#76985b');ellipse(t,x,y,rx+4,ry+4,'#d4bc8b');ellipse(t,x,y,rx,ry,'#5896b4');ellipse(t,x,y,rx-5,ry-5,'#7bb8cd');for(let j=0;j<45;j++){const a=random()*6.28,r=Math.sqrt(random())*.84;box(t,x+Math.cos(a)*rx*r,y+Math.sin(a)*ry*r,6+random()*8,1,'#b4dce0');}}
    box(t,0,0,SIZE,SIZE,'#91ad70');
    const grassPattern=EnvironmentArt.pattern(t,EnvironmentArt.config.ground);
    if(grassPattern)box(t,0,0,SIZE,SIZE,grassPattern);
    else for(let i=0;i<2200;i++){const x=random()*SIZE,y=random()*SIZE;box(t,x,y,2,1,'#a5be83');}
    if(landscape) LandscapeV14.base(t,EnvironmentArt);
    const wetlandReserve=(x,y)=>x>235&&x<650&&y<315;
    const marshWater=(x,y)=>((x-440)/175)**2+((y-155)/110)**2<1;
    const marshIsland=(x,y)=>((x-440)/64)**2+((y-108)/46)**2<1;
    const marshBridge=(x,y)=>x>=424&&x<=456&&y>=132&&y<=277;
    // Main paths connect every destination, with grass shoulders.
    // Paint plot landscaping beneath the road network.
    for(const p of locations.filter(p=>['house','shop','farm'].includes(p.kind)))cottage(p);
    // Empty community plots stay open; only completed projects have buildings.
    for (const p of locations.filter(p=>p.kind==='community')) {
        if(p.status==='garden') {
            ellipse(t,p.x,p.y,64,38,'#c8d99b');
            for(let j=0;j<24;j++) { const a=j*2.4; flower(t,p.x+Math.cos(a)*55,p.y+Math.sin(a)*29,['#e6a6bd','#fff4ce','#c2b2e5'][j%3]); }
            place(trees[p.id==='orchard'?2:6],p.x-28,p.y-69);solid(p.x-12,p.y-17,24,18);
            bench(p.x+26,p.y+10);
        } else if(p.status==='reserved') {
            ellipse(t,p.x,p.y,60,30,'#d9c99d');fence(p.x-56,p.y-22,112);
        } else {
            ellipse(t,p.x,p.y,60,30,'#b9cf8b');
        }
    }
    // Roads are painted after grass patches so plots never erase the road.
    // One continuous raster path mask: junctions join before texturing, so no stroke seams.
    function paintNetwork(g, list, material, width){
        const mask=sprite(SIZE,SIZE,c=>{for(const r of list)path(c,r,'#fff',width);});
        const m=mask.getContext('2d');const pixels=m.getImageData?.(0,0,SIZE,SIZE);
        if(pixels&&pixels.data){const d=pixels.data, original=new Uint8ClampedArray(d);for(let y=2;y<SIZE-2;y+=2)for(let x=2;x<SIZE-2;x+=2){const i=(y*SIZE+x)*4;const near=original[i+3];const edge=original[i-8+3]!==near||original[i+8+3]!==near||original[i-8*SIZE+3]!==near||original[i+8*SIZE+3]!==near;if(!edge)continue;const h=(Math.imul(x+17,73856093)^Math.imul(y+37,19349663))>>>0;if(h%5>1)continue;for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++)d[((y+dy)*SIZE+x+dx)*4+3]=near?0:255;}m.putImageData(pixels,0,0);}
        const texture=EnvironmentArt.pattern(m,material);m.globalCompositeOperation='source-in';m.fillStyle=texture||'#cbb58b';m.fillRect(0,0,SIZE,SIZE);m.globalCompositeOperation='source-over';g.drawImage(mask,0,0);
    }
    paintNetwork(t,routes,'v24-trail',36);

    if(landscape) LandscapeV14.features(t,EnvironmentArt);
    for(const p of locations.filter(p=>['house','shop','farm'].includes(p.kind))){
        // Keep the full width of the front approach clear.
        if(p.kind==='house'){fence(p.x-70,p.y+30,40);fence(p.x+30,p.y+30,40);}
    }
    // Fernbrook: redesign the creek, ponds, and local crossing with clearer banks and a stone arch bridge.
    path(t,Waterways.creek,'#63845f',66);
    path(t,Waterways.creek,'#85877b',58);
    path(t,Waterways.creek,'#b7d9ce',53);
    path(t,Waterways.creek,'#167e9e',50);
    path(t,Waterways.creek,EnvironmentArt.pattern(t,'v26-water')||'#239db0',44);
    for(const [x,y] of [[55,1170],[145,1185],[240,1207],[300,1284],[510,1219],[557,1303]]){
        if(!protectedRoute(x,y,16))EnvironmentArt.fitted(t,'rock',x-9,y-9,18,18);
    }
    const bridge = Waterways.bridge;
    t.save();t.translate((bridge.left+bridge.right)/2,(bridge.top+bridge.bottom)/2);t.rotate(Math.PI/2);
    const creekIllustrated=LandscapeV14.illustrated(t,'deck',-36,-43,72,86);t.restore();
    if(!creekIllustrated){
    // Stone arch bridge with parapets over Fernbrook creek.
    ellipse(t,(bridge.left+bridge.right)/2,bridge.bottom+10,52,14,'#5b5652');
    box(t,bridge.left-4,bridge.top+6,94,58,'#7c766f');
    box(t,bridge.left+4,bridge.top+12,76,44,'#c7c0b6');
    for(let y=bridge.top+14;y<bridge.bottom-6;y+=10){
        for(let x=bridge.left+6;x<bridge.right-10;x+=14){ box(t,x,y,12,8,((x+y)%28===0)?'#d8d2c8':'#b8b0a8'); }
    }
    for(const x of [bridge.left-2,bridge.right-8]){
        box(t,x,bridge.top+2,8,62,'#878078');
        for(let y=bridge.top+4;y<bridge.bottom;y+=16)box(t,x+1,y,6,8,'#d7d0c6');
    }
    box(t,bridge.left-2,bridge.top-8,88,5,'#8f8880');
    box(t,bridge.left-2,bridge.bottom+4,88,5,'#8f8880');
    }
    // A secluded wetland fringe; paint over the old grass and reserve its crossing.
    ellipse(t,440,165,196,136,'#81975d');ellipse(t,440,155,184,119,'#617d59');
    ellipse(t,440,155,175,110,'#345e58');ellipse(t,440,155,169,104,'#477c70');
    for(let i=0;i<700;i++){const x=260+random()*360,y=40+random()*230;if(marshWater(x,y)&&!marshIsland(x,y)&&!marshBridge(x,y))box(t,x,y,3+random()*7,1,i%2?'#68988a':'#3b6b61');}
    ellipse(t,440,108,64,46,'#798d58');ellipse(t,440,108,59,41,'#8c9d64');
    path(t,[[520,300],[440,270]],'#758a59',31);path(t,[[520,300],[440,270]],'#aaa77a',20);
    t.save();t.translate(440,204.5);t.rotate(Math.PI/2);LandscapeV14.illustrated(t,'deck',-72.5,-20,145,40);t.restore();
    for(let i=0;i<110;i++){const x=250+random()*380,y=35+random()*263;if(marshBridge(x,y)||marshIsland(x,y)||onMarshTrail(x,y))continue;if(marshWater(x,y)){ellipse(t,x,y,5,3,'#78965e');box(t,x,y,2,1,'#c2bd84');}else {box(t,x,y,2,4,'#54764d');if(i%3===0){box(t,x-1,y-3,3,4,'#f0c68e');ellipse(t,x,y-4,5,3,i%2?'#b97999':'#bb805e');}}}
    function onMarshTrail(x,y){return y>=240&&y<=320&&x>=410&&x<=550;}
    // Connected civic courtyard; the same stone texture is used throughout the district.
    const plazaOutline=[[875,984],[930,958],[1080,958],[1152,992],[1200,1050],[1200,1135],[1160,1190],[905,1190],[860,1142],[860,1030]];
    polygon(t,plazaOutline,EnvironmentArt.pattern(t,'v24-paving')||'#d5c2a3');
    // Connected stone approach, clipped to the civic courtyard footprint.
    t.save();t.beginPath();plazaOutline.forEach(([x,y],i)=>i?t.lineTo(x,y):t.moveTo(x,y));t.closePath();t.clip();paintNetwork(t,[[[820,1090],[1245,1090]],[[1024,958],[1024,1190]]],'v24-paving',44);t.restore();
    // These two structures have independent transparent sprites and existing collision footprints.
    if(safeDecoration(895,1002,50,36)){
        const fountain=sprite(84,58,g=>{if(!LandscapeV14.illustrated(g,'fountain',0,0,84,58)){ellipse(g,42,39,27,18,'#857d70');ellipse(g,42,38,21,14,'#78bdc5');}});
        place(fountain,878,980);solid(895,1002,50,36);
    }
    const gazebo=sprite(116,112,g=>{if(!LandscapeV14.illustrated(g,'gazebo',0,0,116,112)){EnvironmentArt.fitted(g,'shop',0,0,116,112);}});
    place(gazebo,966,935);objects[objects.length-1].snowRoof=true;solid(980,985,88,60);
    bench(898,1100);bench(1110,1100);bench(1150,1170);lamp(870,1120);lamp(1170,1120);lamp(925,973);lamp(1110,973);
    // Illustrated lake setpiece; preserve the original fishing approach and dock.
    if(!LandscapeV14.illustrated(t,'pond',1243,1575,214,145)){
    // Fishing pond and river border, camp, and farm furnishings.
    ellipse(t,1350,1640,113,77,'#7a9562');ellipse(t,1350,1640,106,70,'#d9c79e');ellipse(t,1350,1640,98,63,'#4b84a0');ellipse(t,1350,1640,89,54,'#91d3dc');
    for(let i=0;i<14;i++){const a=i*0.45;ellipse(t,1350+Math.cos(a)*62,1640+Math.sin(a)*34,8,4,'#67905a');}
    solid(1260,1590,180,100);for(let j=0;j<11;j++){box(t,1316+j*6,1692,5,28,'#a57a50');box(t,1317+j*6,1692,1,28,'#e7c48f');}box(t,1313,1720,70,4,'#70533e');for(const x of [1312,1380]){box(t,x,1690,4,34,'#7d6044');}
    // small fishing ledge stones
    for(const [x,y] of [[1268,1604],[1286,1587],[1428,1595],[1443,1652],[1422,1703]]) EnvironmentArt.fitted(t,'rock',x,y,22,18);
    } else {solid(1260,1590,180,100);}
    for(const [x,y,c] of [[340,360,'#eac68b'],[435,365,'#ce97a0'],[385,430,'#8ba9c5']]){const img=sprite(62,53,g=>{polygon(g,[[1,46],[30,2],[60,46]],'#695744');polygon(g,[[4,44],[30,6],[57,44]],c);polygon(g,[[22,44],[30,20],[39,44]],'#765f4c');path(g,[[30,2],[30,44]],'#fff0d3',1);});place(img,x-31,y-48);solid(x-28,y-23,56,23);}
    ellipse(t,390,425,13,9,'#927f70');polygon(t,[[381,426],[386,409],[391,417],[397,405],[400,426]],'#d78443');polygon(t,[[386,426],[391,415],[396,426]],'#ffe295');bench(410,440);
    for(let r=0;r<3;r++)for(let c=0;c<6;c++){const x=1445+c*14,y=420+r*15;box(t,x,y,12,12,'#967049');flower(t,x+3,y+2,'#b4d486');}fence(1440,475,88);
    for(let r=0;r<4;r++)for(let c=0;c<7;c++){const x=265+c*14,y=1385+r*15;box(t,x,y,12,12,'#a57f54');flower(t,x+3,y+2,r%2?'#edb4c8':'#fff3c9');}bench(280,1472); fence(260,1370,100);
    solid(265,1385,96,57);
    solid(1445,420,82,42);
    // Deliberate landscaping at residences and harbor. Use existing illustrated assets.
    if(landscape){
        for(const p of locations.filter(p=>p.kind==='house')){
            for(const side of [-1,1]){
                const x=p.x+side*49,y=p.y+44;
                if(!safeDecoration(x-16,y-8,32,16))continue;
                ellipse(t,x,y,23,13,'#d0bf8f');ellipse(t,x,y-1,20,10,'#886b49');
                for(let k=0;k<5;k++)flower(t,x-15+k*7,y-7+(k%2)*5,Nature.affinity.colors[k%3]);
            }
        }
        const harborShed=sprite(100,100,g=>{EnvironmentArt.fitted(g,'shop',0,0,100,100);});
        if(safeDecoration(1540,1947,86,40)){place(harborShed,1533,1887);solid(1540,1947,86,40);}
        for(const [x,y] of [[1400,1970],[1510,1983]]){
            if(safeDecoration(x,y,24,20)){const crate=sprite(24,24,g=>EnvironmentArt.fitted(g,'crate',0,0,24,24));place(crate,x,y-4);solid(x,y,24,20);}
        }
    }
    // Scatter vegetation away from walkways, buildings, and central plaza.
    function segmentDistance(x,y,a,b){const dx=b[0]-a[0],dy=b[1]-a[1];const u=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a[0]-u*dx,y-a[1]-u*dy);}
    // Furnish lots without blocking the path network.
    const onPath = (x, y, clearance = 30) => routes.some(r =>
        r.slice(1).some((b,i)=>segmentDistance(x,y,r[i],b)<clearance));
    const overlapsBuilding = (x,y,w,h,margin=5) => buildingBounds.some(b=>x<b.x+b.w+margin&&x+w>b.x-margin&&y<b.y+b.h+margin&&y+h>b.y-margin);
    function canPlaceTree(baseX, baseY, img) {
        return !(landscape&&LandscapeV14.reserved(baseX,baseY,Math.ceil(img.width/2)))
            && !(baseX>1190&&baseX<1830&&baseY>1510&&baseY<1780)
            && !(baseX>820&&baseX<1240&&baseY>900&&baseY<1230)
            && !(baseY<245&&Math.abs(baseX-1024)<335)
            && !wetlandReserve(baseX,baseY)
            && Waterways.distance(baseX,baseY) > 80
            && !fruitTrees.some(f=>Math.hypot(baseX-f.baseX,baseY-f.baseY)<58)
            && !locations.some(p=>Math.hypot(baseX-p.x,baseY-p.y)<100)
            && !onPath(baseX,baseY,Math.max(48,img.width/2+22))
            && !overlapsBuilding(baseX-img.width/2,baseY-img.height+7,img.width,img.height,12)
            && !obstacles.some(o=>Math.abs(baseX-(o.x+o.w/2))<46&&Math.abs(baseY-(o.y+o.h/2))<44)
            && safeDecoration(baseX-14,baseY-18,28,20);
    }
    function placeCuratedTree(baseX, baseY, kind = 'broad', scale = 1) {
        const family = treeFamilies[kind] || treeFamilies.broad;
        const img = scaledTree(family, (kind==='pine' ? 1.28 : kind==='blossom' ? 1.12 : 1.24)*Math.max(.92,Math.min(1.08,scale)));
        if (!canopyVariants.includes(img)) canopyVariants.push(img);
        if (!canPlaceTree(baseX, baseY, img)) return false;
        place(img, baseX - img.width / 2, baseY - img.height + 7);
        solid(baseX - 12, baseY - 17, 24, 18);
        return true;
    }
    function linePoints(x1, x2, y, step, wiggle = 0) {
        const pts = [];
        let i = 0;
        for (let x = x1; x <= x2; x += step) {
            pts.push([x, y + ((i % 3) - 1) * wiggle]);
            i++;
        }
        return pts;
    }
    function columnPoints(x, y1, y2, step, wiggle = 0) {
        const pts = [];
        let i = 0;
        for (let y = y1; y <= y2; y += step) {
            pts.push([x + ((i % 3) - 1) * wiggle, y]);
            i++;
        }
        return pts;
    }
    function paintCuratedForest() {
        const plan = [];
        const add = (points, kind, scale = 1) => points.forEach((pt, i) => plan.push([pt[0], pt[1], kind, Array.isArray(scale) ? scale[i % scale.length] : scale]));
        // Northern frame and deep-woods entrance.
        add(linePoints(88, 716, 116, 62, 8), 'pine', [0.98, 1.03]);
        add(linePoints(1320, 1910, 128, 62, 7), 'pine', [1.0, 1.06]);
        add(linePoints(720, 1328, 306, 66, 10), 'pine', [1.06, 1.12, 1.0]);
        add(linePoints(780, 1270, 370, 72, 8), 'broad', [0.98, 1.02]);
        // West residential grove around Finn and Maple.
        add(columnPoints(118, 560, 1240, 86, 10), 'broad', [1.0, 1.05]);
        add(columnPoints(188, 620, 1180, 86, 8), 'blossom', [0.96, 1.0]);
        add(columnPoints(286, 980, 1290, 96, 6), 'broad', [0.98, 1.04]);
        add([[308, 880], [350, 980], [350, 1140], [404, 1180]], 'broad', 1.02);
        // Orchard and home-side shelter belt.
        add(linePoints(300, 760, 1668, 70, 8), 'broad', [1.0, 1.04]);
        add(linePoints(780, 1200, 1854, 72, 8), 'broad', [1.0, 1.06]);
        add([[930, 1740], [1090, 1735], [1185, 1795]], 'blossom', [1.0, 0.98]);
        // East neighborhood frame.
        add(columnPoints(1892, 410, 1220, 86, 10), 'broad', [1.0, 1.05]);
        add(columnPoints(1806, 450, 1150, 92, 8), 'pine', [0.96, 1.02]);
        add([[1514, 312], [1570, 298], [1652, 352], [1520, 1192], [1606, 1224]], 'broad', [0.98, 1.04]);
        // Pond and waterfall edges.
        add([[1210, 1575], [1456, 1578]], 'willow', [0.98, 1.0]);
        add([[1602, 1560], [1796, 1588], [1828, 1726]], 'pine', [1.02, 1.08]);
        // Plaza framing: only corners, so the civic square remains open.
        add([[824, 922], [1214, 926], [846, 1222], [1202, 1228]], 'blossom', [0.96, 1.0]);
        // Harbor and southern shore.
        add([[1320, 1870], [1448, 1864], [1568, 1892], [1686, 1908]], 'broad', [0.98, 1.02]);
        // Staggered groves in open districts, not a uniform scatter across roads.
        for(const [cx,cy,kind] of [[300,600,'broad'],[740,690,'amber'],[1350,850,'broad'],[680,1280,'blossom'],[950,1360,'broad'],[1250,1390,'amber'],[240,1730,'pine'],[720,1800,'broad'],[1880,1420,'pine'],[780,220,'pine']]) {
            add([[cx-64,cy-44],[cx+8,cy-52],[cx+68,cy-28],[cx-34,cy+35],[cx+40,cy+45]],kind,[.96,1.04,1]);
        }
        // Woodland pockets occupy the interiors of blocks, leaving plazas and doorways open.
        for(const [cx,cy,rx,ry,kind] of [[170,365,95,120,'pine'],[710,175,120,80,'pine'],[1120,465,100,76,'broad'],[300,750,100,64,'amber'],[695,650,125,85,'broad'],[930,650,75,70,'pine'],[1380,650,95,65,'broad'],[1930,325,75,110,'pine'],[1850,1320,110,80,'pine'],[660,1270,115,92,'broad'],[250,1390,110,110,'amber'],[760,1570,115,80,'pine'],[270,1860,120,90,'broad'],[690,1930,125,65,'pine'],[1400,1840,105,75,'broad'],[1910,1830,75,100,'pine']]){
            for(let dy=-ry;dy<=ry;dy+=64)for(let dx=-rx;dx<=rx;dx+=66){
                const ox=dx+(Math.round(dy/64)%2)*20;
                if((ox/rx)**2+(dy/ry)**2<=1)add([[cx+ox,cy+dy]],kind,[1]);
            }
        }
        for (const [x, y, kind, scale] of plan) if(placeCuratedTree(x, y, kind, scale)) {
            // Ground planting at the roots integrates the canopy with the meadow.
            for(const side of [-1,1]){
                const px=x+side*25,py=y+5;
                if(!safeDecoration(px-9,py-7,18,14)||Waterways.distance(px,py)<40)continue;
                EnvironmentArt.fitted(t,'bush',px-10,py-13,20,15);
                for(let j=0;j<3;j++)flower(t,px-8+j*7,py+3,['#efe3ac','#e9b4c4','#d8e2b4'][j]);
            }
        }
    }
    function sign(x, y) {
        if(!safeDecoration(x-3,y-5,6,6))return;
        const img = sprite(24, 27, g => {
            box(g, 10, 9, 4, 17, '#805a42');
            box(g, 1, 2, 22, 13, '#684d3c');
            box(g, 3, 4, 18, 9, '#e1bd83');
            box(g, 7, 7, 10, 1, '#a47b51');
        });
        place(img, x - 12, y - 26); solid(x-3,y-5,6,6);
    }
    // Residential and commercial lots use paired planters, rather than random confetti.
    for (const p of locations.filter(p=>['house','shop','farm'].includes(p.kind))) {
        for(const side of [-1,1]){
            const x=p.x+side*59,y=p.y+39;
            if(!safeDecoration(x-10,y-8,20,12)||overlapsBuilding(x-15,y-23,30,30,4))continue;
            const plant=sprite(24,30,g=>EnvironmentArt.fitted(g,p.kind==='shop'?'flowerpot':'bush',0,0,24,30));
            place(plant,x-12,y-23);solid(x-8,y-4,16,8);
        }
    }
    // Orchard trees use the existing tree sprite plus distinct fruit shapes.
    const orchard = [[885,1680],[1065,1670],[1100,1810],[875,1830],[570,1500],[560,1570]];
    for (let i = 0; i < orchard.length; i++) {
        const [x,y] = orchard[i];
        if ((landscape&&LandscapeV14.reserved(x,y,15)) || onPath(x,y,48) || overlapsBuilding(x-28,y-69,56,76,12)) continue;
        const type = i % 3, id = 'orchard-'+i;
        const obj = { img: trees[1], x:x-28, y:y-69, fruit:true, id, type, baseX:x, baseY:y, shake:0 };
        objects.push(obj); fruitTrees.push(obj); solid(x-12,y-17,24,18);
        for(let k=0;k<6;k++) flower(t,x-27+k*9,y+9,Nature.affinity.colors[type]);
    }
    function ripe(tree) { return Nature.syncDate() >= (Nature.data.harvested[tree.id] ?? -10) + 3; }
    function fruitIcon(g,x,y,type) {
        const color = Nature.affinity.colors[type];
        box(g,x-3,y-3,7,7,'#594638'); box(g,x-2,y-2,5,5,color);
        box(g,x-2,y-2,2,2,'#fff5df'); box(g,x,y-5,2,2,'#567b45');
        if(type===0){box(g,x-4,y,2,3,color);box(g,x+3,y,2,3,color);}
    }
    paintCuratedForest();
    // Willow Falls now belongs to the river itself; no standalone scene crop.
    const paintedFalls=true;
    function drawWaterfall(now){} // LandscapeV14.waterFX animates the actual cliff crossings.
    // Low scenery has a small footprint; canopies are depth sorted like trees.
    const shrubs = [false,true].map(bloom=>sprite(34,25,g=>{
        ellipse(g,17,22,16,3,'#557b4a66');
        for(const [x,y,r] of [[8,15,8],[17,10,10],[25,15,8]]){
            ellipse(g,x,y,r,r-1,'#46734e');ellipse(g,x,y-2,r-2,r-3,'#83a95b');
            box(g,x-3,y-4,4,2,'#bdd282');
        }
        if(bloom)for(let i=0;i<5;i++)flower(g,5+(i*11)%25,5+(i*7)%12,Nature.affinity.colors[i%3]);
    }));
    shrubs.forEach(img=>EnvironmentArt.replace(img,'bush'));
    const log=sprite(41,23,g=>{
        ellipse(g,20,20,19,3,'#557b4a66');box(g,7,5,29,14,'#77583e');
        box(g,9,6,25,3,'#ad8057');box(g,12,13,23,2,'#573f33');
        ellipse(g,35,12,6,8,'#624937');ellipse(g,35,12,4,6,'#d3aa78');
        ellipse(g,35,12,2,3,'#a77e55');box(g,12,4,10,3,'#87a65e');
    });
    function clearScenery(x,y,r){
        return !(landscape&&LandscapeV14.reserved(x,y,r)) && !wetlandReserve(x,y) && !(y<260&&Math.abs(x-1024)<350) && Waterways.distance(x,y)>r+40 && !onPath(x,y,r+24) && !(x>1320&&x<1785&&y>1580&&y<1765)
            && !locations.some(p=>Math.hypot(x-p.x,y-p.y)<80+r)
            && !overlapsBuilding(x-r,y-r*2,r*2,r*2,10)
            && !objects.some(o=>Math.abs(x-(o.x+o.img.width/2))<r+o.img.width/2+5&&Math.abs(y-(o.y+o.img.height))<r+12)
            && !obstacles.some(o=>x+r>o.x&&x-r<o.x+o.w&&y+r>o.y&&y-r<o.y+o.h);
    }
    for(const [i,[x,y]] of [[110,430],[180,520],[118,790],[214,920],[580,275],[732,275],[1480,298],[1830,684],[1838,864],[1788,1160],[1440,1456],[1500,1520],[320,1660],[1220,1830],[1540,1870]].entries()){
        const r=22;
        if(!clearScenery(x,y,r))continue;
        const img=i%13===0?log:shrubs[i%2];
        place(img,x-img.width/2,y-img.height);solid(x-10,y-9,20,10);
    }
    // Small woodland-floor compositions fill interstitial spaces without blocking movement.
    for(let y=64;y<SIZE-60;y+=44)for(let x=56;x<SIZE-60;x+=48){
        const h=(Math.imul(x+WorldLayout.seed,73856093)^Math.imul(y,19349663))>>>0;
        const px=x+(h%19)-9,py=y+((h>>>8)%17)-8;
        if(!clearScenery(px,py,12)||!safeDecoration(px-10,py-8,20,16))continue;
        if(h%5===0)EnvironmentArt.fitted(t,'rock',px-8,py-6,16,12);
        else if(h%5===1)EnvironmentArt.fitted(t,'stump',px-10,py-12,20,16);
        else if(h%5===2)EnvironmentArt.fitted(t,'bush',px-12,py-12,24,18);
        else for(let k=0;k<3;k++)flower(t,px-7+k*5,py+(k%2)*4,['#e9d69a','#f0c0cb','#d5e6b2'][k]);
    }
    // Place extra benches beside paths, without obstructing travel.
    for(const p of locations){
        const x=p.x-100,y=p.y+95;
        if(clearScenery(x+17,y+23,22))bench(x,y);
    }
    // Small mushroom clusters and picnic details, using the same placement rules.
    const mushrooms=sprite(20,15,g=>{
        for(const [x,y,c] of [[5,8,'#c77d68'],[13,5,'#d4a16d'],[16,11,'#c77d68']]){
            box(g,x,y,2,5,'#f1dfbd');ellipse(g,x+1,y,4,3,c);box(g,x,y-1,2,1,'#f9e8ce');
        }
    });
    for(const [x,y] of [[145,344],[246,606],[640,1410],[300,1726],[1196,1710],[1690,380],[1760,1420]]){
        if(clearScenery(x,y,12))place(mushrooms,x-10,y-13);
    }
    // A picnic blanket on the west creek bank, away from the crossing.
    const picnic=sprite(50,37,g=>{
        box(g,0,0,50,37,'#f6e7cf');
        for(let y=2;y<35;y+=8)for(let x=2;x<48;x+=8)box(g,x,y,4,4,'#dca6aa');
        box(g,8,8,15,10,'#a6754c');box(g,9,7,13,3,'#e3ba82');
        ellipse(g,35,23,6,5,'#fff8df');ellipse(g,35,23,3,2,'#ba885b');
    });
    for(const [x,y] of [[255,1320],[250,1350],[190,1320],[300,1310]]){
        if(clearScenery(x,y,28)){place(picnic,x-25,y-37);break;}
    }
    // The northern forest is a physical landmark, not an invisible interaction radius.
    const deepTree = sprite(100,120,g=>{
        ellipse(g,50,112,43,8,'#193f3c88');
        polygon(g,[[42,48],[61,48],[58,103],[70,112],[31,112],[43,100]],'#604d3d');
        box(g,47,65,6,37,'#96714e');
        for(const [x,y,r] of [[27,66,26],[73,66,26],[50,30,34],[50,63,36]]){
            ellipse(g,x,y,r,r*.8,'#203f3d');ellipse(g,x,y-5,r-3,r*.73,'#315b49');
            ellipse(g,x-5,y-12,r*.66,r*.38,'#477650');
            for(let k=0;k<7;k++)box(g,x-r/2+(k*13)%r,y-10+(k*7)%17,4,3,'#648c5844');
        }
    });
    if(landscape)EnvironmentArt.replace(deepTree,'oak');
    // Reserve a central passage; existing houses and farms stay outside this band.
    t.save();t.beginPath();t.rect(0,0,SIZE,SIZE);t.rect(1004,190,40,120);t.clip('evenodd');
    for(let y=0;y<225;y+=18){const w=300+(225-y)*1.6;ellipse(t,1024,y,w/2,45,'#41694d');}
    t.restore();
    for(let y=195;y<230;y+=12)for(let j=0;j<4;j++)box(t,1005+j*10+(y%3),y,5,3,'#b8b58a');
    for(let row=0;row<4;row++)for(let i=0;i<9;i++){
        const x=770+i*64+(row%2)*15,y=48+row*51;
        if(y>130 && Math.abs(x-1024)<67)continue;
        place(deepTree,x-50,y-112);solid(x-18,y-20,36,21);
    }
    // Fill the former passage behind the arch with overlapping forest canopy.
    for(const [x,y] of [[984,94],[1048,94],[1016,137],[1060,147],[978,145]]){
        place(deepTree,x-50,y-112);
    }
    // The arch is an interaction gateway, not a walk-through corridor.
    solid(940,0,168,181);
    for(const x of [964,1084]){lamp(x-8,174);}
    const arch=sprite(112,85,g=>{
        for(const x of [5,96]){box(g,x,22,11,60,'#4a4033');box(g,x+2,24,7,55,'#95734b');box(g,x-3,76,17,7,'#74796b');}
        path(g,[[10,28],[24,12],[56,5],[88,12],[102,28]],'#4a4033',18);
        path(g,[[10,28],[24,12],[56,5],[88,12],[102,28]],'#aa8657',12);
        box(g,16,14,80,23,'#503c30');box(g,19,17,74,17,'#916d48');
        g.fillStyle='#fff1ce';g.font='bold 12px Georgia';g.textAlign='center';g.fillText('Deep Woods',56,29);
        for(let j=0;j<8;j++)ellipse(g,12+j*12,10+(j%2)*5,5,3,'#7ba05d');
    });
    const swampGate=sprite(86,76,g=>{
        for(const x of [6,68]){box(g,x,22,12,52,'#4e443d');box(g,x+3,22,6,50,'#726852');}
        path(g,[[12,26],[23,11],[43,6],[63,11],[74,26]],'#3c4841',15);
        path(g,[[12,26],[23,11],[43,6],[63,11],[74,26]],'#718267',9);
        box(g,9,23,68,21,'#4c5e50');g.fillStyle='#e8e2b5';g.font='bold 9px Georgia';g.textAlign='center';g.fillText('Shroomswamp',43,36);
        for(let i=0;i<9;i++)ellipse(g,9+i*8,12+(i%3)*4,7,4,'#50765b');
    });
    place(swampGate,397,55);solid(397,106,20,25);solid(463,106,20,25);solid(405,62,70,45);
    for(const [x,y] of [[260,80],[300,48],[350,36],[530,40],[585,75],[605,170],[280,210],[350,245],[585,265]]){place(deepTree,x-50,y-112);solid(x-14,y-15,28,16);}
    for(const [x,y] of [[405,259],[475,259],[408,143],[476,143]])lamp(x-8,y-24);
    place(arch,968,108);solid(970,176,14,15);solid(1068,176,14,15);
    // Ambient wildlife is decorative, not yet catchable.
    function drawWaterLife(now){
        for(let i=0;i<24;i++){
            const x=15+(i*43+now/160)%565;
            const y= x<100?1190+(x+30)*10/130:x<205?1200+(x-100)*40/105:x<320?1240+(x-205)*10/115:x<490?1250:x<555?1250+(x-490)*20/65:1270+(x-555)*30/35;
            if(x>bridge.left-10&&x<bridge.right+10)continue;
            box(ctx,x,y+Math.sin(i*4)*12,7,1,'#c4e5e3');
        }
        for(let i=0;i<(paintedFalls?0:3);i++){
            const x=1350+Math.cos(now/4300+i*2.1)*57,y=1640+Math.sin(now/4300+i*2.1)*34;
            ellipse(ctx,x,y+3,9,2,'#c4e5e3');ellipse(ctx,x,y,6,4,'#f9e9bd');
            ellipse(ctx,x+4,y-4,3,3,'#fff4d3');box(ctx,x+7,y-4,3,2,'#da9b55');box(ctx,x+5,y-5,1,1,'#554b40');
        }
    }
    function drawButterflies(now){
        for(const [i,p] of locations.filter(p=>['garden','plaza','camp','woods'].includes(p.kind)).entries()){
            for(let j=0;j<4;j++){
                const a=now/1900+j*1.6+i,x=p.x+Math.cos(a)* (45+j*12),y=p.y+45+Math.sin(a*1.3)*24;
                const w=1+Math.round(Math.abs(Math.sin(now/100+j))*3),c=['#f4d5a0','#eab0c7','#d2c5f1'][j%3];
                box(ctx,x-w,y-2,w,4,c);box(ctx,x+1,y-2,w,4,c);box(ctx,x,y-1,1,3,'#785d51');
            }
        }
    }
    const player={x:1024,y:1155,dir:0};
    try{const saved=JSON.parse(localStorage.getItem((Nature.demo?'togetherwood.demo.position.v1':'togetherwood.world.position.v1')));if(saved&&Number.isFinite(saved.x)&&Number.isFinite(saved.y)&&saved.x>20&&saved.y>20&&saved.x<SIZE-20&&saved.y<SIZE-20)Object.assign(player,saved);}catch{}
    function blocked(x,y){return (landscape&&LandscapeV14.blocked(x,y))||(marshWater(x,y)&&!marshIsland(x,y)&&!marshBridge(x,y))||Waterways.blocked(x,y)||x<18||y<18||x>SIZE-18||y>SIZE-18||obstacles.some(o=>x+6>o.x&&x-6<o.x+o.w&&y+3>o.y&&y-3<o.y+o.h);}
    if(blocked(player.x,player.y)){const origin={...player};let found=false;for(let r=4;r<=160&&!found;r+=4)for(let i=0;i<32;i++){const a=i*Math.PI/16,x=origin.x+Math.cos(a)*r,y=origin.y+Math.sin(a)*r;if(!blocked(x,y)){Object.assign(player,{x,y});found=true;break;}}if(!found)Object.assign(player,{x:1024,y:1155});}
    const mailboxSprite=sprite(25,32,g=>{box(g,10,15,5,16,"#79573e");box(g,2,5,21,15,"#75523d");box(g,3,3,19,14,"#c78d85");box(g,5,5,15,10,"#e3b2a1");box(g,8,8,9,2,"#79573e");box(g,20,0,2,10,"#b55751");box(g,15,0,7,4,"#b55751");});
    place(mailboxSprite,1028,1815);solid(1037,1837,8,10);
    const avatarImage=PixelActors.sheet(state);
    const finnWalkImage=new Image(); finnWalkImage.src='assets/characters/finn/walk.png';
    const actors=villagers.map(([name,species,fur,cloth,x,y],i)=>{
        const profile=(typeof getResidentProfile==='function') ? getResidentProfile(name) : normalizeAtelierProfile({ ...defaults, species, fur, cloth, name });
        const img = name==='Finn' ? finnWalkImage : PixelActors.sheet(profile);
        return {name,x,y,baseX:x,baseY:y,phase:i*1.7,img,profile};
    });
    $('playerName').textContent=state.name||'Villager';$('avatar').innerHTML=renderAvatar(state,'face');
    // Guide uses a collision-aware grid route, with a pause when the player falls behind.
    // Pick an accessible standing point beside the northern trail, outside the gateway.

    const hannahImage=new Image();hannahImage.src='assets/characters/hannah/idle.png';
    actors.push({name:'Hannah',x:1080,y:230,stationary:true,img:hannahImage});
    const activeActor=a=>!a.stationary||!Hannah.unlocked();
    // Footprint separation, allowing actors already overlapping to move apart.
    function actorBlocked(actor,x,y){
        return [player,...actors].some(other=>other!==actor && activeActor(other) && !(other.stationary&&!Story.data.finished) &&
            Math.hypot((x-other.x)/17,(y-other.y)/10)<1 &&
            Math.hypot((x-other.x)/17,(y-other.y)/10)<Math.hypot((actor.x-other.x)/17,(actor.y-other.y)/10));
    }
    function actorStep(actor,x,y){
        if(!blocked(x,y)&&!actorBlocked(actor,x,y)){actor.x=x;actor.y=y;return true;}
        const dx=x-actor.x,dy=y-actor.y;
        for(const sign of [1,-1]){const nx=actor.x-dy*sign,ny=actor.y+dx*sign;
            if(!blocked(nx,ny)&&!actorBlocked(actor,nx,ny)){actor.x=nx;actor.y=ny;break;}}
        return false;
    }
    const guide = actors.find(a => a.name === 'Finn');
    const finnWalk = new Image();
    finnWalk.src = 'assets/characters/finn/walk.png';
    function faceRoute(actor, x, y) {
        const dx=x-actor.x, dy=y-actor.y;
        if (Math.abs(dx)+Math.abs(dy)>0.1) actor.facing=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0);
    }
    let guideRoute = [], guideTarget = -1, guideReady = false;
    const gridStep = 16;
    function routeTo(sx, sy, tx, ty) {
        const n = SIZE / gridStep;
        const id = (x,y) => y*n+x;
        const point = k => [(k%n)*gridStep+8, Math.floor(k/n)*gridStep+8];
        function nearest(x,y) {
            let best=-1, distance=Infinity;
            for(let j=-5;j<=5;j++) for(let i=-5;i<=5;i++) {
                const a=Math.floor(x/gridStep)+i,b=Math.floor(y/gridStep)+j;
                if(a<0||b<0||a>=n||b>=n)continue;
                const k=id(a,b),[px,py]=point(k),d=Math.hypot(px-x,py-y);
                if(d<distance&&!blocked(px,py)){best=k;distance=d;}
            }
            return best;
        }
        const start=nearest(sx,sy), end=nearest(tx,ty);
        if(start<0||end<0)return [];
        const prev=new Int32Array(n*n).fill(-1), queue=[start];prev[start]=start;
        for(let q=0;q<queue.length;q++) {
            const k=queue[q]; if(k===end)break;
            const x=k%n,y=Math.floor(k/n);
            for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
                const a=x+dx,b=y+dy;if(a<0||b<0||a>=n||b>=n)continue;
                const next=id(a,b),[px,py]=point(next);
                const [ox,oy]=point(k);
                if(prev[next]!==-1||[.25,.5,.75,1].some(u=>blocked(ox+(px-ox)*u,oy+(py-oy)*u)))continue;
                prev[next]=k;queue.push(next);
            }
        }
        if(prev[end]===-1)return [];
        const result=[];for(let k=end;k!==start;k=prev[k])result.push(point(k));
        return [point(start),...result.reverse()];
    }
    function startGuide() {
        const stop=Story.stops[Story.data.step];
        const route=routeTo(stop[1],stop[2],stop[1],stop[2]);
        const pos=route[0]||[1024,1950];
        Object.assign(guide,{x:pos[0],y:pos[1]});guideReady=true;guideTarget=Story.data.step;guideRoute=[];
    }
    if(!Story.data.finished) {
        startGuide();
        if(!Story.data.met) Object.assign(player,{x:guide.x,y:guide.y+25});
    }
    function guideTick(dt) {
        if(Story.data.finished)return;
        guide.walking=false;
        if(guideTarget!==Story.data.step){
            const stop=Story.stops[Story.data.step];
            guideRoute=routeTo(guide.x,guide.y,stop[1],stop[2]);
            guideTarget=Story.data.step;guideReady=guideRoute.length===0;
        }
        if(guideRoute.length && Math.hypot(player.x-guide.x,player.y-guide.y)<110 && !document.querySelector('dialog[open]')){
            const [x,y]=guideRoute[0],d=Math.hypot(x-guide.x,y-guide.y),speed=65*dt;
            faceRoute(guide,x,y);guide.walking=d>0.1;
            const nx=d<=speed?x:guide.x+(x-guide.x)*speed/d,ny=d<=speed?y:guide.y+(y-guide.y)*speed/d;
            if(actorStep(guide,nx,ny)&&d<=speed)guideRoute.shift();
            if(!guideRoute.length)guideReady=true;
        }
    }
    function talkGuide(){
        if(Story.data.finished||Math.hypot(player.x-guide.x,player.y-guide.y)>55)return false;
        if(!guideReady){notify('Follow Finn to the next stop.');return true;}
        keys.clear();
        const dialog=document.getElementById('storyDialogue');
        dialog.querySelector('p').textContent=Story.stops[Story.data.step][3];
        dialog.showModal();
        dialog.querySelector('button').onclick=()=>{
            dialog.close();Story.data.met=true;
            if(Story.data.step===Story.stops.length-1)Story.finish();
            else {Story.data.step++;guideReady=false;}
            Nature.save();
        };
        return true;
    }
    const keys=new Set(), mapping={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',a:'left',s:'down',d:'right'};
    window.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]')||e.target?.matches?.('select,input,textarea'))return;const k=mapping[e.key]||mapping[e.key.toLowerCase()];if(k){e.preventDefault();keys.add(k);}if(e.key.toLowerCase()==='e'&&!e.repeat)interact();});
    window.addEventListener('keyup',e=>keys.delete(mapping[e.key]||mapping[e.key.toLowerCase()]));
    window.addEventListener('blur',()=>keys.clear());
    for(const b of document.querySelectorAll('[data-dir]')){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.dir);};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys.delete(b.dataset.dir);}
    function save(){try{localStorage.setItem((Nature.demo?'togetherwood.demo.position.v1':'togetherwood.world.position.v1'),JSON.stringify(player));}catch{}}
    window.addEventListener('pagehide',()=>{save();Nature.save();});setInterval(()=>{save();Nature.save();},2000);
    let toastTimer;
    $('affinity').textContent = Nature.affinity.name + ' affinity';
    $('worldDay').textContent = Climate.current().date;
    function notify(message) {
        $('toast').textContent=message; $('toast').hidden=false;
        clearTimeout(toastTimer); toastTimer=setTimeout(()=>$('toast').hidden=true,2400);
    }
    function nearbyFruit() {
        for (const [id, drop] of Object.entries(Nature.data.drops)) {
            if (Math.hypot(player.x-drop.x,player.y-drop.y)<28) return { id, drop };
        }
        const tree = fruitTrees.find(f=>Math.hypot(player.x-f.baseX,player.y-f.baseY)<38);
        return tree ? {tree} : null;
    }
    function harvest(target) {
        if (target.drop) {
            const name=Nature.affinity.fruits[target.drop.type];
            Nature.data.bag[name]=(Nature.data.bag[name]||0)+3;
            delete Nature.data.drops[target.id]; Journal.record("fruit",3); Nature.save(); notify('Collected 3 '+name+'!'); return;
        }
        const tree=target.tree;
        if(!ripe(tree)){notify('Fruit grows back after three calendar days.');return;}
        tree.shake=performance.now()+500;
        Nature.data.harvested[tree.id]=Nature.syncDate();
        Nature.data.drops[tree.id]={x:tree.baseX,y:tree.baseY+19,type:tree.type};
        Nature.save(); notify('Fruit fell! Walk closer and press E to collect.');
    }
    function refreshBag() {
        const list=$('fruitBag'); list.replaceChildren();
        for(const [name,count] of Object.entries(Nature.data.bag)) {
            const li=document.createElement('li');li.textContent=name+' × '+count;list.append(li);
        }
        if(!list.children.length){const li=document.createElement('li');li.textContent='No fruit yet. Find an orchard tree!';list.append(li);}
    }

    function nearGarden(){return Gardening.plots.filter(p=>p.id.startsWith('garden-')).sort((a,b)=>Math.hypot(player.x-a.x,player.y-a.y)-Math.hypot(player.x-b.x,player.y-b.y)).find(p=>Math.hypot(player.x-p.x,player.y-p.y)<48);}
    function gardenAction(p){const plot=Gardening.state(p.id);if(!Gardening.data.lesson){notify('Visit the Nursery counter after Finn’s tour.');return;}if(!plot.dug){notify(Gardening.dig(p.id)?'Plot prepared.':'Equip the shovel first.');return;}if(!plot.seed){const d=document.createElement('dialog');const h=document.createElement('h2');h.textContent='Choose a seed';d.append(h);for(const seed of Object.keys(Gardening.plants)){if(!(Nature.data.bag[seed]>0))continue;const b=document.createElement('button');b.textContent=seed+' × '+Nature.data.bag[seed];b.onclick=()=>{Gardening.plant(p.id,seed);d.close();notify('Seed planted.');};d.append(b);}const close=document.createElement('button');close.textContent='Cancel';close.onclick=()=>d.close();d.append(close);d.onclose=()=>d.remove();document.body.append(d);keys.clear();d.showModal();return;}if(Gardening.growth(plot)>=Gardening.plants[plot.seed].days){notify('Harvested '+Gardening.harvest(p.id));return;}keys.clear();PlantCare.open(p.id,notify);}
    function nearMailbox(){return Math.hypot(player.x-1040,player.y-1845)<32;}
    function atSwamp(){return Math.abs(player.x-440)<15 && player.y>=134 && player.y<=151;}
    function atWoods(){return Math.abs(player.x-1024)<34 && player.y>=184 && player.y<=218;}
    let enteringWoods=false;
    function enterWoods(){if(enteringWoods)return;enteringWoods=true;Object.assign(player,{x:1024,y:252});save();Nature.save();keys.clear();location.href=(Nature.demo||Nature.data.iris?.met)?"woods/":"woods/iris/";}
    function nearHouse(){return locations.find(p=>p.kind==='house'&&p.name!=='Your Home'&&Math.hypot(player.x-p.x,player.y-p.y-24)<42);}
    function nearShop(){return locations.find(p=>p.kind==='shop'&&Math.hypot(player.x-p.x,player.y-p.y-24)<52);}
    function nearNeighbor(){return Story.data.finished && actors.filter(a=>activeActor(a)&&Math.hypot(a.x-player.x,a.y-player.y)<48).sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y))[0];}
    function nearCelebration(){return Story.data.finished && Community.pendingCelebrations().length && Math.hypot(player.x-1024,player.y-1130)<48;}
    function celebration(){
        const id=Community.pendingCelebrations()[0];if(!id)return;
        keys.clear();const d=document.createElement('dialog');d.className='journal-dialog';
        const h=document.createElement('h2');h.textContent='A community celebration';
        const p=document.createElement('p');p.textContent=Community.definitions[id].title+' · Thank you for helping our village grow!';
        const b=document.createElement('button');b.textContent='Celebrate together';
        b.onclick=()=>{if(Climate.isPreview()){p.textContent='Return to live weather and time to record this celebration.';return;}if(Community.celebrate(id)){p.textContent='A shared milestone, remembered forever.';b.disabled=true;}};
        const close=document.createElement('button');close.textContent='Close';close.onclick=()=>d.close();d.append(h,p,b,close);d.onclose=()=>d.remove();document.body.append(d);d.showModal();
    }
    function interact(){if(talkGuide())return;if(atSwamp()){if(!Story.data.finished){notify("Finish Finn’s tour first.");return;}if(!Hannah.unlocked()){notify("Complete Hannah’s three requests near Deep Woods first.");return;}Object.assign(player,{x:440,y:160});save();Nature.save();keys.clear();location.href="swamp/";return;}if(nearCelebration()){celebration();return;}const neighbor=nearNeighbor();if(neighbor){keys.clear();if(neighbor.stationary)Hannah.gateTalk();else Neighbors.talk(neighbor.name);return;}const garden=nearGarden();if(garden){gardenAction(garden);return;}const shop=nearShop();if(shop){if(shop.name==='Witch Cottage'&&!Story.data.finished){notify('Finish Finn’s tour first.');return;}keys.clear();save();Nature.save();location.href=(["Thread & Thistle","Adventure Guild","Petal & Fern Salon"].includes(shop.name)?"plaza/?shop=":"shops/?shop=")+encodeURIComponent(shop.name);return;}if(nearMailbox()){keys.clear();window.dispatchEvent(new Event("togetherwood-mailbox"));return;}if(atWoods()){if(Story.data.finished)enterWoods();else notify("Finish Finn’s tour first.");return;}const target=nearbyFruit();if(target){harvest(target);return;}const house=nearHouse();if(house&&Story.data.finished){save();keys.clear();location.href='interiors/?resident='+encodeURIComponent(house.name.replace(/'s House$/,''));return;}const home=locations.find(p=>p.name==='Your Home'); if(Math.hypot(player.x-home.x,player.y-home.y)<85){save();keys.clear();location.href='interiors/';return;} const npc=actors.find(a=>Math.hypot(a.x-player.x,a.y-player.y)<42);const nearest=[...locations].sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y))[0];$('toast').textContent=npc?`${npc.name} is enjoying the village. Conversations are coming later.`:Math.hypot(nearest.x-player.x,nearest.y-player.y)<100?`${nearest.name} · Interior interactions coming later.`:'Explore the paths to discover more places.';$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2400);}
    $('interact').onclick=interact;$('bag').onclick=()=>{keys.clear();refreshBag();$('bagDialog').showModal();};
    function openMap(){keys.clear();drawMap($('full'),true);$('mapDialog').showModal();}
    $('expand').onclick=$('mapButton').onclick=openMap;$('mini').onclick=openMap;$('closeMap').onclick=()=>$('mapDialog').close();
    const mapSymbols = {'Shroomswamp':'S','Nursery':'✿','Grocery':'B','General Store':'T','Restaurant':'R','Library':'L','Hotel':'H','Arcade':'★','Garden':'✿','Deep Woods':'▲','Campground':'△','Fishing Pond':'~','Your Home':'⌂','Willow Falls':'≈','Fernbrook Bridge':'═','Farm':'F','Town Plaza':'●','Thread & Thistle':'T','Adventure Guild':'G','Petal & Fern Salon':'S'};
    // Status and merchandise are drawn live, not baked into the storefront sprite.
    function shopDetails(o, now, climate) {
        const x=o.x,y=o.y, name=o.shop;
        const staffed=climate.minute>=8*60&&climate.minute<20*60;
        if(!o.newFacade&&(climate.minute<360||climate.minute>=1140)){
            for(const dx of [23,95]){box(ctx,x+dx+1,y+86,22,24,'#f6cd85');box(ctx,x+dx+11,y+85,2,26,'#ad855d');box(ctx,x+dx,y+97,24,2,'#ad855d');}
        }
        const stock=Economy.stock(name);
        const status=stock.length?(staffed?'OPEN':'SELF-SERVICE'):'COMING SOON';
        ctx.font='bold 7px sans-serif';ctx.textAlign='center';
        if(o.newFacade){const width=Math.max(60,Math.ceil(ctx.measureText(name.toUpperCase()).width)+12);box(ctx,x+71-width/2,y+2,width,19,'#594638');box(ctx,x+72-width/2,y+3,width-2,17,'#e8c69b');ctx.fillStyle='#594638';ctx.fillText(name.toUpperCase(),x+71,y+10);ctx.fillText(status,x+71,y+18);return;}
        box(ctx,x+47,y+78,48,10,'#66513f');box(ctx,x+48,y+79,46,8,stock.length?(staffed?'#c9df9e':'#f1d6a4'):'#ddd0bd');ctx.fillStyle='#514637';ctx.fillText(status,x+71,y+85);
        if(name==='Restaurant')for(let i=0;i<3;i++){const f=(now/900+i/3)%1;ellipse(ctx,x+116+f*9,y+7-f*20,3+f*4,2+f*3,`rgba(230,223,209,${(1-f)*.48})`);}
        if(name==='Nursery')for(let i=0;i<3;i++){const f=(now/1500+i/3)%1;box(ctx,x+12+f*33,y+100+Math.sin(f*6.28)*12,3,2,'#f6cad6');}
    }
    function drawMap(target,full){const g=target.getContext('2d'),w=target.width,h=target.height;g.clearRect(0,0,w,h);const span=full?SIZE:650;const sx=full?0:Math.max(0,Math.min(SIZE-span,player.x-span/2)),sy=full?0:Math.max(0,Math.min(SIZE-span,player.y-span/2));g.imageSmoothingEnabled=false;g.drawImage(terrain,sx,sy,span,span,0,0,w,h);const fx=x=>(x-sx)/span*w,fy=y=>(y-sy)/span*h;g.textAlign='center';g.font=full?'bold 11px sans-serif':'bold 8px sans-serif';for(const p of locations){const x=fx(p.x),y=fy(p.y);if(x<8||x>w-8||y<8||y>h-8)continue;ellipse(g,x,y,7,7,'#fff5df');ellipse(g,x,y,6,6,p.color);g.save();g.font='bold 9px sans-serif';g.fillStyle='#fffaf0';g.fillText(mapSymbols[p.name]||'⌂',x,y+3);g.restore();const name=p.name; if(full||Math.hypot(p.x-player.x,p.y-player.y)<220){g.fillStyle='#fff7e5';g.fillRect(x-g.measureText(name).width/2-2,y+7,g.measureText(name).width+4,full?13:10);g.fillStyle='#594638';g.fillText(name,x,y+(full?17:15));}}if(Story.data.finished)for(const a of actors){const ax=fx(a.x),ay=fy(a.y);if(ax>4&&ay>4&&ax<w-4&&ay<h-4){ellipse(g,ax,ay,3,3,'#785e92');if(full){g.fillStyle='#594638';g.fillText(a.name,ax,ay-5);}}}const x=fx(player.x),y=fy(player.y);polygon(g,[[x,y-7],[x+6,y],[x,y+7],[x-6,y]],'#fff9ef');polygon(g,[[x,y-5],[x+4,y],[x,y+5],[x-4,y]],'#c65f55');}
    function resize(){canvas.width=Math.max(1,Math.round(canvas.clientWidth/2));canvas.height=Math.max(1,Math.round(canvas.clientHeight/2));ctx.imageSmoothingEnabled=false;}
    window.addEventListener('resize',resize);resize();
    // Lighting is drawn over the world, leaving the HUD readable.
    const lightLayer = document.createElement('canvas');
    const lg = lightLayer.getContext('2d');
    const particles = Array.from({length: 120}, (_,i)=>({x:random(),y:random(),speed:0.5+random(),phase:i*2.4}));
    function atmosphere(now,cx,cy) {
        const {minute,weather,season} = Climate.current();
        const w=canvas.width,h=canvas.height;
        const night=Math.max(0,Math.min(1,(360-minute)/120,(minute<720?1:0))) || Math.max(0,Math.min(1,(minute-1140)/120));
        const dawn=Math.max(0,1-Math.abs(minute-390)/120);
        const dusk=Math.max(0,1-Math.abs(minute-1080)/150);
        if(lightLayer.width!==w||lightLayer.height!==h){lightLayer.width=w;lightLayer.height=h;}
        lg.clearRect(0,0,w,h);
        lg.fillStyle=`rgba(31,40,91,${night*.57})`;lg.fillRect(0,0,w,h);
        if(night>0){
            lg.globalCompositeOperation='destination-out';
            for(const [x,y] of [...lights,[player.x,player.y-12]]){
                const sx=x-cx,sy=y-cy,r= x===player.x?42:34;
                if(sx<-r||sy<-r||sx>w+r||sy>h+r)continue;
                const glow=lg.createRadialGradient(sx,sy,2,sx,sy,r);glow.addColorStop(0,'rgba(0,0,0,.92)');glow.addColorStop(1,'rgba(0,0,0,0)');lg.fillStyle=glow;lg.fillRect(sx-r,sy-r,r*2,r*2);
            }
            lg.globalCompositeOperation='source-over';
        }
        ctx.drawImage(lightLayer,0,0);
        ctx.fillStyle=`rgba(255,174,99,${(dawn+dusk)*.17})`;ctx.fillRect(0,0,w,h);
        if(['Rain','Storm'].includes(weather)){ctx.fillStyle='rgba(69,91,112,.20)';ctx.fillRect(0,0,w,h);}
        if(weather==='Heat'){ctx.fillStyle='rgba(255,221,135,.16)';ctx.fillRect(0,0,w,h);}
        const wrap=(v,m)=>((v%m)+m)%m;
        for(const p of particles){
            const t=now/1000;
            if(weather==='Rain'||weather==='Storm'){
                const x=wrap(p.x*w-t*30*p.speed,w),y=wrap(p.y*h+t*150*p.speed,h);
                ctx.strokeStyle='rgba(215,236,249,.65)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-4,y+12);ctx.stroke();
            }else if(weather==='Snow'||weather==='Wind'||season==='Spring'||season==='Autumn'){
                const snow=weather==='Snow', wind=weather==='Wind';
                if(!snow&&!wind&&p.phase%5>1)continue;
                const x=wrap(p.x*w+t*(wind?38:8)*p.speed+Math.sin(t+p.phase)*8,w),y=wrap(p.y*h+t*(snow?12:7)*p.speed,h);
                ctx.fillStyle=snow?'rgba(255,255,255,.85)':season==='Autumn'?'#d79854':'#f5c5d7';ctx.fillRect(x,y,snow?2:3,2);
            }
            if(night>.4&&weather==='Clear'&&p.phase%7<1){const x=wrap(p.x*w+Math.sin(t+p.phase)*12,w),y=wrap(p.y*h+Math.cos(t+p.phase)*10,h);ctx.fillStyle=`rgba(255,245,150,${.35+.3*Math.sin(t*2+p.phase)})`;ctx.fillRect(x,y,2,2);}
        }
        if(weather==='Storm' && now%13000<90){ctx.fillStyle='rgba(245,245,255,.32)';ctx.fillRect(0,0,w,h);}
    }
    function updateClimate(){
        const c=Climate.current();
        $('clockTime').textContent=Climate.format(c.minute);
        $('clockWeather').textContent=c.season+' · '+c.weather+(Climate.isPreview()?' · Preview':'');
        $('worldDay').textContent=c.date;
    }
    function applyPreview(){Climate.preview($('previewTime').value,$('previewWeather').value);updateClimate();}
    $('clock').onclick=()=>{keys.clear();$('climateDialog').showModal();};
    $('previewTime').onchange=$('previewWeather').onchange=applyPreview;
    $('resetClimate').onclick=()=>{$('previewTime').value=$('previewWeather').value='live';applyPreview();};
    $('closeClimate').onclick=()=>$('climateDialog').close();
    updateClimate();
    let last=performance.now(), mapTime=0, cameraX=player.x, cameraY=player.y;
    let snowyTerrain;
    function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(!document.hidden&&!document.querySelector('dialog[open]'))Climate.advance(dt);const dx=Number(keys.has('right'))-Number(keys.has('left')),dy=Number(keys.has('down'))-Number(keys.has('up'));const moving=!!(dx||dy);const px=player.x,py=player.y;if(moving&&!document.querySelector('dialog[open]')){const speed=95*dt/(Math.hypot(dx,dy)||1);if(!blocked(player.x+dx*speed,player.y)&&!actorBlocked(player,player.x+dx*speed,player.y))player.x+=dx*speed;if(!blocked(player.x,player.y+dy*speed)&&!actorBlocked(player,player.x,player.y+dy*speed))player.y+=dy*speed;}
        PixelActors.track(player,px,py);
        guideTick(dt);
        if (Story.data.finished && !document.querySelector('dialog[open]')) {
            const c=Climate.current();
            for(const a of actors){
                a.walking=false;
                if(a.stationary)continue;
                const name=Neighbors.destination(a.name,c);
                if(a.destination!==name){
                    a.destination=name;
                    const p=locations.find(l=>l.name===name);
                    a.route=p?routeTo(a.x,a.y,p.x+Math.round(a.phase*5)-15,p.y+85):[];
                    if(a.route.length && blocked(a.x,a.y)){[a.x,a.y]=a.route[0];a.route.shift();}
                }
                if(a.route?.length){const ax=a.x,ay=a.y;const [x,y]=a.route[0],d=Math.hypot(x-a.x,y-a.y),speed=48*dt;
                    faceRoute(a,x,y);a.walking=d>0.1;
                    const nx=d<=speed?x:a.x+(x-a.x)*speed/d,ny=d<=speed?y:a.y+(y-a.y)*speed/d;
                    if(actorStep(a,nx,ny)&&d<=speed)a.route.shift();
                    PixelActors.track(a,ax,ay);
                }
            }
        }
        cameraX+=(player.x-cameraX)*Math.min(1,dt*9);cameraY+=(player.y-cameraY)*Math.min(1,dt*9);const cx=Math.round(Math.max(0,Math.min(SIZE-canvas.width,cameraX-canvas.width/2))),cy=Math.round(Math.max(0,Math.min(SIZE-canvas.height,cameraY-canvas.height/2)));
        ctx.clearRect(0,0,canvas.width,canvas.height);const snow=Climate.current().weather==='Snow'; if(snow&&!snowyTerrain)snowyTerrain=SnowArt.ground(terrain);ctx.drawImage(snow?snowyTerrain:terrain,cx,cy,canvas.width,canvas.height,0,0,canvas.width,canvas.height);ctx.save();ctx.translate(-cx,-cy);
        drawWaterfall(now);
        if(landscape) LandscapeV14.waterFX(ctx,now);
        for(let i=1;i<Waterways.creek.length;i++){
            const a=Waterways.creek[i-1],b=Waterways.creek[i];
            for(let j=0;j<3;j++){const u=(now/7000+j/3+i*.13)%1,x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u+((j%3)-1)*8;
                if(x>bridge.left-10&&x<bridge.right+10)continue;
                box(ctx,x,y,5+2*(j%2),1,'#c2eee699');
            }
        }
        // Reflections in the open central water, away from the illustrated dock and banks.
        if(landscape)for(let i=0;i<8;i++){
            const phase=(now/2400+i*.137)%1,x=1290+(i*17)%110+phase*5,y=1610+(i*13)%55;
            const alpha=Math.sin(phase*Math.PI)*.48;ctx.save();ctx.globalAlpha=alpha;box(ctx,x,y,4+Math.floor(phase*8),1,'#d4f5ef');ctx.restore();
        }
        drawWaterLife(now);
        if(Community.data.completed.maple)for(let i=0;i<12;i++)flower(ctx,390+i*5,1475+Math.sin(i)*5,'#edc77e');
        if(Community.pendingCelebrations().length){for(let i=0;i<7;i++){const x=994+i*10,y=1122+Math.sin(i+now/350)*3;box(ctx,x,y,5,5,['#e5b0c2','#e9cc7f','#a9c6a0'][i%3]);}}
        const visible=objects.filter(o=>o.x+o.img.width>cx&&o.x<cx+canvas.width&&o.y+o.img.height>cy&&o.y<cy+canvas.height).map(o=>({...o,depth:o.y+o.img.height}));
        for(const a of [...actors.filter(activeActor),{...player,name:'',img:avatarImage}])visible.push({...a,actor:true,depth:a.y});visible.sort((a,b)=>a.depth-b.depth);
        const climate=Climate.current();
        const actorHeight=EnvironmentArt.style==='legacy'?46:56;
        const actorWidth=Math.round(actorHeight*34/46);
        for(const o of visible){if(!o.actor){const sway=o.fruit&&o.shake>now?Math.round(Math.sin(now/25)*3):0;ctx.drawImage(snow&&(o.snowRoof||canopyVariants.includes(o.img)||o.img===deepTree)?SnowArt.capped(o.img,o.snowRoof?8:12):o.img,Math.round(o.x+sway),Math.round(o.y));if(o.shop)shopDetails(o,now,climate);if(o.fruit&&ripe(o)){for(const [dx,dy] of [[-12,-43],[11,-38],[0,-52]])fruitIcon(ctx,o.baseX+dx+sway,o.baseY+dy,o.type);}continue;}ellipse(ctx,o.x,o.y,Math.round(actorWidth*10/34),3,'#52694777');if(o.stationary){if(o.img.complete&&o.img.naturalWidth)ctx.drawImage(o.img,Math.round(o.x-actorWidth/2),Math.round(o.y-actorHeight+2),actorWidth,actorHeight);}else PixelActors.draw(ctx,o.name==='Finn'&&finnWalk.complete&&finnWalk.naturalWidth?finnWalk:o.img,{...o,walking:o.walking&&!document.querySelector('dialog[open]')},now,actorWidth,actorHeight);if(o.name&&Math.hypot(o.x-player.x,o.y-player.y)<120){ctx.font='bold 8px sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff5df';ctx.fillRect(o.x-ctx.measureText(o.name).width/2-2,o.y-actorHeight-9,ctx.measureText(o.name).width+4,10);ctx.fillStyle='#594638';ctx.fillText(o.name,o.x,o.y-actorHeight-1);}}
        for(const drop of Object.values(Nature.data.drops)){for(let j=0;j<3;j++)fruitIcon(ctx,drop.x-8+j*8,drop.y+(j%2)*3,drop.type);}
        for(const p of Gardening.plots.filter(p=>p.id.startsWith('garden-'))){const plot=Gardening.state(p.id);box(ctx,p.x-10,p.y-8,20,16,plot.watered?.includes(Nature.civilDay())?'#856448':'#b18a60');if(plot.seed){const stage=Gardening.growth(plot);if(stage)flower(ctx,p.x-2,p.y-5,Gardening.plants[plot.seed].color);else ellipse(ctx,p.x,p.y,3,2,'#765238');}}
        if(Story.data.equipped==='Shovel'){box(ctx,player.x+11,player.y-23,2,18,'#895d40');box(ctx,player.x+8,player.y-7,8,6,'#9ba6ac');}if(Story.data.equipped==='Watering Can'){box(ctx,player.x+10,player.y-15,12,8,'#7cb5a9');box(ctx,player.x+20,player.y-19,3,8,'#7cb5a9');}
        if(!snow)drawButterflies(now);
        ctx.restore();atmosphere(now,cx,cy);if(now-mapTime>180){mapTime=now;updateClimate();drawMap($('mini'),false);const near=[...locations].sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y));$('area').textContent=near[0].name; $('interact').innerHTML=near[0].name==='Your Home'&&Math.hypot(player.x-near[0].x,player.y-near[0].y)<85?'Enter home <small>E</small>':'Explore <small>E</small>'; if(atWoods())$('interact').innerHTML='Enter Deep Woods <small>E</small>'; const fruit=nearbyFruit();if(fruit&&!atWoods())$('interact').innerHTML=(fruit.drop?'Collect fruit':ripe(fruit.tree)?'Shake tree':'Inspect tree')+' <small>E</small>'; if(nearGarden())$('interact').textContent=Gardening.action(nearGarden().id)+' · E'; if(nearHouse()&&Story.data.finished)$('interact').textContent='Enter '+nearHouse().name+' · E'; if(nearShop())$('interact').innerHTML='Enter '+nearShop().name+' <small>E</small>'; if(nearMailbox())$('interact').innerHTML='Check mail <small>E</small>'; $('nearby').textContent='Nearby: '+near.slice(1,4).map(p=>p.name).join(' · '); if(!Story.data.finished&&Math.hypot(player.x-guide.x,player.y-guide.y)<55)$('interact').innerHTML='Talk to Finn <small>E</small>'; if(nearNeighbor())$('interact').textContent='Talk to '+nearNeighbor().name+' · E';if(atSwamp())$('interact').textContent=(Hannah.unlocked()?'Enter Shroomswamp':'Shroomswamp · Locked')+' · E';if(nearCelebration())$('interact').textContent='Community celebration · E'; $('interact').hidden=$('interact').textContent.trim()==='Explore E'; const objective=$('storyObjective'); objective.hidden=Story.data.finished; objective.textContent=Story.data.met?(guideReady?'Talk to Finn · ':'Follow Finn · ')+Story.stops[Story.data.step][0]:'Meet Finn at the village entrance';}
        requestAnimationFrame(frame);
    }
    if(['localhost','127.0.0.1'].includes(location.hostname))window.worldV14={player,blocked,routeTo,locations,terrain,objects,obstacles,routes,landscape:LandscapeV14};
    requestAnimationFrame(frame);
})();
