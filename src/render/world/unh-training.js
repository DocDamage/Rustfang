// Hazell Athletics Center (1194467) and Peterson Performance Center (1215509).
// UNH 2023 aerial shows the wraparound two-storey glass, higher clerestory and east-end entry hood.
import { ShapeUtils,Vector2 } from 'three';
import { elevation } from './stonework.js';
import { lettering } from './york-type.js';

const ash=0xb0b4b5,white=0xe4e7e6,steel=0x858f97,navy=0x163979,roof=0x464749;
function glass(q,face,x,w,y,top,detail){
  const {box}=face;
  box(x,w*.5,y,top,.094,0x214655);
  const n=Math.ceil(w/(detail?1.53:3));
  for(let i=0;i<n;i++){
    const a=x+(i+.5-n*.5)*w/n;
    box(a,.5*w/n-.034,y+.064,top-.06,.14,i%3?0x517583:0x3c616c);
    box(a-.5*w/n,.049,y-.073,top+.097,.271,white);
    if(detail)box(a,w/n*.5,y+1.09,y+1.138,.21,steel);
  }
  box(x,w/2,y-.049,y+.062,.26,white);
}
export function northHall(q,s,detail){
  const p=s.polygons[0][0].slice(0,-1),peterson=s.id===1215509,points=p.map(([x,z])=>new Vector2(x,z));
  const room=s.unhRooms?.[0],h=s.roof,y=room?.y??s.base;
  const top=i=>[p[i][0],h,p[i][1]];
  const clockwise=ShapeUtils.isClockWise(points);
  for(const [a,b,c] of ShapeUtils.triangulateShape(points,[]))q.quad([top(a),top(c),top(b),top(b)],roof);
  for(let j=0;j<p.length;j++){
    const f=elevation(q,p[j],p[(j+1)%p.length],clockwise?-1:1);
    const {l,box,rect}=f,w=l*.5;
    if(room&&j===room.edge){
      // Keep the central pair open in both levels of detail.
      const {throat:r,clear}=room;
      rect(-w,w,room.facadeBottom,y-.008,0,steel);
      rect(-w,w,y+clear,h,0,0x988477);
      for(const k of [-1,1]){
        const u=k*(w+r)/2;
        rect(u-(w-r)/2,u+(w-r)/2,y-.012,y+clear,0,steel);
        glass(q,f,u,w-r-.146,y+.105,y+4.14,detail);
      }
      box(0,w,h-.22,h+.19,.192,navy);
      box(0,w-.11,y+4.81,y+5.914,1.44,navy);
      lettering(q,{at:(u,h,d)=>f.at(-u,h,d)},0,y+5.319,1.501,15.02,.72,'HAZELL ATHLETICS CENTER',white);
      for(const k of [-1,1])box(k*8.93,.183,y-.44,y+4.84,1.29,steel);
      glass(q,f,0,l-.81,h-3.7,h-2.02,detail);
      continue;
    }
    rect(-w,w,room?.facadeBottom??y-1,h,0,peterson?ash:0x988477);
    box(0,w,h-.22,h+.19,.192,peterson?steel:navy);
    box(0,w,y-.77,y+.39,.107,steel);
    if(detail&&l>4){
      const n=Math.round(l/(peterson?.4:2.7));
      for(let i=0;i<n;i++){
        const u=(i+.5)*l/n-w;
        rect(u-.028,u+.028,y+.39,h-.18,.051,peterson?steel:0x695344);
      }
    }
    if(peterson&&(j===1||j===0||j===2)){
      glass(q,f,0,l-.2,y+.51,y+7.14,detail);
      if(j===1)glass(q,f,0,l-.04,h-4.37,h-2.51,detail);
      else{
        const centre=j===0?1.7:-1.7;
        glass(q,f,centre,l-4.26,h-4.37,h-2.51,detail);
        box(-centre*2,3.24,y+3.1,y+3.38,2.52,white);
        box(-centre*2,3.24,y+3.38,y+3.45,2.52,roof);
      }
    }
    if(!peterson&&l>=9){
      if(j===15){
        glass(q,f,0,l-.92,y+.15,y+4.12,detail);
        box(0,w-.11,y+4.01,y+5.2,1.44,navy);
        lettering(q,f,0,y+4.61,1.501,15.02,.72,'HAZELL ATHLETICS CENTER',white);
        for(const k of [-1,1])box(k*8.93,.183,y-.44,y+4.26,1.29,steel);
      }
      glass(q,f,0,l-.81,h-3.7,h-2.02,detail);
      box(0,w,h-1.97,h-1.69,.44,white);
    }
  }
}
