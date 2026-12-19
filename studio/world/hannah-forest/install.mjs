// Narrow, idempotent V46 integration; no map or player renderer replacement.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const dir=path.dirname(fileURLToPath(import.meta.url)), p=path.join(dir,'../world.js'), html=path.join(dir,'../index.html');
let s=fs.readFileSync(p,'utf8'), h=fs.readFileSync(html,'utf8');
const original=s, originalH=h;
function edit(from,to){if(s.split(from).length!==2)throw Error('Expected one hook: '+from.slice(0,80));s=s.replace(from,to);}
try{
 if(!s.includes('FOREST_GATE')){
  edit('    function atSwamp(){',`    const FOREST_GATE=[1060,396];
    CustomWorld.extras['Hannah’s Forest']=FOREST_GATE;
    if(!locations.some(p=>p.name==='Hannah’s Forest'))locations.push({name:'Hannah’s Forest',x:FOREST_GATE[0],y:FOREST_GATE[1],kind:'gate',color:'#9bbf86'});
    function atForest(){const f=CustomWorld.extras['Hannah’s Forest'];return !!f&&Math.hypot(player.x-f[0],player.y-f[1])<28;}
    function atSwamp(){`);
  edit('if(atSwamp()){if(!Story.data.finished)',`if(atForest()){if(!Story.data.finished){notify("Finish Finn’s tour first.");return;}if(!Hannah.unlocked()){notify("Complete Hannah’s three requests near Deep Woods first.");return;}save();Nature.save();keys.clear();location.href="hannah-forest/";return;}if(atSwamp()){if(!Story.data.finished)`);
  edit('const mapSymbols = {',"const mapSymbols = {'Hannah’s Forest':'♣',");
  edit('        ctx.restore();atmosphere(now,cx,cy);',`        {const [fx,fy]=FOREST_GATE;box(ctx,fx-14,fy-22,5,24,'#7d786b');box(ctx,fx+9,fy-22,5,24,'#7d786b');box(ctx,fx-16,fy-26,32,5,'#5c4635');box(ctx,fx-2,fy-20,4,6,'#f3dc86');}
        ctx.restore();atmosphere(now,cx,cy);`);
 }
 if(!s.includes('ANCIENT_OAK_RELOCATED')){
  edit('    function atSwamp(){',`    // ANCIENT_OAK_RELOCATED: the grove is a distinct area reached through Hannah’s Forest.
    for(let i=locations.length-1;i>=0;i--)if(locations[i].name.toLowerCase()==='ancient oak')locations.splice(i,1);
    delete CustomWorld.extras['Ancient oak'];
    function atSwamp(){`);
  edit("const objective=$('storyObjective');","if(atForest()){ $('interact').textContent='Enter Hannah’s Forest · E'; $('interact').hidden=false; }const objective=$('storyObjective');");
 }
 if(!/src=["']world\.js(?:\?[^"']*)?["']/.test(h))throw Error('Missing world.js script tag');
 h=h.replace(/src=(["'])world\.js(?:\?[^"']*)?\1/,'src="world.js?v=oak-grove-2"');
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'togetherwood-forest-check-'));
 const check=path.join(temp,'world.js');fs.writeFileSync(check,s);execFileSync(process.execPath,['--check',check],{stdio:'inherit'});
 fs.rmSync(temp,{recursive:true,force:true});
 if(s!==original||h!==originalH){
  const backup=fs.mkdtempSync(path.join(os.tmpdir(),'togetherwood-forest-backup-'));
  fs.writeFileSync(path.join(backup,'world.js'),original);fs.writeFileSync(path.join(backup,'index.html'),originalH);
  fs.writeFileSync(p,s);fs.writeFileSync(html,h);
  console.log('Forest and Ancient Oak Grove installed. Backup:',backup);
 }else console.log('Already installed.');
}catch(e){console.error('Installation stopped:',e.message);process.exitCode=1;}
