// The style meter: rank, how full it is, and the chain of moves that got it there.
import { RANKS, STYLE } from '../config/style.js';
import { classSetter, fill, make, textSetter } from './dom.js';

export function createStyleMeter() {
  const rank = make('strong', 'style-rank');
  const bar = make('i');
  const chain = make('b', 'style-chain');
  const move = make('span', 'style-move');
  const root = fill(make('div', 'style'), rank, fill(make('div', 'style-bar'), bar),
    fill(make('p', 'style-line'), chain, move));
  const setRank = textSetter(rank);
  const setChain = textSetter(chain);
  const setMove = textSetter(move);
  const setOpen = classSetter(root, 'open');
  const setHot = classSetter(root, 'blazing');
  let turn = 0;
  let shown = -1;
  let last = 0;

  function restart(node, name) {
    node.classList.remove(name);
    void node.offsetWidth; // restarts the animation
    node.classList.add(name);
  }

  return {
    root,
    update({ style }) {
      const { value } = style;
      setOpen(value > 1);
      if (value <= 1) return;
      const from = RANKS[style.rank].at;
      const to = RANKS[style.rank + 1]?.at ?? STYLE.most;
      const share = Math.round(Math.min(1, (value - from) / Math.max(1, to - from)) * 100) / 100;
      if (share !== shown) bar.style.transform = `scaleX(${share})`;
      shown = share;
      setRank(RANKS[style.rank].name || 'STYLE');
      setHot(style.rank >= STYLE.blaze);
      setChain(style.chain > 1 ? `x${style.chain}` : '');
      setMove(style.sinceLink < STYLE.chainGap ? style.label : '');
      if (style.turn !== turn) restart(move.parentNode, 'kick');
      turn = style.turn;
      if (style.rank > last) restart(rank, 'kick');
      last = style.rank;
    },
  };
}
