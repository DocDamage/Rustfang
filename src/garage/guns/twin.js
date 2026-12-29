import {lathe,plate,rod,ring,row,twin} from '../../parts/pieces.js';
import {guns} from './guns.js';

// Counterweighted drum with a pair of sleeved barrels.
const shape=[
  lathe('iron',[[0,-.29],[.081,-.29],[.126,-.22],[.126,.07],[.099,.16],[0,.16]],'z',[0,.182,0]),
  twin(plate('kGreen',[[-.28,.19],[-.207,.293],[.08,.29],[.212,.206],[.052,.122],[-.18,.091]],
    [.036,.007,'x'],[.116,0,0]),
    rod('brass',[.039,.039,.033,'x',10],[.142,.188,-.127]),
    row(4,[0,0,.043],rod('steel',[.012,.012,.044,'x',6],[.122,.241,-.016]))),
  ring('steel',[.112,.016,'z',16],[0,.182,.136]),
];
const rotor=twin(
  rod('iron',[.039,.047,.451,'z',12],[.059,0,.207]),
  row(5,[0,0,.042],ring('steel',[.043,.007,'z',10],[.059,0,.138])),
  lathe('kPlate',[[0,.357],[.038,.357],[.052,.394],[.052,.491],[.031,.491],[.031,.388],[0,.388]],
    'z',[.059,0,0],{sides:12}),
  rod('seam',[.029,.029,.01,'z',12],[.059,0,.47]),
  ring('brass',[.05,.007,'z',12],[.059,0,.444]));
export default m=>guns(m,{shape,moving:[{p:[0,.182,.14],whirl:['z',2.7],shape:rotor}]});
