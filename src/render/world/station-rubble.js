import {mineralDust} from '../../effects/mineral-dust.js';
import {Color,Sprite,SpriteMaterial,IcosahedronGeometry,Mesh,MeshLambertMaterial} from 'three';
import {fracture} from '../ruin/fracture.js';

const tint=new Color();
export function remains(q,p,covered){
  const {x,y,z,w,b,d}=p;
  const seed=parseInt(p.id,10)+1;
  const rand=j=>Math.sin(seed*71.47+j*11.67)**2;
  const face=(points,c,s)=>q.face(points,tint.setHex(c).multiplyScalar(s).getHex());
  const slab=p.kind==='slab',wall=p.kind==='box'&&b>2.9&&w<.2;
  const roof=covered&&y>6.8&&b<.25;
  const height=slab?-.06:p.floor?y+b:0;
  if(wall||roof){
    const u=wall?Math.sign(x)*.6:0;
    q.box(x+u,y+(roof?.62:0),z,w*2+.18,b*2+.15,d*2+.05,0x302927);
    if(wall){
      for(let j=0;j<13;j++){
        const X=x+.49*Math.sign(x),Z=z+d*(rand(3*j)-.5)*1.8;
        fracture(face,X,y-b+rand(5*j)*b*1.75,Z,.34+rand(j)*.27,.48+rand(j+1),
          .32+rand(j+9)*.62,0,[0x534a45,0x61544c,0x393438][j%3],seed+j);
      }
    }
    for(let j=0;j<5;j++){
      const X=x+(rand(j)-.5)*w*1.7,Y=y+(rand(j+8)-.5)*b*1.75;
      const a=wall?[x,Y,z-d]:[X,y,z-d];
      const m=wall?[x-u*rand(j),Y-.7*rand(j+2),z]:[X,y-.65*rand(j+2),z];
      q.beam(a,m,.035,0x81523c);
      q.beam(m,[m[0]+.17,m[1]-.16,z+d*rand(j+4)],.031,0x614032);
    }
  }
  if(p.floor){
    const base=slab?-1.32:y-b-.09;
    q.box(x,base,z,w*2,.13,d*2,0x322b27);
    if(d<.08)return;
    // Fractured floor edges, with discontinuous reinforcement inside the gap.
    for(let j=0;j<8;j++){
      const X=x+w*(rand(j)-.5)*1.7,Z=z+d*(rand(j+8)-.5)*1.8;
      fracture(face,X,base,Z,w*(.16+.26*rand(j+6)),(height-base)*(.48+.65*rand(j+5)),
        d*(.18+.3*rand(j+9)),j*1.8,j%2?0x675a51:0x897b6b,seed+j);
    }
    for(let j=-1;j<=1;j++){
      const X=x+w*j*.54;
      q.beam([X,height-.16,z-d],[X+.12,height-.36,z+.2*d],.037,0x503732);
    }
  }else if(p.kind==='box'&&b>1&&w<.5&&d<.5){
    // A sheared column leaves the foot plate and splayed reinforcing bars.
    q.box(x,.075,z,w*2+.21,.15,d*2+.21,0x403831);
    for(const n of [-1,1])for(const k of [-1,1]){
      q.beam([x+n*w,.1,z+k*d],[x+n*(w+.18),.35+.7*rand(k+2*n),z+k*d*1.3],.035,0x6c4537);
    }
  }else if(p.kind==='beam'&&seed%5)return;
  const count=p.floor?6:2;
  for(let j=0;j<count;j++){
    const size=.055+.26*rand(j+4);
    fracture(face,x+(rand(j)-.5)*Math.min(4,w*2+2),height,z+(rand(j+2)-.5)*Math.min(4,d*2+2),
      size,size*(.3+rand(j+3)),size*.62,seed+j,seed%4?0x776b5e:0x403e39,seed+j);
  }
}

export function impactPool(root){
  const cloud=[],chips=[],rock=new IcosahedronGeometry(1),map=mineralDust();
  let clouds=0,rocks=0;
  function impact(shot,pose){
    // Keep fragments in world space when the player drives past the blast.
    const {x,y,z,life,max}=shot,t=max-life;
    const [X,Y,Z,yaw]=shot.origin??pose,c=Math.cos(yaw),s=Math.sin(yaw);
    const px=X+x*c+z*s,pz=Z+z*c-x*s;
    for(let j=0;j<18;j++){
      const u=t-(j%6)*.043;
      if(u<0)continue;
      if(!cloud[clouds]){
        const o=new Sprite(new SpriteMaterial({map,depthWrite:false,transparent:true,color:j%3?0xc6ac8c:0x756a5e}));
        cloud.push(o);root.add(o);
      }
      const o=cloud[clouds++],a=j*2.4,d=(1-Math.exp(-u*2.1))*(2+j%5);
      o.visible=true;o.position.set(px+Math.sin(a)*d,Y+.42+(j%4)*.37+u*(.42+j%3*.42),pz+Math.cos(a)*d);
      o.material.opacity=.85*Math.min(1,u*12)*Math.pow(life/max,1.6);
      o.material.rotation=a+u*.25;
      o.scale.setScalar((2.1+j%4*.66)+Math.sqrt(u)*4.8);
    }
    for(let j=0;j<34;j++){
      if(!chips[rocks]){
        const o=new Mesh(rock,new MeshLambertMaterial({color:[0x655448,0x968674,0x38322e,0x787776][j%4]}));
        chips.push(o);root.add(o);
      }
      const o=chips[rocks++],a=j*2.399,v=2+j%8;
      const up=1.8+j%7,fall=(up+Math.sqrt(up*up+40*y))/20;
      const f=Math.min(t,fall),u=Math.max(0,t-fall),d=v*(f+.15*(1-Math.exp(-u*4)));
      const H=t<fall?y+up*f-10*f*f:Math.max(0,u*(20*fall-up)*.22-u*u*10);
      const size=(.07+j%5*.048)*Math.min(1,life*4);
      o.visible=true;o.position.set(px+Math.sin(a)*d,Y+H+size*.36,pz+Math.cos(a)*d);
      o.scale.set(size*1.4,size*.46,size);o.rotation.set(f*7+a,a+f*3,f*8);
    }
  }
  return (shots,pose)=>{
    clouds=rocks=0;
    for(const shot of shots)if(shot.burst)impact(shot,pose);
    for(let i=clouds;i<cloud.length;i++)cloud[i].visible=false;
    for(let i=rocks;i<chips.length;i++)chips[i].visible=false;
  };
}
