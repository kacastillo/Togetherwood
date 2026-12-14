// Custom layout is the canonical main-world geography. Preserve resident identity and saved progression.
locations.splice(0,locations.length,...CustomWorld.locations);
routes.splice(0,routes.length);
for(const p of Community.plots){const site=p.id==='library'?locations.find(s=>s.name==='Library'):null;if(site){p.x=site.x;p.y=site.y;}}
for(const [i,v] of villagers.entries()){const home=locations.find(p=>p.name===v[0]+"'s House");if(home){v[4]=home.x;v[5]=home.y;}}
const tourNames=['Town Plaza','Nursery','General Store','Grocery','Restaurant','Town Plaza','Library','Hotel','Deep Woods','Your Home'];
Story.stops.forEach((stop,i)=>{const p=locations.find(l=>l.name===tourNames[i]);if(p){stop[1]=p.x;stop[2]=p.y;}});
Gardening.plots.filter(p=>p.id.startsWith('garden-')).forEach((p,i)=>{[p.x,p.y]=CustomWorld.plots[i];});
