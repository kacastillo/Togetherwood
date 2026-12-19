// Patch only the affected code; leave maps, artwork, gates and save data intact.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {execFileSync} from 'node:child_process';
const root=path.resolve('studio/world');
const changes=new Map();
function patch(rel,fn){
 const file=path.join(root,rel), before=fs.readFileSync(file,'utf8'), after=fn(before);
 if(before!==after)changes.set(file,{before,after});
}
function one(s,from,to){if(s.split(from).length!==2)throw Error('Expected one hook: '+from.slice(0,90));return s.replace(from,to);}
function visibleError(s,area){
 if(s.includes('AREA_LOAD_ERROR_V1'))return s;
 const end=/\}\)\(\);\s*$/;
 if(!end.test(s))throw Error('Unexpected '+area+' script ending');
 return s.replace(end,`})().catch(error=>{
    // AREA_LOAD_ERROR_V1: never leave an unexplained blank canvas.
    console.error('${area} failed to load:',error);
    const notice=document.getElementById('notice');
    if(notice)notice.textContent='${area} could not load: '+(error?.message||String(error))+' — return to Village or reload.';
});\n`);
}
try{
 for(const name of ['hannah-forest','ancient-oak']){
  if(!fs.existsSync(path.join(root,name,'layout.json'))||!fs.existsSync(path.join(root,name,'index.html')))throw Error('Install the Ancient Oak Grove update first: missing '+name);
 }
 patch('swamp/swamp.js',s=>{
  // The wetland called box(), which does not exist in this scene. rect() is its equivalent.
  if(s.includes("box(t,x-1,y-1,3,1,'#cfe8b7')"))s=one(s,"box(t,x-1,y-1,3,1,'#cfe8b7')","rect(t,x-1,y-1,3,1,'#cfe8b7')");
  return visibleError(s,'Shroomswamp');
 });
 patch('hannah-forest/forest.js',s=>{
  const old="const layout = await (await fetch('layout.json?v=oak-2')).json();";
  if(s.includes(old))s=one(s,old,`const response=await fetch('layout.json?v=oak-2',{cache:'no-cache'});
    if(response.ok===false)throw Error('Map layout not available (HTTP '+response.status+')');
    const layout=await response.json();
    if(!Number.isInteger(layout.width)||!Number.isInteger(layout.height)||!Array.isArray(layout.objects)||!Array.isArray(layout.tiles))throw Error('Invalid map layout');`);
  // Preserve the regular story gates. Only the existing local demo gets bypass.
  const gate='if (!Story.data.finished || !Hannah.unlocked())';
  if(s.includes(gate))s=one(s,gate,'if (!Nature.demo && (!Story.data.finished || !Hannah.unlocked()))');
  return visibleError(s,'Hannah’s woodland area');
 });
 patch('developer-menu.js',s=>{
   if(!s.includes("['Hannah’s Forest','hannah-forest/']")&&!s.includes("'hannah-forest/'")){
    s=one(s,'    for (const [label,path] of regions) {',"    regions.splice(regions.findIndex(r=>r[1]==='swamp/')+1,0,['Hannah’s Forest','hannah-forest/']);\n    for (const [label,path] of regions) {");
   }
   if(!s.includes("'ancient-oak/'")){
    s=one(s,'    for (const [label,path] of regions) {',"    regions.splice(regions.findIndex(r=>r[1]==='hannah-forest/')+1,0,['Ancient Oak Grove','ancient-oak/']);\n    for (const [label,path] of regions) {");
   }
   return s;
 });
 function visit(dir){for(const ent of fs.readdirSync(dir,{withFileTypes:true})){
  const p=path.join(dir,ent.name);
  if(ent.isDirectory()){if(ent.name!=='assets'&&ent.name!=='custom-map')visit(p);}
  else if(ent.name.endsWith('.html'))patch(path.relative(root,p),s=>s
   .replace(/(src=["'][^"']*developer-menu\.js)(?:\?[^"']*)?(["'])/g,'$1?v=hannah-dev-3$2')
   .replace(/(src=["'][^"']*(?:forest|swamp)\.js)(?:\?[^"']*)?(["'])/g,'$1?v=hannah-dev-3$2'));
 }}
 visit(root);
 const backup=fs.mkdtempSync(path.join(os.tmpdir(),'togetherwood-dev-fix-'));
 for(const [file,{after}] of changes)if(file.endsWith('.js')){
  const temp=path.join(backup,'syntax-check.js');fs.writeFileSync(temp,after);execFileSync(process.execPath,['--check',temp],{stdio:'inherit'});
 }
 for(const [file,{before,after}] of changes){
  const dest=path.join(backup,path.relative(root,file));fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,before);fs.writeFileSync(file,after);
 }
 console.log(changes.size?'Hannah Dev fix installed. Backup: '+backup:'Already installed.');
}catch(e){console.error('Installation stopped:',e.message);process.exitCode=1;}
