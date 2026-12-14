// Plays the opening storybook once for each character slot.
const Intro = (() => {
    let slot = 0;
    try { slot = JSON.parse(localStorage.getItem('togetherwood.illustrated.active.v1'))?.slot ?? 0; } catch {}
    const seen = () => (Story.data.introSlots || []).includes(slot);
    return {
        seen,
        markSeen() { if (!seen()) { (Story.data.introSlots ||= []).push(slot); Nature.save(); } },
    };
})();
if (location.pathname.includes('/world') && !Nature.demo && !Developer.active && !Intro.seen()) location.replace('../intro/');
