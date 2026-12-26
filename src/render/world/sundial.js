// Smithsonian SIRIS 311755 and the city's June 2026 fountain photo show a cut-through concrete
// dial, jets in the arm, a wall with three oval openings, a shallow basin and a curved bench.
import { ShapeUtils,Vector2 } from 'three';
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { framed } from '../arena/boxes.js';
import { column } from './stonework.js';
import { playYards } from './sundial-play.js';

const marble=0xe0d9c6,shadow=0x98907f,bronze=0x4a423b,water=0x619b9f;
function ellipse(x,y,w,h,n){
  return Array.from({length:n},(_,i)=>{
    const t=i*Math.PI*2/n;return [x+w*Math.cos(t),y+h*Math.sin(t)];
  });
}
function cast(q,s,outline,holes,d){
  const frame=framed(s),pt=([u,h],v)=>frame(u,s.y+h,v);
  const rings=[outline,...holes],all=rings.flat();
  const [outer,...cuts]=rings.map(r=>r.map(([x,y])=>new Vector2(x,y)));
  for(const [a,b,c] of ShapeUtils.triangulateShape(outer,cuts)){
    for(const v of [-d,d])q.quad([pt(all[a],v),pt(all[b],v),pt(all[c],v),pt(all[c],v)],marble);
  }
  for(const ring of rings)for(const [i,p] of ring.entries()){
    const b=ring[(i+1)%ring.length];
    q.quad([pt(p,d),pt(p,-d),pt(b,-d),pt(b,d)],ring===outline?marble:shadow);
  }
}
function waterJets(q,s,holes){
  const frame=framed(s);
  for(const [x,y] of holes)for(const side of [-1,1]){
    const point=(t,offset)=>frame(x+offset-.187*t,s.y+y+.19*t-(y+.18)*t*t,side*(.06+t*(x*.79+.27)));
    for(let j=0;j<18;j++){
      const t=j/18,u=(j+1)/18;
      q.quad([point(t,-.058),point(t,.058),point(u,.058),point(u,-.058)],j%3?0xe3fffe:0x8ddde9);
      if(j>5&&j%2){
        const k=.19*t*Math.sin(j*5.6);
        q.quad([point(t,k),point(t,k+.02),point(t+.023,k+.025),point(t+.023,k)],0xf1fff3);
      }
    }
    const [X,,Z]=point(1,0);
    for(const r of [.15,.24,.42]){
      const p=(k,R)=>[X+R*Math.cos(k*.392699),s.y+.018,Z+R*Math.sin(k*.392699)];
      for(let i=0;i<16;i++)if(i%5)q.quad([p(i,r),p(i+1,r),p(i+1,r+.034),p(i,r+.034)],0xa2cbcb);
    }
  }
}
function dial(q,{pad:s,arcs},detail){
  const {x,z,y,ring}=s,frame=framed(s);
  for(let i=1;i<ring.length;i++){
    const [a,b]=ring[i-1],[A,B]=ring[i];
    q.quad([[a,y-.68,b],[A,y-.68,B],[A,y,B],[a,y,b]],shadow);
    q.quad([[x,y,z],[a,y,b],[A,y,B],[A,y,B]],marble);
  }
  const n=detail?72:24;
  for(let i=0;i<n;i++){
    const p=(j,r,h)=>[x+Math.sin(j*Math.PI*2/n)*r,y+h,z-Math.cos(j*Math.PI*2/n)*r];
    const fill=(r,R,color)=>q.quad([p(i,r,.007),p(i,R,.007),p(i+1,R,.007),p(i+1,r,.007)],color);
    fill(.156,5.58,i%3?water:0x669fa3);
    fill(5.58,5.67,0x3b656a);fill(5.67,5.84,0xbeb998);
    if(i%3===0&&detail){
      const k=i+.087;
      q.quad([p(i,5.89,.012),p(i,6.42,.012),p(k,6.42,.012),p(k,5.89,.012)],bronze);
    }
  }
  column(q,x,z,.157,.157,y,y+.022,bronze,12);
  const outline=[[0,.047],[0,.285],[6.55,6.036],[6.77,6.036]];
  for(let j=1;j<=28;j++){
    const t=j/28;
    outline.push([6.77+.215*t-8.94*t*(1-t),.218+5.818*(1-t)**1.47]);
  }
  outline.push([6.985,.047]);
  const jets=[[2.355,1.771],[3.51,2.755],[4.58,3.696]];
  const holes=[ellipse(3.051,1.027,.641,.631,32),...jets.map(([u,h])=>ellipse(u,h,.137,.137,16))];
  cast(q,s,outline,holes,.149);
  const slab=(i,h,v)=>frame(i,y+h,v);
  for(const sign of [-1,1])q.quad([slab(0,0,.58*sign),slab(6.93,0,.58*sign),
    slab(6.93,.215,.58*sign),slab(0,.215,.58*sign)],shadow);
  q.quad([slab(0,.215,-.58),slab(0,.215,.58),slab(6.93,.215,.58),slab(6.93,.215,-.58)],marble);
  q.quad([slab(0,0,-.58),slab(0,.215,-.58),slab(0,.215,.58),slab(0,0,.58)],shadow);
  if(detail)waterJets(q,s,jets);
  for(const [i,piece] of arcs.entries()){
    const {span,h,d}=piece,U=span/2;
    cast(q,piece,[[-U,-.22],[U,-.22],[U,h],[-U,h]],i<3?[ellipse(0,.81,.94,.457,24)]:[],d/2);
    if(detail&&i>=3&&i%2)hour(q,piece,(i-1)/2);
  }
}
// Inlaid hour figures along the inner face of the bench.
function hour(q,s,value){
  const digit=['','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg'][value];
  const at=(u,h)=>framed(s)(u,s.y+h,s.d*.5+.008);
  const stroke=(l,b,r,t)=>q.quad([at(l,b),at(l,t),at(r,t),at(r,b)],bronze);
  for(const [i,c] of [...'agd'].entries())if(digit.includes(c))stroke(-.076,.376-i*.136,.076,.402-i*.136);
  for(const [i,c] of [...'bcfe'].entries())if(digit.includes(c)){
    const u=i<2?.069:-.069,t=.384-(i%2)*.136;stroke(u-.014,t-.131,u+.014,t);
  }
}
export function sundialMesh(site,detail){
  const q=createMeshBuilder();
  dial(q,site,detail);
  playYards(q,site,detail);
  return q.build();
}
