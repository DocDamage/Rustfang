// Double-sided gently arched panel based on the Fair Haven photo survey, framed by square concrete posts.
const letters={
  A:'060210304246 0343',B:'0636413303 33413000',C:'411001051646',
  D:'06003041453606',E:'40000646 0333',F:'400006 0333',H:'0006 4046 0343',
  I:'1030 2026 1636',K:'0006 400346',L:'000646',N:'06004640',
  O:'100105163645413010',P:'06003041423303',R:'06003041423303 2346',
  S:'40100102133344453606',T:'0040 2026',U:'000516364540',V:'002640',W:'0016233640',Y:'002340 2326',
};
function lettering(q,at,side,str,width,y){
  const w=width/(str.length*6),stroke=w*.37;
  const p=(u,v)=>at(side*u,y+v,side*.083);
  for(let i=0;i<str.length;i++){
    if(str[i]===' ')continue;
    const origin=(-width*.5+w)+i*6*w;
    for(const line of letters[str[i]].split(' '))for(let j=2;j<line.length;j+=2){
      const a=origin+line[j-2]*w,b=(6-line[j-1])*w,x=origin+line[j]*w,z=(6-line[j+1])*w;
      const d=stroke/Math.hypot(x-a,z-b),u=(z-b)*d,v=(a-x)*d;
      q.quad([p(a-u,b-v),p(a+u,b+v),p(x+u,z+v),p(x-u,z-v)],0x26343d);
    }
  }
}
export function parkSign(q,{box,at},detail){
  for(const side of [-1,1]){
    box(side*1.35,0,.19,.227,-.27,1.62,0xb5b7ad);
    const height=x=>1.97-.168*x*x;
    const p=(x,h)=>at(x,h,.069*side);
    for(let i=0;i<12;i++){
      const x=-1.26+i*.21,X=x+.21;
      q.quad([p(x,.76),p(X,.76),p(X,height(X)),p(x,height(x))],0xd8d8cf);
      if(side===1)q.quad([p(x,height(x)),p(X,height(X)),at(X,height(X),-.069),at(x,height(x),-.069)],0xaaa898);
    }
    if(detail){
      lettering(q,at,side,'CRISCUOLO PARK',2.12,1.29);
      lettering(q,at,side,'CITY OF NEW HAVEN',1.81,1.003);
      box(0,0,2.14,.153,1.218,1.235,0x335058);
      for(let i=0;i<3;i++){
        const h=1.595+i*.067;
        q.quad([p(-.142,h+.01),at(-.071,h+.058,side*.086),at(.147,h+.053,side*.086),
          at(.105,h+.006,side*.086)],i===2?0x267362:0x387595);
      }
    }
  }
}
