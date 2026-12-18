// Draws the gold course through the page and lights it up to where the reader is.
(() => {
  const main = document.querySelector('main'), svg = main.querySelector('.course');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rtl = document.documentElement.dir === 'rtl';
  let lit = [], length = 0, top = 0, height = 0, queued = false, start = 0;

  function draw() {
    const box = main.getBoundingClientRect(), w = box.width;
    height = box.height; top = box.top + scrollY;
    svg.setAttribute('viewBox', `0 0 ${w} ${height}`);
    // It leaves the coast road's lights, runs straight past each leg on the side its text leaves free, turns only in the
    // space between legs, and goes off the edge where the boat's wake comes in. It never crosses any text, least of all the verse.
    const side = x => rtl ? 1 - x : x, road = main.querySelector('.road').getBoundingClientRect();
    const at = [[side(w < 760 ? .98 : .5), road.bottom - box.top - 2]];
    for (const leg of main.querySelectorAll('[data-x]')) {
      const b = leg.getBoundingClientRect();
      let x = Number(leg.dataset.x);
      if (w < 760) x = x < .5 ? .02 : .98;
      const pad = parseFloat(getComputedStyle(leg).paddingTop) * .9, from = b.top - box.top;
      at.push([side(x), from + pad], [side(x), from + b.height - pad]);
    }
    at.push([side(1.02), height]);
    start = at[0][1];
    let d = `M${at[0][0] * w} ${start}`;
    for (let i = 1; i < at.length; i++) {
      const [x0, y0] = at[i - 1], [x1, y1] = at[i], m = (y1 - y0) / 2;
      d += `C${x0 * w} ${y0 + m} ${x1 * w} ${y1 - m} ${x1 * w} ${y1}`;
    }
    svg.querySelectorAll('path').forEach(p => p.setAttribute('d', d));
    lit = [...svg.querySelectorAll('.lit,.glow')];
    length = lit[0].getTotalLength();
    lit.forEach(p => { p.style.strokeDasharray = length; });
    light();
  }
  function light() {
    queued = false;
    const seen = still ? 1 : Math.min(1, Math.max(0, (scrollY + innerHeight * .72 - top - start) / (height - start)));
    lit.forEach(p => { p.style.strokeDashoffset = length * (1 - seen); });
  }
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(light); } }, { passive: true });
  new ResizeObserver(draw).observe(main);
  draw();
})();
