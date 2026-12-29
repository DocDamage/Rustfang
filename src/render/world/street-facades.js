import {Color} from 'three';

export const STREET={brick:1,siding:2,stucco:3,block:4,trim:5,door:6,soldier:7,window:16,lane:256};
const trimColors=[0xe1d7c6,0xe8e6da,0xb9b8aa,0xcac0af];
const bricks=[0xab7863,0xaf725a,0xb5917e,0x8e705d,0xa67a69,0xb7997c];
const boards=[0xa9aba0,0x7f989c,0xafa38a,0x929487,0xb7b5a4,0x888d9b];
const plaster=[0xafaa95,0xa39c88,0xb4a48e,0x8f9189];
const paint=new Color(),trimPaint=new Color();

// Keep the shared arena atlas intact. Each facade finish owns a vertical UV range above the atlas.
const uv=(kind,u,y,v,h)=>[u,kind*STREET.lane+y,v,kind*STREET.lane+h];
const hash=(n,salt)=>(Math.imul(n^salt,0x45d9f3b)^(n>>>7))>>>0;
const norm=n=>n/4294967296;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));

function cladding(s,id){
  const tags=s.arch?.tags??{},family=s.arch?.family??'urban';
  const type=tags['building:material'];
  const roll=hash(id,19271)%11;
  if(type==='brick'||(!type&&(family==='house'?roll<4:roll<7)))return [STREET.brick,bricks[id%bricks.length]];
  if(type==='wood'||(!type&&family==='house'&&roll<9))return [STREET.siding,boards[id%boards.length]];
  if(type==='concrete'||family==='industrial')return [STREET.block,plaster[id%plaster.length]];
  return [STREET.stucco,plaster[id%plaster.length]];
}

export function streetGable(q,v,s,a){
  const id=Math.abs(Number(s.id)||0);
  const [kind,color]=cladding(s,id);
  const u=([x,,z])=>Math.hypot(x-a[0],z-a[1]);
  const top=Math.max(...v.map(p=>p[1]))-s.base;
  q.quad(v,color,{uv:uv(kind,u(v[0]),v[0][1]-s.base,u(v[1]),top)});
}

export function streetFront(s){
  const ring=s.polygons[0][0];
  let edge=-1,width=0;
  for(let i=1;i<ring.length;i++){
    const [x,z]=ring[i-1],[a,b]=ring[i],d=(a-x)**2+(b-z)**2;
    if(d>width){edge=i-1;width=d;}
  }
  return ring[edge];
}

export function streetFacade(q,a,b,lo,hi,s,detail,normal,front){
  const dx=b[0]-a[0],dz=b[1]-a[1],width=Math.hypot(dx,dz),height=hi-lo;
  if(width<.1||height<=0)return;
  const id=Math.abs(Number(s.id)||Math.round(a[0]*17+a[1]*37));
  const [kind,wall]=cladding(s,id);
  const trim=trimColors[hash(id,8921)%trimColors.length];
  const capping=paint.setHex(wall).lerp(trimPaint.setHex(trim),.36).getHex();
  const footing=paint.setHex(wall).lerp(trimPaint.setHex(0x999184),.37).multiplyScalar(.76).getHex();
  const reveal=paint.setHex(wall).multiplyScalar(.74).getHex();
  const nx=dz/width*normal,nz=-dx/width*normal;
  const wallSeed=hash(id,Math.round((a[0]+b[0])*11+(a[1]+b[1])*17));
  const at=(u,y,d)=>[a[0]+dx*u/width+nx*d,lo+y,a[1]+dz*u/width+nz*d];
  const panel=(u,v,y,h,c,m=kind,d=0,t=uv(m,u,y,v,h))=>{
    if(v-u>.001&&h-y>.001)q.quad([at(u,y,d),at(v,y,d),at(v,h,d),at(u,h,d)],c,{uv:t});
  };
  const side=(U,V,y,h,d,D,c)=>q.quad([at(U,y,d),at(V,y,D),at(V,h,D),at(U,h,d)],c);
  const lid=(u,v,y,d,D,c)=>q.quad([at(u,y,d),at(v,y,d),at(v,y,D),at(u,y,D)],c);
  function opening(left,right,base,top,u,v,y,h,style,recess){
    const depth=kind===STREET.brick?.19:kind===STREET.siding?.085:.135;
    if(!recess){
      panel(u,v,y,h,trim,style,.012,uv(style,0,0,1,1));
      return;
    }
    panel(left,u,base,top,wall);panel(v,right,base,top,wall);
    panel(u,v,base,y,wall);
    const lintel=kind===STREET.brick?Math.min(top,h+.155):h;
    panel(u,v,lintel,top,wall);
    if(lintel>h)panel(u,v,h,lintel,capping,STREET.soldier);
    side(u,u,y,h,0,-depth,reveal);side(v,v,y,h,-depth,0,reveal);
    lid(u,v,h,-depth,0,reveal);lid(u,v,y,0,-depth,trim);
    panel(u,v,y,h,trim,style,-depth,uv(style,0,0,1,1));
    if(style>=STREET.window){
      const pad=Math.min(.095,(u-left)*.4,(right-v)*.4);
      const u0=u-pad,u1=v+pad,sillLow=y-.071,sillTop=y-.015;
      panel(u0,u1,sillLow,sillTop,trim,STREET.trim,.055);
      lid(u0,u1,sillTop,0,.055,trim);
      lid(u0,u1,sillLow,.055,0,capping);
      side(u0,u0,sillLow,sillTop,.055,0,capping);
      side(u1,u1,sillLow,sillTop,0,.055,capping);
    }
  }
  const family=s.arch?.family??'urban',isHouse=family==='house';
  const tags=s.arch?.tags??{},business=tags.shop||tags.building==='retail'||tags.building==='commercial';
  const listed=Math.round(Number(tags['building:levels']));
  const isWorkshop=family==='industrial'||(height<6.8&&width>22);
  const floors=clamp(listed||Math.round(height/(isHouse?3:3.45)),1,Math.max(1,Math.floor(height/2.34)));
  const bays=clamp(Math.round(width/(isHouse?2.47:3.02)),1,Math.max(1,Math.floor(width/1.52)));
  const steps=height/floors,span=width/bays;
  const doorBay=(wallSeed>>>12)%bays;
  const foundation=Math.min(.33,height*.25);
  const doorBounds=[];
  for(let j=0;j<floors;j++){
    const bottom=steps*j,top=steps*(j+1);
    // Upper and distant panes keep the same finish and sash without the full jamb mesh.
    const recess=detail&&(j===0||front&&j===1)&&width<52;
    if(!recess)panel(0,width,bottom,top,wall);
    for(let i=0;i<bays;i++){
      const left=i*span,right=left+span,seed=hash(wallSeed,j*1423+i*2729+91);
      const chance=norm(hash(wallSeed,i*2729+91)),door=front&&j===0&&i===doorBay&&span>1.5&&steps>2.24;
      const display=business&&front&&j===0&&!door&&span>1.85;
      const blank=span<1.45||steps<2.21||(!front&&!door&&!display&&(seed>>>24)%17===0);
      if(blank){if(recess)panel(left,right,bottom,top,wall);continue;}
      const center=(left+right)*.5+(door?0:(chance-.5)*Math.min(span*.15,.24));
      const windowWidth=isWorkshop?1.46+chance*.40:isHouse?1.02+chance*.36:1.24+chance*.47;
      const width=door?.94:display?Math.min(2.16,span*.83):windowWidth;
      const half=Math.min(width*.5,span*.41);
      const y=bottom+(door?.04:display?.46:isWorkshop?1.04:isHouse?.87:.94);
      const windowHead=isWorkshop?2.86:(isHouse?2.2:2.49)+(isHouse?.17:.32)*chance;
      const h=bottom+Math.min(steps-.41,door?2.17:display?2.36:windowHead);
      const sash=display?3:isHouse?(seed>>>8)%3:2+(seed>>>8)%3;
      const mood=(seed>>>16)%8;
      const u=center-half,v=center+half;
      opening(left,right,bottom,top,u,v,y,h,door?STREET.door:STREET.window+sash*8+mood,recess);
      if(door){
        doorBounds.push(u,v);
        panel(u,v,0,y,capping,STREET.trim,.025);
        if(recess)lid(u,v,y,0,.025,capping);
      }
    }
    if(detail&&kind===STREET.brick&&j>0&&(!isHouse||floors>2)){
      panel(0,width,bottom-.06,bottom+.03,capping,STREET.trim,.026);
    }
  }
  if(doorBounds.length){
    panel(0,doorBounds[0],0,foundation,footing,STREET.block,.009);
    panel(doorBounds[1],width,0,foundation,footing,STREET.block,.009);
  }else panel(0,width,0,foundation,footing,STREET.block,.009);
  if(detail&&isWorkshop&&height>3.9){
    panel(0,width,height-.83,height-.72,capping,STREET.trim,.028);
  }
  panel(0,width,height-Math.min(.115,height*.12),height,capping,STREET.trim,detail?.040:.016);
  if(detail)lid(0,width,height,.040,0,capping);
}
