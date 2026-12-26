// The deck and every roadside feature use the same longitudinal grade as collision.
// Historic Edgewood Avenue's three vaults and concrete balustrade follow the NPS district survey.
const sides=[-1,1],limestone=0xb7ae9d,cap=0xd6c9b4,plinth=0x8e887b,shade=0x635f58;
const iron=0x344543,wood=0x926844,oak=0x735139,white=0xe5dfcb,amber=0xe1ae48;

export function drawEdgeBridge(q,span,detail){
  const {l,w,at,id}=span,r=w/2;
  const face=(a,b,c,d,color)=>q.quad([a,b,c,d].map(p=>at(...p)),color);
  const strip=(a,b,t,u,y,c)=>face([a,t,y],[b,t,y],[b,u,y],[a,u,y],c);
  function block(a,b,t,u,y,h,c){
    if(u<t)[t,u]=[u,t];
    const ring=k=>[[a,t,k],[b,t,k],[b,u,k],[a,u,k]],lo=ring(y),hi=ring(h);
    face(...hi,c);face(lo[3],lo[2],lo[1],lo[0],c);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      face(lo[i],lo[j],hi[j],hi[i],c);
    }
  }
  const f={l,r,face,strip,block,detail,id};
  if(!span.street)return footbridge(f);
  road(f);
  if(id===1068633699){
    vaults(f,[[12.9,5.52,3.78],[29,9.19,4.93],[45.1,5.52,3.78]],.413,7.46);
    riverside(f);
  }
  else if(id===39439006)vaults(f,[[11.6,4.87,2.74],[27.1,9.26,3.15]],.303,5.51);
  else girders(f);
}

function road({l,r,strip,block,face,detail,id}){
  const edge=id===1068633699,whalley=id===39661502;
  const curb=r-(whalley?2.46:edge?2.73:1.97);
  block(0,l,-r,r,-.44,.018,0x565553);
  for(const s of sides){
    const t=s*curb,u=s*r;
    block(0,l,t,u,.013,.144,plinth);
    strip(0,l,t-s*.28,t,.026,0x3c3b39);
    if(!whalley)strip(0,l,s*.055,s*.183,.04,amber);
    if(whalley){
      for(let i=0;i<l;i+=8)strip(i,Math.min(l,i+3),s*5.62,s*5.75,.041,white);
      strip(0,l,s*1.64,s*1.73,.042,amber);
    }else strip(0,l,s*3.56,s*3.68,.042,white);
    if(edge&&s===-1){
      strip(0,l,-7.65,-4.06,.028,0x507769);
      strip(0,l,-4.18,-4.05,.049,white);
      for(let d=0;d<l;d+=4)strip(d,Math.min(l,d+1.3),-5.83,-5.74,.047,white);
    }
    const n=Math.ceil(l/2.28);
    if(detail)for(let i=0;i<n;i++)strip(i*l/n+.018,(i+1)*l/n-.018,t+s*.19,u,.152,i%3?0xc1b8a7:limestone);
    block(0,l,u-s*.32,u+s*.11,-.49,-.21,plinth);
    block(0,l,u-s*.33,u+s*.135,-.27,-.17,cap);
    const v=u-s*.061;
    if(!whalley)balustrade({l,block,face,detail},v);
    else{
      block(0,l,v-.135,v+.135,.14,.49,limestone);
      for(const y of [.62,1.1])block(0,l,v-.058,v+.058,y,y+.085,iron);
      for(let i=0;i<=n;i++)block(l*i/n-.066,l*i/n+.066,v-.078,v+.078,.47,1.21,iron);
    }
  }
  for(const d of [.45,l-.45])strip(d-.071,d+.071,-curb,curb,.057,0x323438);
}

function balustrade({l,block,face,detail},v){
  block(0,l,v-.187,v+.187,.144,.359,limestone);
  block(0,l,v-.166,v+.166,1.01,1.105,plinth);
  block(0,l,v-.214,v+.214,1.105,1.205,cap);
  const bays=Math.ceil(l/4.7),step=l/bays;
  for(let i=0;i<=bays;i++){
    const x=i*step;
    block(x-.229,x+.229,v-.227,v+.227,.13,1.257,limestone);
    block(x-.273,x+.273,v-.266,v+.266,1.252,1.332,cap);
    if(i===bays)continue;
    const count=detail?10:7;
    for(let j=0;j<count;j++){
      const d=x+.23+(j+.5)*(step-.46)/count;
      // Turned neck and vase body. The thin returns sit under the continuous top rail.
      const profile=detail?[[.359,.118],[.433,.078],[.626,.135],[.887,.061],[1.01,.12]]:
        [[.359,.116],[1.01,.116]];
      for(let k=1;k<profile.length;k++){
        const [a,p]=profile[k-1],[b,q]=profile[k];
        for(const s of sides){
          const t=v+.084*s;
          face([d-p*s,t,a],[d+p*s,t,a],[d+q*s,t,b],[d-q*s,t,b],limestone);
        }
      }
    }
  }
}

function vaults({l,r,face,block,detail},arches,skew,depth){
  // The river runs diagonally under the roadway. Offset both mouths together to keep the barrel open.
  const wall=(d,t,h)=>[d-skew*t,t,h];
  let previous;
  for(const [mid,rad,rise] of arches){
    const left=mid-rad,right=mid+rad;
    const spring=-depth+1.06;
    const n=detail?24:12;
    for(let i=1;i<=n;i++){
      const angle=(i-1)*Math.PI/n,next=i*Math.PI/n;
      const p=(a,t,k=0)=>wall(mid-(rad+k)*Math.cos(a),t,spring+(rise+k)*Math.sin(a));
      face(p(angle,-r),p(angle,r),p(next,r),p(next,-r),i%3?shade:0x575651);
      for(const s of sides){
        const u=s*r,t=u+s*.04;
        const a=p(angle,u),b=p(next,u);
        face(a,b,[b[0],u,-.44],[a[0],u,-.44],limestone);
        if(detail)face(p(angle,t),p(next,t),p(next,t,.275),p(angle,t,.275),i%4?cap:0xc5b49b);
      }
    }
    for(const s of sides){
      const x=mid+s*rad;
      face(wall(x,-r,-depth),wall(x,r,-depth),wall(x,r,spring),wall(x,-r,spring),shade);
    }
    for(const s of sides){
      const t=s*r,X=left-skew*t;
      const a=previous===undefined?0:previous-skew*t;
      block(a,X,t-s*.43,t,-depth,-.44,limestone);
      const d=previous===undefined?X-.48:(a+X)/2;
      block(d-.343,d+.343,t,t+s*.205,-depth,-.227,plinth);
      block(d-.44,d+.44,t,t+s*.245,-.838,-.542,cap);
      block(d-.465,d+.465,t,t+s*.28,-depth,-depth+1.21,shade);
      if(right===arches.at(-1)[0]+arches.at(-1)[1]){
        const y=right-skew*t;
        block(y,l,t-s*.43,t,-depth,-.44,limestone);
        block(y+.15,y+.845,t,t+s*.205,-depth,-.22,plinth);
      }
    }
    previous=right;
  }
}

// On Edgewood Avenue, two lower stone rails separate the pedestrian arches from the river.
function riverside({r,face,detail}){
  const skew=.413;
  for(const s of sides){
    const origin=29+s*9.826;
    const p=(x,t,y)=>[origin+x-skew*t,t,y];
    const bands=[[-7.62,-5.8,.62,shade],[-5.8,-5.54,.724,plinth],[-5.54,-5.37,.73,cap],
      [-5.37,-5.19,.237,plinth],[-4.536,-4.377,.255,cap]];
    const box=(a,b,lo,hi,w,c)=>{
      const ring=y=>[p(-w,a,y),p(w,a,y),p(w,b,y),p(-w,b,y)];
      const bottom=ring(lo),top=ring(hi);
      face(...top,c);
      for(let k=0;k<4;k++){
        const j=(k+1)%4;
        face(bottom[k],bottom[j],top[j],top[k],c);
      }
    };
    for(const [lo,hi,w,c] of bands)box(-r-1.09,r+1.09,lo,hi,w,c);
    for(const t of [-r-.91,r+.91]){
      box(t-.249,t+.249,-5.37,-4.16,.322,limestone);
      box(t-.313,t+.313,-4.239,-4.13,.355,cap);
    }
    const n=detail?52:28;
    for(let j=0;j<n;j++){
      const t=(2*(j+.5)/n-1)*(r+.66);
      box(t-.081,t+.081,-5.19,-4.536,.085,limestone);
      if(detail)box(t-.126,t+.126,-5.051,-4.847,.117,plinth);
    }
  }
}

function girders({l,r,block,detail}){
  for(const d of [0,l-3.7])block(d,d+3.7,-r,r,-6,-.39,plinth);
  for(const s of sides){
    for(let i=0;i<4;i++){
      const v=(i+.5)*(r-.32)/4*s;
      block(3.61,l-3.61,v-.081,v+.081,-1.64,-.44,iron);
      block(3.61,l-3.61,v-.256,v+.256,-1.66,-1.53,0x607269);
      if(detail&&i===3)for(let d=4;d<l-3.7;d+=2.05)block(d,d+.082,v-.16,v+.16,-1.56,-.44,iron);
    }
  }
}

function footbridge({l,r,id,block,strip,face,detail}){
  const stone=id===1055570472||id===1055570479;
  const mid=id===41288957,high=id===42235526;
  const deck=stone?limestone:wood,trim=stone?iron:high?0x884331:oak;
  block(0,l,-r,r,-.184,0,stone?plinth:0x513b2e);
  const n=Math.ceil(l/(stone?1.84:.226)),bays=Math.ceil(l/2.46);
  if(detail)for(let i=0;i<n;i++){
    const a=l*i/n,b=l*(i+1)/n;
    strip(a+.006,b-.006,-r,r,.016,stone?deck:[0xaf8254,0xac8059,0x9a6f4e,0xb28b60,wood][i%5]);
  }
  if(mid||high)for(const d of [0,l-1.47]){
    block(d,d+1.47,-r-.27,r+.27,-3.12,-.18,shade);
    block(d-.15,d+1.62,-r-.34,r+.34,-.42,-.18,plinth);
  }
  for(const s of sides){
    const t=s*(r-.067),u=s*(r-.28);
    block(0,l,u-.103,u+.103,-.51,-.17,trim);
    block(0,l,t-.066,t+.066,.075,.213,trim);
    block(0,l,t-.091,t+.091,1.074,1.182,trim);
    if(!mid)block(0,l,t-.044,t+.044,.61,.696,trim);
    for(let i=0;i<=bays;i++){
      const d=l*i/bays,e=(i+1)*l/bays;
      block(d-.072,d+.072,t-.069,t+.069,-.268,1.204,trim);
      if(detail)block(d-.093,d+.093,t-.097,t+.097,1.204,1.255,high?iron:deck);
      if(!(mid||high)&&i%2===0)block(d-.124,d+.124,u-.112,u+.112,-2.6,-.5,trim);
      if(i===bays||!detail)continue;
      if(mid||high){
        for(const k of sides){
          const a=k===1?d:e,b=k===1?e:d,v=t+k*.027;
          face([a,v,.121],[b,v,1.003],[b,v,1.099],[a,v,.217],deck);
        }
      }else for(let j=1;j<6;j++){
        const x=d+(e-d)*j/6;
        face([x-.024,t,.18],[x+.024,t,.18],[x+.024,t,1.093],[x-.024,t,1.093],trim);
      }
    }
  }
}
