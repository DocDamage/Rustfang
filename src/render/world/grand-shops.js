// Grand at Poplar. Keep the recesses in the merged CT row and divide only the long uninterrupted edges.
// Storefront proportions from the Preservation Trust views of 248–250 and 254 Grand.
import { elevation } from './stonework.js';

const iron=0x30323b,stone=0xdcc7a4,black=0x202638;
const clay=[0xa95e42,0x905342,0xc2916b,0x924538,0xbf8a69,0xba7455];
const cloth=[0x295266,0x763447,0x315750,0x424866,0x90392d,0x454751];

function sash(f,u,y,h,r,trim,seed,detail){
  const {rect,box}=f;
  rect(u-r-.07,u+r+.07,y-.04,h+.06,.053,trim);
  rect(u-r,u+r,y,h,.074,black);
  rect(u-r+.06,u+r-.06,y+.065,h-.07,.093,[0x51707d,0x43566a,0x775d4b,0x4c636e][seed%4]);
  if(!detail)return;
  const mid=(y+h)*.5;
  rect(u-r+.05,u+r-.05,mid,h-.07,.105,seed%3?0x304154:0x787777);
  rect(u-r,u+r,mid-.036,mid+.036,.13,trim);
  if(seed%3===0)rect(u-.027,u+.027,mid,h,.128,trim);
  box(u,r+.14,y-.14,y,.211,stone);
  box(u,r+.12,h+.04,h+.18,.146,trim);
}
function canopy(q,f,u,r,y,seed){
  const {at,rect}=f,col=cloth[seed%6];
  const n=Math.round(r*3);
  for(let i=0;i<n;i++){
    const a=u-r+2*r*i/n,b=u-r+2*r*(i+1)/n;
    const c=seed%4===2&&i%2?0xe4cba7:col;
    q.quad([at(a,y,1.18),at(b,y,1.18),at(b,y+.58,.16),at(a,y+.58,.16)],c);
    rect(a,b,y-.167,y+.004,1.18,c);
    rect(a,b,y-.192,y-.159,1.183,stone);
  }
  for(const m of [u-r,u+r]){
    const v=at(m,y,.16);
    q.quad([v,at(m,y,1.18),at(m,y+.58,.16),v],col);
  }
}
function shop(q,f,u,r,y,h,seed,detail){
  const {rect,box,at}=f;
  const start=u-r+.21,end=u+r-.21,top=y+Math.min(3.11,(h-y)*.8);
  const trim=seed%3===0?0x476060:iron;
  // Dark stepped surround, plate glass display bays, bulkheads, door and divided transom.
  rect(start,end,y-.18,top,.036,black);
  const n=Math.max(2,Math.round((end-start)/1.49)),bay=(end-start)/n;
  const entrance=seed%2?1:n-1;
  for(let j=0;j<n;j++){
    const a=start+bay*j+.046,b=a+bay-.092,isDoor=j===entrance,low=y+(isDoor?.17:.48);
    const c=seed%3===0?0x446479:0x385064;
    rect(a,b,low,top-.62,.071,isDoor?0x283042:c);
    if(!detail)continue;
    const y1=low+.46,y2=top-.68;
    q.quad([at(a,y1,.081),at(b,y1+.27,.081),at(b,y2,.081),at(a,y2,.081)],0x536f7b);
    q.quad([at(a,y1+.16,.091),at(a+.14,y1+.2,.091),at(b,y2,.091),at(b-.14,y2,.091)],0x769299);
    rect(a,b,top-.56,top-.09,.08,j%3===2?0xc49b6c:0x597586);
    if(isDoor){
      box(a+.13,.024,y+.85,y+1.34,.172,stone);
      box((a+b)/2,bay*.49,y+.03,y+.18,.102,trim);
    }else{
      box((a+b)/2,bay*.49,y-.08,y+.39,.136,trim);
      box((a+b)/2,bay*.5,y+.39,y+.48,.205,stone);
    }
    box(a-.046,.042,y+.04,top,.127,trim);
  }
  box(u,r-.09,top-.074,top+.08,.192,trim);
  box(u,r-.063,top+.08,h-.085,.165,seed%2?stone:trim);
  box(u,r,h-.1,h+.045,.303,stone);
  if(detail&&seed%5!==0)canopy(q,f,u,r-.25,top-.54,seed);
  for(const x of [u-r+.105,u+r-.105]){
    box(x,.109,y-.17,h,.19,seed%2?stone:clay[seed%6]);
    if(detail)box(x,.129,y-.17,y+.52,.234,iron);
  }
}
export function grandWall(q,a,b,s,hi,normal,detail){
  const nw=s.id===1162467,sw=s.id===1214840,se=s.id===1209681;
  if(!nw&&!sw&&!se)return false;
  const f=elevation(q,a,b,normal),{rect,box,l}=f,r=l/2,y=s.base;
  const [x,,z]=f.at(0,y),[u,,v]=f.at(0,y,1);
  const front=nw?v-z>.8&&z> -36:v-z<-.8&&z< -6;
  const turn=nw?u-x>.82&&x>1473:sw?u-x>.82&&x>1478:u-x<-.82&&x<1499;
  const shops=front||turn&&z<4;
  const count=shops?Math.max(1,Math.round(l/(front?8.34:10.4))):1;
  for(let i=0;i<count;i++){
    const half=r/count,mid=-r+(i+.5)*half*2;
    const seed=Math.floor(x)+i+Math.floor(z)+s.id;
    const brick=se?0xc0ae92:shops?clay[seed%6]:0x925640;
    const sill=y+3.73;
    rect(mid-half,mid+half,y-.68,hi,0,brick);
    if(l<1.2)continue;
    if(shops&&half>1.55)shop(q,f,mid,half,y,sill,seed,detail);
    else{
      rect(mid-half,mid+half,y-.27,y+.64,.041,0x625250);
      if(detail&&l>5&&turn){
        const m=mid-half+1.53;
        box(m,.62,y-.1,y+2.36,.092,iron);
        rect(m-.51,m+.51,y+.17,y+2.27,.122,0x58463e);
        box(m,.74,y+2.33,y+2.53,.27,stone);
      }
    }
    const floors=nw?2:sw?1:0;
    const n=Math.max(1,Math.round(2*half/(front?2.14:2.76)));
    if(half>1)for(let k=0;k<floors;k++){
      const level=(hi-.86-sill)/floors,low=sill+k*level+.53;
      const high=Math.min(low+2.17,sill+(k+1)*level-.4);
      for(let j=0;j<n;j++){
        const center=mid-half+(j+.5)*2*half/n;
        sash(f,center,low,high,Math.min(.633,half/n*.63),seed%2?stone:0x81503b,seed+j+k,detail);
      }
    }
    const cap=seed%2?0x64605a:0xd3b88e;
    box(mid,half,hi-.46,hi-.18,.167,cap);
    box(mid,half,hi-.19,hi+.06,.36,iron);
    if(detail&&shops){
      const teeth=Math.ceil(half*2/.63);
      for(let j=0;j<teeth;j++)box(mid-half+(j+.5)*2*half/teeth,.102,hi-.58,hi-.29,.258,cap);
      for(const side of [-1,1])box(mid+side*(half-.12),.119,sill+.054,hi-.4,.124,brick);
    }
  }
  return true;
}
