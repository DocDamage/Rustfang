import { framed } from '../arena/boxes.js';
const VOLUMES=[0x74402e,0x906a4c,0xd7a76e,0x475447,0x73634b,0x702f27,0xe0c08b,0xa4885e,0x343a3b];
export function bookTower(q,w,detail){
  const at=framed(w),pitch=(w.y1-w.y0)/6;
  for(const side of [-1,1])for(const long of [true,false]){
    const half=long?w.hx:w.hz;
    const p=(x,y,d)=>long?at(x*side,y,side*(w.hz+d)):at(side*(w.hx+d),y,-x*side);
    const strip=(l,r,lo,hi,d,hex)=>q.quad([p(l,lo,d),p(r,lo,d),p(r,hi,d),p(l,hi,d)],hex);
    strip(-half,half,w.y0,w.y1,0,0x241e1b);
    const bays=long?7:4;
    for(let level=0;level<6;level++){
      const low=w.y0+pitch*level;
      strip(-half,half,low+.03,low+.25,.04,0x5c4738);
      strip(-half,half,low+.26,low+.31,.04,0xf6d391);
      if(!detail)continue;
      for(let row=0;row<5;row++){
        const index=level*5+row,y=low+.36+(pitch-.4)*row/5;
        const slots=bays*11;
        for(let v=0;v<slots;v++){
          const hash=Math.imul(index*2281+v*1949+1,1209377)>>>0;
          const l=half*(v*2/slots-1),r=l+2*half/slots;
          strip(l,r-.015,y,y+.26+.1*((hash>>>9)%7)/7,.012,VOLUMES[(hash>>>14)%VOLUMES.length]);
        }
        strip(-half,half,y-.027,y,.026,0xb48e62);
      }
    }
    for(let i=0;i<=bays;i++){
      const x=half*(2*i/bays-1);
      strip(x-.047,x+.047,w.y0,w.y1,.061,0x242729);
      if(!i)continue;
      strip(x-.2,x-.169,w.y0,w.y1,.05,0x88a2a1);
      strip(x-.31,x-.238,w.y0,w.y1,.05,0x514e43);
    }
  }
  q.quad([at(-w.hx,w.y1,-w.hz),at(-w.hx,w.y1,w.hz),at(w.hx,w.y1,w.hz),at(w.hx,w.y1,-w.hz)],0x363132);
}
export function exhibitionStairRails(q,h){
  const {sv,sw,start,edge}=h.stairs,at=framed(h.frame);
  for(const side of [-1,1])for(const sign of [-1,1]){
    const p=(t,y,d=0)=>at(side*(start+(edge-start)*t+d),h.floor+(h.deck-h.floor)*t+y,sv+sw*sign);
    for(let i=0;i<=6;i++){
      const a=i/6;
      q.quad([p(a,0,-.022),p(a,0,.022),p(a,1,.022),p(a,1,-.022)],0x39332c);
    }
    for(const y of [.24,.96])q.quad([p(0,y),p(1,y),p(1,y+.054),p(0,y+.054)],0x39332c);
  }
}
