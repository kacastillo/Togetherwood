// Shop activity interface: each game is a timed, single-settlement session.
const ActivityUI = (() => {
    let active = false;
    function open(shop) {
        if (active || document.querySelector('dialog[open]') || !Activities.games[shop]) return;
        active=true;
        const d=document.createElement('dialog'); d.className='activity-dialog';
        const title=document.createElement('h2'), status=document.createElement('p'), body=document.createElement('div');
        d.append(title,status,body); document.body.append(d);
        let tick, round, game, score=0, deadline=0, startedDay, finished=true, practice=false;
        function button(label,fn,parent=body){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;parent.append(b);return b;}
        function cleanup(){clearInterval(tick);clearInterval(round);}
        d.onclose=()=>{finished=true;cleanup();active=false;d.remove();};
        function menu(){cleanup();finished=true;title.textContent=shop+' activities';status.textContent=`${Activities.count(shop)}/3 rewards earned today. Random challenges · unlimited practice.`;body.replaceChildren();button('Start random challenge',()=>start(Activities.choose(shop),Activities.count(shop)>=3));button('Practice random challenge',()=>start(Activities.choose(shop),true));if(Developer.enabled)for(const g of Activities.games[shop])button('Practice: '+g.title,()=>start(g,true));button('Close',()=>d.close());}
        function finish(){if(finished)return;finished=true;cleanup();const item=Activities.reward(shop,game,score,startedDay,practice);title.textContent=score>=game.target?'Challenge complete!':'Try again!';status.textContent=`Score ${score} / ${game.target}`;body.replaceChildren();const p=document.createElement('p');p.textContent=item?'Earned '+item+'!':practice?'Practice session — no permanent reward.':score>=game.target?'Daily reward limit reached or the day changed.':'No reward this round. Try another challenge.';body.append(p);button('Back to activities',menu);button('Close',()=>d.close());}
        function update(){const remaining=Math.max(0,Math.ceil((deadline-performance.now())/1000));status.textContent=`${remaining}s · Score ${score}/${game.target}${practice?' · Practice':''}`;if(!remaining)finish();}
        function live(){if(finished)return false;if(performance.now()>=deadline){finish();return false;}return true;}
        function start(g,isPractice){cleanup();game=g;practice=isPractice;startedDay=Nature.civilDay();score=0;finished=false;title.textContent=g.title;body.replaceChildren();const help=document.createElement('p');help.textContent=g.help || (g.id==='mole'?'Tap moles; leave rabbits alone.':g.id==='water'?'Water drooping plants, not healthy ones.':'Swap adjacent flowers to match three or more in a row.');body.append(help);const grid=document.createElement('div');grid.className='activity-grid';body.append(grid);deadline=performance.now()+g.seconds*1000;tick=setInterval(update,100);button('Quit challenge',menu);if(g.id==='petal')match(grid);else if(g.id==='sequence') sequence(grid);else if(g.id==='words') words(grid);else if(g.id==='boba') boba(grid);else if(g.id==='sort') sortItems(grid);else if(g.id==='maze') maze(grid);else reflex(grid,g.id==='mole');update();}
        function reflex(grid,mole){let targets=[];const cells=Array.from({length:9},(_,i)=>button('',()=>{if(!live()||!targets[i])return;score=Math.max(0,score+(targets[i]===1?1:-1));targets[i]=0;paint();update();},grid));function paint(){cells.forEach((b,i)=>{b.textContent=targets[i]===1?(game.good || (mole?'🐾 Mole':'🥀 Dry')):targets[i]===2?(game.bad || (mole?'🐇 Rabbit':'🌿 Healthy')):(mole?'🟤':'🪴');b.className=targets[i]===1?'target':targets[i]===2?'decoy':'';});}function spawn(){targets=Array(9).fill(0);const ids=Array.from({length:9},(_,i)=>i);for(let j=0;j<3;j++){const i=ids.splice(Math.floor(Math.random()*ids.length),1)[0];targets[i]=j===2?2:1;}paint();}spawn();round=setInterval(spawn,mole?1100:1350);}
        function sequence(grid) {
            const prompt=document.createElement('p'); prompt.className='order-prompt';
            grid.before(prompt); let order=[], index=0, reveal=true;
            const choices=game.symbols.map(symbol=>button(symbol,()=>{
                if(!live()||reveal)return;
                if(symbol!==order[index]) { prompt.textContent='Try a new order'; next(); return; }
                index++;
                prompt.textContent='Order: '+order.map((v,i)=>i<index?v:'□').join(' ');
                if(index===order.length){score++;update();next();}
            },grid));
            function next(){
                clearInterval(round);reveal=true;index=0;
                order=Array.from({length:Math.min(5,2+score)},()=>game.symbols[Math.floor(Math.random()*game.symbols.length)]);
                prompt.textContent='Remember: '+order.join(' ');
                choices.forEach(b=>b.disabled=true);
                round=setTimeout(()=>{if(!live())return;reveal=false;prompt.textContent='Order: '+order.map(()=> '□').join(' ');choices.forEach(b=>b.disabled=false);},1800);
            }
            next();
        }
        function shuffle(items){const out=[...items];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
        function words(grid){
            const pool=shuffle(['FOREST','FLOWER','HONEY','GARDEN','PETAL','MAPLE','WILLOW','BERRY','MOSS','RIVER']);let n=0;
            const prompt=document.createElement('div');prompt.className='order-prompt';grid.before(prompt);
            let word,chosen=[];
            function next(){word=pool[n++%pool.length];chosen=[];grid.replaceChildren();prompt.textContent='Build the word: '+Array(word.length).fill('□').join(' ');let letters=shuffle([...word]);for(const letter of letters){const b=button(letter,()=>{if(!live()||b.disabled)return;b.disabled=true;chosen.push(letter);prompt.textContent=chosen.join(' ')+Array(word.length-chosen.length).fill(' □').join('');if(chosen.length===word.length){if(chosen.join('')===word)score++;update();next();}},grid);}}
            // Show a semantic clue rather than the answer itself.
            const clues={FOREST:'A land full of trees',FLOWER:'A colorful bloom',HONEY:'Sweet gift from bees',GARDEN:'A place to grow plants',PETAL:'One part of a bloom',MAPLE:'Our rabbit guide',WILLOW:'A tree with drooping branches',BERRY:'A small juicy fruit',MOSS:'Soft green forest carpet',RIVER:'Flowing water'};
            const oldNext=next;function deal(){oldNext();hint.textContent=clues[word];}const hint=document.createElement('p');prompt.before(hint);next=deal;next();
        }
        function boba(grid){
            grid.classList.add('boba-station');const choices=[['Jasmine tea','Matcha','Berry tea'],['Oat milk','Cream','No milk'],['Tapioca','Star jelly','Fruit pearls']];let order=[],selected=[];
            const customer=document.createElement('div');customer.className='boba-customer';grid.before(customer);
            const cup=document.createElement('div');cup.className='boba-cup';grid.after(cup);
            function next(){order=choices.map(c=>c[Math.floor(Math.random()*c.length)]);selected=[];customer.textContent='🐱 Customer order: '+order.join(' · ');paint();}
            function paint(){grid.replaceChildren();choices.forEach((group,i)=>group.forEach(choice=>{const b=button(choice,()=>{if(!live())return;selected[i]=choice;paint();},grid);b.classList.toggle('selected',selected[i]===choice);}));cup.textContent='🧋 '+choices.map((_,i)=>selected[i]||'Choose ingredient').join(' + ');}
            button('Serve drink',()=>{if(!live()||selected.filter(Boolean).length!==3)return;if(order.every((v,i)=>v===selected[i]))score++;else score=Math.max(0,score-1);update();next();});next();
        }
        function sortItems(grid){const prompt=document.createElement('div');prompt.className='order-prompt';grid.before(prompt);let item;const categories=[...new Set(game.items.map(x=>x[1]))];function next(){item=game.items[Math.floor(Math.random()*game.items.length)];prompt.textContent=item[0];}for(const category of categories)button(category,()=>{if(!live())return;score=Math.max(0,score+(category===item[1]?1:-1));update();next();},grid);next();}
        function maze(grid){
            const n=7;let board,position;grid.style.gridTemplateColumns='repeat(7,1fr)';
            function generate(){board=Array.from({length:n*n},()=>true);position=0;let stack=[0];board[0]=false;while(stack.length){const i=stack.at(-1),x=i%n,y=Math.floor(i/n),choices=shuffle([[2,0],[-2,0],[0,2],[0,-2]]).map(([a,b])=>[x+a,y+b]).filter(([a,b])=>a>=0&&b>=0&&a<n&&b<n&&board[b*n+a]);if(!choices.length){stack.pop();continue;}const [a,b]=choices[0],j=b*n+a;board[(y+b)/2*n+(x+a)/2]=false;board[j]=false;stack.push(j);}paint();}
            function paint(){grid.replaceChildren();board.forEach((wall,i)=>{const tile=document.createElement('span');tile.className='maze-tile '+(wall?'wall':'');tile.textContent=i===position?'●':i===n*n-1?'★':'';grid.append(tile);});}
            function move(dx,dy){if(!live())return;const x=position%n+dx,y=Math.floor(position/n)+dy;if(x<0||y<0||x>=n||y>=n||board[y*n+x])return;position=y*n+x;if(position===n*n-1){score++;update();generate();}else paint();}
            const controls=document.createElement('div');controls.className='maze-controls';grid.after(controls);for(const [label,x,y] of [['↑',0,-1],['←',-1,0],['↓',0,1],['→',1,0]])button(label,()=>move(x,y),controls);
            controls.tabIndex=0;controls.onkeydown=e=>{const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(delta){e.preventDefault();move(...delta);}};generate();controls.focus();
        }
        function match(grid){grid.style.gridTemplateColumns='repeat(6,minmax(0,1fr))';const symbols=['🌷','🌻','🌼','🪻','🌺'];let board=[],selected=-1;const random=()=>Math.floor(Math.random()*symbols.length);function reset(){board=[];for(let i=0;i<36;i++){let n;do{n=random();}while((i%6>=2&&board[i-1]===n&&board[i-2]===n)||(i>=12&&board[i-6]===n&&board[i-12]===n));board.push(n);}selected=-1;}function matches(){const set=new Set();for(let i=0;i<36;i++){if(i%6<=3&&board[i]===board[i+1]&&board[i]===board[i+2]){set.add(i);set.add(i+1);set.add(i+2);}if(i<24&&board[i]===board[i+6]&&board[i]===board[i+12]){set.add(i);set.add(i+6);set.add(i+12);}}return set;}const cells=Array.from({length:36},(_,i)=>button('',()=>{if(!live())return;if(selected===i){selected=-1;paint();return;}if(selected<0){selected=i;paint();return;}const a=selected;selected=-1;if(Math.abs(a%6-i%6)+Math.abs(Math.floor(a/6)-Math.floor(i/6))!==1){selected=i;paint();return;}[board[a],board[i]]=[board[i],board[a]];let m=matches();if(!m.size){[board[a],board[i]]=[board[i],board[a]];}else{for(let cascade=0;m.size&&cascade<30;cascade++){score+=m.size;for(let x=0;x<6;x++){const col=[];for(let y=5;y>=0;y--)if(!m.has(y*6+x))col.push(board[y*6+x]);for(let y=5;y>=0;y--)board[y*6+x]=col[5-y]??random();}m=matches();}if(m.size)reset();}paint();update();},grid));function paint(){cells.forEach((b,i)=>{b.textContent=symbols[board[i]];b.className=selected===i?'selected':'';b.setAttribute('aria-label',symbols[board[i]]+' row '+(Math.floor(i/6)+1)+' column '+(i%6+1));});}reset();paint();button('Shuffle flowers',()=>{if(live()){reset();paint();}});}
        menu();d.showModal();
    }
    return {open};
})();
