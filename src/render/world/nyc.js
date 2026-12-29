import {breachedFace} from '../ruin/breach.js';
import {nearPlatform} from '../../stages/nyc/rail-combat.js';
import {firefight} from './rail-damage.js';
import {platform,stationHall} from './nyc-stations.js';
import {streetProp,storefront} from './nyc-streets.js';
import {BufferGeometry,Float32BufferAttribute,CanvasTexture,MeshBasicMaterial,Mesh,
  PlaneGeometry,Group,SRGBColorSpace,DoubleSide} from 'three';
import {neonBatch} from './vegas-batch.js';
import {roofTriangles} from './architecture.js';
const masonry=[0xac6045,0x985541,0xd3ac82,0xb29070,0x956049,0xc78b67,0x8c493c];
const glass=[0x4a7387,0x56859b,0x68949f,0x57788d,0x304b65];
const ads=[
  ['RUSTFANG','STEEL • SPEED • SURVIVAL','#e52c17','#ffcb34'],['NOVA','AFTER MIDNIGHT','#4220bc','#00ecff'],
  ['BOLT','HIGH VOLTAGE','#ffe32e','#131a28'],['RUSH','ON BROADWAY','#be136a','#ffaff0'],
  ['ECHO','LIVE IN NEW YORK','#1751cc','#aaffee'],['FURY','NO BRAKES','#161b29','#fe511d'],
  ['METRO','CITY NEVER SLEEPS','#008e87','#beff32'],['45','NEW YORK  •  NY','#322047','#ff6db2'],
  ['BLOOM','THE NEW FRAGRANCE','#eb6897','#ffefdd'],['5TH','MANHATTAN','#11233d','#cbb782'],
  ['ORBIT','FLY FARTHER','#494a88','#ff9c74'],['MIDNIGHT','THE MUSICAL','#8a102f','#fff5c6'],
  ['WAVES','LISTEN LOUD','#1661da','#a5f7ff'],['ATOM','CHARGE AHEAD','#009478','#fffb59'],
  ['NY 24','LIVE NEWS','#ef2227','#ffffff'],['CRUNCH','THE ORIGINAL SLICE','#ff8c15','#fff7bd']
];
const panels=new Map();
function billboard(g,A,B,h,H,index){
  const [x,z]=A,[u,v]=B,w=Math.hypot(x-u,z-v);
  const heightClass=H/w>.92?768:H/w>.48?384:192;
  const key=(index%ads.length)*1024+heightClass;
  if(!panels.has(key))panels.set(key,paintAd(index,heightClass));
  const map=panels.get(key).clone();
  const o=new Mesh(new PlaneGeometry(w,H),new MeshBasicMaterial({map,side:DoubleSide}));
  o.rotation.y=Math.atan2(z-v,u-x);
  o.position.set((x+u)/2,h+H/2,(z+v)/2);
  o.onBeforeRender=()=>{o.material.color.setScalar(.91+.09*Math.sin(performance.now()*.004+index));};
  g.add(o);
}
function paintAd(index,heightClass){
  const [name,tag,bg,ink]=ads[index%ads.length];
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=heightClass;
  const ctx=canvas.getContext('2d'),height=canvas.height;
  const fade=ctx.createLinearGradient(0,0,490,height);
  fade.addColorStop(0,bg);fade.addColorStop(.59,bg);fade.addColorStop(1,'#100a23');
  ctx.fillStyle=fade;ctx.fillRect(0,0,512,height);
  ctx.fillStyle=ink;
  if(height>400){
    ctx.save();ctx.translate(256,height*.35);
    if(index%4===0){
      for(let j=0;j<10;j++){
        ctx.rotate(Math.PI/5);ctx.beginPath();ctx.ellipse(0,80,38,101,0,0,Math.PI*2);ctx.fill();
      }
    }else if(index%4===1){
      ctx.strokeStyle=ink;ctx.lineWidth=7;
      for(let j=0;j<6;j++){
        ctx.rotate(Math.PI/6);ctx.beginPath();ctx.ellipse(0,0,66,167,0,0,Math.PI*2);ctx.stroke();
      }
    }else if(index%4===2){
      for(let i=-12;i<=12;i++){
        const h=28+Math.abs(144*Math.sin(i*.69));
        ctx.fillRect(i*17,-h,11,h*2);
      }
    }else for(let j=0;j<16;j++){
      ctx.rotate(Math.PI/8);
      ctx.fillRect(60,0,120+38*Math.cos(j*2.3),7+j%5*3);
    }
    ctx.rotate(.35);ctx.beginPath();ctx.moveTo(20,-127);ctx.lineTo(-70,14);ctx.lineTo(0,10);
    ctx.lineTo(-9,127);ctx.lineTo(79,-25);ctx.lineTo(7,-13);ctx.fill();ctx.restore();
  }
  const y=height*(height>400?.78:.59);
  ctx.font='1000 '+Math.min(180,height*.42)+'px sans-serif';ctx.textAlign='center';
  ctx.fillText(name,256,y,478);
  ctx.font='bold '+Math.min(32,height*.103)+'px sans-serif';ctx.fillText(tag,256,y+Math.min(54,height*.18),462);
  ctx.fillStyle='#11132633';for(let i=0;i<height;i+=5)ctx.fillRect(0,i,512,1);
  const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;
  return map;
}
// One atlas per renderer shared by streamed blocks. Clone the texture handle
// so unloading a single block never disposes another block's material.
let atlas;
function adBatch(){
  const vertices=[],uv=[],indices=[];
  function add([x,z],[u,v],h,H,index){
    const i=vertices.length/3,col=index%4,row=Math.floor(index%16/4);
    const left=(col+.008)/4,right=(col+.992)/4,top=1-(row+.01)/4,bottom=1-(row+.99)/4;
    vertices.push(x,h,z,u,h,v,u,h+H,v,x,h+H,z);
    uv.push(left,bottom,right,bottom,right,top,left,top);
    indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  function finish(g){
    if(!indices.length)return;
    if(!atlas){
      const sheet=document.createElement('canvas');
      sheet.width=1024;sheet.height=768;
      const ctx=sheet.getContext('2d');
      for(let i=0;i<ads.length;i++){
        const art=paintAd(i,384);
        ctx.drawImage(art.image,i%4*256,Math.floor(i/4)*192,256,192);
        art.dispose();
      }
      atlas=new CanvasTexture(sheet);atlas.colorSpace=SRGBColorSpace;
    }
    const geo=new BufferGeometry();
    geo.setAttribute('position',new Float32BufferAttribute(vertices,3));
    geo.setAttribute('uv',new Float32BufferAttribute(uv,2));
    geo.setIndex(indices);geo.computeVertexNormals();
    const m=new MeshBasicMaterial({map:atlas.clone(),side:DoubleSide});
    const mesh=new Mesh(geo,m);
    mesh.onBeforeRender=()=>m.color.setScalar(.91+.09*Math.sin(performance.now()*.004+vertices[0]));
    g.add(mesh);
  }
  return {add,finish};
}
export function cityMesh(g,list,near,compact=false){
  const boards=compact?adBatch():null;
  const q=neonBatch();
  for(const s of list){
    if(s.prop){streetProp(q,s.prop);continue;}
    const {id,base:y,roof:Y}=s,ring=s.polygons[0][0],tall=Y-y>54;
    const color=tall?glass[id%5]:masonry[id%7];
    let area=0;
    for(let i=1;i<ring.length;i++)area+=ring[i-1][0]*ring[i][1]-ring[i][0]*ring[i-1][1];
    const sign=Math.sign(area);
    for(let i=1;i<ring.length;i++){
      const [x,z]=ring[i-1],[X,Z]=ring[i],w=Math.hypot(X-x,Z-z);
      if(w<.05)continue;
      const c=(X-x)/w,t=(Z-z)/w;
      const point=(u,h,o)=>[x+u*c+t*o*sign,h,z+u*t-c*o*sign];
      const panel=(a,b,h,H,o,col,m=0)=>{
        const n=Math.max(1,Math.round((b-a)/(tall?1.7:2.7))),l=Math.max(1,Math.round((H-h)/3.45));
        q.face([point(a,h,o),point(b,h,o),point(b,H,o),point(a,H,o)],col,m,[[0,0],[n,0],[n,l],[0,l]]);
      };
      const wall=s.shell&&s.walls[i-1];
      if(wall?.cut){
        breachedFace(wall,q.face,color,w<1.5?0:tall?9:8);
        // Clip ground-level cladding and mullions against the surviving piers.
        for(const p of wall.panes){
          const top=Math.min(y+4,p.Y),lo=p.u*w,hi=p.v*w;
          if(top<=p.y)continue;
          panel(lo,hi,p.y,top,.17,0x283e50,7);
          for(let j=.25;j<w;j+=4.5){
            const a=Math.max(lo,j),b=Math.min(hi,j+.22);
            if(a<b)panel(a,b,p.y,top,.2,0xc5b6a4);
          }
        }
        panel(0,w,s.eave,Y,0,0x514741);
        continue;
      }
      const room=near&&s.room?.i===i?s.room:null;
      panel(0,w,room?room.ceil:y,Y,0,color,w<1.5?0:tall?9:8);
      if(room){
        panel(0,room.u-3.8,y,room.ceil,0,color);
        panel(room.u+3.8,w,y,room.ceil,0,color);
      }
      if(near&&s.stores)for(const f of s.stores)if(f.i===i)storefront(g,q,f,point,f===room);
      if(w<3)continue;
      const mx=(x+X)/2,mz=(z+Z)/2;
      const strip=Math.abs(mx+.47*mz+28);
      const square=mz> -245&&mz<273&&strip<85;
      if(near||square){
        panel(0,w,Y-.6,Y+.2,.06,0x525056);
        if(!room)panel(0,w,y,y+Math.min(4,Y-y),.04,0x283e50,7);
        if(!room)for(let j=.25;j<w;j+=4.5)panel(j,j+.22,y,y+Math.min(4.2,Y-y),.12,0xc5b6a4);
        if(!room&&Y-y>6)panel(0,w,y+4.1,y+4.67,.15,0xe0cfa4);
      }
      const facesStreet=(t-.47*c)*sign*(mx+.47*mz+28)<0;
      if(!square||!facesStreet||w<6||Y-y<14)continue;
      const count=Math.min(5,Math.ceil(w/17));
      for(let j=0;j<count;j++){
        const a=j*w/count+.28,b=(j+1)*w/count-.28;
        let h=y+5;
        for(let row=0;row<3&&h<Y-5;row++){
          const seed=((Math.imul(id,2654435761)>>>8)+i*7+j*3+row*5)%4096;
          const H=Math.min(Y-h-.55,row===0?5+seed%4:10+seed%12);
          panel(a-.2,b+.2,h-.22,h+H+.22,.4,0x151729);
          panel(a,b,h-.09,h+.12,.48,0xffdd63,1);
          const A=point(a,h,.51),B=point(b,h,.51);
          const ends=sign>0?[[B[0],B[2]],[A[0],A[2]]]:[[A[0],A[2]],[B[0],B[2]]];
          if(boards)boards.add(...ends,h,H,seed);
          else billboard(g,...ends,h,H,seed);
          h+=H+.51;
        }
      }
    }
    for(const tri of roofTriangles([ring],Y))q.face(tri,0x736f68);
  }
  boards?.finish(g);
  const mesh=q.mesh();if(mesh)g.add(mesh);
}
function consist(service){
  const q=neonBatch(),root=new Group();
  for(let i=-1;i<=1;i++){
    const z=i*17.7;
    if(service){
      for(const s of [-1,1]){
        q.box(s*1.77,-1.99,z,.06,.42,17.24,service==='LIRR'?0x126bc3:0xb02d2a);
        q.box(s*1.77,-2.33,z,.06,.13,17.24,0xffc029);
        for(const k of [-1,1])q.box(s*1.79,-1.74,z+k*7.24,.08,2.86,1.1,0x636e7c);
      }
      for(let j=-4;j<=4;j++)q.box(0,.045,z+j*1.8,2.73,.09,.09,0x3f5058);
    }
    q.box(0,-1.78,z,3.45,3.5,17.3,0xa8b3b8);
    q.box(0,-.05,z,3.6,.15,17.5,0x707a82);
    for(const k of [-1,1]){
      q.box(k*1.74,-2.45,z,.05,.24,17,0x2054b3);
      for(let j=-5;j<=5;j++)q.box(k*1.75,-1.24,z+j*1.43,.08,1.25,1.21,0xffedaa,1);
      q.box(k*.86,-1.31,z+8.66,1.28,1.37,.05,0x244267);
    }
  }
  root.add(q.mesh());
  const tunnel=neonBatch();
  for(const k of [-1,1])tunnel.box(0,1.7,k*94,17,12.4,.4,0x101524);
  tunnel.box(0,-4.4,0,17,.5,190,0x373634);
  tunnel.box(0,8,0,17,.35,190,0x24262b);
  for(const k of [-1,1]){
    tunnel.box(8*k,2,0,.3,12,190,0x414754);
    tunnel.box(k*.77,-4,0,.18,.2,190,0x9f9d9c);
    for(let j=-10;j<=10;j++){
      tunnel.box(7.65*k,2,j*9,.38,12,.4,0x24262c);
      tunnel.box(7.36*k,3.8,j*9,.1,.2,5,0xfff0bc,1);
      tunnel.box(k*5,-3,j*9,5,.36,8.98,0x777777);
      tunnel.box(k*2.55,-2.8,j*9,.25,.06,8.98,0xffb52b);
    }
  }
  root.userData.tube=tunnel.mesh();root.add(root.userData.tube);
  return root;
}
export function subwayView(p){
  const root=new Group(),riders=new Map(),effects=new Map();
  function discard(g){
    g.removeFromParent();
    g.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();});
  }
  root.userData.sync=()=>{
    for(const f of p.metroRiders){
      const a=f.passenger;
      if(!a?.ride.metro){p.metroRiders.delete(f);continue;}
      if(!a.pose)continue;
      let g=riders.get(f);
      if(a.battle){
        if(!effects.has(f)){const fx=firefight();root.add(fx);effects.set(f,fx);}
        effects.get(f).userData.show(a.battle,a.pose);
      }else if(effects.has(f)){discard(effects.get(f));effects.delete(f);}
      if(g&&(g.userData.hall!==a.walk?.hall||g.userData.service!==a.ride.service||
        (a.walk&&g.userData.revision!==((a.walk.hall.state??a.walk.hall).revision??0)))){discard(g);g=null;}
      if(!g){g=a.walk?stationHall(a.walk.hall):consist(a.ride.service);
      g.userData.service=a.ride.service;root.add(g);riders.set(f,g);}
      if(a.walk)continue;
      const [x,y,z,yaw]=a.pose,t=g.userData;
      g.position.set(x,y,z);g.rotation.y=yaw;t.tube.position.z=-a.distance%9;t.tube.visible=a.tunnel;
      const leg=a.ride.options[a.option];
      const station=nearPlatform(a);
      const key=station&&station.id+':'+leg.line+':'+station.revision;
      if(t.key!==key){
        if(t.platform)discard(t.platform);
        t.key=key;t.platform=station&&platform(station);
        if(t.platform)g.add(t.platform);
      }
      if(t.platform){
        const dx=station.origin[0]-x,dz=station.origin[1]-z,c=Math.cos(yaw),s=Math.sin(yaw);
        t.platform.position.set(c*dx-s*dz,station.deck.floor-y,s*dx+c*dz);
        t.platform.rotation.y=station.deck.yaw-yaw;
        t.tube.visible=false;
      }
    }
    for(const [f,g] of effects)if(!p.metroRiders.has(f)){discard(g);effects.delete(f);}
    for(const [f,g] of riders)if(!p.metroRiders.has(f)){discard(g);riders.delete(f);}
  };
  return root;
}
