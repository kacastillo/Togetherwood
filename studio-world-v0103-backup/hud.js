// Preserve existing button listeners by moving rather than recreating controls.
(() => {
    const get = id => document.getElementById(id);
    const dock = document.querySelector('.journal-dock');
    const tools = document.querySelector('.tools');
    const nav = document.querySelector('.navigation');
    function button(text, action) { const b=document.createElement('button'); b.textContent=text; b.onclick=action; return b; }
    if(dock){
        dock.style.setProperty('left', '14px', 'important');
        dock.style.setProperty('right', 'auto', 'important');
        dock.append(get('bag'),get('mapButton'));
        const toggle=button('☰ Menu',()=>{dock.classList.toggle('collapsed');localStorage.setItem('tw.sidebar.closed',dock.classList.contains('collapsed'));});
        dock.prepend(toggle);
        dock.classList.toggle('collapsed',localStorage.getItem('tw.sidebar.closed')==='true');
    }
    const miniToggle=button('−',()=>{
        const closed=nav.classList.toggle('minimized');miniToggle.textContent=closed?'+':'−';
        localStorage.setItem('tw.minimap.closed',closed);
    });
    miniToggle.className='miniToggle';miniToggle.setAttribute('aria-label','Toggle minimap');nav.prepend(miniToggle);
    if(localStorage.getItem('tw.minimap.closed')==='true'){nav.classList.add('minimized');miniToggle.textContent='+';}
    const dialog=document.createElement('dialog');dialog.innerHTML='<h2>Tools</h2><div id="toolList"></div><form method="dialog"><button>Close</button></form>';document.body.append(dialog);
    function renderTools(){
        const list=get('toolList');list.replaceChildren();
        for(const name of Story.tools){
            const owned=Story.data.tools.includes(name);
            const b=button(name+(owned?(Story.data.equipped===name?' · Equipped':' · Equip'):' · Locked'),()=>{Story.data.equipped=Story.data.equipped===name?'':name;Nature.save();renderTools();});
            b.disabled=!owned;list.append(b);
        }
    }
    tools.prepend(button('Tools',()=>{window.dispatchEvent(new Event('blur'));renderTools();dialog.showModal();}));
    const stars=document.createElement('small');stars.id='storyStars';get('playerName').after(stars);
    function rank(){const r=Story.rank();stars.textContent='★'.repeat(r.stars)+'☆'.repeat(5-r.stars)+' · '+['','Newcomer','Resident','Explorer','Guardian','Keeper'][r.stars];}
    rank();setInterval(rank,3000);
    if(Developer.enabled){const dev=get('developerDialog');const replay=button('Replay introduction',()=>{if(!confirm('Replay the tour? Your items, coins and tools will be kept.'))return;Object.assign(Story.data,{step:0,met:false,finished:false});Nature.save();location.reload();});dev.append(replay);}
})();
