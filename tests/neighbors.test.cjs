const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const root=path.join(__dirname,'../studio/world');
const context=vm.createContext({localStorage:{getItem:()=>null,setItem:()=>{}},location:{hostname:'localhost',search:''},URLSearchParams,console});
for(const file of ['developer.js','nature.js','journal.js','economy.js','story.js','community.js','climate.js','gardening.js','errands.js','neighbors.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
vm.runInContext(`
Story.data.finished=true;
Errands.data.stage='complete';
for(const name of Object.keys(Neighbors.profiles)){
  for(const weather of ['Clear','Snow','Storm'])for(const minute of [360,480,800,1100,1300])if(!Neighbors.destination(name,{weather,minute}))throw Error('Missing destination');
  if(!Neighbors.accept(name))throw Error('Accept '+name);
  const r=Neighbors.data.requests[name];
  for(const [item,n] of Object.entries(r.required))Nature.data.bag[item]=(Nature.data.bag[item]||0)+n;
  const before=Economy.data.coins;
  if(!Neighbors.deliver(name)||Economy.data.coins!==before+r.reward||Neighbors.deliver(name)||Neighbors.accept(name))throw Error('Delivery guard '+name);
}
if(!Community.start('maple')||Community.advance('maple'))throw Error('Wish gate');
Neighbors.data.visits.Maple=2;
if(!Community.advance('maple')||Community.advance('maple'))throw Error('Sample gate');
Nature.data.bag['Waxroot Field Sample']=1;
if(!Community.advance('maple')||Nature.data.bag['Waxroot Field Sample']!==1)throw Error('Sample retained');
Nature.data.bag['Blossom Flower']=2;
if(!Community.advance('maple')||!Community.data.completed.maple||!Community.celebrate('maple')||Community.celebrate('maple'))throw Error('Wish completion');
if(!Community.start('mochi'))throw Error('Mochi start');
Neighbors.data.visits.Mochi=2;Nature.data.bag['Driftseed Field Sample']=1;Nature.data.bag.Honey=2;
for(let i=0;i<3;i++)if(!Community.advance('mochi'))throw Error('Mochi stage '+i);
if(!Community.data.completed.mochi)throw Error('Mochi complete');
Climate.preview(720,'Snow');if(Neighbors.accept('Oliver'))throw Error('Preview guard');
`,context);
console.log('PASS: 120 schedule selections, eight deliveries, same-day reward guards, both wishes, retained samples, celebration guard.');
