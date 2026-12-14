// Coordinates in the approved illustration's native 1254px space.
const Valley = (()=>{
 const trails=[
 [[614,808],[614,784],[609,773],[558,771],[535,754],[535,716],[535,685],[525,654],[537,599],[540,555]],
 [[614,773],[682,773],[700,738],[698,699],[699,666],[708,625],[725,580],[750,550],[760,535]],
 [[540,555],[600,551],[652,545],[700,544],[750,550]],
 [[535,685],[494,701],[459,714],[440,714]],
 [[708,625],[751,625],[805,622],[824,615]],
 [[700,699],[740,698],[779,689],[837,698],[889,699]],
 [[540,555],[541,586],[483,593],[468,594]],
 [[600,551],[600,539]],
 [[614,808],[614,850],[593,878],[570,904],[557,933],[538,958],[528,1006],[525,1050],[525,1097]],
 [[614,850],[650,838],[698,827],[747,822],[815,821],[870,815],[927,807],[971,790],[1019,784],[1080,783],[1136,769],[1170,738],[1172,708],[1170,681]],
 [[614,850],[568,835],[522,827],[467,824],[416,818],[353,819],[300,819],[254,815],[222,801],[214,763],[208,721],[219,690],[241,660],[246,614],[242,567],[223,534],[216,500],[230,466],[270,438],[288,409]],
 [[288,409],[284,391],[276,365],[260,340],[252,321],[258,294],[252,267],[239,246],[209,236],[170,238],[140,240]],
 [[216,500],[180,522],[135,520],[100,501],[90,495]],
 [[208,721],[197,729]],
 [[353,819],[335,800],[329,791]],
 [[889,699],[927,681],[953,639],[958,595],[969,561],[966,522],[947,487],[917,458],[912,425],[921,409]],
 [[921,409],[917,386],[901,361],[886,340],[874,321],[848,310],[841,289],[850,268],[881,246],[887,211],[883,184],[864,164]],
 [[966,522],[1006,535],[1046,538],[1088,535],[1128,513],[1131,477]],
 [[815,821],[820,800],[822,792]],
 [[1136,769],[1157,750]],
 [[1005,1020],[1021,1002],[1030,996]],
 [[1005,1020],[990,1042],[973,1080],[958,1110]]
 ];
 const plaza=[[532,555],[734,550],[748,575],[735,620],[714,675],[699,720],[680,773],[555,773],[530,732],[519,690],[526,630]];
 const obstacles=[{x:617,y:623,rx:75,ry:60},{x:618,y:733,rx:51,ry:30},{x:692,y:553,rx:18,ry:14}];
 const sites=[['Highland shrine',864,164],['Cave entrance',140,240],['West cottages',90,495],['Fishing pond',197,729],['Town plaza',614,808],['Nursery',468,594],['Restaurant',760,535],['Boutique',440,714],['General Store',889,699],['Neighbor cottage',329,791],['Neighbor cottage',822,792],['East cottages',1131,477],['East terrace',1170,681],['Your home',1030,996],['Harbor',525,1097],['Hotel',600,539]];
 const spawn={x:614,y:808}, homeLanding={x:958,y:1110}, harborLanding={x:525,y:1097};
 const seg=(x,y,a,b)=>{let dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)};
 function inside(x,y,p){let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let a=p[i],b=p[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
 function walkable(x,y){if(x<0||y<0||x>1254||y>1254)return false;if(obstacles.some(o=>((x-o.x)/o.rx)**2+((y-o.y)/o.ry)**2<1))return false;return inside(x,y,plaza)||trails.some(r=>r.slice(1).some((b,i)=>seg(x,y,r[i],b)<11));}
 function route(a,b){
 const step=4, snap=p=>[Math.round(p.x/step)*step,Math.round(p.y/step)*step];
 const start=snap(a),end=snap(b), id=p=>p.join(','), queue=[start], prev=new Map([[id(start),null]]);let goal=null;
 for(let i=0;i<queue.length;i++){const p=queue[i];if(Math.hypot(p[0]-end[0],p[1]-end[1])<=4){goal=p;break;}for(const [dx,dy] of [[4,0],[-4,0],[0,4],[0,-4]]){const q=[p[0]+dx,p[1]+dy],k=id(q);if(!prev.has(k)&&walkable(...q)&&walkable((p[0]+q[0])/2,(p[1]+q[1])/2)){prev.set(k,p);queue.push(q);}}}
 if(!goal)return [];const result=[];while(goal){result.push({x:goal[0],y:goal[1]});goal=prev.get(id(goal));}return result.reverse();
 }
 return {trails,plaza,obstacles,sites,walkable,route,spawn,homeLanding,harborLanding};
})();
if(typeof module!=='undefined')module.exports=Valley;
