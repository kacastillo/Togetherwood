// Local device time; previews never alter the live calendar.
const Climate = (() => {
    const seasons = ['Spring', 'Summer', 'Autumn', 'Winter'];
    const weatherOptions = ['Clear', 'Rain', 'Storm', 'Wind', 'Snow', 'Heat'];
    const data = Nature.data;
    let previewTime = null, previewWeather = null;
    function season(now = new Date()) { return seasons[Math.floor(((now.getMonth() + 10) % 12) / 3)]; }
    function weatherForDay(day) {
        const utc = new Date(day * 86400000);
        const date = new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate(), 12);
        const pool = {Spring:['Clear','Clear','Rain','Wind','Storm'], Summer:['Clear','Heat','Clear','Storm','Rain'], Autumn:['Wind','Clear','Rain','Wind','Storm'], Winter:['Snow','Clear','Snow','Wind','Clear']}[season(date)];
        return pool[Math.floor(((Math.imul(day + data.affinity * 17, 2654435761) >>> 0) / 4294967296) * pool.length)];
    }
    function advance() { Nature.syncDate(); }
    function current(now = new Date()) {
        Nature.syncDate(now);
        return { minute: previewTime ?? (now.getHours() * 60 + now.getMinutes() + now.getSeconds()/60),
            weather: previewWeather ?? weatherForDay(data.day), season: season(now),
            date: now.toLocaleDateString(undefined, {weekday:'short', month:'short', day:'numeric'}) };
    }
    function format(m) { const h = Math.floor(m / 60); return (h % 12 || 12) + ':' + String(Math.floor(m % 60)).padStart(2,'0') + (h < 12 ? ' AM' : ' PM'); }
    function preview(time, weather) { previewTime = time === 'live' ? null : Number(time); previewWeather = weather === 'live' ? null : weather; }
    function isPreview() { return previewTime !== null || previewWeather !== null; }
    return {weatherForDay,advance,current,format,preview,isPreview,weatherOptions};
})();
