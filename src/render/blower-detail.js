import {lathe,rod,ring,box} from '../parts/pieces.js';

// Sal's triple intake opens on the same beat as his idle blip. All distances are in the
// exported part's frame, so a dislodged intake still takes the throttle linkage with it.
function induction(){
  const out=[];
  for(const x of [-.205,0,.205]){
    out.push(
      lathe('iron',[[.078,.229],[.078,.332],[.083,.34],[.084,.23],[.078,.229]],
        'z',[x,0,0],{sides:24,detail:.16}),
      rod('seam',[.079,.079,.013,'z',20],[x,0,.232],{detail:.17}),
      rod('steel',[.074,.074,.004,'z',24],[x,0,.31],{finish:'butterfly',detail:.18}),
      rod('steel',[.008,.008,.167,'x',10],[x,0,.31],{detail:.15}));
    for(const side of [-1,1]){
      out.push(rod('chrome',[.006,.006,.006,'z',6],[x+side*.037,0,.32],{finish:'butterfly'}));
    }
  }
  for(const side of [-1,1]){
    for(const x of [-.206,0,.206]){
      out.push(rod('chrome',[.008,.008,.008,'z',6],[x,.115*side,.343]));
    }
    out.push(
      rod('steel',[.015,.02,.045,'x',10],[.339*side,0,.31]),
      box('iron',[.011,.079,.022],[.355*side,-.026,.31],{cut:.003}),
      rod('chrome',[.009,.009,.014,'x',6],[.359*side,-.057,.31]));
  }
  return out;
}

function pulleys(){
  const out=[];
  for(const x of [-.2,0,.2]){
    const y=x?-.1:-.05,z=x?.411:.431,r=x?.047:.101;
    out.push(
      rod('iron',[r,r,.017,'z',24],[x,y,z]),
      ring('steel',[r*.936,.003,'z',26],[x,y,z+.008]),
      rod('steel',[.017,.017,.025,'z',6],[x,y,z+.006]));
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3,u=x+r*.63*Math.cos(a),v=y+r*.63*Math.sin(a);
      out.push(rod('seam',[r*.15,r*.15,.004,'z',8],[u,v,z+.009]));
      if(!x)out.push(rod('chrome',[.008,.008,.011,'z',6],[u*.59,y+(v-y)*.59,z+.011]));
    }
  }
  return out;
}

export function blowerDetail(part,owner){
  if(owner!=='hellblock'||part.shape[0]?.kind!=='forged')return [];
  if(part.name==='intake')return induction();
  if(part.name==='blower')return pulleys();
  return [];
}
