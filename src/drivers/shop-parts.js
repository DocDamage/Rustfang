// Shaped kitchen and recovery fittings. All dimensions are local to the prop.
import {hex,rod,screw,turning} from './grip-hardware.js';

const black=0x252724,steel=0x96988d,edge=0xb9b2a1;

export function coupling(stamp,x,y,z,r,metal,trim){
  turning(stamp,x,y,[[z-.019,r*.83],[z-.017,r,black],[z-.012,r*1.08,metal],
    [z+.007,r*1.08,trim],[z+.019,r*.98,metal],[z+.020,r*.80,edge]],16);
}

export function curvedTether(stamp,points,line,trim,r=.011){
  rod(stamp,points,line,r,10);
  for(const i of [0,points.length-1]){
    const [x,y,z]=points[i];
    coupling(stamp,x,y,z,r*1.27,steel,trim);
  }
}

export function vertical(stamp,x,y,z,rings,sides=24,scale=1){
  turning((color,positions,normals)=>{
    for(let i=0;i<positions.count;i++){
      const [a,b,c]=[positions.getX(i),positions.getY(i),positions.getZ(i)];
      positions.setXYZ(i,x+a,y+c,z-b*scale);
      const [u,v,w]=[normals.getX(i),normals.getY(i),normals.getZ(i)];
      normals.setXYZ(i,u,w,-v/scale);
    }
    stamp(color,positions,normals);
  },0,0,rings,sides);
}

export function tray(stamp,x,y,start,end,width,lift,finish,trim){
  const corners=[[-1,0],[-1,1],[1,1],[1,0]];
  function frame(up){
    const w=width*(up?1:.80),rise=y+(up?lift:0),short=up?0:.016;
    return corners.map(([q,f])=>[x+q*w,rise,start+short+(end-start-short*2)*f]);
  }
  const top=frame(true),base=frame(false);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    rod(stamp,[top[i],top[j]],trim,.006);
    rod(stamp,[base[i],base[j]],finish,.004);
    rod(stamp,[base[i],top[i]],trim,.0045);
  }
  for(const q of [-1,1]){
    for(let i=1;i<8;i++){
      const f=i/8,z0=start+.016+(end-start-.032)*f,z1=start+(end-start)*f;
      rod(stamp,[[x+q*width*.80,y,z0],[x+q*width,y+lift,z1]],finish,.0031);
    }
    rod(stamp,[[x+q*width*.9,y+lift*.52,start+.008],[x+q*width*.9,y+lift*.52,end-.008]],finish,.0034);
  }
  for(let i=1;i<5;i++){
    const z=start+.015+(end-start-.030)*i/5;
    rod(stamp,[[x-width*.80,y,z],[x+width*.80,y,z]],finish,.0034);
  }
}


const grips={
  drain:{
    form:[[-.095,.051],[-.061,.004],[-.075,-.062],[-.081,-.104],[-.065,-.116],
      [.010,-.099],[.028,-.044],[.036,-.022],[.041,.053]],w:.048,
    guard:[[.032,-.011],[.048,-.039],[.087,-.052],[.121,-.033],[.120,.038]],r:.0083,
  },
  silt:{
    form:[[-.091,.062],[-.066,.022],[-.096,-.078],[-.104,-.107],[-.072,-.113],
      [-.032,-.100],[-.010,-.076],[.021,-.021],[.077,.047]],w:.049,
    guard:[[.027,.003],[.012,-.030],[.026,-.056],[.091,-.057],[.116,-.022],[.117,.037]],r:.005,
  },
  overflow:{
    form:[[-.076,.049],[-.057,.020],[-.062,-.110],[-.046,-.126],[-.002,-.128],
      [.028,-.115],[.041,-.049],[.032,.027],[.064,.049]],w:.056,
    guard:[[.038,-.008],[.048,-.030],[.116,-.031],[.144,-.019],[.144,.049]],r:.008,
  },
  order:{
    form:[[-.086,.047],[-.072,.008],[-.081,-.059],[-.064,-.109],[-.027,-.119],
      [.015,-.106],[.026,-.069],[.013,-.023],[.021,.019],[.060,.048]],w:.048,
    guard:[[.021,-.012],[.017,-.039],[.037,-.066],[.072,-.073],[.100,-.056],[.108,-.017],[.098,.041]],r:.0056,
  },
  gravy:{
    form:[[-.114,.063],[-.099,.010],[-.115,-.077],[-.108,-.096],[-.071,-.112],
      [-.031,-.097],[.010,-.049],[.034,-.028],[.070,.050]],w:.043,
    guard:[[.021,-.012],[.054,-.045],[.104,-.039],[.122,-.008],[.112,.018],[.080,.044]],r:.0062,
  },
  fryer:{
    form:[[-.089,.054],[-.079,-.018],[-.067,-.041],[-.081,-.085],[-.068,-.109],[-.039,-.115],
      [.007,-.102],[.013,-.075],[.038,-.041],[.028,-.003],[.042,.044]],w:.054,
    guard:[[.034,-.023],[.047,-.052],[.090,-.053],[.113,-.043],[.120,.025],[.110,.046]],r:.0071,
  },
};

export function handleUnit(k,stamp,type,cloth,body,trim){
  const {form,w,guard,r}=grips[type],{p,disc}=k;
  p(black,form,w);
  const panel=form.map(([z,y])=>[-.035+(z+.035)*.73,-.028+(y+.028)*.65]);
  p(cloth,panel,w+.005);
  p(body,panel.map(([z,y])=>[-.035+(z+.035)*.91,-.028+(y+.028)*.88]),w+.007);
  const contour=type==='drain'||type==='fryer';
  const wood=type==='gravy'||type==='order';
  for(let i=0;i<(wood?6:9);i++){
    const y=-.008-i*.008,z=type==='gravy'?-.068-i*.002:-.037-i*.0017;
    const lean=wood?.006:contour?-.006+.012*Math.sin(i*1.1):.002;
    p(i%4===0?trim:cloth,[[z-.011,y],[z+.030,y+lean],[z+.031,y+lean-.003],[z-.012,y-.0037]],w+.0085);
  }
  const rad=type==='overflow'?.010:.005;
  for(const q of [-1,1]){
    rod(stamp,guard.map(([z,y])=>[q*r*.60,y,z]),trim,r,10);
    rod(stamp,[[q*.007,.043,.063],[q*.007,.019,.062],[q*.007,.006,.055],
      [q*.007,-.006,.063]],black,rad,10);
  }
  const bolt=type==='gravy'?-.079:-.045;
  screw(k,bolt,-.010,w+.009,.006,trim);
  screw(k,bolt-.006,-.074,w+.009,.007,trim);
  disc(black,guard[0][0],guard[0][1],r*1.15,w+.002);
}

export function breechCap(stamp,x,y,z,r,body,trim){
  turning(stamp,x,y,[[z-.025,.0002],[z-.025,r*.41,black],[z-.021,r*.67,edge],
    [z-.013,r*.83,body],[z-.006,r,trim],[z+.004,r*1.05,body],[z+.017,r*1.05,steel],
    [z+.025,r*.91,body]],24);
  hex(stamp,x,y,z-.023,r*.39,trim);
  for(const deg of [0,2.0944,4.1888]){
    const u=x+r*.69*Math.cos(deg),v=y+r*.69*Math.sin(deg);
    hex(stamp,u,v,z-.010,r*.13,edge);
  }
}
