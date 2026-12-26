import { block, pad, piece, prop, radial, ramp, strip } from './layout-kit.js';

// Original fountain/boulevard combat district with Dubai-inspired architecture, not a GIS reconstruction.
export const GILDED = {
  id: 'gilded', name: 'Gilded Apocalypse', theme: 'gilded', reach: 140, spawn: [0,-106,0],
  starts: [[0,-101,0],[91,-62,-.9],[91,62,-2.2],[0,101,Math.PI],[-91,62,2.2],[-91,-62,.9]],
  pickups: [[0,-62],[-65,-62],[65,-62],[-58,0],[58,0],[0,61],[-115,-20],[115,-20],[-115,20],[115,20],[-37,98],[37,98]],
  pieces: [
    // Four tower pairs, stepped roof terraces; open central plaza does not depend on special traversal.
    ...[-1,1].flatMap(s => [
      block(s*104,-91,27,32,19,'stone'),block(s*104,-91,19,23,25,'glass',0,19),
      block(s*104,91,27,32,18,'stone'),block(s*104,91,18,22,27,'glass',0,18),
      block(s*109,-38,21,25,28,'glass'),block(s*109,38,21,25,31,'glass'),
      block(s*52,-83,20,22,6,'stone'),block(s*52,83,20,22,6,'stone'),
      ramp(s*52,-61,13,22,6,180),ramp(s*52,61,13,22,6,0),
      block(s*70,0,14,30,10,'stone'),ramp(s*70,-30,14,30,10,0),
      ramp(s*70,30,14,30,10,180),
      block(s*88,0,8,15,3,'glass',0,14),
      piece('bars',s*83,0,18,0,18,'',90),
      pad(s*37,0,24,90*s),strip(s*12,-75,8,18),strip(s*12,75,8,18,180),
    ]),
    // A raised fountain plinth with accessible rim; no fake deep-water physics.
    block(0,0,16,20,1,'fountain'),block(0,0,6,8,2,'fountain',0,1),
    block(-26,0,6,12,2,'stone'),block(26,0,6,12,2,'stone'),
    block(0,-117,22,9,7,'stone'),block(0,117,22,9,7,'stone'),
    piece('hoop',0,-36,12,0,14,'',0),piece('hoop',0,36,12,0,14,'',0),
  ],
  props: [...[-1,1].flatMap(s => [
    prop('planter',s*37,-42),prop('planter',s*37,42),prop('bench',s*53,-20),
    prop('bench',s*53,20),prop('lamp',s*83,-38),prop('lamp',s*83,38),
    prop('bin',s*120,-60),prop('bin',s*120,60),
  ]),prop('planter',-15,-43),prop('planter',15,43)],
};
