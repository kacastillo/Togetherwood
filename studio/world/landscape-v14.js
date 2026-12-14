/* World Reborn: authored geography shared by rendering, collision and navigation. */
const LandscapeV14 = (() => {
    const SIZE = 2048;
    const north = [[0,530],[200,530],[350,560],[520,580],[740,565],[1024,590],[1300,575],[1550,595],[1810,590],[2048,570]];
    const south = [[0,1560],[250,1570],[520,1550],[780,1570],[1024,1550],[1175,1550],[1450,1540],[1710,1518],[2048,1540]];
    const river = [[1688,-50],[1670,220],[1690,390],[1652,510],[1645,690],[1620,865],[1640,1040],[1630,1160],[1650,1310],[1640,1495],[1828,1580],[1870,1740],[1850,1900],[1810,2090]];
    const wallHeight=38, waterRadius=29;
    const stairWidth=64;
    let stairs=[], bridges=[], ready=false;
    const tile = typeof Image !== 'undefined' ? new Image() : null;
    const tileReady=tile?new Promise(resolve=>{tile.onload=resolve;tile.onerror=resolve;tile.src=new URL('assets/environment/cliff-v14.png',document.currentScript.src).href;}):Promise.resolve();
    const lerp=(a,b,t)=>a+(b-a)*t;
    function edge(points,x){for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];if(x<=b[0])return lerp(a[1],b[1],Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0]))));}return points.at(-1)[1];}
    function distance(points,x,y){let d=Infinity;for(let i=1;i<points.length;i++){const [ax,ay]=points[i-1],[bx,by]=points[i],dx=bx-ax,dy=by-ay,u=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));d=Math.min(d,Math.hypot(x-ax-u*dx,y-ay-u*dy));}return d;}
    function intersection(a,b,c,d){const rx=b[0]-a[0],ry=b[1]-a[1],sx=d[0]-c[0],sy=d[1]-c[1],den=rx*sy-ry*sx;if(Math.abs(den)<.001)return null;const qx=c[0]-a[0],qy=c[1]-a[1],t=(qx*sy-qy*sx)/den,u=(qx*ry-qy*rx)/den;if(t<0||t>1||u<0||u>1)return null;return [a[0]+t*rx,a[1]+t*ry];}
    function setup(routes){stairs=[];bridges=[];for(const route of routes)for(let j=1;j<route.length;j++){const a=route[j-1],b=route[j],dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);if(length<1)continue;
        for(const [level,chain] of [[2,north],[1,south]])for(let i=1;i<chain.length;i++){const p=intersection(a,b,chain[i-1],chain[i]);if(p&&Math.abs(dy)>Math.abs(dx)&&!stairs.some(s=>s.level===level&&Math.abs(s.x-p[0])<42))stairs.push({level,x:p[0],y:p[1]});}
        for(let i=1;i<river.length;i++){const p=intersection(a,b,river[i-1],river[i]);if(!p||bridges.some(s=>Math.hypot(s.x-p[0],s.y-p[1])<65))continue;const rx=river[i][0]-river[i-1][0],ry=river[i][1]-river[i-1][1],sine=Math.abs(dx*ry-dy*rx)/(length*Math.hypot(rx,ry));if(sine<.35)continue;bridges.push({x:p[0],y:p[1],ux:dx/length,uy:dy/length,half:Math.ceil(42/sine)+12,width:24});}
    }ready=true;}
    function bridgeAt(x,y,margin=0){return bridges.some(b=>{const dx=x-b.x,dy=y-b.y;return Math.abs(dx*b.ux+dy*b.uy)<=b.half+margin&&Math.abs(-dx*b.uy+dy*b.ux)<=b.width+margin;});}
    function stairAt(x,y,level,margin=0){return stairs.some(s=>s.level===level&&Math.abs(x-s.x)<=stairWidth/2+margin&&Math.abs(y-edge(level===2?north:south,x)-wallHeight/2)<=wallHeight/2+margin+4);}
    function elevation(x,y){return y<edge(north,x)+wallHeight/2?2:y<edge(south,x)+wallHeight/2?1:0;}
    function coast(x,y){return y>2002+9*Math.sin(x/80)&& (x<860||x>1200);}
    function mountain(x,y){return x>1300&&y<145+20*Math.sin(x/85);}
    function blocked(x,y){if((coast(x,y)&&!(x>=1428&&x<=1482&&y<=2030))||mountain(x,y))return true;if(distance(river,x,y)<waterRadius+4&&!bridgeAt(x,y,-3))return true;for(const [level,chain] of [[2,north],[1,south]]){const e=edge(chain,x);if(y>=e-3&&y<=e+wallHeight+3&&!stairAt(x,y,level,-5))return true;}return false;}
    function reserved(x,y,r=0){if(coast(x,y+r)||mountain(x,y-r)||distance(river,x,y)<waterRadius+24+r||bridgeAt(x,y,r+10))return true;return [north,south].some(chain=>Math.abs(y-edge(chain,x)-wallHeight/2)<wallHeight/2+r+18);}
    function line(g,points,color,width){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=color;g.lineWidth=width;g.lineJoin='round';g.lineCap='round';g.stroke();}
    function polygon(g,p,color){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=color;g.fill();}
    function band(g,chain,color){polygon(g,[[0,0],[SIZE,0],...chain.slice().reverse()],color);}
    function base(g,art){band(g,south,'#d8c58a44');band(g,north,'#315b552c');
        // Broad sandy shoreline, rocky alpine shelf and contrasting terrain zones.
        for(let x=0;x<SIZE;x+=4){if(x>=860&&x<=1200)continue;const y=Math.round(2002+9*Math.sin(x/80));g.fillStyle='#e3c994';g.fillRect(x,y-23,4,23);g.fillStyle='#509aac';g.fillRect(x,y,4,SIZE-y);g.fillStyle='#a6e0df';g.fillRect(x,y+3,4,2);}
        for(let x=1300;x<2048;x+=26){const y=145+20*Math.sin(x/85);art.fitted(g,'rock',x-28,y-142,104,122);art.fitted(g,'rock',x-12,y-75,78,74);if(x%3===0)art.fitted(g,'pine',x-20,y-112,55,86);}
    }
    function cliff(g,chain,level){for(let x=0;x<SIZE;x+=16){const y=Math.round(edge(chain,x+8));if(stairs.some(s=>s.level===level&&Math.abs(x+8-s.x)<stairWidth/2))continue;g.fillStyle='#5f5148';g.fillRect(x,y,16,wallHeight+4);if(tile&&tile.complete&&tile.naturalWidth){g.imageSmoothingEnabled=false;g.drawImage(tile,(Math.floor(x/16)%3)*16,0,16,40,x,y,16,wallHeight);}else {g.fillStyle='#92785b';g.fillRect(x,y+5,16,wallHeight-8);}g.fillStyle='#c0cf87';g.fillRect(x,y,16,2);g.fillStyle='#463d3b66';g.fillRect(x,y+wallHeight,16,5);}}
    function stair(g,s){const y=edge(s.level===2?north:south,s.x),x=s.x-stairWidth/2;g.fillStyle='#644c3b';g.fillRect(x-3,y-5,stairWidth+6,wallHeight+12);for(let step=0;step<8;step++){const sy=y-4+step*6;g.fillStyle=step%2?'#d9bc89':'#e7cfa0';g.fillRect(x+4,sy,stairWidth-8,5);g.fillStyle='#8b7054';g.fillRect(x+4,sy+5,stairWidth-8,1);}for(const xx of [x,x+stairWidth-4]){g.fillStyle='#855a3e';g.fillRect(xx,y-6,4,wallHeight+13);g.fillStyle='#bd9364';g.fillRect(xx,y-6,2,wallHeight+13);}}
    function bridge(g,b){g.save();g.translate(b.x,b.y);g.rotate(Math.atan2(b.uy,b.ux));const l=b.half,w=b.width;g.fillStyle='#584c40';g.fillRect(-l-3,-w-4,2*l+6,2*w+8);for(let x=-l;x<l;x+=7){g.fillStyle='#c49a67';g.fillRect(x,-w,6,2*w);g.fillStyle='#e8c38d';g.fillRect(x,-w,1,2*w);}for(const y of [-w-2,w-2]){g.fillStyle='#76533b';g.fillRect(-l,y,2*l,4);for(let x=-l;x<=l;x+=18){g.fillStyle='#e1b77b';g.fillRect(x-2,y-3,5,8);}}g.restore();}
    function features(g,art){cliff(g,north,2);cliff(g,south,1);for(const s of stairs)stair(g,s);
        line(g,river,'#78936e',83);line(g,river,'#d9c497',72);line(g,river,'#427f99',58);line(g,river,'#78bccb',47);line(g,river,'#94d5dc',23);
        for(let i=0;i<river.length-1;i++){const a=river[i],b=river[i+1],length=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let j=12;j<length;j+=23){const u=j/length,x=lerp(a[0],b[0],u),y=lerp(a[1],b[1],u);g.fillStyle='#c4eeee';g.fillRect(x-9+(j%7),y,9,1);}}
        // Water descends both cliff faces; the same river collision protects the falls.
        for(const chain of [north,south])for(let i=1;i<chain.length;i++)for(let j=1;j<river.length;j++){
            const p=intersection(chain[i-1],chain[i],river[j-1],river[j]);if(!p)continue;
            const [x,y]=p;g.fillStyle='#427f99';g.fillRect(x-23,y,46,wallHeight);g.fillStyle='#a7e0e3';g.fillRect(x-17,y,34,wallHeight);for(let k=-14;k<=14;k+=7){g.fillStyle=k%2?'#70b4c8':'#e2f4eb';g.fillRect(x+k,y+3,3,wallHeight-3);}g.fillStyle='#e2f4eb';g.fillRect(x-24,y+wallHeight-2,48,3);
        }
        for(const b of bridges)bridge(g,b);
        // Stone-edged harbor pier on the southern beach (scenic, not a new travel system).
        g.fillStyle='#705640';g.fillRect(1420,1975,70,73);for(let y=1976;y<2048;y+=7){g.fillStyle='#cda674';g.fillRect(1424,y,62,6);g.fillStyle='#e7c795';g.fillRect(1424,y,62,1);}for(const x of [1420,1486]){g.fillStyle='#896244';g.fillRect(x,1975,4,73);}
    }
    function waterFX(g,now){for(let i=0;i<river.length-1;i++){const a=river[i],b=river[i+1];for(let j=0;j<4;j++){const u=((now/14000+j/4+i*.11)%1),x=lerp(a[0],b[0],u),y=lerp(a[1],b[1],u);if(bridgeAt(x,y,8))continue;g.fillStyle='#d1f4eaaa';g.fillRect(Math.round(x-8+j*4),Math.round(y),7,1);}}}
    return {load:()=>tileReady,setup,blocked,reserved,elevation,base,features,waterFX,edge,north,south,river,get stairs(){return stairs;},get bridges(){return bridges;}};
})();
if(typeof module!=='undefined')module.exports=LandscapeV14;
