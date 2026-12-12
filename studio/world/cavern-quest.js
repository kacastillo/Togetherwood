// Persistent necklace quest; no rewards in developer or climate previews.
const CavernQuest = (() => {
    const data = Nature.data.cavern ||= { accepted:false, defeated:[], gems:false, found:false, returned:false };
    const pattern = ['amber','violet','cyan','rose'];
    const enemies = ['cap-a','cap-b','cap-c'];
    const live = () => Story.data.finished && !Developer.active && !Climate.isPreview();
    function accept(){if(!live()||data.accepted)return false;data.accepted=true;Nature.save();return true;}
    function defeat(id){if(!live()||!data.accepted||!enemies.includes(id)||data.defeated.includes(id))return false;data.defeated.push(id);Nature.save();return true;}
    function align(sequence){if(!live()||!data.accepted||data.gems||!enemies.every(id=>data.defeated.includes(id))||sequence.join(',')!==pattern.join(','))return false;data.gems=true;Nature.save();return true;}
    function collect(){if(!live()||!data.accepted||!data.gems||!enemies.every(id=>data.defeated.includes(id))||data.found)return false;data.found=true;Nature.data.bag['Hannah’s Necklace']=1;Nature.save();return true;}
    function deliver(){if(!live()||!data.found||data.returned||!(Nature.data.bag['Hannah’s Necklace']>0))return false;data.returned=true;Nature.data.bag['Hannah’s Necklace']--;Nature.data.bag['Stardust Compost']=(Nature.data.bag['Stardust Compost']||0)+2;Nature.save();return true;}
    return {data,pattern,enemies,accept,defeat,align,collect,deliver};
})();
