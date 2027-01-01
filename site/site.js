'use strict';
{
  // the site was once one page: old addresses go on to the page that has it now
  const moved = document.body.className === 'home' && {'#what': 'features/', '#pcapp': 'pc/', '#ask': 'questions/', '#get': 'download/'}[location.hash];
  if (moved) location.replace(moved + location.search);
  // stars and mustard flowers: dots at places that stay the same on every visit
  let seed = 7;
  const r = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const dots = (n, f) => Array.from({length: n}, f).map(([x, y]) => `M${x.toFixed(0)} ${y.toFixed(0)}h.01`).join('');
  blooms1.setAttribute('d', dots(150, () => [r() * 1440, 30 + r() * 34]));
  blooms2.setAttribute('d', dots(90, () => [r() * 1440, 62 + r() * 50]));

  const $ = i => document.getElementById(i), agent = navigator.userAgent, root = document.documentElement;
  const touch = matchMedia('(pointer: coarse)').matches;
  // the front page: a word for iPhones, and the right button first; the download page: the right column first
  if (!$('tip')) {
    if (/Windows/i.test(agent)) document.querySelector('.two-up')?.classList.add('pcfirst');
  } else if (/iPhone|iPad/i.test(agent) || /Macintosh/.test(agent) && navigator.maxTouchPoints > 1) {
    const bn = 'আইফোনের জন্য নূর এখনো আসেনি। অ্যান্ড্রয়েড ফোন আর উইন্ডোজ পিসিতে পাবেন।', en = 'Noor is not on iPhone yet. You can get it on Android phones and Windows PCs.';
    $('tip').textContent = root.lang === 'en' ? en : bn;
    if (root.lang !== 'en') $('tip').dataset.en = en;
  } else if (/Windows/i.test(agent)) {
    const a = $('top').querySelector('.a'), w = $('top').querySelector('.w');
    a.classList.add('two');
    w.classList.remove('two');
    a.before(w);
  }

  // the "Desktop site" switch of a phone browser: a wide page on a small screen
  const far = () => root.classList.toggle('far', touch && innerWidth > 860 && (Math.min(screen.width, screen.height) < 600 || (visualViewport?.scale ?? 1) < .7));
  far();
  addEventListener('load', far);

  // Bangla is in the page itself, English waits in data-en; ?lang=en opens it in English.
  // The pages under en/ are in English for good: their button leads to the same page in Bangla.
  const to = $('lang').dataset.to;
  const words = [...document.querySelectorAll('[data-en]')], pics = [...document.querySelectorAll('[data-alt]')];
  for (const e of words) e.bn = e.innerHTML;
  for (const e of pics) e.bn = e.alt;
  function speak(en) {
    root.lang = en ? 'en' : 'bn';
    for (const e of words) e.innerHTML = en ? e.dataset.en : e.bn;
    for (const e of pics) e.alt = en ? e.dataset.alt : e.bn;
    $('lang').textContent = en ? 'বাংলা' : 'English';
    $('lang').lang = en ? 'bn' : 'en';
  }
  // stars stay clear of the words: a dot beside a Bangla letter can turn it into another one
  const spots = Array.from({length: 170}, () => [r(), r() ** 1.500]);
  function stars() {
    for (const s of document.querySelectorAll('.st')) {
      const sky = s.closest('.sky'), at = sky.getBoundingClientRect();
      const text = [...sky.querySelectorAll('h1,h2,.words p,.chips a,dt,dd,.btn,header a,button')].map(e => e.getBoundingClientRect());
      const n = Math.min(170, 50 + at.width / 14), high = Math.min(at.height, 900);
      s.setAttribute('d', spots.slice(0, n).map(([x, y]) => [x * at.width, y * high])
        .filter(([x, y]) => !text.some(b => x > b.left - at.left - 10 && x < b.right - at.left + 10 && y > b.top - at.top - 10 && y < b.bottom - at.top + 10))
        .map(([x, y]) => `M${x.toFixed(0)} ${y.toFixed(0)}h.01`).join(''));
    }
  }
  let saved;
  try { saved = localStorage.getItem('noor-lang'); } catch {}
  const asked = new URLSearchParams(location.search).get('lang');
  if (asked) try { localStorage.setItem('noor-lang', asked === 'en' ? 'en' : 'bn'); } catch {} // the next page follows
  if (!to) speak((asked || saved) === 'en');
  const watch = new ResizeObserver(stars);
  watch.observe(document.body);
  setTimeout(stars, 1300); // the words of the first screen have landed now
  $('lang').onclick = () => {
    if (to) return location.assign(to + location.hash);
    const en = root.lang !== 'en';
    speak(en);
    stars();
    try { localStorage.setItem('noor-lang', en ? 'en' : 'bn'); } catch {}
  };
}
