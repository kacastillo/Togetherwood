/* Shared layered avatar rasterizer. Finn and Hannah retain their dedicated art assets. */
const PixelActors = (() => {
    const W = 48, H = 64;
    const normalize = p => normalizeAtelierProfile(p);
    function frame(profile, direction=0, pose=0) {
        const canvas=document.createElement('canvas');
        canvas.width=W; canvas.height=H;
        const svg=renderAvatar(normalize(profile),'full',direction,pose).replace('<svg ','<svg width="470" height="600" ');
        canvas.ready=new Promise((resolve,reject)=>{
            const img=new Image();
            img.onload=()=>{
                const ctx=canvas.getContext('2d');
                const scale=Math.min(W/470,H/600);
                ctx.drawImage(img,(W-470*scale)/2,(H-600*scale)/2,470*scale,600*scale);
                resolve(canvas);
            };
            img.onerror=reject;
            img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
        });
        return canvas;
    }
    // Reconstruct the saved portrait's exact base transform, excluding accessories
    // from the target body height. Existing V21 saves need no migration.
    function portraitGeometry(appearance) {
      const state={hair:'wind',species:'Human',ears:'none',horn:'none',wing:'none',tail:'none',hairDesign:'none',headSize:100,width:100,height:100,...appearance};
const hairBounds = {"wind": [83, -18, 434, 365], "bloom": [66, -12, 468, 388], "short": [83, -10, 434, 290], "swept": [83, -18, 434, 365], "braided": [66, -12, 468, 330], "undercut": [88, 0, 424, 337], "tousled": [84, -20, 432, 335], "mullet": [85, -8, 430, 395], "cascade": [60, 12, 480, 572], "ponytails": [30, 0, 540, 536], "crown": [72, 8, 456, 558]};
// Compact outer hair volume independently of the face opening.
// Keep the eye/temple region fixed, and shorten the crown and trailing locks.
const compactStyles = new Set(['cascade','ponytails','crown','bloom','braided']);
function hairMapX(x){return x<208?208+(x-208)*.70:x>392?392+(x-392)*.70:x;}
function hairMapY(y){return y<190?190+(y-190)*.76:y>330?330+(y-330)*.82:y;}
function compactBounds(b){return [hairMapX(b[0]),hairMapY(b[1]),hairMapX(b[0]+b[2])-hairMapX(b[0]),hairMapY(b[1]+b[3])-hairMapY(b[1])];}
function fittedHair(){
  const raw=hairBounds[state.hair]; if(!raw)return null;
  const b=compactStyles.has(state.hair)?compactBounds(raw):raw;
  const f=state.hairFit?.[state.hair]||{x:0,y:0,scale:100};
  const k=f.scale/100; return [b[0]+b[2]*(1-k)/2+f.x,b[1]+b[3]*(1-k)*0.25+f.y,b[2]*k,b[3]*k];
}
const earSpecs={fox:[98,364,-28,138,155],rabbit:[130,340,-105,130,218],elf:[92,411,185,97,82],dog:[107,381,100,112,158]};
const hornSpecs={antlers:[105,-95,390,244],ram:[105,38,390,165]};
const defaultHybridFit=()=>({x:0,y:0,scale:100,spread:0});
function hybridFit(kind){return state.hybridFit?.[kind+':'+state[kind]]||defaultHybridFit();}
function rootedRect(b,ax,ay,f,dx=0){const k=f.scale/100;return [ax+(b[0]-ax)*k+f.x+dx,ay+(b[1]-ay)*k+f.y,b[2]*k,b[3]*k];}
function hybridLayers(){
  const head=[],body=[];
  if(state.species!=='Hybrid')return {head,body};
  if(state.ears!=='none'){
    const [lx,rx,y,w,h]=earSpecs[state.ears],f=hybridFit('ears');
    const sideEar=state.ears==='elf'||state.ears==='dog';
    for(const [side,x,sign] of [['left',lx,-1],['right',rx,1]]){
      const ax=x+w*(side==='left'?.78:.22),ay=y+h*(sideEar?.45:.88);
      head.push({id:'ears-'+state.ears+'-'+side,rect:rootedRect([x,y,w,h],ax,ay,f,sign*f.spread),front:sideEar});
    }
  }
  if(state.horn!=='none'){
    const b=hornSpecs[state.horn];head.push({id:'horn-'+state.horn,rect:rootedRect(b,300,b[1]+b[3]*.86,hybridFit('horn')),front:state.horn==='ram'});
  }
  if(state.wing!=='none')body.push({id:'wing-'+state.wing,rect:rootedRect([40,300,520,285],300,385,hybridFit('wing'))});
  if(state.tail!=='none')body.push({id:'tail-'+state.tail,rect:[370,435,150,230]});
  return {head,body};
}
function bounds(rects){return [Math.min(...rects.map(r=>r[0])),Math.min(...rects.map(r=>r[1])),Math.max(...rects.map(r=>r[0]+r[2])),Math.max(...rects.map(r=>r[1]+r[3]))];}

      const hs=state.headSize/100, sx=state.width/100, sy=state.height/100;
      const hb=fittedHair(), layers=hybridLayers();
      const headRects=[[158,74,284,281],...layers.head.map(l=>l.rect)];
      if(hb)headRects.push(hb);if(state.hairDesign!=='none')headRects.push([390,105,88,100]);
      const all=bounds([[107,319,386,433],...headRects.map(r=>[300+(r[0]-300)*hs,330+(r[1]-330)*hs,r[2]*hs,r[3]*hs]),...layers.body.map(l=>l.rect)]);
      const extent=Math.max(300-all[0],all[2]-300);
      const fit=Math.min(1,730/((752-all[1])*sy),550/(2*extent*sx));
      return {sx:fit*sx,sy:fit*sy,hs,width:sx,height:sy};
    }
    // Render at Finn's native pixel density. Sharpen only opaque interiors;
    // clean the soft alpha fringe without flattening the painted colors.
    function crispPixels(c) {
      const g=c.getContext('2d'), im=g.getImageData(0,0,c.width,c.height), d=im.data, old=new Uint8ClampedArray(d);
      for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
        const i=(y*c.width+x)*4;
        if(old[i+3]<100){d[i+3]=0;continue;}
        d[i+3]=255;
        for(let k=0;k<3;k++){
          let sum=0,n=0;
          for(const [xx,yy] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){
            if(xx<0||yy<0||xx>=c.width||yy>=c.height)continue;
            const j=(yy*c.width+xx)*4;if(old[j+3]<200)continue;sum+=old[j+k];n++;
          }
          const v=old[i+k]+(n?0.30*(old[i+k]-sum/n):0);
          d[i+k]=Math.max(0,Math.min(255,Math.round(v/5)*5));
        }
      }
      g.putImageData(im,0,0);
    }
    function illustratedFrame(source, appearance) {
      const {sx,sy,hs,width,height}=portraitGeometry(appearance);
      const sw=source.width,sh=source.height;
      const neck=752+(330-752)*sy;
      const foot=752;
      const headScale=0.113*height, bodyScale=0.074*height;
      const xScale=0.105*width;
      const fx=x=>(x/sw*600-300)/sx*xScale;
      const fy=y=>{const v=y/sh*800;return v<neck?-(foot-neck)/sy*bodyScale+(v-neck)/sy*headScale: (v-foot)/sy*bodyScale;};
      const half=Math.ceil(Math.max(Math.abs(fx(0)),Math.abs(fx(sw))))+2;
      const frameWidth=Math.max(48,half*2), baseline=Math.max(60,Math.ceil(-fy(0))+3);
      const frameHeight=baseline+5;
      const c=document.createElement('canvas');c.width=frameWidth;c.height=frameHeight;
      const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
      const split=Math.max(0,Math.min(sh,Math.round(neck/800*sh)));
      for(const [y0,y1] of [[0,split],[split,sh]])if(y1>y0){
        const top=Math.round(baseline+fy(y0)),bottom=Math.round(baseline+fy(y1));
        ctx.drawImage(source,0,y0,sw,y1-y0,Math.round(frameWidth/2+fx(0)),top,Math.round(fx(sw)-fx(0)),bottom-top);
      }
      crispPixels(c);return {c,baseline};
    }
    function sheet(profile) {
        const canvas=document.createElement('canvas');canvas.width=W*3;canvas.height=H*4;
        const ctx=canvas.getContext('2d');
        // Temporary front-facing player sprite until directional artwork is authored.
        // Only the actual selected player carries illustratedPortrait; NPCs are unchanged.
        if (profile === state && profile.illustratedPortrait) {
            canvas.ready = new Promise(resolve => {
                const img = new Image();
                img.onload = () => {
                    const {c,baseline}=illustratedFrame(img,profile.illustratedAppearance);
                    canvas.width=c.width*3;canvas.height=c.height*4;
                    canvas.illustratedMetrics={baseline,nominalHeight:64};
                    ctx.imageSmoothingEnabled=false;
                    for(let row=0;row<4;row++)for(let col=0;col<3;col++){
                        ctx.save();ctx.beginPath();ctx.rect(col*c.width,row*c.height,c.width,c.height);ctx.clip();
                        ctx.drawImage(c,col*c.width,row*c.height-(col===1?1:0));ctx.restore();
                    }
                    const avatar=document.getElementById('avatar');
                    if(avatar){const portrait=document.createElement('img');portrait.src=profile.illustratedPortrait;portrait.alt=profile.name||'Villager';portrait.style.cssText='width:100%;height:100%;object-fit:contain';avatar.replaceChildren(portrait);}
                    resolve(canvas);
                };
                img.onerror=()=>{Promise.all(Array.from({length:12},(_,i)=>{const f=frame(profile,Math.floor(i/3),i%3);return f.ready.then(()=>ctx.drawImage(f,(i%3)*W,Math.floor(i/3)*H));})).then(()=>resolve(canvas));};
                img.src=profile.illustratedPortrait;
            });
            return canvas;
        }
        canvas.ready=Promise.all(Array.from({length:12},(_,i)=>{
            const f=frame(profile,Math.floor(i/3),i%3);
            return f.ready.then(()=>ctx.drawImage(f,(i%3)*W,Math.floor(i/3)*H));
        })).then(()=>canvas);
        return canvas;
    }
    function track(a,x,y){const dx=a.x-x,dy=a.y-y;a.walking=Math.abs(dx)+Math.abs(dy)>.001;if(a.walking)a.facing=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0);}
    function draw(g,s,a,now,width=34,height=46){
        if(!s||('complete' in s&&(!s.complete||!s.naturalWidth)))return;
        const f=a.walking?[1,0,2,0][Math.floor(now/140)%4]:0;
        const sitting=!!a.sitting;
        g.imageSmoothingEnabled=false;
        const fw=(s.naturalWidth||s.width)/3, fh=(s.naturalHeight||s.height)/4;
        const metrics=s.illustratedMetrics;
        if(metrics){
            let scale=height/metrics.nominalHeight;
            let dw=fw*scale,dh=fh*scale;
            let dx=Math.round(a.x-dw/2),dy=Math.round(a.y+2-height+(60-metrics.baseline)*scale);
            if(sitting){
                dw*=1.06;dh*=0.76;
                dx=Math.round(a.x-dw/2);
                dy=Math.round(a.y-dh+16);
            }
            g.drawImage(s,f*fw,(a.facing||0)*fh,fw,fh,dx,dy,dw,dh);
            return;
        }
        let dw=height*fw/fh, dh=height;
        let dx=Math.round(a.x-dw/2), dy=Math.round(a.y-height+2);
        if(sitting){
            dw*=1.08;dh*=0.72;
            dx=Math.round(a.x-dw/2);
            dy=Math.round(a.y-dh+16);
        }
        g.drawImage(s,f*fw,(a.facing||0)*fh,fw,fh,dx,dy,dw,dh);
    }
    return {sheet,track,draw,normalize};
})();
