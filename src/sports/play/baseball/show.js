// What a baseball game shows: the bases and the count, where the camera stands and which button does what.
import { promptsFor } from './hands.js';

export const INNINGS = 3;

export function createShow(sport, game) {
  const { ball, diamond } = game;
  let shown = 0;
  return {
    board() {
      const bases = [1, 2, 3].map((bag) => game.ghosts.includes(bag) || game.runners.some((r) => r.at === bag));
      return { clock: `${game.turns % 2 ? '▼' : '▲'} ${game.inning}`, goal: 0, tag: '', ball: game.offence, bases,
        line: game.inning > INNINGS ? 'EXTRA INNINGS' : `INNING ${game.inning} OF ${INNINGS}`,
        count: [game.balls, game.strikes, game.outs] };
    },
    /** From behind the plate for the pitch, then up and over the infield after the ball. */
    camera() {
      const live = game.phase === 'live' || (game.phase === 'dead' && game.hit);
      const cut = game.cut || (shown && !live);
      game.cut = false;
      shown = live;
      if (!live) {
        const side = game.batter.lefty ? -0.3 : 0.3;
        return { x: side, y: 1.95, z: 3.9, lookX: side * 0.4, lookY: 1.2, lookZ: -9, fov: 46, cut };
      }
      const far = Math.min(1, Math.hypot(ball.x, ball.z) / (diamond.base * 2.4)), x = ball.x * 0.9;
      const z = Math.min(3, ball.z);
      return { x: x * 0.8, y: 9 + far * 6 + Math.max(0, ball.y) * 0.35, z: z + 15 + far * 7, lookX: x,
        lookY: 0.6 + Math.max(0, ball.y) * 0.45, lookZ: z - 3, fov: 48, quick: 6.5 };
    },
    prompts: (man) => promptsFor(sport, game, man),
  };
}
