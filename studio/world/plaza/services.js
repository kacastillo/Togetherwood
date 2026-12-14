// All purchases and commissions use the shared world save and local calendar.
const PlazaServices = (() => {
  const data = Nature.data.plaza ||= { wardrobes: {}, commissions: {}, looks: {} };
  data.wardrobes ||= {}; data.commissions ||= {}; data.looks ||= {};
  const colors = [['Moss','#788c60'],['Rose','#b77f85'],['Honey','#c6a05d'],['Lake','#7a9ba4'],['Lavender','#9d8bb5'],['Fern','#54786b'],['Oat','#c8b697']];
  const illustrated = ['fern','dew'];
  const classic = ['Cardigan','Overalls','Garden dress','Explorer','Woodland cloak','Linen tunic','Work apron','Cottage pinafore','Traveler coat','Ribbon cardigan','Scholar uniform','Mushroom poncho'];
  const names = {fern:'Ferntrail mantle',dew:'Dewthread tunic'};
  const mod = (n,m) => ((n%m)+m)%m;
  function stock(day=Nature.civilDay(), mode='classic', rank=Wardrobe.access()) {
    const styles = mode==='illustrated'?illustrated:[...Wardrobe.starters,...classic.filter(x=>Wardrobe.required(x)<=rank)];
    // Rotate through all style/dye combinations; four adjacent items never repeat next day.
    const all=colors.flatMap(([color,hex])=>styles.map(style=>({id:`${mode}:${style}:${hex}`,style,color,hex,name:`${color} ${names[style]||style}`,price:mode==='illustrated'?55:Wardrobe.required(style)>2?85:45})));
    return Array.from({length:4},(_,i)=>all[mod(day*4+i,all.length)]);
  }
  function closet(owner){return data.wardrobes[owner]||{};}
  function allowed(){return !Developer.active;}
  function buy(owner,id,mode,rank){const item=stock(Nature.civilDay(),mode,rank).find(x=>x.id===id);if(!allowed()||!item||Object.hasOwn(closet(owner),id)||Economy.data.coins<item.price)return false;Economy.data.coins-=item.price;(data.wardrobes[owner]||={})[id]=item;Nature.save();return true;}
  const commissions=[{id:'fruit',title:'Forager’s basket',key:'fruit',target:3,reward:40},{id:'visit',title:'Trail patrol',key:'visit',target:1,reward:35},{id:'water',title:'Care for the grove',key:'water',target:2,reward:30},{id:'discovery',title:'Woodland field notes',key:'discovery',target:1,reward:65},{id:'gardenHarvest',title:'Gather garden supplies',key:'gardenHarvest',target:2,reward:40}];
  function offers(day=Nature.civilDay()){return Array.from({length:3},(_,i)=>commissions[mod(day+i,commissions.length)]);}
  function board(){const day=Nature.civilDay();if(data.commissions.day!==day)data.commissions={day,entries:{}};return data.commissions.entries;}
  function accept(id){const task=offers().find(x=>x.id===id),entries=board();if(!allowed()||!task||entries[id])return false;entries[id]={baseline:Journal.day()[task.key]||0,claimed:false};Nature.save();return true;}
  function progress(id){const task=offers().find(x=>x.id===id),entry=board()[id];return task&&entry?Math.max(0,(Journal.day()[task.key]||0)-entry.baseline):0;}
  function claim(id){const task=offers().find(x=>x.id===id),entry=board()[id];if(!allowed()||!task||!entry||entry.claimed||progress(id)<task.target)return false;entry.claimed=true;Economy.data.coins+=task.reward;Nature.save();return true;}
  function charge(price){if(!allowed()||!Number.isSafeInteger(price)||price<1||Economy.data.coins<price)return false;Economy.data.coins-=price;Nature.save();return true;}
  return {data,stock,closet,buy,offers,board,accept,progress,claim,charge};
})();
