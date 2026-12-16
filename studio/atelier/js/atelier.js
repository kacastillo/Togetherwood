/* Togetherwood Illustrated Atelier – original raster asset pack 01.
 * No vector character rendering. Artwork layers use shared canvas coordinates.
 * This experimental page deliberately does not alter the existing game profile. */
'use strict';
const $ = id => document.getElementById(id);
const W = 600, H = 800;
const assets = ['head','hair-wind','hair-bloom','outfit-fern','outfit-dew','eye-left','eye-right','mouth-neutral','mouth-smile'];
const images = {};
const original = 'original';
const extraAssets = ['head-hybrid','ears-elf','ears-fox','ears-rabbit','ears-dog','horn-antlers','horn-ram','wing-feather','wing-butterfly','wing-bat','tail-fox','clip-flower','clip-star','hair-short','hair-swept','hair-braided','nose-dot','nose-button','nose-soft','mouth-open','mouth-pout','mouth-lips','paint-freckles','paint-stars','paint-petals','paint-stripes'];
const newHair=['undercut','tousled','mullet','cascade','ponytails','crown'];
assets.push(...extraAssets,...newHair.map(n=>'hair-'+n),...['elf','fox','rabbit','dog'].flatMap(n=>['left','right'].map(side=>'ears-'+n+'-'+side)));
const hairList=['wind','bloom','short','swept','braided',...newHair,'none'];
// Per-artwork registration to the shared forehead and temples.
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
  const f=state.hairFit[state.hair]||{x:0,y:0,scale:100};
  const k=f.scale/100; return [b[0]+b[2]*(1-k)/2+f.x,b[1]+b[3]*(1-k)*0.25+f.y,b[2]*k,b[3]*k];
}
function drawFittedHair(im,hb){
  if(!compactStyles.has(state.hair)){put(im,...hb);return;}
  const b=hairBounds[state.hair], c=compactBounds(b);
  const xs=[b[0],...[208,392].filter(x=>x>b[0]&&x<b[0]+b[2]),b[0]+b[2]];
  const ys=[b[1],...[190,330].filter(y=>y>b[1]&&y<b[1]+b[3]),b[1]+b[3]];
  const dx=x=>hb[0]+(hairMapX(x)-c[0])*hb[2]/c[2];
  const dy=y=>hb[1]+(hairMapY(y)-c[1])*hb[3]/c[3];
  for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++){
    const x=xs[i],y=ys[j],x2=xs[i+1],y2=ys[j+1];
    g.drawImage(im,(x-b[0])*im.width/b[2],(y-b[1])*im.height/b[3],(x2-x)*im.width/b[2],(y2-y)*im.height/b[3],dx(x),dy(y),dx(x2)-dx(x),dy(y2)-dy(y));
  }
}
const eyeDesigns=['Classic','Twilight','Luminous','Aurora','Eclipse','Crystal','Starburst','Bloom'];
const defaultEyeFit = () => ({x:0,y:0,spacing:0,width:100,height:100,tilt:0});
const fresh = () => ({eyeFit:defaultEyeFit(),highlight:'Original',lowerLash:'Original',irisAccent:'#a9c9ef',undercolor:false,underColor:'#5976b2',name:'',species:'Human',height:100,width:100,headSize:100,ears:'none',horn:'none',wing:'none',tail:'none',hairDesign:'none',ombre:false,ombreColor:'#a78dba',ombreStart:45,nose:'dot',paint:'none',eyeDesign:'Classic',hair:'wind',hairFit:{},hybridFit:{},hairColor:original,skin:original,outfit:'fern',outfitColor:original,eyeShape:'Open',leftEye:original,rightEye:original,linkedEyes:true,pupil:'Illustrated',lash:'Original',lashColor:original,mouth:'neutral'});
const storageKey = 'togetherwood.illustrated.atelier.v1';
let portraits = Array(8).fill(null);
let slots = Array(8).fill(null), slot = 0, state = fresh(), tab = 'Hair', zoomed = false, undoStack = [], redoStack = [];
let demo = false, localDemo = false, chapter = 1;
try {
  localDemo = ['localhost','127.0.0.1','[::1]'].includes(location.hostname) && sessionStorage.getItem('togetherwood.demo') === '1';
  demo = localDemo;
  const world = JSON.parse(localStorage.getItem(localDemo ? 'togetherwood.demo.nature.v1' : 'togetherwood.nature.v1') || '{}');
  chapter = Math.max(1,Math.min(5,Number(world?.story?.chapter)||1));
  const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
  if (Array.isArray(saved.slots)) slots = Array.from({length:8},(_,i)=>saved.slots[i] || null);
  if (Number.isInteger(saved.slot) && saved.slot >= 0 && saved.slot < 8) slot = saved.slot;
  if (Array.isArray(saved.portraits)) portraits = Array.from({length:8},(_,i)=>saved.portraits[i] || null);
  const requested = new URLSearchParams(location.search).get("slot");
  if (requested !== null && /^[0-7]$/.test(requested)) slot = Number(requested);
  state = normalize(slots[slot]);
} catch { /* File previews can run without browser storage. */ }
function normalize(s) {
  const v = {...fresh(),...(s && typeof s === 'object' ? s : {})};
  if (!hairList.includes(v.hair)) v.hair='wind';
  if (!['fern','dew'].includes(v.outfit)) v.outfit='fern';
  for(const k of ['hairColor','skin','outfitColor','leftEye','rightEye','lashColor']) if(v[k]!==original && !/^#[0-9a-f]{6}$/i.test(v[k])) v[k]=original;
  if(!['Open','Almond','Sleepy','Wide','Droopy'].includes(v.eyeShape))v.eyeShape='Open';
  if(!['Illustrated','Round','Slit','Star','Heart','Diamond','Moon'].includes(v.pupil))v.pupil='Illustrated';
  if(!['Original','Soft','Bold'].includes(v.lash))v.lash='Original';
  if(!['neutral','smile','open','pout','lips'].includes(v.mouth))v.mouth='neutral';
  for(const [k,lo,hi] of [['height',85,115],['width',85,115],['headSize',90,110],['ombreStart',0,90]])v[k]=Math.max(lo,Math.min(hi,Number.isFinite(Number(v[k]))?Number(v[k]):fresh()[k]));
  for(const [k,values] of Object.entries({species:['Human','Hybrid'],ears:['none','elf','fox','rabbit','dog'],horn:['none','antlers','ram'],wing:['none','feather','butterfly','bat'],tail:['none','fox'],hairDesign:['none','flower','star'],nose:['none','dot','button','soft'],paint:['none','freckles','stars','petals','stripes'],eyeDesign:eyeDesigns,highlight:['Original','Star','Heart','Double','None'],lowerLash:['Original','Soft','Spiked']}))if(!values.includes(v[k]))v[k]=fresh()[k];
  for(const k of ['irisAccent','underColor'])if(!/^#[0-9a-f]{6}$/i.test(v[k]))v[k]=fresh()[k];
  if(!/^#[0-9a-f]{6}$/i.test(v.ombreColor))v.ombreColor=fresh().ombreColor;
  const clean={}; for(const n of hairList){const f=v.hairFit?.[n];if(f && n!=='none'){const clamp=(a,l,h,d)=>Number.isFinite(Number(a))?Math.max(l,Math.min(h,Number(a))):d;clean[n]={x:clamp(f.x,-35,35,0),y:clamp(f.y,-45,45,0),scale:clamp(f.scale,85,115,100)};}}v.hairFit=clean;
  const fitClean={};
  for(const key of ['ears:elf','ears:fox','ears:rabbit','ears:dog','horn:antlers','horn:ram','wing:feather','wing:butterfly','wing:bat']){
    const f=v.hybridFit?.[key]; if(!f)continue;
    const clamp=(n,a,b,d)=>Number.isFinite(Number(n))?Math.max(a,Math.min(b,Number(n))):d;
    fitClean[key]={x:clamp(f.x,-60,60,0),y:clamp(f.y,-60,60,0),scale:clamp(f.scale,60,140,100),spread:clamp(f.spread,-40,40,0)};
  }
  v.hybridFit=fitClean;
  const eyeFit = defaultEyeFit();
  for (const [key,min,max] of [['x',-18,18],['y',-24,24],['spacing',-20,20],['width',75,125],['height',75,125],['tilt',-15,15]]) {
    const n = Number(v.eyeFit?.[key]);
    if (Number.isFinite(n)) eyeFit[key] = Math.max(min,Math.min(max,n));
  }
  v.eyeFit=eyeFit;
  v.name=String(v.name||'').slice(0,40);return v;
}
const full = document.createElement('canvas'); full.width=W;full.height=H;
const g=full.getContext('2d',{willReadFrequently:true});
const cache=new Map();
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function load(id){return new Promise((ok,no)=>{const im=new Image();im.onload=()=>{images[id]=im;ok()};im.onerror=()=>no(new Error('Could not load '+id));im.src=(window.ATELIER_INLINE_ASSETS||{})[id]||'assets/'+id+'.png';});}
function rgbToHsl(r,g,b){r/=255;g/=255;b/=255;const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2;let h=0,s=0;if(d){s=d/(1-Math.abs(2*l-1));h=max===r?((g-b)/d+6)%6:max===g?(b-r)/d+2:(r-g)/d+4;h*=60;}return [h,s,l];}
function hslToRgb(h,s,l){h=((h%360)+360)%360;s=Math.max(0,Math.min(1,s));l=Math.max(0,Math.min(1,l));const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;let v=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return v.map(a=>Math.round((a+m)*255));}
function hexHsl(hex){return rgbToHsl(...[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)));}
function blendPixel(data,i,rgb,weight){for(let k=0;k<3;k++)data[i+k]=Math.round(data[i+k]*(1-weight)+rgb[k]*weight);}
/* Selective texture-preserving recoloring. All base shapes originate in raster illustrations. */
function recolor(id,color,skin=original){const key=[id,color,skin].join('|');if(cache.has(key))return cache.get(key);const im=images[id];if(color===original&&skin===original)return im;const c=canvas(im.width,im.height),ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);const pic=ctx.getImageData(0,0,c.width,c.height),d=pic.data;const target=color===original?null:hexHsl(color),st=skin===original?null:hexHsl(skin);
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const [h,s,l]=rgbToHsl(d[i],d[i+1],d[i+2]);const x=(i/4)%c.width,y=Math.floor(i/4/c.width);let w=0,ref=.58;
    if((id.startsWith('head')||id.startsWith('ears-elf-'))&&target){w=s>.04?1:0;ref=.86;}
    else if(id.startsWith('hair-')&&target){w=1;ref=(['hair-wind','hair-short','hair-swept'].includes(id)||newHair.includes(id.slice(5)))?.72:.29;if(newHair.includes(id.slice(5))&&h>=40&&h<=110&&s>.12)w=0; if(id==='hair-bloom'&&((x<135||x>340)&&y>125)&&(l>.48||h>40))w=0;}
    else if(id==='outfit-fern'&&target){w=h>=42&&h<=115&&s>.08?1:0;ref=.30;}
    else if(id==='outfit-dew'&&target){w=h>=175&&h<=265&&s>.08?1:0;ref=.33;}
    if(target&&w){const [th,ts,tl]=target;const nl=Math.max(.035,Math.min(.98,l+(tl-ref)*.76));blendPixel(d,i,hslToRgb(th,Math.min(.9,ts*.73+s*.27),nl),w*.92);}
    // The green outfit includes a little exposed leg; keep it in sync with the face tone.
    if(st&&id==='outfit-fern'&&y>=317&&y<=360&&((x>=131&&x<=176)||(x>=194&&x<=240))&&h<35&&h>5&&l>.60&&s>.15){blendPixel(d,i,hslToRgb(st[0],st[1],Math.max(.05,Math.min(.96,l+(st[2]-.86)*.76))),.92);}
  }
  ctx.putImageData(pic,0,0);if(cache.size>80)cache.clear();cache.set(key,c);return c;
}
function eye(id,color){const im=images[id],key=[id,color,state.lash,state.lashColor,state.pupil,state.eyeDesign,state.highlight,state.lowerLash,state.irisAccent].join('|');if(cache.has(key))return cache.get(key);const c=canvas(im.width,im.height),ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);const pic=ctx.getImageData(0,0,c.width,c.height),d=pic.data,cx=id==='eye-left'?134:65,cy=91;const target=color===original?null:hexHsl(color);const lash=state.lashColor===original?null:hexHsl(state.lashColor);
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const x=(i/4)%c.width,y=Math.floor(i/4/c.width),[h,s,l]=rgbToHsl(d[i],d[i+1],d[i+2]);const iris=((x-cx)/48)**2+((y-cy)/50)**2<1;
    if(target&&iris&&h>165&&h<300&&l<.91){blendPixel(d,i,hslToRgb(target[0],target[1]*.68+s*.32,Math.max(.05,Math.min(.97,l+(target[2]-.53)*.25))),.96);}
    if(iris&&h>165&&h<300&&state.eyeDesign!=='Classic'){
      const dx=(x-cx)/48,dy=(y-cy)/50,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx),accent=hexHsl(state.irisAccent);let weight=0;
      if(state.eyeDesign==='Aurora')weight=Math.max(0,dy+.25)*.85;
      if(state.eyeDesign==='Eclipse')weight=Math.exp(-((r-.72)**2)/.008)*.95;
      if(state.eyeDesign==='Crystal')weight=(Math.cos(a*9+r*12)>.55?.65:.08)*r;
      if(state.eyeDesign==='Starburst')weight=Math.pow(Math.max(0,Math.cos(a*12)),6)*r;
      if(state.eyeDesign==='Bloom')weight=Math.exp(-((r-(.53+.15*Math.cos(a*6)))**2)/.01)*.85;
      if(weight)blendPixel(d,i,hslToRgb(accent[0],accent[1],Math.min(.95,l+.15)),Math.min(.85,weight));
      if(['Twilight','Luminous'].includes(state.eyeDesign))blendPixel(d,i,hslToRgb(h,Math.min(1,s+.12),Math.max(.04,Math.min(.96,l+(state.eyeDesign==='Luminous'?.12:-.08)))),.8);
    }
    if(iris&&state.highlight!=='Original'&&l>.85&&s<.25&&y<cy+28)blendPixel(d,i,[145,144,180],.8);
    if(y>cy+25&&l<.45&&h<55&&state.lowerLash==='Soft')blendPixel(d,i,[165,113,112],.5);
    const lashPixel=y<75&&h<42&&l<.47&&s>.09;if(lashPixel&&(lash||state.lash!=='Original')){const base=lash||[h,s,l];let light=l;if(state.lash==='Soft')light=Math.min(.75,l+.14);if(state.lash==='Bold')light=Math.max(.035,l-.12);blendPixel(d,i,hslToRgb(base[0],base[1],light),.9);}
  }
  ctx.putImageData(pic,0,0);
  // Alternate pupil stamps are raster edits of the original iris, not a new vector eye.
  if(state.pupil!=='Illustrated'){
    const data=ctx.getImageData(0,0,c.width,c.height),a=data.data;
    for(let y=cy-17;y<=cy+17;y++)for(let x=cx-10;x<=cx+10;x++){
      if(((x-cx)/10)**2+((y-cy)/17)**2>1)continue;
      const i=(y*c.width+x)*4,left=(y*c.width+cx-12)*4,right=(y*c.width+cx+12)*4;
      for(let k=0;k<3;k++)a[i+k]=(a[left+k]+a[right+k])/2;
    }
    ctx.putImageData(data,0,0);const stamp=images['pupil-'+state.pupil.toLowerCase()];if(stamp)ctx.drawImage(stamp,cx-14,cy-14,28,28);
  }
  if(state.highlight!=='Original'&&state.highlight!=='None'){
    const stamp=images['pupil-'+(state.highlight==='Heart'?'heart':'star')];
    ctx.save();ctx.globalCompositeOperation='source-over';
    if(state.highlight==='Double'){ctx.fillStyle='#fff5e8';for(const [x,y,r] of [[cx-13,cy-20,5],[cx+12,cy+16,3]]){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}}
    else if(stamp){const h=canvas(stamp.width,stamp.height),hc=h.getContext('2d');hc.drawImage(stamp,0,0);hc.globalCompositeOperation='source-in';hc.fillStyle='#fff5e8';hc.fillRect(0,0,h.width,h.height);ctx.drawImage(h,cx-19,cy-26,15,15);}
    ctx.restore();
  }
  if(state.lowerLash==='Spiked'){ctx.fillStyle='#62414a';for(const dx of [-22,-10,12,24]){ctx.beginPath();ctx.moveTo(cx+dx,cy+40);ctx.lineTo(cx+dx+5,cy+39);ctx.lineTo(cx+dx+2,cy+47);ctx.fill();}}
  if(cache.size>80)cache.clear();cache.set(key,c);return c;
}
function put(im,x,y,w,h){g.drawImage(im,x,y,w,h);}
function hairImage(id){
  const base=recolor(id,state.hairColor);if(!state.ombre&&!state.undercolor)return base;
  const key=['ombre',id,state.hairColor,state.ombreColor,state.ombreStart,state.undercolor,state.underColor,state.ombre].join('|');if(cache.has(key))return cache.get(key);
  const c=canvas(base.width,base.height),ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(base,0,0);const pic=ctx.getImageData(0,0,c.width,c.height),d=pic.data,t=hexHsl(state.ombreColor);
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const y=Math.floor(i/4/c.width)/c.height,weight=state.ombre?Math.max(0,(y-state.ombreStart/100)/(1-state.ombreStart/100)):0;const x=(i/4)%c.width/c.width;if(state.undercolor&&y>.48&&(x<.28||x>.72)){const u=hexHsl(state.underColor);const [,ss,ll]=rgbToHsl(d[i],d[i+1],d[i+2]);blendPixel(d,i,hslToRgb(u[0],u[1]*.8+ss*.2,ll),Math.min(.8,(y-.48)*2));}if(!weight)continue;const [h,s,l]=rgbToHsl(d[i],d[i+1],d[i+2]);blendPixel(d,i,hslToRgb(t[0],t[1]*.75+s*.25,Math.max(.04,Math.min(.97,l+(t[2]-.5)*.4))),weight*.9);}
  ctx.putImageData(pic,0,0);if(cache.size>80)cache.clear();cache.set(key,c);return c;
}
function optional(id,x,y,w,h){if(images[id])put(images[id],x,y,w,h);}
// Registration points in head/body coordinates. Scale around roots, not image centers.
const earSpecs={fox:[98,364,-28,138,155],rabbit:[130,340,-105,130,218],elf:[92,411,185,97,82],dog:[107,381,100,112,158]};
const hornSpecs={antlers:[105,-95,390,244],ram:[105,38,390,165]};
const defaultHybridFit=()=>({x:0,y:0,scale:100,spread:0});
function hybridFit(kind){return state.hybridFit[kind+':'+state[kind]]||defaultHybridFit();}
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
// Elf ears share the head's texture-preserving skin recolor, including custom tones.
function drawHeadAttachment(layer){
  if(layer.id.startsWith('ears-elf-')) put(recolor(layer.id,state.skin),...layer.rect);
  else optional(layer.id,...layer.rect);
}
// Transform the complete painted eye around its own center. Positive tilt raises
// the outer corners symmetrically; spacing moves each eye away from the nose.
function drawFittedEye(side,color,baseHeight){
  const f=state.eyeFit, sign=side==='left'?-1:1;
  const cx=(side==='left'?246.5:353.5)+f.x+sign*f.spacing;
  const cy=257.5+f.y, w=93*f.width/100, h=baseHeight*f.height/100;
  g.save();g.translate(cx,cy);g.rotate(-sign*f.tilt*Math.PI/180);
  put(eye('eye-'+side,color),-w/2,-h/2,w,h);g.restore();
}
function bounds(rects){return [Math.min(...rects.map(r=>r[0])),Math.min(...rects.map(r=>r[1])),Math.max(...rects.map(r=>r[0]+r[2])),Math.max(...rects.map(r=>r[1]+r[3]))];}
function render(){if(!images.head)return;g.clearRect(0,0,W,H);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  const hybrid=state.species==='Hybrid',hb=fittedHair(),layers=hybridLayers(),hs=state.headSize/100;
  const headRects=[[158,74,284,281],...layers.head.map(l=>l.rect)];
  if(hb)headRects.push(hb);if(state.hairDesign!=='none')headRects.push([390,105,88,100]);
  const headBounds=bounds(headRects);
  const headToBody=r=>[300+(r[0]-300)*hs,330+(r[1]-330)*hs,r[2]*hs,r[3]*hs];
  const all=bounds([[107,319,386,433],...headRects.map(headToBody),...layers.body.map(l=>l.rect)]);
  const sx=state.width/100,sy=state.height/100;
  const extent=Math.max(300-all[0],all[2]-300);
  const fit=Math.min(1,730/((752-all[1])*sy),550/(2*extent*sx));
  g.save();g.translate(300,752);g.scale(fit*sx,fit*sy);g.translate(-300,-752);
  for(const l of layers.body)optional(l.id,...l.rect);
  const outfit='outfit-'+state.outfit;put(recolor(outfit,state.outfitColor,state.skin),state.outfit==='fern'?107:135,319,state.outfit==='fern'?386:330,433);
  g.save();g.translate(300,330);g.scale(hs,hs);g.translate(-300,-330);
  for(const l of layers.head.filter(l=>!l.front))drawHeadAttachment(l);
  put(recolor(hybrid&&state.ears!=='none'?'head-hybrid':'head',state.skin),158,74,284,270);
  const eh={Open:65,Almond:53,Sleepy:41,Wide:75,Droopy:57}[state.eyeShape];
  drawFittedEye('left',state.leftEye,eh);
  drawFittedEye('right',state.linkedEyes?state.leftEye:state.rightEye,eh);
  if(state.nose!=='none')optional('nose-'+state.nose,280,264,40,25);
  put(images['mouth-'+state.mouth],280,284,40,24);
  if(state.paint!=='none')optional('paint-'+state.paint,188,274,224,65);
  if(hb)drawFittedHair(hairImage('hair-'+state.hair),hb);
  for(const l of layers.head.filter(l=>l.front))drawHeadAttachment(l);
  if(state.hairDesign!=='none')optional('clip-'+state.hairDesign,390,105,88,100);
  g.restore();g.restore();
  const p=$('preview').getContext('2d');p.clearRect(0,0,W,H);p.imageSmoothingEnabled=true;p.imageSmoothingQuality='high';
  if(zoomed){
    // Frame the actual transformed head, hair and hybrid attachments, not a fixed crop.
    const [left,upper,right,lower]=headBounds;
    const sx=fit*state.width/100, sy=fit*state.height/100;
    const tx=x=>300+(x-300)*hs*sx;
    const ty=y=>752+(330+(y-330)*hs-752)*sy;
    const x0=Math.max(0,tx(left)-12),x1=Math.min(W,tx(right)+12);
    const y0=Math.max(0,ty(upper)-12),y1=Math.min(H,ty(lower)+12);
    const cw=x1-x0,ch=y1-y0;
    // Uniform scaling avoids squashing the face; leave a safe margin on all sides.
    const scale=Math.min((W-48)/cw,(H-64)/ch);
    const dw=cw*scale,dh=ch*scale;
    p.drawImage(full,x0,y0,cw,ch,(W-dw)/2,(H-dh)/2,dw,dh);
    $('viewLabel').textContent='Face detail · '+Math.round(scale*100)+'%';
  }else {p.drawImage(full,0,0);$('viewLabel').textContent='Full character';}
  const small=$('small').getContext('2d');small.clearRect(0,0,96,128);small.imageSmoothingEnabled=true;small.drawImage(full,0,0,96,128);
  $('zoom').textContent=zoomed?'Full body':'Face zoom';$('zoom').setAttribute('aria-pressed',String(zoomed));
  $('undo').disabled=!undoStack.length;$('redo').disabled=!redoStack.length;
}
function change(patch){undoStack.push({...state});if(undoStack.length>60)undoStack.shift();redoStack=[];state=normalize({...state,...patch});render();drawControls();$('status').textContent='Appearance updated · unsaved';}
function selectTab(t){tab=t;zoomed=['Face','Eyes'].includes(t);drawControls();render();}
function element(tag,cl,text){const e=document.createElement(tag);if(cl)e.className=cl;if(text!==undefined)e.textContent=text;return e;}
function section(title,desc){const e=element('section','section');e.append(element('h2','',title));if(desc)e.append(element('p','',desc));$('controls').append(e);return e;}
function choices(parent,key,options,patchFn){const grid=element('div','options');for(const opt of options){const o=typeof opt==='string'?{value:opt,label:opt}:opt;const b=element('button','option'+(state[key]===o.value?' selected':''));b.type='button';b.setAttribute('aria-pressed',String(state[key]===o.value));if(o.image){const im=new Image();im.src=images[o.image]?.src||'';im.alt='';b.append(im);}b.append(element('span','',o.label));b.onclick=()=>change(patchFn?patchFn(o.value):{[key]:o.value});grid.append(b);}parent.append(grid);}
function swatches(parent,key,colors){const wrap=element('div','swatches');const all=['ombreColor','underColor','irisAccent'].includes(key)?colors:[original,...colors];for(const col of all){const b=element('button','swatch'+(col===original?' original':'')+(state[key]===col?' selected':''),col===original?'Original':undefined);b.type='button';b.title=col;b.setAttribute('aria-label',key+' '+col);b.setAttribute('aria-pressed',String(state[key]===col));if(col!==original)b.style.background=col;b.onclick=()=>change({[key]:col});wrap.append(b);}const input=element('input');input.type='color';input.value=state[key]===original?colors[0]:state[key];input.title='Custom '+key;input.setAttribute('aria-label','Custom '+key);input.addEventListener('change',()=>change({[key]:input.value}));wrap.append(input);parent.append(wrap);}
const hairColors=['#e5c5a5','#a47b58','#53382f','#28242d','#b7858c','#a9a5c5','#718a9b','#6b8466'];const eyeColors=['#7797c3','#886cb0','#557e75','#ac8954','#8e5447','#b36577','#4c535e'];const clothColors=['#546a4f','#566c96','#854956','#9e7c50','#77718c','#34343e','#d0a8b2'];
function rangeControl(parent,key,label,min,max){const row=element('label','range-row');const value=element('span','',label+' · '+state[key]+'%');const input=element('input');input.type='range';input.min=min;input.max=max;input.value=state[key];input.setAttribute('aria-label',label);input.oninput=()=>{value.textContent=label+' · '+input.value+'%';};input.onchange=()=>change({[key]:Number(input.value)});row.append(value,input);parent.append(row);}
function hairFitControls(){if(state.hair==='none')return;const p=section('Fine-tune hair fit','Adjust this hairstyle only. Settings follow your saved character.');const f=state.hairFit[state.hair]||{x:0,y:0,scale:100};for(const [key,label,min,max] of [['x','Horizontal position',-35,35],['y','Vertical position',-45,45],['scale','Hair size',85,115]]){const row=element('label','range-row'),value=element('span','',label+' · '+f[key]);const input=element('input');input.type='range';input.min=min;input.max=max;input.value=f[key];input.setAttribute('aria-label',label);input.oninput=()=>{value.textContent=label+' · '+input.value;};input.onchange=()=>change({hairFit:{...state.hairFit,[state.hair]:{...f,[key]:Number(input.value)}}});row.append(value,input);p.append(row);}const b=element('button','','Reset hair fit');b.type='button';b.onclick=()=>change({hairFit:{...state.hairFit,[state.hair]:{x:0,y:0,scale:100}}});p.append(b);}
function hybridFitControls(kind,label){
  if(state[kind]==='none')return;
  const p=section(label+' fit','Automatically follows base proportions. Fine-tune this artwork if needed.');
  const id=kind+':'+state[kind],f=hybridFit(kind);
  const settings=[['scale','Size',60,140],['x','Horizontal offset',-60,60],['y','Vertical offset',-60,60]];
  if(kind==='ears')settings.push(['spread','Ear spacing',-40,40]);
  for(const [key,name,min,max] of settings){
    const row=element('label','range-row'),value=element('span','',name+' · '+f[key]);
    const input=element('input');input.type='range';input.min=min;input.max=max;input.value=f[key];input.setAttribute('aria-label',label+' '+name);
    input.oninput=()=>{value.textContent=name+' · '+input.value;};
    input.onchange=()=>change({hybridFit:{...state.hybridFit,[id]:{...f,[key]:Number(input.value)}}});
    row.append(value,input);p.append(row);
  }
  const reset=element('button','','Reset '+label.toLowerCase()+' fit');reset.type='button';reset.onclick=()=>change({hybridFit:{...state.hybridFit,[id]:defaultHybridFit()}});p.append(reset);
}
function toggle(parent,key,label){const l=element('label','checkline');const c=element('input');c.type='checkbox';c.checked=state[key];c.onchange=()=>change({[key]:c.checked});l.append(c,document.createTextNode(label));parent.append(l);}
function artChoices(parent,key,prefix,values){choices(parent,key,values.map(v=>({value:v,label:v[0].toUpperCase()+v.slice(1),image:v==='none'?null:prefix+v})));}
function eyeFitControls(){
  const p=section('Fine-tune eye fit','Adjust both eyes in head coordinates. Positive tilt raises the outer corners; spacing adjusts the distance from the nose.');
  for(const [key,label,min,max,unit] of [['x','Eye horizontal position',-18,18,''],['y','Eye vertical position',-24,24,''],['spacing','Eye spacing',-20,20,''],['width','Eye width',75,125,'%'],['height','Eye height',75,125,'%'],['tilt','Eye tilt',-15,15,'°']]){
    const row=element('label','range-row'), value=element('span','',label+' · '+state.eyeFit[key]+unit);
    const input=element('input');input.type='range';input.min=min;input.max=max;input.value=state.eyeFit[key];input.setAttribute('aria-label',label);
    let before=null;
    input.oninput=()=>{
      if(!before)before=state;
      state=normalize({...state,eyeFit:{...state.eyeFit,[key]:Number(input.value)}});
      value.textContent=label+' · '+input.value+unit;render();
      $('status').textContent='Eye fit updated · unsaved';
    };
    input.onchange=()=>{
      if(before){undoStack.push(before);if(undoStack.length>60)undoStack.shift();redoStack=[];before=null;render();}
      else change({eyeFit:{...state.eyeFit,[key]:Number(input.value)}});
    };
    row.append(value,input);p.append(row);
  }
  const b=element('button','','Reset eye fit');b.type='button';b.onclick=()=>change({eyeFit:defaultEyeFit()});p.append(b);
}
function drawControls(){if(!images.head)return;$('controls').replaceChildren();$('tabs').replaceChildren();for(const t of ['Base','Hybrid','Hair','Face','Eyes','Wardrobe']){const b=element('button',t===tab?'active':'',t);b.type='button';b.onclick=()=>selectTab(t);b.setAttribute('aria-pressed',String(t===tab));$('tabs').append(b);}
  if(tab==='Base'){swatches(section('Skin tone','Original painted skin texture retained.'),'skin',['#f6d8c3','#e5b69d','#c58f70','#a87354','#794c39','#4b302b']);const b=section('Body proportions','The illustrated outfit scales with the body.');choices(b,'species',['Human','Hybrid']);rangeControl(b,'height','Height',85,115);rangeControl(b,'width','Width',85,115);rangeControl(b,'headSize','Head size',90,110);}
  if(tab==='Hybrid'){choices(section('Character type'),'species',['Human','Hybrid']);if(state.species==='Hybrid'){artChoices(section('Ear types'),'ears','ears-',['none','elf','fox','rabbit','dog']);hybridFitControls('ears','Ear');artChoices(section('Antlers & horns'),'horn','horn-',['none','antlers','ram']);hybridFitControls('horn','Horn / antler');artChoices(section('Wings'),'wing','wing-',['none','feather','butterfly','bat']);hybridFitControls('wing','Wing');artChoices(section('Tail'),'tail','tail-',['none','fox']);}else section('Human appearance','Choose Hybrid to add fantasy features.');}
  if(tab==='Hair'){const fixed=section('Fixed hairstyles','Complete curated looks: hairstyle, color, gradient and ornament are applied together. You can customize them afterwards.');const looks=[['Midnight scholar','tousled','#292c49','#5579b4','star'],['Rose crown','crown','#b47791','#e4c2ce','flower'],['Frostwind','mullet','#c8c9d5','#788ebd','none'],['Lunar twin tails','ponytails','#75628e','#c7a5d7','star'],['Woodland bloom','bloom','#614339','#a58a58','flower'],['Ember sweep','undercut','#6e303c','#d48761','none']];const fg=element('div','options');for(const [label,hair,hairColor,ombreColor,hairDesign] of looks){const b=element('button','option');const im=new Image();im.src=images['hair-'+hair].src;im.alt='';b.append(im,element('span','',label));b.onclick=()=>change({hair,hairColor,ombreColor,ombre:true,ombreStart:45,hairDesign,undercolor:false});fg.append(b);}fixed.append(fg);choices(section('Masculine-inspired hairstyles','Available to all characters.'),'hair',[{value:'undercut',label:'Swept undercut',image:'hair-undercut'},{value:'tousled',label:'Tousled crop',image:'hair-tousled'},{value:'mullet',label:'Feathered mullet',image:'hair-mullet'},{value:'short',label:'Short layers',image:'hair-short'},{value:'swept',label:'Reverse sweep',image:'hair-swept'}]);choices(section('Feminine-inspired hairstyles'),'hair',[{value:'cascade',label:'Flower cascade',image:'hair-cascade'},{value:'ponytails',label:'Ribbon twin tails',image:'hair-ponytails'},{value:'crown',label:'Crown braid',image:'hair-crown'},{value:'bloom',label:'Bloom braids',image:'hair-bloom'},{value:'braided',label:'Short bloom braids',image:'hair-braided'}]);choices(section('Shared styles'),'hair',[{value:'wind',label:'Windblown layers',image:'hair-wind'},{value:'none',label:'None'}]);hairFitControls();swatches(section('Hair color'),'hairColor',hairColors);const o=section('Ombré');toggle(o,'ombre','Enable gradient tips');if(state.ombre){swatches(o,'ombreColor',hairColors);rangeControl(o,'ombreStart','Gradient start',0,90);}const u=section('Undercolor','Tint the outer lower locks independently.');toggle(u,'undercolor','Enable undercolor');if(state.undercolor)swatches(u,'underColor',hairColors);artChoices(section('Hair decorations'),'hairDesign','clip-',['none','flower','star']);}
  if(tab==='Face'){choices(section('Expression'),'mouth',[{value:'neutral',label:'Neutral',image:'mouth-neutral'},{value:'smile',label:'Soft smile',image:'mouth-smile'},{value:'open',label:'Open smile',image:'mouth-open'},{value:'pout',label:'Pout',image:'mouth-pout'},{value:'lips',label:'Tinted lips',image:'mouth-lips'}]);artChoices(section('Nose'),'nose','nose-',['none','dot','button','soft']);artChoices(section('Face painting'),'paint','paint-',['none','freckles','stars','petals','stripes']);}
  if(tab==='Eyes'){choices(section('Eye shape','Five shape variants resize the original painted eye art.'),'eyeShape',['Open','Almond','Sleepy','Wide','Droopy']);eyeFitControls();choices(section('Iris design'),'eyeDesign',eyeDesigns);swatches(section('Iris pattern accent'),'irisAccent',eyeColors);choices(section('Eye highlights'),'highlight',['Original','Star','Heart','Double','None']);choices(section('Lower lashes'),'lowerLash',['Original','Soft','Spiked']);choices(section('Pupil design','Original painted pupil or interchangeable raster pupil stamps.'),'pupil',['Illustrated','Round','Slit','Star','Heart','Diamond','Moon']);const check=section('Iris colors');const l=element('label','checkline');const ck=element('input');ck.type='checkbox';ck.checked=state.linkedEyes;ck.onchange=()=>change({linkedEyes:ck.checked,rightEye:ck.checked?state.leftEye:state.rightEye});l.append(ck,document.createTextNode('Match both eyes'));check.append(l,element('p','','Left eye'));swatches(check,'leftEye',eyeColors);if(!state.linkedEyes){check.append(element('p','','Right eye'));swatches(check,'rightEye',eyeColors);}choices(section('Eyelashes','Adjust the original lash artwork’s contrast.'),'lash',['Original','Soft','Bold']);swatches(section('Lash color'),'lashColor',['#35252b','#754b42','#ad8790','#55476c','#b29b86']);}
  if(tab==='Wardrobe'){choices(section('Starter outfit · choose one','Only outfit color can be changed at the beginning of the game.'),'outfit',[{value:'fern',label:'Ferntrail Mantle',image:'outfit-fern'},{value:'dew',label:'Dewthread Tunic',image:'outfit-dew'}],v=>({outfit:v,outfitColor:original}));swatches(section('Fabric color','Recolors the main fabric, preserving the embroidery, leather and trim.'),'outfitColor',clothColors);const locked=section('Future illustrated collections','Progression is read from your current world save; artwork not yet drawn cannot be selected, even in demo.');const grid=element('div','locked-grid');for(const [title,need] of [['Village clothing',2],['Scholar & witch clothing',3],['Festival clothing',4],['Royal & modular wardrobe',5]]){const c=element('div','locked-card');c.append(element('strong','',title),element('span','',(demo||chapter>=need?'Progression unlocked':'Locked · chapter '+need)+' · artwork pending'));grid.append(c);}locked.append(grid);}
  $('mode').textContent=demo?'Demo preview · all progression gates open':'Chapter '+chapter+' · starter artwork';$('demo').textContent=demo?'Exit demo preview':'Demo preview';
}
function refreshSlots(){$('slot').replaceChildren();slots.forEach((s,i)=>{const o=element('option','',(i+1)+' · '+(s?s.name||'Unnamed villager':'Empty'));o.value=i;$('slot').append(o);});$('slot').value=slot;$('name').value=state.name;}
function portraitData(){
  const c=document.createElement('canvas'); c.width=192; c.height=256;
  c.getContext('2d').drawImage(full,0,0,c.width,c.height);
  return c.toDataURL('image/png');
}
function save(){
  if(!images.head){$('status').textContent='Artwork is still loading.';return false;}
  state.name=$('name').value.trim();
  const next=slots.slice(), pics=portraits.slice();
  next[slot]=JSON.parse(JSON.stringify(state)); pics[slot]=portraitData();
  try{localStorage.setItem(storageKey,JSON.stringify({slots:next,slot,portraits:pics}));}
  catch{$('status').textContent='Unable to save: browser storage is full or unavailable.';return false;}
  slots=next; portraits=pics; refreshSlots();
  $('status').textContent='Saved to character slot '+(slot+1)+'.'; return true;
}
$('slot').onchange=()=>{slot=Number($('slot').value);state=normalize(slots[slot]);undoStack=[];redoStack=[];refreshSlots();drawControls();render();$('status').textContent='Loaded slot '+(slot+1);};
$('name').oninput=()=>{state.name=$('name').value.slice(0,40);$('status').textContent='Name updated · unsaved';};
$('save').onclick=save;$('zoom').onclick=()=>{zoomed=!zoomed;render();};$('demo').onclick=()=>{demo=!demo;drawControls();};
$('undo').onclick=()=>{if(!undoStack.length)return;redoStack.push({...state});state=undoStack.pop();refreshSlots();drawControls();render();};
$('redo').onclick=()=>{if(!redoStack.length)return;undoStack.push({...state});state=redoStack.pop();refreshSlots();drawControls();render();};
$('reset').onclick=()=>{change({...fresh(),name:state.name});refreshSlots();};
$('random').onclick=()=>{const pick=a=>a[Math.floor(Math.random()*a.length)];change({hair:pick(hairList.filter(n=>n!=='none')),hairColor:pick([original,...hairColors]),outfit:pick(['fern','dew']),outfitColor:pick([original,...clothColors]),leftEye:pick(eyeColors),rightEye:pick(eyeColors),linkedEyes:Math.random()>.35,pupil:pick(['Illustrated','Star','Diamond','Round']),mouth:pick(['neutral','smile'])});};
$('export').onclick=()=>{
  if(!save())return;
  try{
    localStorage.setItem('togetherwood.illustrated.active.v1',JSON.stringify({slot,appearance:slots[slot],portrait:portraits[slot]}));
    sessionStorage.removeItem('togetherwood.demo');
  }catch{$('status').textContent='Could not activate the character. Please check browser storage.';return;}
  location.href='../world/';
};
const plazaRenderReady = Promise.all([...assets,...['round','slit','star','heart','diamond','moon'].map(n=>'pupil-'+n)].map(load)).then(()=>{refreshSlots();drawControls();render();$('status').textContent='Illustrated layers ready.';}).catch(err=>{$('status').textContent=err.message;throw err;});
window.renderPlazaPortrait = async function(profile){await plazaRenderReady;const previous=state;try{state=normalize(profile);render();return {appearance:JSON.parse(JSON.stringify(state)),portrait:portraitData()};}finally{state=previous;render();}};
