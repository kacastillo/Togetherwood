// Shop counter interface; furnished walkable interiors will use these same APIs.
(() => {
    const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
    const balance=el('small');balance.id='coinBalance';document.querySelector('.identity > div:last-child')?.append(balance);
    function update(){balance.textContent='◉ '+Economy.data.coins+' coins';}
    update();setInterval(update,250);
    const dialog=el('dialog');dialog.className='journal-dialog shop-dialog';
    const title=el('h2'),subtitle=el('p'),content=el('div'),status=el('p');status.setAttribute('role','status');
    const form=el('form');form.method='dialog';form.append(el('button','Leave shop'));
    dialog.append(title,subtitle,content,status,form);document.body.append(dialog);
    let shop, mode;
    function row(name,detail,actions){const r=el('div');r.className='journal-item';const d=el('div');d.append(el('strong',name),el('small',detail));r.append(d,...actions);content.append(r);}
    function action(text,fn,disabled=false){const b=el('button',text);b.disabled=disabled;b.type='button';b.onclick=()=>{status.textContent=fn()?'Transaction complete.':'Unable to complete transaction.';render();};return b;}
    function render(){
        update();title.textContent=shop;subtitle.textContent='◉ '+Economy.data.coins+' coins available';content.replaceChildren();
        if(Economy.shops[shop]) {
        if(mode!=='services'){
        content.append(el('h3','Today’s merchandise'));
        for(const [name,price] of Economy.stock(shop))row(name,price+' coins',[action('Buy',()=>Economy.buy(shop,name),Economy.data.coins<price)]);
        }
        content.append(el('h3','Sell from your bag'));
        const items=Journal.inventory().filter(([name])=>Economy.price(name)&&Economy.shops[shop].accepts.includes(Economy.type(name)));
        if(!items.length)content.append(el('p','No eligible items to sell here.'));
        for(const [name,count] of items)row(name,'× '+count+' · '+Economy.price(name)+' coins each',[action('Sell 1',()=>Economy.sell(shop,name)),action('Sell all',()=>Economy.sell(shop,name,count))]);
        }
        const exchange=Economy.exchanges[shop];
        if(exchange){const [currency,offers]=exchange;content.append(el('h3','Reward exchange'));content.append(el('p',currency+' available: '+(Nature.data.bag[currency]||0)));for(const [name,cost] of offers)row(name,cost+' '+currency,[action('Redeem',()=>Economy.redeem(shop,name),(Nature.data.bag[currency]||0)<cost)]);}
    }
    window.addEventListener('togetherwood-shop',event=>{shop=typeof event.detail==='string'?event.detail:event.detail.shop;mode=typeof event.detail==='object'?event.detail.mode:'';if(!Object.hasOwn(Economy.shops,shop)&&!Object.hasOwn(Economy.exchanges,shop))return;status.textContent='';render();if(!dialog.open)dialog.showModal();});
})();
