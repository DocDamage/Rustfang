// Deterministic chipped prisms. The footprint stays inside the collision slab.
export function fracture(face,x,y,z,w,h,d,yaw,color,seed){
  let state=Math.imul(1+Math.floor(seed*739),2654435761);
  const roll=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const at=(u,v,H)=>[x+c*u*w+s*v*d,y+H*h,z-s*u*w+c*v*d];
  const bottom=[],top=[],cut=.24+roll()*.48;
  for(const [u,v] of [[-1,-.58],[-1,cut],[-.47,1],[.69,1],[1,.24],[1,-.82],[.43,-1],[-cut,-1]]){
    bottom.push(at(u,v,0));
    top.push(at(u*(.67+.33*roll()),v*(.67+.33*roll()),.51+.46*roll()));
  }
  const crown=at(.26*roll(),-.21,1),base=at(0,0,0);
  for(let i=0;i<8;i++){
    const j=(i+1)%8;
    face([bottom[i],bottom[j],top[j],top[i]],color,.43+.31*roll());
    if(i%2===0)face([bottom[(i+2)%8],bottom[j],bottom[i],base],color,.38);
    if(i%2===0)face([top[i],top[j],top[(i+2)%8],crown],color,.78+.35*roll());
  }
}
export function rubble(face,b,detail){
  const {x,z,y0,y1,hx,hz,yaw,color}=b,h=y1-y0;
  fracture(face,x,y0,z,hx,h,hz,yaw,color,x+z);
  if(!detail)return;
  for(let j=0;j<8;j++){
    const t=yaw+j*2.4,r=.17+.16*Math.sin(j*71+x)**2;
    fracture(face,x+Math.sin(t)*hx*.93,y0,z+Math.cos(t)*hz*.93,hx*r,h*r*1.3,hz*r,t,
      [0x695d51,0x403c39,0xb9ae99,0x83786d][j%4],x+j);
  }
}

// Follow actual footprint edges. Skip the central vehicle route and cap the
// amount of dressing generated for large industrial footprints.
export function foundation(face,rings,base,seed){
  let budget=112;
  for(const ring of rings)for(let j=1;j<ring.length&&budget;j++){
    const [x,z]=ring[j-1],[X,Z]=ring[j],dx=X-x,dz=Z-z,len=Math.hypot(dx,dz);
    if(len<.25)continue;
    const yaw=Math.atan2(dx,dz),c=dz/len,s=dx/len;
    const n=Math.ceil(len/1.2);
    for(let i=0;i<n&&budget;i++,budget--){
      const k=seed+j*37+i*7,r=Math.sin(k*12.71)**2,t=(i+.5)/n;
      const u=x+dx*t,v=z+dz*t;
      const at=(a,y,b)=>[u+a*c+b*s,base+y,v+b*c-a*s];
      const d=len/(2*n);
      face([at(-.47,.023,-d),at(-.47,.023,d),at(.47,.023,d),at(.47,.023,-d)],0x423d38,.7);
      if(r>.22)fracture(face,u,base,v,.36,.13+.29*r,d,yaw,0x776d61,k);
      const offset=.45+r*1.48;
      for(const side of [-1,1]){
        const a=offset*side;
        fracture(face,u+a*c,base,v-a*s,.09+r*.24,.06+r*.13,.1+r*.34,yaw+k,
          side>0?0x9b8067:0x534b43,k+1);
      }
      if(i%4===1){
        // Strips of torn angle iron and reinforcing rods bent at the footing.
        const top=.31+r*.39;
        for(const a of [-.12,.12]){
          face([at(a,0,0),at(a+.04,0,0),at(a+.08,top,.1),at(a+.04,top,.1)],0x623920,.84);
          face([at(a+.04,top,.1),at(a+.08,top,.1),at(a+.34,top-.08,.51),at(a+.3,top-.08,.51)],0x704326,.85);
        }
      }
    }
  }
}
