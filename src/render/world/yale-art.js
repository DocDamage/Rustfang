// Original decorative motifs informed by the public lobby photographs, drawn in local metres.
const walnut=0x815034,brass=0xcd974a,cream=0xf5e6c4,slate=0x365661;
const tau=2*Math.PI;
export function fig({post,quad},w){
  const r=w*.5,height=.65+w*1.62,spread=w*.81;
  post(0,0,r*.72,r,.015,.64,slate,15);
  post(0,0,r*1.04,r*1.03,.6,.71,brass,15);
  post(0,0,r*.9,r*.9,.71,.73,0x4a3123);
  post(0,0,r*.21,r*.08,.72,height,walnut,10);
  for(let i=0;i<40;i++){
    const a=i*2.4,b=height-.6+(i%8)*.1,r=spread*(.74+.09*(i%4));
    const leaf=(t,y,R)=>[Math.sin(a+t)*R,b+y,Math.cos(a+t)*R];
    const tip=leaf(0,-.091,r),root=leaf(0,-.18,0),mid=leaf(0,.18,r*.6);
    const col=[0x496536,0x789149,0x4e7838,0x547a42,0x8a984b][i%5];
    for(const side of [-1,1])quad([root,leaf(side*.33,.062,r*.62),tip,mid],col,side<0?.82:1.17);
  }
}
// A twisting brass ribbon on a plinth, inspired by the abstract sculpture in CAMA's installation photos.
export function sculpture({post,box,quad}){
  box(0,0,1.78,1.78,.01,.15,walnut);
  box(0,0,1.68,1.68,.15,.89,0xc78e55);
  box(0,0,1.48,1.48,.89,1.02,0x393333);
  post(.06,0,.27,.18,1,1.32,brass);
  function p(a,t){
    const n=1+.37*Math.sin(3*a),d=.21*Math.cos(t+a);
    return [(.55*n+d)*Math.cos(a),2+(.74*n+d)*Math.sin(a),.37*Math.sin(a*2)+.24*Math.sin(t+a)];
  }
  for(let i=0;i<40;i++)for(let j=0;j<9;j++){
    const a=tau*i/40,b=a+tau/40,t=j*tau/9,u=t+tau/9;
    const color=[0xa45d21,0x7a5838,0xf3ba60,0xf9e1ab,0xf5de9e,0x997044,0x6d4c35,0xede2cb];
    quad([p(a,t),p(a,u),p(b,u),p(b,t)],color[(j+Math.floor(i/6))%color.length]);
  }
}
export function fountain({post,quad}){
  for(let i=0;i<56;i++){
    const p=(k,r)=>[r*Math.cos(k*tau/56),.009,r*Math.sin(k*tau/56)];
    for(const [r,R] of [[3.11,3.25],[3.38,3.73]]){
      quad([p(i,r),p(i,R),p(i+1,R),p(i+1,r)],R<3.3?brass:i%2?slate:0x548a94);
    }
  }
  post(0,0,2.77,2.77,.01,.41,0x6b625c,36);
  post(0,0,2.81,2.81,.41,.57,0xcab99b,36);
  post(0,0,2.53,2.53,.57,.59,0x5297a1,36);
  post(0,0,.73,.53,.59,1.26,walnut);
  post(0,0,.53,.99,1.26,1.44,brass,20);
  post(0,0,.93,.96,1.44,1.48,0x95d6d4,20);
  for(let i=0;i<20;i++){
    const a=i*tau/20;
    const point=(d,t)=>[(.93+d)*Math.cos(a+t),1.48+.53*d-1.42*d*d,(.93+d)*Math.sin(a+t)];
    for(let j=0;j<5;j++){
      const d=j/5;
      quad([point(d,0),point(d,.038),point(d+.2,.038),point(d+.2,0)],j%2?0x8bc6c7:0xb6ded6);
    }
  }
}
export function train({box,post,label,quad},w){
  box(0,.37,w,.3,.07,2.86,walnut);
  box(0,.17,w-.21,.14,.7,2.71,0x84bcc8);
  box(0,.064,w-.22,.073,.73,1.57,0x6e966e);
  for(let i=-4;i<=4;i++){
    const x=.55*i,h=1.97+.18*Math.sin(i*4);
    quad([[x-.63,1.06,0],[x+.63,1.06,0],[x+.33,h,0],[x-.2,h+.13,0]],i%2?0x516d4d:0x768d5c);
    box(x,-.04,.035,.041,1.09,1.53,walnut);
    post(x,-.046,.155,.008,1.32,1.91+(i%3)*.08,i%2?0x43583b:0xa27a38,6);
  }
  box(0,-.056,w-.02,.73,.74,.86,brass);
  for(let i=0;i<6;i++){
    const x=i*.83-2.15,b=i===0?0x264b65:i%2?0xb23d2e:0xdda646;
    box(x,-.286,.79,.35,1,1.36,b);
    box(x,-.286,.808,.42,1.36,1.42,slate);
    for(let j=-1;j<=1;j++)box(x+.217*j,-.474,.152,.024,1.15,1.28,cream);
    for(const s of [-1,1])box(x+s*.21,-.27,.13,.27,.86,1.02,slate);
    if(!i)post(x-.19,-.29,.07,.115,1.42,1.65,slate);
  }
  label(0,.21,2.79,3.3,.22,'C O N N E C T I C U T',walnut);
}
// Semicircular stained glass fan in the Saint Raphael seating area.
export function rose({quad,box}){
  const cols=[0xe6ac50,0x8f3627,0xe9ce65,0x507575,0x7f9c82,0xcb7d3e];
  const arc=(i,r)=>[r*Math.cos(i*Math.PI/19),1.77+r*Math.sin(i*Math.PI/19),.69];
  for(let i=0;i<19;i++)for(let j=0;j<4;j++){
    const r=j*.274;
    quad([arc(i,r),arc(i+.955,r),arc(i+.955,r+.259),arc(i,r+.259)],cols[(i*3+j+i%4)%cols.length]);
  }
  box(0,.7,2.21,.13,1.73,1.78,walnut);
  for(const u of [-1,1])box(u,.7,.078,.11,1.09,1.76,walnut);
}
// Small original landscape panels. Repeat the coast and seasonal colours without image downloads.
export function landscape({box,quad},seed=0){
  box(0,0,2.43,.06,1.18,2.81,walnut);
  box(0,-.044,2.32,.045,1.24,2.75,cream);
  box(0,-.074,2.15,.024,1.32,2.67,seed%2?0x9ac6cc:0xe0a25b);
  const paint=(z,x,y,u,v,col)=>quad([[x,y,z],[u,y,z],[u,v,z],[x,v,z]],col);
  for(let i=-5;i<5;i++){
    const h=2.01+.17*Math.cos(i*2+seed);
    paint(-.091,i*.209,1.39,(i+1)*.209,h,i%2?0x576554:0x64664e);
  }
  paint(-.098,-1.05,1.33,1.05,1.84,0x468795);
  for(let i=0;i<24;i++){
    const x=.86*Math.sin(i*1.16+seed),h=1.35+i*.018;
    paint(-.1,x-.1,h,x+.14,h+.008,i%3?0xaacac9:cream);
  }
  for(const x of [-.41,.52]){
    const h=x<0?.66:.48;
    paint(-.11,x,1.61,x+.02,1.61+h,walnut);
    quad([[x-.28,1.66,-.115],[x-.02,1.66,-.115],[x-.02,1.61+h,-.115],[x-.02,1.61+h,-.115]],cream);
    quad([[x-.31,1.65,-.12],[x+.21,1.65,-.12],[x+.12,1.57,-.12],[x-.23,1.57,-.12]],walnut);
  }
}
export function pavilion({box,label},name){
  box(0,0,6.45,.12,.41,3.33,slate);
  for(let i=-10;i<=10;i++)box(i*.299,-.067,.28,.07,.49,3.25,i%2?0xb47d55:0xb98051);
  box(0,-.124,5.7,.08,1.18,2.77,cream);
  label(0,-.171,2.19,4.78,.71,'YaleNewHavenHealth',cream,0x184f83);
  label(0,-.171,1.59,3.24,.39,name,cream,0x2b7299);
  for(const h of [.73,2.96])box(0,-.17,6.41,.046,h,h+.037,brass);
}
