import {addBlock,removeShape} from '../../../physics/colliders.js';
export const brick=0x934c3e,steel=0x354657,glass=0x47939f,cream=0xeee0ba,gold=0xffb634,
  blue=0x184479,red=0xbf4435,stone=0x928b7e,green=0x34654f,wood=0x98633d;
export function replace(p,...ids){
  p.structures=p.structures.filter(s=>{
    if(!ids.includes(s.id))return true;
    for(const a of s.shapes)removeShape(p.colliders,a);
    return false;
  });
}
// Same local frame drives both the rendered pieces and the destruction shapes.
export function site(p,x,z,yaw=0,y=p.colliders.land.heightAt(x,z)){
  const a={kind:'region',x,z,y,boxes:[],collision:[],angle:yaw};
  p.coast.push(a);
  const c=Math.cos(yaw),s=Math.sin(yaw);
  function at(u,v){return [x+u*c+v*s,z+v*c-u*s];}
  function box(u,v,w,d,b,h,color,r=0,hit=true,wedge=false){
    const [X,Z]=at(u,v);
    const part={x:X,z:Z,hx:w/2,hz:d/2,y0:y+b,y1:y+b+h,color,yaw:yaw+r,wedge};
    a.boxes.push(part);
    if(hit)a.collision.push(addBlock(p.colliders,part));
  }
  function paint(u,v,w,d,b,h,color,r=0){box(u,v,w,d,b,h,color,r,false);}
  function sign(title,u,v,h){
    const [X,Z]=at(u,v);
    a.label=title;a.sign=[X,y+h,Z];
  }
  function frame(w,d,h,col,gate=14,cross=0){
    const [X,Z]=at(0,d/2);
    const local=(u,v)=>[c*(u-X)-s*(v-Z),-s*(u-X)-c*(v-Z)];
    a.room={x:X,z:Z,y,c,t:-s,signum:-1,door:0,L:-w/2,R:w/2,H:h,D:d,clear:h-2,local,
      occupies:()=>!a.ruin?.down};
    for(const side of [-1,1]){
      if(cross){
        for(const k of [-1,1])box(side*w/2,k*(d+cross)/4,.7,(d-cross)/2,-2,h+2,col);
        box(side*w/2,0,.7,cross,h-6,6,col);
      }else box(side*w/2,0,.7,d,-2,h+2,col);
      for(let v=-d/2+4;v<d/2;v+=8){
        if(cross&&Math.abs(v)<cross/2+3)continue;
        paint(side*(w/2+.42),v,.25,4.7,2,h-4,glass);
        paint(side*(w/2+.58),v,.3,.26,2,h-4,steel);
        paint(side*(w/2+.61),v,.3,5,h*.55,.25,cream);
        box(side*(w/2+.35),v-3.4,.9,.8,-1,h+2,col);
      }
      paint(side*(w/2+.2),0,1.1,d+1,h+.55,.85,stone);
      for(const k of [-1,1])box(k*(w+gate)/4,side*d/2,(w-gate)/2,.7,-2,h+2,col);
      box(0,side*d/2,gate,.8,h-2,2,col);
      for(let u=-w/2+3;u<w/2;u+=5)if(Math.abs(u)>gate/2+2){
        paint(u,side*(d/2+.4),3.7,.16,2,3,glass);
        paint(u,side*(d/2+.5),4,.45,1.8,.22,cream);
      }
    }
    box(0,0,w+1,d+1,h,.6,steel);
    for(let i=-1;i<=1;i++){
      paint(i*w*.25,0,w*.13,d*.58,h+.61,.25,glass);
      for(let v=-d*.29;v<=d*.29;v+=4)paint(i*w*.25,v,w*.14,.3,h+.86,.16,steel);
    }
    for(let u=-w/2+4;u<w/2;u+=8)paint(u,0,.5,d,h-.22,.23,cream);
  }
  return {box,paint,at,sign,frame,y,a};
}
export function street(p,x,z,n,angle,market=false){
  for(let i=0;i<n;i++){
    const u=(i-(n-1)/2)*19;
    const b=site(p,x+u*Math.cos(angle),z-u*Math.sin(angle),angle);
    const h=8+i%3*3,col=[brick,stone,cream,green][i%4];
    b.frame(17,22,h,col,7);
    b.box(0,12,16,3,5.3,.3,[red,green,blue][i%3]);
    for(let j=-7;j<=7;j+=2)b.paint(j,12,1,3.1,5.6,.06,cream);
    for(let j=7;j<h-1;j+=3)for(let k=-6;k<=6;k+=4)b.paint(k,11.4,2,.2,j,2,steel);
    for(let k of [-1,1]){
      b.box(k*6,0,2,13,0,1,wood);
      for(let j=-4;j<=4;j+=4){
        b.paint(k*6,j,1.7,.3,1,2,cream);
        b.paint(k*6,j+.18,1.4,.12,1.3,1.35,[gold,red,blue][(j+4)/4]);
      }
    }
    b.sign((market?['FARM MARKET','HAMDEN CYCLES','RECORDS','DINER','HARDWARE']:
      ['PRINT STUDIO','WESTVILLE ART','FRAMING','CLAY WORKS','BOOKS'])[i%5],0,11.8,6.8);
  }
}
