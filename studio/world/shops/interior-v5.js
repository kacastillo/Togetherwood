// Layered PNG rooms. No procedural furniture in the reconstructed mode.
const InteriorV5=(()=>{
 const images=new Map(); const base=new URL('../assets/',document.currentScript.src);
 async function load(shop){const room=InteriorV5Data[shop]; if(!room)return false;
 const names=[room.background,...new Set(room.objects.map(o=>o.asset))];
 await Promise.all(names.map(async name=>{for(const folder of ['interior-v5/','environment/']){const img=new Image();const ok=await new Promise(resolve=>{img.onload=()=>resolve(true);img.onerror=()=>resolve(false);img.src=new URL(folder+name+'.png',base).href;});if(ok){images.set(name,img);break;}}}));
 return names.every(n=>images.has(n));}
 function ground(g,shop){g.imageSmoothingEnabled=false;g.drawImage(images.get(InteriorV5Data[shop].background),0,0);}
 function objects(g,shop,actorDepth,front){for(const o of InteriorV5Data[shop].objects.slice().sort((a,b)=>a.depth-b.depth)){if((o.depth>actorDepth)!==front)continue;g.drawImage(images.get(o.asset),o.x,o.y,o.w,o.h);}}
 return {load,ground,objects};
})();
