import {floorCount} from '../../stages/tokyo/architecture.js';

// Use the same pitch on both sides of a facade. Each bay follows the
// measured edge, including diagonal frontages and setbacks.
export function frontage(q,o,rect,l,base,roof,seed){
  if(l<2.4||roof-base<2.5)return;
  const home=o.use==='home'||o.use==='hotel',store=['retail','restaurant','station'].includes(o.use);
  const floors=floorCount(o,roof-base),pitch=(roof-base)/floors;
  const dark=0x273044,frame=o.use==='faith'?0x893e29:home?0xe2cfb2:0xa1b5c4;
  const bays=Math.max(1,Math.min(16,Math.round(l/(home?3.5:2.73))));
  const w=l/bays,glass=[0x39597a,0x395069,0x253d55,0x5c738c];
  // Limit distant window geometry on large buildings.
  for(let n=0;n<Math.min(floors,6);n++){
    const y=base+pitch*n,top=y+pitch;
    q.face(rect(.01,l-.01,top-.21,top,.08),frame);
    if(n===0&&store){
      const c=[0x9e3932,0x165d62,0xd9852a,0x24396b][seed%4];
      q.face(rect(.01,l-.01,top-.78,top-.16,.22),c);
      q.face(rect(.01,l-.01,top-.81,top-.75,.71),0xffdead,1);
      for(let i=0;i<bays;i++)q.face(rect(i*w+.15,i*w+.23,y,top-.8,.21),dark);
      continue;
    }
    if(n>1&&floors*bays>38)continue;
    const sill=y+Math.min(.81,pitch*.25),head=top-.44;
    for(let i=0;i<bays;i++){
      const lo=i*w+(home?.34:.09),hi=(i+1)*w-(home?.34:.09),mid=(lo+hi)/2;
      q.face(rect(lo,hi,sill,head,.105),glass[(seed+i+n)%4]);
      q.face(rect(lo,hi,head-.25,head,.118),0x8194a3);
      q.face(rect(mid-.042,mid+.042,sill,head,.13),frame);
      if(n===0&&i===0){
        q.face(rect(lo,mid,y+.05,head,.14),dark);
        q.face(rect(mid-.22,mid-.18,y+.87,y+1.22,.18),0xf1c980);
      }
    }
    if(home&&n>0&&l>4&&l<32){
      q.face(rect(.1,l-.1,y+.02,y+.18,.82),frame);
      q.face(rect(.1,l-.1,y+.18,y+.82,.81),0x697787);
      q.face(rect(.1,l-.1,y+.91,y+.98,.82),dark);
      for(let j=.16;j<l;j+=2.6)q.face(rect(j,j+.065,y+.16,y+.97,.84),dark);
    }
  }
}
export function crown(q,o){
  const type=o.survey?.roof;
  const r=o.rings[0],y=o.roof;
  if(o.rings.length!==1||r.length!==5||o.observation)return;
  const spans=[0,1].map(i=>Math.hypot(r[i][0]-r[i+1][0],r[i][1]-r[i+1][1]));
  if(Math.min(...spans)<2)return;
  const start=spans[0]<spans[1]?0:1;
  const corners=Array.from({length:4},(_,i)=>[r[(start+i)%4][0],y+.03,r[(start+i)%4][1]]);
  const [a,b,c,d]=corners;
  const mid=(p,r)=>p.map((v,i)=>(v+r[i])*.5);
  if(type&&type!=='flat'||!type&&o.use==='home'&&o.h<10&&Math.max(...spans)<16){
    const h=Math.min(2.2,Math.min(...spans)*.24);
    const u=mid(a,b),v=mid(c,d),p=mid(u,v);
    p[1]+=h;
    const t=type==='pyramidal'?1:type==='hipped'||type==='half-hipped'?.4:0;
    const ridge=m=>m.map((n,i)=>i===1?p[1]:n+(p[i]-n)*t);
    const A=ridge(u),B=ridge(v),tile=o.use==='faith'?0x254346:0x374760;
    if(type==='skillion'){
      const C=[...c],D=[...d];C[1]+=h;D[1]+=h;
      q.face([a,b,C,D],tile);q.face([d,c,C,D],tile);q.face([b,c,C],tile);q.face([a,d,D],tile);
    }else{
      q.face([a,b,A],tile);q.face([c,d,B],tile);
      q.face([a,A,B,d],0x475469);q.face([b,c,B,A],0x28354c);q.beam(A,B,.11,tile);
    }
    return;
  }
  for(let j=0;j<4;j++)q.beam(corners[j],corners[(j+1)%4],.15,0x484f5a);
}
