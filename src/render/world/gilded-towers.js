// Reflective wall panels are cut into the actual mesh, with projecting blades and metal slab edges.
import { TILE } from '../arena/arena-atlas.js';
import { framed } from '../arena/boxes.js';

const PAINT=[
  [0x669eb2,0xb1d7dc,0x365e78,0xf0e0bf,0xc7dbd8],
  [0x468699,0x83c3cd,0x2a4e61,0xf2dbb3,0xe7ae62],
  [0x6e899e,0xa9bcc3,0x3c536c,0xe0dacb,0xd2aa83],
  [0x907969,0xdbac7d,0x604b4a,0xf2dfbe,0xf4c171],
  [0x407982,0x7aa7a7,0x28535e,0xdacbb1,0xa8c1ae],
  [0x7580a1,0xb7bbcc,0x434364,0xdbc4b0,0xdca26f],
  [0x986757,0xc99373,0x6c433a,0xe1bd8a,0xf4d8a2],
  [0x548baa,0x8cbed1,0x305676,0xded4c0,0xb6caba],
];
function roof(q,ring,hi,hex,d,kind){
  let x=0,z=0;
  const n=ring.length-1;
  for(let i=0;i<n;i++){x+=ring[i][0]/n;z+=ring[i][1]/n;}
  const at=(i,t,y)=>[x+(ring[i][0]-x)*t,y,z+(ring[i][1]-z)*t];
  const edge=kind==='needle'?.85:.94;
  for(let i=0;i<n;i++){
    const a=at(i,1,hi),b=at(i+1,1,hi),c=at(i,edge,hi),e=at(i+1,edge,hi);
    q.quad([a,c,e,b],hex);
    q.quad([e,c,[x,hi,z],[x,hi,z]],kind==='foyer'?0xbca48a:0x657a89);
    if(d&&kind==='crown'){
      q.quad([at(i,.86,hi+.04),at(i,.48,hi+.04),at(i+1,.48,hi+.04),at(i+1,.86,hi+.04)],
        i%2?0x9a9b8e:0xabb2aa,{uv:TILE.panel});
    }
  }
}
function wall(q,A,B,lo,hi,paint,kind,seed,d){
  const [glass,pale,shade,stone,gold]=paint;
  const dx=B[0]-A[0],dz=B[1]-A[1],w=Math.hypot(dx,dz),h=hi-lo;
  if(w<.025||h<.025)return;
  const nx=dz/w,nz=-dx/w;
  const at=(u,t,v=0)=>[A[0]+dx*u+nx*v,lo+h*t,A[1]+dz*u+nz*v];
  const panel=(a,b,y,z,hex,v=0,gain=1)=>{
    q.quad([at(a,y,v),at(a,z,v),at(b,z,v),at(b,y,v)],hex,{shade:gain});
  };
  const ledge=(t,thick,reach,hex)=>{
    const u=Math.max(0,t-thick/h);
    panel(0,1,u,t,hex,reach);
    q.quad([at(0,t),at(1,t),at(1,t,reach),at(0,t,reach)],hex);
    if(d)q.quad([at(0,u,reach),at(1,u,reach),at(1,u),at(0,u)],shade);
  };
  const tint=.78+.19*Math.cos(nx*4.5+nz*2.8)+.13*(nz+1);
  if(kind==='needle'||kind==='blade'||kind==='band'){
    panel(0,1,0,1,kind==='blade'?gold:stone,0,tint);
    if(kind==='band')panel(0,1,.24,.8,shade,.03);
    return;
  }
  if(kind==='foyer'||kind==='arcade'||kind==='souk'){
    const bays=Math.max(1,Math.round(w/4.7)),block=kind==='souk'?0xd19e65:stone;
    panel(0,1,0,.12,0x6a6257);
    panel(0,1,.12,.77,shade);
    panel(0,1,.77,.93,block);
    panel(0,1,.93,1,gold);
    if(d)for(let j=0;j<bays;j++){
      const a=j/bays,b=(j+1)/bays,c=(a+b)*.5;
      panel(a+.035/bays,b-.035/bays,.15,.69,(seed+j)%7===0?0xffce79:glass,.035);
      panel(a,a+.09/bays,.1,.92,block,.22);
      panel(c-.012/bays,c+.012/bays,.15,.69,0xd8c99f,.052);
      if(kind==='souk')for(let k=0;k<8;k++){
        const p=t=>at(c+.435/bays*Math.cos(t),.46+.27*Math.sin(t),.11);
        const t=k*Math.PI/8,v=t+Math.PI/8;
        q.quad([p(t),p(v),at(c+.435/bays*Math.cos(v),.8,.11),at(c+.435/bays*Math.cos(t),.8,.11)],block);
      }
    }
    ledge(.78,.21,d?.83:.45,kind==='souk'?0x985032:gold);return;
  }
  const floors=Math.max(1,Math.round(h/(d?3.8:7.6)));
  const bays=Math.max(1,Math.round(w/(d?3.35:7)));
  const isWing=kind==='wing',ribbon=kind==='ribbon',residence=kind==='balcony';
  for(let j=0;j<floors;j++){
    const t=j/floors,v=(j+1)/floors;
    const division=(residence?.25:ribbon?.16:.105)/floors;
    const body=(t+v)*.5;
    const sheen=Math.sin((lo+body*h)*.081+nx*2.7+nz*.52);
    const col=sheen>.68?pale:sheen<-.74?shade:glass;
    panel(0,1,t,v-division,col,0,tint*(.9+.14*body));
    panel(0,1,v-division,v,residence||ribbon?stone:isWing?gold:shade);
    if(residence||ribbon||(isWing&&j===floors-1))ledge(v,.24,residence?.75:.34,gold);
    if(d&&w>2.5){
      for(let i=0;i<bays;i++){
        const u=(seed+i*137+j*73)%101;
        if(u<12)panel((i+.04)/bays,(i+.95)/bays,t+.09/floors,v-division-.04/floors,
          u===2?0xf5d692:u<=6?pale:shade,.035,.91);
      }
    }
  }
  const step=Math.min(.22,.21/w);
  for(let i=0;i<bays;i++){
    const fin=(i===0&&w>2)||isWing||(seed+i)%4===0;
    if(!d&&!fin)continue;
    const a=i/bays,end=a+step*(fin?1:.48),v=fin?.24:.06;
    panel(a,end,0,1,fin?(isWing?stone:gold):shade,v);
    if(fin&&d)q.quad([at(a,0),at(a,1),at(a,1,v),at(a,0,v)],stone);
  }
  if(kind==='diagrid'&&w>5){
    const n=Math.max(1,Math.round(h/13)),m=Math.max(1,Math.round(w/11));
    for(let j=0;j<n;j++)for(let i=0;i<m;i++){
      const y0=j/n,y1=(j+1)/n,reverse=(i+j)%2===0;
      const u=reverse?i/m:(i+1)/m,v=reverse?(i+1)/m:i/m,r=.22/w;
      q.quad([at(u-r,y0,.31),at(v-r,y1,.31),at(v+r,y1,.31),at(u+r,y0,.31)],stone);
    }
  }
  if(kind==='crown'||kind==='curtain')ledge(1,.45,.32,gold);
}
export function towerMesh(q,part,detail){
  const {levels,palette,seed}=part.tower,paint=PAINT[palette];
  for(const {ring,hi,lo,type} of levels){
    roof(q,ring,hi,paint[3],detail,type);
    for(let i=1;i<ring.length;i++)wall(q,ring[i-1],ring[i],lo,hi,paint,type,seed+i*71,detail);
  }
}
export function plazaBlock(q,spec,style,detail){
  const {hx,hz,y0,y1,x,z}=spec,at=framed(spec);
  const ring=[[-hx,-hz],[hx,-hz],[hx,hz],[-hx,hz],[-hx,-hz]].map(([x,z])=>{
    const [u,,v]=at(x,0,z);return [u,v];
  });
  const kind=style==='timber'?'band':style==='glass'?'curtain':x>260&&z<-420?'souk':'arcade';
  const paint=PAINT[style==='timber'?6:style==='glass'?4:2];
  roof(q,ring,y1,paint[3],detail,kind);
  for(let i=1;i<ring.length;i++)wall(q,ring[i-1],ring[i],y0,y1,paint,kind,Math.abs(x+z)+i,detail);
  if(y0>5)q.quad([at(-hx,y0,-hz),at(hx,y0,-hz),at(hx,y0,hz),at(-hx,y0,hz)],paint[2]);
}
