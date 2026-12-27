// Draw the uncut intervals of the facade using continuous texture coordinates.
// Edge reveals use the same 32 cm thickness as the collision panels.
export function breachedFace(w,face,color,finish=0){
  const [x,z]=w.a,dx=w.b[0]-x,dz=w.b[1]-z,length=Math.hypot(dx,dz);
  if(length<.001)return;
  const point=(u,y,n=0)=>[x+u*dx+dz*n/length,y,z+u*dz-dx*n/length];
  const cols=Math.max(1,Math.round(length/(finish===9?1.7:2.7)));
  const rows=Math.max(1,Math.round((w.high-w.low)/3.45));
  for(const p of w.panes){
    const {u,v,y,Y}=p;
    const coords=[[u,y],[v,y],[v,Y],[u,Y]];
    const uv=coords.map(([a,b])=>[a*cols,(b-w.low)/(w.high-w.low)*rows]);
    for(const d of [-.16,.16]){
      const pts=coords.map(([a,b])=>point(a,b,d));
      face(d>0?pts:pts.reverse(),color,finish,d>0?uv:[...uv].reverse());
    }
    for(let i=0;i<4;i++){
      const [a,b]=coords[i],[A,B]=coords[(i+1)%4];
      const edge=[point(a,b,.16),point(a,b,-.16),point(A,B,-.16),point(A,B,.16)];
      face(edge,0x54483e);
      face([...edge].reverse(),0x54483e);
      // Expose broken aggregate only along the inner lip of a cut.
      if(a===A?(a===0||a===1):(b===w.low||b===w.high))continue;
      const n=Math.min(24,Math.ceil(Math.hypot((A-a)*length,B-b)/.32));
      for(let j=0;j<n;j++){
        const at=(t,d)=>point(a+(A-a)*t/n,b+(B-b)*t/n,d);
        const depth=.08+.14*Math.sin(j*7.33+i)**2;
        const lip=at(j+.44,.02);
        lip[1]-=Math.sign(A-a)*depth;
        lip[0]+=Math.sign(B-b)*depth*dx/length;
        lip[2]+=Math.sign(B-b)*depth*dz/length;
        for(const side of [-.16,.16]){
          const rock=[at(j,side),at(j+1,side),lip,at(j+.2,side*.4)];
          face(side>0?rock:rock.reverse(),j%3?0x756455:0xa99783);
        }
      }
    }
  }
}
