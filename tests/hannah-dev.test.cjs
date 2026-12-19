const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve('studio/world');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const noop=()=>{};
async function scene(area,demo=true,broken=false){
 const wet=area==='swamp', oak=area==='ancient-oak';
 const code=read(wet?'swamp/swamp.js':'hannah-forest/forest.js');
 const layout=wet?null:JSON.parse(read(area+'/layout.json'));
 const draws=[],frames=[],errors=[],redirects=[];
 const ctx=new Proxy({createPattern:()=>null,drawImage(...args){draws.push(args);assert(args[0],'missing draw image');}}, {get:(o,k)=>o[k]||noop});
 const el=()=>({getContext:()=>ctx,replaceChildren:noop,addEventListener:noop,append:noop});
 const elems={};const get=id=>elems[id]||=el();
 const c={document:{body:{dataset:oak?{area:'oak'}:{}},createElement:el,getElementById:get,querySelectorAll:()=>[],querySelector:()=>null},
 window:{addEventListener:noop},location:{hostname:'localhost',search:'',replace:url=>redirects.push(url)},URLSearchParams,Story:{data:{finished:demo&&wet}},Hannah:{unlocked:()=>demo},Nature:{demo,data:{bag:{}},save:noop},PixelActors:{sheet:()=>({}),track:noop,draw:noop},state:{},$ : get,
 fetch:async()=>broken?{ok:false,status:404}:{ok:true,json:async()=>layout},Image:class{width=128;height=128;set src(v){queueMicrotask(()=>this.onload())}},EnvironmentArt:{load:async()=>{},style:'woodland',pattern:()=>null,replace:noop,fitted:noop},setTimeout:()=>1,clearTimeout:noop,requestAnimationFrame:f=>frames.push(f),innerWidth:1200,innerHeight:800,console:{error:(...a)=>errors.push(a),log:noop}};
 await vm.runInNewContext(code,c);
 if(!demo){assert.equal(redirects.length,1);return;}
 if(broken){assert.equal(errors.length,1);assert.match(get('notice').textContent,/could not load/i);return;}
 assert.equal(errors.length,0,JSON.stringify(errors)); assert.equal(redirects.length,0);
 const geo=c.window[wet?'swampGeometry':'forestGeometry'];assert(geo,area+' missing geometry');assert(!geo.blocked(geo.player.x,geo.player.y),'blocked spawn');
 assert(frames.length,area+' no animation frame');
 frames.shift()(100);assert(draws.length,area+' nothing drawn');assert(frames.length,'render loop stopped');
 console.log(area+': initialization and first render frame passed (mock canvas)');
}
function menu(){
 const buttons=[],session=[],children={};
 function el(tag){const o={tag,style:{},append(c){if(c.tag==='button')buttons.push(c);},querySelector:k=>children[k]||=el('query'),showModal:noop};return o;}
 const context={Developer:{enabled:true,active:false},Nature:{demo:false},DailyWoods:{destinations:[{name:'Test'}],current:()=>({index:0})},URL,location:{pathname:'/world/'},sessionStorage:{setItem:(k,v)=>session.push([k,v]),removeItem:noop},document:{currentScript:{src:'http://localhost:5173/world/developer-menu.js?v=hannah-dev-3'},querySelector:()=>null,createElement:el,body:el('body')}};
 vm.runInNewContext(read('developer-menu.js'),context);
 for(const [name,url] of [['Hannah’s Forest','hannah-forest/'],['Ancient Oak Grove','ancient-oak/']]){
  const b=buttons.find(b=>b.textContent===name);assert(b,'Missing '+name);b.onclick();assert.equal(context.location.href,'http://localhost:5173/world/'+url);
 }
 assert.deepEqual(session.map(x=>x.join('=')),['togetherwood.demo=1','togetherwood.demo=1']);console.log('Dev menu links and demo session flag passed');
}
(async()=>{menu();for(const area of ['swamp','hannah-forest','ancient-oak'])await scene(area);await scene('hannah-forest',false);await scene('ancient-oak',false);await scene('hannah-forest',true,true);console.log('Normal gate and map failure message passed');})().catch(e=>{console.error(e);process.exitCode=1});
