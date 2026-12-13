/* Shared layered avatar rasterizer. Finn and Hannah retain their dedicated art assets. */
const PixelActors = (() => {
    const W = 48, H = 64;
    const normalize = p => normalizeAtelierProfile(p);
    function frame(profile, direction=0, pose=0) {
        const canvas=document.createElement('canvas');
        canvas.width=W; canvas.height=H;
        const svg=renderAvatar(normalize(profile),'full',direction,pose).replace('<svg ','<svg width="470" height="600" ');
        canvas.ready=new Promise((resolve,reject)=>{
            const img=new Image();
            img.onload=()=>{
                const ctx=canvas.getContext('2d');
                const scale=Math.min(W/470,H/600);
                ctx.drawImage(img,(W-470*scale)/2,(H-600*scale)/2,470*scale,600*scale);
                resolve(canvas);
            };
            img.onerror=reject;
            img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
        });
        return canvas;
    }
    function sheet(profile) {
        const canvas=document.createElement('canvas');canvas.width=W*3;canvas.height=H*4;
        const ctx=canvas.getContext('2d');
        // Temporary front-facing player sprite until directional artwork is authored.
        // Only the actual selected player carries illustratedPortrait; NPCs are unchanged.
        if (profile === state && profile.illustratedPortrait) {
            canvas.ready = new Promise(resolve => {
                const img = new Image();
                img.onload = () => {
                    for (let row=0;row<4;row++) for(let col=0;col<3;col++) {
                        ctx.drawImage(img,col*W,row*H+(col===1?-1:0),W,H);
                    }
                    const avatar=document.getElementById('avatar');
                    if(avatar){const portrait=document.createElement('img');portrait.src=profile.illustratedPortrait;portrait.alt=profile.name||'Villager';portrait.style.cssText='width:100%;height:100%;object-fit:contain';avatar.replaceChildren(portrait);}
                    resolve(canvas);
                };
                img.onerror=()=>{Promise.all(Array.from({length:12},(_,i)=>{const f=frame(profile,Math.floor(i/3),i%3);return f.ready.then(()=>ctx.drawImage(f,(i%3)*W,Math.floor(i/3)*H));})).then(()=>resolve(canvas));};
                img.src=profile.illustratedPortrait;
            });
            return canvas;
        }
        canvas.ready=Promise.all(Array.from({length:12},(_,i)=>{
            const f=frame(profile,Math.floor(i/3),i%3);
            return f.ready.then(()=>ctx.drawImage(f,(i%3)*W,Math.floor(i/3)*H));
        })).then(()=>canvas);
        return canvas;
    }
    function track(a,x,y){const dx=a.x-x,dy=a.y-y;a.walking=Math.abs(dx)+Math.abs(dy)>.001;if(a.walking)a.facing=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0);}
    function draw(g,s,a,now,width=34,height=46){if(!s||('complete' in s&&(!s.complete||!s.naturalWidth)))return;const f=a.walking?[1,0,2,0][Math.floor(now/140)%4]:0;g.imageSmoothingEnabled=false;const fw=(s.naturalWidth||s.width)/3, fh=(s.naturalHeight||s.height)/4; const dw=height*fw/fh; g.drawImage(s,f*fw,(a.facing||0)*fh,fw,fh,Math.round(a.x-dw/2),Math.round(a.y-height+2),dw,height);}
    return {sheet,track,draw,normalize};
})();
