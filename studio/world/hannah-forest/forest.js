// Hannah's Forest: a separate explorable area built from layout.json (Map Builder export).
(async () => {
    const oakArea=document.body.dataset.area==="oak", TS=32;
    if (!Nature.demo && (!Story.data.finished || !Hannah.unlocked())) { location.replace('../'); return; }
    const response=await fetch('layout.json?v=main-style-5',{cache:'no-cache'});
    if(response.ok===false)throw Error('Map layout not available (HTTP '+response.status+')');
    const layout=await response.json();
    if(!Number.isInteger(layout.width)||!Number.isInteger(layout.height)||!Array.isArray(layout.objects)||!Array.isArray(layout.tiles))throw Error('Invalid map layout');
    const GW=layout.width, GH=layout.height, W=GW*TS,H=GH*TS;
    // Use the same approved village illustration and asset bank as the main world.
    const loadURL=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src;});
    const shared=['pine','pine2','blossom','whiteblossom','oak','autumn','bush','lamp','stump','rock','fence','cottage','v24-trail','v24-meadow','v22-cliff','dark-oak','smalloak','bench','flowerpot','v24-paving','grass-soft','v26-water','v24-deck','v38-fern','v38-lilies','v38-mushroom','v38-pebbles','v38-reeds','v38-wildflowers'];
    const legacy=['dark-pine','dark-pine2','dark-smalloak','v22-grass','v22-grass-soft','v24-water'];
    const img={};
    await Promise.all([...shared.map(async n=>{img[n]=await loadURL('../custom-map/assets/'+n+'.png')||await loadURL('../assets/environment/'+n+'.png');}),...legacy.map(async n=>{img[n]=await loadURL('../assets/environment/'+n+'.png');})]);
    const approved=await loadURL('../custom-map/approved-map.png?v=46');
    const canvas=$('swamp'), g=canvas.getContext('2d');
    const terrain=document.createElement('canvas'); terrain.width=W; terrain.height=H; const t=terrain.getContext('2d');
    let seed=2417; const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const tile=(x,y)=>layout.tiles[y]?.[x];
    const solidTile=n=>n==='water'||n==='cliff';
    // Texture samples from approved-map.png (1448×1086): use continuous mirrored
    // swatches at the village's native art scale (world image is 2048×1536).
    // Fallbacks use village asset textures when a different source revision is installed.
    const fill={darkgrass:'#668e37',grass:'#91b747',meadow:'#9dbb4b',dirt:'#eac078',cliff:'#77695d',water:'#3199b4',stone:'#b4a084',flowerbed:'#87aa44',bridge:'#9f7144'};
    const pats={}; const pat=n=>pats[n] ||= img[n]?t.createPattern(img[n],'repeat'):null;
    const canonical=approved&&approved.width===1448&&approved.height===1086;
    function swatch(name,sx,sy,sw,sh){
        if(!canonical)return;
        const c=document.createElement('canvas'),w=Math.round(sw*2048/1448),h=Math.round(sh*1536/1086);
        c.width=w*2;c.height=h*2;const a=c.getContext('2d');a.imageSmoothingEnabled=false;
        for(let iy=0;iy<2;iy++)for(let ix=0;ix<2;ix++){a.save();a.translate(ix*w+(ix?w:0),iy*h+(iy?h:0));a.scale(ix?-1:1,iy?-1:1);a.drawImage(approved,sx,sy,sw,sh,0,0,w,h);a.restore();}
        img[name]=c;
    }
    swatch('village-grass',1314,122,28,28);
    swatch('village-meadow',282,1050,28,28);
    swatch('village-path',704,210,25,32);
    swatch('village-water',1236,936,20,20);
    swatch('village-stone',600,587,26,19);
    swatch('village-cliff',1312,799,32,24);
    const tilePat={dirt:canonical?'village-path':'v24-trail',meadow:canonical?'village-meadow':'grass-soft',grass:canonical?'village-grass':'grass-soft',darkgrass:canonical?'village-grass':'grass-soft',cliff:canonical?'village-cliff':'v22-cliff',stone:canonical?'village-stone':'v24-paving',flowerbed:canonical?'village-meadow':'grass-soft',water:canonical?'village-water':'v26-water'};
    t.imageSmoothingEnabled=false;
    const hash=(x,y)=>((Math.imul(x+157,1597334677)^Math.imul(y+347,3812015801))>>>0)/4294967296;
    const r=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
    const land=n=>n&&n!=='water'&&n!=='bridge'&&n!=='cliff';
    const green=n=>['grass','darkgrass','meadow','flowerbed'].includes(n);
    const edgeDirs=[[1,0],[-1,0],[0,1],[0,-1]];
    const waves=[],lamps=[];
    function bloom(c,x,y,col){
        r(c,x,y+1,1,4,'#496743');r(c,x-1,y+3,2,1,'#7f9e56');
        r(c,x-1,y,3,1,col);r(c,x,y-1,1,3,col);r(c,x,y,1,1,'#f4d58e');
    }
    function grassTuft(c,x,y,col){
        r(c,x-2,y-3,1,4,col);r(c,x,y-5,1,6,col);r(c,x+2,y-2,1,3,col);
        r(c,x-1,y,4,1,'#34553d55');
    }
    function stamp(c,n,x,y,w,h){
        const a=img[n];if(a)c.drawImage(a,Math.round(x-w/2),Math.round(y-h),w,h);
    }
    function flowerPatch(c,x,y,variant){
        // The village illustration includes dense leafy blossom clumps. Sample only
        // flower interiors, clipping the grassy margin inside the ground decoration.
        if(canonical&&variant!==2){
            const crop=variant===0?[457,275,29,21]:variant===1?[941,766,30,21]:[458,276,26,20];
            c.save();c.beginPath();c.ellipse(x,y-9,16,11,0,0,7);c.clip();
            c.drawImage(approved,...crop,Math.round(x-17),Math.round(y-21),34,23);c.restore();
        }else {stamp(c,'v38-wildflowers',x-5,y,22,20);stamp(c,'v38-wildflowers',x+4,y+3,25,20);}
        stamp(c,'v38-wildflowers',x+9,y+3,20,13);
    }
    for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){
        const n=tile(x,y), px=x*TS,py=y*TS,variation=hash(x,y);
        r(t,px,py,TS,TS,fill[n]||fill.darkgrass);
        const p=pat(tilePat[n]); if(p){t.save();t.globalAlpha=n==='darkgrass'?.58:n==='water'?.57:.94;t.fillStyle=p;t.fillRect(px,py,TS,TS);t.restore();}
        if(n==='water'){
            // Water stays a continuous base, not a checkerboard of tinted tiles.
            for(let k=0;k<3;k++){
                const a=px+3+rand()*22,b=py+3+rand()*25;
                r(t,a,b,3+Math.floor(rand()*5),1,rand()>.5?'#d4f5ef30':'#176c8930');
            }
            if(variation>.53)waves.push({x:px+5+rand()*19,y:py+5+rand()*22,p:rand()*6.28,w:4+rand()*12});
        } else if(n==='bridge'){
            // Weathered planks aligned across the direction of travel, with edge rails later.
            for(let i=0;i<TS;i+=8){
                r(t,px,py+i,TS,7,i%16?'#a17b51':'#b28d60');
                r(t,px,py+i,TS,1,'#d4b07b');r(t,px+3+Math.floor(rand()*20),py+i+3,6,1,'#74553777');
            }
            if(img['v24-deck']){const a=img['v24-deck'];t.save();t.translate(px+TS/2,py+TS/2);t.rotate(Math.PI/2);t.drawImage(a,a.width*.15,a.height*.18,a.width*.7,a.height*.64,-TS/2,-TS/2,TS,TS);t.restore();}
        } else if(green(n)){
            
            for(let k=0;k<4;k++){const a=px+3+rand()*26,b=py+5+rand()*23;grassTuft(t,a,b,n==='darkgrass'?'#4f823d':'#85a53e');}
            const edge=edgeDirs.some(([dx,dy])=>['dirt','stone','water'].includes(tile(x+dx,y+dy)));
            if(variation>(edge?.28:.70)||n==='flowerbed'){
                if(n==='flowerbed'){for(let k=0;k<3;k++){const a=px+6+rand()*20,b=py+7+rand()*18;grassTuft(t,a,b,'#47734b');r(t,a-3,b-2,3,2,'#71914e');r(t,a+1,b-4,4,2,'#91aa62');}}
                const colors=['#f2a6cd','#fff2d5','#c4a5f2','#f6d75a'];
                if(n==='flowerbed'||(edge&&variation>.67))flowerPatch(t,px+15,py+25,Math.floor(hash(x+12,y+3)*3));
                else if(variation>.79)stamp(t,'v38-fern',px+16,py+25,20,15);
                for(let k=0;k<(n==='flowerbed'?7:4);k++)bloom(t,px+5+rand()*22,py+6+rand()*21,colors[Math.floor(rand()*colors.length)]);
            }
        } else if(n==='cliff'&&oakArea&&edgeDirs.some(([dx,dy])=>tile(x+dx,y+dy)==='water')){
            // Rocky outcrops rise from the lake; the solid cliff tile stays visibly unwalkable.
            r(t,px,py,TS,TS,fill.water);const waterPat=pat(tilePat.water);if(waterPat){t.save();t.fillStyle=waterPat;t.globalAlpha=.57;t.fillRect(px,py,TS,TS);t.restore();}
            t.fillStyle='#1b4754';t.beginPath();t.ellipse(px+16,py+21,15,7,0,0,7);t.fill();
            r(t,px+3,py+27,17,1,'#8aafa06f');r(t,px+12,py+30,15,1,'#8aafa040');
            if(img.rock){t.imageSmoothingEnabled=false;t.drawImage(img.rock,px+2,py+2,28,24);}
        } else if(n==='cliff'&&green(tile(x,y-1))){
            for(let k=0;k<TS;k+=4){const d=4+Math.floor(hash(x+k,y)*4);r(t,px+k,py,4,d,'#6b923a');r(t,px+k,py,4,d-2,'#a8c04b');}
        } else if(n==='dirt'||n==='stone'){
            for(let k=0;k<5;k++)r(t,px+rand()*30,py+rand()*30,2,1,n==='stone'?'#e0d2ae55':'#806f4c44');
            // Irregular grassy verge without changing collision or disguising water.
            for(const [dx,dy] of edgeDirs)if(green(tile(x+dx,y+dy))){
                for(let k=0;k<TS;k+=4){
                    const width=2+Math.floor(rand()*5), ax=dx>0?px+TS-width:dx<0?px:px+k, ay=dy>0?py+TS-width:dy<0?py:py+k;
                    r(t,ax,ay,dx?width:4,dy?width:4,'#9ab647');
                    if(rand()>.35)r(t,ax,ay,2,2,'#b0c65a');
                }
            }
        }
    }
    // Shoreline segments are axis-aligned, with a shallow shelf and mossy banks.
    for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){
        if(tile(x,y)!=='water')continue;
        const px=x*TS,py=y*TS;
        for(const [dx,dy] of edgeDirs){
            if(!land(tile(x+dx,y+dy)))continue;
            const ax=dx>0?px+TS:dx<0?px:px,ay=dy>0?py+TS:dy<0?py:py;
            r(t,ax-(dx>0?10:0),ay-(dy>0?10:0),dx?10:TS,dy?10:TS,'#6ec7c64f');
            r(t,ax-(dx>0?4:0),ay-(dy>0?4:0),dx?4:TS,dy?4:TS,'#5d6550');
            for(let k=7;k<TS;k+=17){
                const a=dx?ax-dx*4:px+k,b=dy?ay-dy*4:py+k;
                const w=16+Math.floor(hash(x+k,y)*7),h=11+Math.floor(hash(x,y+k)*5);
                t.fillStyle='#155a7759';t.beginPath();t.ellipse(a,b+2,w*.53,4,0,0,7);t.fill();
                if(img.rock)stamp(t,'rock',a,b+5,w,h);
                else r(t,a-3,b-3,7,5,'#9d927a');
                if(hash(x+k,y+7)>.76)stamp(t,'v38-reeds',a-dx*5,b-dy*5,18,17);
                r(t,a-dx*9-2,b-dy*9,5,1,'#d7f5e8a0');
            }
        }
        // Floating lily pads and pale flowers near shores, never across bridges.
        if(edgeDirs.some(([dx,dy])=>land(tile(x+dx,y+dy)))&&hash(x+8,y+2)>.57){
            const a=px+7+rand()*18,b=py+9+rand()*15;
            r(t,a-5,b,12,4,'#174b4c66');r(t,a-4,b-3,9,5,'#598454');r(t,a-2,b-4,5,7,'#7c9d61');r(t,a+2,b-3,3,2,'#36705d');
            stamp(t,'v38-lilies',a,b+5,24,17);
            if(hash(x,y+6)>.55)bloom(t,a,b-3,'#f5afcb');
            if(hash(x+1,y+5)>.5){r(t,a+8,b+8,7,3,'#54865f');r(t,a+10,b+7,4,2,'#86a564');}
        }
    }
    // Small bridge posts and railings outside the clear walking lane.
    for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)if(tile(x,y)==='bridge'){
        for(const side of [-1,1])if(tile(x+side,y)!=='bridge'){
            const a=(x+(side>0?1:0))*TS+(side>0?-4:1),b=y*TS;
            r(t,a-1,b,5,TS,'#624a36');r(t,a,b,2,TS,'#c3a170');
            r(t,a-2,b+2,6,7,'#634832');r(t,a-2,b+1,6,3,'#dab783');
            if(tile(x,y-1)!=='bridge'||tile(x,y+1)!=='bridge'){r(t,a-3,b+10,8,10,'#60482e');r(t,a-2,b+11,6,5,'#efd48a');r(t,a-4,b+9,10,2,'#735a3a');}
        }
    }
    // Dedupe objects the builder placed twice.
    const seen=new Set(), objs=layout.objects.filter(o=>{const k=o.id+','+o.x+','+o.y;if(seen.has(k))return false;seen.add(k);return true;});
    const solids=[], objects=[];
    const fit=(im,x,y,w,hMax,flip)=>{ // draw image anchored bottom-center of the given box
        const s=Math.min(w/im.width,hMax/im.height); return {im,w:Math.round(im.width*s),h:Math.round(im.height*s)};};
    const cherry=[img.blossom,img.whiteblossom];
    function add(o){
        const px=o.x*TS, py=o.y*TS, fw=o.footprint.width*TS, fh=o.footprint.height*TS, bottom=py+fh, cx=px+fw/2;
        let im=null,w=fw,hMax=fh,hit=null;
        switch(o.id){
            case 'tree_pine': im=((o.x*7+o.y*3)%3===0?img.pine2:(o.x+o.y)%4===0?img['dark-pine']:img.pine); w=fw*1.12; hMax=fh*1.9; hit=[cx-9,bottom-14,18,12]; break;
            case 'tree_willow': im=(o.x+o.y)%9===0?img.autumn:(o.x+o.y)%4===0?img.smalloak:img.oak; w=fw*1.25; hMax=fh*1.2; hit=[cx-10,bottom-14,20,12]; break;
            case 'tree_cherry': im=cherry[(o.x+o.y)%2]; w=fw*1.2; hMax=fh*1.5; hit=[cx-9,bottom-14,18,12]; break;
            case 'bush': im=img.bush; w=TS*1.1; hMax=TS*1.12; hit=[px+4,py+12,TS-8,TS-14]; break;
            case 'lamp': im=img.lamp; w=TS*.7; hMax=TS*2.2; hit=[px+11,py+TS-10,10,8]; lamps.push({x:cx,y:bottom-40}); break;
            case 'bench': im=img.bench; w=fw*.85;hMax=fh;hit=[px+7,bottom-16,fw-14,14];break;
            case 'flowerpot': im=img.flowerpot;w=TS*.75;hMax=TS;hit=[px+10,bottom-10,12,8];break;
            case 'stump': im=img.stump; w=TS*.9; hMax=TS; hit=[px+5,py+14,TS-10,TS-16]; break;
            case 'rock': im=img.rock; w=TS; hMax=TS; hit=[px+4,py+12,TS-8,TS-14]; break;
            case 'fence_v': for(let i=0;i<o.footprint.height;i++){objects.push({draw:c=>{
                    const b=py+i*TS, x=px+TS/2;
                    r(c,x-5,b,10,TS,'#64482f');r(c,x-3,b,3,TS,'#9c713f');r(c,x+1,b,2,TS,'#d3a564');
                    for(const yy of [b+3,b+19]){r(c,x-6,yy-6,12,19,'#553723');r(c,x-4,yy-5,8,16,'#b37f49');r(c,x-3,yy-5,6,3,'#f3ca86');r(c,x+2,yy-1,2,10,'#845831');}
                },y:py+(i+1)*TS});}
                solids.push([px+10,py,12,fh]); return;
            case 'mushroom': objects.push({y:py+TS,draw:c=>{if(img['v38-mushroom']){stamp(c,'v38-mushroom',px+16,py+29,28,21);return;}for(const [dx,dy,r,col] of [[10,22,6,'#d9544f'],[21,24,5,'#e8c07a'],[16,18,4,'#d9544f']]){c.fillStyle='#efe6d0';c.fillRect(px+dx-1,py+dy,3,6);c.fillStyle=col;c.beginPath();c.ellipse(px+dx,py+dy,r,r*.7,0,Math.PI,0);c.fill();c.fillStyle='#fff8';c.fillRect(px+dx-2,py+dy-3,2,2);}}}); return;
            case 'ancient_oak': im=img.oak||img['dark-oak']; w=fw*1.8;hMax=fh*2.2;hit=[cx-23,bottom-19,46,18];break;
            case 'stonewall': objects.push({y:bottom,draw:c=>{c.fillStyle='#565d54';c.fillRect(px+2,py+fh-16,fw-4,14);for(let j=3;j<fw-4;j+=15){c.fillStyle='#b0ab96';c.fillRect(px+j,py+fh-19,12,8);c.fillStyle='#7c8672';c.fillRect(px+j,py+fh-11,11,5);c.fillStyle='#688951';c.fillRect(px+j,py+fh-19,8,3);c.fillStyle='#9aaa68';c.fillRect(px+j+1,py+fh-18,6,1);}}});solids.push([px+2,py+fh-16,fw-4,14]);return;
            case 'well': objects.push({y:bottom,draw:c=>{
                c.fillStyle='#163a3255';c.beginPath();c.ellipse(cx,bottom-6,30,11,0,0,7);c.fill();
                c.fillStyle='#5c6558';c.beginPath();c.ellipse(cx,bottom-14,26,17,0,0,7);c.fill();
                c.fillStyle='#989888';c.beginPath();c.ellipse(cx,bottom-21,25,14,0,0,7);c.fill();
                c.fillStyle='#d0c5a7';c.beginPath();c.ellipse(cx,bottom-25,25,14,0,0,7);c.fill();
                c.fillStyle='#42635e';c.beginPath();c.ellipse(cx,bottom-25,18,9,0,0,7);c.fill();
                c.fillStyle='#73b4ae';c.beginPath();c.ellipse(cx,bottom-23,15,6,0,0,7);c.fill();
                for(let i=-20;i<=20;i+=8){r(c,cx+i,bottom-13,1,7,'#454f49');r(c,cx+i,bottom-11,5,2,'#b2ad93');}
                r(c,cx-10,bottom-25,12,1,'#d5e5bc');r(c,cx+4,bottom-20,7,1,'#c1ddd0');
                for(const [a,b] of [[-23,-13],[-15,-7],[18,-9]])grassTuft(c,cx+a,bottom+b,'#7e9a54');
            }});solids.push([cx-23,bottom-28,46,27]);return;
            case 'home': return; // drawn below as Hannah's cottage
            case 'plaza_arch': return; // drawn below as the forest gate
        }
        if(!im)return; const f=fit(im,px,py,w,hMax); objects.push({im:f.im,w:f.w,h:f.h,x:Math.round(cx-f.w/2),y:Math.round(bottom-f.h+ (o.id==='tree_pine'?4:2)),by:bottom}); if(hit)solids.push(hit);
    }
    for(const o of objs)add(o);
    // Hannah's cottage (the builder's "Neighbor home", 4x4 at 12,2) and the forest gate (arch at 13,5).
    const home=objs.find(o=>o.id==='home'), arch=objs.find(o=>o.id==='plaza_arch');
    let doorX=0,doorY=0;
    if(!oakArea){
    const hx=home.x*TS, hy=home.y*TS, hw=home.footprint.width*TS;
    doorX=(home.x+2)*TS+TS/2; doorY=(arch.y)*TS+6;
    solids.push([hx+4,hy+8,hw-8,(arch.y-home.y)*TS-16]);
    objects.push({y:arch.y*TS,draw:c=>{
        const cw=hw+36, ch=Math.round(cw*154/309*1.25); const bx=Math.round(doorX-cw*.42), by=arch.y*TS-6-ch+14;
        c.fillStyle='#00000030';c.beginPath();c.ellipse(hx+hw/2,arch.y*TS-6,cw*.45,7,0,0,7);c.fill();
        if(img.cottage){c.imageSmoothingEnabled=false;c.drawImage(img.cottage,bx,by,cw,ch);}else{c.fillStyle='#b69a73';c.fillRect(hx,hy+20,hw,70);c.fillStyle='#4b4458';c.fillRect(hx-10,hy,hw+20,28);}
                c.fillStyle='#f4e4b8';c.fillRect(doorX+54,arch.y*TS-52,34,14);c.fillStyle='#5c4a38';c.font='bold 9px Georgia';c.textAlign='center';c.fillText("Hannah",doorX+71,arch.y*TS-42);
    }});
    // Stone gate posts with a hanging lantern; the middle tile stays open.
    for(const cx of [arch.x,arch.x+2]){const px=cx*TS;solids.push([px+3,(arch.y+1)*TS-10,26,TS+6]);}
    objects.push({y:(arch.y+2)*TS,draw:c=>{
        for(const cx of [arch.x,arch.x+2]){const px=cx*TS;c.fillStyle='#00000026';c.fillRect(px+2,(arch.y+2)*TS-6,TS-2,6);c.fillStyle='#7d786b';c.fillRect(px+4,arch.y*TS+4,24,TS*2-8);c.fillStyle='#a39e8c';c.fillRect(px+4,arch.y*TS+4,6,TS*2-8);c.fillStyle='#5f5b52';c.fillRect(px+22,arch.y*TS+8,6,TS*2-12);for(let j=9;j<TS*2-7;j+=10){r(c,px+5,arch.y*TS+j,22,1,'#575e50');r(c,px+6+(j%20?9:0),arch.y*TS+j+1,1,8,'#a8a490');}for(let j=8;j<43;j+=7){r(c,px+4+(j%3),arch.y*TS+j,5,4,'#698550');r(c,px+7,arch.y*TS+j-1,3,2,'#97aa62');}}
        const ax=arch.x*TS+TS*1.5,ay=arch.y*TS+10;
        c.strokeStyle='#5d3f29';c.lineWidth=10;c.beginPath();c.ellipse(ax,ay,37,20,0,Math.PI,Math.PI*2);c.stroke();
        c.strokeStyle='#b17b43';c.lineWidth=6;c.beginPath();c.ellipse(ax,ay-1,37,20,0,Math.PI,Math.PI*2);c.stroke();
        c.strokeStyle='#edba69';c.lineWidth=2;c.beginPath();c.ellipse(ax,ay-3,36,19,0,Math.PI,Math.PI*2);c.stroke();
        for(let j=0;j<7;j++){const a=Math.PI+j*Math.PI/6;const x=ax+Math.cos(a)*37,y=ay+Math.sin(a)*20;stamp(c,'v38-wildflowers',x,y+2,17,13);}
        c.fillStyle='#8c744d';c.fillRect(arch.x*TS+TS*1.5-4,arch.y*TS+5,8,13);c.fillStyle='#f3dc86';c.fillRect(arch.x*TS+TS*1.5-3,arch.y*TS+8,6,9);c.fillStyle='#f3dc8633';c.beginPath();c.arc(arch.x*TS+TS*1.5,arch.y*TS+12,14,0,7);c.fill();
    }});
    }
    // Perimeter: everything outside the grid is solid.
    const blockedTile=(x,y)=>{const tx=Math.floor(x/TS),ty=Math.floor(y/TS);return tx<0||tx>=GW||ty<0||ty>=GH||solidTile(tile(tx,ty));};
    const blocked=(x,y)=>[[0,0],[-5,0],[5,0],[0,-4],[0,3]].some(([a,b])=>blockedTile(x+a,y+b))||solids.some(([a,b,w,h])=>x+5>a&&x-5<a+w&&y+3>b&&y-3<b+h);
    const gate={x:18.5*TS,y:20.5*TS}, entry=oakArea?{x:19*TS,y:TS*.65}:{x:14.5*TS,y:H-10};
    const player={...entry,facing:oakArea?0:3};
    const from=new URLSearchParams(location.search).get('from');
    if(!oakArea&&from==='oak')Object.assign(player,{x:gate.x-TS,y:gate.y,facing:1});
    if(!oakArea&&from==='cottage')Object.assign(player,{x:doorX,y:doorY+10,facing:0});
    const actor=PixelActors.sheet(state), held=new Set(), keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',a:'left',s:'down',d:'right'};
    function leave(url){Nature.save();location.href=url;}
    const targets=oakArea?[
        {...entry,label:'Return to Hannah’s Forest',run:()=>leave('../hannah-forest/?from=oak')},
        {x:18.5*TS,y:12.5*TS,label:'Observe the Ancient Oak',run:()=>notice('The Ancient Oak shelters generations of woodland memories. Its roots run deep beneath the island.')},
        {x:22.5*TS,y:13.3*TS,label:'Visit the wishing well',run:()=>notice('You pause to make a quiet wish beneath the Ancient Oak.')}
    ]:[
        {x:doorX,y:doorY,label:'Knock on Hannah’s door',run:()=>Hannah.talk('../')},
        {...entry,label:'Return to village',run:()=>leave('../')},
        {...gate,label:'Enter Ancient Oak Grove',run:()=>leave('../ancient-oak/')}
    ];
    if(!oakArea)objects.push({y:gate.y,draw:c=>{c.fillStyle='#72543a';c.fillRect(gate.x-15,gate.y-20,4,20);c.fillStyle='#d2bc85';c.fillRect(gate.x-21,gate.y-27,42,13);c.fillStyle='#594c35';c.font='bold 8px Georgia';c.textAlign='center';c.fillText('Oak Grove →',gate.x,gate.y-17);}});
    let timer;function notice(s){$('notice').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('notice').textContent='',4000);}
    notice(oakArea?'Follow the crossing to the Ancient Oak.':'Follow the trail north to Hannah’s cottage, or east to the Ancient Oak Grove.');
    const nearby=()=>targets.find(p=>Math.hypot(p.x-player.x,p.y-player.y)<34);
    function interact(){held.clear();nearby()?.run();}
    $('action').onclick=interact;
    window.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]'))return;const k=keys[e.key]||keys[e.key.toLowerCase()];if(k){e.preventDefault();held.add(k);}if(e.key.toLowerCase()==='e'&&!e.repeat)interact();});
    window.addEventListener('keyup',e=>held.delete(keys[e.key]||keys[e.key.toLowerCase()]));window.addEventListener('blur',()=>held.clear());
    for(const b of document.querySelectorAll('[data-dir]')){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held.add(b.dataset.dir);};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>held.delete(b.dataset.dir);}
    $('bag').onclick=()=>{held.clear();$('items').replaceChildren();for(const [name,count] of Object.entries(Nature.data.bag)){if(count<=0)continue;const p=document.createElement('p');p.textContent=name+' × '+count;$('items').append(p);}$('bagDialog').showModal();};
    let last=0;
    function frame(now){
        const dt=Math.min(.05,(now-last)/1000||0);last=now;
        let dx=Number(held.has('right'))-Number(held.has('left')),dy=Number(held.has('down'))-Number(held.has('up'));
        if(dx&&dy){dx*=.707;dy*=.707;}
        const ox=player.x,oy=player.y;
        if(document.querySelector("dialog[open]"))held.clear();else if(dx||dy){const sp=92*dt,nx=player.x+dx*sp,ny=player.y+dy*sp;if(!blocked(nx,player.y))player.x=nx;if(!blocked(player.x,ny))player.y=ny;}
        PixelActors.track(player,ox,oy);
        const scale=Math.max(1,Math.min(oakArea?1.5:2,Math.floor(Math.min(innerWidth/390,innerHeight/300)*2)/2));
        canvas.width=Math.ceil(innerWidth/scale);canvas.height=Math.ceil(innerHeight/scale);g.imageSmoothingEnabled=false;
        const cx=Math.max(0,Math.min(W-canvas.width,player.x-canvas.width/2)),cy=Math.max(0,Math.min(H-canvas.height,player.y-canvas.height/2-20));
        g.fillStyle='#1c3a2b';g.fillRect(0,0,canvas.width,canvas.height);g.save();g.translate(Math.max(0,Math.floor((canvas.width-W)/2))-Math.round(cx),Math.max(0,Math.floor((canvas.height-H)/2))-Math.round(cy));
        g.drawImage(terrain,0,0);
        // Slow moving, subtle highlights on the water; never animate a land tile.
        for(const w of waves){if(w.x<cx-20||w.y<cy-20||w.x>cx+canvas.width+20||w.y>cy+canvas.height+20)continue;
            const a=Math.sin(now/1250+w.p);if(a>-.1){g.globalAlpha=.17+.23*Math.max(0,a);r(g,w.x+Math.sin(now/1700+w.p)*3,w.y,w.w,1,'#d4f5ef');g.globalAlpha=1;}}

        const list=[...objects,{player:true,y:player.y}].sort((a,b)=>(a.by??a.y)-(b.by??b.y));
        for(const o of list){if(o.player){g.fillStyle='#1a2a2288';g.beginPath();g.ellipse(player.x,player.y,10,3,0,0,7);g.fill();PixelActors.draw(g,actor,player,now,41,56);}else if(o.draw)o.draw(g);else {g.fillStyle='#172e2440';g.beginPath();g.ellipse(o.x+o.w/2,o.by-2,Math.max(4,o.w*.23),Math.max(2,Math.min(9,o.w*.053)),0,0,7);g.fill();g.drawImage(o.im,o.x,o.y,o.w,o.h);}}
        for(const l of lamps){g.globalAlpha=.13+.03*Math.sin(now/370+l.x);g.fillStyle='#f7daa1';g.beginPath();g.arc(l.x,l.y,15,0,7);g.fill();g.globalAlpha=1;}
        for(let i=0;i<42;i++){const x=(i*97+Math.sin(now/1800+i)*13)%W,y=(i*53+Math.cos(now/2200+i)*10+60)%H;if(Math.sin(now/500+i)>0){g.fillStyle='#f3e79a';g.fillRect(x,y,1,1);g.fillStyle='#f3e79a33';g.fillRect(x-1,y-1,3,3);}}
        if(oakArea){for(let i=0;i<16;i++){const a=i*2.399+now/17000;const x=19*TS+Math.cos(a)*(42+(i*19)%105),y=11.5*TS+Math.sin(a)*(20+(i*13)%78);const pulse=Math.sin(now/630+i*1.7);if(pulse>.25){g.globalAlpha=pulse*.6;r(g,x-1,y-1,3,3,'#e9dba1');g.globalAlpha=1;r(g,x,y,1,1,'#fff0b8');}}}
        g.restore();
        const mini=$('swampMap'),m=mini.getContext('2d');m.imageSmoothingEnabled=false;m.drawImage(terrain,0,0,mini.width,mini.height);
        for(const [x,y,col] of [...targets.map(p=>[p.x,p.y,'#edb8c3']),[player.x,player.y,'#fff']]){m.fillStyle=col;m.fillRect(x/W*mini.width-3,y/H*mini.height-3,6,6);}
        const p=nearby();$('action').hidden=!p;if(p)$('action').textContent=p.label+' · E';
        requestAnimationFrame(frame);
    }
    if(['localhost','127.0.0.1'].includes(location.hostname))window.forestGeometry={blocked,targets,player,W,H,solids,entry};
    requestAnimationFrame(frame);
})().catch(error=>{
    // AREA_LOAD_ERROR_V1: never leave an unexplained blank canvas.
    console.error('Hannah’s woodland area failed to load:',error);
    const notice=document.getElementById('notice');
    if(notice)notice.textContent='Hannah’s woodland area could not load: '+(error?.message||String(error))+' — return to Village or reload.';
});
