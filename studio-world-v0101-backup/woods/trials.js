// Trial logic uses elapsed monotonic time, never the device calendar clock.
const WoodlandTrials = (() => {
    const flowers = [
        {name:'Pink',symbol:'♥',color:'#e99ab5',x:220,y:185},
        {name:'Yellow',symbol:'★',color:'#edce64',x:380,y:185},
        {name:'Blue',symbol:'◆',color:'#83b9df',x:540,y:185},
        {name:'Purple',symbol:'✿',color:'#b49bd4',x:220,y:355},
        {name:'White',symbol:'●',color:'#fff4df',x:380,y:355},
        {name:'Orange',symbol:'▲',color:'#efa66d',x:540,y:355}
    ];
    function create(kind,now,day){
        const order=Array.from({length:6},(_,i)=>(i*5+(day%6+6)%6)%6);
        return {kind,start:now+3000,round:0,order,status:'countdown'};
    }
    function logs(elapsed){
        const result=[];
        for(let i=0;i<12;i++){
            const age=elapsed-i*.82;
            if(age<-.6||age>4.6)continue;
            const horizontal=i%3!==2, reverse=i%2===1, speed=145+i*9;
            const lane=horizontal?120+(i*97)%310:155+(i*109)%450;
            const travel=Math.max(0,age)*speed;
            result.push({warning:age<0,horizontal,x:horizontal?(reverse?680-travel:80+travel):lane,y:horizontal?lane:(reverse?460-travel:85+travel)});
        }
        return result;
    }
    function tick(trial,now,player){
        if(!trial||['won','lost'].includes(trial.status))return;
        const elapsed=(now-trial.start)/1000;
        if(elapsed<0)return;
        trial.status='running';
        if(trial.kind==='timber'){
            if(logs(Math.min(elapsed,10)).some(l=>!l.warning&&Math.abs(player.x-l.x)<(l.horizontal?38:15)&&Math.abs(player.y-l.y)<(l.horizontal?15:38)))trial.status='lost';
            else if(elapsed>=10)trial.status='won';
        }else{
            while(trial.round<6&&elapsed>=(trial.round+1)*5){
                const f=flowers[trial.order[trial.round]];
                if(Math.hypot(player.x-f.x,player.y-f.y)>37){trial.status='lost';return;}
                trial.round++;
            }
            if(trial.round===6)trial.status='won';
        }
    }
    return {flowers,create,logs,tick};
})();
