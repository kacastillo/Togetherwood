// Hannah is a stationary service NPC, not a recruitable resident.
const Hannah = (() => {
    const data = Nature.data.hannah ||= { completed: false };
    const samples = ['Waxroot Field Sample', 'Quietflower Field Sample'];
    function ready() {
        return samples.every(name => (Nature.data.bag[name] || 0) > 0);
    }
    function claim() {
        if (!Story.data.finished || Developer.active || Climate.isPreview() || data.completed || !ready()) return false;
        data.completed = true;
        Nature.data.bag['Bloom Boost'] = (Nature.data.bag['Bloom Boost'] || 0) + 2;
        Nature.save();
        return true;
    }
    function talk() {
        const d = document.createElement('dialog');
        d.className = 'finn-dialog hannah-dialog';
        d.setAttribute('aria-label', 'Conversation with Hannah');
        const portrait = document.createElement('div');
        portrait.className = 'finn-portrait hannah-portrait';
        const img = document.createElement('img');
        img.src = 'assets/characters/hannah/portrait.png'; img.alt = '';
        portrait.append(img); d.append(portrait);
        const content = document.createElement('section'); content.className = 'finn-message'; d.append(content);
        function add(tag, value) { const e = document.createElement(tag); e.textContent = value; content.append(e); return e; }
        function render() {
            content.replaceChildren();
            add('h2', 'Hannah · Local witch');
            add('p', data.completed ? 'Your observations have helped me understand the woodland blooms. Use the mixture on a watered plant when you need a little help.' : 'Magic begins with noticing small things. Bring your field notes from Waxroot Grotto and Quietflower Courtyard. We can study them together without taking your samples.');
            if (!data.completed) {
                add('p', samples.map(name => `${Nature.data.bag[name] > 0 ? '✓' : '○'} ${name}`).join(' · '));
                const b = add('button', 'Study samples · receive 2 Bloom Boost');
                b.disabled = !ready() || !Story.data.finished || Developer.active || Climate.isPreview();
                b.onclick = () => { if (claim()) render(); };
            }
            const close = add('button', 'Continue ▾'); close.onclick = () => d.close();
        }
        d.onclose = () => d.remove(); document.body.append(d); render(); d.showModal();
    }
    return { data, ready, claim, talk };
})();
