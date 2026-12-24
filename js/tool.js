// The habit builder. Everything happens in this tab: nothing is sent or stored. A shared link keeps the plan after the #.
(() => {
  const root = document.querySelector('[data-tool]');
  if (!root) return;
  const starters = JSON.parse(document.getElementById('starters').textContent);
  const f = Object.fromEntries(['id', 'habit', 'tiny', 'anchor', 'place'].map((k) => [k, document.getElementById('f-' + k)]));
  const out = (k) => root.querySelector(`[data-out="${k}"]`);
  const chips = (k) => root.querySelector(`[data-chips="${k}"]`);
  const hint = document.getElementById('h-id'), tinyHint = document.getElementById('h-tiny'), ok = root.querySelector('.ok');
  const HINT = hint.textContent, TINY = tinyHint.textContent;
  const clean = (s) => s.trim().replace(/\s+/g, ' ').replace(/[.,;:!]+$/, '');
  const an = (s) => (/^[aeiou]/i.test(s) && !/^(uni|use|one|eu)/i.test(s) || /^(hour|honest|heir)/i.test(s) ? 'an ' : 'a ') + s;
  const who = (s) => clean(s).replace(/^i(['’]m| am)\s+/i, '').replace(/^(an?|the)\s+/i, '');

  // First steps by kind of habit; the first match wins.
  const kinds = [
    [/\b(read|book|pages?)\b/, ['read 1 page', 'open the book', 'read one paragraph']],
    [/\b(run|jog|running)\b/, ['put my running shoes on', 'step outside in my kit', 'run to the end of the street']],
    [/\b(walk|steps|hike)\b/, ['walk to the end of the street', 'put my shoes on', 'walk one lap of the room']],
    [/\b(gym|lift|weights|work ?out|exercise|train|strength|push-?ups?|squats?|sit-?ups?|plank)\b/, ['put my gym clothes on', 'do one set', 'do 2 push-ups']],
    [/\b(yoga|stretch|pilates|mobility)\b/, ['roll out the mat', 'touch my toes once', 'hold one stretch']],
    [/\b(medit\w*|breath\w*|mindful\w*|sit quietly)\b/, ['take 3 slow breaths', 'sit down and close my eyes', 'breathe for one minute']],
    [/\b(journal|diary|gratitude|grateful)\b/, ['write the date and one line', 'write one good thing', 'open the notebook']],
    [/\b(write|blog|novel|words|draft)\b/, ['write one sentence', 'open the draft', 'reread my last line']],
    [/\b(study|revise|homework|exam|course|learn to|notes)\b/, ['open my notes', 'read one heading', 'answer one question']],
    [/\b(spanish|french|german|italian|japanese|korean|chinese|mandarin|hindi|portuguese|arabic|language|vocab\w*)\b/, ['review 3 words', 'say one sentence aloud', 'open the app and do one card']],
    [/\b(guitar|piano|violin|drums|music|sing|scales|instrument)\b/, ['play one chord', 'tune up', 'play one scale']],
    [/\b(draw|paint|sketch|art)\b/, ['draw one line', 'open the sketchbook', 'sketch one object']],
    [/\b(cook|dinner|meal|salad|vegetables?|lunch|breakfast)\b/, ['chop one vegetable', 'put a pan on the stove', 'wash one thing']],
    [/\b(water|drink|hydrate)\b/, ['fill the glass', 'drink three sips', 'put the bottle on my desk']],
    [/\b(clean|tidy|kitchen|dishes|laundry|declutter|dust|vacuum)\b/, ['clear one surface', 'put one thing away', 'fold one pair of socks']],
    [/\b(sleep|bed|bedtime)\b/, ['plug my phone in outside the bedroom', 'turn off one light', 'brush my teeth']],
    [/\b(wake|alarm|early|curtains)\b/, ['sit up, feet on the floor', 'open the curtains', 'stand up once']],
    [/\b(call|friend|family|message|text)\b/, ['send one message', 'open the chat', 'write one line to one person']],
    [/\b(budget|spend\w*|sav(e|ing)|money|invest)\b/, ['log one purchase', 'open the banking app', 'move one small amount']],
    [/\b(floss|teeth)\b/, ['floss one tooth', 'take the floss out', 'floss the front teeth']],
    [/\b(code|program\w*|project|build|side)\b/, ['open the file', 'write one line', 'write down the next step']],
  ];
  const single = { pages: 'page', minutes: 'minute', words: 'word', times: 'time', sets: 'set', reps: 'rep', miles: 'mile', chapters: 'chapter', hours: 'minute', hour: 'minute', kilometres: 'kilometre', kilometers: 'kilometer', lines: 'line', poses: 'pose', songs: 'song', laps: 'lap', emails: 'email' };
  function shrink(h) {
    const ideas = [];
    const kind = kinds.find(([re]) => re.test(h.toLowerCase()));
    if (kind) ideas.push(...kind[1]);
    const cut = h.replace(/\b(\d[\d,.]*|an?|one|two|three|five|ten|fifteen|twenty|thirty)\s+([a-z]+)/i, (m, n, w) => { const s = single[w.toLowerCase()]; return s ? `1 ${s}` : m; });
    if (cut !== h && !/1 (word|mile|kilomet)/.test(cut) && !ideas.includes(cut)) kind ? ideas.push(cut) : ideas.unshift(cut);
    if (!ideas.length) ideas.push(`start to ${h} for two minutes`, 'get out what I need', 'do the first step only');
    return ideas.slice(0, 4);
  }
  const RESULT = /\b(\d+|lose|losing|lost|weight|kilos?|kgs?|pounds?|lbs?|money|rich|promotion|abs|thin|skinny|six.?pack|finish|marathon time|followers)\b/i;

  let touched = false; // the two-minute version was typed by hand, so the habit no longer overwrites it
  function draw() {
    const id = who(f.id.value), habit = clean(f.habit.value).replace(/^(i will|to)\s+/i, ''), tiny = clean(f.tiny.value).replace(/^(i will|to)\s+/i, ''), anchor = clean(f.anchor.value).replace(/^after\s+(i\s+)?/i, ''), place = clean(f.place.value).replace(/^(at|in|on)\s+/i, '');
    const prep = (clean(f.place.value).match(/^(at|in|on)\s/i) || ['at '])[0].trim().toLowerCase();
    const result = RESULT.test(id);
    hint.textContent = result ? 'That sounds like a result. Who is the person who gets it?' : HINT; hint.classList.toggle('warn', result);
    const mins = tiny.match(/(\d+)\s*(min|hour)/i), big = mins && (/hour/i.test(mins[2]) || +mins[1] > 2);
    tinyHint.textContent = big ? 'That’s more than two minutes. What’s the first step of it?' : TINY; tinyHint.classList.toggle('warn', !!big);
    out('id').textContent = id ? `I am ${an(id)}` : 'I am a …';
    out('plan').textContent = `After I ${anchor || '…'}, I will ${habit || '…'}${place ? ` ${prep} ${place}` : ''}.`;
    out('tiny').textContent = `I will ${tiny || '…'}. It counts the same.`;
    for (const [k, v] of [['id', id], ['tiny', tiny], ['anchor', anchor]]) chips(k).querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.textContent === v));
  }
  function ideas() {
    const h = clean(f.habit.value);
    chips('tiny').replaceChildren(...(h ? shrink(h) : []).map((t) => Object.assign(document.createElement('button'), { type: 'button', textContent: t })));
  }
  const text = () => `${out('id').textContent}.\n${out('plan').textContent}\nOn a bad day: ${out('tiny').textContent}\nIf I miss a day, I do the small one tomorrow.`;
  root.addEventListener('input', (e) => {
    if (e.target === f.tiny) touched = true;
    if (e.target === f.habit) { ideas(); if (!touched) f.tiny.value = clean(f.habit.value) ? shrink(clean(f.habit.value))[0] : ''; }
    ok.textContent = ''; draw();
  });
  root.querySelector('form').addEventListener('submit', (e) => e.preventDefault());
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const k = b.closest('[data-chips]')?.dataset.chips;
    if (k === 'id') { [f.id.value, f.habit.value, f.tiny.value, f.anchor.value, f.place.value] = starters.find((s) => s[0] === b.textContent); touched = false; ideas(); }
    else if (k) { f[k].value = b.textContent; if (k === 'tiny') touched = true; }
    if (k) { ok.textContent = ''; return draw(); }
    if (b.dataset.act === 'print') return print();
    const link = b.dataset.act === 'link';
    const url = location.href.split('#')[0] + '#' + new URLSearchParams(Object.entries(f).map(([n, el]) => [n, el.value]));
    try { await navigator.clipboard.writeText(link ? url : text()); ok.textContent = link ? 'Link copied. Anyone with it can read your plan.' : 'Plan copied.'; }
    catch { ok.textContent = 'Your browser blocked copying. Select the plan and copy it instead.'; }
  });
  const shared = new URLSearchParams(location.hash.slice(1));
  if (shared.has('habit')) { for (const k in f) if (shared.has(k)) f[k].value = shared.get(k).slice(0, f[k].maxLength); touched = true; }
  ideas(); draw();
})();
