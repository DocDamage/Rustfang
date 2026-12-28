// Still panels take over the screen between bouts. No simulation or real-time damage under them.
import { make, fill, textSetter } from './dom.js';

export function createBook(root, game, home) {
  const art = make('img');
  art.alt = '';
  const label = make('h2');
  const line = make('p');
  const skip = make('button');
  const nextPage = make('button', '', 'Next panel');
  const exit = make('button', '', 'Return to title');
  const counter = make('span');
  const ticket = fill(make('div', 'six-fresh'), ...Array.from({ length: 6 }, () => make('i', '', 'ADMIT ONE')));
  const wheel = make('div', 'last-wheel');
  for (let i = 0; i < 12; i++) {
    const spoke = make('i');
    spoke.style.transform = 'rotate(' + i * 30 + 'deg)';
    wheel.append(spoke);
  }
  const page = fill(make('section', 'story-page'), art, ticket, wheel, fill(make('article'), label, line),
    fill(make('footer'), counter, nextPage, exit, skip));
  const hint = make('span');
  const bar = make('i');
  const header = make('b');
  const meter = fill(make('div', 'last-ride'), header, fill(make('div'), bar), hint);
  const gear = make('div', 'tour-gauge');
  const status = textSetter(hint);
  const name = textSetter(header);
  const resource = textSetter(gear);
  root.append(page, meter, gear);
  let after = null;
  let deck = [];
  let at = 0;
  let left = 0;
  let retry = false;
  function close() {
    after = null;
    page.classList.remove('open');
  }
  function display() {
    const now = deck[at];
    left = now.time;
    retry = !Number.isFinite(left);
    skip.textContent = retry ? 'Retry' : 'Skip';
    exit.hidden = !retry;
    nextPage.hidden = retry || !game.input.options.manualStory;
    counter.textContent = (at + 1) + ' / ' + deck.length;
    label.textContent = now.label;
    line.textContent = now.words;
    ticket.hidden = !now.fresh;
    art.src = now.src;
    page.classList.toggle('painted', now.src.startsWith('assets/story/'));
    page.classList.toggle('last-panel', Boolean(now.fresh));
    art.getAnimations().forEach((a) => { a.currentTime = 0; });
    if (now.voice) game.match.world.events.emit('mutter', { time: Math.min(2.1, now.words.length / 16) });
  }
  function advance(all) {
    if (!after) return;
    if (!all && ++at < deck.length) return display();
    const next = after;
    after = null;
    skip.textContent = '…';
    return next();
  }
  skip.onclick = () => advance(true);
  nextPage.onclick = () => advance(false);
  exit.onclick = home;
  page.onclick = (ev) => { if (!ev.target.closest('button')) advance(false); };
  return {
    close,
    show(pages, done) {
      deck = pages;
      at = 0;
      after = done;
      page.classList.add('open');
      display();
      if (!nextPage.hidden) nextPage.focus();
    },
    step(dt) {
      const { menu } = game.input;
      if (retry && menu.back && after) home();
      else if (menu.back) advance(true);
      else if (menu.confirm) advance(retry || !game.input.options.manualStory);
      else if (!game.input.options.manualStory && (left -= dt) <= 0) advance(false);
      game.input.latched = 0;
    },
    meter() {
      const { world, player } = game.match;
      const e = world.encounter;
      meter.hidden = !e;
      root.classList.toggle('boss-bout', Boolean(e));
      if (e) {
        const { phase, floor, spec, boss } = e;
        name(boss.def.name + '   /   ' + (phase + 1) + '   ' + spec.names[phase]);
        status(e.hint || 'Get ready');
        const start = Math.round(spec.armor * spec.thresholds[phase]);
        bar.style.transform = 'scaleX(' + Math.max(0, (boss.armor - floor) / (start - floor)) + ')';
      }
      const { pressure, tokens } = player.tour;
      const text = { backdraft: 'Pressure  ' + Math.floor(pressure), 'iron-tithe': 'Writs  ' + tokens,
        prismwrit: 'Facets  ' + tokens }[player.def.id];
      gear.hidden = !text;
      if (text) resource(text);
    },
    advance,
  };
}
