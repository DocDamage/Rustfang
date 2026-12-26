// Poplar Street. NHPT survey photos inform the clapboards, paired sashes, gable trim and raised stoops.
// These are variations on the local house types, not identifications of individual parcels.
import { elevation } from './stonework.js';
import { roofHeight } from '../../physics/roof-profile.js';

const styles=[
  [0xe1d4ba,0xe1d4ba,0xf7efd8,0x834835],
  [0xd6d3c5,0x80584b,0xf4e7d0,0x333f46],
  [0xb6c7c0,0xb6c7c0,0xffedcf,0x884439],
  [0xc6b89f,0xc6b89f,0xefe6cc,0x43584d],
  [0xe3d4b8,0x566b76,0xf7e9d0,0x903e31],
  [0xb9b8b4,0xb9b8b4,0xf4e6ce,0x3c5165],
  [0xd4b37e,0xd4b37e,0xffefd1,0x3d5257],
];
const iron=0x393538,slate=0x565455,concrete=0x958a7b;

function sash(f,u,r,y,h,c,detail,style){
  const {rect,box}=f,mid=(y+h)/2;
  rect(u-r,u+r,y,h,.07,c);
  rect(u-r+.088,u+r-.088,y+.08,h-.09,.094,style%3?0x435464:0x394955);
  if(!detail)return;
  rect(u-r+.09,u+r-.09,mid,h-.1,.109,style%4?0x687e87:0x908778);
  rect(u-r+.08,u+r-.08,mid-.036,mid+.036,.126,c);
  if(style%2)rect(u-.023,u+.023,y+.08,h-.09,.13,c);
  box(u,r+.075,y-.073,y+.02,.18,c);
  box(u,r+.062,h-.024,h+.055,.15,c);
}

function stoop(q,f,u,y,h,lo,c,door,detail){
  const {box,rect,at}=f,r=.62;
  rect(u-r,u+r,y,h,.07,c);
  rect(u-.5,u+.5,y,h-.13,.094,door);
  rect(u-.37,u+.37,y+(h-y)*.44,h-.28,.13,0x485665);
  if(!detail)return;
  for(const side of [-1,1]){
    const x=u+side*.2;
    rect(x-.158,x+.158,y+.17,y+.73,.12,0x493c38);
    rect(x-.13,x+.13,y+.21,y+.69,.14,door);
  }
  rect(u+.39,u+.46,y+.94,y+1.04,.16,0xe1b25d);
  // Small shed roof with exposed brackets and a projecting metal drip edge.
  const a=u-.87,b=u+.87;
  q.quad([at(a,h+.34),at(b,h+.34),at(b,h+.06,1.03),at(a,h+.06,1.03)],slate);
  box(u,.88,h-.04,h+.065,1.05,c,.94);
  for(const sign of [-1,1]){
    const x=u+sign*.7;
    q.quad([at(x,h-.48),at(x,h-.32),at(x,h,.8),at(x,h,.62)],c);
    q.quad([at(x,h-.04),at(x,h+.32),at(x,h+.06,1),at(x,h-.04,1)],c);
  }
  const steps=Math.max(2,Math.round((y-lo)/.185));
  box(u,.79,lo-.38,y,.8,concrete);
  for(let i=1;i<steps;i++){
    const d=.8+i*.265,v=y-(y-lo)*i/steps;
    box(u,.79,lo-.38,v,d,concrete,d-.265);
    box(u,.81,v-.044,v,d+.028,0xb2ab9e,d-.085);
  }
  for(const side of [-1,1]){
    const x=u+side*.73,d=.8+(steps-1)*.265;
    for(let i=0;i<steps;i++){
      const v=y-(y-lo)*i/steps,t=.8+i*.265;
      box(x,.022,v-.08,v+.8,t,iron,t-.044);
    }
    const j=lo+(y-lo)/steps+.81;
    q.quad([at(x,y+.76,.77),at(x,y+.83,.77),at(x,j,d),at(x,j-.07,d)],iron);
  }
}

function bargeboards(q,f,a,b,p,hi,c,style,detail){
  const {at,l,rect}=f,r=l/2;
  const A=a[0]*p.nx+a[1]*p.nz,B=b[0]*p.nx+b[1]*p.nz;
  const cuts=[-r,r];
  if((A-p.mid)*(B-p.mid)<0)cuts.splice(1,0,l*(p.mid-A)/(B-A)-r);
  const top=u=>{
    const [x,,z]=at(u,0);
    return roofHeight(p,x,z);
  };
  for(let i=1;i<cuts.length;i++){
    const u=cuts[i-1],v=cuts[i],y=top(u),h=top(v);
    q.quad([at(u,y-.15,.12),at(v,h-.15,.12),at(v,h,.12),at(u,y,.12)],c);
    if(detail)q.quad([at(u,y,.17),at(v,h,.17),at(v,h),at(u,y)],slate);
  }
  if(cuts.length!==3||p.ridge-hi<1.45)return;
  const mid=cuts[1],height=Math.min(top(mid-.46),top(mid+.46))-hi;
  if(Math.abs(mid)+.55>r||height<1.06)return;
  if(style%3===1&&height>1.85&&Math.abs(mid)+1.14<r&&Math.min(top(mid-1),top(mid+1))>hi+1.68){
    for(const s of [-1,1])sash(f,mid+s*.52,.4,hi+.26,hi+1.55,c,detail,style);
  }else{
    const cap=hi+Math.min(1.45,height-.23);
    rect(mid-.36,mid+.36,hi+.24,cap,.07,c);
    rect(mid-.3,mid+.3,hi+.3,cap-.06,.093,iron);
    if(detail)for(let y=hi+.36;y<cap-.12;y+=.115)rect(mid-.3,mid+.3,y,y+.036,.115,slate);
  }
}

export function houseWall(q,a,b,s,hi,normal,detail,profile){
  const lo=s.base,span=hi-lo;
  if(!s.poplar||span<1||Math.hypot(a[0]-b[0],a[1]-b[1])<.05)return false;
  const f=elevation(q,a,b,normal),{l,rect,box}=f,r=l/2;
  const {seed,floors,ground,story,front}=s.poplar;
  const style=seed%styles.length,[paint,upper,trim,door]=styles[style];
  const street=front===a;
  s.poplar.wall=floors>1?upper:paint;
  rect(-r,r,lo-.46,ground,0,0x7c726c);
  for(let i=0;i<floors;i++){
    const y=ground+i*story,h=y+story;
    rect(-r,r,y,h,0,i?upper:paint);
    if(detail&&l>.42){
      const rows=Math.round(story/.21);
      for(let j=1;j<rows;j++){
        const v=y+story*j/rows;
        rect(-r,r,v-.022,v,.021,i&&upper!==paint?0x534746:0x9a8e7f);
      }
      box(0,r,y-.045,y+.056,.075,trim);
    }
  }
  if(l>.42){
    rect(-r,-r+.145,ground,hi,.066,trim);
    rect(r-.145,r,ground,hi,.066,trim);
    if(detail)box(0,r,hi-.14,hi,.14,trim);
    else rect(-r,r,hi-.14,hi,.064,trim);
    if(profile)bargeboards(q,f,a,b,profile,hi,trim,style,detail);
  }
  if(l<1.55||story<1.75)return true;
  const bays=Math.max(1,Math.round(l/(street?2.72:3.36))),pitch=l/bays;
  const entry=seed%2?0:bays-1;
  for(let i=0;i<floors;i++)for(let j=0;j<bays;j++){
    const u=-r+(j+.5)*pitch,y=ground+i*story,h=y+Math.min(story-.43,2.57);
    if(i===0&&j===entry&&street&&story>=2.39){
      stoop(q,f,u,y,Math.min(h,y+2.23),lo,trim,door,detail);
    }else if(street&&pitch>2.68&&style%3===0){
      for(const dir of [-1,1])sash(f,u+dir*.51,.47,y+.69,h,trim,detail,style);
    }else sash(f,u,Math.min(.56,pitch*.31),y+Math.min(.76,story*.25),h,trim,detail,style);
  }
  return true;
}
