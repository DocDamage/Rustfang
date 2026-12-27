import {unit,ink,gold,milk,red,cyan,tau} from './grift-kit.js';
import {addBlock,moveCabin} from '../../physics/colliders.js';

export const thrills=['drop','ship','swing','scrambler','windmill','saucer'];
export function thrill(p,x,z,type,c){
  const b=unit(p,x,z,type);
  const h={drop:91,ship:43,swing:55,scrambler:9,windmill:39,saucer:29}[type];
  b.a.thrill={type,c,h,pods:[]};
  if(type==='ship'||type==='windmill'){
    for(const k of [-1,1])for(const s of [-1,1]){
      b.box(21*k,10*s,5,6,0,3,ink);
      b.pipe([21*k,2,10*s],[0,h,9*s],1.4,c);
      for(let i=1;i<8;i++)b.hit(21*k*(1-i/8),10*s,4,3,h*(i-.5)/8,h/8);
    }
    b.box(0,0,4,22,h-2,4,gold);b.ball(0,h,12,4,c);
  }else{
    b.box(0,0,5,5,0,h,ink);
    for(const s of [-1,1])for(const k of [-1,1]){
      b.pipe([s*3,0,k*3],[s*3,h,k*3],.66,c);
      for(let i=0;i<h-8;i+=8)b.pipe([s*3,i,k*3],[-s*3,i+8,k*3],.28,milk);
    }
    b.pipe([0,h,0],[0,h+2,0],7,c,16);b.ball(0,h+4,0,3,gold);
    if(type==='drop')for(let r=10;r<h;r+=15)b.paint(0,0,7,7,r,.6,gold);
  }
  const count={drop:8,ship:7,swing:16,scrambler:12,windmill:6,saucer:12}[type];
  for(let i=0;i<count;i++){
    const s=addBlock(p.colliders,{x,z,y0:0,y1:4,hx:2,hz:type==='ship'?5:2});
    b.a.collision.push(s);b.a.thrill.pods.push(s);
  }
  (p.thrills??=[]).push(b.a);
}
export function animateThrills(p,time){
  for(const a of p.thrills){
    if(a.ruin?.down)continue;
    const {type,h,pods}=a.thrill;
    pods.forEach((s,i)=>{
      const t=i*tau/pods.length;
      let x=0,y=h,z=0,yaw=0;
      if(type==='ship'){
        const angle=1.18*Math.sin(time*.59),u=(i-3)*4.1,v=34-u*u*.02;
        x=u*Math.cos(angle)+v*Math.sin(angle);y=h+u*Math.sin(angle)-v*Math.cos(angle);
      }else if(type==='windmill'){
        const r=t+time*.56;x=30*Math.cos(r);y=h+30*Math.sin(r);
      }else if(type==='scrambler'){
        const r=Math.floor(i/3)*tau/4+time*.6,f=t*4-time*1.55;
        x=18*Math.cos(r)+7*Math.cos(f);z=18*Math.sin(r)+7*Math.sin(f);y=5+Math.sin(f);
      }else{
        const r=t+time*(type==='drop'?.14:.68);yaw=-r;
        let radius=7;
        if(type==='drop'){
          const k=time%17;
          y=4+78*(k<11?.5-.5*Math.cos(Math.PI*k/11):k<13?1:k<16?.5+.5*Math.cos(Math.PI*(k-13)/3):0);
        }else if(type==='swing'){
          const angle=.65+.4*Math.sin(time*.32);
          radius=16+37*Math.sin(angle);y=h-37*Math.cos(angle);
        }else{
          radius=23;y=16+10*Math.sin(r+time*.32);
        }
        x=radius*Math.cos(r);z=radius*Math.sin(r);
      }
      moveCabin(p.colliders,s,a.x+x,y,a.z+z,yaw);
    });
  }
}
