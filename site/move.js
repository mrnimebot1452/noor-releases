'use strict';
// Things rise into place as the reader scrolls down and go back the same way when the reader
// scrolls up, as often as one likes: each movement hangs on the place of the page, not on a clock.
// The same file serves all three sites of NoorGhor (noor: tool/root/site and tool/shop; noor-policy).
// Only this script hides anything, so without it the page is simply there.
{
  const root = document.documentElement, soft = root.classList.contains('soft'), still = root.classList.contains('still');
  const up = 'translateY(54px)', left = 'translateX(-60px)', right = 'translateX(60px)';
  // what moves, where it comes from, and over how much of the screen's height (.3 when not said)
  const list = [
    ['.words h2,.in>h2,#s0 h2,.again h2,.top h2,.promises h2,.quick h2,.ask h2', 'words'],
    ['.part .when,.part .note,.get .say,.get .note,.again .say,#s0 .sub,.free,.top p,.ask p,.warn,.side', up],
    ['.part:not(.flip,.desk) dl>div,.two-up>div:first-child>.btn', left],
    ['.part.flip dl>div,.two-up>div:last-child>.btn', right],
    ['.desk dl>div,.more li,.two-up li,.ask details,.steps li,.g h3,.g p,.small li', up],
    ['.pair .ph:first-child', 'translate(-50px,110px) rotate(-8deg) scale(.9)', .5],
    ['.pair .ph:last-child', 'translate(50px,110px) rotate(8deg) scale(.9)', .5],
    ['.pcs>.win:first-child', 'perspective(1100px) translateY(110px) rotateX(24deg) scale(.92)', .5],
    ['.pcs>.mini', 'translate(90px,70px) scale(.8)', .5],
    ['.doors>.door', 'perspective(1100px) translateY(90px) rotateX(12deg) scale(.95)', .42],
    ['.item', 'translateY(46px) scale(.9)'],
    ['.again .fields', right],
    ['#plans', 'each'],
    ['.lead', 'translateX(-50px)'],
    ['.quick li,.tips li', 'translateY(60px) scale(.95)'],
    ['.promises li', 'translateY(70px) scale(.92)'],
    ['.cards .card:nth-child(odd),.door-card:nth-child(odd)', 'perspective(1100px) translate(-46px,100px) rotateX(14deg) rotate(-4deg) scale(.92)', .42],
    ['.cards .card:nth-child(even),.door-card:nth-child(even)', 'perspective(1100px) translate(46px,100px) rotateX(14deg) rotate(4deg) scale(.92)', .42],
    ['.q:nth-child(odd)', left],
    ['.q:nth-child(even)', right],
    ['#links', 'each'],
  ];
  const byPage = 'ViewTimeline' in self;
  let running = [], high = 0;

  const place = e => { let y = 0; for (; e; e = e.offsetParent) y += e.offsetTop; return y; };
  /** e comes in while the page moves from `start` to `start + span` (parts of the screen's height) after
      `seen` has reached the lower edge. Near the end of the page there is less way to go. */
  function tie(e, from, start, span, seen = e) {
    const h = innerHeight, top = place(seen), way = root.scrollHeight - top; // px that seen can still rise above the edge
    if (top < h * .96) return; // on the first screen everything simply stands there
    let a = start * h, b = (start + span) * h;
    if (b > way * .92) { const k = way * .92 / b; a *= k; b *= k; }
    const frames = [{opacity: 0, transform: soft ? 'translateY(16px)' : from, easing: 'cubic-bezier(.2,.7,.3,1)'}, {opacity: 1, offset: .6}, {opacity: 1, transform: 'none'}];
    // opacity is there early, so that words are never read half faded
    if (byPage) running.push({a: e.animate(frames, {fill: 'both', timeline: new ViewTimeline({subject: seen, axis: 'block'}), rangeStart: `cover ${a}px`, rangeEnd: `cover ${b}px`})});
    else {
      const m = e.animate(frames, {fill: 'both', duration: 1000});
      m.pause();
      running.push({a: m, from: top - h + a, span: b - a});
    }
  }
  function words(h) {
    if (!h.children.length) {
      h.replaceChildren(...h.textContent.split(/(\s+)/).map(w => {
        if (!w.trim()) return document.createTextNode(w);
        const s = document.createElement('span');
        s.textContent = w;
        s.className = 'word';
        return s;
      }));
      changed.observe(h, {childList: true});
    }
    [...h.children].forEach((s, i) => s.className === 'word' && tie(s, 'translateY(.9em) rotate(4deg)', .02 + i * .022, .24, h));
  }
  // another language puts other words into a heading
  const changed = new MutationObserver(l => { if (l.some(m => !m.target.querySelector('.word'))) later(); });

  function build() {
    for (const r of running) r.a.cancel();
    running = [];
    high = root.scrollHeight;
    const rows = new Map(); // things beside each other come one after the other
    for (const [what, from, span = .3] of list) for (const e of document.querySelectorAll(what)) {
      if (!e.offsetParent) continue;
      if (from === 'words') words(e);
      else for (const c of from === 'each' ? e.children : [e]) {
        const key = e.parentNode.className + Math.round(place(c)), i = rows.get(key) ?? 0;
        rows.set(key, i + 1);
        tie(c, from === 'each' ? 'translateY(70px) scale(.92)' : from, Math.min(i, 6) * .035, span);
      }
    }
    follow();
  }
  let asked = false, timer = 0;
  function follow() {
    asked = false;
    if (!byPage) for (const r of running) r.a.currentTime = Math.max(0, Math.min(1, (scrollY - r.from) / r.span)) * 1000;
  }
  const later = () => { clearTimeout(timer); timer = setTimeout(build, 60); };
  if (!still) {
    build();
    if (!byPage) addEventListener('scroll', () => { if (!asked) { asked = true; requestAnimationFrame(follow); } }, {passive: true});
    new ResizeObserver(() => { if (Math.abs(root.scrollHeight - high) > 4) later(); }).observe(document.body);
    addEventListener('resize', later);
    addEventListener('beforeprint', () => { for (const r of running) r.a.cancel(); });
  }

  // drawings rest while nobody sees them
  const view = new IntersectionObserver(l => { for (const x of l) x.target.classList.toggle('away', !x.isIntersecting); }, {rootMargin: '80px'});
  for (const e of document.querySelectorAll('.hero,.sky,.art,.scene,.night')) view.observe(e);

  // the switch at the foot of the page
  const b = document.createElement('button'), full = root.classList.contains('full');
  b.type = 'button';
  b.className = 'moving';
  const name = () => b.textContent = root.lang === 'en' ? full ? 'Turn animation off' : 'Turn animation on' : full ? 'অ্যানিমেশন বন্ধ করুন' : 'অ্যানিমেশন চালু করুন';
  b.onclick = () => {
    try { localStorage.setItem('noor-move', full ? '0' : '1'); } catch {}
    const u = new URL(location);
    u.searchParams.delete('move');
    u.hash = '';
    u.href === location.href ? location.reload() : location.replace(u);
  };
  name();
  new MutationObserver(name).observe(root, {attributeFilter: ['lang']});
  document.querySelector('footer .in').append(b);
}
