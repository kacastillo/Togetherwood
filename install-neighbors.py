#!/usr/bin/env python3
"""Apply narrow, validated edits to the Togetherwood V46 world, preserving unrelated changes."""
from pathlib import Path
import re, subprocess, tempfile, shutil, sys
root=Path(__file__).resolve().parent
world=root/'studio/world'
changes={}
def replace(text,old,new):
    if new in text:return text
    if text.count(old)!=1:raise ValueError('Expected exactly one hook: '+old[:100])
    return text.replace(old,new,1)
try:
    p=world/'world.js';s=p.read_text()
    s=replace(s,"const img = name==='Finn' ? finnWalkImage : PixelActors.sheet(profile);","const img = name==='Finn' ? finnWalkImage : VillageGuests.residentSheet(name,profile);")
    s=replace(s,"    let last=performance.now(), mapTime=0, cameraX=player.x, cameraY=player.y;","    let last=performance.now(), mapTime=0, cameraX=player.x, cameraY=player.y;\n    let guestSyncAt=-Infinity;")
    s=replace(s,"            const c=Climate.current();\n            for(const a of actors){","            const c=Climate.current();\n            if(now-guestSyncAt>1000){VillageGuests.sync(actors,locations,blocked,player);guestSyncAt=now;}\n            for(const a of actors){")
    s=replace(s,"const name=Neighbors.destination(a.name,c);","const name=a.guest?a.guest.destination:Neighbors.destination(a.name,c);")
    s=replace(s,"if(talkGuide())return;if(Story.data.finished&&ExpandedPlaza.near(player)","if(talkGuide())return;const guest=nearNeighbor();if(guest?.guest){keys.clear();VillageGuests.talk(guest);return;}if(Story.data.finished&&ExpandedPlaza.near(player)")
    s=replace(s,"if(LivingWorld.isSeated())$('interact').textContent='Stand up · E';","if(nearNeighbor()?.guest)$('interact').textContent=(nearNeighbor().guest.goods?'Trade with ':'Talk to ')+nearNeighbor().name+' · E';if(LivingWorld.isSeated())$('interact').textContent='Stand up · E';")
    changes[p]=s
    p=world/'index.html';s=p.read_text()
    if 'visiting-npcs.js' not in s:
        s,n=re.subn(r'(<script src="world\.js(?:\?[^\"]*)?"></script>)',r'<script src="visiting-npcs.js?v=2"></script>\1',s)
        if n!=1:raise ValueError('Missing unique world script tag')
    s=re.sub(r'src="world\.js(?:\?[^\"]*)?"','src="world.js?v=46-neighbors-2"',s)
    changes[p]=s
    for p,s in changes.items():
        if p.suffix=='.js':
            with tempfile.TemporaryDirectory() as td:
                tmp=Path(td)/p.name;tmp.write_text(s);subprocess.run(['node','--check',str(tmp)],check=True)
    subprocess.run(['node','--check',str(world/'visiting-npcs.js')],check=True)
except (OSError,ValueError,subprocess.CalledProcessError) as e:
    sys.exit('No world source changed. Installation stopped: '+str(e))
backup=Path(tempfile.mkdtemp(prefix='togetherwood-neighbor-backup-'))
for p,s in changes.items():
    if p.read_text()!=s:shutil.copy2(p,backup/p.name);p.write_text(s)
print('Neighbor artwork and visitor hooks installed. Source backup:',backup)
