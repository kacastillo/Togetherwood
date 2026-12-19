// Local-only navigation. Full access uses a separate persistent demo save.
(() => {
    if (!Developer.enabled) return;
    const root = new URL('./', document.currentScript.src);
    const village = new URL('./', root).pathname === location.pathname || location.pathname === new URL('index.html', root).pathname;
    const go = (path, demo = Nature.demo) => {
        if (demo) sessionStorage.setItem('togetherwood.demo', '1');
        else sessionStorage.removeItem('togetherwood.demo');
        location.href = new URL(path, root).href;
    };
    const button = document.createElement('button');
    button.textContent = 'Dev';
    const tools = document.querySelector('.tools, .shop-bottom');
    if (tools) tools.append(button);
    else { button.style.cssText = 'position:fixed;bottom:18px;left:18px;z-index:30;padding:10px 18px;background:#fff3dc;color:#594638;border:1px solid #bd9c74;border-radius:12px'; document.body.append(button); }
    const dialog = document.createElement('dialog');
    dialog.id = 'developerDialog';
    dialog.style.cssText = 'width:min(540px,92vw);max-height:85vh;overflow:auto;padding:22px;border:2px solid #bda581;border-radius:18px;background:#fff5e5;color:#594638';
    dialog.innerHTML = `<h2>Developer testing</h2>
        <p>${Nature.demo ? 'Full demo access is active. Progress is saved separately.' : 'Full demo access bypasses Finn’s tutorial and area gates without changing your normal save.'}</p>
        <p><button id="demoToggle">${Nature.demo ? 'Exit demo / Return to normal game' : 'Skip tutorial & unlock demo access'}</button></p>
        <h3>Jump to any area</h3><div id="devRegions" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px"></div>
        <h3>Deep Woods research trails</h3><select id="devDestination" aria-label="Research trail" style="width:100%;padding:8px"></select>
        <p><button id="devLaunch">Play trail in demo</button> <button id="devPreview">Temporary preview</button></p>
        <p><button id="devClimate" ${village ? '' : 'hidden'}>Time & weather preview</button></p>
        <form method="dialog"><button>Close</button></form>`;
    document.body.append(dialog);
    const regions = [['Village','./'],['Thread & Thistle','plaza/?shop=Thread%20%26%20Thistle'],['Adventure Guild','plaza/?shop=Adventure%20Guild'],['Petal & Fern Salon','plaza/?shop=Petal%20%26%20Fern%20Salon'],['Iris · Moonbell Sanctuary','woods/iris/'],['Hannah · Shroomswamp','swamp/'],['Hannah · Hearth & Hollow','shops/?shop=Hearth%20%26%20Hollow'],['Crystal Cavern','cavern/'],['Deep Woods','woods/'],['Player home','interiors/'], ...['Nursery','Grocery','General Store','Restaurant','Library','Hotel'].map(name=>[name,'shops/?shop='+encodeURIComponent(name)])];
    regions.splice(regions.findIndex(r=>r[1]==='swamp/')+1,0,['Hannah’s Forest','hannah-forest/']);
    regions.splice(regions.findIndex(r=>r[1]==='hannah-forest/')+1,0,['Ancient Oak Grove','ancient-oak/']);
    for (const [label,path] of regions) {
        const b=document.createElement('button'); b.textContent=label; b.onclick=()=>go(path,true); dialog.querySelector('#devRegions').append(b);
    }
    const select=dialog.querySelector('select');
    DailyWoods.destinations.forEach((destination,index)=>{const option=document.createElement('option');option.value=index;option.textContent=destination.name;select.append(option);});
    select.value=Developer.active?Developer.index:DailyWoods.current().index;
    button.onclick=()=>{window.dispatchEvent(new Event('blur'));dialog.showModal();};
    dialog.querySelector('#demoToggle').onclick=()=>go('./',!Nature.demo);
    dialog.querySelector('#devLaunch').onclick=()=>go('woods/?trail='+select.value,true);
    dialog.querySelector('#devPreview').onclick=()=>go('woods/?preview='+select.value);
    dialog.querySelector('#devClimate').onclick=()=>{dialog.close();document.getElementById('clock')?.click();};
    if(Nature.demo || Developer.active){const b=document.createElement('div');b.className='devBanner';b.style.cssText='position:fixed;left:50%;bottom:75px;transform:translateX(-50%);background:#fff0bf;color:#634b32;padding:8px 14px;border-radius:10px;font-size:12px;pointer-events:none;z-index:20';b.textContent=Developer.active?'TEMPORARY PREVIEW · progress not saved':'DEMO ACCESS · separate progress';document.body.append(b);}
    if(Developer.active){const note=document.getElementById('rotationNote');if(note)note.textContent='TEST MODE · temporary rewards';}
})();
