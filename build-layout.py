import json, re, base64, math, shutil
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
from scipy.ndimage import gaussian_filter, distance_transform_edt, label
root=Path('/mnt/data/v31/studio/world/custom-valley'); assets=root/'assets'; x=json.load(open('/mnt/data/togetherwood-my-layout.json')); ed=Path('/mnt/data/togetherwood-world-builder.html').read_text(); cat=json.loads(ed.split('const CATALOG=')[1].split(', DATA=')[0]); data=json.loads(ed.split(', DATA=')[1].split(', TERRAIN=')[0]); cat={o['id']:o for o in cat}; terrain={'grass':'v24-meadow','dirt':'v24-trail','stone':'v24-paving','water':'v26-water','cliff':'v22-cliff'}
for k,v in data.items(): (assets/(k+'.png')).write_bytes(base64.b64decode(v.split(',')[1]))
N=1024; grid=np.array(x['terrain']).reshape(64,64); masks={k:np.repeat(np.repeat(grid==k,16,0),16,1) for k in terrain}; yy,xx=np.mgrid[:N,:N]; noise=np.sin(xx*.33+np.sin(yy*.19)*1.5)*.055+np.sin(yy*.47+xx*.13)*.045
# soften the tile corners, keeping pixel-aligned edges; grass remains the base
layers={k:gaussian_filter(m.astype(float),3.0)+noise>.5 for k,m in masks.items() if k!='grass'}
def texture(k):
 im=Image.open(assets/(terrain[k]+'.png')).convert('RGB'); im=im.resize((max(1,im.width//2),max(1,im.height//2)),Image.Resampling.NEAREST); a=np.array(im);return a[yy%a.shape[0],xx%a.shape[1]]
a=texture('grass');
for k in ['dirt','stone','water','cliff']:
 m=layers[k];dist=distance_transform_edt(~m); edge=(dist<3)&~m
 if k=='water':a[edge]=[145,142,104]
 elif k in ('stone','dirt'):a[edge]=(a[edge]*.83).astype('uint8')
 a[m]=texture(k)[m]
 if k=='water':
  inner=distance_transform_edt(m);a[m&(inner<2)]=[166,217,204];a[m&(inner>=2)&(inner<4)]=[67,154,155]
Image.fromarray(a).resize((2048,2048),Image.Resampling.NEAREST).save(root/'ground.png')
# object coordinates use bottom centre as in editor. Crossings use exact rendered rectangle.
objs=[]; changes=[]
for o in x['objects']:
 o=dict(o); c=cat[o['assetId']];o['asset']=c['asset'];o['category']=c['category'];im=Image.open(assets/(o['asset']+'.png')); scale=min(o['width']/im.width,o['height']/im.height);o['w']=round(im.width*scale,2);o['h']=round(im.height*scale,2)
 if o['assetId']=='v24-deck':
  if o['id']==118: o.update(x=1032,y=1328,rotation=90,w=128,h=68);changes.append('Rotated central bridge to span the east–west river.')
  else: o.update(w=160,h=72)
 if o['assetId']=='v26-stairs':
  # center on the actual cliff band, widen walkable stone treads
  if o['id']==26:o.update(y=640,w=104,h=100)
  if o['id']==27:o.update(y=610,w=104,h=100)
  if o['id']==28:o.update(y=1610,w=104,h=120)
 if o['assetId']=='v26-cascade':continue # replace with integrated water animation below
 objs.append(o)
# add two short timber crossings for disconnected districts, using same deck artwork
for ident,cx,cy,w,h in [(3001,1664,410,128,64),(3002,762,762,128,64)]:
 # second crosses lake north/south, first crosses east river horizontally
 rot=90 if ident==3002 else 0
 objs.append(dict(id=ident,assetId='v24-deck',asset='v24-deck',category='Structures & decor',name='Timber bridge',x=cx,y=cy+h/2,w=w,h=h,rotation=rot))
# compute rotated local footprint around centre (keep bottom anchor for ordinary objects)
for o in objs:
 o['cx']=o['x'];o['cy']=o['y']-o['h']/2
 if o['id']==118:o['cy']=1280
# collision at 4px resolution
S=512; Y,X=np.mgrid[:S,:S];X=X*4+2;Y=Y*4+2
water=layers['water'][Y//2,X//2];cliff=layers['cliff'][Y//2,X//2];blocked=water|cliff; decks=np.zeros_like(blocked); solids=np.zeros_like(blocked)
for o in objs:
 dx=X-o['cx'];dy=Y-o['cy'];ang=math.radians(o['rotation']);u=dx*math.cos(ang)+dy*math.sin(ang);v=-dx*math.sin(ang)+dy*math.cos(ang);aid=o['assetId'];w=o['w'];h=o['h'];
 if aid in ('v24-deck','v26-stairs'):decks|=(abs(u)<w/2-5)&(abs(v)<h/2-5);continue
 if o['category'] in ('Homes','Shops & landmarks'): solids|=(abs(u)<w*.40)&(v> -h*.28)&(v<h*.5)
 elif aid=='v20-pond':solids|=(u/(w*.46))**2+(v/(h*.43))**2<1
 elif aid in ('v22-gazebo','v22-fountain'):solids|=(abs(u)<w*.35)&(v> -h*.12)&(v<h*.48)
 elif aid in ('oak','pine','pine2','smalloak','dark-oak','whiteblossom','blossom'):solids|=(abs(u)<max(6,w*.12))&(v>h*.29)&(v<h*.5)
 else:solids|=(abs(u)<w*.29)&(v>h*.1)&(v<h*.5)
blocked=(blocked&~decks)|solids
# largest connected area, choose spawn nearest plaza
labs,num=label(~blocked);counts=np.bincount(labs.ravel());counts[0]=0;main=counts.argmax();free=labs==main
# add crossing connections if necessary by adjusting terrain or crossings is not silently done; report inaccessible sites
pts=np.argwhere(free);defdummy=0
def nearest(px,py,mask=free):
 p=np.argwhere(mask); i=np.argmin((p[:,1]*4+2-px)**2+(p[:,0]*4+2-py)**2);return [int(p[i,1]*4+2),int(p[i,0]*4+2)]
spawn=nearest(1000,1150);sites=[]
for o in objs:
 if o['category'] in ('Homes','Shops & landmarks') or o['assetId'] in ('v20-pond','v22-gazebo','v22-fountain','dark-oak'):
  p=nearest(o['x'],o['y']+12,~blocked);sites.append({'id':o['id'],'name':o['name'],'x':p[0],'y':p[1],'reachable':bool(free[p[1]//4,p[0]//4])})
# integrated falls: where cliff and water touch, not standalone crops
falls=[]
for o in x['objects']:
 if o['assetId']!='v26-cascade':continue
 # find nearest water cell adjacent to cliff
 p=np.argwhere(layers['water'] & (distance_transform_edt(~layers['cliff'])<12)); q=p[np.argmin((p[:,1]*2-o['x'])**2+(p[:,0]*2-o['y'])**2)];
 if math.hypot(q[1]*2-o['x'],q[0]*2-o['y'])<100:falls.append([int(q[1]*2),int(q[0]*2)])
print('spawn',spawn,'sites',sites,'falls',falls,'components',num)
(root/'layout.json').write_text(json.dumps({'objects':objs,'sites':sites,'spawn':spawn,'falls':falls,'worldSize':2048,'tileSize':32,'terrain':x['terrain']},indent=2));(root/'collision.txt').write_text(''.join('1' if v else '0' for v in blocked.ravel()));(root/'water.txt').write_text(''.join('1' if v else '0' for v in (water&~decks).ravel()));shutil.copy('/mnt/data/v30-preview/studio/world/woodland-valley/finn.png',root/'finn.png');shutil.copy('/mnt/data/togetherwood-my-layout.json',root/'original-layout.json')
# actual composited preview
im=Image.open(root/'ground.png').convert('RGBA');
for o in sorted(objs,key=lambda o:o['cy']+o['h']/2):
 s=Image.open(assets/(o['asset']+'.png')).convert('RGBA').resize((round(o['w']),round(o['h'])),Image.Resampling.NEAREST).rotate(-o['rotation'],expand=True,resample=Image.Resampling.NEAREST);im.alpha_composite(s,(round(o['cx']-s.width/2),round(o['cy']-s.height/2)))
im.resize((1024,1024),Image.Resampling.LANCZOS).convert('RGB').save('/mnt/data/togetherwood-v31-map-preview.jpg',quality=92)
