import {mount} from '../sculpts.js';
import {costume,extensions} from './costume.js';
import {form,black,white,gold} from './forms.js';
import {wardrobe,hem} from './wardrobe.js';

export function driverBody(rig,d,joint,tools,model){
  const {face,chest,hips}=rig,{shoulder:w,hip:h,legs:l,skin:s,hat:t}=d;
  face.position.y=t==='cap'?.614:t==='truss'?.618:.634;
  if(model){
    mount(chest,model.chest);
    mount(hips,model.hips);
  }else{
    form(chest,api=>{
      api.loft(s,[[.49,.122,.11],[.59,.075,.081],[.69,.076,.082,.027],[.721,.084,.091,.04]]);
      if(d.height)costume(api,d);else wardrobe(api,d);
    });
    form(hips,({loft})=>loft(pants(d),[[-.084,h*.69,.081],[-.025,h,.12],[.045,h,.123],[.122,d.waist,.112]]));
    if(t==='helmet'||t==='curls')form(hips,api=>hem(api,d));
  }
  const limbs=[-1,1].map(q=>{
    const arm=joint(chest,q*w,.476),hand=joint(arm,0,-.323);
    const leg=joint(hips,q*h*.54),shin=joint(leg,0,-.401*l);
    if(model){
      const side=q<0?'0':'1';
      for(const [key,node] of Object.entries({arm,hand,leg,shin}))mount(node,model[key+side]);
    }else{
      sleeve(arm,hand,d,q);
      trousers(leg,shin,d,q);
      if(d.height)extensions(arm,hand,leg,shin,d,q);
    }
    const items=tools(hand,d,q<0);
    for(const item of items)item.scale.setScalar(.61+d.arm*1.4);
    return {arm,hand,leg,shin,items};
  });
  return {...rig,limbs,flies:null};
}
const denim=0x344761;
const pants=d=>d.hat==='cap'?denim:d.hat==='truss'?0x72543e:d.hat==='pomp'?d.jacket:d.coat;
function sleeve(arm,hand,d,q){
  const {hat:t,skin:s,jacket:a,trim:b,arm:r,alt}=d;
  const bare=['truss','pomp','horn','hardhat','toad','vault','fin','beak','lure','moth','drill'].includes(t);
  const puff=t==='curls',roll=t==='cap',silk=t==='quiff';
  form(arm,({loft,oval,line})=>{
    loft(bare||roll?s:a,[[-.36,.52,.58],[-.316,.69,.74],[-.227,.86,.98,.079],[-.154,1,1.04,.072],
      [-.08,.89,1],[-.02,1.04,1.01],[.045,.92,.84],[.082,.57,.6],[.09,0,0]],16);
    if(bare){
      oval(s,q*.41,-.054,0,.72,.112,1);
      line(alt?gold:black,[[q*.98,-.049,.47,.012],[q*.75,-.096,.8,.074],[q*.84,-.146,.6,.02]]);
      if(t==='truss'||alt)loft(a,[[-.235,.938,1.08,.07],[-.183,1.043,1.11,.07]]);
    }else if(puff||roll){
      loft(a,[[-.19,1,1.14],[-.14,1.36,1.38],[-.069,puff?1.8:1.3,1.51],[.024,1.53,1.32],[.09,.64,.68]]);
      loft(roll?white:gold,[[-.206,1.09,1.17],[-.176,1.26,1.32],[-.151,1.29,1.39]]);
      for(let i=-1;i<=1;i++)line(puff?gold:b,[[i*.44,.069,.83,.018],[i*.75,-.043,1.59-i*i*.19,.07],
        [i*.52,-.15,1.31-i*i*.09,.015]]);
    }else if(t==='helmet'){
      loft(gold,[[0,1.29,1.23],[.046,1.4,1.29],[.074,.9,.96]]);
      for(let i=-3;i<=3;i++)oval(b,q*(1.27-i*i*.058),-.016-i*.004,i*.303,.117,.059,.107,6);
    }else{
      line(silk?white:b,[[0,.067,.65,.045],[q*.98,0,.45,.127],[q, -.16,.38,.115],[q*.62,-.338,.28,.051]]);
      if(!silk)for(let i=0;i<3;i++)loft(white,[[-.17+i*.04,1.04,1.13],[-.15+i*.04,1.062,1.13]]);
    }
  },[r,1,r]);
  form(hand,({loft,oval,line})=>{
    const glove=t==='pomp'?alt?black:0xad222c:black;
    loft(bare||roll?s:a,[[-.272,.036,.044],[-.207,.046,.054],[-.111,r*.83,r*.93],[-.064,r*.86,r],
      [.012,r*.63,r*.74],[.035,r*.42,r*.5]]);
    const cuff=silk?.126:t==='pomp'?.086:roll?.069:.059;
    loft(silk?a:bare?white:black,[[-.263,cuff,cuff],[-.206,cuff*.97,cuff],[-.131,r*.82,r*.92]]);
    for(let j=0;j<(bare?5:2);j++){
      const y=-.251+j*.021,u=cuff+(.09+j)*(.84*r-cuff)*.16;
      loft(bare?0xbd8768:gold,[[y,u+.003,u+.006],[y+.008,u+.002,u+.005]],14);
    }
    const f=t==='pomp'?1.42:roll?1.16:1;
    oval(glove,0,-.306,0,.055*f,.063*f,.069*f);
    for(let j=-1.5;j<2;j++)line(bare&&t!=='pomp'?s:glove,[
      [q*.039*f,-.308,j*.029*f,.014*f],[q*.021*f,-.353,j*.029*f,.017*f],[-q*.027*f,-.342,j*.029*f,.011*f]]);
    oval(glove,-q*.041*f,-.299,.043*f,.027*f,.042*f,.032*f);
    if(t==='pomp'||alt)oval(b,q*.053*f,-.304,0,.009,.029,.031);
  });
}
function trousers(leg,shin,d,q){
  const {thigh:r,legs:l,hat:t,jacket:a,trim:b,alt}=d;
  const box=t==='pomp',cargo=t==='truss',baggy=cargo||['cap','hardhat','rescue','chef'].includes(t);
  const flare=['quiff','curls','rail','top'].includes(t);
  const beast=['toad','horn','beak','vault','fin','drill'].includes(t);
  const cloth=t==='top'&&q<0?a:t==='rescue'?a:pants(d);
  const boot=beast?t==='beak'?gold:d.skin:box||['tails','rescue','prism','flare','rail'].includes(t)?a:black;
  form(leg,({loft,line,oval})=>{
    loft(box?d.skin:cloth,[[-.456,.46,.49,.07],[-.395,.73,.78,.07],[-.32,.78,.89],
      [-.175,1,1.12],[-.085,1.05,1.17],[.02,.92,1],[.065,.61,.69]],16);
    if(box||baggy){
      const y=box?-.269:-.385;
      loft(cloth,[[y,box?1.18:.85,1.12],[y+.065,1.18,1.31],[-.12,1.14,1.33],[-.015,.98,1.18]]);
      loft(box?white:black,[[y-.012,box?1.2:.91,1.19],[y+.024,box?1.22:1,1.27]]);
      if(!box&&q===(alt?-1:1)){
        oval(cloth,q,-.202,.44,.48,.116,.83);
        oval(a,q*1.25,-.158,.49,.33,.046,.84);
        oval(gold,q*1.55,-.172,.57,.084,.013,.11);
      }
    }
    if(!baggy)line(box?gold:t==='tails'?a:b,[[q*.86,-.01,.57,.052],[q*(box?1.1:.94),-.16,.56,.14],
      [q*(box?1.05:.71),box?-.268:-.364,.47,.083]]);
    if(cargo||t==='tails')for(const y of [-.24,-.29])loft(black,[[y,.92,1.08],[y+.026,.98,1.09]]);
  },[r,l,r]);
  form(shin,({loft,oval,line})=>{
    const w=flare?1.37:baggy?.85:.65;
    loft(flare||baggy?cloth:boot,[[-.39,w,w+.1],[-.334,w,.93],[-.235,flare?1:.68,.83,-.084],
      [-.112,.89,1,-.108],[-.05,.85,.91],[0,.731,.81,.071],[.042,.52,.56]]);
    if(beast){
      loft(t==='vault'?gold:d.jacket,[[-.154,.921,1.06,-.103],[-.06,.967,1.11,-.06]]);
      if(t==='fin')line(d.glint,[[q*.43,-.33,.18,.168],[q*1.62,-.124,-.479,0]]);
      if(t==='beak')for(let j=0;j<4;j++){
        const y=-.318+j*.041;
        loft(0xb76427,[[y,.772,.953],[y+.012,.776,.956]]);
      }
    }else if(t==='moth'||t==='prism'||t==='flare'){
      for(let j=-1;j<=1;j++)line(j===0?d.glint:a,[[j*.41,-.328,.538,.099],[j*.64,-.145,.846,.203],
        [j*.96,.068-.068*Math.abs(j),.803,0]],.63,5);
      if(t==='moth')for(let j=-2;j<=2;j++)oval(white,j*.424,-.311,.67-j*j*.132,.334,.059,.41);
    }else if(t==='rescue'||t==='hardhat'||t==='lure'){
      loft(black,[[-.367,.998,1.16],[-.121,1.069,1.17]]);
      for(const y of [-.289,-.178])loft(t==='lure'?d.glint:gold,[[y,1.071,1.18],[y+.029,1.077,1.19]]);
    }else if(!flare){
      loft(baggy?a:b,[[-.088,.935,1.07,-.11],[-.057,.924,1,-.06]]);
      if(cargo||t==='helmet'||t==='tails')oval(cargo?black:a,0,-.008,.716,.718,.078,.372);
      for(let j=0;j<(box?6:3);j++){
        const y=-.309+j*.042;
        line(box?white:b,[[-.54,y,.619,.064],[0,y+.014,.828,.08],[.54,y+.026,.61,.064]]);
      }
    }else for(const y of [-.352,-.324])loft(gold,[[y,1.42,1.17],[y+.011,1.39,1.14]]);
    const foot=.41+.1/l,u=baggy?1.04:.89;
    loft(boot,[[-foot+.031,u,1.78,.82],[-foot+.072,u,1.77,.82],[-foot+.109,u*.91,1.39,.61],
      [-.344,.72,.98,.088],[-.29,.62,.72]]);
    loft(beast?boot:black,[[-foot,u,1.74,.82],[-foot+.029,u+.055,1.86,.82]]);
    if(!beast)loft(box||t==='tails'?white:0x644544,[[-foot+.029,u+.057,1.87,.82],[-foot+.044,u+.042,1.84,.82]]);
  },[r,l,r]);
}
