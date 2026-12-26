import { station } from './chapel-park.js';
import { column } from './stonework.js';
import { lettering } from './york-type.js';

const north=Math.PI,east=north/2;
const blue=0x114881,navy=0x142f54,gray=0xa6a8a3,white=0xf9f3e6;
const black=0x212936,red=0xca202c,amber=0xffbd27,glass=0x36556b;

function glazing(q,p,w,depth,label,danger=false){
  const f=station(q,p),{box,at}=f;
  const door=danger?station(q,{...p,x:p.x-9.44*Math.sin(p.yaw),z:p.z-9.44*Math.cos(p.yaw)}).box:box;
  door(0,.39,w,.88,-.46,3.91,black);
  const step=(w-.12)/10;
  for(let i=-5;i<5;i++){
    const x=(i+.5)*step;
    door(x,.84,step-.086,.05,.12,2.88,glass);
    door(x,.85,step-.086,.05,2.9,3.59,i%3?0x92adbb:0xb5b79e);
    door(x,.89,step-.086,.032,1.245,1.354,danger?red:0x7294ae);
    if(Math.abs(i+.5)>2)continue;
    door(x,.9,step-.06,.04,.036,.22,gray);
    door(x,.943,.05,.05,.89,1.32,white);
  }
  box(0,depth/2,w+.58,depth,3.93,4.72,danger?red:blue);
  box(0,depth/2,w+.74,depth+.14,4.72,4.9,white);
  box(0,depth/2,w+.15,depth-.09,3.82,3.93,black);
  for(let i=-4;i<=4;i++)box(i*w/10,depth-.69,.38,.18,3.78,3.83,0xffdf90);
  lettering(q,f,0,4.326,depth+.045,danger?6.12:9.94,.509,label,white);
  for(const k of [-1,1]){
    const [x,,z]=at(k*(w*.5-.23),0,danger?depth-.55:Math.min(2,depth-.55));
    column(q,x,z,.218,.218,p.y-.48,p.y+3.91,gray,10);
    column(q,x,z,.26,.26,p.y-.38,p.y+.48,black,10);
    if(danger)column(q,x,z,.232,.232,p.y+1.06,p.y+1.25,red,10);
  }
}
function gable(q,p,w,h){
  const {at,bar}=station(q,p);
  for(const sign of [-1,1]){
    const pt=(u,y,v=0)=>at(sign*u,y,v);
    q.quad([pt(0,0),pt(w,0),pt(0,h),pt(0,h)],glass);
    q.quad([pt(w,0,.15),pt(w,0,-2.8),pt(0,h,-2.8),pt(0,h,.15)],gray);
    bar([0,h,.149],[sign*w,0,.149],.236,white);
    for(let i=0;i<6;i++){
      const u=w*i/6;
      bar([sign*u,0,.08],[sign*u,h*(1-u/w),.08],.062,gray);
    }
  }
  bar([-w,.58,.08],[w,.58,.08],.065,white);
}
function marker(q,p){
  const f=station(q,p),{box}=f;
  box(0,0,5.96,.33,-.14,2.22,blue);
  box(0,.014,6.02,.42,-.22,.22,gray);
  box(2.55,.03,.172,.29,.22,2.22,0x3b9ebe);
  box(2.8,.03,.088,.29,.22,2.22,white);
  lettering(q,f,-.3,1.79,.207,4.66,.337,'YALE NEW HAVEN HEALTH',white);
  lettering(q,f,-.58,1.234,.208,4,.209,'YALE NEW HAVEN HOSPITAL',white);
  lettering(q,f,-.67,.633,.207,3.82,.213,'SAINT RAPHAEL CAMPUS',white);
}
function garden(q,pose,detail){
  const {box,at,bar}=station(q,pose(-150.5,18.1));
  box(0,-2,6.51,12.1,-.65,-.18,0xc0b7a1);
  box(0,-2,6.24,11.83,-.18,-.103,0x626536);
  box(-1.22,0,.28,.28,-.26,3.51,0x543b2b);
  for(let j=0;j<9;j++){
    const t=j*2.4,u=-1.22+Math.cos(t)*1.15,v=Math.sin(t)*1.15;
    bar([-1.22,1.9,0],[u,3.4,v],.109,0x6e4930);
    const [x,y,z]=at(u,3.7+j%3*.36,v);
    column(q,x,z,1.1,1.56,y-.61,y+.16,j%2?0x505c23:0x61712b,7);
    column(q,x,z,1.56,.32,y+.16,y+1.33,j%2?0x838735:0x677828,7);
  }
  const pole=station(q,pose(-152.75,20.6,north));
  pole.box(0,0,.113,.113,-.47,12.64,white);
  pole.box(0,0,.21,.21,12.64,12.86,amber);
  const pt=(u,j)=>pole.at(-u,12.23-j*.104-u*.092,.218*Math.sin(3.5*u));
  for(let i=0;i<11;i++)for(let j=0;j<13;j++){
    const u=i*.218,v=u+.218;
    q.quad([pt(u,j),pt(v,j),pt(v,j+1),pt(u,j+1)],i<5&&j<7?navy:j%2?white:red);
  }
  for(const u of [-162,-137.05])for(let v=10;v<27;v+=1){
    const lane=station(q,pose(u,v));
    lane.box(0,0,.138,1.038,-.16,.089,amber);
  }
  const lamp=station(q,pose(-153.36,10.3,north));
  lamp.box(0,0,.157,.157,-.15,4.55,black);
  lamp.box(0,0,.281,.281,-.13,.54,black);
  const [lx,ly,lz]=lamp.at(0,4.38,0);
  column(q,lx,lz,.096,.316,ly,ly+.32,white,10);
  column(q,lx,lz,.316,.164,ly+.32,ly+.6,white,10);
  column(q,lx,lz,.233,.058,ly+.6,ly+.71,black,10);
  if(!detail)return;
  for(const sign of [-1,1]){
    for(let j=0;j<17;j++){
      const u=sign*(2.43+.16*Math.sin(j*7)),v=3-j*.555;
      box(u,v,.7,.72,-.37,.47+.04*(j%4),j%3?0x51602c:0x647d3a);
      box(u+.18,v,.234,.35,.49,.59,j%3?0xf99238:0xeddb83);
    }
  }
}
function ambulance(q,p){
  const f=station(q,p),{box,at}=f;
  box(0,0,2.22,6.52,.26,.87,black);
  box(0,-1.06,2.5,4.92,.67,2.958,white);
  box(0,1.92,2.15,1.32,.73,2.33,white);
  box(0,2.95,2.15,1.02,.71,1.49,white);
  box(0,2.6,2,.12,1.55,2.25,black);
  box(0,3.46,1.28,.075,.8,1.38,black);
  box(0,3.51,2.2,.15,.51,.71,gray);
  box(0,2.12,1.76,.31,2.34,2.52,red);
  box(0,1.467,2.45,.09,2.54,2.86,red);
  lettering(q,f,0,2.704,1.53,1.96,.2,'AMBULANCE',white);
  for(const k of [-1,1]){
    box(k*.829,3.486,.38,.083,1.07,1.31,0xffdd9e);
    box(k*1.075,1.98,.06,.99,1.54,2.22,glass);
    box(k*1.105,1.97,.068,1.25,1.11,1.33,red);
    box(k*1.26,-1.06,.054,4.93,1.01,1.39,red);
    box(k*1.26,-1.06,.054,4.93,.87,.958,blue);
    box(k*1.27,-.4,.065,.195,1.71,2.56,blue);
    box(k*1.27,-.4,.065,.828,2.033,2.23,blue);
    for(const v of [-3.24,-1.02,1.119])box(k*1.26,v,.047,.41,2.61,2.838,v<0?red:amber);
    for(const v of [-2.23,2.497]){
      for(const [r,u,c] of [[.455,1.14,black],[.248,1.26,gray],[.109,1.28,black]]){
        const rim=(a,x)=>at(k*x,.458+r*Math.cos(a),v+r*Math.sin(a));
        for(let j=0;j<12;j++){
          const a=j*Math.PI/6,b=a+Math.PI/6,mid=at(k*u,.458,v);
          q.quad([rim(a,.75),rim(b,.75),rim(b,u),rim(a,u)],c);
          q.quad([rim(a,u),rim(b,u),mid,mid],c);
        }
      }
    }
    const side={at:(u,h,d)=>at(k*d,h,-k*u)};
    lettering(q,side,k*2.12,2.17,1.31,2.03,.264,'AMBULANCE',navy);
  }
}
function emergency(q,pose){
  const awning=station(q,pose(-26.19,91.5,east));
  awning.box(0,-4.1,11.54,8.22,4.72,4.93,gray);
  for(let j=-2;j<=2;j++)awning.box(2*j,-3.7,.31,4,4.68,4.73,white);
  glazing(q,pose(-26.19,91.5,east),11.41,3.61,'EMERGENCY',true);
  const f=station(q,pose(-10.78,73.25)),{box,bar}=f;
  box(0,0,5.16,.58,3.9,5.94,red);
  lettering(q,f,0,5.246,.318,4.64,.709,'EMERGENCY',white);
  lettering(q,f,.47,4.425,.318,3.58,.342,'TRAUMA CENTER',white);
  bar([-1.327,4.41,.318],[-2.212,4.41,.318],.14,white);
  for(const k of [-1,1])bar([-2.212,4.41,.318],[-1.87,4.41+k*.239,.318],.14,white);
  ambulance(q,pose(-27.5,108.4,north));
}
function adams(q,pose){
  const f=station(q,pose(-208,132.12,0,27.8)),{box}=f;
  box(-2.76,.43,5.83,.42,21.7,25.84,navy);
  for(const [i,t] of ['YALE','NEW HAVEN','HEALTH'].entries()){
    lettering(q,f,-2.84,25.02-1.16*i,.684,t.length*.51,.69,t,white);
  }
  const entry=station(q,pose(-236,132)),{box:canopy}=entry;
  canopy(0,4,33,8,4.8,5.47,white);
  canopy(0,8,33,.25,4.76,5.57,navy);
  for(const u of [-15,15])canopy(u,7,.425,.42,-.72,4.86,gray);
  lettering(q,entry,0,5.18,8.16,14.2,.441,'ADAMS NEUROSCIENCES CENTER',white);
  for(const u of [-7,7])glazing(q,pose(-236+u,132.05),9,1.21,'YALE NEW HAVEN HEALTH');
  const garden=station(q,pose(-211,84,0,27.8));
  garden.box(0,0,15.7,37.4,0,.09,0xc5baab);
  for(let i=0;i<5;i++){
    const u=i%2?3:-3,v=i*7-14;
    garden.box(u,v,6.4,5.8,.08,.44,0x638448);
    const [x,y,z]=garden.at(u,.43,v);
    column(q,x,z,.1,.07,y,y+2.6,0x563924,6);
    column(q,x,z,1.79,.82,y+1.66,y+4.38,0x5e752f,8);
  }
}
export function campusGates(q,{pose,kind},detail){
  if(kind==='main'){
    glazing(q,pose(-147.6,31.65,north),11.48,4.36,'SAINT RAPHAEL CAMPUS');
    gable(q,pose(-147.6,27.16,north,19.28),5.7,3.26);
    garden(q,pose,detail);
    marker(q,pose(-150.5,11.26,north));
    emergency(q,pose);
    adams(q,pose);
    const deck=station(q,pose(-109.5,162.88));
    deck.box(0,-3.48,16.64,6.95,4.65,4.98,gray);
    deck.box(0,.14,16.64,.5,4.77,5.74,blue);
    deck.box(0,.14,16.71,.57,5.74,5.81,white);
    lettering(q,deck,0,5.26,.43,10.3,.46,'GEORGE STREET GARAGE',white);
    for(const u of [-5,5])deck.box(u,-4.2,5.77,4.32,4.46,4.52,gray);
  }else if(kind==='selina')glazing(q,pose(-169.3,165.26),7,1.68,'SELINA LEWIS');
  else if(kind==='orchard')glazing(q,pose(11.96,66,-east),11,1.98,'ORCHARD STREET GARAGE');
  else glazing(q,pose(11.91,133,-east),10,1.82,'PARKING');
}
