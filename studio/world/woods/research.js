// Research puzzles have permanent completion records and one reward per woodland.
const Research = (() => {
    const definitions = {
        honey: { title:'Pollination network', prompt:'Connect compatible blossoms to the hive. Each flower needs a different pollinator route.', item:'Royal Honey', steps:[['Connect the morning blossom to its pollinator.',['Night moth','Day bee','Water beetle'],1],['Connect the deep tubular blossom.',['Long-tongued bee','Snail','Fish'],0],['Complete the network by providing shelter.',['Bare stone','Salt water','Hollow stems'],2]] },
        memory: { title:'Story reconstruction', prompt:'Reassemble the story of an abandoned reading room in chronological order.', item:'Memory Fragment', order:['A traveler plants a tree','A carpenter builds a room','Neighbors fill the shelves','The keeper opens the library'], choices:['Neighbors fill the shelves','The keeper opens the library','A traveler plants a tree','A carpenter builds a room'] },
        whisper: { title:'Flower language', prompt:'Read the garden’s symbolic language: bud means begin, leaf means continue, blossom means finish.', item:'Whisper Petal', order:['Bud','Leaf','Blossom'], choices:['Blossom','Bud','Leaf'] },
        colorless: { title:'Pigment laboratory', prompt:'Restore the forest’s palette by mixing traditional paint pigments.', item:'Rainbow Essence', steps:[['Red + yellow produces…',['Green','Purple','Orange'],2],['Blue + yellow produces…',['Green','Orange','Purple'],0],['Red + blue produces…',['Orange','Purple','Green'],1]] },
        reflection: { title:'Mirror correspondence', prompt:'A mirror reverses left and right in this diagram. Match each reflected position.', item:'Mirror Pearl', steps:[['A pearl is at the upper left. Where is its mirror image?',['Lower left','Upper right','Upper left'],1],['A lily is at the lower right. Where is its mirror image?',['Lower left','Upper left','Lower right'],0],['A stone is in the center. Where is its mirror image?',['Left','Right','Center'],2]] },
        cloud: { title:'Wind pathways', prompt:'Direct a drifting seed from the starting island through the indicated waypoints.', item:'Cloud Cotton', steps:[['Start (0,0) → first island (2,0). Which direction?',['West','East','North'],1],['First island (2,0) → second island (2,2), where north increases y.',['North','South','East'],0],['Second island (2,2) → garden (0,2).',['East','South','West'],2]] }
    };
    const records = Developer.active ? {} : (Nature.data.research ||= {});
    function done(kind) { return !!records[kind]; }
    function complete(kind) {
        const def = definitions[kind];
        if (!def || done(kind)) return false;
        records[kind] = true;
        Nature.data.bag[def.item] = (Nature.data.bag[def.item] || 0) + 1;
        Journal.record('discovery');
        Nature.save();
        return true;
    }
    function open(kind, onComplete) {
        const def = definitions[kind];
        if (!def || done(kind)) return;
        const dialog = document.createElement('dialog');
        dialog.className='research-dialog';
        const el=(tag,text='')=>{const node=document.createElement(tag);node.textContent=text;return node;};
        const title=el('h2',def.title), prompt=el('p',def.prompt), board=el('div'), status=el('p','');
        status.setAttribute('role','status'); board.className='research-board';
        const close=el('button','Return to trail'); close.onclick=()=>dialog.close();
        dialog.append(title,prompt,board,status,close);
        function win(){complete(kind);dialog.close();onComplete?.();}
        function button(label,fn,parent=board){const b=el('button',label);b.onclick=fn;parent.append(b);return b;}
        function fail(text='Try another choice. No progress is lost.'){status.textContent=text;}
        if(kind==='memory'||kind==='whisper') {
            let sequence=[];
            function paint(){
                board.replaceChildren(el('p',sequence.join(' → ')||'Your sequence is empty.'));
                for(const choice of def.choices){const b=button(choice,()=>{sequence.push(choice);if(sequence.join('|')===def.order.join('|'))win();else paint();});b.disabled=sequence.includes(choice);}
                button('Undo last',()=>{sequence.pop();paint();});
                if(sequence.length===def.order.length)fail('The order is not quite right. Undo or reset to try again.');else status.textContent=sequence.length+'/'+def.order.length+' arranged';
                button('Reset sequence',()=>{sequence=[];paint();});
            }
            paint();
        } else if(kind==='colorless') {
            prompt.textContent='Mix two paint pigments to restore each missing color. Choose both pigments, then apply the mixture.';
            const targets=['Orange','Green','Purple'], pairs=[['Red','Yellow'],['Blue','Yellow'],['Blue','Red']];
            const colors={Red:'#d97572',Yellow:'#e8c85d',Blue:'#719bbd',Orange:'#e7a15f',Green:'#8eb879',Purple:'#aa8bbb'};
            let stage=0, selected=[];
            function paint(){
                board.replaceChildren(el('p','Restore '+targets[stage]+' ('+(stage+1)+'/3)'));
                const swatch=el('div',selected.join(' + ')||'Empty mixing bowl');swatch.className='research-swatch';
                swatch.style.background=selected.length===2?(pairs[stage].every(x=>selected.includes(x))?colors[targets[stage]]:'#b6a99f'):colors[selected[0]]||'#eee7df';board.append(swatch);
                for(const pigment of ['Red','Yellow','Blue']){const b=button(pigment,()=>{selected.push(pigment);paint();});b.style.borderColor=colors[pigment];b.disabled=selected.includes(pigment)||selected.length===2;}
                button('Empty bowl',()=>{selected=[];paint();});
                const apply=button('Apply mixture',()=>{if(!pairs[stage].every(x=>selected.includes(x))){fail('That mixture does not match the missing color.');return;}stage++;selected=[];if(stage===targets.length)win();else{status.textContent='Color restored!';paint();}});apply.disabled=selected.length!==2;
            }paint();
        } else if(kind==='reflection') {
            prompt.textContent='The lake mirrors a 3×3 arrangement across its vertical axis. Place a pearl on each matching tile in the reflection.';
            const source=[0,5,7], goal=source.map(i=>Math.floor(i/3)*3+2-i%3).sort(), selected=new Set();
            function paint(){
                board.replaceChildren(el('p','Original arrangement'));
                const original=el('div');original.className='research-grid';board.append(original);
                for(let i=0;i<9;i++){const cell=el('span',source.includes(i)?'●':'·');original.append(cell);}
                board.append(el('p','Your reflection'));
                const grid=el('div');grid.className='research-grid';board.append(grid);
                for(let i=0;i<9;i++){const b=button(selected.has(i)?'●':'·',()=>{if(selected.has(i))selected.delete(i);else if(selected.size<3)selected.add(i);paint();},grid);b.setAttribute('aria-label','Reflection row '+(Math.floor(i/3)+1)+', column '+(i%3+1));}
                const check=button('Check reflection',()=>{if([...selected].sort().join(',')===goal.join(','))win();else fail('Compare each row from the opposite side.');});check.disabled=selected.size!==3;
            }paint();
        } else if(kind==='cloud') {
            prompt.textContent='Guide a windborne seed from the first cloud to the garden. Visit both small islands and avoid empty sky.';
            const allowed=new Set([12,13,14,9,4,3,2,7,6,5]), waypoints=new Set([14,2]);
            let pos=12, visited=new Set();
            function move(dx,dy){const x=pos%5+dx,y=Math.floor(pos/5)+dy,n=y*5+x;if(x<0||x>=5||y<0||y>=3||!allowed.has(n)){fail('There is no cloud bridge in that direction.');return;}pos=n;if(waypoints.has(pos))visited.add(pos);if(pos===5&&visited.size===2)win();else paint();}
            function paint(){board.replaceChildren(el('p','Waypoints reached: '+visited.size+'/2'));const grid=el('div');grid.className='research-grid wind-grid';board.append(grid);for(let i=0;i<15;i++){const cell=el('span',pos===i?'✦':i===5?'Garden':waypoints.has(i)?(visited.has(i)?'✓':'Island'):allowed.has(i)?'Cloud':'');cell.className=allowed.has(i)?'cloud-tile':'sky-tile';grid.append(cell);}for(const [label,x,y] of [['North',0,-1],['West',-1,0],['East',1,0],['South',0,1]])button(label,()=>move(x,y));button('Restart',()=>{pos=12;visited=new Set();paint();});}paint();
        } else if(kind==='honey') {
            prompt.textContent='Create a small pollination network. Connect each blossom to its compatible visitor, then connect the bee shelter to the hive.';
            const nodes=['Morning blossom','Tubular blossom','Hollow-stem shelter'], targets=['Long-tongued bee','Hive','Day bee'], matches=[2,0,1];
            const links=new Map();let source=0;
            function paint(){board.replaceChildren(el('p','Choose a source, then its matching destination.'));for(let i=0;i<nodes.length;i++){const b=button(nodes[i]+(links.has(i)?' → '+targets[links.get(i)]:''),()=>{source=i;paint();});b.classList.toggle('selected',source===i);}for(let i=0;i<targets.length;i++)button('Connect to '+targets[i],()=>{links.set(source,i);paint();});const check=button('Test network',()=>{if(matches.every((v,i)=>links.get(i)===v))win();else fail('Some connections are missing or incompatible.');});check.disabled=links.size!==3;}paint();
        }
        dialog.onclose=()=>dialog.remove();document.body.append(dialog);dialog.showModal();
    }
    return { definitions, done, complete, open };
})();
