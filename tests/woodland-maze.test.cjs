// Geometry regression test for the actual maze generator and movement rules.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const src = fs.readFileSync('studio/world/woods/woods.js','utf8');
const layouts = fs.readFileSync('studio/world/woods/layouts.js','utf8');
const extract = (start,end) => src.slice(src.indexOf(start),src.indexOf(end,src.indexOf(start)));
const program = layouts + '\n' + `
let seed=1,hedges=[],mazePaths=[],objects=[],layout,obstacles=[],trial=null, W=760,H=580;
const player={x:380,y:500};
const isChest=o=>o.id==='chest'||o.id==='token';
` + extract('    function rand(){','    function rect(') + extract('    function makeMaze(){','    function hedge(') + extract('    function blocked(','    let timer;') + `
function check(index,day){
    layout=WoodsLayouts.layouts[index];seed=day+index*7919;hedges=[];mazePaths=[];
    objects=[{id:'chest'},{id:'exit',x:380,y:530}];
    if(index===12)objects.push({id:'token'});
    makeMaze();
    const q=[[380,500]], seen=new Set(['380,500']);
    for(let i=0;i<q.length;i++){
        const [x,y]=q[i];
        for(const [dx,dy] of [[4,0],[-4,0],[0,4],[0,-4]]){
            const a=x+dx,b=y+dy,k=a+','+b;
            if(!seen.has(k)&&!blocked(a,b)){seen.add(k);q.push([a,b]);}
        }
    }
    return objects.every(o=>q.some(([x,y])=>Math.hypot(x-o.x,y-o.y)<28));
}
check`;
const check = vm.runInNewContext(program);
for(const index of [6,12])for(let day=22000;day<22040;day++)assert.equal(check(index,day),true,`Unreachable treasure or exit: ${index}, ${day}`);
console.log('Passed: treasure and exit reachable in 80 seeded maze layouts.');
