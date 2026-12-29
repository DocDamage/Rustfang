// Guns come in pairs, one each side. They point along +Z, with the bolts that hold them on at y = 0.
import { box, rod, scaled, plate, twin, ring, row } from '../../parts/pieces.js';

import {signatures} from '../../config/workshops.js';

const mount = [box('iron', [0.12, 0.05, 0.22], [0, 0.02, 0]), rod('steel', [0.035, 0.045, 0.1, 'y', 12], [0, 0.07, 0]),
  rod('chrome', [0.015, 0.015, 0.15, 'x', 8], [0, 0.08, 0])];

// The cheek plates have stamped seams, captive bolts, safety paint and a crimped cable.
const fittings=twin(
  plate('kPlate',[[-.224,.126],[-.222,.214],[-.164,.243],[.054,.24],[.083,.143],[.047,.112]],
    [.014,.003,'x'],[.141,0,0]),
  row(6,[0,0,.027],plate('seam',[[0,0],[.011,0],[.03,.052],[.019,.052]],
    [.003,.0004,'x'],[.15,.151,-.139])),
  row(2,[0,0,.237],rod('kSaw',[.014,.014,.017,'x',6],[.151,.171,-.079])),
  row(2,[0,0,.237],rod('seam',[.006,.006,.006,'x',6],[.16,.171,-.079])),
  box('kSaw',[.004,.008,.137],[.151,.224,-.069],{cut:.001}),
  row(3,[0,0,.012],box('kYellow',[.004,.017,.006],[.151,.151,-.167],{cut:0})),
  rod('iron',[.014,.014,.264,'z',12],[.137,.124,-.054]),
  row(2,[0,0,.183],ring('steel',[.015,.003,'z',12],[.137,.124,-.055])));
/** `moving` lists { p, whirl, shape }. */
export function guns({ driver, guns: { k = 1, car, bone, bot, right } }, { shape, moving = [] }) {
  return { pieces: [
    { name: 'gun', mirror: true, shape: scaled(k, ...[mount, shape, badge(driver), fittings].flat(4)),
      car, bone, bot, right, delay: 0.16 },
    ...moving.map(({ p, whirl, shape: turning }, i) => ({ name: `gun-turn${i}`, mirror: true, on: 'gun', whirl,
      at: { p: p.map((v) => v * k) }, shape: scaled(k, ...turning.flat(4)) }))] };
}

function badge(id){
  const [style,,size]=signatures[id]??['rail',0,1];
  const at=[.126,.211,-.11];
  if(style==='jaw')return twin(Array.from({length:6},(_,i)=>plate('kSaw',
    [[0,0],[.049,.006],[.064,-.055*size]],[.013,.003,'x'],[.151,.173,.051*i-.102])));
  if(['wing','shard','gothic'].includes(style))return twin(plate(style==='gothic'?'kRust':'kBlue',
    [[-.206,.061],[-.3,.162*size],[-.181,.125],[.146,.004],[-.08,-.053]],[.026,.005,'x'],at));
  if(['tank','horn','piston'].includes(style))return twin(rod('copper',[.028,.051,.294*size,'z',12],
    [.111,.272,-.038]),ring('steel',[.048,.011,'z',10],[.111,.272,-.143]));
  return twin(rod('iron',[.081,.081,.107,'x',12],at),ring('brass',[.061,.012,'x',12],[.18,.211,-.11]),
    rod('steel',[.032,.032,.13,'x',6],at));
}
