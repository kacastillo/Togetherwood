// Individual floor plans: fixture footprints are also used for collision.
const ShopDecor = (() => {
    const plans = {
        Nursery:{wall:'#b5d6bd',floor:'#e9e8ce',trim:'#729b80',pattern:'tile',counter:[270,45,260,70],activity:[400,545],fixtures:[['plant rack',65,80,100,44],['plant rack',635,80,100,44],['seed shelf',60,490,140,70],['workbench',600,490,140,70]]},
        Grocery:{wall:'#c9e1df',floor:'#f8ebd1',trim:'#78a6a5',pattern:'tile',counter:[535,510,190,64],activity:[110,550],fixtures:[['fridge',75,55,290,70],['bakery',475,55,245,70],['produce',85,185,190,100],['produce',85,340,190,100],['pantry',345,170,115,240],['drinks',545,190,175,105],['pantry',545,350,175,90]]},
        Restaurant:{wall:'#edc1b0',floor:'#efd0ad',trim:'#bd8273',pattern:'plank',counter:[65,350,245,85],activity:[185,235],fixtures:[['boba',65,55,285,100],['oven',460,55,245,110],['pastry',65,165,245,48],['table',480,230,112,95],['table',625,350,92,90],['table',440,460,112,95],['booth',65,510,220,65]]},
        Library:{wall:'#b8c6b1',floor:'#d9bf99',trim:'#738b79',pattern:'plank',counter:[65,480,210,65],activity:[610,490],fixtures:[['books',60,50,680,75],['books',70,180,130,240],['books',270,175,100,210],['books',440,175,100,210],['armchair',630,170,80,80],['armchair',630,300,80,80],['study',335,455,165,76]]},
        Hotel:{wall:'#e7c9bd',floor:'#e8caa9',trim:'#a97c78',pattern:'plank',counter:[490,200,225,85],activity:[635,485],fixtures:[['doors',130,50,540,85],['sofa',75,220,200,75],['table',115,350,120,80],['armchair',70,460,85,75],['luggage',565,350,145,75],['plant rack',65,60,55,65],['plant rack',680,60,55,65]]},
        'General Store':{wall:'#d9c5a2',floor:'#e2c6a0',trim:'#9b795c',pattern:'plank',counter:[65,500,215,75],activity:[650,535],fixtures:[['tools',65,55,180,155],['crates',310,55,155,100],['lamp',530,55,185,100],['pantry',75,265,165,115],['rug',320,235,150,120],['sofa',540,225,185,85],['armchair',570,365,90,90],['crates',300,425,115,80]]},
        Arcade:{wall:'#b8a6d8',floor:'#dbd0ee',trim:'#8972b6',pattern:'star',counter:[275,50,250,75],activity:[400,380],fixtures:[['cabinet',65,75,110,125],['cabinet',65,240,110,125],['cabinet',65,405,110,125],['claw',620,75,115,155],['cabinet',620,280,115,125],['cabinet',620,445,115,115],['prizes',275,170,250,65]]}
    };
    function draw(shop,{rect,round,oval,text,pot}) {
        const p=plans[shop], ink='#795b48', wood='#c4986d', light='#efd2a5';
        rect(0,0,800,680,p.trim);round(26,18,748,642,20,ink);rect(38,36,724,610,p.floor);
        for(let y=115;y<646;y+=28)for(let x=38;x<762;x+=48){
            if(p.pattern==='plank'){rect(x,y,Math.min(48,762-x),1,'#a17b5435');if(x+(Math.floor(y/28)%2)*24<762)rect(x+(Math.floor(y/28)%2)*24,y,1,Math.min(28,646-y),'#a17b5435');}
            else if(p.pattern==='tile'){if((Math.floor((x-38)/48)+Math.floor((y-115)/28))%2===0)rect(x,y,Math.min(48,762-x),Math.min(28,646-y),'#ffffff25');}
            else if((x+y)%3===0){oval(x+20,y+12,3,3,'#fff4ce');rect(x+19,y+5,2,14,'#fff4ce');rect(x+13,y+11,14,2,'#fff4ce');}
        }
        rect(38,36,724,78,p.wall);rect(38,107,724,7,p.trim);
        for(const x of [75,625]){round(x,43,90,58,10,ink);round(x+4,47,82,50,7,'#d9eee5');rect(x+43,47,3,50,p.trim);rect(x+4,70,82,3,p.trim);}
        if(shop==='Hotel'||shop==='Library'||shop==='Restaurant'){round(310,280,180,135,38,p.trim);round(320,290,160,115,32,'#f6e6c9');}
        const palette=['#db8973','#eac369','#99b97b','#98b9c9','#c6a2c9'];
        function fixture([kind,x,y,w,h],idx){
            oval(x+w/2,y+h-2,w/2,8,'#624c3833');
            const frame=()=>{round(x,y,w,h,7,ink);round(x+4,y+4,w-8,h-8,5,wood);};
            const shelf=(rows,drawItem)=>{frame();for(let r=0;r<rows;r++){const sy=y+8+r*(h-12)/rows, sh=(h-12)/rows;rect(x+8,sy,w-16,sh-4,'#8e684d');for(let j=0;j<Math.floor((w-16)/20);j++)drawItem(x+10+j*20,sy+sh-7,j,r);rect(x+5,sy+sh-5,w-10,4,light);}};
            if(kind==='books'){shelf(h>100?4:2,(a,b,j,r)=>{const ht=15+(j*7+r*3)%10;round(a,b-ht,15,ht,2,palette[(j+r)%5]);rect(a+3,b-ht+4,9,2,'#fff0c0');});}
            else if(kind==='pantry'||kind==='drinks'||kind==='bakery'||kind==='fridge'||kind==='seed shelf'||kind==='prizes'){shelf(h>120?4:3,(a,b,j,r)=>{const c=palette[(j+r)%5];if(kind==='bakery'){oval(a+8,b-6,9,7,'#c88a4d');rect(a+4,b-10,3,6,'#f4d69a');}else if(kind==='prizes'){oval(a+8,b-7,8,8,c);oval(a+3,b-14,4,4,c);oval(a+13,b-14,4,4,c);rect(a+5,b-8,2,2,ink);rect(a+11,b-8,2,2,ink);}else{if(kind==='drinks'||j%3===0){round(a+3,b-22,8,7,2,c);round(a,b-16,14,16,4,c);rect(a+4,b-24,6,3,'#f5e5cc');}else if(j%3===1){round(a,b-14,14,14,3,c);rect(a-1,b-17,16,4,'#f5e5cc');}else{round(a,b-20,14,20,2,c);rect(a+2,b-23,10,4,'#f5e5cc');}rect(a+2,b-10,10,6,'#fff2d6');}});if(kind==='fridge'){for(let a=x+5;a<x+w-10;a+=70){rect(a,y+4,2,h-8,'#d3eeeb');rect(a+3,y+4,6,h-8,'#c2e8e455');}}}
            else if(kind==='produce'){frame();for(let r=0;r<2;r++)for(let j=0;j<3;j++){const a=x+7+j*(w-14)/3,b=y+7+r*(h-14)/2,c=palette[(j+r+idx)%5];round(a,b,(w-20)/3,(h-20)/2,4,'#916640');for(let k=0;k<8;k++){const fx=a+9+k%4*12,fy=b+10+Math.floor(k/4)*15;if(j===1){oval(fx,fy+2,4,8,'#d89454');rect(fx-2,fy-7,4,5,'#688754');}else{oval(fx,fy,6,6,c);oval(fx-2,fy-2,2,2,'#fff4d5');rect(fx-1,fy-7,3,4,'#688754');}}}}
            else if(kind==='sofa'||kind==='booth'||kind==='armchair'){round(x,y,w,h,16,ink);round(x+4,y+3,w-8,h-8,13,shop==='Hotel'?'#b97e80':'#a5b78e');round(x+12,y+24,w-24,h-33,10,shop==='Hotel'?'#e5b4aa':'#d3dfb8');for(let j=1;j<3;j++)rect(x+j*w/3,y+28,2,h-40,'#a48575');round(x+7,y+7,23,24,6,'#f2d49f');}
            else if(kind==='table'||kind==='study'||kind==='rug'){if(kind==='rug'){round(x,y,w,h,14,'#b47c72');round(x+8,y+8,w-16,h-16,9,'#e6c6a0');for(let j=0;j<5;j++)oval(x+w/2,y+18+j*(h-36)/4,22,4,'#b47c72');return;}oval(x+w/2,y+h/2,w/2,h/2,ink);oval(x+w/2,y+h/2-3,w/2-5,h/2-5,light);for(const a of [x+w*.3,x+w*.7]){round(a-13,y+12,26,22,4,'#fff5de');oval(a,y+23,8,6,kind==='study'?'#91a9aa':'#cb895a');}if(kind==='study'){rect(x+w/2-13,y+h/2,26,20,'#a7bb91');rect(x+w/2,y+h/2,1,20,ink);}}
            else if(kind==='cabinet'||kind==='claw'){frame();round(x+8,y+10,w-16,h*.57,7,'#594a77');round(x+14,y+16,w-28,h*.57-12,5,'#a4d6df');if(kind==='claw'){rect(x+w/2,y+17,3,24,ink);for(let j=0;j<5;j++)oval(x+22+j*15,y+h*.48,10,12,palette[j]);}else{for(let j=0;j<5;j++)oval(x+24+j%3*25,y+28+Math.floor(j/3)*18,5,5,palette[j]);}rect(x+9,y+h*.7,w-18,8,'#e9bd76');oval(x+28,y+h*.82,7,6,'#d981a3');oval(x+w-25,y+h*.82,7,6,'#9dd4bc');}
            else if(kind==='doors'){for(let j=0;j<3;j++){const a=x+j*w/3;round(a+20,y,w/3-40,h,6,ink);round(a+25,y+5,w/3-50,h-9,4,'#b98a72');text(String(j+1).padStart(2,'0'),a+w/6,y+26,13);oval(a+w/3-35,y+h/2,4,4,'#f5d17b');}}
            else if(kind==='boba'||kind==='pastry'||kind==='oven'){frame();if(kind==='oven'){round(x+20,y+9,80,h-20,18,'#b67a57');round(x+34,y+32,52,h-43,16,'#64483c');oval(x+60,y+h-24,17,9,'#e6a153');}for(let j=0;j<Math.floor((w-22)/32);j++){const a=x+12+j*32;if(kind==='oven'&&j<3)continue;round(a,y+15,25,h>65?48:22,5,'#f8e1c2');if(kind==='boba'){round(a+5,y+22,15,27,4,palette[j%5]);for(let k=0;k<3;k++)oval(a+8+k*4,y+43,2,2,ink);}else oval(a+12,y+28,10,8,'#ce9254');}}
            else if(kind==='plant rack'){frame();for(let j=0;j<Math.floor(w/32);j++)pot(x+18+j*32,y+h-26,palette[j%5]);}
            else if(kind==='tools'){frame();for(let j=0;j<5;j++){rect(x+20+j*30,y+20,5,h-45,'#8a6548');round(x+13+j*30,y+h-40,19,20,4,'#a7b4b1');}}
            else if(kind==='lamp'){frame();for(let j=0;j<4;j++){const a=x+25+j*44;rect(a,y+30,4,h-45,ink);oval(a+2,y+26,18,15,'#f3d893');oval(a+2,y+h-10,13,4,ink);}}
            else {frame();for(let j=0;j<3;j++){const a=x+10+j*(w-20)/3;round(a,y+15,(w-28)/3,h-30,4,kind==='luggage'?palette[j]:wood);rect(a+4,y+20,(w-28)/3-8,3,light);rect(a+8,y+8,12,7,ink);}}
            text(kind.replace('armchair','reading chair'),x+w/2,y+h+15,11,ink);
        }
        p.fixtures.forEach(fixture);
        const [x,y,w,h]=p.counter;round(x,y,w,h,9,ink);round(x+5,y+5,w-10,h-10,6,light);rect(x+8,y+h-18,w-16,10,wood);round(x+w-48,y+8,32,22,4,'#788b83');rect(x+w-44,y+11,24,13,'#d6e7d4');text(shop==='Library'?'CHECKOUT':shop==='Hotel'?'RECEPTION':shop==='Nursery'?'SEEDS & SUPPLIES':'COUNTER',x+w/2-15,y+h/2+6,12);
        // Illustrated clerk behind the counter; decorative, interaction uses the counter.
        oval(x+w/2,y-9,15,14,'#b48a66');oval(x+w/2-10,y-22,6,9,'#b48a66');oval(x+w/2+10,y-22,6,9,'#b48a66');oval(x+w/2,y-8,9,8,'#f4dfc4');oval(x+w/2-5,y-11,2,2,ink);oval(x+w/2+5,y-11,2,2,ink);
        const [ax,ay]=p.activity;round(ax-49,ay-16,98,32,8,p.trim);round(ax-45,ay-12,90,24,5,'#fff1d4');text('Activities',ax,ay+4,12);
        round(346,613,108,35,5,p.trim);text('EXIT',400,637,12,'#fff5df');
    }
    return {plans,draw};
})();
