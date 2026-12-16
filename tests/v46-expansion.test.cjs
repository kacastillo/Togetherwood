const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=path.join(__dirname,'../studio/world');
const plaza=require('../studio/world/expanded-plaza.js');
const motion=require('../studio/world/world-motion.js');
test('expanded plaza approaches reachable from spawn with foot collision',()=>{
    const start=[705,775],queue=[start],seen=new Set([start.join(',')]);
    assert.equal(plaza.blocked(...start),false);
    for(let i=0;i<queue.length;i++)for(const [dx,dy] of [[4,0],[-4,0],[0,4],[0,-4]]){
        const [x,y]=[queue[i][0]+dx,queue[i][1]+dy],key=[x,y].join(',');
        if(!seen.has(key)&&!plaza.blocked(x,y)){seen.add(key);queue.push([x,y]);}
    }
    for(const s of plaza.sites){assert.equal(plaza.blocked(s.x,s.y),false,s.name);assert.ok(queue.some(([x,y])=>Math.hypot(x-s.x,y-s.y)<8),s.name);}
});
test('plaza bridge, pillars, centerpiece and water samples',()=>{
    for(const [x,y] of [[705,925],[705,820],[705,240],[700,710]])assert.equal(plaza.blocked(x,y),false,`${x},${y}`);
    for(const [x,y] of [[610,215],[800,215],[700,490],[350,550],[1040,550],[550,700],[550,925],[860,925]])assert.equal(plaza.blocked(x,y),true,`${x},${y}`);
});
test('swept movement cannot jump through a solid obstruction',()=>{const p={x:5,y:5};motion.sweep(p,100,0,(x)=>x>=20&&x<=30);assert.ok(p.x<20);});
test('farm feed, collection, daily limits and preview protection',()=>{
    let day=100,preview=false;const Nature={data:{bag:{}},syncDate:()=>day,save:()=>{}},Economy={data:{coins:20}},Story={data:{finished:true}},Climate={isPreview:()=>preview};
    const farm=vm.runInNewContext(fs.readFileSync(path.join(root,'village-farm.js'),'utf8')+'\nVillageFarm',{Nature,Economy,Story,Climate});
    assert.match(farm.collect('hen'),/Feed/);farm.feed('hen');farm.feed('hen');assert.equal(Economy.data.coins,17);farm.collect('hen');farm.collect('hen');assert.equal(Nature.data.bag['Fresh Egg'],1);day++;assert.equal(farm.state('hen').fed,false);preview=true;farm.feed('sheep');assert.equal(Economy.data.coins,17);preview=false;farm.feed('sheep');farm.collect('sheep');assert.equal(Nature.data.bag.Wool,1);
});
