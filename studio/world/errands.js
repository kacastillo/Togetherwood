// Permanent introductory errand. Paid groceries must be delivered to Maple.
const Errands = (() => {
    const data = Nature.data.errands ||= { stage: 'new' };
    const required = { Milk: 1, Butter: 1 };
    const reward = 35;
    function accept() {
        if (Developer.active || !Story.data.finished || data.stage !== 'new') return false;
        data.stage = 'active';
        Nature.save();
        return true;
    }
    function ready() {
        return data.stage === 'active' && Object.entries(required).every(([item, n]) => (Nature.data.bag[item] || 0) >= n);
    }
    function deliver() {
        if (Developer.active || !Story.data.finished || !ready()) return false;
        for (const [item,n] of Object.entries(required)) Nature.data.bag[item] -= n;
        Economy.data.coins += reward;
        data.stage = 'complete';
        Nature.save();
        return true;
    }
    function talk() {
        const dialog = document.createElement('dialog');
        dialog.className = 'journal-dialog';
        const title = document.createElement('h2');
        title.textContent = 'Maple · A little baking errand';
        const p = document.createElement('p');
        const button = document.createElement('button');
        const close = document.createElement('button');
        close.textContent = 'Close'; close.onclick = () => dialog.close();
        function render() {
            button.hidden = false;
            if (data.stage === 'new') {
                p.textContent = 'I’m making something for the garden picnic. Could you find milk and butter at the grocery? I’ll give you 35 coins when you bring them back.';
                button.textContent = 'Accept errand';
                button.onclick = () => { accept(); render(); };
            } else if (data.stage === 'complete') {
                p.textContent = 'Thank you! The picnic baking can begin.';
                button.hidden = true;
            } else {
                p.textContent = ready() ? 'You found both ingredients! Shall we start baking?' : 'Look for milk and butter in the chilled section. Put them in your basket, pay at checkout, then bring them here.';
                button.textContent = 'Deliver ingredients · 35 coins';
                button.disabled = !ready();
                button.onclick = () => { deliver(); render(); };
            }
        }
        dialog.append(title,p,button,close);
        dialog.onclose = () => dialog.remove();
        document.body.append(dialog); render(); dialog.showModal();
    }
    return {data,required,reward,accept,ready,deliver,talk};
})();
