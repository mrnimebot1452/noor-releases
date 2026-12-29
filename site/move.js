'use strict';
// Things rise into place as the reader scrolls. The same file serves both sites
// (tool/root/site/move.js and tool/shop/move.js); run tool/site_preview.py after a change.
// Only this script hides anything, so without it the page is simply there.
{
  const up = 'translateY(54px)', left = 'translateX(-68px)', right = 'translateX(68px)';
  // what moves, where it comes from, and if it is big: big things wait until more of them is in view
  const list = [
    ['.words h2,.in>h2,#s0 h2,.again h2', 'words'],
    ['.part .when,.part .note,.get .say,.get .note,.again .say,#s0 .sub,.free', up],
    ['.part:not(.flip,.desk) dl>div,.two-up>div:first-child>.btn', left],
    ['.part.flip dl>div,.two-up>div:last-child>.btn', right],
    ['.desk dl>div,.more li,.two-up li,.ask details,.steps li,.g h3,.g p,.small li', up],
    ['.pair .ph:first-child', 'translate(-60px,110px) rotate(-8deg) scale(.9)', true],
    ['.pair .ph:last-child', 'translate(60px,110px) rotate(8deg) scale(.9)', true],
    ['.pcs>.win:first-child', 'perspective(1100px) translateY(110px) rotateX(24deg) scale(.92)', true],
    ['.pcs>.mini', 'translate(90px,70px) scale(.8)', true],
    ['.door', 'perspective(1100px) translateY(90px) rotateX(12deg) scale(.95)'],
    ['.side', up],
    ['.g>img', 'translateY(60px) scale(.94)'],
    ['.strip i', 'translateY(100%)'],
    ['.icons img', 'translateY(50px) scale(.5)'],
    ['.again .fields', right],
    ['#plans', 'cards'],
  ];
  const waiting = new Map(), ease = 'cubic-bezier(.16,1,.3,1)';

  const rise = (e, from, delay, duration = 900) =>
    e.animate([{opacity: 0, transform: from}, {opacity: 1, offset: .55}, {opacity: 1, transform: 'none'}], {duration, delay, easing: ease, fill: 'backwards'});

  /** A heading comes word by word; afterwards it is plain text again. */
  function words(h, delay) {
    if (h.children.length) return rise(h, up, delay);
    const spans = h.textContent.split(/(\s+)/).map(w => {
      if (!w.trim()) return document.createTextNode(w);
      const s = document.createElement('span');
      s.textContent = w;
      s.className = 'word';
      return s;
    });
    h.replaceChildren(...spans);
    let last;
    spans.filter(s => s.className).forEach((s, i) => last = rise(s, 'translateY(.9em) rotate(4deg)', delay + i * 75));
    // the language may have been changed meanwhile: then the spans are gone already
    if (last) last.onfinish = () => { if (last.effect.target.parentNode === h) h.textContent = h.textContent; };
  }

  /** The plans of the shop come from the server, sometimes after the reader is here. */
  function cards(box, delay) {
    const go = () => [...box.children].forEach((c, i) => rise(c, 'translateY(70px) scale(.92)', delay + i * 110));
    if (box.children.length) return go();
    const late = new MutationObserver(() => { late.disconnect(); go(); });
    late.observe(box, {childList: true});
  }

  function show(e, delay) {
    const from = waiting.get(e);
    if (!from) return;
    waiting.delete(e);
    near.unobserve(e);
    far.unobserve(e);
    e.classList.remove('wait');
    if (delay === undefined) return;
    from === 'words' ? words(e, delay) : from === 'cards' ? cards(e, delay) : rise(e, from, delay);
  }
  const all = () => { for (const e of [...waiting.keys()]) show(e); };

  /** Gone below the screen again: it waits once more, so it plays each time the reader comes down to it.
      Nobody sees this happen, and on the way up everything stands still. */
  function below(entries) {
    for (const x of entries) {
      const e = x.target;
      if (x.isIntersecting || waiting.has(e) || !x.rootBounds || x.boundingClientRect.top < x.rootBounds.bottom || e.contains(document.activeElement)) continue;
      const [from, big] = home.get(e);
      waiting.set(e, from);
      e.classList.add('wait');
      (big ? far : near).observe(e);
    }
  }

  function seen(entries) {
    entries.filter(x => x.isIntersecting && waiting.has(x.target)).forEach((x, i) => show(x.target, Math.min(i, 8) * 80));
    // jumped over by a link: already there when the reader comes back up
    for (const e of [...waiting.keys()]) if (e.getClientRects().length && e.getBoundingClientRect().bottom < 0) show(e);
  }

  const home = new Map(); // where each one comes from, for the next time
  let near, far, under;
  // A phone with animations switched off (battery saver does it too) gets a still page.
  // An address ending in ?move=1 asks for the movement all the same. The browser remembers it, so
  // the next page and the other sites of Noor move as well; ?move=0 forgets it.
  let asked = new URLSearchParams(location.search).get('move');
  try {
    if (asked === '1') localStorage.setItem('noor-move', '1');
    else if (asked === '0') localStorage.removeItem('noor-move');
    asked = asked !== '0' && localStorage.getItem('noor-move') === '1' || asked === '1';
  } catch { asked = asked === '1'; }
  document.documentElement.classList.toggle('moving', asked);
  if (asked) for (const s of document.styleSheets) for (const r of s.cssRules) {
    if (r.media?.mediaText.includes('prefers-reduced-motion')) r.media.mediaText = r.media.mediaText.includes('no-preference') ? 'all' : 'not all';
  }
  if (asked || !matchMedia('(prefers-reduced-motion: reduce)').matches) try {
    near = new IntersectionObserver(seen, {rootMargin: '0px 0px -7% 0px'});
    far = new IntersectionObserver(seen, {rootMargin: '0px 0px -22% 0px'});
    under = new IntersectionObserver(below, {rootMargin: '9999px 0px 180px 0px'});
    for (const [what, from, big] of list) for (const e of document.querySelectorAll(what)) {
      waiting.set(e, from);
      home.set(e, [from, big]);
      e.classList.add('wait');
      (big ? far : near).observe(e);
      under.observe(e);
    }
    // the end of the page: nothing may still be waiting
    let atEnd = false;
    const end = new IntersectionObserver(x => { atEnd = x.at(-1).isIntersecting; if (atEnd) setTimeout(() => atEnd && all(), 1500); });
    end.observe(document.querySelector('footer'));
    addEventListener('beforeprint', all);
    document.addEventListener('focusin', e => { for (const w of [...waiting.keys()]) if (w.contains(e.target)) show(w); });
  } catch { for (const e of document.querySelectorAll('.wait')) e.classList.remove('wait'); }
}
