/* World Reborn: authored geography shared by rendering, collision and navigation. */
const LandscapeV14 = (() => {
    const SIZE = 2048;
    const north = [[0,530],[200,530],[350,560],[520,580],[740,565],[1024,590],[1300,575],[1550,595],[1710,690],[1810,690],[2048,670]];
    const south = [[0,1560],[250,1570],[520,1550],[780,1570],[1024,1550],[1175,1550],[1450,1540],[1710,1518],[2048,1540]];
    const river = [[1688,-50],[1670,220],[1690,390],[1652,510],[1645,690],[1620,865],[1640,1040],[1630,1160],[1650,1310],[1640,1495],[1644,1550],[1828,1640],[1870,1740],[1850,1900],[1810,2090]];
    const wallHeight=42, waterRadius=27;
    const stairWidth=96;
    let stairs=[], bridges=[], ready=false;
    const tile = typeof Image !== 'undefined' ? new Image() : null;
    const artImages={};
    const assetReady=typeof Image!=="undefined"?Promise.all(["stone-bridge","timber-bridge","pond","falls","water","fountain","gazebo","deck","stairs","cascade"].map(name=>new Promise(resolve=>{const img=new Image();artImages[name]=img;img.onload=resolve;img.onerror=resolve;img.src=new URL("assets/environment/"+(["stairs","cascade"].includes(name)?"v26-":name==="deck"?"v24-":["fountain","gazebo"].includes(name)?"v22-":"v20-")+name+".png",document.currentScript.src).href;}))):Promise.resolve();
    function illustrated(g,name,x,y,w,h){const img=artImages[name];if(!img||!img.naturalWidth)return false;g.save();g.imageSmoothingEnabled=false;g.drawImage(img,x,y,w,h);g.restore();return true;}
    const tileReady=tile?new Promise(resolve=>{tile.onload=resolve;tile.onerror=resolve;tile.src=new URL('assets/environment/v22-cliff.png',document.currentScript.src).href;}):Promise.resolve();
    const lerp=(a,b,t)=>a+(b-a)*t;
    function edge(points,x){for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];if(x<=b[0])return lerp(a[1],b[1],Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0]))));}return points.at(-1)[1];}
    function distance(points,x,y){let d=Infinity;for(let i=1;i<points.length;i++){const [ax,ay]=points[i-1],[bx,by]=points[i],dx=bx-ax,dy=by-ay,u=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));d=Math.min(d,Math.hypot(x-ax-u*dx,y-ay-u*dy));}return d;}
    function intersection(a,b,c,d){const rx=b[0]-a[0],ry=b[1]-a[1],sx=d[0]-c[0],sy=d[1]-c[1],den=rx*sy-ry*sx;if(Math.abs(den)<.001)return null;const qx=c[0]-a[0],qy=c[1]-a[1],t=(qx*sy-qy*sx)/den,u=(qx*ry-qy*rx)/den;if(t<0||t>1||u<0||u>1)return null;return [a[0]+t*rx,a[1]+t*ry];}
    function setup(routes){stairs=[];bridges=[];for(const route of routes)for(let j=1;j<route.length;j++){const a=route[j-1],b=route[j],dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);if(length<1)continue;
        for(const [level,chain] of [[2,north],[1,south]])for(let i=1;i<chain.length;i++){const p=intersection(a,b,chain[i-1],chain[i]);if(p&&Math.abs(dy)>Math.abs(dx)&&!stairs.some(s=>s.level===level&&Math.abs(s.x-p[0])<60))stairs.push({level,x:p[0],y:p[1]});}
        for(let i=1;i<river.length;i++){const p=intersection(a,b,river[i-1],river[i]);if(!p||bridges.some(s=>Math.hypot(s.x-p[0],s.y-p[1])<65))continue;const rx=river[i][0]-river[i-1][0],ry=river[i][1]-river[i-1][1],sine=Math.abs(dx*ry-dy*rx)/(length*Math.hypot(rx,ry));if(sine<.35)continue;bridges.push({x:p[0],y:p[1],ux:dx/length,uy:dy/length,half:Math.ceil(52/sine)+18,width:40});}
    }for(const b of bridges){while(b.half<180&&[-1,1].some(sign=>[-b.width+8,0,b.width-8].some(offset=>distance(river,b.x+sign*b.half*b.ux-offset*b.uy,b.y+sign*b.half*b.uy+offset*b.ux)<waterRadius+16)))b.half+=8;}ready=true;}
    function bridgeAt(x,y,margin=0){return bridges.some(b=>{const dx=x-b.x,dy=y-b.y;return Math.abs(dx*b.ux+dy*b.uy)<=b.half+margin&&Math.abs(-dx*b.uy+dy*b.ux)<=b.width+margin;});}
    function stairAt(x,y,level,margin=0){return stairs.some(s=>s.level===level&&Math.abs(x-s.x)<=stairWidth/2+margin&&Math.abs(y-edge(level===2?north:south,x)-wallHeight/2)<=wallHeight/2+margin+12);}
    function elevation(x,y){return y<edge(north,x)+wallHeight/2?2:y<edge(south,x)+wallHeight/2?1:0;}
    function coast(x,y){return y>2002+9*Math.sin(x/80)&& (x<860||x>1200);}
    function mountain(x,y){return x>1300&&y<145+20*Math.sin(x/85);}
    function blocked(x,y){if((coast(x,y)&&!(x>=1428&&x<=1482&&y<=2048))||mountain(x,y))return true;if(distance(river,x,y)<waterRadius+2&&!bridgeAt(x,y,-4))return true;for(const [level,chain] of [[2,north],[1,south]]){const e=edge(chain,x);if(y>=e-4&&y<=e+wallHeight+4&&!stairAt(x,y,level,-8))return true;}return false;}
    function reserved(x,y,r=0){if(coast(x,y+r)||mountain(x,y-r)||distance(river,x,y)<waterRadius+24+r||bridgeAt(x,y,r+10))return true;return [north,south].some(chain=>Math.abs(y-edge(chain,x)-wallHeight/2)<wallHeight/2+r+18);}
    function line(g,points,color,width){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=color;g.lineWidth=width;g.lineJoin='round';g.lineCap='round';g.stroke();}
    function polygon(g,p,color){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=color;g.fill();}
    function band(g,chain,color){polygon(g,[[0,0],[SIZE,0],...chain.slice().reverse()],color);}
    function base(g,art){band(g,south,'#d8c58a44');band(g,north,'#315b552c');
        // Broad sandy shoreline, rocky alpine shelf and contrasting terrain zones.
        for(let x=0;x<SIZE;x+=4){if(x>=860&&x<=1200)continue;const y=Math.round(2002+9*Math.sin(x/80));g.fillStyle='#ead3a0';g.fillRect(x,y-26,4,26);g.fillStyle='#5ea8b3';g.fillRect(x,y,4,SIZE-y);g.fillStyle='#b7ece9';g.fillRect(x,y+3,4,2);if((x/4)%11===0){g.fillStyle='#f7efd5';g.fillRect(x,y-2,4,1);}}
        for(let x=1300;x<2048;x+=26){const y=145+20*Math.sin(x/85);art.fitted(g,'rock',x-28,y-142,104,122);art.fitted(g,'rock',x-12,y-75,78,74);}

    }
    function cliff(g,chain,level){for(let x=0;x<SIZE;x+=16){const y=Math.round(edge(chain,x+8));if(stairs.some(s=>s.level===level&&Math.abs(x+8-s.x)<stairWidth/2))continue;g.fillStyle='#514740';g.fillRect(x,y,16,wallHeight+5);if(tile&&tile.complete&&tile.naturalWidth){g.imageSmoothingEnabled=false;g.drawImage(tile,(Math.floor(x/16)%3)*16,0,16,40,x,y,16,wallHeight);}else {g.fillStyle='#7c6a58';g.fillRect(x,y+5,16,wallHeight-9);g.fillStyle='#9f856f';g.fillRect(x+1,y+11,14,2);g.fillStyle='#63544a';g.fillRect(x+2,y+20,12,2);}g.fillStyle='#cdd88f';g.fillRect(x,y,16,2);g.fillStyle='#eef2c0';g.fillRect(x+1,y+1,14,1);g.fillStyle='#463d3b66';g.fillRect(x,y+wallHeight,16,5);}}
    function stair(g,s){const y=edge(s.level===2?north:south,s.x);if(!illustrated(g,'stairs',s.x-52,y-8,104,64)) {g.fillStyle='#89958c';g.fillRect(s.x-48,y-5,96,wallHeight+10);}}
    function timberBridge(g,l,w){g.fillStyle='#52453a';g.fillRect(-l-4,-w-5,2*l+8,2*w+10);for(let x=-l;x<l;x+=7){g.fillStyle='#be9663';g.fillRect(x,-w,6,2*w);g.fillStyle='#e9c891';g.fillRect(x,-w,1,2*w);}for(const y of [-w-2,w-2]){g.fillStyle='#744f38';g.fillRect(-l,y,2*l,4);for(let x=-l;x<=l;x+=18){g.fillStyle='#deb178';g.fillRect(x-2,y-3,5,8);}}for(let x=-l+10;x<l-8;x+=28){g.fillStyle='#8e6647';g.fillRect(x,-w-12,3,10);g.fillRect(x,w+2,3,10);g.fillStyle='#c89962';g.fillRect(x,-w-12,2,10);g.fillRect(x,w+2,2,10);}}
    function stoneBridge(g,l,w){g.fillStyle='#706a65';g.fillRect(-l-6,-w-8,2*l+12,2*w+16);g.fillStyle='#c5bdb3';g.fillRect(-l+4,-w+1,2*l-8,2*w-2);for(let x=-l+6;x<l-6;x+=14){for(let y=-w+2;y<w-2;y+=10){g.fillStyle=((Math.floor((x+l)/14)+Math.floor((y+w)/10))%2===0)?'#d7d1c8':'#b8b1a8';g.fillRect(x,y,12,8);}}for(const y of [-w-8,w+4]){g.fillStyle='#8a837b';g.fillRect(-l-4,y,2*l+8,4);}for(let x=-l+10;x<l-8;x+=24){g.fillStyle='#7a736d';g.fillRect(x,-w-17,6,9);g.fillRect(x,w+8,6,9);g.fillStyle='#d6cec6';g.fillRect(x+1,-w-17,3,9);g.fillRect(x+1,w+8,3,9);}}
    function archShadow(g,l,w){g.fillStyle='#5d5956';g.beginPath();g.moveTo(-l*.55,w+16);g.quadraticCurveTo(0,w+34,l*.55,w+16);g.lineTo(l*.45,w+16);g.quadraticCurveTo(0,w+28,-l*.45,w+16);g.closePath();g.fill();}
    function bridge(g,b){g.save();g.translate(b.x,b.y);g.rotate(Math.atan2(b.uy,b.ux));const l=b.half,w=b.width;if(!illustrated(g,'deck',-l-4,-w-4,2*l+8,2*w+8))timberBridge(g,l,w);g.restore();}
    function features(g,art){cliff(g,north,2);cliff(g,south,1);for(const s of stairs)stair(g,s);
        line(g,river,'#63845f',72);line(g,river,'#85877b',62);line(g,river,'#176c89',56);line(g,river,art.pattern?.(g,'v26-water')||'#239db0',52);
        // Rocks follow the bank tangent, with bridge and stair reservations respected.
        for(let i=1;i<river.length;i++){const [ax,ay]=river[i-1],[bx,by]=river[i],len=Math.hypot(bx-ax,by-ay);for(let j=20;j<len-12;j+=34){const x=lerp(ax,bx,j/len),y=lerp(ay,by,j/len),nx=-(by-ay)/len,ny=(bx-ax)/len;for(const side of [-1,1]){const px=x+nx*side*32,py=y+ny*side*32;if(bridgeAt(px,py,22)||stairs.some(s=>Math.hypot(s.x-px,s.y-py)<66))continue;art.fitted(g,'rock',px-8,py-6,16,12);}}}
        for(let i=0;i<river.length-1;i++){const a=river[i],b=river[i+1],length=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let j=12;j<length;j+=23){const u=j/length,x=lerp(a[0],b[0],u),y=lerp(a[1],b[1],u);g.fillStyle='#d7f6ee';g.fillRect(x-9+(j%7),y,9,1);}for(let j=20;j<length;j+=38){const u=j/length,x=lerp(a[0],b[0],u),y=lerp(a[1],b[1],u);g.fillStyle='#5a9bb6';g.fillRect(x-4,y+2,8,1);}}
        // Water descends both cliff faces; the same river collision protects the falls.
        for(const chain of [north,south])for(let i=1;i<chain.length;i++)for(let j=1;j<river.length;j++){
            const p=intersection(chain[i-1],chain[i],river[j-1],river[j]);if(!p)continue;
            const [x,y]=p;if(bridgeAt(x,y,24))continue;
            // The cascade is a water-only strip at the actual river/cliff intersection.
            // Orient its centerline along the local river, not an unrelated scenic crop.
            const dx=river[j][0]-river[j-1][0],dy=river[j][1]-river[j-1][1];
            g.save();g.translate(x,y);g.transform(1,0,dx/(dy||1),1,0,0);
            illustrated(g,'cascade',-29,-5,58,wallHeight+17);g.restore();
        }
        bridges.forEach((b,i)=>bridge(g,b,i));
        // Stone-edged harbor pier on the southern beach (scenic, not a new travel system).
        g.fillStyle='#705640';g.fillRect(1420,1975,70,73);for(let y=1976;y<2048;y+=7){g.fillStyle='#cda674';g.fillRect(1424,y,62,6);g.fillStyle='#e7c795';g.fillRect(1424,y,62,1);}for(const x of [1420,1486]){g.fillStyle='#896244';g.fillRect(x,1975,4,73);}
    }
    function waterFX(g,now){
        for(let i=0;i<river.length-1;i++){
            const a=river[i],b=river[i+1],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),count=Math.max(3,Math.ceil(len/28));
            for(let j=0;j<count;j++){
                const u=(now*.018/len+j/count+i*.11)%1,offset=(j%3-1)*12,x=lerp(a[0],b[0],u)-dy/len*offset,y=lerp(a[1],b[1],u)+dx/len*offset;
                if(bridgeAt(x,y,16)||[north,south].some(chain=>Math.abs(y-edge(chain,x)-wallHeight/2)<wallHeight/2+6))continue;
                g.fillStyle=j%3===0?'#d1f4ea99':'#82ccda99';g.fillRect(Math.round(x-3),Math.round(y),5+j%4,1);
            }
        }
        for(const chain of [north,south])for(let i=1;i<chain.length;i++)for(let j=1;j<river.length;j++){
            const p=intersection(chain[i-1],chain[i],river[j-1],river[j]);if(!p||bridgeAt(p[0],p[1],24))continue;
            for(let k=0;k<8;k++){const offset=(now/65+k*9)%(wallHeight-6), x=p[0]-14+k*4+offset*(river[j][0]-river[j-1][0])/(river[j][1]-river[j-1][1]||1),y=p[1]+offset;g.fillStyle=k%2?'#d8f5ecaa':'#79c4d5aa';g.fillRect(Math.round(x),Math.round(y),2,5);}
        }
    }
    return {load:()=>Promise.all([tileReady,assetReady]),illustrated,setup,blocked,reserved,elevation,base,features,waterFX,edge,north,south,river,get stairs(){return stairs;},get bridges(){return bridges;}};
})();
if(typeof module!=='undefined')module.exports=LandscapeV14;
