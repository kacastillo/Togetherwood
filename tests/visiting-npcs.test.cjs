const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const world=path.join(__dirname,'../studio/world');
let day=120,minute=600,weather='Clear',preview=false,saves=0;
const context=vm.createContext({
  Nature:{data:{bag:{}},civilDay:()=>day,save:()=>saves++},
  Climate:{current:()=>({minute,weather}),isPreview:()=>preview},
  Story:{data:{finished:true}},
  Developer:{active:false},
  Economy:{data:{coins:1000}},
  Image:class{},
  PixelActors:{sheet:p=>p},
  defaults:{},
  normalizeAtelierProfile:p=>p
});
vm.runInContext(fs.readFileSync(path.join(world,'visiting-npcs.js'),'utf8')+'\nthis.guests=VillageGuests;',context);
const g=context.guests;

assert.equal(g.schedule(120,600,'Clear').length,1);
assert.equal(g.schedule(121,600,'Clear')[0].role,'Fruit Merchant');
assert.equal(g.schedule(122,600,'Clear')[0].role,'Story Collector');
assert.equal(g.schedule(123,600,'Clear')[0].role,'Curio Merchant');
assert.equal(g.schedule(120,600,'Storm').length,0);
assert.equal(g.schedule(120,1300,'Clear').length,0);

let merchant=g.schedule(120,600,'Clear')[0];
let [item,price]=merchant.goods[0];
assert.equal(g.buy(merchant.name,item),true);
assert.equal(context.Economy.data.coins,1000-price);
assert.equal(g.buy(merchant.name,item),true);
assert.equal(g.buy(merchant.name,item),false);
assert.equal(context.Nature.data.bag[item],2);
assert.equal(saves,2);
preview=true;
assert.equal(g.buy(merchant.name,merchant.goods[1][0]),false);
preview=false;

// story collector reward, once per day
context.Economy.data.coins=1000;
day=122; minute=800;
assert.equal(g.current()[0].role,'Story Collector');
assert.equal(g.shareStory('Quill'),true);
assert.equal(context.Nature.data.bag['Story Page'],1);
assert.equal(g.shareStory('Quill'),false);

let actors=[];
const locations=['Town Plaza','Hotel','Campground','Garden'].map((name,i)=>({name,x:200+i*200,y:200}));
g.sync(actors,locations,()=>false,{x:0,y:0});
assert.equal(actors.length,1);
minute=1000; g.sync(actors,locations,()=>false,{x:0,y:0});
assert.equal(actors[0].guest.destination,'Town Plaza');
minute=1100; g.sync(actors,locations,()=>false,{x:0,y:0});
assert.equal(actors[0].guest.destination,'Campground');
minute=1300; g.sync(actors,locations,()=>false,{x:0,y:0});
assert.equal(actors.length,0);

for(const n of ['Maple','Oliver','Mochi','Honey','Willow','Poppy','Luna']){
  const s=g.residentSheet(n,{});
  const png=fs.readFileSync(path.join(world,s.src));
  assert.equal(png.readUInt32BE(16),144);
  assert.equal(png.readUInt32BE(20),256);
}
console.log('PASS: specialty visitor rotation, merchant stock, story rewards, spawn/despawn, and sprite dimensions.');
