// Original motifs, no external audio assets. Memory and rhythm share a saved songbook.
const Melodies = (() => {
    const songs = {
        willow: { title:'Willow’s winter greeting', location:'Speak to Willow after Finn’s tour', intro:'Welcome travelers with a gentle phrase.', notes:['Left','Up','Right','Up','Down','Left'], reward:'Willow Melody Token', beat:650 },
        honey: { title:'Honeycomb hum', location:'Honeycomb Kingdom · research, then revisit a hive', intro:'Answer the bees with a humming pattern.', notes:['Down','Down','Up','Left','Up','Right'], reward:'Honeycomb Melody Token', beat:600 },
        memory: { title:'The reading-room refrain', location:'Memory Forest · research, then revisit the discovery', intro:'Recover a melody for the owl’s future library.', notes:['Left','Down','Up','Down','Right','Up','Left'], reward:'Archive Melody Token', beat:700 },
        whisper: { title:'Whispering Garden echo', location:'Whispering Garden · research, then revisit the discovery', intro:'Echo the flowers’ gentle musical phrase.', notes:['Up','Right','Down','Right','Left','Up','Down','Left'], reward:'Garden Melody Token', beat:600 },
        colorless: { title:'Pigment chorus', location:'Colorless Forest · research, then revisit the discovery', intro:'Give each restored pigment its own note.', notes:['Left','Right','Up','Down','Left','Up','Right'], reward:'Pigment Melody Token', beat:550 },
        reflection: { title:'Mirror-water song', location:'Reflection Lake · research, then revisit the discovery', intro:'Play a phrase that echoes back on itself.', notes:['Left','Up','Right','Down','Down','Right','Up','Left'], reward:'Mirror Melody Token', beat:650 },
        cloud: { title:'Windborne bells', location:'Cloud Garden · research, then revisit the discovery', intro:'Follow the rhythm of the wind chimes.', notes:['Up','Up','Right','Left','Down','Right','Up','Left'], reward:'Cloud Melody Token', beat:550 }
    };
    const tones = {Left:261.63,Down:329.63,Up:392,Right:440};
    const arrows = {Left:'←',Down:'↓',Up:'↑',Right:'→'};
    const done = id => !!Nature.data.melodies?.[id];
    const discovered = id => done(id) || !!Nature.data.melodyDiscoveries?.[id];
    const best = id => Nature.data.melodyRhythm?.[id] || 0;
    const eligible = id => Nature.demo || (id==='willow' ? !!Nature.data.story?.finished : !!Nature.data.research?.[id]);
    const timing = (elapsed, target) => Math.abs(elapsed-target)<=110 ? 2 : Math.abs(elapsed-target)<=230 ? 1 : 0;
    let audio;
    function remember(id) {
        if (Developer.active || !eligible(id) || discovered(id)) return;
        (Nature.data.melodyDiscoveries ||= {})[id]=true;
        Nature.save();
    }
    function claim(id) {
        if (!songs[id] || Developer.active || !eligible(id) || done(id)) return false;
        (Nature.data.melodies ||= {})[id]=true;
        const item=songs[id].reward;
        Nature.data.bag[item]=(Nature.data.bag[item]||0)+1;
        Nature.save();return true;
    }
    function record(id,score) {
        if (Developer.active || !done(id) || score<=best(id)) return false;
        (Nature.data.melodyRhythm ||= {})[id]=score;Nature.save();return true;
    }
    const make=(tag,text='')=>{const n=document.createElement(tag);n.textContent=text;return n;};
    function open(id,{practice=false,mode='memory',back=false,onSuccess=null}={}) {
        const song=songs[id];
        if(!song || document.querySelector('dialog[open]') || (practice&&!discovered(id)) || (mode==='rhythm'&&!done(id)&&!Developer.active))return;
        if(!practice)remember(id);
        const d=make('dialog');d.className='melody-dialog';
        const status=make('p','Press Listen to learn the phrase.');status.setAttribute('role','status');
        const board=make('div');board.className='melody-phrase';
        const track=make('div');track.className='rhythm-track';track.hidden=mode!=='rhythm';
        const marker=make('div');marker.className='rhythm-marker';track.append(marker);
        const controls=make('div');controls.className='melody-keys';
        const listen=make('button',mode==='rhythm'?'Start rhythm':'Listen / replay');
        const close=make('button',back?'Back to Melody Book':'Return');
        let phase='ready',index=0,timers=[],activeNotes=[],raf=0,start=0,points=0,results=[];
        function tone(note){try{if(!audio)audio=new(window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{});const o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.value=tones[note];g.gain.setValueAtTime(.0001,audio.currentTime);g.gain.exponentialRampToValueAtTime(.12,audio.currentTime+.025);g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.3);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.32);activeNotes.push(o);o.onended=()=>{activeNotes=activeNotes.filter(n=>n!==o);o.disconnect();g.disconnect();};}catch{/* visual cues remain available */}}
        function paint(show=-1){board.replaceChildren(...song.notes.map((n,i)=>{const tile=make('span',mode==='rhythm'||phase==='won'||(phase==='listen'&&show===i)||(phase==='play'&&i<index)?arrows[n]:'·');tile.className=(i===show?'lit ':'')+(mode==='rhythm'?(results[i]===0?'miss':results[i]>0?'correct':''):(i<index?'correct':''));return tile;}));}
        function stop(){timers.forEach(clearTimeout);timers=[];cancelAnimationFrame(raf);activeNotes.forEach(n=>{try{n.stop();}catch{}});activeNotes=[];}
        function finishRhythm(){phase='won';cancelAnimationFrame(raf);const score=Math.round(100*points/(song.notes.length*2));const improved=!practice&&record(id,score);status.textContent=`Rhythm score: ${score}% · ${score>=80?'Mastered!':'Keep practicing!'}${improved?' · New personal best':''}`;marker.style.left='100%';paint();}
        function tick(now){if(phase!=='rhythm')return;const elapsed=now-start;while(index<song.notes.length&&elapsed>(index+1)*song.beat+230){results[index++]=0;}if(index===song.notes.length){finishRhythm();return;}const target=(index+1)*song.beat;marker.style.left=`${Math.max(0,Math.min(100,50+(elapsed-target)/song.beat*50))}%`;paint(index);raf=requestAnimationFrame(tick);}
        function play(note){
            if(phase==='rhythm'){
                const elapsed=performance.now()-start;
                if(index>=song.notes.length)return;
                const value=timing(elapsed,(index+1)*song.beat);
                if(!value){status.textContent='Wait for the marker to reach the center.';return;}
                tone(note);const hit=song.notes[index]===note?value:0;results[index++]=hit;points+=hit;status.textContent=hit===2?'Perfect!':hit===1?'Good!':'Wrong note';if(index===song.notes.length)finishRhythm();else paint(index);return;
            }
            if(phase!=='play')return;tone(note);
            if(song.notes[index]!==note){index=0;status.textContent='Not quite. Try again or listen to the phrase.';paint();return;}
            index++;if(index===song.notes.length){phase='won';const awarded=!practice&&claim(id);status.textContent=awarded?'Beautiful! Received '+song.reward+'.':Developer.active?'Preview complete — no saved rewards.':'Practice complete!';paint();if(onSuccess)onSuccess();return;}
            status.textContent=index+' / '+song.notes.length+' notes matched';paint();
        }
        listen.onclick=()=>{stop();index=0;points=0;results=[];
            if(mode==='rhythm'){phase='rhythm';start=performance.now()+900;status.textContent='Get ready! Press each arrow when the marker reaches the center.';paint(0);raf=requestAnimationFrame(tick);return;}
            phase='listen';paint();status.textContent='Listen and watch the arrows…';song.notes.forEach((note,i)=>timers.push(setTimeout(()=>{tone(note);paint(i);},i*480)));timers.push(setTimeout(()=>{phase='play';paint();status.textContent='Your turn! Repeat the phrase.';},song.notes.length*480));};
        for(const note of ['Up','Left','Down','Right']){const b=make('button',arrows[note]);b.setAttribute('aria-label',note);b.onclick=()=>play(note);controls.append(b);}
        function key(e){const note=e.key.replace(/^Arrow/,'');if(e.key.startsWith('Arrow')&&tones[note]){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)play(note);}}
        close.onclick=()=>d.close();d.onclose=()=>{stop();window.removeEventListener('keydown',key,true);document.removeEventListener('visibilitychange',pause);d.remove();if(back)book();};
        function pause(){if(document.hidden){stop();phase='ready';index=0;status.textContent='Paused. Restart when ready.';paint();}}
        d.append(make('h2',song.title),make('p',mode==='rhythm'?'Rhythm challenge · press the highlighted arrow at the center line.':song.intro),board,track,status,controls,listen,close);
        if(mode==='rhythm')status.textContent='Match the beat. 80% earns mastery.';
        document.body.append(d);d.showModal();window.addEventListener('keydown',key,true);document.addEventListener('visibilitychange',pause);paint();
    }
    function book(){
        if(document.querySelector('dialog[open]'))return;
        const d=make('dialog');d.className='melody-book journal-dialog';
        d.append(make('h2','Melody Book'),make('p',`${Object.keys(songs).filter(done).length}/${Object.keys(songs).length} melodies learned · ${Object.keys(songs).filter(id=>best(id)>=80).length} mastered`));
        for(const [id,song] of Object.entries(songs)){
            const card=make('section');card.className='melody-entry';
            card.append(make('h3',discovered(id)?song.title:'Undiscovered melody'),make('p',song.location),make('small',done(id)?`Learned · Rhythm best ${best(id)}%${best(id)>=80?' · Mastered':''}`:discovered(id)?'Discovered · Return to the source to learn':'Not discovered'));
            function launch(mode,practice){d.onclose=()=>{d.remove();open(id,{practice,mode,back:true});};d.close();}
            if(discovered(id)){const b=make('button','Practice melody');b.onclick=()=>launch('memory',true);card.append(b);}
            if(done(id)){const b=make('button','Rhythm challenge');b.onclick=()=>launch('rhythm',false);card.append(b);}
            d.append(card);
        }
        const close=make('button','Close book');close.onclick=()=>d.close();d.append(close);d.onclose=()=>d.remove();document.body.append(d);d.showModal();
    }
    return {songs,done,discovered,best,eligible,timing,open,book};
})();
