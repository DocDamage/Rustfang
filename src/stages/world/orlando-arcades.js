import {site} from '../elm-city/region/kit.js';

// Ground-floor galleries follow measured exterior walls. Keep the door in the longest bay.
export function arcadeFloor(p,s,ring,low,ceiling){
  const {cx,cz}=s.shapes[0],b=site(p,cx,cz,0,low),h=ceiling-low;
  b.a.asset='Orlando gallery';b.a.host=s;
  let longest=0,door;
  const walls=[];
  for(let j=1;j<ring.length;j++){
    const [x,z]=ring[j-1],[u,v]=ring[j],length=Math.hypot(u-x,v-z);
    const w={x:(x+u)/2-cx,z:(z+v)/2-cz,length,yaw:Math.atan2(z-v,u-x)};
    walls.push(w);
    if(length>longest){longest=length;door=w;}
  }
  const col=[0xcaa27e,0x937361,0x7198a0,0xddd3b2][s.id%4];
  for(const a of walls){
    const {x,z,length:l,yaw}=a;
    const part=(u,w,y,d,c,hit=true)=>b.box(x+u*Math.cos(yaw),z-u*Math.sin(yaw),w,.38,y,d,c,yaw,hit);
    if(l<.3)continue;
    if(a!==door||l<10){
      part(0,l,0,h,col);
      if(l>6)part(0,l*.77,1.75,1.8,0x213c55,false);
    }else{
      for(const k of [-1,1]){
        part(k*(l+8)/4,(l-8)/2,0,h,col);
        part(k*4,.65,0,h,0x38465c);
      }
      part(0,8,h-.65,.65,0xc84842);
      b.a.entry=[cx+x,cz+z];
    }
  }
  // The polygon ceiling uses the same roof triangulation as the exterior.
  s.arcade=true;
  if(s.shapes[0].hx>9&&s.shapes[0].hz>9){
    const b2=site(p,cx,cz,0,p.colliders.land.heightAt(cx,cz));
    b2.a.asset='retail counter';b2.a.host=s;
    b2.box(0,0,5,1.8,0,1.2,0x6e4131);
    b2.paint(0,0,5.3,2,1.2,.16,0xffe4b2);
    for(let j=-2;j<=2;j++)b2.paint(j,0,.6,.8,1.36,.8,j%2?0xe66d49:0x459b98);
  }
}
