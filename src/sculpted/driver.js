// A sculpted driver, in the shape src/drivers/figure.js makes rigs from: the same bones, grips and expressions.
import { fetchSculpted, readSculpted } from './file.js';
import { createSculptMaterial } from './light.js';
import { driverDetail, traceRelief } from './driver-detail.js';

export async function sculptedDriver(name, buffer) {
  const { info, parts, colour, relief } = await (buffer ? readSculpted(buffer) : fetchSculpted(name));
  const material = createSculptMaterial({ colour, relief }, {}, driverDetail, '-driver');
  for (const geometry of Object.values(parts)) {
    traceRelief(geometry);
    geometry.userData.material = material;
  }
  Object.defineProperty(parts, 'figure', { value: { ...info, material } });
  return parts;
}
