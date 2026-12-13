const art=document.querySelector('#art'), animate=document.querySelector('#animate');
let enabled=!matchMedia('(prefers-reduced-motion: reduce)').matches;
try{const saved=localStorage.getItem('togetherwood.home.motion');if(saved!==null)enabled=saved==='true';}catch{}
function update(){animate.checked=enabled;if(enabled)art.play().catch(()=>{});else art.pause();}
animate.onchange=()=>{enabled=animate.checked;try{localStorage.setItem('togetherwood.home.motion',String(enabled));}catch{}update();};
document.querySelector('#settings').onclick=()=>document.querySelector('#prefs').showModal();
const collection=document.querySelector('#charactersDialog');
const key='togetherwood.illustrated.atelier.v1';
const activeKey='togetherwood.illustrated.active.v1';
function readCollection(){try{return JSON.parse(localStorage.getItem(key)||'{}')||{};}catch{return {};}}
function edit(i){location.href='../atelier/?slot='+i;}
function play(i,appearance,portrait){
    if(!portrait){edit(i);return;}
    try{localStorage.setItem(activeKey,JSON.stringify({slot:i,appearance,portrait}));sessionStorage.removeItem('togetherwood.demo');}
    catch{document.querySelector('#characterStatus').textContent='Unable to select this character. Check browser storage.';return;}
    location.href='../world/';
}
function showCharacters(){
    const saved=readCollection(), grid=document.querySelector('#characterSlots');grid.replaceChildren();
    let count=0;
    for(let i=0;i<8;i++){
        const appearance=saved.slots?.[i], portrait=saved.portraits?.[i];if(appearance)count++;
        const card=document.createElement('article');card.className='character-slot';
        const figure=document.createElement('div');figure.className='character-portrait';
        if(appearance&&typeof portrait==='string'&&portrait.startsWith('data:image/png;base64,')){const img=document.createElement('img');img.src=portrait;img.alt='';figure.append(img);}else{figure.textContent=appearance?'✧':'+';}
        const title=document.createElement('strong');title.textContent=appearance?(appearance.name||'Unnamed villager'):'Empty slot '+(i+1);
        const label=document.createElement('small');label.textContent='Slot '+(i+1);
        const actions=document.createElement('div');actions.className='slot-actions';
        const button=document.createElement('button');button.textContent=appearance?'Edit':'Create';button.onclick=()=>edit(i);actions.append(button);
        if(appearance){const start=document.createElement('button');start.textContent='Let’s Start';start.onclick=()=>play(i,appearance,portrait);actions.append(start);}
        card.append(figure,title,label,actions);grid.append(card);
    }
    document.querySelector('#slotCount').textContent=count+' / 8 saved';
    document.querySelector('#characterStatus').textContent='Choose a character to edit or start your adventure.';
    if(!collection.open)collection.showModal();
}
document.querySelector('#characters').onclick=showCharacters;
document.querySelector('#play').onclick=showCharacters;
document.querySelector('#closeCharacters').onclick=()=>collection.close();
const demo=document.querySelector('#demo');demo.hidden=!['localhost','127.0.0.1','[::1]'].includes(location.hostname);
demo.onclick=()=>{sessionStorage.setItem('togetherwood.demo','1');location.href='../world/';};update();
