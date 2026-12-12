// Independent habitat experiments: learned melodies provide observations, not magic keys.
const WoodlandSecrets = (() => {
    const definitions = {
        honey: {title:'Waxroot Grotto', clue:'Listen for the hum near the entrance trail.', color:'#e6c37b', ground:'#c8b17b', theme:'cave', reward:'Waxroot Field Sample', question:'Which arrangement supports the pollinators through the whole season?', choices:['One flower variety in a single patch','Several flowering varieties with staggered bloom times','Remove all flowers around the hive'], answer:1, result:'A chain of flowering plants links the sheltered hive beds.'},
        memory: {title:'Root Archive', clue:'Look for a spiral of roots near the entrance trail.', color:'#b8a5d9', ground:'#9da58c', theme:'grove', reward:'Root Archive Field Sample', question:'How should fragile woodland records be preserved?', choices:['Record the location and leave the original intact','Remove every original from its habitat','Expose the pages to rain'], answer:0, result:'Protected root niches reveal a new collection of living records.'},
        whisper: {title:'Quietflower Courtyard', clue:'A cluster of bell-shaped flowers grows by the trail.', color:'#e9aec9', ground:'#b6cda2', theme:'garden', reward:'Quietflower Field Sample', question:'The flowers respond to gentle vibrations. What is the best experiment?', choices:['Play all notes at maximum volume','Change every condition at once','Compare quiet pulses while keeping light and water constant'], answer:2, result:'Flowering screens unfold to create a sheltered listening garden.'},
        colorless: {title:'Pigment Nursery', clue:'Look for an unusual pale patch beside the trail.', color:'#dbb2d6', ground:'#bfc0b8', theme:'garden', reward:'Pigment Field Sample', question:'How can you discover which condition changes the plants’ pigment?', choices:['Mix all treatments together','Compare identical plants with one changed condition','Paint every leaf the same color'], answer:1, result:'Separate experimental beds bloom in their own colors.'},
        reflection: {title:'Stillwater Cascade', clue:'Watch for ripples near the entrance trail.', color:'#a7d8e0', ground:'#9fc3c3', theme:'cascade', reward:'Stillwater Field Sample', question:'Which observation helps separate a reflection from an object below water?', choices:['Observe from two viewpoints and compare the change','Only look at the brightest spot','Throw stones until the water is cloudy'], answer:0, result:'A calm pool forms beside a protected stepping-stone route.'},
        cloud: {title:'Driftseed Terrace', clue:'Look for drifting seed fluff beside the trail.', color:'#d5c5ef', ground:'#e3d9eb', theme:'island', reward:'Driftseed Field Sample', question:'How can you establish a garden in a windy habitat?', choices:['Use a single tall exposed planter','Remove every low plant','Use sheltered beds and low windbreaks'], answer:2, result:'Windbreaks shelter a new floating seed garden.'}
    };
    const preview = new Set();
    const complete = id => Developer.active ? preview.has(id) : !!Nature.data.habitatSecrets?.[id];
    const attuned = id => !!Nature.data.habitatAttunements?.[id];
    function attune(id) {
        if (Developer.active || !eligible(id) || attuned(id)) return false;
        (Nature.data.habitatAttunements ||= {})[id] = true;
        Nature.save(); return true;
    }
    const eligible = id => !!definitions[id] && (Nature.demo || (Research.done(id) && Melodies.done(id)));
    function claim(id, choice) {
        const d = definitions[id];
        if (!d || choice !== d.answer || !eligible(id) || !attuned(id) || Developer.active || complete(id)) return false;
        (Nature.data.habitatSecrets ||= {})[id] = true;
        Nature.data.bag[d.reward] = (Nature.data.bag[d.reward] || 0) + 1;
        Nature.save();
        return true;
    }
    function open(id, onChange) {
        const d = definitions[id];
        if (!d || document.querySelector('dialog[open]')) return;
        const dialog = document.createElement('dialog');
        dialog.className = 'journal-dialog';
        const add = (tag, value) => { const n = document.createElement(tag); n.textContent = value; dialog.append(n); return n; };
        add('h2', d.title);
        add('p', 'Habitat field experiment · use your research and learned melody as observations.');
        const status = add('p', complete(id) ? d.result : d.question);
        status.setAttribute('role','status');
        if (!complete(id)) d.choices.forEach((choice, i) => {
            const button = add('button', choice);
            button.onclick = () => {
                if (i !== d.answer) { status.textContent = 'Try another approach. '+d.question; return; }
                if (Developer.active) { preview.add(id); status.textContent = 'Correct — preview only. '+d.result; dialog.querySelectorAll('button[data-choice]').forEach(b=>b.disabled=true);onChange();return; }
                if (claim(id, i)) { status.textContent = d.result+' Received '+d.reward+'.'; dialog.querySelectorAll('button[data-choice]').forEach(b=>b.disabled=true); onChange(); }
            };
            button.dataset.choice = String(i);
        });
        add('button','Return to exploration').onclick = () => dialog.close();
        dialog.onclose = () => dialog.remove();
        document.body.append(dialog); dialog.showModal();
    }
    return {definitions, complete, eligible, attuned, attune, claim, open};
})();
