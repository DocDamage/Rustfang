// Everything that was in the street, as one thing, at forty metres a second.
import { ULTIMATES } from '../../config/ultimates.js';
import { burst, fly, landWith } from '../flyers.js';

const { swallow } = ULTIMATES;
const { ball } = swallow;

export default function trashBall(s, dt, world) {
  s.vy -= ball.gravity * dt;
  // It rolls along the road, and stops for walls.
  if (s.y < 3 && s.vy < 0) s.vy = Math.abs(s.vy) * 0.4;
  const stopped = fly(s, dt, world);
  landWith(s, ball.part, ball.radius, ball.knock, ball.stop, swallow.name, world);
  if (!stopped && s.life > 0) return;
  landWith(s, ball.part, ball.blast * 0.6, ball.knock, ball.stop, swallow.name, world);
  burst(s, ball.blast, ball.wall, 'trash', world);
}
