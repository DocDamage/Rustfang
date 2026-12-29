import {unit} from '../world/grift-kit.js';
import {addBlock} from '../../physics/colliders.js';
const black=0x242d37,steel=0x747b83,red=0xe82633,cream=0xffefd8,yellow=0xffb518;
export function square(p){
  const height=p.colliders.land.surfaceHeightAt;
  const y=height(17,-128),steps=unit(p,17,-128,'TKTS · Duffy Square',-.505);
  for(let i=0;i<27;i++){
    const h=(27-i)*.19;
    steps.paint(0,i*.72-9.5,14.7-i*.14,.75,y-.3,h+.3,i%2?red:0xcc1932);
    steps.paint(0,i*.72-9.15,14.74-i*.14,.06,y+h,.04,0xff7565);
  }
  steps.box(0,0,11,19.5,y,5.14,red,Math.PI,true,true);
  steps.a.boxes.pop();
  for(const k of [-1,1]){
    steps.pipe([k*7.45,y+6,-9.5],[k*5.7,y+1,9.7],.1,steel);
    for(let j=0;j<9;j++)steps.pipe([k*(7.45-.2*j),y+5.1-j*.56,-9.5+j*2.15],
      [k*(7.45-.2*j),y+6.1-j*.56,-9.5+j*2.15],.052,steel);
  }
  const booth=unit(p,22,-137,'Broadway tickets',Math.PI-.51);
  booth.box(0,0,13,2,y,4.4,black);booth.banner('tkts',y+4.2,1,9,1.7,red);
  const tower=unit(p,-112,185,'New Year ball');
  const roof=height(-112,185)+111;
  tower.box(0,0,.58,.58,roof-4,26,steel);
  tower.ball(0,roof+19,0,2.15,0x89efff);
  for(let k=0;k<18;k++){
    const t=k*Math.PI/9;
    tower.ball(Math.cos(t)*2.04,roof+19,Math.sin(t)*2.04,.28,k%2?cream:0x59c8fb);
  }
  // Mapped intersections on Seventh Avenue. Keep the center lanes clear.
  for(const [i,[x,z]] of [[43,-136],[4,-66],[-34,4],[-74,73],[-112,143],[-154,218]].entries()){
    const b=unit(p,x,z,'Seventh Avenue crossing',-.505);
    for(const k of [-1,1]){
      for(let j=-7;j<=7;j++){
        const [u,v]=b.at(j*1.02,k*7.5);
        b.paint(j*1.02,k*7.5,.52,3.4,height(u,v)+.09,.034,cream);
      }
      const [X,Z]=b.at(10*k,-9*k),h=height(X,Z),s=unit(p,X,Z,'West '+(47-i)+' Street',-.505);
      s.box(0,0,.27,.27,h-.5,7.2,steel);
      s.pipe([0,h+6.4,0],[-6*k,h+6.4,0],.103,steel);
      s.box(-5*k,0,.61,.42,h+4.65,1.78,yellow);
      for(let j=0;j<3;j++)s.ball(-5*k,h+6-j*.5,.24,.192,[0xf9262a,0xffb600,0x139452][j]);
      s.banner('W '+(47-i)+' ST',h+4,.24,2.95,.62,0x116449);
    }
  }
  for(let j=0;j<22;j++){
    const z=-112+j*13,x=-.425*z-40;
    const h=height(x,z),b=unit(p,x,z,'Broadway seating',-.41);
    b.box(0,0,1.28,2.75,h-.27,1.02,0x515767);
    b.ball(0,h+.83,0,.73,0x537c43,.64,1.45);
    for(let k=0;k<4;k++)b.ball(.29*Math.sin(k*3),h+1.3,k*.58-.84,.17,k%2?red:yellow);
    if(j%2===0){
      b.pipe([2,h,1],[2,h+.86,1],.1,steel);
      b.pipe([2,h+.86,1],[2,h+.94,1],.83,red,10);
      for(const k of [-1,1]){
        b.paint(2,1+k*1.14,.6,.63,h+.49,.13,red);
        b.paint(2,1+k*1.43,.6,.09,h+.5,.6,red);
      }
    }
  }
  for(const [x,z,yaw] of [[-95,139,-.46],[-19,-76,2.7],[-48,20,-.47],[11,-100,2.6]]){
    const b=unit(p,x,z,'Broadway lunch cart',yaw),h=height(x,z);
    b.box(0,0,2.7,1.3,h,1.27,steel);b.paint(0,0,2.84,1.46,h+1.27,.09,cream);
    b.pipe([0,h+1,0],[0,h+3,0],.052,black);
    for(let i=0;i<12;i++){
      const pt=k=>{const [u,v]=b.at(1.91*Math.cos(k*Math.PI/6),1.91*Math.sin(k*Math.PI/6));return [u,h+2.5,v];};
      b.a.art.push(['panel',[pt(i),pt(i+1),[x,h+3.2,z],[x,h+3.2,z]],i%2?yellow:0x195baa]);
    }
  }
}
export function parks(p){
  const land=p.colliders.land;
  let seed=7021;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<510000;i++){
    const x=rand()*47100-23000,z=rand()*46900-17700;
    if(!(land.cover(x,z)&8))continue;
    let clear=true;
    for(const r of p.nyc.streets.get(Math.floor(x/250)*1000+Math.floor(z/250))??[]){
      for(let j=1;j<r.path.length;j++){
        const [u,v]=r.path[j-1],dx=r.path[j][0]-u,dz=r.path[j][1]-v;
        const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)));
        if(Math.hypot(u+dx*t-x,v+dz*t-z)<r.width/2+2){clear=false;break;}
      }
      if(!clear)break;
    }
    if(!clear)continue;
    const h=6+rand()*10,y=land.surfaceHeightAt(x,z);
    const shape=addBlock(p.colliders,{x,z,hx:.33,hz:.33,y0:y-.3,y1:y+h*.68});
    p.trees.push({x,y,z,h,w:h*.37,kind:'broadleaf',evergreen:true,shape});
  }
}
export function streetLife(p){
  const land=p.colliders.land;
  // Curbside taxi ranks, steam vents, pedestrian fencing and theater kiosks.
  for(const [x,z,yaw] of [[-12,-53,-.51],[-5,-63,-.51],[20,-83,-.51],[-80,68,-.51],
    [-110,127,-.51],[612,646,1.05],[624,652,1.05],[-673,763,1.05]]){
    const b=unit(p,x,z,'Yellow cab',yaw),y=land.heightAt(x,z),body=0xffb315;
    b.box(0,0,1.94,4.88,y+.32,.76,body);
    b.box(0,-.19,1.75,2.63,y+1,.71,0x344557);
    b.paint(0,-.18,1.83,2.74,y+1.69,.1,body);
    b.paint(0,0,.95,.43,y+1.79,.31,cream);
    for(const k of [-1,1]){
      b.paint(.9*k,-.14,.09,.1,y+1,.72,black);
      b.paint(k*.63,2.45,.48,.07,y+.81,.19,cream);
      b.paint(k*.63,-2.45,.48,.07,y+.77,.22,red);
      b.pipe([k*.96,y+.8,.2],[k*.99,y+.8,.2],.25,black,10);
      for(const v of [-1.58,1.58]){
        b.pipe([k*.74,y+.38,v],[k*1.02,y+.38,v],.38,black,12);
        b.pipe([k*1.02,y+.38,v],[k*1.05,y+.38,v],.23,steel,10);
      }
    }
  }
  for(const [x,z] of [[-18,17],[-64,23],[12,-54],[-113,172],[-93,159],[-76,113]]){
    const y=land.heightAt(x,z),b=unit(p,x,z,'Theater kiosk',-.48);
    b.box(0,0,2.85,1.66,y-.24,2.7,0x244e50);
    b.paint(0,0,3.11,1.95,y+2.46,.27,cream);
    b.banner(z>100?'NEWS':'TICKETS',y+2.94,.66,3,.63,red);
    for(let j=0;j<6;j++)for(let i=0;i<3;i++)
      b.paint(-1.11+j*.45,.88,.39,.1,y+.48+i*.59,.5,[red,cream,0x42aabb,yellow][(i+j)%4]);
  }
  for(const [x,z] of [[-77,45],[-27,-56],[-33,-40],[7,-147],[-132,153]]){
    const y=land.heightAt(x,z),b=unit(p,x,z,'Steam stack',-.51);
    b.box(0,0,1.1,1.1,y-.22,.56,steel);
    for(let j=0;j<11;j++)b.pipe([0,y+.32+j*.38,0],[0,y+.71+j*.38,0],.45,j%2?cream:0xff5f1d,12);
    b.hit(0,0,.9,.9,y,4.5);
  }
}
