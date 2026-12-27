import {glazing} from '../../stages/tokyo/materials.js';
import {split} from '../../stages/tokyo/section.js';

// Clip every finish to the surviving polygon, so a breach through a window
// removes the corresponding panes, trim and mullions without sealing the rest.
export function panels(q,o,near,windows){
  const a=o.cut?.s??o.shapes[0],{host,level}=o,L=a.hz,low=a.minY,high=a.maxY;
  const at=(u,h,d=0)=>[a.cx+u*a.sin+d*a.cos,h,a.cz+u*a.cos-d*a.sin];
  const divider=o.interior==='divider',shop=host.okadaya&&!divider;
  const paint=shop?0x9da6ae:divider?0xd9bd99:host.colour||0xc3bbaf;
  const pieces=o.cut?.pieces.map(poly=>poly.map(([u,v])=>[u,v+o.cut.mid]));
  function face(l,r,b,t,color,batch=q,d=0){
    if(t<=b||r<=l)return;
    if(!pieces){
      batch.face([at(l,b,d),at(r,b,d),at(r,t,d),at(l,t,d)],color);return;
    }
    for(const src of pieces){
      let poly=src;
      for(const plane of [p=>l-p[0],p=>p[0]-r,p=>b-p[1],p=>p[1]-t]){
        poly=split(poly,plane)[0];
        if(!poly.length)break;
      }
      for(let i=2;i<poly.length;i++)batch.face([at(...poly[0],d),at(...poly[i-1],d),at(...poly[i],d)],color);
    }
  }
  const glazingBounds=glazing(o,a);
  const dark=0x324055;
  function pane(l,r,b,t,spacing){
    face(l,r,b,t,near?0x81b5c9:0x405a71,near?windows:q);
    const n=Math.max(1,Math.round((r-l)/spacing));
    for(const h of [b,t])for(const d of [-.022,.022])face(l,r,h-.052,h+.052,dark,q,d);
    for(let i=0;i<=n;i++){
      const x=l+(r-l)*i/n;
      for(const d of [-.025,.025])face(x-.042,x+.042,b,t,dark,q,d);
    }
  }
  if(!glazingBounds){
    face(-L,L,low,high,paint);
    for(const d of [-.01,.01]){
      face(-L,L,low+.18,low+.3,0x55443f,q,d);face(-L,L,high-.13,high,0x664e45,q,d);
    }
  }else if(shop){
    const [l,r,b,t]=glazingBounds;
    face(-L,l,low,high,paint);face(r,L,low,high,paint);
    face(l,r,low,b,paint);face(l,r,t,high,paint);pane(l,r,b,t,2.35);
    for(const d of [-.014,.014]){
      face(-L,L,low,low+.1,dark,q,d);
      for(let h=low+.67;h<high;h+=.67){
        face(-L,h>b&&h<t?l:L,h,h+.025,0x677481,q,d);
        if(h>b&&h<t)face(r,L,h,h+.025,0x677481,q,d);
      }
      for(const u of [l,r])face(u-.045,u+.045,low,high,0x64727f,q,d);
    }
  }else{
    const [,,sill,head]=glazingBounds;
    face(-L,L,low,sill,paint);face(-L,L,head,high,paint);
    pane(-L,L,sill,head,near?1.65:3.3);
  }
  if(!pieces)return;
  // Only reveal the cut surfaces, without drawing the convex partition seams.
  const {point,mid,depth,mat}=o.cut;
  for(const poly of pieces)for(let i=0;i<poly.length;i++){
    const p=poly[i],r=poly[(i+1)%poly.length],u=(p[0]+r[0])/2,v=(p[1]+r[1])/2;
    if(Math.abs(u)>L-.001||v<low+.001||v>high-.001)continue;
    const dx=r[0]-p[0],dy=r[1]-p[1],len=Math.hypot(dx,dy);
    if(len<.001)continue;
    const x=u+dy*.001/len,y=v-dx*.001/len;
    if(pieces.some(f=>f!==poly&&f.every(([a,b],j)=>{
      const [c,d]=f[(j+1)%f.length];return (c-a)*(y-b)-(d-b)*(x-a)>=-1e-8;
    })))continue;
    const edge=(a,t)=>point(a[0],a[1]-mid,t*depth);
    q.face([edge(p,-.5),edge(p,.5),edge(r,.5),edge(r,-.5)],mat.edge);
  }
}
