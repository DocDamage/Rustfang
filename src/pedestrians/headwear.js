import { headSeat } from './surface.js';

const tau=Math.PI*2;
const dark='241e28', brass='d9a65a', ivory='f7e2ba';
// Crown height, taper, fullness, sweep, brim reach, brim fall and bill direction.
const cuts=[
  [.42,.54,.025,0,0,0,1], [.41,.55,.03,0,0,0,-1], [.39,.90,0,0,.32,.065,0],
  [.41,.74,.01,0,.67,.09,0], [.39,.78,.17,.21,0,0,0], [.42,.39,.01,0,0,0,0],
  [.54,.59,.07,-.14,0,0,0], [.41,.95,0,0,.27,-.02,0], [.40,.65,.12,0,0,0,.55],
  [.42,.56,0,0,.28,.07,0], [.51,.60,.005,0,.76,0,0], [.36,.98,0,0,.55,.01,0],
  [.36,.94,0,0,0,0,.84], [.465,.71,0,0,0,0,1.13],
];

export function headwear(kit,spec,look,rows,head) {
  const {pad,bead,cord,surface}=kit, {model:m,detail:k}=spec;
  const {x,y,z,rx,rz,h,eyes}=headSeat(rows,head);
  const trim=look.accent, fabric=look.top;
  const oval=(a,y,r=1)=>[x+Math.sin(a)*rx*r,y,z+Math.cos(a)*rz*r];
  const around=(fn,n=32)=>Array.from({length:n},(_,i)=>fn(tau*i/n));
  if (look.gear==='shades') {
    const w=eyes.right-eyes.left, cy=head.top-.46*h;
    const nose=eyes.depth(eyes.x)[1]+.009;
    for(const s of [-1,1]){
      const cx=eyes.x+s*.174*w;
      const edge=eyes.depth(eyes.x+s*.31*w)[1]+.008;
      const f=Math.max(edge,nose-.013);
      bead(look.colors?.gear??dark,cx,cy,f,.16*w,.081*h,.013);
      pad('718796',cx,cy+.008,f+.012,w*.16,.005,.003);
      cord(dark,.005,[[cx,cy,f],[eyes.x+s*w*.45,cy,f-.02],[eyes.x+s*w*.51,cy-.012,eyes.z]]);
    }
    pad(dark,eyes.x,cy+.003,nose,w*.24,.009,.013);
    return;
  }
  if (look.gear==='phones') {
    const cy=head.top-.485*h;
    const arch=Array.from({length:25},(_,i)=>{
      const a=i*Math.PI/24;
      return [x+rx*1.08*Math.cos(a),cy+(.485*h+.016)*Math.sin(a)**.72,z];
    });
    cord(dark,.013,arch);
    cord(trim,.004,arch.map(([x,y,z])=>[x,y+.009,z+.005]));
    for(const s of [-1,1]){
      const u=s>0?eyes.right:eyes.left;
      bead(dark,u,cy,z,.034,h*.205,h*.178);
      bead(look.colors?.gear??trim,u+s*.023,cy,z,.018,h*.15,h*.13);
      bead(dark,u+s*.039,cy,z,.006,.018,.018);
    }
    return;
  }
  const [height,taper,bulge,shift,reach,fall,bill]=cuts[m];
  const crown=(a,t)=>{
    const r=1+bulge*Math.sin(Math.PI*t)-(1-taper)*t**3;
    const rise=height*t+(m===4?-.058*Math.sin(a)*t:0);
    const [u,v,w]=oval(a,y+h*rise,r);
    return [u+rx*shift*t,v,w+(m===6?-.18*rz*t:0)];
  };
  surface(fabric,40,10,(u,t)=>crown(tau*u,t));
  surface(fabric,40,4,(u,t)=>{
    const [a,b,c]=crown(tau*u,1);
    const peak=y+h*(height+(m===10?-.07:.04));
    return [a*(1-t)+(x+rx*shift)*t,b*(1-t)+peak*t,c*(1-t)+z*t];
  });
  if(!bill&&m!==5&&m!==6)cord(dark,.0017,around(a=>crown(a,.98)),true);
  const band=(a,t)=>oval(a,y-.008+h*.105*t,1.022+bulge*.35*t);
  surface(m===5||m===6?trim:dark,40,2,(u,t)=>band(tau*u,t));
  cord(trim,.0035,around(a=>band(a,.94)),true);
  if(reach){
    const rim=(a,t)=>{
      const curl=m===10?.14*Math.sin(a)**4:m===3?.038*Math.sin(2*a):0;
      return oval(a,y-.005+h*(curl-fall)*t*t,1+t*reach);
    };
    surface(fabric,48,6,(u,t)=>rim(-tau*u,t));
    cord(trim,.0045,around(a=>rim(a,1),48),true);
  }
  if(bill){
    const visor=(u,t)=>{
      const a=(u-.5)*2.13, v=Math.sin(a);
      const [px,py,pz]=oval(a,y-.004);
      const tip=rz*(.33+.38*Math.cos(a*1.62))*t;
      return [px,py-.016*v*v-.009*t,z+Math.sign(bill)*(pz-z+tip*Math.abs(bill))];
    };
    surface(trim,32,6,visor);
    cord(dark,.003,Array.from({length:25},(_,i)=>visor(i/24,1)));
    bead(trim,x,y+h*(height+.04),z,.012,.008,.012);
  }
  if (bill||m===5||m===6) for(let i=0;i<6;i++){
    const a=tau*(i+.5)/6;
    cord(dark,.0017,Array.from({length:9},(_,n)=>crown(a,.09+n*.11)));
  }
  if(k===0||k===4) {
    for(const t of k===0?[.36]:[.19,.57]) cord(k===4?ivory:brass,.005,around(a=>band(a,t)),true);
  } else if(k===1||k===8){
    const n=k===1?2:16;
    for(let i=0;i<n;i++)bead(i%2?ivory:brass,...band(k===1?.44+i*.22:tau*i/n,.5),k===1?.014:.006);
  } else if(k===2){
    for(const s of [-1,1]){
      const [u,v,w]=crown(s*.4,.34);
      bead(dark,u,v,w,.049,.032,.022);
      bead('50899d',u,v,w+.015,.038,.024,.014);
      pad(ivory,u,v+.008,w+.029,.03,.003,.002);
    }
  } else if(k===3||k===9){
    for(const s of [-1,1]){
      const u=x+s*rx;
      if(k===3)bead(fabric,u,y-h*.12,z,.022,h*.205,rz*.38);
      cord(trim,.006,[[u,y,z],[u+s*.014,y-.053,z+.016],[u+s*.015,y-h*.41,z+.036]]);
      bead(k===3?fabric:brass,u+s*.015,y-h*.41,z+.036,k===3?.017:.01);
    }
  } else if(k===5){
    const [u,v,w]=band(-1,.5);
    cord(ivory,.009,[[u,v,w],[u-.036,v+.062,w],[u-.067,v+.137,w-.03]]);
    for(let i=1;i<=5;i++)bead(trim,u-.012*i,v+.024*i,w-.005*i,.019,.029,.009);
  } else if(k===6||k===7){
    const [u,v,w]=band(.71,.63);
    if(k===6) for(let i=0;i<6;i++){
      bead(trim,u+.023*Math.cos(i*tau/6),v+.023*Math.sin(i*tau/6),w+.008,.016);
    }
    else for(const s of [-1,1])pad(trim,u+.023*s,v,w+.009-.014*s,.05,.04,.023,.009,.28*s);
    bead(brass,u,v,w+.022,.015);
  }
}
