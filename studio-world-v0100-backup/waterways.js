// Creek geometry shared by drawing, movement and scenery placement.
const Waterways = (() => {
    const creek = [[-30,1190],[100,1200],[205,1240],[320,1250],[490,1250],[555,1270],[590,1300]];
    const bridge = { left: 377, right: 463, top: 1218, bottom: 1282 };
    function distance(x,y) {
        return Math.min(...creek.slice(1).map(([bx,by],i)=>{
            const [ax,ay]=creek[i], dx=bx-ax, dy=by-ay;
            const u=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));
            return Math.hypot(x-ax-u*dx,y-ay-u*dy);
        }));
    }
    function onBridge(x,y) {
        return x>=bridge.left+7 && x<=bridge.right-7 && y>=bridge.top && y<=bridge.bottom;
    }
    function blocked(x,y) { return distance(x,y)<25 && !onBridge(x,y); }
    return { creek,bridge,distance,onBridge,blocked };
})();
