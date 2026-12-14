// Coordinates in the approved illustration's native 1254px space.
const Valley = (()=>{
 const trails=[
 [[600,858],[600,746],[600,716],[600,655],[600,530]],
 [[600,746],[510,760],[434,762],[365,774],[270,755],[220,714],[224,622],[255,538],[255,407],[255,341],[255,286]],
 [[600,746],[707,755],[828,767],[906,736],[927,665],[920,590],[878,519],[883,420],[883,347],[883,295]],
 [[920,590],[970,533],[1029,518],[1095,518],[1114,470]],
 [[927,665],[975,708],[1045,720],[1118,705],[1141,652]],
 [[906,736],[891,812],[901,868],[956,923],[1005,941],[1040,964]],
 [[220,714],[164,702],[120,722]],
 [[255,407],[213,455],[158,478],[102,482]],
 [[255,286],[280,238],[362,235],[448,230],[560,215],[570,177]],
 [[883,295],[846,266],[840,220],[870,180],[875,150]],
 [[600,858],[568,900],[568,1090]],
 [[600,530],[560,517],[510,525]], [[600,530],[680,526],[714,493]],
 [[600,655],[482,650],[445,655]], [[600,655],[714,648],[791,633]],
 [[600,716],[506,715],[397,740]], [[600,716],[685,720],[782,744]]
 ];
 const plaza=[[485,550],[720,550],[789,620],[744,703],[650,747],[543,747],[478,700],[459,639]];
 const obstacles=[{x:600,y:612,rx:38,ry:30},{x:606,y:703,rx:28,ry:18}];
 const sites=[['Sacred tree',570,177],['Highland shrine',875,150],['West cottages',102,482],['Fishing pond',120,722],['Town plaza',600,655],['Nursery',510,525],['Restaurant',714,493],['Boutique',445,655],['General Store',791,633],['Neighbor cottage',397,740],['Neighbor cottage',782,744],['East cottages',1114,470],['East terrace',1141,652],['Your home',1040,964],['Harbor',568,1090]];
 const seg=(x,y,a,b)=>{let dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)};
 function inside(x,y,p){let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let a=p[i],b=p[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
 function walkable(x,y){if(x<0||y<0||x>1254||y>1254)return false;if(obstacles.some(o=>((x-o.x)/o.rx)**2+((y-o.y)/o.ry)**2<1))return false;return inside(x,y,plaza)||trails.some(r=>r.slice(1).some((b,i)=>seg(x,y,r[i],b)<11));}
 return {trails,plaza,obstacles,sites,walkable};
})();
if(typeof module!=='undefined')module.exports=Valley;
