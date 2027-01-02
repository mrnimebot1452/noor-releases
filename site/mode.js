'use strict';
// Runs before the first picture. How much this page moves: "full", "soft" (the device asks for
// less movement: short, gentle steps) or "still" (the reader switched it off at the foot of the page).
// An address ending in ?move=1 or ?move=0 chooses too, and the browser remembers the choice.
// The same file lies in all three sites of NoorGhor.
{
  let m = new URLSearchParams(location.search).get('move');
  try {
    if (m === '0' || m === '1') localStorage.setItem('noor-move', m);
    else m = localStorage.getItem('noor-move');
  } catch {}
  document.documentElement.classList.add(m === '1' ? 'full' : m === '0' ? 'still' : matchMedia('(prefers-reduced-motion: reduce)').matches ? 'soft' : 'full');
}
