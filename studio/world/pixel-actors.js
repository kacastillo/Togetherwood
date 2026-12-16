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
    // Paths are relative to this script, including when loaded from an interior.
    const worldRoot = new URL('.', document.currentScript.src);
    const imageCache = new Map();
    function loadRaster(path) {
        if (!imageCache.has(path)) imageCache.set(path, new Promise((resolve,reject)=>{
            const im=new Image(); im.onload=()=>resolve(im); im.onerror=reject;
            im.src=new URL(path,worldRoot).href;
        }));
        return imageCache.get(path);
    }
    const color = (v,f)=>/^#[0-9a-f]{6}$/i.test(v||'')?v:f;
    function rgb(v){return [1,3,5].map(i=>parseInt(v.slice(i,i+2),16));}
    function clamp(v,lo,hi,f){return Number.isFinite(Number(v))?Math.max(lo,Math.min(hi,Number(v))):f;}
    function recoloredPixels(ctx,w,h,mask,a,row){
        const im=ctx.getImageData(0,0,w,h),d=im.data;
        const palette={hair:color(a.hairColor,['bloom','braided'].includes(a.hair)?'#73503c':'#d7ac78'),skin:color(a.skin,'#f4c8ad'),cloth:color(a.outfitColor,a.outfit==='dew'?'#526b97':'#62784a'),left:color(a.leftEye,'#5a96c6'),right:color(a.linkedEyes===false?a.rightEye:a.leftEye,'#5a96c6')};
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
            const i=(y*w+x)*4;if(!d[i+3])continue;
            const [r,g,b]=mask.slice(i,i+3);let target,ref;
            if(r>200&&g<30){target=palette.hair;ref=186;if(a.ombre){const t=Math.max(0,(y/21-clamp(a.ombreStart,0,90,45)/100)/(1-clamp(a.ombreStart,0,90,45)/100));const k=Math.min(1,t),u=rgb(target),v=rgb(color(a.ombreColor,'#a78dba'));target='#'+u.map((n,j)=>Math.round(n*(1-k)+v[j]*k).toString(16).padStart(2,'0')).join('');}}
            else if(g>200&&b<30){target=palette.skin;ref=229;}
            else if(b>200&&g<30){target=palette.cloth;ref=106;}
            else if(g>200&&b>200){target=row===1?palette.right:row===2?palette.left:x<w/2?palette.left:palette.right;ref=130;}
            else continue;
            const t=rgb(target), lum=.299*d[i]+.587*d[i+1]+.114*d[i+2], k=Math.max(.20,lum/ref);
            for(let j=0;j<3;j++)d[i+j]=Math.min(255,Math.round(t[j]*k));
        }
        ctx.putImageData(im,0,0);
    }
    function rasterTint(im,tone){
        if(!tone||tone==='original')return im;
        const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);const p=g.getImageData(0,0,c.width,c.height),d=p.data,t=rgb(tone);
        for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const l=(.299*d[i]+.587*d[i+1]+.114*d[i+2])/190;for(let j=0;j<3;j++)d[i+j]=Math.min(255,Math.round(t[j]*l));}g.putImageData(p,0,0);return c;
    }
    async function directionalSheet(canvas,a){
        a=a||{};
        const [art,mask]=await Promise.all(['walk.png','palette-mask.png'].map(n=>loadRaster('assets/characters/pixel/'+n)));
        const assets={}; const names=[];
        const hybrid=a.species==='Hybrid';
        if(hybrid){if(['elf','fox','rabbit','dog'].includes(a.ears))names.push('ears-'+a.ears);if(['antlers','ram'].includes(a.horn))names.push('horn-'+a.horn);if(['feather','butterfly','bat'].includes(a.wing))names.push('wing-'+a.wing);if(a.tail==='fox')names.push('tail-fox');}
        if(['cascade','ponytails','crown','bloom','braided','mullet'].includes(a.hair))names.push('hair-'+a.hair);
        if(['flower','star'].includes(a.hairDesign))names.push('clip-'+a.hairDesign);
        await Promise.all(names.map(async n=>{try{assets[n]=await loadRaster('../atelier/assets/'+n+'.png');}catch{/* Optional accessory art missing: omit it. */}}));
        const fw=96,fh=104,baseline=91;canvas.width=fw*3;canvas.height=fh*4;canvas.illustratedMetrics={baseline,nominalHeight:75};
        const out=canvas.getContext('2d');out.imageSmoothingEnabled=false;
        const CW=24,CH=34,NECK=17,SC=2;const cell=document.createElement('canvas');cell.width=CW;cell.height=CH;const g=cell.getContext('2d',{willReadFrequently:true});
        const m=document.createElement('canvas');m.width=CW;m.height=CH;const mg=m.getContext('2d',{willReadFrequently:true});
        const width=clamp(a.width,85,115,100)/100,height=clamp(a.height,85,115,100)/100,head=clamp(a.headSize,90,110,100)/100;
        const temp=document.createElement('canvas');temp.width=fw;temp.height=fh;const t=temp.getContext('2d',{willReadFrequently:true});
        const hairTone=color(a.hairColor,['bloom','braided'].includes(a.hair)?'#73503c':'#d7ac78');
        const skinTone=color(a.skin,'#f4c8ad');
        for(let row=0;row<4;row++)for(let col=0;col<3;col++){
            g.clearRect(0,0,CW,CH);mg.clearRect(0,0,CW,CH);
            g.drawImage(art,col*CW,row*CH,CW,CH,0,0,CW,CH);mg.drawImage(mask,col*CW,row*CH,CW,CH,0,0,CW,CH);
            recoloredPixels(g,CW,CH,mg.getImageData(0,0,CW,CH).data,a,row);
            t.clearRect(0,0,fw,fh);t.imageSmoothingEnabled=false;
            const side=row===1||row===2, facing=row===1?-1:1, bob=col===0?0:-1;
            const bodyH=Math.round((CH-NECK)*SC*height), headH=Math.round(NECK*SC*height*head), bodyW=Math.round(CW*SC*width),headW=Math.round(CW*SC*head*width),neck=baseline-bodyH+bob,top=neck-headH,VT=Math.round(5*head*height); // VT: empty rows above the sprite's hair
            function layer(id,x,y,w,h,tone,flip=false,fitKind=null){
                const im=assets[id];if(!im)return;
                const f=fitKind?a.hybridFit?.[fitKind+':'+a[fitKind]]:null;
                const k=clamp(f?.scale,60,140,100)/100; x+=clamp(f?.x,-60,60,0)/10;y+=clamp(f?.y,-60,60,0)/10;
                const ww=Math.round(w*k),hh=Math.round(h*k);t.save();t.translate(Math.round(x+(w-ww)/2+(flip?ww:0)),Math.round(y+h-hh));if(flip)t.scale(-1,1);const tex=rasterTint(im,tone);t.imageSmoothingEnabled=true;t.imageSmoothingQuality='high';if(side&&(id.startsWith('ears-')||id.startsWith('wing-')||id.startsWith('horn-'))){const sw=Math.floor(tex.width/2);t.drawImage(tex,0,0,sw,tex.height,0,0,ww,hh);}else t.drawImage(tex,0,0,ww,hh);t.restore();
            }
            // Rear attachments are occluded by the moving body, not painted over the face.
            if(hybrid){layer('tail-'+a.tail,side?48-facing*11-10:49,neck+4,20,23,null,row===2);layer('wing-'+a.wing,side?48-facing*10-10:48-25*width,neck-3,side?20:50*width,25*height,null,row===2,'wing');}
            const long=assets['hair-'+a.hair];
            if(long&&!side){ // Long hair falls beside the body from the front and back; the side views keep the sprite's own silhouette.
                const h=['bloom','braided'].includes(a.hair)?15: a.hair==='mullet'?13:27;
                const w=side?16:32;const im=rasterTint(long,hairTone);
                t.drawImage(im,0,Math.floor(im.height*.48),im.width,Math.ceil(im.height*.52),Math.round(side?48-facing*12-w/2:48-w/2),neck-8,w,Math.round(h*height));
            }
            if(hybrid){layer('horn-'+a.horn,48-(side?13:20)*head,top+VT-12*head,(side?26:40)*head,19*head,null,row===2,'horn');if(a.ears!=='elf'&&a.ears!=='dog')layer('ears-'+a.ears,48-(side?12:20)*head,top+VT-(a.ears==='rabbit'?20:10)*head,(side?24:40)*head,(a.ears==='rabbit'?27:17)*head,null,row===2,'ears');}
            if(hybrid&&(a.ears==='elf'||a.ears==='dog'))layer('ears-'+a.ears,48-(side?2:23)*head+(side?-facing*8:0),top+VT+14*head,(side?12:46)*head,10*head,a.ears==='elf'?skinTone:null,row===2,'ears');
            t.imageSmoothingEnabled=false;
            t.drawImage(cell,0,NECK,CW,CH-NECK,Math.round(48-bodyW/2),neck,bodyW,bodyH);
            t.drawImage(cell,0,0,CW,NECK,Math.round(48-headW/2),top,headW,headH);
            if(a.hairDesign!=='none')layer('clip-'+a.hairDesign,side?48-facing*9:56,top+VT+4,9,10,null,row===2);
            if(names.length)crispPixels(temp);
            out.drawImage(temp,col*fw,row*fh);
        }
        return canvas;
    }
    // Maps the village/legacy character vocabulary onto the Atelier appearance the pixel sheet understands.
    const hairMap={'Fluffy':'tousled','Side part':'swept','Bob':'short','Long waves':'cascade','Bun':'crown','Twin tails':'ponytails','Braids':'braided','Straight':'swept','Curly':'bloom','Wild wolf':'tousled','Comet fringe':'swept','Asymmetric sweep':'undercut','Rose buns':'crown','Feathered mullet':'mullet','None':'short'};
    const animalParts={Rabbit:{ears:'rabbit'},Fox:{ears:'fox',tail:'fox'},Cat:{ears:'fox'},Dog:{ears:'fox'},Bear:{},Deer:{ears:'elf',horn:'antlers'},Sheep:{ears:'dog',horn:'ram'}};
    function toAppearance(p) {
        if (p.illustratedAppearance) return p.illustratedAppearance;
        const s=normalize(p), parts=animalParts[s.species];
        const animal=!!parts, skin=animal?(C.fur[s.fur]||C.fur[0]):(C.skin[s.skin]||C.skin[0]);
        return {
            species:animal?'Hybrid':'Human', ears:parts?.ears||'none', horn:parts?.horn||'none', tail:parts?.tail||'none', wing:'none',
            hair:hairMap[s.hair]||'short', hairColor:hairValue(s), skin, outfit:'fern', outfitColor:clothValue(s),
            leftEye:leftEyeValue(s), rightEye:rightEyeValue(s), linkedEyes:s.matchEyes!==false,
            hairDesign:s.accessory==='Flower clip'?'flower':s.accessory==='Star clip'?'star':'none',
            width:100, height:100, headSize:100, hybridFit:{}, hairFit:{}
        };
    }
    function sheet(profile) {
        const canvas=document.createElement('canvas');canvas.width=W*3;canvas.height=H*4;
        // The saved player keeps a portrait in the HUD.
        if (profile === state && profile.illustratedPortrait) {
            const avatar=document.getElementById('avatar');
            if(avatar){const portrait=document.createElement('img');portrait.src=profile.illustratedPortrait;portrait.alt=profile.name||'Villager';portrait.style.cssText='width:100%;height:100%;object-fit:contain';avatar.replaceChildren(portrait);}
        }
        // Players and villagers all share the same four-direction, three-frame walk. If the art cannot
        // be loaded, fall back to the earlier illustrated frames instead of losing the character.
        canvas.ready=directionalSheet(canvas,toAppearance(profile)).catch(error=>{
            console.warn('Pixel walk sheet unavailable; using illustrated frames.',error);
            canvas.illustratedMetrics=undefined;canvas.width=W*3;canvas.height=H*4;
            if (profile === state && profile.illustratedPortrait) return new Promise((resolve,reject)=>{
                const img=new Image();img.onload=()=>{const {c,baseline}=illustratedFrame(img,profile.illustratedAppearance);canvas.width=c.width*3;canvas.height=c.height*4;canvas.illustratedMetrics={baseline,nominalHeight:64};for(let row=0;row<4;row++)for(let col=0;col<3;col++)canvas.getContext('2d').drawImage(c,col*c.width,row*c.height);resolve(canvas);};img.onerror=reject;img.src=profile.illustratedPortrait;
            });
            return Promise.all(Array.from({length:12},(_,i)=>{const f=frame(profile,Math.floor(i/3),i%3);return f.ready.then(()=>canvas.getContext('2d').drawImage(f,(i%3)*W,Math.floor(i/3)*H));})).then(()=>canvas);
        });
        return canvas;
    }
    function track(a,x,y){const dx=a.x-x,dy=a.y-y;a.walking=Math.abs(dx)+Math.abs(dy)>.001;if(a.walking)a.facing=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0);}
<<<<<<< HEAD
    function draw(g,s,a,now,width=34,height=46){if(!s||('complete' in s&&(!s.complete||!s.naturalWidth)))return;const f=a.walking?[1,0,2,0][Math.floor(now/140)%4]:0;g.imageSmoothingEnabled=false;const fw=(s.naturalWidth||s.width)/3, fh=(s.naturalHeight||s.height)/4; const metrics=s.illustratedMetrics; if(metrics){const scale=height/metrics.nominalHeight;const dw=fw*scale,dh=fh*scale;g.drawImage(s,f*fw,(a.facing||0)*fh,fw,fh,Math.round(a.x-dw/2),Math.round(a.y+2-height*.0625-metrics.baseline*scale),dw,dh);return;} const dw=height*fw/fh; g.drawImage(s,f*fw,(a.facing||0)*fh,fw,fh,Math.round(a.x-dw/2),Math.round(a.y-height+2),dw,height);}
=======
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
>>>>>>> world-building
    return {sheet,track,draw,normalize};
})();
