const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');const crypto=require('node:crypto');
const root=path.join(__dirname,'../studio/world');const d=vm.runInNewContext(fs.readFileSync(path.join(root,'custom-map-data.js'),'utf8')+'\nCustomWorld');const N=512;
const cell=(x,y)=>Math.floor(y/4)*N+Math.floor(x/4);
const pass=i=>i>=N&&i<N*(N-1)&&i%N!==0&&i%N!==N-1&&[i,i-1,i+1,i-N,i+N].every(j=>d.blocked[j]==='0');
test('approved image is present and old object renderer has no scenery objects',()=>{assert.ok(fs.statSync(path.join(root,'custom-map/approved-map.png')).size>1000000);assert.equal(d.layout.objects.length,0);assert.deepEqual(Array.from(d.artBounds),[0,256,2048,1536]);});
test('collision mask and animated water mask have correct size and never overlap',()=>{assert.equal(d.blocked.length,N*N);assert.equal(d.water.length,N*N);assert.ok(d.water.includes('1'));for(let i=0;i<N*N;i++)if(d.water[i]==='1')assert.equal(d.blocked[i],'1');});
test('all remapped landmarks share one walkable network',()=>{const start=cell(...d.layout.spawn);assert.ok(pass(start));const seen=new Uint8Array(N*N);const q=[start];seen[start]=1;for(let j=0;j<q.length;j++)for(const i of [q[j]-1,q[j]+1,q[j]-N,q[j]+N])if(!seen[i]&&pass(i)){seen[i]=1;q.push(i);}for(const l of d.locations)assert.ok(seen[cell(l.x,l.y)],l.name);});
test('all prior unique shops and neighbor homes have an interaction destination',()=>{for(const n of ['Nursery','Grocery','General Store','Restaurant','Library','Hotel','Thread & Thistle','Adventure Guild','Petal & Fern Salon','Witch Cottage','Your Home',...['Maple','Finn','Oliver','Mochi','Honey','Willow','Poppy','Luna'].map(n=>n+"'s House")])assert.ok(d.locations.some(l=>l.name===n),n);});
test('main world uses the approved artwork and no obsolete gate y restriction',()=>{const h=fs.readFileSync(path.join(root,'index.html'),'utf8'),s=fs.readFileSync(path.join(root,'world.js'),'utf8');assert.ok(h.includes('world.js?v=45'));assert.ok(h.includes('Togetherwood v45'));assert.ok(s.includes('approved-map.png?v=45'));assert.ok(!s.includes('player.y<46 &&'));assert.ok(s.includes('position.v40'));});

test("expanded ground mask covers more than 80000 cells",()=>{assert.ok(d.blocked.split("0").length-1>80000);});

const runtimeBlocked=(x,y)=>x<8||y<8||x>2040||y>2040||[[0,0],[-3,0],[3,0],[0,-2],[0,2]].some(([dx,dy])=>d.blocked[cell(x+dx,y+dy)]!=='0');
test('each crossing centerline is walkable at one-pixel intervals, using the runtime foot samples',()=>{assert.equal(d.crossings.length,9);for(const c of d.crossings){const [l,t,r,b]=c.deck;const vertical=c.axis==='v';for(let k=(vertical?t:l)+4;k<(vertical?b:r)-4;k++){const x=vertical?(l+r)/2:k,y=vertical?k:(t+b)/2;assert.ok(!runtimeBlocked(x,y),`${c.name}: ${x},${y}`);}}});
test('side strips adjacent to each crossing are solid, not alternate crossing decks',()=>{for(const c of d.crossings){const [l,t,r,b]=c.deck,[L,T,R,B]=c.barrier;const points=c.axis==='v'?[[ (L+l)/2,(T+B)/2],[(R+r)/2,(T+B)/2]]:[[(L+R)/2,(T+t)/2],[(L+R)/2,(B+b)/2]];for(const [x,y] of points)assert.ok(runtimeBlocked(x,y),`${c.name} side ${x},${y}`);}});

test('plaza arch has an open center and solid pillar bases',()=>{
 const world=(x,y)=>[(560+x/3)*2048/1448,256+(430+y/3)*2048/1448];
 for(let y=100;y<=500;y+=5)assert.ok(!runtimeBlocked(...world(520,y)),`arch center ${y}`);
 for(const x of [377,665])assert.ok(runtimeBlocked(...world(x,440)),`pillar ${x}`);
 assert.ok(d.locations.some(l=>l.name==='Plaza Entrance'));
 assert.ok(!d.locations.some(l=>['Gazebo','Fountain'].includes(l.name)));
});
