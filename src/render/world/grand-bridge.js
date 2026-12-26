// Grand Avenue over the Quinnipiac after the 2022 reopening. The game keeps the span closed to boats.
// Local coordinates are metres along the street from the pivot, across it to the north, and world elevation.
import { GRAND_SWING, GRAND_ROAD } from '../../stages/elm-city/bridges.js';
import { bridgePoint, deckGrade } from '../../stages/elm-city/bridge-structures.js';

const steel=0x76b697,edge=0xb5deba,shadow=0x385c55,iron=0x30383b,rail=0x9caeae;
const sides=[-1,1],pin=GRAND_SWING/2,curb=GRAND_ROAD/2,web=curb+.54,bay=GRAND_SWING/13;

export function grandBridge(q,{b,sections},beam){
  const end=b.length/2,grade=s=>deckGrade(b,s+end);
  const p=(s,t,h)=>bridgePoint(b,s+end,t,h);
  const bar=(a,c,w,color)=>beam(q,p(...a),p(...c),w,color);
  const face=(a,b,c,d,color)=>q.quad([a,b,c,d].map(v=>p(...v)),color);
  function slab(a,b,t,u,h,k,color){
    const ring=y=>[[a,t,y],[b,t,y],[b,u,y],[a,u,y]],lo=ring(h),hi=ring(k);
    face(...hi,color);
    face(...lo.slice().reverse(),color);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      face(lo[i],lo[j],hi[j],hi[i],color);
    }
  }
  const ops={bar,face,slab,grade,end};
  roadway(ops,sections);
  swing(ops);
  controlHouse(ops);
  river(ops);
  return q.build();
}

function roadway({bar,face,slab,grade,end},sections){
  const widths=[sections[0].left,sections[0].right];
  const cuts=[-end,-pin,pin,end];
  for(let i=-16;i<=16;i++)if(Math.abs(i)!==8)cuts.push(i*4);
  cuts.sort((a,b)=>a-b);
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],b=cuts[i],y=grade(a),z=grade(b),fixed=Math.abs((a+b)/2)>pin;
    const strip=(t,u,h,k,color)=>face([a,t,y+h],[b,t,z+h],[b,u,z+k],[a,u,y+k],color);
    const run=(t,h,w,color)=>bar([a,t,y+h],[b,t,z+h],w,color);
    strip(widths[0],widths[1],.055,.055,fixed?0x646464:0x948577);
    strip(widths[1],widths[0],-.44,-.44,0x384345);
    for(const side of sides){
      const outer=widths[side>0?1:0],t=side*curb;
      strip(.065*side,.19*side,.082,.082,0xffc638);
      strip(3.63*side,3.78*side,.082,.082,0xfffbdb);
      strip(t-.24*side,t,.066,.066,0x494944);
      strip(t,t,.05,.24,0x939086);
      strip(t,outer,.24,.24,fixed?0xc5bfb3:0x9ca3a2);
      strip(outer,outer,.24,-.44,0xbcb7a9);
      strip(outer-side*.32,outer-side*.32,-.44,-1.3,steel);
      run(outer-side*.32,-1.29,.21,shadow);
      run(t+side*.09,.74,.18,rail);
      run(t+side*.09,.5,.1,iron);
      run(outer,1.38,.095,rail);
      run(outer,.41,.065,shadow);
      if(b-a<1)continue;
      for(let j=0;j<2;j++){
        const s=a+(b-a)*j/2,v=grade(s);
        bar([s,t+side*.14,v+.21],[s,t+side*.14,v+.81],.14,iron);
        bar([s,outer,v-1.28],[s,outer,v+1.41],.09,rail);
      }
      // Narrow balusters are single steel ribbons between the cap and foot rails.
      for(let j=1;j<20;j++){
        const t=j/20,s=a+(b-a)*t,h=y+(z-y)*t;
        if(j!==10)face([s,outer,h+.41],[s+.045,outer,h+.41],[s+.045,outer,h+1.4],[s,outer,h+1.4],rail);
      }
    }
  }
  for(const dir of sides){
    const s=pin*dir;
    slab(s-.13,s+.13,-curb,curb,grade(s)+.06,grade(s)+.1,iron);
    for(const side of sides){
      const x=s+dir*.85,t=side*web,y=grade(x);
      bar([x,t,y+.24],[x,t,y+4.2],.104,iron);
      bar([x,t,y+.24],[x,t,y+.68],.26,iron);
      slab(x-.19,x+.19,t-.19,t+.19,y+3.95,y+4.45,0xffecb4);
      slab(x-.24,x+.24,t-.24,t+.24,y+4.45,y+4.56,iron);
      bar([x,t,y+4.55],[x,t,y+4.77],.11,iron);
    }
  }
}

// Paired Pratt trusses with intersecting counters, a raised central panel and laced portals.
function swing({bar,face,grade}){
  const top=[0,6.82,6.91,7.33,8.2,9.41,10.52].map(y=>y+grade(0));
  const base=grade(0)+5.6;
  for(const dir of sides){
    const station=i=>dir*(pin-i*bay);
    for(let i=0;i<=6;i++){
      const x=station(i),u=station(i+1),low=grade(x),h=top[i];
      bar([x,-8.36,low-.75],[x,8.36,low-.75],.39,shadow);
      if(i>0){
        bar([x,-web,h],[x,web,h],.2,steel);
        bar([x,-web,h-.42],[x,web,h-.42],.12,shadow);
        for(let n=0;n<28;n++){
          const t=(n/14-1)*web;
          bar([x,t,h-(n%2)*.42],[x,t+web/14,h-((n+1)%2)*.42],.058,edge);
        }
        if(i<6)for(const side of sides){
          bar([x,side*web,h],[u,-side*web,top[i+1]],.078,steel);
        }
      }
      for(const side of sides){
        const t=side*web;
        if(i===0){
          bar([x,t,low+.2],[u,t,top[1]],.49,steel);
          bar([x,t-.22*side,low+.2],[u,t-.22*side,top[1]],.086,edge);
          continue;
        }
        for(const k of sides)bar([x+k*.18,t,low],[x+k*.18,t,h],.155,steel);
        const pitch=(h-low)/20;
        for(let n=0;n<20;n++){
          const a=x+(n%2?.18:-.18),b=2*x-a;
          bar([a,t,low+n*pitch],[b,t,low+(n+1)*pitch],.083,edge);
        }
        if(i===6)continue;
        bar([x,t,h],[u,t,top[i+1]],.35,steel);
        bar([x,t,h+.16],[u,t,top[i+1]+.16],.085,edge);
        bar([x,t,low+.3],[u,t,top[i+1]],i>3?.325:.135,steel);
        if(i<4)bar([x,t,h],[u,t,grade(u)+.3],.11,shadow);
      }
    }
    const x=station(1),h=top[1],bottom=h-1.28;
    bar([x,-web,bottom],[x,web,bottom],.22,steel);
    for(const side of sides){
      const t=side*web;
      bar([x,t,bottom],[station(6),t,base],.12,shadow);
      face([x,t,bottom],[x,t-side*1.04,bottom],[x,t-side*.42,bottom-.26],[x,t,bottom-1.04],steel);
    }
    for(let j=0;j<22;j++){
      const a=(j/11-1)*web,b=a+web/11;
      bar([x,a,bottom],[x,b,h],.069,steel);
      bar([x,b,bottom],[x,a,h],.069,edge);
    }
    const plaque=x+dir*.17;
    face([plaque,-.74,bottom],[plaque,.74,bottom],[plaque,.74,h],[plaque,-.74,h],0x554636);
    bar([plaque,-.74,bottom],[plaque,.74,bottom],.066,0xd9ad69);
    bar([plaque,-.74,h],[plaque,.74,h],.066,0xd9ad69);
    bar([plaque,0,bottom+.48],[plaque,0,bottom+.76],.19,0xd2a45e);
    bar([-bay/2,dir*web,top[6]],[bay/2,dir*web,top[6]],.37,steel);
    bar([-bay/2,dir*web,grade(bay/2)+.4],[bay/2,dir*web,top[6]],.3,steel);
  }
}

function controlHouse({slab,bar,grade,face}){
  const h=grade(0)+5.8,trim=0xf8e1bd;
  slab(-bay/2,bay/2,-web,web,h-.4,h,steel);
  slab(-2.2,2.2,-2.35,2.35,h,h+.82,0x963e34);
  slab(-2.22,2.22,-2.37,2.37,h+.76,h+.89,trim);
  slab(-2.2,2.2,-2.35,2.35,h+.89,h+2.44,0x405662);
  slab(-2.45,2.45,-2.6,2.6,h+2.44,h+2.63,trim);
  for(const side of sides){
    const t=side*2.37,x=side*2.22;
    bar([-2.22,t,h+2.07],[2.22,t,h+2.07],.065,trim);
    bar([x,-2.37,h+2.07],[x,2.37,h+2.07],.065,trim);
    for(let i=-3;i<=3;i++){
      bar([i*.74,t,h+.84],[i*.74,t,h+2.45],.085,trim);
      bar([x,i*.79,h+.84],[x,i*.79,h+2.45],.085,trim);
    }
    const cap=h+2.63,peak=h+3.68;
    face([-2.5,side*2.66,cap],[2.5,side*2.66,cap],[.21,side*.32,peak],[-.21,side*.32,peak],0x51545a);
    face([side*2.5,-2.66,cap],[side*2.5,2.66,cap],[side*.21,.32,peak],[side*.21,-.32,peak],0x393f49);
    bar([-bay/2,side*5.21,h+1],[bay/2,side*5.21,h+1],.082,iron);
    for(let i=-3;i<=3;i++)bar([i*.78,side*5.21,h],[i*.78,side*5.21,h+1],.061,iron);
  }
  slab(-.21,.21,-.32,.32,h+3.6,h+3.75,iron);
}

function river({slab,bar,grade,face}){
  // Timber guide walls and their pointed noses follow the 2023 orthophoto on each side of the pivot.
  for(const dir of sides){
    const x=dir*pin,y=grade(x);
    slab(x-1.3,x+1.3,-7.6,7.6,-1,y-1.34,0x887869);
    slab(x-1.46,x+1.46,-7.9,7.9,y-1.56,y-1.18,0xb9ada1);
    for(const side of sides){
      const u=dir*4.45,t=side*32;
      for(let k=.22;k<1.85;k+=.52){
        bar([u,0,k],[u,t,k],.32,0x5a483c);
        bar([u,t,k],[0,t+side*4,k],.32,0x463d38);
      }
      for(let k=1;k<=16;k++)bar([u,side*k*2,-1],[u,side*k*2,1.86],.36,iron);
    }
    bar([0,36*dir,-1],[0,36*dir,2.36],.54,iron);
    bar([0,36*dir,2.36],[0,36*dir,2.7],.4,0xdb4933);
    for(let k=8;k<=32;k+=4)bar([-4.45,k*dir,1.66],[4.45,k*dir,1.66],.16,iron);
  }
  const y=grade(0);
  for(let i=0;i<24;i++){
    const point=(k,r,h)=>[Math.cos(k*Math.PI/12)*r,Math.sin(k*Math.PI/12)*r,h];
    for(const [r,a,b,color] of [[4,-1,2.6,0x817064],[4.25,2.6,3,iron],[3.92,3,y-1.2,shadow],[4.3,y-1.2,y-.4,steel]]){
      face(point(i,r,a),point(i+1,r,a),point(i+1,r,b),point(i,r,b),color);
    }
    if(i%2===0)bar(point(i,4,3),point(i,4,y-1.2),.27,iron);
  }
}
