// Shared v46 foot collision and swept movement. Coordinates are world pixels.
const WorldMotion = (() => {
    const offsets = [[0,0],[-3,0],[3,0],[0,-2],[0,2],[-2,-1],[2,-1],[-2,1],[2,1]];
    function blocked(mask,x,y) {
        if (!Number.isFinite(x)||!Number.isFinite(y)||x<8||y<8||x>2040||y>2040) return true;
        return offsets.some(([dx,dy])=>mask[Math.floor((y+dy)/4)*512+Math.floor((x+dx)/4)]!=='0');
    }
    function sweep(actor,dx,dy,isBlocked) {
        const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/0.75));
        const sx=dx/n,sy=dy/n;
        for(let i=0;i<n;i++){
            if(sx && !isBlocked(actor.x+sx,actor.y))actor.x+=sx;
            if(sy && !isBlocked(actor.x,actor.y+sy))actor.y+=sy;
        }
        return actor;
    }
    function bounds(part) {
        const xs=part.polygon.map(p=>p[0]),ys=part.polygon.map(p=>p[1]);
        return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
    }
    function overlaps(a,b) {return a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];}
    return {blocked,sweep,bounds,overlaps};
})();
if(typeof module!=='undefined')module.exports=WorldMotion;
