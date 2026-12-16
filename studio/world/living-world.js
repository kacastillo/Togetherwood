// v44: artwork-preserving foreground depth and outdoor activity state.
// No procedural replacement of the approved village illustration.
const LivingWorld = (() => {
    const data = LivingWorldData;
    const saved = Nature.data.outdoors ||= { gathered: {}, wishes: {} };
    saved.gathered ||= {};
    saved.wishes ||= {};
    let seated = null;
    let seasonOverride = 'live';
    // Existing systems that consult the climate preview flag also see season previews.
    const climatePreview = Climate.isPreview.bind(Climate);
    Climate.isPreview = () => seasonOverride !== 'live' || climatePreview();
    const cache = new Map();
    let cachedSource = null;
    function season(climate) { return seasonOverride === 'live' ? climate.season : seasonOverride; }
    function setSeason(value) { seasonOverride = value; }
    function preview() { return seasonOverride !== 'live' || Climate.isPreview(); }
    function near(player, radius=28) {
        return data.spots.map(s=>({s,d:Math.hypot(s.x-player.x,s.y-player.y)}))
            .filter(v=>v.d<=radius).sort((a,b)=>a.d-b.d)[0]?.s || null;
    }
    function action(s) {
        if (!s) return '';
        if (s.kind==='seat') return seated ? 'Stand up' : 'Rest on bench';
        if (s.kind==='wish') return 'Receive plaza blessing';
        if (s.tool==='Fishing Rod') return 'Fish';
        if (s.tool==='Bug Net') return 'Catch insect';
        if (s.tool==='Honey Collector') return 'Collect honey';
        if (s.id.startsWith('apple')) return 'Harvest fruit';
        return 'Gather '+s.item;
    }
    function stand() { seated=null; }
    function interact(s, player, notify) {
        if (seated) { stand(); notify('You stand up.'); return true; }
        if (!s) return false;
        if (s.kind==='seat') { seated=s.id; notify('Resting. Press E or move to stand.'); return true; }
        if (preview() || (typeof Developer!=='undefined'&&Developer.active)) { notify('Return to live time and season to collect items or make wishes.'); return true; }
        const today=Nature.syncDate();
        if (s.kind==='wish') {
            if (saved.wishes[s.id]===today) notify('Your wish has already been made today.');
            else { saved.wishes[s.id]=today; Nature.save(); notify('Your wish is carried into the woodland.'); }
            return true;
        }
        if (s.tool && Story.data.equipped!==s.tool) { notify('Equip the '+s.tool+' first.'); return true; }
        if (today-(saved.gathered[s.id]??-100000)<s.days) { notify('This spot is resting. Return another day.'); return true; }
        const fruit=s.id.startsWith('apple');
        const name=fruit ? Nature.affinity.fruits[Number(s.id.slice(5))%Nature.affinity.fruits.length] : s.item;
        const count=fruit?3:1;
        saved.gathered[s.id]=today;
        Nature.data.bag[name]=(Nature.data.bag[name]||0)+count;
        if (fruit) Journal.record('fruit',count);
        Nature.save(); notify('Collected '+count+' × '+name+'!'); return true;
    }
    function canvasLike(source) { const c=document.createElement('canvas');c.width=source.width;c.height=source.height;return c; }
    function polygon(ctx, points) { ctx.beginPath(); points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath(); }
    function makeSeason(source, name, snow) {
        // Summer keeps the original artwork. Recolor only pixels with vegetation hues;
        // roof snow is restricted to traced roof silhouettes, rather than the whole screen.
        if(source!==cachedSource){cache.clear();cachedSource=source;}
        const key=name+'|'+snow;
        if (name==='Summer'&&!snow) return source;
        if (cache.has(key)) return cache.get(key);
        const out=canvasLike(source),ctx=out.getContext('2d');ctx.drawImage(source,0,0);
        const img=ctx.getImageData(0,0,out.width,out.height),p=img.data;
        const foliage=canvasLike(source),fg=foliage.getContext('2d');
        fg.fillStyle='#fff';
        // Broadleaf crowns, excluding the majority of evergreens.
        data.parts.filter((v,i)=>v.kind==='tree'&&i<9).forEach(v=>{polygon(fg,v.polygon);fg.fill();});
        const f=fg.getImageData(0,0,out.width,out.height).data;
        for(let i=0;i<p.length;i+=4){
            const r=p[i],g=p[i+1],b=p[i+2];
            if (!(g>r+6&&g>b+8)) continue;
            if(snow||name==='Winter') {
                // Retain darker evergreen shadows; turn lighter ground/foliage into snow.
                const v=Math.max(0,Math.min(255,150+g*.42));
                p[i]=v-8;p[i+1]=v;p[i+2]=Math.min(255,v+8);
            } else if(name==='Autumn'&&f[i+3]) {p[i]=Math.min(255,g*1.12+22);p[i+1]=g*.70;p[i+2]=b*.64;}
            else if(name==='Spring'&&f[i+3]&&g>140&&((i/4)%13)<5) {p[i]=Math.min(255,g+48);p[i+1]=Math.min(255,g*.80+36);p[i+2]=Math.min(255,g*.86+40);}
        }
        ctx.putImageData(img,0,0);
        if(snow||name==='Winter'){
            for(const v of data.parts.filter(v=>v.kind==='roof')){
                const ys=v.polygon.map(q=>q[1]), top=Math.min(...ys),bottom=Math.max(...ys);
                ctx.save();polygon(ctx,v.polygon);ctx.clip();
                ctx.fillStyle='rgba(230,240,248,.60)';ctx.fillRect(0,top,out.width,(bottom-top)*.44);
                ctx.restore();
            }
        }
        cache.set(key,out);return out;
    }
    // Draw a copy of the exact background pixels through each traced silhouette.
    // In the depth queue, the root/door foot position determines who is in front.
    function foreground(source, ctx, part) {
        const xs=part.polygon.map(p=>p[0]),ys=part.polygon.map(p=>p[1]);
        const x=Math.floor(Math.min(...xs)),y=Math.floor(Math.min(...ys)),w=Math.ceil(Math.max(...xs)-x)+1,h=Math.ceil(Math.max(...ys)-y)+1;
        ctx.save();polygon(ctx,part.polygon);ctx.clip();ctx.drawImage(source,x,y,w,h,x,y,w,h);ctx.restore();
    }
    function depthParts(cx,cy,w,h,actors=null) {
        return data.parts.filter(p=>{
            const xs=p.polygon.map(q=>q[0]),ys=p.polygon.map(q=>q[1]);
            const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);
            if(r<cx||l>cx+w||b<cy||t>cy+h)return false;
            return !actors||actors.some(a=>a.y<=p.foot[1]&&a.x+22>=l&&a.x-22<=r&&a.y+5>=t&&a.y-60<=b);
        }).map(p=>({foreground:p,depth:p.foot[1]}));
    }
    function life(ctx,now,climate,wet) {
        // All emission points are authored against actual chimneys and water.
        for(const [x,y] of data.chimneys){
            for(let i=0;i<3;i++){
                const a=(now/2400+i/3)%1;ctx.fillStyle=`rgba(224,218,202,${(1-a)*.34})`;
                ctx.fillRect(Math.round(x+Math.sin(a*4)*6),Math.round(y-a*23),3+Math.floor(a*4),3+Math.floor(a*4));
            }
        }
        // Small birds circle the pond in daylight, using pixel-sized silhouettes.
        if(climate.minute>=420&&climate.minute<1140&&!['Storm','Snow'].includes(climate.weather)){
            const pond=data.spots.find(s=>s.tool==='Fishing Rod');
            if(pond)for(let i=0;i<3;i++){const a=now/2200+i*2.1,x=Math.round(pond.art[0]+Math.cos(a)*32),y=Math.round(pond.art[1]-38+Math.sin(a)*11),wing=Math.round(Math.sin(now/95+i)*2);ctx.fillStyle='#e8e4d8';ctx.fillRect(x-2,y,5,2);ctx.fillStyle='#747b77';ctx.fillRect(x-4,y-wing,2,2);ctx.fillRect(x+3,y-wing,2,2);}
        }
        if(['Rain','Storm'].includes(climate.weather)){
            for(const [i,s] of data.spots.filter(s=>s.tool==='Fishing Rod').entries()){
                const [x,y]=s.art;
                for(let j=0;j<8;j++){
                    const px=x-35+(j*19)%70,py=y-44+(j*13)%40,a=(now/750+j*.37+i)%1;
                    if(!wet(px,py)||!wet(px-4,py)||!wet(px+4,py))continue;
                    ctx.strokeStyle=`rgba(218,246,247,${(1-a)*.5})`;ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(px,py,1+a*3,1+a*1.5,0,0,Math.PI*2);ctx.stroke();
                }
            }
        }
    }
    return {near,action,interact,stand,isSeated:()=>!!seated,season,setSeason,preview,makeSeason,foreground,depthParts,life,lights:data.lights};
})();
