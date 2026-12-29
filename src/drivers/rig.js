import {fitHandle} from './weapon-grip.js';
import {figureRig} from './figure.js';
import {bindDriver} from './skin.js';
import {sculptOf,mount} from './sculpts.js';
import {design} from "./atelier/cast.js";
import {driverBody} from "./atelier/body.js";
import {rewardWeapon,streetTool} from './armory.js';
import {midwayTool} from './midway.js';
import {nightTool} from './nightmare-arms.js';
import { outfit } from './details.js';
import {Group} from 'three';
import {suit} from './roster.js';
import {head,ink,ivory,joint,sculpt} from './sculpt.js';

function tools(hand,d,gun,grip,scale=1){
  const {color:a,trim:b,coat:k}=d;
  return Array.from({length:6},(_,i)=>{
    const n=i%3,paint=i<3?a:0x84888a, size=i<3?d.width:1;
    const g=joint(hand,0,-.295,.04);
    sculpt(g,(...pens)=>{
      const [o,r,c,t]=grip?fitHandle(pens,grip,scale,gun,d,i):pens;
      if(midwayTool(d.id,i,gun,d.alt,o,r,c,t,grip)||nightTool(d.id,i,gun,d.alt,o,r,c,t,grip))return;
      if(i>=3&&!gun)return streetTool(n,d.alt,o,r,c,t);
      if(d.alt)return rewardWeapon(d,i,gun,o,r,c,t,grip);
      if(gun){
        const len=.37+n*.13;
        r(k,0,.062,.095,.139,.155,len);
        r(paint,0,.135,.112,.15,.069,len*.88);
        if(!grip)r(ink,0,-.064,.139,.086,.208,.097,-.08,-.23);
        for(let j=0;j<=n;j++){
          const x=(j-n/2)*.079;
          c(b,x,.066,len*.57,.079,.193,.079,0,1.57);
          c(ink,x,.066,len*.57+.102,.05,.021,.05,0,1.57);
        }
        for(let j=0;j<3;j++)r(b,.077,.083,.089*j,.016,.045,.033);
        if(i<3)c(paint,0,.19,-.05,.087*size,.215,.087*size,0,1.57);
      }else{
        c(ink,0,0,.162,.065,.7,.065,0,1.57);
        r(b,0,0,.15,.297,.065,.051);
        if(n===0){r(paint,0,0,.421,.289,.198,.231);for(const q of [-1,1])c(b,q*.155,0,.42,.156,.06,.156,1.57);}
        if(n===1)t(ivory,0,0,.612,.18,.882,.061,0,1.57);
        if(n===2){c(paint,0,0,.507,.426,.075,.426,1.57);
          for(let j=0;j<12;j++)t(b,0,.212*Math.sin(j*.524),.507+.212*Math.cos(j*.524),.084,.119,.084,0,1.57-j*.524);}
        if(i<3)for(let j=0;j<=d.style;j++)r(b,.049,0,.193+j*.044,.02,.071,.02);
      }
    });
    return g;
  });
}
export function buildDriver(id,alt){
  const d=suit(id,alt),{width:w,legs:l,skin:s,color:a,trim:b,coat:k,hat:h}=d;
  const model=sculptOf(d);
  if(model?.figure)return figureRig(d,model,tools);
  const root=new Group(),hips=joint(root,0,.81*l+.1),chest=joint(hips),face=joint(chest,0,.619,.036);
  root.name=d.name;
  if(model){
    root.userData.sculpt=id+(alt?'-alt':'');
    mount(face,model.face);
  }else head(face,d);
  const human=design(d);
  if(human){
    const rig=driverBody({root,hips,chest,face,d},human,joint,tools,model);
    return model?bindDriver(rig,model.bones):rig;
  }
  face.scale.set(1+(w-1)*.4,1/l**.32,1);
  sculpt(chest,(o,r,c,t)=>{
    o(k,0,.251,0,.568*w,.692,.401*w);o(a,0,.413,0,.693*w,.462,.42*w);
    outfit(d,o,r,c,t);
    c(s,0,.609,0,.241,.236,.241);
    c(ink,0,.064,0,.602*w,.117,.445*w);r(b,0,.06,.231*w,.17,.118,.037);
    r(ink,0,.062,.255*w,.092,.056,.019);
    for(const q of [-1,1]){
      if(["fin","beak","flare","toad","drill","lure"].includes(h)){
        r(k,q*.128*w,.405,.206*w,.093,.457,.061,-q*.38);
        r(b,q*.133*w,.395,.242*w,.056,.099,.02,-q*.38);
      }
      for(let j=0;j<3;j++)r(b,q*.117*w,.295+j*.07,-.211*w,.176,.022,.036,q*.28);
      o(k,q*.337*w,.493,0,.249*w,.26,.345);
      if(alt)for(let j=0;j<3;j++)t(b,q*(.311+j*.047)*w,.616-j*.018,0,.072,.207,.092,-q*(.32+j*.31));
      if(['beak','moth','flare','prism'].includes(h))for(let j=0;j<4;j++)
        o(j%2?a:b,q*(.369+j*.082),.433-j*.086,-.229,.173,.667,.093,-q*(.65+j*.17));
      if(['toad','chef','lure','drill'].includes(h))o(a,q*.146,.218,.117,.453,.39,.358);
      if(['horn','pomp','cap','helmet','hardhat'].includes(h)){
        c(ink,q*.264,.328,-.233,.21,.146,.21,1.57);c(b,q*.315,.328,-.233,.119,.069,.119,1.57);
      }
    }
    if(['veil','top','rail','vault'].includes(h)){
      r(k,0,.017,-.225,.629,.804,.107,0,.15);
      for(const q of [-1,1])o(b,q*.069,.54,.233,.167,.103,.059,q*.31);
    }
    if(['chef','rescue','hardhat'].includes(h))r(h==='chef'?ivory:b,0,.197,.303,.409,.49,.047);
    if(h==='truss'||h==='cap')r(a,.109,.547,-.292,.092,.91,.118,.33);
    if(h==='fin'||h==='tails')for(let j=0;j<5;j++)t(b,0,.137+j*.092,-.253,.128,.238,.123,0,-1.1);
    if(h==='curls'||h==='quiff')for(let j=-2;j<=2;j++)c(b,j*.076,.322,.233,.066,.061,.066,0,1.57);
  });
  const limbs=[-1,1].map(q=>{
    const arm=joint(chest,q*.393*w,.476),hand=joint(arm,0,-.323);
    const leg=joint(hips,q*.145*w),shin=joint(leg,0,-.401*l);
    sculpt(arm,(o,r,c)=>{
      o(a,0,-.098,0,.244*w,.343,.259*w);c(s,0,-.243,0,.186*w,.201,.189*w);
      c(b,0,-.178,0,.243*w,.052,.247*w);
    });
    sculpt(hand,(o,r,c)=>{
      o(s,0,-.108,0,.219*w,.312,.239*w);c(k,0,-.22,0,.228*w,.131,.227*w);
      c(b,0,-.201,0,.237*w,.043,.239*w);o(ink,0,-.316,0,.198*w,.203,.226);
      for(let j=-1;j<=1;j++)r(a,q*.082*w,-.32,.055*j,.061,.092,.046);
    });
    sculpt(leg,(o,r,c)=>{
      o(k,0,-.193*l,0,.269*w,.531*l,.271*w);r(a,q*.112*w,-.183*l,0,.064,.19,.205);
      c(ink,0,-.278*l,0,.258*w,.067,.255*w);
    });
    sculpt(shin,(o,r,c)=>{
      c(k,0,-.185*l,0,.201*w,.39*l,.239*w);o(a,0,0,.082,.221*w,.211,.162);
      o(ink,0,-.386*l,.066,.245*w,.205,.392);r(b,0,-.434*l,.071,.239*w,.046,.34);
      for(let j=0;j<3;j++)r(b,0,-(.15+j*.068)*l,.118*w,.134,.024,.034,q*.19);
    });
    return {arm,hand,leg,shin,items:tools(hand,d,q<0)};
  });
  const flies=h==='toad'?joint(face,0,.327,0):null;
  if(flies)sculpt(flies,(o)=>{
    for(let i=0;i<3;i++){
      const x=.456*Math.cos(i*2.1),z=.456*Math.sin(i*2.1);
      o(ink,x,i*.087,z,.059,.049,.073);
      for(const q of [-1,1])o(ivory,x+q*.031,i*.087+.022,z,.057,.026,.048,q*.61);
    }
  });
  return {root,hips,chest,face,limbs,d,flies};
}
