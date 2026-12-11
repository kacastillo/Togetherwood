// Persistent game time; preview controls never alter the saved clock.
const Climate = (() => {
    const seasons = ['Spring', 'Summer', 'Autumn', 'Winter'];
    const weatherOptions = ['Clear', 'Rain', 'Storm', 'Wind', 'Snow', 'Heat'];
    const data = Nature.data;
    data.minute = Number.isFinite(data.minute) ? Math.max(0, Math.min(1439, data.minute)) : 570;
    let previewTime = null, previewWeather = null;
    function season() { return seasons[Math.floor((data.day - 1) / 14) % 4]; }
    function weather() {
        const pool = {Spring:['Clear','Clear','Rain','Wind','Storm'], Summer:['Clear','Heat','Clear','Storm','Rain'], Autumn:['Wind','Clear','Rain','Wind','Storm'], Winter:['Snow','Clear','Snow','Wind','Clear']}[season()];
        return pool[Math.floor(((Math.imul(data.day + data.affinity * 17, 2654435761) >>> 0) / 4294967296) * pool.length)];
    }
    function advance(dt) {
        if (previewTime !== null) return;
        data.minute += dt * 2; // 12 real minutes per full game day.
        if (data.minute >= 1440) { data.minute -= 1440; data.day++; Nature.save(); }
    }
    function current() { return {minute: previewTime ?? data.minute, weather: previewWeather ?? weather(), season: season()}; }
    function format(m) { const h = Math.floor(m / 60); return (h % 12 || 12) + ':' + String(Math.floor(m % 60)).padStart(2,'0') + (h < 12 ? ' AM' : ' PM'); }
    function preview(time, weather) { previewTime = time === 'live' ? null : Number(time); previewWeather = weather === 'live' ? null : weather; }
    function isPreview() { return previewTime !== null || previewWeather !== null; }
    return {advance,current,format,preview,isPreview,weatherOptions};
})();
