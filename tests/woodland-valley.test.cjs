const {test}=require('node:test'),assert=require('node:assert/strict'),V=require('../studio/world/woodland-valley/layout.js');
test('spawn and landmarks walkable',()=>{assert(V.walkable(600,746));for(const [n,x,y] of V.sites)assert(V.walkable(x,y),n);});
test('ocean and central gazebo blocked',()=>{for(const p of [[0,1200],[600,612],[606,703],[1200,1200]])assert(!V.walkable(...p));});
test('all landmarks connected on sampled grid',()=>{let q=[[600,746]],seen=new Set(['600,746']);for(let i=0;i<q.length;i++){let [x,y]=q[i];for(const [dx,dy] of [[4,0],[-4,0],[0,4],[0,-4]]){let a=x+dx,b=y+dy,k=a+','+b;if(!seen.has(k)&&V.walkable(a,b)){seen.add(k);q.push([a,b]);}}}for(const [n,x,y] of V.sites)assert(q.some(([a,b])=>Math.hypot(x-a,y-b)<7),n);});
