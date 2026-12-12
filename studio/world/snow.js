// Cached winter ground palette; preserve water, paths and building details.
const SnowArt = (() => {
    function ground(source, extra=[]) {
        const out=document.createElement('canvas');out.width=source.width;out.height=source.height;
        const c=out.getContext('2d');c.drawImage(source,0,0);const im=c.getImageData(0,0,out.width,out.height),p=im.data;
        const colors=extra.map(s=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)]);
        for(let i=0;i<p.length;i+=4){const r=p[i],g=p[i+1],b=p[i+2];if((g>r+5&&g>b+9)||colors.some(([x,y,z])=>Math.abs(x-r)+Math.abs(y-g)+Math.abs(z-b)<20)){const shade=Math.max(0,Math.min(26,(190-g)*.22));p[i]=239-shade;p[i+1]=246-shade;p[i+2]=250-shade;}}
        c.putImageData(im,0,0);return out;
    }
    const cache=new WeakMap();
    function capped(source,depth){if(cache.has(source))return cache.get(source);const out=document.createElement('canvas');out.width=source.width;out.height=source.height;const c=out.getContext('2d');c.drawImage(source,0,0);const im=c.getImageData(0,0,out.width,out.height),p=im.data;for(let x=0;x<out.width;x++){let top=-1;for(let y=0;y<out.height-8;y++){if(p[(y*out.width+x)*4+3]>220){top=y;break;}}if(top<0)continue;const thickness=depth+Math.round(2*Math.sin(x*.28));for(let y=top;y<Math.min(top+thickness,out.height);y++){const i=(y*out.width+x)*4;if(p[i+3]<220)continue;p[i]=y<top+thickness-2?244:196;p[i+1]=y<top+thickness-2?249:219;p[i+2]=y<top+thickness-2?255:230;}}c.putImageData(im,0,0);cache.set(source,out);return out;}
    return {ground,capped};
})();
