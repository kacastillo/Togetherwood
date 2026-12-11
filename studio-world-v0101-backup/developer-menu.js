// Use a fresh page for each test so trial state and preview rewards reset.
(() => {
    if (!Developer.enabled) return;
    const inWoods = location.pathname.includes('/woods/');
    const tools = document.querySelector('.tools');
    const button = document.createElement('button');
    button.textContent = 'Dev';
    tools.append(button);
    const dialog = document.createElement('dialog');
    dialog.id = 'developerDialog';
    dialog.innerHTML = `<h2>Developer testing</h2>
        <p>Preview any destination. Rewards are temporary and never saved.</p>
        <label for="devDestination">Deep Woods destination</label>
        <select id="devDestination"></select>
        <p><button id="devLaunch">Launch preview</button> <button id="devLive">Return to live world</button></p>
        <p><button id="devClimate">Time & weather preview</button></p>
        <form method="dialog"><button>Close</button></form>`;
    document.body.append(dialog);
    const select = dialog.querySelector('select');
    DailyWoods.destinations.forEach((destination, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = destination.name;
        select.append(option);
    });
    select.value = Developer.active ? Developer.index : DailyWoods.current().index;
    button.onclick = () => { window.dispatchEvent(new Event('blur')); dialog.showModal(); };
    dialog.querySelector('#devLaunch').onclick = () => {
        location.href = (inWoods ? './' : 'woods/') + '?preview=' + select.value;
    };
    dialog.querySelector('#devLive').onclick = () => { location.href = inWoods ? '../' : './'; };
    const climate = dialog.querySelector('#devClimate');
    climate.hidden = inWoods;
    climate.onclick = () => { dialog.close(); document.getElementById('clock').click(); };
    if (Developer.active && inWoods) {
        document.getElementById('rotationNote').textContent = 'TEST MODE · temporary rewards';
        const banner = document.createElement('div');
        banner.className = 'devBanner';
        banner.textContent = 'DEVELOPER PREVIEW · progress not saved';
        document.querySelector('.game').append(banner);
        document.querySelector('.home').textContent = '← Leave preview';
    }
})();
