// Lidar supplies the centre and height. Divide the crown into branch-grown lobes using a
// position seed so it keeps the same outline and seasonal colouring as a cell changes detail.
import { createRng } from '../../core/rng.js';
const leaves=[0x537a47,0x6a8944,0x436b4c,0x758a3e,0x5c8349,0x718845,0x947f36,0xac5a2e,0xb68632,0x517557];
const TAU=2*Math.PI;
function limb(q,A,B,r,R){
  const p=([x,y,z],s,t)=>[x+Math.sin(t)*s,y,z+Math.cos(t)*s];
  for(let i=0;i<5;i++){
    const a=i*TAU/5,b=a+TAU/5;
    q.quad([p(A,r,a),p(A,r,b),p(B,R,b),p(B,R,a)],i===2?0x614431:0x564134);
  }
}
export function elmTree(q,{x,y,z,w,h,evergreen},detail){
  const rng=createRng(Math.floor(x*2631)^Math.floor(z*12803));
  const r=w*rng.range(1.1,1.48),angle=rng.range(0,TAU),color=evergreen?rng.pick([0x2d5939,
    0x3f703c,0x3e714d,0x598349,0x66894d]):rng.pick(leaves);
  const Y=y+h*rng.range(.24,.38),trunk=Math.min(.47,.09+h*.014);
  const root=[x,y-.5,z],joint=[x+.12,Y,z-.06];
  limb(q,root,joint,trunk*1.22,trunk*.83);
  limb(q,joint,[x-.3,y+.83*h,z+.1],trunk*.84,.073);
  const lobes=detail?8:4,sides=detail?8:5,levels=detail?4:3;
  for(let k=0;k<lobes;k++){
    const a=k*2.399+angle,off=k?r*rng.range(.36,.77):0;
    const dx=Math.cos(a),dz=Math.sin(a),cx=x+dx*off,cz=z+dz*off;
    const radius=r*(k?rng.range(.4,.69):.72),rise=h*(k?rng.range(.123,.212):.216);
    const cy=y+h*(k?rng.range(.55,.77):.784);
    const tone=(k?.87+k*.038:1.24)*rng.range(.92,1.13);
    if(detail&&k>0){
      const elbow=[x+dx*off*.74,(Y+cy)*.5,z+dz*off*.74];
      limb(q,joint,elbow,trunk*.53,trunk*.27);
      limb(q,elbow,[cx,cy,cz],trunk*.27,.04);
    }
    const point=(i,j)=>{
      const t=i*TAU/sides+a,p=j*Math.PI/levels-Math.PI/2;
      const rad=radius*Math.cos(p)*(1+.16*Math.cos(3*t+p)+.1*Math.sin(5*t+z));
      return [cx+Math.cos(t)*rad,cy+rise*Math.sin(p)+rad*.14*Math.cos(3*t),cz+Math.sin(t)*rad];
    };
    for(let j=0;j<levels;j++)for(let i=0;i<sides;i++){
      const corners=[point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j)];
      if(!j)corners.push(corners.shift());
      q.quad(corners,color,{shade:tone*(.68+.57*(j+.5)/levels+.095*Math.cos(i*3.2))});
    }
  }
}
