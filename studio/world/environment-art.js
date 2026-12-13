// Village-only PNG artwork. Legacy drawing remains a fallback.
const EnvironmentArt = (() => {
    const designs = {
        woodland: {label:'Woodland Classic', trees:['oak','oak','autumn','blossom','pine','pine2','whiteblossom'], ground:'grass-soft', road:'stone'},
        storybook: {label:'Storybook Village', trees:['oak','whiteblossom','blossom','blossom','pine2','oak','whiteblossom'], ground:'grass', road:'stone-warm'},
        rustic: {label:'Rustic Homestead', trees:['oak','oak','autumn','autumn','pine','pine2','oak'], ground:'grass-soft', road:'dirt'},
        legacy: {label:'Original village'}
    };
    let stored; try {stored=sessionStorage.getItem('togetherwood.environment.style');}catch{}
    const requested=new URLSearchParams(location.search).get('art') || stored;
    const style=Object.hasOwn(designs,requested)?requested:'woodland';
    const config=designs[style], images={};
    const names=['oak','blossom','autumn','whiteblossom','pine','pine2','smalloak','cottage','barn','shop','greenhouse','bench','lamp','barrel','crate','bush','rock','stump','fence','grass','grass-soft','dirt','stone','stone-warm'];
    async function load(){if(style==='legacy')return;await Promise.all(names.map(name=>new Promise(resolve=>{const img=new Image();img.onload=()=>{images[name]=img;resolve();};img.onerror=()=>resolve();img.src='assets/environment/'+name+'.png';})));}
    function replace(canvas,name){const img=images[name];if(!img)return;const g=canvas.getContext('2d');const scale=Math.min((canvas.width-2)/img.width,(canvas.height-5)/img.height);const w=Math.max(1,Math.round(img.width*scale)),h=Math.max(1,Math.round(img.height*scale));g.clearRect(0,0,canvas.width,canvas.height);g.imageSmoothingEnabled=false;g.drawImage(img,Math.round((canvas.width-w)/2),canvas.height-h-4,w,h);}
    function pattern(g,name){return images[name]?g.createPattern(images[name],'repeat'):null;}
    function fence(g,x,y,w){const img=images.fence;if(!img)return false;g.save();g.imageSmoothingEnabled=false;const count=Math.max(1,Math.round(w/24));for(let i=0;i<count;i++){const a=Math.round(i*w/count),b=Math.round((i+1)*w/count);g.drawImage(img,x+a,y,b-a,12);}g.restore();return true;}
    function controls(){const select=document.getElementById('worldArt');if(!select)return;for(const [id,d] of Object.entries(designs)){const option=document.createElement('option');option.value=id;option.textContent=d.label;select.append(option);}select.value=style;select.addEventListener('change',()=>{try{sessionStorage.setItem('togetherwood.environment.style',select.value);}catch{}const url=new URL(location.href);url.searchParams.set('art',select.value);location.assign(url.href);});}
    return {style,config,load,replace,pattern,fence,controls};
})();
