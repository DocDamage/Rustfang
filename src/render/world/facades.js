// Purpose-built stylistic facade grammars, referencing the actual tagged building use.
import { Color } from 'three';
import { TILE } from '../arena/arena-atlas.js';
const STYLES={
  retail:[0xb19a7f,0xcecbbb,0x37515b,0x585d60,4.6,4.8],
  school:[0x99594d,0xc4c9b9,0x426064,0x77736c,4.3,3.1],
  marble:[0xc2b8a3,0x696b68,0xe3c98d,0x88847d,4.2,3.7],
  federal:[0xa26651,0xf0e1c4,0x53636c,0x6c7272,4.9,3.6],
  gothic:[0x9c9586,0xc9c3ae,0x464e58,0x68685c,4.6,3.1],
  belltower:[0x9c9586,0xc9c3ae,0x363e48,0x68685c,8,2.5],
  church:[0x93756a,0xccbba1,0x425564,0x73746c,4.8,3.2],
  station:[0x995b47,0xe0d1b1,0x4e5d64,0x8c8677,5.3,4.2],
  classical:[0xb8a98e,0xe4d6b9,0x4b555c,0x8a8173,4.9,3.8],
  theatre:[0x9d6955,0xe1bf92,0x4f5363,0x797375,4.2,3.8],
  industrial:[0x897c6d,0xa9a28a,0x485963,0x656966,4.6,4.4],
  tower:[0x9b9b91,0xc1bca9,0x536d7c,0x73736e,3.5,3.5],
  house:[0xb0a493,0xe5dace,0x49565b,0x777368,3.1,2.7],
  urban:[0xa17b65,0xd2baa0,0x4d5f67,0x74716b,3.6,3.3],
};
export const styleOf=s=>STYLES[s.arch?.family]??STYLES.urban;
export function facade(q,a,b,lo,hi,s,detail,normal=1){
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  if(length<.1||hi<=lo)return;
  const [baseWall,trim,glass,roof,story,bay]=styleOf(s),family=s.arch?.family??'urban';
  const variant=(Math.imul(Number(s.id)||0,2654435761)>>>0)%9;
  const houses=[0xb2a99b,0xa57861,0xaaa994,0x9fa8a7,0xc5b69d,0x8f7060,0xb4b8ad,0xd5c9ad,0x9ba7a4];
  const wall=family==='house'?houses[variant]:new Color(baseWall).multiplyScalar(.89+variant*.026).getHex();
  const nx=dz/length*normal,nz=-dx/length*normal;
  const at=(u,y,d=0)=>[a[0]+dx*u,y,a[1]+dz*u].map((v,i)=>v+(i===0?nx*d:i===2?nz*d:0));
  const panel=(u,v,y0,y1,c,d=0,uv=TILE.plain)=>q.quad(
    [at(u,y0,d),at(v,y0,d),at(v,y1,d),at(u,y1,d)],c,{uv});
  const arch=(u,v,y0,y1,c,d,pointed=false)=>{
    const mid=(u+v)*.5,cap=Math.min((v-u)*length*.5,(y1-y0)*.37);
    panel(u,v,y0,y1-cap,c,d);
    const bottom=at(mid,y1-cap,d);
    for(let k=0;k<10;k++){
      const p=k*Math.PI/10,r=(k+1)*Math.PI/10;
      const top=t=>at(mid+(v-u)*.5*Math.cos(t),y1-cap+cap*Math.sin(t)**(pointed?.63:1),d);
      q.quad([bottom,top(p),top(r),top(r)],c);
    }
  };
  const isGothic=['gothic','church','belltower'].includes(family);
  const stone=['classical','federal','station'].includes(family);
  const sacred=family==='federal'||family==='church'||s.arch?.name?.includes('Trinity Episcopal');
  const ordinaryFloors=Number(s.arch?.tags?.['building:levels'])||Math.round((hi-lo)/story);
  const floors=sacred?Math.max(1,Math.min(2,ordinaryFloors)):Math.max(1,Math.min(42,ordinaryFloors));
  const bays=Math.max(1,Math.round(length/(sacred?4.8:bay)));
  if(!detail){
    panel(0,1,lo,hi,wall);
    if(length>2.3)for(let j=0;j<floors;j++){
      const bottom=lo+(hi-lo)*j/floors,step=(hi-lo)/floors;
      panel(.046,.954,bottom+step*.27,bottom+step*.79,glass,.08);
    }
    for(let i=1;i<bays;i++)panel((i-.095)/bays,(i+.095)/bays,lo,hi,wall,.14);
    panel(0,1,hi-.27,hi,trim,.19);return;
  }
  for(let j=0;j<floors;j++){
    const low=lo+(hi-lo)*j/floors,high=lo+(hi-lo)*(j+1)/floors;
    for(let i=0;i<bays;i++){
      const u=i/bays,v=(i+1)/bays,w=v-u;
      panel(u,v,low,high,wall,0,family==='house'||family==='industrial'?TILE.panel:TILE.plain);
      if(length*w<1.35||high-low<1.7)continue;
      if(family==='marble'){
        panel(u+w*.075,v-w*.075,low+.14,high-.14,trim,.06);
        panel(u+w*.13,v-w*.13,low+.28,high-.28,0xd9bd84,.08);
        panel(u+w*.19,v-w*.19,low+.4,high-.4,0xe4cc9a,.09,TILE.panel);continue;
      }
      if(family==='retail'&&j===0){
        panel(u+w*.04,v-w*.04,low+.28,high-.65,trim,.045);
        panel(u+w*.075,v-w*.075,low+.48,high-.88,glass,.075);
        for(const t of [.36,.64])panel(u+w*(t-.017),u+w*(t+.017),low+.48,high-.88,0xa9ada5,.1);
        panel(u+w*.04,v-w*.04,high-.56,high-.17,0x4b5c5a,.15);
        panel(u+w*.03,v-w*.03,low+.06,low+.34,roof,.08,TILE.panel);continue;
      }
      const pane=[glass,glass,0x454e5c,0x52616b,0x3e5362][(j*39+i*19+s.id)%5]??glass;
      const sill=low+(j===0?.5:.7),lintel=high-.38;
      const a0=u+w*.16,b0=v-w*.16;
      if(isGothic||stone&&j===0){
        arch(a0,b0,sill,lintel,trim,.045,isGothic);
        arch(a0+w*.055,b0-w*.055,sill+.12,lintel-.14,pane,.07,isGothic);
      }else{
        panel(a0,b0,sill,lintel,trim,.04);
        panel(a0+w*.055,b0-w*.055,sill+.12,lintel-.14,pane,.065);
      }
      panel(u+w*.48,u+w*.52,sill+.13,lintel-.29,trim,.09);
      if(!isGothic)panel(a0+w*.06,b0-w*.06,(sill+lintel)*.5,(sill+lintel)*.5+.08,trim,.09);
      panel(u+w*.11,v-w*.11,sill-.13,sill+.02,roof,.1);
      if(isGothic)panel(u+w*.01,u+w*.08,low,high,trim,.12);
      if(stone)panel(u+w*.03,u+w*.09,low+.03,high,trim,.12);
    }
    if(stone||j===0||j===floors-1)panel(0,1,high-.18,high,trim,.1,TILE.panel);
  }
  panel(0,1,hi-.38,hi,trim,.11,TILE.panel);
}
