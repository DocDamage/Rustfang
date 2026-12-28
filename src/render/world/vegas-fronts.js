// The keys are mapped building-part IDs. A resort's podium and its towers often have different owners.
import { facets,wallPoint } from '../../stages/vegas/walls.js';

const styles=new Map();
function set(ids,mode,paint,trim){
  for(const id of ids)styles.set(id,{mode,paint,trim});
}
set([25723909,25723910,114703388,114716301,-1599958],11,0xffdaa1,0xfff1c6); // Bellagio
set([126267789,134944648,134949102,1176928048,115672893,34068416],8,0xffe7c4,0xffce7a);
set([30424125,30618090,111322067,-7770314,43875964],8,0xefd1a3,0xffedb7);
set([27831697,33974140],11,0xeacda8,0xf9cb91);
set([205501268,27910891],7,0xb76741,0xffbc7a); // Wynn and Encore
set([27858550,118347176,111380664,95223224,95223231,95223232],9,0xe1a343,0xffdb72);
set([115093734,116770006,1557762828],9,0x149e73,0x69ffba);
set([115766957,115766962,116761428],13,0xe49e92,0xff4494);
set([134795273,27897905,472669744],9,0x437488,0x93dafa);
set([134930088,134930090,134930092,134932948,134932949,52175577],9,0x417c93,0xc9e8ff);
set([316303708,972129019],7,0xc72d39,0xff5949);
set([134068318,316174410],9,0x377dae,0xb0f2ff);
set([27831695,27727143,27727145],8,0xead9ad,0xffebae);
set([52134834,52134835],9,0xd7bd69,0xdaeff2);

export function style(s,paint,tint){
  paint=s.paint||paint;
  if(styles.has(s.id))return styles.get(s.id);
  if(s.kind==='parking'||/parking|garage/i.test(s.arch.name))
    return {mode:10,paint:0xbda891,trim:0xd8c9ae};
  return {mode:s.house||s.eave-s.base<3?0:s.eave-s.base>23?9:8,paint,trim:tint};
}
// Every decoration on a damaged wall is clipped to the surviving rectangles, including glazing.
export function facade(q,s,w,at,length,design){
  const h=s.eave-s.base;
  const cols=Math.max(1,Math.round(length/(design.mode===10?7:design.mode===7?1.8:3.55)));
  const rows=s.levels&&h/s.levels<6?s.levels:Math.max(1,Math.round(h/(design.mode===10?3.2:3.65)));
  const coord=(t,y)=>[cols*t,rows*(y-s.base)/h];
  return function panel(l,r,b,t,d,color,mode=0){
    function place(u,v,y,Y){
      if(v<=u||Y<=y)return;
      const uv=mode>=7?[coord(u,y),coord(u,Y),coord(v,Y),coord(v,y)]:null;
      q.face([at(u,y,d),at(u,Y,d),at(v,Y,d),at(v,y,d)],color,mode,uv);
    }
    if(!w?.cut)return place(l,r,b,t);
    for(const p of w.panes)place(Math.max(p.u,l),Math.min(p.v,r),Math.max(p.y,b),Math.min(p.Y,t));
  };
}
export function masonry(panel,design,l,y,Y,detail){
  const {mode,trim}=design,h=Y-y;
  if(h<6)return;
  if(mode===8||mode===11){
    for(const [top,depth] of [[Y,.58],[Y-1.2,.28],[Y-h*.14,.36],[y+4.4,.44]]){
      panel(0,1,top-depth,top,.32,trim);
      panel(0,1,top-depth-.15,top-depth,.33,0x935f41);
    }
    if(l<3||!detail)return;
    const n=Math.ceil(l/10.8),w=.35/l;
    for(let k=0;k<n;k++){
      const u=k/n;
      panel(u,u+w,y,Y-.45,.18,trim);
      panel(u+w,u+w*1.42,y,Y-.45,.17,0xaf7552);
      panel(u,u+2*w,y+3.9,y+4.5,.21,trim);
      panel(u,u+2*w,Y-2.7,Y-1.7,.26,trim);
    }
  }else if(mode===10){
    const n=Math.round(h/3.2);
    for(let i=1;i<=n;i++)panel(0,1,y+h*i/n-.35,y+h*i/n,.18,trim);
  }else{
    panel(0,1,Y-1.6,Y-.78,.14,0x29202c);
    panel(0,1,Y-.7,Y,.21,trim,1);
    if(mode===7)panel(0,1,Y-3.6,Y-3.32,.22,trim,1);
  }
}
export function cutEdges(q,w,at,l){
  // Reveal dark masonry and torn steel only at open edges, never across the opening.
  const strip=(a,b,c,d)=>q.face([a,b,c,d],0x433035);
  for(const {u,v,y,Y} of w.panes){
    for(const k of [u,v])if(k>0&&k<1){
      strip(at(k,y,.1),at(k,Y,.1),at(k,Y,-.38),at(k,y,-.38));
      if(Y-y<12)for(let j=0;j<Y-y-.23;j+=.53){
        const h=y+j+.1;
        const spread=.18+.42*Math.abs(Math.cos(j*17+y));
        const m=k+(k===u?1:-1)*Math.min(spread/l,(v-u)*.8);
        q.face([at(k,h,.28),at(k,h+.44,.28),at(m,h+.19,.28)],0x4b3834);
      }
    }
    for(const h of [y,Y])if(h>w.low&&h<w.high)
      strip(at(u,h,.12),at(v,h,.12),at(v,h,-.38),at(u,h,-.38));
  }
}
export function tapered(q,s){
  const sphere=s.icon==='sphere',luxor=s.icon==='pyramid',walls=s.walls??facets(s);
  const {cx:x,cz:z}=s.outline;
  for(const [i,w] of walls.entries()){
    for(const {u,v,y,Y} of w.panes){
      const a=wallPoint(w,u,y),b=wallPoint(w,u,Y),c=wallPoint(w,v,Y),d=wallPoint(w,v,y);
      if(sphere){
        // Clockwise outside view. Preserve each cut pane's original longitude and height.
        const uv=(k,h)=>[.25-((i%52)+k)/52,(h-s.base)/(s.roof-s.base)];
        q.face([a,b,c,d],0x17152b,14,[uv(u,y),uv(u,Y),uv(v,Y),uv(v,y)]);
      }else if(luxor){
        q.face([a,b,c,d],0x122542);
        q.beam(a,d,.13,0x4372a2,1);
        if(!u)q.beam(a,b,.33,0x93ceff,1);
      }else{
        q.face([a,b,c,d],w.low>s.base+238?0x40394b:0xd6c8b7);
        if(i%8===0)q.beam(a,b,1.32,0xffedba,1);
        if(w.low>s.base+210)q.beam(a,d,.5,0xff6999,1);
      }
    }
  }
  if(luxor&&walls.at(-1).panes.length)q.beam([x,s.roof,z],[x,s.roof+400,z],1.45,0xfff3dc,1);
}
export function roofCap(q,s,ring,i){
  const {cx:x,cz:z}=s.outline,{eave:y,roof:Y,form}=s;
  const copper=s.id===114703388?0x86634c:s.id===43875964?0x4f8179:i%2?0x8d4938:0x805c50;
  const dome=form===2,steps=dome?9:1;
  const n=ring.length-1;
  // Use the measured eave polygon rather than extending a round roof outside its walls.
  function at(j,k){
    const [a,b]=ring[j%n],t=k/steps,scale=dome?Math.cos(t*Math.PI/2):1-t;
    let u=x,v=z;
    if(n===4&&(form===5||form===4||form===8||(!form&&s.house))){
      const length=i=>Math.hypot(ring[i][0]-ring[i+1][0],ring[i][1]-ring[i+1][1]);
      const short=length(0)<length(1)?0:1;
      const l=(j%2===short?j:j+3)%4;
      const weight=form===5?1:.6;
      u+=((ring[l][0]+ring[l+1][0])/2-x)*weight;
      v+=((ring[l][1]+ring[l+1][1])/2-z)*weight;
    }
    return [u+(a-u)*scale,y+(Y-y)*(dome?Math.sin(t*Math.PI/2):t),v+(b-v)*scale];
  }
  for(let j=0;j<n;j++)for(let k=0;k<steps;k++){
    const a=at(j,k),b=at(j,k+1),c=at(j+1,k+1),d=at(j+1,k);
    q.face([a,b,c,d],copper);
    if(dome&&j%2===0)q.beam(a,b,.105,0xffd296,1);
    if(dome&&k===0)q.beam(a,d,.27,0xffcd84,1);
  }
}
