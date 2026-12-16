const {test}=require('node:test'),assert=require('node:assert/strict'),V=require('../studio/world/woodland-valley/layout.js');
test('landmarks and spawn walkable',()=>{assert(V.walkable(V.spawn.x,V.spawn.y));for(const [n,x,y] of V.sites)assert(V.walkable(x,y),n)});
test('ocean and plaza structures blocked',()=>{for(const p of [[0,1200],[617,623],[618,733],[1200,1200],[555,400]])assert(!V.walkable(...p))});
test('mainland landmarks connected',()=>{for(const [n,x,y] of V.sites.filter(s=>s[0]!=='Your home')){const r=V.route(V.spawn,{x,y});assert(r.length,n);assert(r.every(p=>V.walkable(p.x,p.y)),n);assert(Math.hypot(r.at(-1).x-x,r.at(-1).y-y)<7,n)}});
test('home island reachable from boat landing, not by walking on water',()=>{const h=V.sites.find(s=>s[0]==='Your home');assert.equal(V.route(V.spawn,{x:h[1],y:h[2]}).length,0);assert(V.route(V.homeLanding,{x:h[1],y:h[2]}).length);assert(V.route(V.spawn,V.harborLanding).length)});
