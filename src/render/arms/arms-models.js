// Every weapon as an object: the same model flies through the air and turns on its pickup stand. They point along +z.
import { box, lathe, orbit, plate, ring, rod, row, tube, twin } from '../../parts/pieces.js';

export const ARMS_COLORS = {
  iron: { skin:'cast',hex: 0x575958, shine: 0.4, wear: 0.8 },
  steel: { skin:'machined',hex: 0xa3a0a8, shine: 0.7, wear: 0.5 },
  dark: { hex: 0x24202a, shine: 0.1, wear: 0.4 }, cream: { hex: 0xefe4c4, shine: 0, wear: 0.4 },
  homing: { hex: 0x3e687c, shine: 0.4, wear: 0.4 },
  fire: { skin:'scuffs',hex: 0x984536, shine: 0.4, wear: 0.4 },
  power: { hex: 0x987841, shine: 0.5, wear: 0.4 }, ricochet: { hex: 0x695979, shine: 0.5, wear: 0.3 },
  mine: { hex: 0x5a7a4c, shine: 0.3, wear: 0.6 },
  napalm: { skin:'scuffs',hex: 0x944027, shine: 0.3, wear: 0.8 },
  bolt: { hex: 0xd6f4ff, shine: 0, wear: 0 },
  health: { skin:'scuffs',hex: 0x507446, shine: 0.2, wear: 0.3 },
  lit: { hex: 0xffe9a8, shine: 0, wear: 0 }, live: { hex: 0x7dffb0, shine: 0, wear: 0 },
};

const band=(color,r,z)=>ring(color,[r,.012,'z',16],[0,0,z]);
const casing=(color,profile)=>lathe(color,profile,'z',[0,0,0],{sides:16});
const lamp=(r,y,color='live')=>rod(color,[r,r,.035,'y',12],[0,y,0],{glow:true});
function missile(color,r,l,n,h){
  return [
    casing('iron',[[0,-l-.11],[r*.8,-l-.11],[r,-l+.09],[r,l*.62],[r*.78,l],[0,l]]),
    casing(color,[[0,l*.57],[r*1.03,l*.57],[r*1.03,l*.85],[r*.76,l+.083],[r*.27,l+h],[0,l+h]]),
    casing('dark',[[0,-l-.03],[r*.62,-l-.03],[r*.9,-l-.19],[r*.98,-l-.19],[r*.75,-l],[0,-l]]),
    orbit(10,'z',rod('dark',[.009,.011,.013,'y',8],[0,r,l*.47])),
    band('dark',r,l*.52),band('dark',r,-l+.143),band('steel',r,-l+.19),
    band('steel',r,l*.6),band(color,r,-l+.087),band('cream',r,l*.36),
    orbit(n,'z',plate(color,[[-l-.14,r*2.14],[-l+.12,r*2],[-l+.53,r*.91],[-l+.054,r*.82]],
      [.042,.006,'x'])),
    orbit(n,'z',rod('steel',[.024,.038,l*.94,'z',8],[0,r,-.064])),
    rod('lit',[r*.63,r*.63,.043,'z',10],[0,0,-l-.12],{glow:true}),
  ];
}
const crown=(color,r,y)=>ring(color,[r,.031,'y',18],[0,y,0]);
export const ARMS_MODELS={
  homing:[missile('homing',.17,.48,3,.26),band('dark',.109,.624),
    rod('bolt',[.041,.068,.08,'z',10],[0,0,.752],{glow:true})],
  fire:[missile('fire',.212,.557,4,.35),orbit(4,'z',plate('steel',[[.34,.18],[.166,.341],
    [.295,.32],[.529,.144]],[.032,.005,'x']))],
  power:[missile('power',.328,.74,6,.463),orbit(3,'z',rod('power',[.047,.071,.82,'z',10],[0,.328,-.058])),
    band('dark',.348,.1),band('dark',.348,-.066),band('power',.35,.016)],
  ricochet:[lathe('iron',[[0,-.32],[.24,-.285],[.409,-.117],[.414,.117],[.24,.285],[0,.32]],'y'),
    orbit(9,'y',rod('dark',[.017,.017,.031,'y',6],[0,.217,.324])),
    crown('ricochet',.404,.102),crown('ricochet',.404,-.102),crown('steel',.426,0),
    orbit(9,'y',plate('ricochet',[[.32,-.021],[.606,.17],[.455,-.144],[.346,-.19]],[.107,.013,'y'])),
    crown('dark',.173,.295),lamp(.13,.322,'lit')],
  mine:[lathe('mine',[[0,-.134],[.421,-.134],[.521,-.05],[.491,.114],[.203,.241],[0,.241]],'y'),
    orbit(12,'y',rod('steel',[.022,.022,.029,'y',6],[0,.202,.304])),
    orbit(12,'y',rod('dark',[.011,.011,.01,'y',6],[0,.218,.304])),
    crown('dark',.51,.009),crown('steel',.222,.24),lamp(.159,.248),
    orbit(6,'y',plate('iron',[[.315,.142],[.589,.186],[.812,-.174],[.736,-.214],[.518,.02],[.348,-.036]],
      [.146,.018,'x'])),orbit(6,'y',rod('power',[.036,.036,.176,'x',8],[0,.106,.547]))],
  napalm:[lathe('napalm',[[0,-.515],[.254,-.515],[.323,-.427],[.323,.305],[.221,.424],[.094,.452],
    [.094,.554],[0,.554]],'y'),crown('iron',.321,-.379),crown('iron',.32,.306),crown('steel',.109,.511),
    tube('dark',[[.085,.5,0],[.398,.582,0],[.432,.301,0],[.29,.163,0]],.043),
    orbit(4,'y',plate('power',[[-.112,0],[0,.166],[.112,0],[0,-.166]],[.034,.005,'z'],[0,0,.321])),
    row(3,[0,.022,0],ring('dark',[.095,.008,'y',16],[0,.477,0])),
    orbit(4,'y',plate('dark',[[0,-.111],[-.016,-.078],[.014,.097],[.022,.012]],
      [.016,.002,'z'],[0,0,.345])),
    lamp(.063,.567,'lit')],
  lightning:[lathe('iron',[[0,-.604],[.211,-.533],[.211,.486],[.079,.61],[0,.61]],'y'),
    ...row(6,[0,.132,0],ring('power',[.232,.05,'y',14],[0,0,0])),
    orbit(3,'y',tube('steel',[[0,-.49,.13],[0,-.381,.37],[0,.416,.37],[0,.492,.136]],.036)),
    orbit(6,'y',rod('steel',[.019,.024,.044,'y',6],[0,.51,.164])),
    crown('homing',.209,.464),crown('homing',.209,-.479),lamp(.083,.617,'bolt'),
    plate('bolt',[[.118,.388],[-.185,-.025],[-.036,-.025],[-.063,-.395],[.199,.068],[.038,.068]],
      [.045,.005,'z'],[0,0,.41],{glow:true})],
  health:[plate('health',[[-.645,-.288],[-.551,-.45],[.55,-.45],[.645,-.288],[.645,.298],[.515,.431],
    [-.514,.431],[-.645,.298]],[.49,.052,'z']),
    twin(box('steel',[.151,.089,.551],[.447,-.218,0],{cut:.009}),
      box('dark',[.094,.184,.573],[.443,-.083,0],{cut:.008}),
      row(2,[0,.59,0],rod('steel',[.022,.022,.552,'z',8],[.447,0,0]))),
    twin(row(2,[0,.089,0],rod('dark',[.011,.011,.572,'z',6],[.446,.121,0])),
      box('steel',[.136,.021,.584],[.446,.01,0],{cut:.004}),
      row(6,[0,.044,0],box('dark',[.006,.018,.544],[.483,-.248,0],{cut:0}))),
    row(9,[.031,0,0],ring('dark',[.055,.004,'x',10],[0,.605,0])),
    tube('iron',[[-.246,.396,0],[-.184,.606,0],[.184,.606,0],[.246,.396,0]],.054),
    twin(box('iron',[.105,.896,.524],[.446,0,0],{cut:.028}),box('steel',[.142,.174,.559],[.446,.124,0])),
    ...[-.252,.252].map(z=>plate('cream',[[-.102,.314],[.102,.314],[.102,.1],[.321,.1],[.321,-.1],
      [.102,-.1],[.102,-.314],[-.102,-.314],[-.102,-.1],[-.321,-.1],[-.321,.1],[-.102,.1]],
      [.039,.005,'z'],[0,0,z],{glow:true}))],
};
