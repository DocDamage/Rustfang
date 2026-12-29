// Lidar supplies the centre and height. Divide the crown into branch-grown lobes using a
// position seed so it keeps the same outline and seasonal colouring as a cell changes detail.
import { createRng } from '../../core/rng.js';
const leaves=[0x537a47,0x6a8944,0x436b4c,0x758a3e,0x5c8349,0x718845,0x947f36,0xac5a2e,0xb68632,0x517557];
const TAU=2*Math.PI;
// Each spray grows out from a fork, with the base of the texture anchored on the twig.
function sprays(q,C,radius,rise,color,phase,tone){
  const [x,y,z]=C;
  for(let i=0;i<5;i++){
    const a=phase+i*2.399,dx=Math.cos(a),dz=Math.sin(a);
    const tilt=.63*Math.sin(i*2.2+phase)-.21;
    const end=[x+dx*radius*.62,y+rise*tilt,z+dz*radius*.62];
    limb(q,C,end,.027,.008,3);
    for(let j=0;j<5;j++){
      const t=.24+.16*j,angle=a+.91*Math.sin(5.1*j+phase),lean=.8-.28*j;
      const ux=Math.cos(angle),uz=Math.sin(angle);
      const breadth=radius*(.47+.082*Math.sin(i+j*7.3));
      const px=x+dx*radius*.62*t,py=y+rise*tilt*t,pz=z+dz*radius*.62*t;
      const point=(side,h)=>[px+uz*breadth*side+ux*h*radius*lean,
        py+h*rise*(.76-.065*j)+side*breadth*.32*Math.cos(a+j),
        pz-ux*breadth*side+uz*h*radius*lean];
      const u=-2+.5*((i+j)%2),v=-2+.5*(j%2);
      const uv=[u+.003,v+.003,u+.497,v+.497];
      const shade=tone*(.69+.15*j+.113*Math.cos(a+j));
      q.quad([point(-1,0),point(1,0),point(1,1),point(-1,1)],color,{uv,shade});
    }
  }
}
function limb(q,A,B,r,R,n=5){
  const p=([x,y,z],s,t)=>[x+Math.sin(t)*s,y,z+Math.cos(t)*s];
  for(let i=0;i<n;i++){
    const a=i*TAU/n,b=a+TAU/n;
    q.quad([p(A,r,a),p(A,r,b),p(B,R,b),p(B,R,a)],i===2?0x614431:0x564134);
  }
}
export function elmTree(q,{x,y,z,w,h,evergreen},detail){
  const rng=createRng(Math.floor(x*2631)^Math.floor(z*12803));
  const r=w*rng.range(1.1,1.48),angle=rng.range(0,TAU);
  const color=evergreen?rng.pick([0x2d5939,0x3f703c,0x3e714d,0x598349,0x66894d]):rng.pick(leaves);
  const Y=y+h*rng.range(.24,.38),trunk=Math.min(.47,.09+h*.014);
  const root=[x,y-.5,z],joint=[x+.12,Y,z-.06];
  limb(q,root,joint,trunk*1.22,trunk*.83);
  limb(q,joint,[x-.3,y+.83*h,z+.1],trunk*.84,.073);
  const lobes=detail?8:4,sides=5,levels=3;
  for(let k=0;k<lobes;k++){
    const a=k*2.399+angle,off=k?r*rng.range(.36,.77):0;
    const dx=Math.cos(a),dz=Math.sin(a),cx=x+dx*off,cz=z+dz*off;
    const radius=r*(k?rng.range(.4,.69):.72),rise=h*(k?rng.range(.123,.212):.216);
    const cy=y+h*(k?rng.range(.55,.77):.784);
    const tone=(k?.87+k*.038:1.24)*rng.range(.92,1.13);
    if(detail&&k>0){
      const height=(cy-Y)*.085*(k%4),along=height/(y+.83*h-Y);
      const fork=[joint[0]-.42*along,Y+height,joint[2]+.16*along];
      const elbow=[x+dx*off*.58+dz*.16,(Y+cy)*.5,z+dz*off*.58-dx*.16];
      limb(q,fork,elbow,trunk*.39,trunk*.21);
      limb(q,elbow,[cx,cy,cz],trunk*.21,.021);
    }
    if(detail){
      sprays(q,[cx,cy,cz],radius,rise,color,a,tone);
      continue;
    }
    const shell=(t,f)=>{
      const p=f*Math.PI-Math.PI/2;
      const rad=radius*Math.cos(p)*(1+.16*Math.cos(3*t+p)+.1*Math.sin(5*t+z));
      return [cx+Math.cos(t)*rad,cy+rise*Math.sin(p)+rad*.14*Math.cos(3*t),cz+Math.sin(t)*rad];
    };
    const point=(i,j)=>shell(i*TAU/sides+a,j/levels);
    for(let j=0;j<levels;j++)for(let i=0;i<sides;i++){
      const corners=[point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j)];
      if(!j)corners.push(corners.shift());
      const normals=corners.map(([px,py,pz])=>{
        const x=px-cx,y=(py-cy)*radius/rise,z=pz-cz;
        const length=Math.hypot(x,y,z)||1;
        return [x/length,y/length,z/length];
      });
      q.quad(corners,color,{uv:[-4,-4,-3,-3],normals,shade:tone*(.71+.42*(j+.5)/levels+.082*Math.cos(i*3.2))});
    }
  }
}
