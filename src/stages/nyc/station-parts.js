const black=0x151924,white=0xf9efde,steel=0x929ba1,navy=0x113f79;
function passage({width,height:H,length:L,penn},box,sign){
  const R=width/2;
  box(0,-.16,L/2,width,.32,L+26,penn?0xb6b4ae:0x897f76);
  box(0,H+.13,L/2,width,.26,L+26,penn?0xdfdcd6:0x383c46);
  const light=penn?0xfff6dd:0xc8f5ff;
  for(const s of [-1,1]){
    box(s*R,H/2,L/2,.26,H,L+26,penn?0x445b71:0xddd4bd);
    box(s*(R-.2),.29,L/2,.21,.58,L+24,0x323848);
    box(s*(R-.26),H-.51,L/2,.32,.92,L+24,penn?navy:0xbe4b22);
    box(s*(R-.55),.016,L/2,.22,.03,L+24,0xf5b52a);
    box(s*(R-1.55),H-.18,L/2,.24,.14,L+24,light,1);
    box(s*1.75,.011,L/2,.09,.02,L+24,0x544f4c);
    box(0,H/2,s<0?-11:L+11,width,H,.32,black);
  }
  for(let i=-1;i<=L/4+1;i++){
    const d=i*4;
    box(0,.006,d,width,.012,.045,0x726f68);
    if(penn){
      for(let j=-3;j<=3;j++)
        box(j*.94,H-.068,d,.89,.11,3.92,Math.abs(j)===3?0x88d4f5:light,1);
    }else{
      box(0,H-.11,d,width,.22,.28,0x232c39);
      box(0,H-.29,d,3.7,.14,.4,light,1);
    }
    for(const s of [-1,1]){
      const a=s*(R-.34);
      if(penn){
        box(a,2.05,d,.12,3.66,3.94,i%4===1?0x365661:0x20303e);
        for(const j of [-1,0,1]){
          box(a-s*.08,2.05,d+j*1.33,.09,3.7,.063,steel);
          box(a-s*.1,.9,d+j*1.33,.12,.08,1.14,0xf8c466,1);
        }
        if(i%3===1)sign(a-s*.16,3.47,d,-s*Math.PI/2,3.8,.69,
          ['COFFEE','NEW YORK','DELI','PIZZA'][(i+3*s+8)%4],[],'#18355e');
      }else{
        box(a,2.56,d,.13,.34,4.01,0xc1471c);
        box(a,2.13,d,.12,.22,4.01,0x1b6e87);
        for(let j=0;j<9;j++)box(a,1.95,d+j*.44,.032,3.1,.025,0xb8ad97);
        if(i%3===0)sign(a-s*.14,2.4,d,-s*Math.PI/2,3.2,.68,'41 ST  •  NYC',[],'#164f78');
      }
      if(i%2)continue;
      const u=s*(R-1.08);
      box(u,H/2,d,.58,H,.74,penn?0xe6dfd3:0x235572);
      box(u,.31,d,.77,.62,.88,steel);
      box(u,H-.6,d,1.03,1.2,1.29,penn?white:0x313946);
      box(u-s*.31,1.93,d,.09,.91,.7,penn?navy:0xfbdb90);
      if(i%6===2){
        box(u,.47,d+2.4,.84,.25,3.2,0x965838);
        box(u+s*.31,.95,d+2.4,.13,1,3.2,0xcb8756);
        for(const j of [1.3,3.5])box(u,.23,d+j,.56,.46,.13,black);
      }
    }
  }
  for(let i=0;i<=6;i++){
    const d=6+i*(L-12)/6,y=H-.75;
    box(0,y,d,6.46,1.04,.19,black);
    for(const s of [-1,1])box(s*2.65,H-.27,d,.062,.56,.1,steel);
    sign(0,y,d-.102,Math.PI,6.36,1,'↑  8 Av   Subway',['A','C','E']);
    sign(0,y,d+.102,0,6.36,1,'↑  7 Av   Subway',penn?['1','2','3']:['1','2','3','7','S']);
    if(penn){
      for(const s of [-1,1]){
        const x=s*(R-1.03);
        box(x,1.18,d+5,1.3,2.36,.87,navy);
        for(const k of [-1,1]){
          box(x,1.56,d+5+.45*k,.93,.66,.07,0x79ccf6,1);
          box(x,.94,d+5+.46*k,.63,.14,.08,black);
        }
      }
    }
  }
  for(const s of [-1,1]){
    const d=s<0?-5:L+5;
    sign(0,2.22,d,s<0?0:Math.PI,7,1.1,s<0?'Seventh Avenue':'Eighth Avenue',s<0?['1','2','3']:['A','C','E']);
    for(let j=-3;j<=3;j++){
      box(j*1.23,.61,d,.38,1.22,1.65,steel);
      box(j*1.23,1.25,d,.36,.06,1.61,0x272a2a);
      box(j*1.23,1.3,d-s*.58,.25,.08,.3,0x3ae4c7,1);
    }
  }
}

// Split at every survey vertex as well as the expansion joints. This retains
// curved edges, varying widths and concavities without boxing the footprint.
function strips(ring,emit,holes=[]){
  const levels=[...new Set([ring,...holes].flatMap(r=>r.map(p=>p[1])))].sort((a,b)=>a-b);
  for(let j=1;j<levels.length;j++){
    const end=levels[j];
    for(let z=levels[j-1];z<end;){
      const Z=Math.min(z+4,end),mid=(z+Z)/2,edges=[];
      for(const contour of [ring,...holes])for(let i=1;i<contour.length;i++){
        const [x,a]=contour[i-1],[X,b]=contour[i];
        if((a>mid)===(b>mid))continue;
        edges.push(t=>x+(X-x)*(t-a)/(b-a));
      }
      edges.sort((a,b)=>a(mid)-b(mid));
      for(let k=1;k<edges.length;k+=2)emit(edges[k-1],edges[k],z,Z);
      z=Z;
    }
  }
}
function platforms(h,box,sign,beam,slab){
  const {platform:r,left,right,start,end,covered}=h;
  const line=[...new Set(r.options.map(v=>v.line))].slice(0,4);
  const color=r.service?navy:0x126569,H=6.9;
  box((left+right)/2,-1.61,(start+end)/2,h.width,.45,end-start,0x393536);
  if(covered){
    box((left+right)/2,H,(start+end)/2,h.width,.34,end-start,0x343741);
    for(const s of [-1,1]){
      const x=s<0?left-5.9:right+5.9;
      box(x,2.8,(start+end)/2,.23,8,end-start,0xccc6b4);
      for(const y of [.3,2.7,3])box(x-s*.14,y,(start+end)/2,.1,.2,end-start,color);
    }
  }
  for(const [,,ring,,ref] of h.polygons){
    let next=Math.min(...ring.map(p=>p[1]))+4,i=0;
    strips(ring,(l,u,z,Z)=>{
      slab([[l(z),0,z],[l(Z),0,Z],[u(Z),0,Z],[u(z),0,z]]);
      for(const edge of [l,u]){
        const dx=edge===l?.12:-.12;
        beam([edge(z)+dx,.01,z],[edge(Z)+dx,.01,Z],.105,0xfab620);
      }
      while(next<Z){
        const d=next,x=l(d)+Math.min(.76,(u(d)-l(d))*.22);
        next+=8;
        if(u(d)-l(d)<2)continue;
        const y=covered?H:4.8,mid=(l(d)+u(d))/2;
        box(x,y/2,d,.32,y,.34,color);
        box(x,.28,d,.51,.56,.51,0x41444a);
        for(const side of [-1,1]){
          box(x,.5*y,d+side*.19,.46,y,.055,color);
          beam([x, y-1.45,d],[x+side*1.17,y-.35,d],.075,steel);
          for(const h of [.68,.92,2.16])box(x,.01+h,d+side*.236,.24,.055,.038,steel);
        }
        box(x,y-.4,d,.68,.82,.72,steel);
        box(mid,y-.24,d,Math.min(7,u(d)-l(d)),.3,.39,0x353f46);
        if(!covered)box(mid,y+.13,d,Math.min(6,u(d)-l(d)),.2,7.98,0x415567);
        for(const s of [-1,1]){
          box(mid+s*1.28,y-.48,d,.24,.18,7.96,0xfff1c6,1);
          box(x+s*.17,1.53,d,.04,.62,.36,0xf7be41);
        }
        if(i++%3===1){
          const w=Math.min(5.5,u(d)-l(d)+.5);
          box(mid,3.74,d,w,.91,.47,black);
          for(const s of [-1,1])sign(mid,3.74,d+s*.25,s<0?Math.PI:0,w,.9,
            r.name+(ref?'  ·  '+ref:''),r.service?[]:line);
        }
      }
    });
  }
  for(const path of h.rails)for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[X,Z]=path[i],dx=X-x,dz=Z-z,L=Math.hypot(dx,dz);
    if(!L)continue;
    const at=(d,u,y)=>[x+(dx*d+dz*u)/L,y,z+(dz*d-dx*u)/L];
    for(let d=0;d<L;d+=6)for(const s of [-.75,.75])
      beam(at(d,s,-1.13),at(Math.min(L,d+6),s,-1.13),.07,steel);
    for(let d=.4;d<L;d+=.85)beam(at(d,-1.25,-1.29),at(d,1.25,-1.29),.09,0x271e1c);
  }
  for(const [kind,[x,z],[X,Z]] of h.access){
    if(kind==='steps'){
      const dx=X-x,dz=Z-z,L=Math.hypot(dx,dz);
      if(L<1)continue;
      const n=Math.ceil(L/.31),rise=Math.min(5,n*.165);
      const at=(t,u,y)=>[x+dx*t+dz*u/L,y+rise*t,z+dz*t-dx*u/L];
      for(let j=0;j<n;j++)beam(at((j+.5)/n,-1,0),at((j+.5)/n,1,0),.154,steel);
      for(const s of [-1,1]){
        beam(at(0,s,1),at(1,s,1),.055,white);
        for(let j=0;j<=n;j+=4)beam(at(j/n,s,0),at(j/n,s,1),.043,steel);
      }
    }else if(kind==='bench'){
      box(x,.49,z,.66,.15,2,0xab653d);
      box(x+.28,.83,z,.12,.65,2,0xb26c3d);
      for(const s of [-1,1])box(x,.21,z+.74*s,.51,.43,.11,steel);
    }else{
      const e=kind==='elevator';
      box(x,e?2.9:1,z,1.9,e?5.8:2,1.8,e?steel:navy);
      for(const s of [-1,1])box(x+s*.36,1,z-.92,.7,2,.065,0x505766);
      sign(x,2.25,z-.96,Math.PI,1.8,.32,e?'Elevator':'Tickets');
    }
  }
}
const cache=new Map();
export function parts(h){
  if(cache.has(h))return cache.get(h);
  const items=[];
  function add(kind,args,x,y,z,w,b,d,floor=false){
    items.push({id:items.length+':'+(floor?'floor':kind),kind,args,x,y,z,w:w/2,b:b/2,d:d/2,floor});
  }
  function box(x,y,z,w,b,d,c,m=0){
    const n=Math.ceil(d/5),k=Math.ceil(w/6);
    for(let j=0;j<n;j++)for(let i=0;i<k;i++){
      const X=x+w*((i+.5)/k-.5),Z=z+d*((j+.5)/n-.5);
      add('box',[X,y,Z,w/k,b,d/n,c,m],X,y,Z,w/k,b,d/n,y<0&&w>1&&d>1);
    }
  }
  function sign(...a){
    const [x,y,z,t,w,b]=a;
    add('sign',a,x,y,z,Math.abs(Math.cos(t))*w,b,Math.abs(Math.sin(t))*w);
  }
  function beam(a,b,r,c){
    add('beam',[a,b,r,c],...a.map((v,i)=>(v+b[i])/2),...a.map((v,i)=>Math.abs(v-b[i])+2*r));
  }
  function slab(points,ceiling=false){
    const xs=points.map(p=>p[0]),l=Math.min(...xs),u=Math.max(...xs),z=points[0][2],Z=points[1][2];
    add(ceiling?'ceiling':'slab',points,(l+u)/2,ceiling?points[0][1]:-.6,(z+Z)/2,u-l,ceiling?.2:1.2,Z-z,!ceiling);
  }
  function panel(a,b,height,color){
    const upper=p=>[p[0],p[1]+height,p[2]];
    add('panel',[[a,b,upper(b),upper(a)],color],(a[0]+b[0])/2,a[1]+height/2,(a[2]+b[2])/2,
      Math.abs(b[0]-a[0]),height,Math.abs(b[2]-a[2]));
  }
  if(h.mezzanine)mezzanine(h,box,sign,beam,slab,panel);
  else if(h.platform)platforms(h,box,sign,beam,slab);
  else passage(h,box,sign);
  if(cache.size>=6)cache.delete(cache.keys().next().value);
  cache.set(h,items);
  return items;
}
export function damage(h,x,y,z,wide){
  const state=h.state??h,broken=state.broken??=new Set();
  let closest,best=6;
  function destroy(p){
    broken.add(p.id);
    if(p.floor)(state.craters??=[]).push([p.x,p.z]);
    state.revision=(state.revision??0)+1;
  }
  for(const p of parts(h)){
    if(broken.has(p.id))continue;
    const gap=Math.hypot(Math.max(0,Math.abs(x-p.x)-p.w),Math.max(0,Math.abs(y-p.y)-p.b),
      Math.max(0,Math.abs(z-p.z)-p.d));
    if(wide&&gap<=7)destroy(p);
    else if(gap<best){best=gap;closest=p;}
  }
  if(!wide&&closest)destroy(closest);
}

function mezzanine(h,box,sign,beam,slab,panel){
  const {ring,holes,height:H,spawnX:x,spawnZ:z}=h;
  strips(ring,(l,r,a,b)=>{
    const width=Math.max(r(a)-l(a),r(b)-l(b)),n=Math.max(1,Math.ceil(width/4));
    const point=(u,t)=>[l(t)+(r(t)-l(t))*u,0,t];
    for(let i=0;i<n;i++){
      const quad=[point(i/n,a),point(i/n,b),point((i+1)/n,b),point((i+1)/n,a)];
      slab(quad);slab(quad.map(([X,,Z])=>[X,H,Z]).reverse(),true);
    }
  },holes);
  for(const path of [ring,...holes])for(let i=1;i<path.length;i++){
    const [u,v]=path[i-1],[U,V]=path[i],n=Math.ceil(Math.hypot(U-u,V-v)/3);
    for(let j=0;j<n;j++){
      const at=(k,y)=>[u+(U-u)*k/n,y,v+(V-v)*k/n];
      for(let row=0;row<8;row++){
        const y=row*H/8;
        panel(at(j,y),at(j+1,y),H/8,row===4?navy:row===0?black:row%2?0xd8ccb2:0xd3c7b0);
      }
      beam(at(j,H-.42),at(j+1,H-.42),.075,0xffedbb);
    }
  }
  const radius=Math.min(3,Math.max(1,(h.right-h.left)/5));
  for(const k of [-1,1]){
    box(x+radius*k,H/2,z,.34,H,.38,0x22596a);
    box(x+radius*k,.34,z,.6,.68,.62,steel);
    box(x+radius*k,H-.36,z,.71,.72,.66,black);
    box(x+k*.72,H-.23,z,.13,.12,3.2,white,1);
  }
  box(x,H-.83,z,2*radius,.8,.18,black);
  for(const k of [-1,1])sign(x,H-.83,z+k*.1,k<0?Math.PI:0,2*radius,.8,h.platform.name+'  •  Exit ↑');
  for(let j=-2;j<=2;j++){
    const X=x+radius*j*.43;
    box(X,.5,z+1.2,.28,1,1.12,steel);
    box(X,1.04,z+1.2,.3,.09,1.13,black);
    box(X,1.1,z+.85,.22,.04,.29,0x22cc88,1);
  }
}
