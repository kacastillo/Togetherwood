// Geometry is shared by terrain painting and movement. Coordinates are native map pixels.
const WoodsLayouts = (() => {
    const rect = (x,y,w,h) => ({x,y,w,h});
    const oval = (x,y,w,h) => ({x,y,w,h,oval:true});
    const trail = rect(345,450,70,130);
    const arena = rect(70,70,620,415);
    const layouts = [
        {name:'Blossom island', water:true, land:[oval(75,50,610,455),trail], spots:[[200,215],[555,205],[380,140],[550,375]]},
        {name:'Autumn terraces', land:[rect(90,85,580,175),rect(275,240,210,280),rect(110,320,540,160),trail], spots:[[175,180],[575,185],[380,130],[550,395]]},
        {name:'Frosty twin islands', water:true, land:[oval(65,75,300,355),oval(395,75,300,355),rect(300,245,160,65),rect(345,280,70,300)], spots:[[180,205],[570,200],[220,135],[540,350]]},
        {name:'Moonlit sanctuary', water:true, land:[oval(85,35,590,470),trail], holes:[oval(300,205,160,100)], spots:[[185,220],[575,200],[380,125],[555,380]]},
        {name:'Golden winding meadow', land:[rect(85,90,590,160),rect(480,220,195,180),rect(155,345,520,130),trail], spots:[[175,180],[575,180],[380,140],[575,345]]},
        {name:'Fern corridors', land:[rect(80,75,600,120),rect(80,170,175,280),rect(225,300,450,175),rect(345,440,70,140),rect(490,170,185,175)], spots:[[160,145],[580,235],[380,135],[560,405]]},
        {name:'Hidden hedge maze', land:[rect(100,70,560,420),trail], spots:[[590,140]], maze:true},
        {name:'Honeycomb clusters', land:[oval(100,80,260,240),oval(400,80,260,240),oval(250,245,260,250),rect(270,205,220,85),trail], spots:[[230,190],[530,190],[380,345]]},
        {name:'Rocky quarry', land:[rect(100,95,290,240),rect(360,165,295,265),rect(275,300,210,200),trail], spots:[[575,240]]},
        {name:'Rectangular log arena', land:[arena,trail], spots:[[380,465]]},
        {name:'Formal flower garden', land:[arena,trail], spots:[[380,465]]},
        {name:'Ancient memory clearing',land:[oval(90,60,580,440),trail],spots:[[220,220],[530,220]]},
        {name:'Flower labyrinth',land:[rect(100,70,560,420),trail],spots:[[170,140],[590,140]],maze:true},
        {name:'Silver woodland',land:[rect(110,85,540,390),trail],spots:[[230,200],[530,340]]},
        {name:'Mirror islands',water:true,land:[oval(75,65,610,440),trail],holes:[oval(280,180,200,125)],spots:[[180,215],[570,215]]},
        {name:'Floating garden islands',water:true,land:[oval(75,80,290,320),oval(395,80,290,320),rect(300,245,160,65),rect(345,280,70,300)],spots:[[180,205],[570,205]]},
        {name:'Darkwater ravine',water:true,land:[oval(75,55,610,450),trail],holes:[oval(275,155,210,140)],spots:[[550,345]]}
    ];
    function contains(shape,x,y,pad=0){
        const w=shape.w-2*pad,h=shape.h-2*pad;
        if(w<=0||h<=0)return false;
        if(shape.oval)return ((x-shape.x-shape.w/2)/(w/2))**2+((y-shape.y-shape.h/2)/(h/2))**2<=1;
        return x>=shape.x+pad&&x<=shape.x+shape.w-pad&&y>=shape.y+pad&&y<=shape.y+shape.h-pad;
    }
    function walkable(layout,x,y){return layout.land.some(s=>contains(s,x,y,5))&&!(layout.holes||[]).some(s=>contains(s,x,y,-5));}
    return {layouts,contains,walkable};
})();
