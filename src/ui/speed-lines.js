// Ink lines that rush in from the edges on the biggest hits. Drawn once into a picture: the same thing as a style made
// the browser stop for a moment the first time it was shown.
import { make } from './dom.js';

const SIZE = [1280, 720];
const WEDGES = [[0, 0.7], [3.1, 3.5]]; // degrees, repeated all the way round
const EVERY = 7.3;
const CLEAR = [0.52, 0.86]; // where the lines start to show and where they are solid, from the middle outward

export function createSpeedLines() {
  const canvas = make('canvas', 'focus-lines');
  const [width, height] = SIZE;
  Object.assign(canvas, { width, height });
  const c = canvas.getContext('2d');
  c.translate(width / 2, height / 2);
  c.fillStyle = '#1b1820';
  const far = Math.hypot(width, height);
  const point = (degrees) => [Math.sin(degrees * Math.PI / 180) * far, -Math.cos(degrees * Math.PI / 180) * far];
  c.beginPath();
  for (let turn = 0; turn < 360; turn += EVERY) {
    for (const [from, to] of WEDGES) {
      c.moveTo(0, 0);
      c.lineTo(...point(turn + from));
      c.lineTo(...point(turn + to));
      c.closePath();
    }
  }
  c.fill();
  // An oval in the middle stays clear.
  c.globalCompositeOperation = 'destination-in';
  c.scale(width / Math.SQRT2, height / Math.SQRT2);
  const fade = c.createRadialGradient(0, 0, CLEAR[0], 0, 0, CLEAR[1]);
  fade.addColorStop(0, '#0000');
  fade.addColorStop(1, '#000');
  c.fillStyle = fade;
  c.fillRect(-1, -1, 2, 2);
  return canvas;
}
