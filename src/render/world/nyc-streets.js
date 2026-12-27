import {CanvasTexture,Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace} from 'three';

export function streetProp(q,{x,y,z,type}){
  const box=(v,w,h,d,col,m=0,dx=0)=>q.box(x+dx,y+v,z,w,h,d,col,m);
  if(type===1){
    box(.4,.36,.8,.36,0xb52a1c);
    box(.78,.43,.12,.43,0x343944);
    box(.48,.68,.18,.19,0x393943);
    box(.92,.25,.15,.25,0xd33a21);
  }else{
    box(type?3.5:1.75,.13,type?7:3.5,.13,0x3e4c55);
    box(.23,.32,.46,.31,0x343740);
    if(type){
      box(7,1.65,.12,.17,0x434749,0,.74);
      box(6.88,.9,.15,.35,0xffebad,1,1.43);
    }else{
      box(3.16,.76,.76,.12,0x154d9e);
      box(3.16,.5,.22,.14,0xf3efe2);
      box(2.34,.53,.82,.1,0xe8ebdc);
      for(let i=0;i<3;i++)box(2.53-i*.16,.46,.09,.12,[0x20815f,0x344777,0xf9b019][i]);
    }
  }
}

function label(g,front,point,color){
  const {u,ceil,normal:[nx,nz],name,radius:r}=front;
  const canvas=document.createElement('canvas');
  canvas.width=384;canvas.height=64;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#'+color.toString(16).padStart(6,'0');
  ctx.fillRect(0,0,384,64);
  ctx.strokeStyle='#ffdc90';ctx.strokeRect(3,3,378,58);
  ctx.fillStyle='#fff4cf';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='bold 37px sans-serif';ctx.fillText(name,192,34,353);
  const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;
  const m=new Mesh(new PlaneGeometry(2*r,.89),new MeshBasicMaterial({map}));
  m.position.set(...point(u,ceil+.45,.54));m.rotation.y=Math.atan2(nx,nz);
  g.add(m);
}

export function storefront(g,q,front,point,open){
  const {kind,u,radius:r,floor:y}=front;
  const food=/restaurant|fast_food|bakery|cafe|pizza|pub|bar|deli/.test(kind);
  const col=food?kind==='cafe'?0x066654:0x9c2331:kind==='hotel'?0x43254d:0x164975;
  const P=(a,h,d)=>point(u+a,y+h,d);
  function face(a,b,h,H,d,D,c,m=0){
    q.face([P(a,h,d),P(b,h,d),P(b,H,D),P(a,H,D)],c,m);
  }
  function side(a,h,H,d,D,c){
    q.face([P(a,h,d),P(a,h,D),P(a,H,D),P(a,H,d)],c);
  }
  function block(x,h,d,w,H,D,c,m=0){
    const a=x-w/2,b=x+w/2,l=d-D/2,r=d+D/2;
    face(a,b,h,h+H,r,r,c,m);face(a,b,h,h+H,l,l,c,m);
    face(a,b,h+H,h+H,l,r,c,m);face(a,b,h,h,l,r,c,m);
    side(a,h,h+H,l,r,c);side(b,h,h+H,l,r,c);
  }
  const goods=[0xd75930,0xeeb849,0x49948d,0xaddc96,0x9a5287];
  const lobby=/hotel|hostel|theatre|museum|cinema|bank|office/.test(kind);
  const clothes=/clothes|fashion|shoes|boutique/.test(kind);
  label(g,front,point,col);
  face(-r,r,3.58,4.63,.5,.5,0x2c272a);
  for(let i=0;i<14;i++){
    const a=r*(i/7-1),b=a+r/7,color=i%2&&food?0xf3d9a4:col;
    face(a,b,3.7,3.19,.05,1.24,color);
    face(a,b,3.19,3.02,1.24,1.24,color);
  }
  if(!open)return;
  face(-3.8,3.8,0,3.7,-6.99,-6.99,0x634135);
  face(-3.8,3.8,3.7,3.7,0,-7,0xe2cda7);
  for(let i=0;i<8;i++)for(let j=0;j<7;j++){
    const a=-3.8+i*.95;
    face(a,a+.95,0,0,-j,-j-1,(i+j)%2?0x85715c:0xcbbda1);
  }
  for(const s of [-1,1]){
    side(3.8*s,0,3.7,-7,0,food?0xc5865a:0x96aba7);
    if(clothes){
      block(3.2*s,0,-3.8,1.2,.32,5.3,0x765039);
      block(3.2*s,2.35,-3.8,.08,.08,5.3,0xd7a95b);
      for(let i=0;i<14;i++){
        const d=-1.42-i*.37,c=goods[(i+front.name.length)%5];
        block(s*3.2,2.14,d,.05,.23,.05,0xd0aa61);
        block(s*3.2,.98,d,.54,1.2,.14,c);
        block(s*3.2,1.77,d,.98,.34,.15,c);
      }
    }else if(lobby){
      block(s*3.2,0,-3.8,1.2,.56,4.3,col);
      block(s*3.62,.56,-3.8,.28,.62,4.3,col);
      for(let i=0;i<4;i++)block(s*3.07,.56,-2.24-i*1.03,.91,.13,.97,0xd4a778);
      block(s*3.22,0,-1.18,.63,.69,.63,0x93755a);
      for(let i=-1;i<=1;i++)block(s*(3.22+.23*i),.69,-1.18,.27,1.27-.47*Math.abs(i),.5,i?0x458965:0x306d54);
    }else{
      block(s*3.2,0,-3.8,1.2,1.04,5.3,food?0x882622:0x243950);
      block(s*3.2,1.04,-3.8,1.24,.09,5.4,0xf4d9ac);
      for(let i=0;i<4;i++){
        const d=-1.76-i*1.21;
        if(food){
          block(s*3.11,1.14,d,.42,.04,.44,0xfff9e5);
          block(s*3.45,1.14,d+.3,.13,.32,.13,i%2?0xdfb320:0xc32719);
          block(s*3.45,1.46,d+.3,.072,.11,.07,0xf1ece0);
          block(s*3.16,2.94,d,.034,.76,.034,0x393648);
          block(s*3.16,2.69,d,.51,.25,.45,0x9b3023);
          block(s*3.16,2.61,d,.42,.09,.39,0xffdc82,1);
        }else block(s*3.1,1.13,d,.62,.26,.49,goods[i]);
        side(s*3.77,1.6,2.75,d,d-.74,i%2?0x334347:col);
        for(let j=0;j<5;j++)side(s*3.74,1.85+j*.14,1.89+j*.14,d-.12,d-.57-.09*(j%2),0xffedbb);
      }
    }
    face(s*1.1,s*1.43,3.65,3.65,-.6,-6.6,0xfff8dc,1);
    face(s*3.8,s*4,-.25,3.7,.19,.19,0x343137);
  }
  face(-3.8,3.8,0,2.85,-6.13,-6.13,0x362c28);
  if(lobby){
    face(-3.8,3.8,1.2,3.69,-6.1,-6.1,col);
    block(0,1.04,-6.5,7.6,.16,.93,0xe3b979);
    for(const k of [-1,1]){
      block(1.7*k,1.2,-6.24,.77,.52,.18,0x20242a);
      block(1.7*k,1.24,-6.14,.68,.41,.03,0x52899e);
    }
    block(0,2.18,-6.05,1.12,1.12,.08,0xe4c489);
    block(0,2.24,-5.98,1,1,.07,0xf3ecd6);
    block(0,2.72,-5.93,.052,.42,.03,0x262432);
    block(.16,2.72,-5.93,.32,.053,.03,0x262432);
    return;
  }
  if(food){
    for(let k=-1;k<=1;k++){
      block(k*2.36,1.67,-6.05,2.26,1.5,.12,0xfcce77);
      block(k*2.36,1.75,-5.96,2.1,1.35,.07,0x142629);
      for(let j=0;j<6;j++){
        const h=1.91+j*.19;
        face(k*2.36-.92,k*2.36+.26+j%3*.11,h,h+.055,-5.91,-5.91,0xffedba);
        face(k*2.36+.68,k*2.36+.91,h,h+.06,-5.91,-5.91,0xf28d41);
      }
    }
  }
  for(let j=0;j<(food?2:4);j++){
    const h=.59+j*.54;
    face(-3.7,3.7,h-.1,h,-6.06,-6.06,0xc89e6b);
    for(let i=0;i<19;i++){
      const a=-3.6+i*.38;
      face(a,a+.28,h,h+.24+(i*j%3)*.07,-6.09,-6.09,goods[(i+3*j)%5]);
    }
  }
}
