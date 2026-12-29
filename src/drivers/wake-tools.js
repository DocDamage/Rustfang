// Cast and forged chapel tools share the workshop's small relief hardware.
import {clothHandle,link,rim,rod,scars,screw,turning} from './grip-hardware.js';

const black=0x202028,silver=0x949099,burnished=0xc9bba1,wood=0x453234,oxide=0x5c4a51;
const ivory=0xd9c9ac,dull=0x51404f;
const cGold=alt=>alt?0x9f8566:0x806458;

export function quatre(k,z,y,w,r,color,edge){
  const shape=scale=>Array.from({length:28},(_,i)=>{
    const t=i*Math.PI/14,rad=r*scale*(.85+.16*Math.cos(t*4));
    return [z+rad*Math.cos(t),y+rad*Math.sin(t)];
  });
  k.p(color,shape(1),w);
  k.p(edge,shape(.77),w+.0025);
}

export function cross(k,z,y,w,s,shade){
  k.p(shade,[[z-.065*s,y-.37*s],[z+.067*s,y-.37*s],[z+.071*s,y-.09*s],[z+.24*s,y-.079*s],
    [z+.31*s,y-.010*s],[z+.24*s,y+.060*s],[z+.073*s,y+.071*s],[z+.066*s,y+.25*s],
    [z,y+.34*s],[z-.068*s,y+.25*s],[z-.073*s,y+.071*s],[z-.24*s,y+.060*s],
    [z-.32*s,y-.010*s],[z-.24*s,y-.079*s],[z-.068*s,y-.09*s]],w);
}

function key(k,stamp,c,alt){
  const {p,shaft}=k,z=alt?.466:.516;
  clothHandle(k,c.hide,c.piping);
  shaft(cGold(alt),.105,z+.043,.020);
  for(const u of [.149,.210,.388,.450])rim(stamp,0,0,u,.026,.009,c.rim,silver);
  if(alt){
    for(const a of [0,1,2,3]){
      const t=a*Math.PI/2,u=z+.052*Math.cos(t),v=.052*Math.sin(t);
      link(stamp,[0,v,u],.046,.043,.010,burnished,0,28);
      p(c.shell,[[u-.017,v-.026],[u+.020,v-.019],[u+.018,v+.019],[u-.016,v+.020]],.028);
    }
    quatre(k,z,0,.042,.064,oxide,burnished);
    cross(k,z,0,.046,.127,dull);
  }else{
    link(stamp,[0,.027,z],.095,.073,.012,c.rim,0,30);
    link(stamp,[0,.027,z],.061,.046,.008,silver,0,25);
    for(const v of [-.052,.050])screw(k,z-.048,v,.045,.009,c.rim);
  }
  const tip=alt?.676:.665;
  if(alt){
    for(const x of [-.018,.018])rod(stamp,[[x,.011,.137],[x,.021,.210],[x,.020,.304],[x,.012,.379]],dull,.006);
    for(const u of [.224,.267,.322,.369])rim(stamp,0,0,u,.024,.007,c.rim,burnished);
  }else{
    shaft(0x59423b,.200,.352,.026);
    shaft(silver,.224,.240,.028);
    shaft(silver,.337,.350,.028);
    scars(k,.237,.335,-.010,.019,.052,burnished,12,7);
  }
  shaft(burnished,z+.030,tip,.017);
  p(cGold(alt),[[tip-.080,.013],[tip+.020,.013],[tip+.027,-.074],[tip-.006,-.075],
    [tip-.004,-.052],[tip-.033,-.052],[tip-.033,-.103],[tip-.061,-.105],[tip-.060,-.051],
    [tip-.080,-.052]],.053);
  scars(k,tip-.07,tip-.009,-.032,.028,.054,burnished,10,53);
}

function spade(k,stamp,c,alt){
  const {p,shaft}=k,z=alt?.677:.599;
  clothHandle(k,c.hide,c.piping,-.151,.144,.026);
  shaft(wood,.120,z+.012,alt?.023:.028);
  shaft(black,.310,z-.036,.029);
  if(alt){
    link(stamp,[0,-.008,-.188],.058,.037,.009,burnished,.28);
    p(c.coat,[[-.197,-.016],[-.215,-.096],[-.274,-.149],[-.233,-.159],[-.205,-.183],
      [-.187,-.128],[-.178,-.054],[-.182,-.019]],.017);
    p(c.piping,[[-.193,-.043],[-.211,-.109],[-.237,-.153],[-.216,-.146],[-.194,-.102]],.019);
  }
  else p(wood,[[-.161,-.034],[-.183,-.137],[-.157,-.157],[-.134,-.141],[-.151,-.031]],.038);
  const blade=alt?[[z-.179,-.080],[z-.144,-.142],[z-.045,-.159],[z+.074,-.115],
    [z+.149,-.050],[z+.169,.018],[z+.127,.082],[z+.054,.135],[z-.054,.148],
    [z-.143,.110],[z-.167,.046],[z-.056,.071],[z-.018,.020],[z-.064,-.031],[z-.112,-.045]]:
    [[z-.154,-.050],[z-.142,-.091],[z+.025,-.117],[z+.114,-.093],[z+.173,-.019],
      [z+.137,.063],[z+.062,.102],[z-.045,.111],[z-.137,.078],[z-.154,.037]];
  p(black,blade,.031);
  p(silver,blade.map(([a,b])=>[z+(a-z)*.973,b*.93]),.036);
  p(oxide,blade.map(([a,b])=>[z+(a-z)*.84,b*.74]),.046);
  p(silver,[[z-.182,-.020],[z-.118,-.046],[z-.038,-.019],[z+.074,-.005],
    [z+.061,.010],[z-.049,.027],[z-.142,.039],[z-.185,.017]],.061);
  screw(k,z-.110,.002,.067,.009,c.rim);
  for(const x of [-.022,.022]){
    rod(stamp,[[x,-.012,z-.235],[x,-.018,z-.168],[x,-.015,z-.099],[x,-.008,z-.057]],oxide,.012);
  }
  if(alt)cross(k,z+.014,.045,.046,.084,burnished);
  scars(k,z-.031,z+.099,-.044,.046,.048,burnished,16,58);
}

function lily(k,stamp,z,y,scale,shade){
  for(let i=0;i<5;i++){
    const angle=i*1.256,cos=Math.cos(angle),sin=Math.sin(angle);
    const petal=[[.006,-.001],[.017,-.009],[.036,-.011],[.052,.001],[.032,.017],[.016,.013]];
    k.p(shade,petal.map(([a,b])=>[z+(a*cos-b*sin)*scale,y+(a*sin+b*cos)*scale]),.038+scale*.007);
  }
  k.sphere(dull,z,y,.014*scale);
  for(const q of [-1,1])rod(stamp,[[q*.018,y,z],[q*.025,y+.018*scale,z+.014*scale],
    [q*.024,y+.035*scale,z+.026*scale]],burnished,.003);
}
function scythe(k,stamp,c,alt){
  const {p,shaft}=k,z=alt?.731:.611;
  clothHandle(k,c.hide,c.piping);
  rod(stamp,[[0,0,.097],[0,-.024,.252],[0,-.029,.378],[0,.012,.514],[0,.038,z-.006]],wood,.024);
  for(const u of [.170,.395,.514])shaft(c.rim,u,u+.027,.030);
  const blade=[[z-.111,.023],[z-.047,.083],[z+.026,.098],[z+.110,.123],[z+.172,.180],
    [z+.199,.247],[z+.170,.318],[z+.096,.379],[z-.020,.390],[z-.091,.361],[z-.009,.355],
    [z+.068,.306],[z+.092,.238],[z+.068,.180],[z-.002,.140],[z-.072,.122],[z-.112,.084]];
  const scale=alt?1.10:.68;
  const sweep=([a,b])=>[z+(a-z)*scale+(alt?-.053*b:.16*b),b*scale];
  p(black,blade.map(sweep),.038);
  p(alt?ivory:silver,blade.map(sweep).map(([a,b])=>[z+(a-z)*.97,b*.965]),.041);
  p(dull,[[z-.071,.073],[z+.021,.111],[z+.125,.177],[z+.140,.248],
    [z+.078,.310],[z+.062,.282],[z+.087,.226],[z+.041,.162],[z-.036,.125]].map(sweep),.045);
  shaft(silver,z-.044,z+.048,.038,.054);
  for(const q of [-1,1])rod(stamp,[[q*.018,-.020,.192],[q*.021,-.020,.422],[q*.019,.030,.562],
    [q*.018,.073,z+.005],[q*.018,.106,z+.077]],cGold(alt),.0048);
  const blossoms=alt?[[z-.061,.092,.79],[z+.054,.124,1.17],[z+.129,.134,.91]]:[[z-.021,.074,.76]];
  for(const [u,v,s] of blossoms)lily(k,stamp,u,v,s,alt?ivory:burnished);
  if(alt){
    link(stamp,[0,.006,z-.119],.044,.031,.006,dull,.86);
    p(c.coat,[[z-.103,.032],[z-.110,-.019],[z-.074,-.081],[z-.007,-.109],[z-.043,-.054],
      [z-.058,-.031],[z-.044,.039]],.019);
  }else{
    p(c.rim,[[z-.147,.013],[z-.112,.044],[z-.041,.049],[z-.032,.017],[z-.064,-.002]],.050);
    screw(k,z-.098,.025,.059,.010,burnished);
  }
}

export function wakeTools(i,k,stamp,c,alt){
  [key,spade,scythe][i](k,stamp,c,alt);
}
