// Woodward and Tuttle. Separate grey curb, brick apron, dark mulch and planted centre.
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { framed } from '../arena/boxes.js';
import { column } from './stonework.js';

const cream=0xede4d2,rim=0xbbb4a9,red=0xba3e38;
function island(q,s,detail){
  const {x,y,z}=s,n=detail?64:24;
  const point=(u,r,h)=>[x+r*Math.cos(u*2*Math.PI/n),y+h,z+r*Math.sin(u*2*Math.PI/n)];
  for(let j=0;j<n;j++){
    const ring=(a,h,b,g,color,side=0)=>{
      const p=(i,r,k)=>point(j+i+side,r,k);
      q.quad([p(0,a,h),p(1,a,h),p(1,b,g),p(0,b,g)],color);
    };
    ring(5.54,-.39,5.54,.117,0x847d74);
    ring(5.54,.117,5.43,.187,0xebe3d7);
    ring(5.43,.187,5.25,.187,rim);
    for(let i=0;i<5;i++){
      const a=5.25-i*.4,b=a-.4;
      const brick=[0xa46958,0xb6725b,0x9f6354,0xb27260,0x996155][(i*3+j)%5];
      ring(a,.18,b,.18,brick,(i%2)*.5);
      if(detail)ring(a,.191,a-.019,.191,0x683d38);
    }
    ring(3.25,.18,3.25,.3,0x8a7363);
    ring(3.25,.3,3.06,.3,rim);
    ring(3.06,.29,0,.37,0x714c3b);
  }
  for(let i=0;i<35;i++){
    const a=i*2.39996,r=2.69*Math.sqrt(i/35),h=.43+.107*(i%5);
    const px=x+r*Math.cos(a),pz=z+r*Math.sin(a);
    column(q,px,pz,.281,.448,y+.3,y+h,0x4e5835,6,a);
    column(q,px,pz,.449,.163,y+h,y+h+.218,i%4===0?0x92843e:0x758048,6,a);
  }
}
function yieldPost(q,p){
  const {x,y,z}=p,at=framed(p);
  column(q,x,z,.052,.042,y-.27,y+2.41,0x898a87);
  for(const [size,col,d] of [[.591,0x91989b,-.069],[.583,cream,-.073],[.54,red,-.079],[.339,cream,-.084]]){
    const top=y+2.24+.5*size;
    q.quad([at(0,y+2.24-size,d),at(-.866*size,top,d),at(0,top,d),at(.866*size,top,d)],col);
  }
  // Letter the central white triangle on the road-facing side.
  const glyphs=['101101010010010','111010010010111','111100110100111','100100100100111','110101101101110'];
  for(const [i,g] of glyphs.entries())for(let j=0;j<15;j++){
    if(g[j]==='0')continue;
    const x=((i-2)*4+j%3-1.5)*.017,h=y+2.336-Math.floor(j/3)*.021;
    const p=(i,j)=>at(-x-i*.018,h-j*.022,-.092);
    q.quad([p(0,0),p(1,0),p(1,1),p(0,1)],red);
  }
}
function crossings(q,s){
  const {heightAt}=s;
  // Stripe groups straddle the existing splitter islands.
  for(const [x,z,angle] of [[1360.2,3333.55,-.39],[1351.18,3376.55,-.108],[1378.74,3360.36,1.758]]){
    const at=framed({x,z,yaw:angle});
    function paint(d,w){
      const [x,,z]=at(d,0,w);
      return [x,heightAt(x,z)+.071,z];
    }
    for(const sign of [-1,1])for(let j=0;j<5;j++){
      const d=sign*(1.612+.895*j);
      q.quad([paint(d-.237,-1.41),paint(d+.237,-1.41),paint(d+.237,1.41),paint(d-.237,1.41)],cream);
    }
  }
}
export function woodwardCircle(s,detail){
  const q=createMeshBuilder();
  island(q,s,detail);
  crossings(q,s);
  for(const pole of s.yields)yieldPost(q,pole);
  return q.build();
}
