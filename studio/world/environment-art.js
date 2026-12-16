// Shared PNG artwork for village and interiors. Legacy drawing remains a fallback.
const EnvironmentArt = (() => {
    const designs = {
        woodland: {label:'Woodland Classic', trees:['oak','oak','autumn','blossom','pine','pine2','whiteblossom'], ground:'v24-meadow', road:'stone'},
        storybook: {label:'Storybook Village', trees:['oak','oak','autumn','blossom','pine','pine2','whiteblossom'], ground:'v24-meadow', road:'stone-warm'},
        rustic: {label:'Rustic Homestead', trees:['oak','oak','autumn','blossom','pine','pine2','whiteblossom'], ground:'v24-meadow', road:'dirt'},
        legacy: {label:'Original village'}
    };
    let stored; try {stored=sessionStorage.getItem('togetherwood.environment.style');}catch{}
    const requested=new URLSearchParams(location.search).get('art') || stored;
    const exterior=/\/world\/(?:index\.html|woods\/.*|swamp\/.*)?$/.test(location.pathname);
    const style=exterior&&requested==='legacy'?'woodland':Object.hasOwn(designs,requested)?requested:'woodland';
    try {sessionStorage.setItem('togetherwood.environment.style',style);}catch{}
    const assetBase=new URL('assets/environment/',document.currentScript.src);
    const config=designs[style], images={};
    const names=['v26-water','v24-meadow','v24-trail','v24-paving','v24-water','v20-water','v22-grass-soft','v22-grass','plaza-tailor','plaza-guild','plaza-salon','dark-oak','dark-pine','dark-pine2','dark-smalloak','cottage-maple','cottage-oliver','cottage-mochi','cottage-finn','cottage-honey','cottage-willow','cottage-poppy','cottage-luna','oak','blossom','autumn','whiteblossom','pine','pine2','smalloak','cottage','barn','shop','greenhouse','bench','lamp','barrel','crate','bush','rock','stump','fence','grass','grass-soft','dirt','stone','stone-warm','hotel','restaurant','grocery','general-store','sofa','armchair','reception','luggage','produce','pantry','bakery','fridge','dining','oven','cafe','bed','timber-floor','wall-timber','floor-stone','floor-wood','rug-red','rug-green','nightstand','bookshelf','houseplant','window','picture','flowerpot'];
    async function load(){if(style==='legacy')return;await Promise.all(names.map(name=>new Promise(resolve=>{const img=new Image();img.onload=()=>{images[name]=img;resolve();};img.onerror=()=>resolve();img.src=new URL(name+'.png',assetBase).href;})));}
    function replace(canvas,name){const img=images[name];if(!img)return false;const g=canvas.getContext('2d');const scale=Math.min((canvas.width-2)/img.width,(canvas.height-5)/img.height);const w=Math.max(1,Math.round(img.width*scale)),h=Math.max(1,Math.round(img.height*scale));g.clearRect(0,0,canvas.width,canvas.height);g.imageSmoothingEnabled=false;g.drawImage(img,Math.round((canvas.width-w)/2),canvas.height-h-4,w,h);return true;}
    function pattern(g,name){return images[name]?g.createPattern(images[name],'repeat'):null;}
    function fence(g,x,y,w){const img=images.fence;if(!img)return false;g.save();g.imageSmoothingEnabled=false;const count=Math.max(1,Math.round(w/24));for(let i=0;i<count;i++){const a=Math.round(i*w/count),b=Math.round((i+1)*w/count);g.drawImage(img,x+a,y,b-a,12);}g.restore();return true;}
    // Draw inside the original collision footprint; repeat wide shelving modules.
    function fitted(g,name,x,y,w,h,repeat=false){const img=images[name];if(!img)return false;g.save();g.imageSmoothingEnabled=false;const count=repeat?Math.max(1,Math.round(w/(h*img.width/img.height))):1;for(let i=0;i<count;i++){const cell=w/count,scale=Math.min(cell/img.width,h/img.height),dw=Math.round(img.width*scale),dh=Math.round(img.height*scale);g.drawImage(img,Math.round(x+i*cell+(cell-dw)/2),Math.round(y+h-dh),dw,dh);}g.restore();return true;}
    function controls(){const select=document.getElementById('worldArt');if(!select)return;for(const [id,d] of Object.entries(designs)){if(exterior&&id==='legacy')continue;const option=document.createElement('option');option.value=id;option.textContent=d.label;select.append(option);}select.value=style;select.addEventListener('change',()=>{try{sessionStorage.setItem('togetherwood.environment.style',select.value);}catch{}const url=new URL(location.href);url.searchParams.set('art',select.value);location.assign(url.href);});}
    return {style,config,load,replace,pattern,fence,fitted,controls};
})();
