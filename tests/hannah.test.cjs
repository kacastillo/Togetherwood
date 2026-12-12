const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const root=path.join(__dirname,'../studio/world');
const context=vm.createContext({localStorage:{getItem:()=>null,setItem:()=>{}},location:{hostname:'localhost',search:''},URLSearchParams,console});
for(const file of ['developer.js','nature.js','journal.js','economy.js','story.js','community.js','climate.js','gardening.js','errands.js','neighbors.js','hannah.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
vm.runInContext(`
if(Hannah.claim())throw Error('Tutorial guard');
Story.data.finished=true;
if(Hannah.claim())throw Error('Sample guard');
Nature.data.bag['Waxroot Field Sample']=1;
Nature.data.bag['Quietflower Field Sample']=1;
Developer.active=true;
if(Hannah.claim())throw Error('Preview guard');
Developer.active=false;
if(!Hannah.claim() || Hannah.claim())throw Error('Reward guard');
if(Nature.data.bag['Bloom Boost']!==2 || Nature.data.bag['Waxroot Field Sample']!==1 || Nature.data.bag['Quietflower Field Sample']!==1)throw Error('Inventory');
`,context);
console.log('PASS: tutorial, prerequisites, preview, one-time reward, sample retention');
vm.runInContext(`
if(Hannah.brew('sprout'))throw Error('Missing ingredients guard');
Nature.data.bag.Mint=1;Nature.data.bag['Fern Frond']=1;
Climate.preview(600,'Snow');if(Hannah.brew('sprout'))throw Error('Weather preview guard');Climate.preview('live','live');
Developer.active=true;if(Hannah.brew('sprout'))throw Error('Dev guard');Developer.active=false;
if(!Hannah.brew('sprout') || Hannah.brew('sprout'))throw Error('Recipe stock guard');
if(Nature.data.bag['Sprout Mix']!==2 || Nature.data.bag.Mint!==0 || Nature.data.bag['Fern Frond']!==0)throw Error('Recipe inventory');
Nature.data.bag.Honey=1;Nature.data.bag.Lavender=1;
if(!Hannah.brew('bloom')||Nature.data.bag['Bloom Boost']!==4)throw Error('Bloom recipe');
Nature.data.bag.Beeswax=1;Nature.data.bag['Blossom Flower']=1;Nature.data.bag['Whisper Petal']=1;
if(!Hannah.brew('stardust')||Nature.data.bag['Stardust Compost']!==1)throw Error('Stardust recipe');
if(Hannah.brew('constructor')||Hannah.brew('invalid'))throw Error('Invalid recipe guard');
if(Nature.data.bag['Waxroot Field Sample']!==1||Nature.data.bag['Quietflower Field Sample']!==1)throw Error('Samples consumed');
`,context);
console.log('PASS: all three recipes, inventory costs, invalid recipes, preview isolation');
vm.runInContext(`
if(Hannah.unlocked())throw Error('Gate should start locked');
for(const q of Hannah.entryTasks){for(const [n,c] of Object.entries(q.items))Nature.data.bag[n]=c;}
Developer.active=true;if(Hannah.completeEntry('herbs'))throw Error('Gate preview guard');Developer.active=false;
if(!Hannah.completeEntry('herbs')||Hannah.completeEntry('herbs')||Hannah.unlocked())throw Error('First quest');
if(!Hannah.completeEntry('pollinators')||Hannah.unlocked())throw Error('Second quest');
if(!Hannah.completeEntry('fieldwork')||!Hannah.unlocked())throw Error('Third quest');
if(Nature.data.bag.Mint!==1||Nature.data.bag['Waxroot Field Sample']!==1)throw Error('Gate consumed samples');
`,context);
console.log('PASS: Shroomswamp three-quest gate, repeat guard, preview guard, item retention');
