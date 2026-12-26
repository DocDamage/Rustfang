// Individual Douglas-fir silhouettes. Crown outline, lean and color remain stable during LOD transitions.
import { createMeshBuilder } from '../arena/mesh-builder.js';

const palette=[0x245047,0x335f4e,0x306453,0x427154,0x42675c,0x52744c,0x67844e,0x33634f];
export function timberColor(x,z,y){
  const vein=Math.sin(x*.072+Math.cos(z*.04))+Math.sin(z*.1-x*.031)+Math.cos(z*.026+x*.034);
  if(y<1.7)return vein>.6?0x927e63:0x878573;
  if(y>89+vein*10)return y>144+vein*7?0xb0b9ae:vein>0?0x72736e:0x697372;
  if(y>47+vein*9)return vein>.3?0x626e62:0x505e52;
  return vein>1.3?0x7a844f:vein>.15?0x647b4c:vein>-1?0x567343:0x4d6546;
}
export function timberTrees(trees,detail=true){
  const q=createMeshBuilder();
  for(const {x,z,y,h,w,age} of trees){
    const seed=age*21.42,lean=Math.sin(seed)*w*.16;
    const pos=(a,r,t)=>[x+Math.cos(a)*r+lean*t,y+t*h,z+Math.sin(a)*r];
    const sides=detail?10:5,layers=detail?5:3;
    const color=palette[Math.floor(age*palette.length)];
    const trunk=h*.014;
    for(let i=0;i<4;i++){
      const a=Math.PI*i/2,b=a+Math.PI*.5;
      q.quad([pos(a,trunk,-.09),pos(a,trunk*.65,.46),pos(b,trunk*.65,.46),pos(b,trunk,-.09)],0x644939);
    }
    for(let j=0;j<layers;j++){
      const t=j/layers,base=.18+.71*t+.07*Math.sin(seed+j*.23),r=w*(1-.79*t);
      const height=j===layers-1?1:Math.min(.97,base+.33+.13*(1-t));
      const p=(i,layer)=>{
        const a=seed+j*.79+i/sides*Math.PI*2;
        const irregular=.97+.21*Math.sin(a*3+seed)+.08*Math.cos(a*4-j);
        if(layer===0)return pos(a,r*irregular,base+(i%2?.044:-.014)+.02*Math.sin(a*3));
        return pos(a,r*irregular*.57,base+(height-base)*.34+.025*Math.sin(a*3));
      };
      const tip=pos(seed+j,r*.045,height);
      let prev=p(0,0),high=p(0,1);
      for(let i=1;i<=sides;i++){
        const b=p(i,0),c=p(i,1),grade=.74+.28*t+.09*Math.cos(i*2.9+seed);
        if(detail)q.quad([prev,high,c,b],color,{shade:grade*.84});
        q.quad([detail?high:prev,tip,tip,detail?c:b],color,{shade:grade*1.18});
        prev=b;high=c;
      }
    }
    if(detail&&age>.62){
      // Fern clumps at the drip line.
      for(let j=0;j<6;j++){
        const a=seed+j*2.39,c=Math.cos(a),s=Math.sin(a);
        const P=(f,l,e)=>[x+c*f-s*l,y+e,z+s*f+c*l];
        q.quad([P(0,0,-.4),P(1,-.47,.79),P(2.1,0,.35),P(1,.47,.79)],0x79954b);
      }
    }
  }
  return q.build();
}
