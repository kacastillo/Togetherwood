const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'../studio/world'), code=fs.readFileSync(path.join(root,'hannah-forest/forest.js'),'utf8');
const noop=()=>{};
async function test(area){
 const layout=JSON.parse(fs.readFileSync(path.join(root,area,'layout.json')));
 const ctx=new Proxy({createPattern:()=>null},{get:(o,k)=>o[k]||noop});
 const el=()=>({getContext:()=>ctx,replaceChildren:noop,addEventListener:noop,append:noop});
 const elems={};const get=id=>elems[id]||=el();
 const c={document:{body:{dataset:area==='ancient-oak'?{area:'oak'}:{}},createElement:el,querySelectorAll:()=>[],querySelector:()=>null},
 window:{addEventListener:noop},location:{hostname:'localhost',search:''},URLSearchParams,Story:{data:{finished:true}},Hannah:{unlocked:()=>true},Nature:{data:{bag:{}}},PixelActors:{sheet:()=>({})},state:{},$ : get,fetch:async()=>({json:async()=>layout}), Image:class{width=128;height=128;set src(v){queueMicrotask(()=>this.onload())}},setTimeout:()=>1,clearTimeout:noop,requestAnimationFrame:noop,console};
 await vm.runInNewContext(code,c);
 const g=c.window.forestGeometry;assert(g);assert(!g.blocked(g.player.x,g.player.y),area+' spawn blocked');
 // Flood fill from spawn at 4px resolution. Reach within interaction radius of every target.
 const step=4, cols=Math.ceil(g.W/step),rows=Math.ceil(g.H/step),seen=new Set(),todo=[];
 const start=[Math.round(g.player.x/step),Math.round(g.player.y/step)];todo.push(start);seen.add(start.join(','));
 for(let j=0;j<todo.length;j++){const [x,y]=todo[j];for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+a,yy=y+b,k=xx+','+yy;if(xx<0||yy<0||xx>=cols||yy>=rows||seen.has(k)||g.blocked(xx*step,yy*step))continue;seen.add(k);todo.push([xx,yy]);}}
 for(const t of g.targets){assert(todo.some(([x,y])=>Math.hypot(x*step-t.x,y*step-t.y)<30),area+' unreachable: '+t.label);}
 console.log(area+': spawn, '+g.targets.length+' interactive targets and '+todo.length+' walkable samples reachable');
}
(async()=>{await test('hannah-forest');await test('ancient-oak')})().catch(e=>{console.error(e);process.exitCode=1});
