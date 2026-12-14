(async()=>{
 const shop=new URLSearchParams(location.search).get('shop');
 const config={
 'Thread & Thistle':{art:'tailor',description:'A woodland boutique. Four fabric and outfit combinations arrive every local calendar day.',counter:[92,220,210,75],spawn:[400,610]},
 'Adventure Guild':{art:'guild',description:'Accept commissions, explore Togetherwood, then return for your rewards. Commissions refresh daily.',counter:[280,180,240,80],spawn:[400,610]},
 'Petal & Fern Salon':{art:'salon',description:'A botanical styling cottage. Choose a haircut and dye for your current character.',counter:[510,220,190,90],spawn:[400,610]}}[shop];
 if(!config){location.replace('../');return;}
 $('title').textContent=shop;$('description').textContent=config.description;
 const panel=$('panel'),notice=$('notice'),action=$('action'),canvas=$('room'),g=canvas.getContext('2d');
 const say=s=>{notice.textContent=s;};
 const mode=state.illustratedPortrait&&!Nature.demo?'illustrated':'classic';
 const owner=Nature.demo?'demo':mode==='illustrated'?'illustrated-'+state.illustratedSlot:'classic-'+(localStorage.getItem('togetherwood.character-slot-selected.v1')||'0');
 const art=new Image();art.src=config.art+'.png';let sheet=PixelActors.sheet(state);
 const player={x:config.spawn[0],y:config.spawn[1],facing:0};
 const obstacles={tailor:[[92,220,210,75],[100,120,175,66],[520,120,180,75],[550,365,105,100],[120,440,120,85]],guild:[[280,180,240,80],[92,120,150,80],[560,120,140,80],[110,360,175,95],[530,390,140,95]],salon:[[510,220,190,90],[100,120,160,75],[320,120,170,75],[105,310,150,100],[320,330,130,90]]}[config.art];
 const blocked=(x,y)=>x<65||x>735||y<130||y>645||obstacles.some(([a,b,w,h])=>x>a-10&&x<a+w+10&&y>b-6&&y<b+h+6);
 const near=()=>{const [x,y,w,h]=config.counter;return Math.hypot(player.x-Math.max(x,Math.min(x+w,player.x)),player.y-Math.max(y,Math.min(y+h,player.y)))<46;};
 const held=new Set(),dirs={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',a:'left',s:'down',d:'right'};let open=false,busy=false,last=performance.now(),shownDay=Nature.civilDay();
 function element(tag,text,parent=panel){const e=document.createElement(tag);e.textContent=text;parent.append(e);return e;}
 function button(text,fn,parent=panel,disabled=false){const b=element('button',text,parent);b.disabled=disabled;b.onclick=async()=>{if(busy)return;try{await fn();}catch(e){say(e.message||'Unable to complete service.');}};return b;}
 function row(title,desc){const r=element('article','');element('strong',title,r);element('span',desc,r);return r;}
 function sync(){ $('balance').textContent=`${Economy.data.coins} coins`; }
 async function updateLook(patch,price=0){
  if(busy||Developer.active)return false;if(price>Economy.data.coins){say('Not enough coins.');return false;}busy=true;
  try{
   if(mode==='illustrated'){
    const frame=$('portraitEngine');if(!frame.getAttribute('src')){await new Promise((resolve,reject)=>{frame.onload=resolve;frame.onerror=reject;frame.src='../../atelier/';});}
    const result=await frame.contentWindow.renderPlazaPortrait({...state.illustratedAppearance,...patch});
    const key='togetherwood.illustrated.active.v1', old=JSON.parse(localStorage.getItem(key));
    if(!old||old.slot!==state.illustratedSlot)throw Error('Active character changed; reopen the shop.');
    const storeKey='togetherwood.illustrated.atelier.v1', saved=JSON.parse(localStorage.getItem(storeKey)||'{}');
    if(Array.isArray(saved.slots)&&Array.isArray(saved.portraits)){saved.slots[old.slot]=result.appearance;saved.portraits[old.slot]=result.portrait;localStorage.setItem(storeKey,JSON.stringify(saved));}
    localStorage.setItem(key,JSON.stringify({...old,...result}));state.illustratedAppearance=result.appearance;state.illustratedPortrait=result.portrait;
   }else{
    const next={...state,...patch};if(!Nature.demo){const slotsKey='togetherwood.character-slots.v1';const slots=JSON.parse(localStorage.getItem(slotsKey)||'[]');const index=Number(localStorage.getItem('togetherwood.character-slot-selected.v1')||0);if(Array.isArray(slots)&&slots[index]){slots[index]=next;localStorage.setItem(slotsKey,JSON.stringify(slots));}localStorage.setItem('togetherwood.studio.v1',JSON.stringify(next));}else{PlazaServices.data.looks[owner]={...PlazaServices.data.looks[owner],...patch};Nature.save();}Object.assign(state,next);
   }
   if(price&&!PlazaServices.charge(price))throw Error('Payment could not be completed.');
   sheet=PixelActors.sheet(state);say('Your new look is ready!');return true;
  }finally{busy=false;sync();}
 }
 if(Nature.demo&&PlazaServices.data.looks[owner]){Object.assign(state,PlazaServices.data.looks[owner]);sheet=PixelActors.sheet(state);}
 function render(){sync();panel.replaceChildren();if(!open){element('p','Walk to the counter and press E to browse.');return;}
  if(config.art==='tailor'){
   element('h2','Today’s collection');element('small',new Date().toLocaleDateString(undefined,{dateStyle:'long'}));
   for(const item of PlazaServices.stock(Nature.civilDay(),mode,Wardrobe.access())){const r=row(item.name,`${item.price} coins`);const sw=element('span','',r);sw.className='swatch';sw.style.background=item.hex;const owned=Object.hasOwn(PlazaServices.closet(owner),item.id);button(owned?'Purchased':'Buy',()=>{say(PlazaServices.buy(owner,item.id,mode,Wardrobe.access())?'Added to your wardrobe.':'Purchase unavailable.');render();},r,owned||Economy.data.coins<item.price);}
   element('h2','Your wardrobe');const items=Object.values(PlazaServices.closet(owner));if(!items.length)element('p','No boutique purchases yet.');for(const item of items){const r=row(item.name,'Owned · change any time');button('Wear',async()=>{await updateLook(mode==='illustrated'?{outfit:item.style,outfitColor:item.hex}:{clothes:item.style,customCloth:item.hex});render();},r);}
  }else if(config.art==='guild'){
   element('h2','Daily commission board');for(const task of PlazaServices.offers()){const entry=PlazaServices.board()[task.id],progress=PlazaServices.progress(task.id);const labels={fruit:'Collect village fruits',visit:'Visit Deep Woods',water:'Water garden plants',discovery:'Make woodland discoveries',gardenHarvest:'Harvest garden crops'};const r=row(task.title,`${labels[task.key]} · ${Math.min(progress,task.target)}/${task.target} · ${task.reward} coins`);button(entry?.claimed?'Reward claimed':entry?'Claim reward':'Accept commission',()=>{say((entry?PlazaServices.claim(task.id):PlazaServices.accept(task.id))?(entry?'Reward collected!':'Commission accepted!'):'Commission not ready.');render();},r,!!entry&&(entry.claimed||progress<task.target));}
  }else{
   element('h2','Salon services');const styles=mode==='illustrated'?['wind','bloom','short','swept','braided','undercut','tousled','mullet','cascade','ponytails','crown','none']:hair;const r=row('Haircut & botanical dye','30 coins · applied to your active character');const sel=element('select','',r);sel.setAttribute('aria-label','Hairstyle');for(const style of styles){const o=element('option',style,sel);o.value=style;}sel.value=mode==='illustrated'?state.illustratedAppearance.hair:state.hair;const dye=element('input','',r);dye.type='color';dye.setAttribute('aria-label','Hair color');dye.value=mode==='illustrated'&&/^#[0-9a-f]{6}$/i.test(state.illustratedAppearance.hairColor)?state.illustratedAppearance.hairColor:state.customHair||'#8c6651';button('Apply haircut & dye',async()=>{await updateLook(mode==='illustrated'?{hair:sel.value,hairColor:dye.value}:{hair:sel.value,customHair:dye.value,frontHair:'Matching style',backHair:'Matching style'},30);render();},r,Economy.data.coins<30);
  }
 }
 function interact(){if(!near()){say('Walk closer to the counter.');return;}open=true;held.clear();render();}
 action.onclick=interact;window.addEventListener('keydown',e=>{if(['INPUT','SELECT','BUTTON'].includes(e.target.tagName)&&e.key!=='Escape')return;const d=dirs[e.key]||dirs[e.key.toLowerCase()];if(d){e.preventDefault();held.add(d);}if(e.key.toLowerCase()==='e'&&!e.repeat)interact();});window.addEventListener('keyup',e=>held.delete(dirs[e.key]||dirs[e.key.toLowerCase()]));window.addEventListener('blur',()=>held.clear());document.querySelectorAll('[data-dir]').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held.add(b.dataset.dir);};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>held.delete(b.dataset.dir);});
 function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;const dx=Number(held.has('right'))-Number(held.has('left')),dy=Number(held.has('down'))-Number(held.has('up')),speed=135*dt/(Math.hypot(dx,dy)||1),px=player.x,py=player.y;if(!blocked(px+dx*speed,py))player.x+=dx*speed;if(!blocked(player.x,py+dy*speed))player.y+=dy*speed;PixelActors.track(player,px,py);g.clearRect(0,0,800,680);if(art.complete&&art.naturalWidth){g.imageSmoothingEnabled=false;g.drawImage(art,0,0);}PixelActors.draw(g,sheet,player,now,52,70);action.textContent=near()?'Browse services · E':'Approach the counter';if(open&&!near()){open=false;render();}if(shownDay!==Nature.civilDay()){shownDay=Nature.civilDay();render();}requestAnimationFrame(frame);}
 render();requestAnimationFrame(frame);
})();
