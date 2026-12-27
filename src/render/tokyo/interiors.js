import {remains} from './fracture.js';
// Local metres relative to each shop's central aisle. Walls and counters
// use the same dimensions as collision even on a sloped street.
export function shop(q,o,detail,trim){
  const {cx,cz,sin,cos,y,w,d,opening,walls,stock}=o.room;
  const at=(u,h,v)=>[cx+cos*u+sin*v,h,cz-sin*u+cos*v];
  function block(u,v,X,Z,a,b,c,m=0){
    const pts=h=>[at(u-X,h,v-Z),at(u+X,h,v-Z),at(u+X,h,v+Z),at(u-X,h,v+Z)];
    const lower=pts(a),upper=pts(b);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;q.face([lower[i],upper[i],upper[j],lower[j]],c,m);
    }
    q.face(upper.reverse(),c,m);q.face(lower,c,m);
  }
  for(const panel of walls){
    if(panel.ruin?.down)continue;
    if(panel.cut){remains(q,panel);continue;}
    const s=panel.shapes[0];
    const u=(s.cx-cx)*cos-(s.cz-cz)*sin,v=(s.cx-cx)*sin+(s.cz-cz)*cos;
    block(u,v,s.hx,s.hz,s.minY,y,panel.ruin?.stage?0x41343d:0x86766b);
    if(detail){
      block(u,v,s.hx+.012,s.hz+.012,y-3.3,y-3.13,trim,1);
      block(u,v,s.hx+.02,s.hz+.02,y-3.95,y-3.32,0x39344a);
    }
  }
  q.face([at(-w/2,y,-d/2),at(w/2,y,-d/2),at(w/2,y,d/2),at(-w/2,y,d/2)],0x3d3643);
  if(!detail)return;
  for(const s of [-1,1]){
    block(0,s*(d/2+.24),w/2+.15,.5,y-.18,y+.44,0x222235);
    block(0,s*(d/2+.76),opening/2,.036,y-.07,y+.27,trim,1);
    for(let v=-d/2+2;v<d/2;v+=3.7){
      block(s*w*.25,v,1.5,.24,y-.19,y,0x222732);
      block(s*w*.25,v,1.32,.16,y-.22,y-.2,0xffde9c,1);
    }
  }
  for(const item of stock){
    if(item.ruin?.down)continue;
    if(item.cut){remains(q,item);continue;}
    const {u,hz,style,top}=item;
    if(style==='freight'){
      for(let v=1-hz;v<hz-.7;v+=1.9){
        block(u,v,.68,.9,o.base,top,0xb3794d);
        for(const s of [-1,1])block(u,v+s*.63,.69,.04,o.base,top+.02,0x443646);
      }
    }else if(style==='counter'){
      block(u,0,.61,hz,o.base,top,0x844332);
      block(u,0,.7,hz,top-.18,top+.03,0xe4ba75);
      for(let v=1-hz;v<hz-.46;v+=2.2){
        block(u,v,.2,.39,top,top+.49,0x272940);
        block(u-.21,v,.02,.34,top+.1,top+.43,0x45c4d2,1);
        block(u,v,.28,.28,y-.8,y,0xd44b31,1);
      }
    }else{
      block(u-.48,0,.2,hz,o.base,top,0x273445);
      for(let i=0;i<5;i++){
        const h=top-i*.57;
        block(u,0,.68,hz,h-.1,h,0xe7bb96);
        if(i)for(let v=.36-hz;v<hz-.28;v+=.65)
          block(u+.26,v,.28,.28,h,h+.31,[0xbd3848,0x48b9bd,0xd49b3b,0xe7ded2][(i+Math.floor(v*3))&3]);
      }
    }
  }
}
