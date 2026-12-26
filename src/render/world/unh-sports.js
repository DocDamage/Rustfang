// UNH Athletics galleries 3, 4, 5 and 10. Shared station frame for each built and collidable component.
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { station } from './chapel-park.js';
import { column } from './stonework.js';
import { lettering } from './york-type.js';
import { northHall } from './unh-training.js';
export { unhSportsFinish } from './unh-turf.js';

const blue=0x10458e,navy=0x162d4f,gold=0xf4b622,white=0xf1f2ee,steel=0xa5a9ad,iron=0x353c43;
const sides=[-1,1];

function stand(q,s,detail){
  const {box,bar}=station(q,s),{w,rows,step,rise,blue:main}=s;
  const d=rows*step,h=rows*rise,bays=main?7:Math.max(2,Math.round(w/8.7)),bw=w/bays;
  const spacing=detail?1:2;
  for(let i=0;i<rows;i+=spacing){
    const front=-step*i,z=front-step*spacing*.5,top=(i+spacing)*rise;
    box(0,z,w,step*spacing,top-.28,top,steel);
    box(0,front,w,.052,top-.16,top,0xdddecf);
    for(let j=0;j<bays;j++){
      const u=(j+.5)*bw-w/2,tint=main&&j===3?blue:i%2?0xc7c4bc:0xc7c9cf;
      box(u,z,bw-.98,.337,top-.023,top+.158,tint);
      if(detail&&main&&j===3)for(let k=-8;k<=8;k++){
        box(u+k*.55,z-.151,.526,.119,top+.135,top+.535,k%5?blue:0x15509f);
      }
    }
  }
  for(let i=0;i<=bays*2;i++){
    const u=w*(i/(bays*2)-.5);
    box(u,-d,.118,.139,-.59,h+1.02,iron);
    bar([u,.072,0],[u,h-.17,-d],.154,iron);
    if(detail){
      box(u,-d*.5,.109,.128,-.53,h*.5,iron);
      bar([u,0,-d],[u,h*.5,-d*.5],.083,steel);
      if(i>0)bar([u,0,-d],[u-bw*.5,h-.14,-d],.093,iron);
      if(i%2===0){
        for(let j=0;j<rows;j+=4){
          const a=-j*step,b=(j+1)*rise;
          box(u,a-.27,.052,.045,b-.22,b+.918,steel);
          bar([u,b+.918,a-.27],[u,b+.918+rise*3.12,a-step*3.5],.059,steel);
        }
      }
    }
  }
  for(const a of [.24,.61,1])box(0,-d,w,.062,h+a-.047,h+a,steel);
}
function board(q,s,detail){
  const frame=station(q,s),{box}=frame,{w,h,rise:y}=s;
  for(const side of sides){
    box(side*w*.36,0,.23,.23,-.6,y+.2,iron);
    box(side*w*.36,0,.39,.41,-.5,.31,steel);
  }
  box(0,0,w,.42,y,y+h,navy);
  box(0,.223,w-.14,.044,y+.08,y+h-.08,blue);
  box(0,.25,w-.37,.034,y+.19,y+h*.703,0x0e1724);
  box(0,.276,w-.34,.036,y+h*.72,y+h*.746,gold);
  lettering(q,frame,0,y+h*.847,.287,w*.818,h*.147,s.title,white);
  if(!detail)return;
  // Pre-game score display.
  for(const t of sides){
    lettering(q,frame,t*w*.309,y+h*.581,.294,w*.239,h*.089,t<0?'HOME':'GUEST',white);
    const x=t*w*.31,b=y+h*.322,r=h*.097;
    for(const k of sides){
      box(x+k*r*.7,.279,.079,.035,b-r,b+r,0xff542c);
      box(x,.279,r*1.4,.035,b+k*r-.038,b+k*r+.038,0xff542c);
    }
  }
  lettering(q,frame,0,y+h*.41,.299,w*.26,h*.181,'UNH',gold);
  for(let u=-w*.44;u<w*.46;u+=.52)box(u,-.226,.058,.074,y,y+h,iron);
}
function light(q,s,detail){
  const {box,bar}=station(q,s),{x,y,z,h}=s,n=h>18?6:3;
  column(q,x,z,.193,.107,y-.51,y+h+.35,steel);
  column(q,x,z,.367,.331,y-.57,y+.736,0x928d83);
  for(let i=0;i<(n>3?2:1);i++){
    const b=h-.81+i*.81;
    box(0,.183,n*.81,.166,b+.325,b+.454,iron);
    for(let j=0;j<n;j++){
      const u=(j-(n-1)*.5)*.799;
      box(u,.449,.642,.517,b,b+.611,iron);
      box(u,.721,.557,.079,b+.037,b+.574,0xfff8d8);
      if(detail)box(u,.787,.695,.311,b+.555,b+.627,steel);
    }
  }
  if(detail&&n>3){
    box(0,-.46,4.88,.841,h-1.117,h-.951,steel);
    for(const a of sides)bar([0,h-2.3,0],[a*1.75,h-1.09,-.53],.082,iron);
  }
}
function booth(q,s,detail){
  const frame=station(q,s),{box}=frame,{title,w,d,h,high:b}=s;
  const v=d/2,t=b+h;
  box(0,0,w,d,b?b:-.5,t,0xe2e0d8);
  box(0,0,w+.29,d+.38,t-.114,t+.06,iron);
  box(0,0,w+.09,d+.08,b-.032,b+.761,blue);
  lettering(q,frame,0,b+.373,v+.092,w*.78,.379,title,white);
  const n=Math.floor(w/1.33);
  for(let j=0;j<n;j++){
    const x=(j+.5-n*.5)*w/n;
    box(x,v+.052,w/n-.109,.116,t-1.88,t-.331,0x284458);
    if(detail)box(x,v+.123,w/n-.168,.044,t-.825,t-.775,steel);
  }
  if(b){
    for(const k of sides)box(k*(w*.5-.1),0,.191,.26,-.46,b,iron);
    box(0,0,1.71,1.06,t+.044,t+.731,steel);
  }
}
function dugout(q,s,detail){
  const frame=station(q,s),{box}=frame,{w,d,h}=s;
  box(0,0,w+.21,d+.48,h-.186,h,0x565b5e);
  box(0,-d*.5+.099,w,.239,-.43,h,0xb7b8b4);
  box(0,-d*.5+.245,w-.2,.112,.04,h-.573,navy);
  box(0,d*.5+.143,w+.224,.172,h-.364,h,blue);
  lettering(q,frame,0,h-.201,d*.5+.264,3.31,.195,'NEW HAVEN',white);
  for(const side of sides){
    box(side*(w/2-.1),0,.22,d,-.47,h,0xacada6);
    box(side*w*.414,d*.5,.081,.074,0,h-.21,steel);
  }
  box(0,-d*.19,w-.53,.532,.457,.577,0xceaa71);
  for(let u=-w*.46;u<w*.49;u+=1.68)box(u,-d*.19,.116,.491,-.22,.458,iron);
  if(detail)for(let i=0;i<14;i++)box(0,d*(i/14-.47),w+.196,.026,h,h+.02,steel);
}
function fence(q,s,detail){
  const {box,bar}=station(q,s),{w,h,style}=s;
  if(style==='wall'){
    box(0,0,w+.067,.118,-.37,h,blue);
    box(0,0,w+.035,.136,h-.091,h,gold);
    box(0,0,.079,.171,-.25,h,navy);
    return;
  }
  const court=style==='court',net=style==='net';
  box(-w*.5,0,.081,.09,-.39,h,iron);
  box(0,0,w,.062,h-.067,h,iron);
  if(net||court)box(0,0,w,.071,-.26,court?1.22:.825,blue);
  if(!detail)return;
  for(let u=-w*.5+.49;u<w*.5;u+=.5)box(u,0,.018,.018,.01,h-.025,iron);
  for(let b=.13;b<h-.104;b+=.51)bar([-w*.5,b,0],[w*.5,b,0],.019,iron);
}
function post(q,s){
  const {box,bar}=station(q,s);
  box(0,0,.22,.22,-.18,2.9,gold);
  box(0,0,.367,.373,-.15,1.814,blue);
  bar([0,2.876,0],[0,3.05,1.59],.155,gold);
  box(0,1.59,5.74,.122,2.995,3.107,gold);
  for(const t of sides){
    box(t*2.82,1.59,.11,.11,3.035,12.19,gold);
    box(t*2.82,1.59,.111,.111,11.9,12.19,0xfa573c);
  }
}
function net(q,s,detail){
  const {box}=station(q,s);
  for(const t of sides)box(t*6.39,0,.088,.09,-.16,1.113,iron);
  box(0,0,12.81,.062,.939,1.023,white);
  if(!detail)return;
  for(let j=0;j<75;j++)box(j*.17-6.31,0,.019,.023,0,.97,iron);
  for(let j=0;j<6;j++)box(0,0,12.77,.025,.156*j,.156*j+.019,iron);
}
export function unhSportsMesh(site,detail){
  const q=createMeshBuilder();
  for(const [items,draw] of [[site.stands,stand],[site.boards,board],[site.goals,post],[site.lamps,light],
    [site.nets,net],[site.booths,booth],[site.shelters,dugout],[site.fences,fence],[site.halls,northHall]]){
    for(const s of items)if(!s.unhRooms)draw(q,s,detail);
  }
  return q.build();
}
