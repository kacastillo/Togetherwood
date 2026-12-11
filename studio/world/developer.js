// Local development only. Preview URLs never change the saved research trail.
const Developer = (() => {
    const enabled = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
    const params = new URLSearchParams(location.search);
    const raw = params.get('preview');
    const index = enabled && raw !== null && /^\d+$/.test(raw) ? Number(raw) : null;
    const active = index !== null && index >= 0 && index < 16;
    return { enabled, active, index };
})();
