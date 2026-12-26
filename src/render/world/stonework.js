// A facade-local coordinate system. u runs along the footprint edge, y is world elevation,
// d is relief out from the wall. Light, reveals and stepped hoods are separate surfaces.
export const trim=0xd3b898,shade=0x6f5040,lead=0x303139,glass=0x547a8c;
export function elevation(q,A,B,sign=1){
  const x=B[0]-A[0],z=B[1]-A[1],l=Math.hypot(x,z),mx=(B[0]+A[0])/2,mz=(B[1]+A[1])/2;
  const at=(u,y,d=0)=>[mx+(x*u+z*d*sign)/l,y,mz+(z*u-x*d*sign)/l];
  const rect=(a,b,y,h,d,c)=>q.quad([at(a,y,d),at(b,y,d),at(b,h,d),at(a,h,d)],c);
  const box=(u,r,y,h,d,c,from=0)=>{
    rect(u-r,u+r,y,h,d,c);
    for(const p of [u-r,u+r])q.quad([at(p,y,from),at(p,h,from),at(p,h,d),at(p,y,d)],c,{shade:.76});
    q.quad([at(u-r,h,d),at(u+r,h,d),at(u+r,h,from),at(u-r,h,from)],c,{shade:1.2});
    q.quad([at(u-r,y,from),at(u+r,y,from),at(u+r,y,d),at(u-r,y,d)],c,{shade:.61});
  };
  function arch(u,r,y,h,d,c){
    const shoulder=h-r*1.43;
    rect(u-r,u+r,y,shoulder,d,c);
    const p=t=>at(u+t*r,shoulder+(h-shoulder)*Math.sqrt(Math.max(0,(1-Math.abs(t))*(1+.45*Math.abs(t)))),d);
    for(let i=-7;i<7;i++){
      const a=i/7,b=(i+1)/7;
      const v=[at(u+a*r,shoulder,d),at(u+b*r,shoulder,d),p(b),p(a)];
      if(i===-7)v.push(v.shift());
      q.quad(v,c);
    }
  }
  function tracer(u,r,y,h,d,n){
    arch(u,r,y,h,d,shade);
    arch(u,r*.92,y+.06,h-r*.13,d+.048,trim);
    arch(u,r*.81,y+.14,h-r*.28,d+.078,lead);
    const base=y+.23,peak=h-r*.39;
    arch(u,r*.735,base,peak,d+.10,0x3a5268);
    const band=1.48*r/n;
    for(let i=0;i<n;i++){
      const mid=u+band*(i-(n-1)/2);
      const top=peak-.39*r-1.23*Math.abs(mid-u);
      arch(mid,band*.49,base,top,d+.12,trim);
      arch(mid,band*.414,base,top-.17,d+.14,i%2?glass:0x476576);
      for(let h=base+.77;h<top-band*.8;h+=.74)rect(mid-band*.41,mid+band*.41,h,h+.05,d+.18,lead);
    }
    box(u,r*1.04,y-.16,y+.03,d+.23,trim);
  }
  return {at,rect,box,arch,tracer,l};
}
export function column(q,x,z,r,R,y,h,c,sides=8,angle=0){
  const pt=(i,rad,v)=>[x+Math.cos(i*2*Math.PI/sides+angle)*rad,v,z+Math.sin(i*2*Math.PI/sides+angle)*rad];
  for(let i=0;i<sides;i++){
    q.quad([pt(i,r,y),pt(i,R,h),pt(i+1,R,h),pt(i+1,r,y)],c);
    q.quad([pt(i,R,h),[x,h,z],[x,h,z],pt(i+1,R,h)],c);
  }
}
export function masonry(q,face,y,h,seed){
  const {rect,l}=face,palette=[0x8e664b,0xa58152,0xb09873,0x936442,0x654c43,0x84664d,0xb18b5f];
  const n=Math.round((h-y)/.46);
  for(let j=0;j<n;j++){
    let a=-l/2,k=0;
    const low=y+(h-y)*j/n,high=y+(h-y)*(j+1)/n;
    while(a<l/2){
      const p=Math.abs(Math.sin(14.31*j+seed+9.34*k++));
      const b=Math.min(l/2,a+.31+.83*p);
      rect(a+.012,b,low+.015,high,.016,palette[Math.floor(p*92)%palette.length]);a=b;
    }
  }
}
