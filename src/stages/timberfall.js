import { block, pad, piece, prop, radial, ramp, strip } from './layout-kit.js';

// Ironwood Mill district, fictional Olympic Peninsula harbor. Timber loading lanes and sawmill roofs.
export const TIMBERFALL = {
  id: 'timberfall', name: 'Timberfall', theme: 'timber', reach: 140, spawn: [0,-116,0],
  starts: [[0,-99,0],[84,-65,-.8],[85,55,-2],[0,100,Math.PI],[-85,55,2],[-84,-65,.8]],
  pickups: [[0,-50],[-60,-50],[60,-50],[-50,0],[50,0],[0,52],[-105,0],[105,0],[0,-108],[0,108],[-40,92],[40,92]],
  pieces: [
    // Two long timber warehouses, open loading lanes and service roofs.
    block(-80,-85,30,32,13,'mill'),block(-80,-36,30,32,16,'mill'),
    block(-80,35,30,34,14,'mill'),block(-80,84,30,32,18,'mill'),
    block(81,-88,32,29,8,'timber'),block(81,88,32,29,8,'timber'),
    block(105,-27,22,37,10,'mill'),block(105,28,22,37,12,'mill'),
    // Processing platforms; both ends have drivable ramps.
    block(-28,-2,14,30,5,'deck'), ramp(-28,-27,14,20,5), ramp(-28,23,14,20,5,180),
    block(28,0,14,30,7,'deck'), ramp(28,-30,14,25,7), ramp(28,30,14,25,7,180),
    block(0,0,18,10,2,'timber'),
    block(-53,112,30,12,11,'mill'),block(53,112,30,12,11,'mill'),
    block(-53,-112,30,12,9,'mill'),block(53,-112,30,12,9,'mill'),
    // Canopy conveyor, swinging gantry and gravel banks.
    block(0,76,36,8,3,'mill',0,12),block(-20,76,3,8,12,'mill'),block(20,76,3,8,12,'mill'),
    piece('bars',0,76,30,0,15,'',0),piece('bars',0,-80,24,0,13,'',0),
    piece('hill',100,72,15,22,3,'',90),piece('hill',100,-72,15,22,3,'',90),
    pad(-51,69,20,90),pad(51,-69,20,-90),strip(0,-66,9,18),strip(0,63,9,18,180),
  ],
  props: [...[-1,1].flatMap(s => [
    prop('crates',s*56,-34),prop('crates',s*56,34),prop('dumpster',s*103,51),
    prop('chunk',s*49,78),prop('cone',s*32,-95),prop('lamp',s*112,-75),
    prop('bench',s*54,-78),prop('crates',s*114,95),
  ]),prop('bus',-114,1,0),prop('crates',12,46)],
};
