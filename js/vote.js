// The vote moment: five days in one loop (did it, showed up, a gap, the day after, did it). Tapping takes over.
(() => {
  const root = document.querySelector('[data-vote]');
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const [did, small] = root.querySelectorAll('.pair button');
  const num = $('.count b'), arc = $('.ring .a'), lay = $('.lay'), chain = $('.chain'), say = $('.say'), day = $('[data-day]'), ctl = $('.loop-ctl');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const START = 35, past = ['d', 'd', 's', 'd', 'd', 'g', 'd', 'd', 's', 'd'];
  const week = [
    ['Monday', 'd', 'One tap, after the cue.'],
    ['Tuesday', 's', 'A small day. One page counts the same.'],
    ['Wednesday', 'g', 'A gap. The 37 votes are still there.'],
    ['Thursday', 'd', 'Back the day after. Ply counts the comeback.'],
    ['Friday', 'd', 'One more thin layer.'],
  ];
  let votes = START, days = [...past], today = null, i = 0, timers = [], playing = false, visible = false;

  const label = (b, on, text, sub) => { b.setAttribute('aria-pressed', on); b.innerHTML = (on ? '✓ Voted' : text) + `<span>${on ? text + ' · tap to undo' : sub}</span>`; };
  function draw() {
    if (num.textContent !== String(votes)) {
      num.textContent = votes;
      num.classList.remove('pop'); void num.offsetWidth; num.classList.add('pop');
    }
    arc.style.strokeDashoffset = 100 - (votes / 66) * 100;
    lay.style.setProperty('--n', votes);
    label(did, today === 'd', 'Did it', 'read 10 pages');
    label(small, today === 's', 'Showed up', 'read 1 page');
    did.classList.toggle('other', today === 's'); small.classList.toggle('other', today === 'd');
    chain.innerHTML = [...days.slice(-10).map((d) => `<i class="${d}"></i>`), `<i class="now ${today ?? 'o'}"></i>`].join('');
  }
  function vote(kind) {
    if (today === kind) { today = null; votes--; } else { if (!today) votes++; today = kind; }
    draw();
  }
  const wait = (ms, f) => timers.push(setTimeout(f, ms));
  function step() {
    if (i === week.length) { i = 0; votes = START; days = [...past]; }
    const [name, kind, text] = week[i++];
    today = null; day.textContent = name; say.textContent = kind === 'g' ? text : 'After your coffee, read 10 pages.';
    draw();
    if (kind === 'g') return wait(2400, () => { days.push('g'); step(); });
    const b = kind === 'd' ? did : small;
    wait(900, () => b.classList.add('pressed'));
    wait(1060, () => { b.classList.remove('pressed'); vote(kind); say.textContent = text; });
    wait(3300, () => { days.push(kind); step(); });
  }
  function stop() { timers.forEach(clearTimeout); timers = []; did.classList.remove('pressed'); small.classList.remove('pressed'); }
  function set(on) {
    playing = on; stop(); ctl.textContent = on ? 'Pause the week' : 'Play a week of votes';
    if (on && visible) step();
  }
  for (const [b, k] of [[did, 'd'], [small, 's']]) b.addEventListener('click', () => {
    if (playing) set(false);
    vote(k);
    say.textContent = today ? (k === 'd' ? 'One vote for being a reader.' : 'Same vote. The small version counts.') : 'Vote removed.';
  });
  ctl.hidden = false;
  ctl.addEventListener('click', () => { if (!playing) { i = week.length; } set(!playing); });
  draw();
  playing = !still; ctl.textContent = playing ? 'Pause the week' : 'Play a week of votes';
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (!playing) return;
    stop(); if (visible) { i = week.length; step(); }
  }, { threshold: .35 }).observe($('.hcard'));
})();
