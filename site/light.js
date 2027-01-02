'use strict';
// The lamps of the night. Everything with the class "lit" gets --on, from 0 (dark) to 1 (bright):
// by the mouse that comes near, and where there is no mouse by the middle of the screen and the finger.
// The style sheet turns --on into the opacity of ready-made glows, which costs a phone next to nothing.
// The same file lies in all three sites of NoorGhor.
{
  const lamps = document.getElementsByClassName('lit'), root = document.documentElement, now = new WeakMap();
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, soft = v => v * v * (3 - 2 * v);
  let mouse = null, finger = null, asked = false, gone = 0;

  // strings of bulbs: <div class="wire" data-n="bulbs" data-swags="bows">
  for (const w of document.querySelectorAll('.wire')) {
    const n = Number(w.dataset.n), bows = Number(w.dataset.swags || 1), svg = 'http://www.w3.org/2000/svg';
    const at = x => { const t = x * bows % 1; return 4 + 84 * 4 * t * (1 - t) * .9; };
    const s = document.createElementNS(svg, 'svg'), line = document.createElementNS(svg, 'path');
    s.setAttribute('viewBox', '0 0 100 100');
    s.setAttribute('preserveAspectRatio', 'none');
    line.setAttribute('d', Array.from({length: 24 * bows + 1}, (_, i) => `${i ? 'L' : 'M'}${(100 * i / 24 / bows).toFixed(2)} ${at(i / 24 / bows).toFixed(1)}`).join(''));
    s.append(line);
    w.append(s);
    for (let i = 0; i < n; i++) {
      const b = document.createElement('i'), x = (i + .5) / n;
      b.className = 'bulb lit';
      b.style.left = x * 100 + '%';
      b.style.top = at(x) + '%';
      w.append(b);
    }
  }

  // the one lamp of the page that is lit and put out by hand: a tap, and its light walks out over the whole page
  // and stays. The mouse, the finger and the scrolling go on lighting lamps just as before.
  const tap = document.querySelector('.tap');
  let reach = 0, want = 0, last = 0;
  const walk = time => {
    const step = (time - last) / (want ? 1500 : 800) * 2600;
    last = time;
    reach = want ? Math.min(want, reach + step) : Math.max(0, reach - step);
    light();
    if (reach !== want) requestAnimationFrame(walk);
  };
  if (tap) {
    const hint = document.createElement('span');
    hint.className = 'hint';
    tap.append(hint);
    const say = () => {
      const bn = root.lang !== 'en', on = tap.getAttribute('aria-pressed') === 'true';
      tap.setAttribute('aria-label', bn ? 'বাতি' : 'Lamp');
      hint.textContent = on ? bn ? 'আবার ছুঁলে নিভবে' : 'Tap to put out' : bn ? 'বাতিটা জ্বালান' : 'Light the lamp';
    };
    const turn = on => {
      tap.setAttribute('aria-pressed', on);
      root.classList.toggle('glowing', on);
      want = on ? 2600 : 0;
      say();
    };
    tap.addEventListener('click', () => {
      turn(!want);
      try { want ? localStorage.setItem('noor-lamp', 1) : localStorage.removeItem('noor-lamp'); } catch { /* private window */ }
      if (root.classList.contains('still')) { reach = want; return ask(); }
      last = performance.now();
      requestAnimationFrame(walk);
    });
    let kept = false;
    try { kept = !!localStorage.getItem('noor-lamp'); } catch { /* private window */ }
    turn(kept);
    reach = want;
    tap.hidden = false;
    new MutationObserver(say).observe(root, {attributes: true, attributeFilter: ['lang']});
  }

  // the light the visitor carries along
  const torch = document.createElement('i');
  torch.className = 'torch';
  torch.setAttribute('aria-hidden', 'true');
  document.body.append(torch);

  const away = (x, y, r) => Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
  function light() {
    asked = false;
    const w = innerWidth, h = innerHeight, all = [], from = reach && tap.getBoundingClientRect();
    for (const e of lamps) {
      const r = e.getBoundingClientRect();
      let v = 0;
      if (r.width && r.bottom > -60 && r.top < h + 60) {
        const dy = Math.max(r.top - h * .68, 0, h * .24 - r.bottom) / (h * .32), dx = Math.max(r.left - w * .72, 0, w * .28 - r.right) / (w * .42);
        v = soft(clamp(1 - Math.hypot(dx, dy)));
        if (mouse) v = Math.max(v * .3, soft(clamp(1.12 - away(mouse[0], mouse[1], r) / 300)));
        if (finger) v = Math.max(v, soft(clamp(1.15 - away(finger[0], finger[1], r) / 170)));
        if (reach) v = Math.max(v, .8 * clamp((reach - away(from.left + from.width / 2, from.top + from.height / 2, r)) / 200));
      }
      all.push([e, Math.round(v * 20) / 20]);
    }
    for (const [e, v] of all) {
      const was = now.get(e);
      if (was === v) continue;
      now.set(e, v);
      e.style.setProperty('--t', v > (was ?? 0) ? '.35s' : '1.3s'); // on at once, off slowly
      e.style.setProperty('--on', v);
      e.classList.toggle('on', v > .55);
    }
    const p = finger || mouse;
    if (p) torch.style.transform = `translate3d(${p[0]}px,${p[1]}px,0)`;
    torch.classList.toggle('on', !!p);
  }
  const ask = () => { if (!asked) { asked = true; requestAnimationFrame(light); } };

  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse = [e.clientX, e.clientY]; ask(); } }, {passive: true});
  root.addEventListener('pointerleave', () => { mouse = null; ask(); });
  const touch = e => { const t = e.touches[0]; if (t) { clearTimeout(gone); mouse = null; finger = [t.clientX, t.clientY]; ask(); } };
  addEventListener('touchstart', touch, {passive: true});
  addEventListener('touchmove', touch, {passive: true});
  for (const n of ['touchend', 'touchcancel']) addEventListener(n, () => { clearTimeout(gone); gone = setTimeout(() => { finger = null; ask(); }, 1100); }, {passive: true});
  addEventListener('scroll', ask, {passive: true});
  addEventListener('resize', ask);
  addEventListener('load', ask);
  new ResizeObserver(ask).observe(document.body);
  new MutationObserver(ask).observe(document.body, {childList: true, subtree: true});
  ask();
}
