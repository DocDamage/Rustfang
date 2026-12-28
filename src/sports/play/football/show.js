// What a football game shows: the scoreboard line, the camera behind the ball and which button does what.
import { spotName } from './field.js';
import { promptsFor } from './hands.js';

export const DRIVES = 3;
const DOWNS = ['1st', '2nd', '3rd', '4th'];

export function createShow(sport, game) {
  const { ball, grid, kicking } = game;
  return {
    board() {
      const togo = Math.max(1, Math.round((game.spot - game.gain) / grid.yard)), last = Math.max(...game.drives);
      const need = game.gain <= -grid.goal ? 'GOAL' : togo;
      return { clock: last > DRIVES ? 'OVERTIME' : `DRIVE ${last}/${DRIVES}`, goal: 0, tag: '', ball: game.offence,
        line: game.after6 ? 'EXTRA POINT' : `${DOWNS[game.number - 1]} & ${need} · ${spotName(grid, game.spot)}` };
    },
    camera() {
      if (game.phase === 'kick' || (game.play.kick && game.phase !== 'dead')) return kicking.camera();
      const live = game.phase === 'live' || game.phase === 'dead';
      const back = live && ball.holder && ball.holder.team !== game.offence, deep = live && game.gone ? 0 : 7;
      const x = live ? ball.x : game.center, z = live ? Math.min(ball.z, game.spot + 4) : game.spot;
      return { x: x * 0.86, y: 7.4, z: z + (back ? 13.5 : 8 + deep), lookX: x * 0.94, lookY: 0.6,
        lookZ: z - 7 + (back ? 6 : deep * 0.35), fov: 50, quick: live ? 4.2 : 3 };
    },
    prompts: (man) => promptsFor(sport, game, man),
  };
}
