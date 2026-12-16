// Individual floor plans: fixture footprints are also used for collision.
const ShopDecor = (() => {
    const plans = {
        'Hearth & Hollow':{wall:'#e5c6dc',floor:'#e4d3e3',trim:'#92718e',pattern:'star',counter:[544,500,158,68],activity:[398,392],fixtures:[['books',86,58,152,128],['study',280,76,238,86],['pantry',572,58,142,126],['plant rack',98,292,118,104],['cauldron',334,286,134,122],['table',258,492,138,82],['armchair',430,492,88,82],['rug',240,210,310,250]]},
        Nursery:{wall:'#b5d6bd',floor:'#e9e8ce',trim:'#729b80',pattern:'tile',counter:[522,492,184,72],activity:[194,538],fixtures:[['seed shelf',80,78,156,82],['plant rack',286,78,126,72],['plant rack',566,78,126,72],['produce',84,238,164,148],['table',286,248,146,88],['workbench',528,364,190,92],['plant rack',86,470,122,86],['rug',252,384,214,156]]},
        Grocery:{wall:'#c9e1df',floor:'#f8ebd1',trim:'#78a6a5',pattern:'tile',counter:[88,504,180,68],activity:[650,536],fixtures:[['fridge',78,58,206,76],['bakery',516,58,204,76],['produce',92,200,132,228],['produce',278,214,116,202],['produce',424,214,116,202],['pantry',602,178,120,236],['drinks',604,440,116,90],['table',286,472,174,82]]},
        Restaurant:{wall:'#edc1b0',floor:'#efd0ad',trim:'#bd8273',pattern:'plank',counter:[86,236,194,76],activity:[616,230],fixtures:[['boba',78,70,248,96],['pastry',92,182,224,50],['oven',490,72,208,118],['table',106,392,116,90],['table',262,392,116,90],['table',448,370,116,90],['booth',520,514,170,70],['armchair',84,516,88,82]]},
        Library:{wall:'#b8c6b1',floor:'#d9bf99',trim:'#738b79',pattern:'plank',counter:[316,544,168,62],activity:[640,506],fixtures:[['books',88,56,624,76],['books',72,170,128,232],['books',600,170,128,232],['study',254,214,290,90],['study',254,354,290,90],['armchair',90,488,88,82],['armchair',626,488,88,82]]},
        Hotel:{wall:'#e7c9bd',floor:'#e8caa9',trim:'#a97c78',pattern:'plank',counter:[90,504,178,68],activity:[632,530],fixtures:[['bed',98,94,138,96],['bed',504,94,138,96],['nightstand',268,114,64,60],['wardrobe',354,78,100,112],['sofa',284,234,170,86],['table',128,376,150,88],['table',508,376,150,88],['stool',176,468,42,40],['stool',558,468,42,40],['luggage',544,520,138,62],['plant rack',84,224,70,90],['plant rack',640,224,70,90],['picture',338,208,130,42]]},
        'General Store':{wall:'#d9c5a2',floor:'#e2c6a0',trim:'#9b795c',pattern:'plank',counter:[86,500,184,72],activity:[640,536],fixtures:[['tools',78,70,182,152],['crates',306,80,156,98],['lamp',532,76,182,100],['pantry',84,272,168,116],['table',300,254,170,100],['sofa',536,246,176,86],['armchair',566,384,90,88],['crates',314,432,124,82]]},
        Arcade:{wall:'#b8a6d8',floor:'#dbd0ee',trim:'#8972b6',pattern:'star',counter:[275,50,250,75],activity:[400,380],fixtures:[['cabinet',65,75,110,125],['cabinet',65,240,110,125],['cabinet',65,405,110,125],['claw',620,75,115,155],['cabinet',620,280,115,125],['cabinet',620,445,115,115],['prizes',275,170,250,65]]}
    };
    function draw(shop,{rect,round,oval,text,pot,g}) {
        const art=shop!=='Hearth & Hollow'&&typeof EnvironmentArt!=='undefined'&&EnvironmentArt.style!=='legacy';
        const p=plans[shop], ink='#a37c60', wood='#d8ac80', light='#ffe4b9';
        rect(0,0,800,680,'#e5d5bd');round(26,18,748,642,20,ink);rect(38,36,724,610,p.floor);
        // Warm, softly shaded flooring and a continuous illustrated wall.
        const floorLight=g.createLinearGradient(0,115,0,646);
        floorLight.addColorStop(0,'#8c604323');floorLight.addColorStop(.35,'#fff9e52a');floorLight.addColorStop(1,'#fff9e56b');
        rect(38,115,724,531,floorLight);
        for(let y=115;y<646;y+=28)for(let x=38;x<762;x+=48){
            if(p.pattern==='plank'){rect(x,y,Math.min(48,762-x),1,'#a17b5435');if(x+(Math.floor(y/28)%2)*24<762)rect(x+(Math.floor(y/28)%2)*24,y,1,Math.min(28,646-y),'#a17b5435');}
            else if(p.pattern==='tile'){if((Math.floor((x-38)/48)+Math.floor((y-115)/28))%2===0)rect(x,y,Math.min(48,762-x),Math.min(28,646-y),'#ffffff25');}
            else if((x+y)%3===0){oval(x+20,y+12,3,3,'#fff4ce');rect(x+19,y+5,2,14,'#fff4ce');rect(x+13,y+11,14,2,'#fff4ce');}
        }
        // Shop-specific floor finishes: no common wood floor for every interior.
        if(shop==='Grocery'||shop==='Restaurant'||shop==='Nursery'){
            const colors=shop==='Grocery'?['#e7f0dc','#cadbd0']:shop==='Restaurant'?['#f3d9c7','#dcaea3']:['#d7e0bd','#b8cba7'];
            g.save();g.beginPath();g.rect(38,115,724,531);g.clip();
            for(let y=115;y<646;y+=32)for(let x=38;x<762;x+=32){rect(x,y,32,32,colors[(Math.floor((x-38)/32)+Math.floor((y-115)/32))%2]);rect(x,y,32,1,'#ffffff55');rect(x,y,1,32,'#ffffff44');}g.restore();
        }
        if(art){const tile=EnvironmentArt.pattern(g,shop==='Grocery'||shop==='Nursery'?'floor-stone':'floor-wood');if(tile){rect(38,115,724,531,tile);rect(38,115,724,531,'#e8c9a125');}}
        if(shop==='Library'||shop==='Hotel'){const c=shop==='Library'?'#687d6d':'#9b6267';round(295,126,210,475,18,c);round(303,134,194,459,12,'#e9d7b0');round(310,141,180,445,10,c);for(let y=160;y<570;y+=42){oval(400,y,17,9,'#d8b77e');oval(400,y,9,5,c);}}
        if(shop==='Arcade'){for(let y=140;y<640;y+=48)for(let x=65;x<750;x+=48){g.save();g.translate(x,y);g.rotate(Math.PI/4);rect(-3,-3,6,6,'#f5e0a1');g.restore();}}
        rect(38,36,724,78,p.wall);
        for(let x=39;x<762;x+=24){rect(x,36,10,71,'#fff9ed30');rect(x+12,36,1,71,'#98765916');}
        rect(38,93,724,14,'#f7e7cc');rect(38,107,724,7,p.trim);rect(38,113,724,3,'#83654d38');
        if(shop==='Nursery'){for(let x=42;x<760;x+=60){rect(x,39,55,53,'#bfe4d5');rect(x+26,39,3,53,'#729b80');rect(x,65,55,2,'#729b80');}}
        if(shop==='General Store'){for(let x=42;x<760;x+=92){rect(x,40,5,64,'#9b795c');rect(x+5,42,84,2,'#f4dfb7');}}
        if(shop==='Arcade'){rect(42,48,716,5,'#f5b8d5');rect(42,83,716,4,'#a3e0d1');}
        // Baseboards and side trim give the room a furnished, enclosed feel.
        rect(38,116,8,530,'#fff4dd80');rect(754,116,8,530,'#95725235');
        for(const x of [75,625]){round(x,40,90,62,10,ink);round(x+4,44,82,54,7,'#d9eee5');
            for(let j=0;j<5;j++)oval(x+10+j*15,92,16,10,j%2?'#b7c991':'#a4be91');
            g.save();g.beginPath();g.rect(x+5,45,80,52);g.clip();g.strokeStyle='#ffffff91';g.lineWidth=8;g.beginPath();g.moveTo(x+14,94);g.lineTo(x+60,44);g.stroke();g.restore();
            rect(x+43,47,3,50,p.trim);rect(x+4,70,82,3,p.trim);round(x-5,96,100,7,3,'#f7e1b8');}
        if(art){const wall=EnvironmentArt.pattern(g,'wall-timber');if(wall){rect(38,36,724,78,wall);rect(38,36,724,78,'#ffe0b42b');rect(38,107,724,7,p.trim);}for(const x of [75,625])EnvironmentArt.fitted(g,'window',x,37,90,68);}
        // Small wall-mounted decorative frames, with no textual labels.
        for(const x of [219,568]){round(x,46,38,36,5,ink);round(x+3,49,32,30,3,'#fff1d7');oval(x+19,63,7,7,'#e6a5a4');oval(x+19,63,3,3,'#edcb76');rect(x+18,69,2,7,'#8da36c');}
        if(shop==='Nursery'){
            for(const x of [48,752]){for(let j=0;j<8;j++){const y=125+j*13;oval(x+(j%2?6:-2),y,6,4,j%2?'#92b17e':'#a5c08b');}rect(x,119,1,95,'#809b6b');}
        }
        if(shop==='Hotel'||shop==='Library'||shop==='Restaurant'){round(310,280,180,135,38,p.trim);round(320,290,160,115,32,'#f6e6c9');}
        if(art&&(shop==='Hotel'||shop==='Library'||shop==='Restaurant')){EnvironmentArt.fitted(g,shop==='Library'?'rug-green':'rug-red',320,290,160,115);}
        const palette=['#db8973','#eac369','#99b97b','#98b9c9','#c6a2c9'];
        const sprites={fridge:'fridge',bakery:'bakery',produce:'produce',pantry:'pantry',drinks:'pantry',books:'bookshelf','seed shelf':'pantry',sofa:'sofa',booth:'sofa',armchair:'armchair',luggage:'luggage',table:'dining',study:'dining',oven:'oven',boba:'cafe',pastry:'bakery','plant rack':'houseplant',crates:'crate',lamp:'lamp'};
        const replaced=new Set();
        function fixture([kind,x,y,w,h],idx){
            if(art&&sprites[kind]&&EnvironmentArt.fitted(g,sprites[kind],x,y,w,h,['fridge','bakery','produce','pantry','drinks','books','seed shelf','plant rack','crates','lamp','pastry'].includes(kind))){replaced.add(idx);return;}
            oval(x+w/2,y+h-2,w/2,8,'#624c3833');
            const frame=()=>{
                round(x+3,y+5,w,h,8,'#77573d20');round(x,y,w,h,8,ink);
                const grain=g.createLinearGradient(x,y,x,y+h);grain.addColorStop(0,'#f4d3a3');grain.addColorStop(.5,wood);grain.addColorStop(1,'#bd8f69');
                round(x+3,y+3,w-6,h-6,6,grain);round(x+6,y+5,w-12,4,2,'#fff0ce');
            };
            const shelf=(rows,drawItem)=>{frame();for(let r=0;r<rows;r++){const sy=y+8+r*(h-12)/rows, sh=(h-12)/rows;rect(x+8,sy,w-16,sh-4,'#8e684d');for(let j=0;j<Math.floor((w-16)/20);j++)drawItem(x+10+j*20,sy+sh-7,j,r);rect(x+5,sy+sh-5,w-10,4,light);}};
            if(kind==='fridge') {
                round(x,y,w,h,9,'#608e90');round(x+4,y+4,w-8,h-8,6,'#d7ebdf');
                for(let j=0;j<5;j++) {
                    const a=x+9+j*(w-18)/5, ww=(w-18)/5-4;
                    round(a,y+8,ww,h-16,4,'#a4c9c7');rect(a+2,y+h-15,ww-4,3,'#f4f6df');
                    for(let k=0;k<2;k++){
                        const b=a+7+k*19, t=y+19;
                        if(j===0){round(b,t+5,15,31,2,'#fff4dd');rect(b,t+12,15,13,'#86b6cc');g.fillStyle='#fff4dd';g.beginPath();g.moveTo(b,t+5);g.lineTo(b+7,t-1);g.lineTo(b+15,t+5);g.fill();rect(b+5,t-3,6,4,'#638eaf');}
                        else if(j===1){round(b-1,t+16,18,15,2,'#f3d17a');rect(b+1,t+19,14,3,'#f9e7a4');}
                        else if(j===2){round(b-1,t+17,18,14,3,'#c2a183');for(let z=0;z<3;z++)oval(b+2+z*5,t+18,3,5,'#f7e4c6');}
                        else if(j===3){round(b,t+12,15,20,4,'#f8e8e5');rect(b-1,t+10,17,4,'#cc8f9c');rect(b+3,t+20,9,4,'#cc8f9c');}
                        else {round(b,t+14,15,17,2,'#e9b860');oval(b+5,t+20,2,2,'#bd8c50');oval(b+10,t+26,2,2,'#bd8c50');}
                    }
                    rect(a+ww-3,y+10,2,h-20,'#f5ffff');
                }
            }
            else if(kind==='books'){shelf(h>100?4:2,(a,b,j,r)=>{const ht=15+(j*7+r*3)%10;round(a,b-ht,15,ht,2,palette[(j+r)%5]);rect(a+3,b-ht+4,9,2,'#fff0c0');});}
            else if(kind==='pantry'||kind==='drinks'||kind==='bakery'||kind==='fridge'||kind==='seed shelf'||kind==='prizes'){shelf(h>120?4:3,(a,b,j,r)=>{const c=palette[(j+r)%5];if(kind==='seed shelf'){round(a,b-22,15,21,2,'#a98666');round(a+1,b-21,13,19,2,'#fff3d9');rect(a+2,b-20,11,4,c);oval(a+7,b-10,4,4,c);rect(a+7,b-7,1,3,'#76955c');}else if(kind==='bakery'){oval(a+8,b-6,9,7,'#c88a4d');rect(a+4,b-10,3,6,'#f4d69a');}else if(kind==='prizes'){oval(a+8,b-7,8,8,c);oval(a+3,b-14,4,4,c);oval(a+13,b-14,4,4,c);rect(a+5,b-8,2,2,ink);rect(a+11,b-8,2,2,ink);}else{if(kind==='drinks'||j%3===0){round(a+3,b-22,8,7,2,c);round(a,b-16,14,16,4,c);rect(a+4,b-24,6,3,'#f5e5cc');}else if(j%3===1){round(a,b-14,14,14,3,c);rect(a-1,b-17,16,4,'#f5e5cc');}else{round(a,b-20,14,20,2,c);rect(a+2,b-23,10,4,'#f5e5cc');}rect(a+2,b-10,10,6,'#fff2d6');}});if(kind==='fridge'){for(let a=x+5;a<x+w-10;a+=70){rect(a,y+4,2,h-8,'#d3eeeb');rect(a+3,y+4,6,h-8,'#c2e8e455');}}}
            else if(kind==='produce'){frame();for(let r=0;r<2;r++)for(let j=0;j<3;j++){const a=x+7+j*(w-14)/3,b=y+7+r*(h-14)/2,c=palette[(j+r+idx)%5];round(a,b,(w-20)/3,(h-20)/2,4,'#916640');for(let k=0;k<8;k++){const fx=a+9+k%4*12,fy=b+10+Math.floor(k/4)*15;if(j===1){oval(fx,fy+2,4,8,'#d89454');rect(fx-2,fy-7,4,5,'#688754');}else{oval(fx,fy,6,6,c);oval(fx-2,fy-2,2,2,'#fff4d5');rect(fx-1,fy-7,3,4,'#688754');}}}}
            else if(kind==='sofa'||kind==='booth'||kind==='armchair'){round(x,y,w,h,16,ink);round(x+4,y+3,w-8,h-8,13,shop==='Hotel'?'#b97e80':'#a5b78e');round(x+12,y+24,w-24,h-33,10,shop==='Hotel'?'#e5b4aa':'#d3dfb8');for(let j=1;j<3;j++)rect(x+j*w/3,y+28,2,h-40,'#a48575');round(x+7,y+7,23,24,6,'#f2d49f');}
            else if(kind==='table'||kind==='study'||kind==='rug'){if(kind==='rug'){round(x,y,w,h,14,'#b47c72');round(x+8,y+8,w-16,h-16,9,'#e6c6a0');for(let j=0;j<5;j++)oval(x+w/2,y+18+j*(h-36)/4,22,4,'#b47c72');return;}oval(x+w/2,y+h/2,w/2,h/2,ink);oval(x+w/2,y+h/2-3,w/2-5,h/2-5,light);for(const a of [x+w*.3,x+w*.7]){round(a-13,y+12,26,22,4,'#fff5de');oval(a,y+23,8,6,kind==='study'?'#91a9aa':'#cb895a');}if(kind==='study'){rect(x+w/2-13,y+h/2,26,20,'#a7bb91');rect(x+w/2,y+h/2,1,20,ink);}}
            else if(kind==='cabinet'||kind==='claw'){frame();round(x+8,y+10,w-16,h*.57,7,'#594a77');round(x+14,y+16,w-28,h*.57-12,5,'#a4d6df');if(kind==='claw'){rect(x+w/2,y+17,3,24,ink);for(let j=0;j<5;j++)oval(x+22+j*15,y+h*.48,10,12,palette[j]);}else{for(let j=0;j<5;j++)oval(x+24+j%3*25,y+28+Math.floor(j/3)*18,5,5,palette[j]);}rect(x+9,y+h*.7,w-18,8,'#e9bd76');oval(x+28,y+h*.82,7,6,'#d981a3');oval(x+w-25,y+h*.82,7,6,'#9dd4bc');}
            else if(kind==='doors'){for(let j=0;j<3;j++){const a=x+j*w/3;round(a+20,y,w/3-40,h,6,ink);round(a+25,y+5,w/3-50,h-9,4,'#b98a72');text(String(j+1).padStart(2,'0'),a+w/6,y+26,13);oval(a+w/3-35,y+h/2,4,4,'#f5d17b');}}
            else if(kind==='boba'||kind==='pastry'||kind==='oven'){frame();if(kind==='oven'){round(x+20,y+9,80,h-20,18,'#b67a57');round(x+34,y+32,52,h-43,16,'#64483c');oval(x+60,y+h-24,17,9,'#e6a153');}for(let j=0;j<Math.floor((w-22)/32);j++){const a=x+12+j*32;if(kind==='oven'&&j<3)continue;round(a,y+15,25,h>65?48:22,5,'#f8e1c2');if(kind==='boba'){round(a+5,y+22,15,27,4,palette[j%5]);for(let k=0;k<3;k++)oval(a+8+k*4,y+43,2,2,ink);}else oval(a+12,y+28,10,8,'#ce9254');}}
            else if(kind==='plant rack'){frame();for(let j=0;j<Math.floor(w/32);j++){
                const px=x+18+j*32,py=y+h-26;pot(px,py,palette[j%5]);
                oval(px-7,py-16,6,3,'#93ad72');oval(px+8,py-18,6,3,'#789b62');
                round(px-8,py+5,16,2,1,'#f3c7a3');
            }}
            else if(kind==='workbench'){
                frame();round(x+7,y+8,w-14,h-16,5,'#efd2ab');
                // Terracotta pots, hand trowel, folded gardening gloves and seed tray.
                for(let j=0;j<3;j++){const a=x+20+j*22;oval(a,y+20,9,5,'#956b50');round(a-8,y+20,16,17,4,'#d59b78');oval(a,y+20,7,3,'#79573f');}
                round(x+w-38,y+13,25,20,4,'#a7ba90');oval(x+w-26,y+22,7,6,'#b9cba0');
                g.save();g.translate(x+37,y+47);g.rotate(-.4);round(-15,-2,21,5,2,'#a87850');round(5,-5,13,11,5,'#9daaa4');g.restore();
                round(x+73,y+40,50,19,3,'#ae8a63');for(let j=0;j<5;j++){oval(x+79+j*9,y+49,3,4,'#795b46');oval(x+79+j*9,y+48,2,2,'#c9b77d');}
            }
            else if(kind==='tools'){frame();for(let j=0;j<5;j++){rect(x+20+j*30,y+20,5,h-45,'#8a6548');round(x+13+j*30,y+h-40,19,20,4,'#a7b4b1');}}
            else if(kind==='lamp'){frame();for(let j=0;j<4;j++){const a=x+25+j*44;rect(a,y+30,4,h-45,ink);oval(a+2,y+26,18,15,'#f3d893');oval(a+2,y+h-10,13,4,ink);}}
            else {frame();for(let j=0;j<3;j++){const a=x+10+j*(w-20)/3;round(a,y+15,(w-28)/3,h-30,4,kind==='luggage'?palette[j]:wood);rect(a+4,y+20,(w-28)/3-8,3,light);rect(a+8,y+8,12,7,ink);}}
            // Fine edging, hardware and reflected light; fixture names are handled by hover UI.
            if(!['rug','table','study','doors','produce','sofa','booth','armchair'].includes(kind)){
                round(x+5,y+h-6,w-10,3,2,'#fff0ce80');
                for(const a of [x+8,x+w-8])oval(a,y+h-5,1.6,1.6,'#9e7958');
            }
        }
        p.fixtures.forEach(fixture);
        // Add merchandise texture and small crafted details within existing solid fixtures.
        for(const [idx,[kind,x,y,w,h]] of p.fixtures.entries()){
            if(replaced.has(idx))continue;
            if(kind==='tools'){for(let j=0;j<5;j++){const a=x+22+j*30;round(a-7,y+14,18,11,3,'#79563d');round(a-4,y+16,12,7,2,'#d9b17e');if(j%2===0){round(a-12,y+h-40,26,23,5,'#778e91');round(a-9,y+h-39,20,17,4,'#b7cbca');}else{for(let k=0;k<4;k++)rect(a-10+k*6,y+h-39,3,23,'#758b8d');}}}
            if(kind==='crates'||kind==='luggage'){for(let j=0;j<3;j++){const a=x+10+j*(w-20)/3,b=(w-28)/3;rect(a+3,y+27,b-6,2,'#936c4d');rect(a+3,y+h-24,b-6,2,'#936c4d');round(a+b/2-5,y+30,10,8,2,'#f1d29c');}}
            if(kind==='sofa'||kind==='armchair'||kind==='booth'){for(let j=0;j<Math.floor(w/42);j++){round(x+17+j*40,y+29,24,18,6,j%2?'#edc59a':'#b8cdb0');oval(x+29+j*40,y+38,2,2,'#a58a70');}}
            if(kind==='plant rack'){for(let j=0;j<Math.floor(w/24);j++)pot(x+14+j*24,y+h-20,['#e4a3b3','#f3d17d','#b7a8d8'][j%3]);}
            if(kind==='table'||kind==='study'){oval(x+w/2,y+h*.55,10,8,'#c68d73');oval(x+w/2,y+h*.55-7,9,7,'#709b6b');for(let j=0;j<3;j++)oval(x+w/2-6+j*6,y+h*.55-12,4,4,'#f4d8a8');}
        }

        const [x,y,w,h]=p.counter;if(!(art&&EnvironmentArt.fitted(g,'reception',x,y,w,h,true))){round(x,y,w,h,9,ink);round(x+5,y+5,w-10,h-10,6,light);rect(x+8,y+h-18,w-16,10,wood);round(x+w-48,y+8,32,22,4,'#788b83');rect(x+w-44,y+11,24,13,'#d6e7d4');round(x+10,y+10,35,23,4,'#c9aa82');round(x+13,y+12,29,18,2,'#fff3d9');for(let j=0;j<3;j++)rect(x+17,y+16+j*4,18,1,'#ad8c6a');
        for(let j=0;j<3;j++){round(x+12+j*(w-24)/3,y+h-17,(w-32)/3,9,3,'#e9c79b');oval(x+12+j*(w-24)/3+(w-32)/6,y+h-13,2,2,'#b58c59');}
        }
        // Illustrated clerk behind the counter; decorative, interaction uses the counter.
        if(shop!=='Hearth & Hollow'){oval(x+w/2,y-9,15,14,'#b48a66');oval(x+w/2-10,y-22,6,9,'#b48a66');oval(x+w/2+10,y-22,6,9,'#b48a66');oval(x+w/2,y-8,9,8,'#f4dfc4');oval(x+w/2-5,y-11,2,2,ink);oval(x+w/2+5,y-11,2,2,ink);}
        const [ax,ay]=p.activity;round(ax-49,ay-16,98,32,8,p.trim);round(ax-45,ay-12,90,24,5,'#fff1d4');// A small painted activity emblem, not an always-visible text label.
        oval(ax,ay,8,8,'#e6b578');for(let j=0;j<5;j++)oval(ax+Math.cos(j*1.256)*7,ay+Math.sin(j*1.256)*7,4,4,'#fff6df');oval(ax,ay,3,3,p.trim);
        round(346,613,108,35,5,p.trim);for(let j=0;j<9;j++)rect(353+j*11,618,2,25,'#fff5df45');
        g.strokeStyle='#fff5df';g.lineWidth=2;g.beginPath();g.moveTo(394,628);g.lineTo(400,634);g.lineTo(406,628);g.stroke();
    }
    return {plans,draw};
})();
