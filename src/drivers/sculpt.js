import {design} from './atelier/cast.js';
import {driverHead} from './atelier/face.js';
import {grotesque} from './grotesque.js';
import { faceDetails } from './details.js';
// Bake each articulated segment into a single inked vertex-colour mesh.
import {BoxGeometry,Color,CylinderGeometry,Float32BufferAttribute,Group,Mesh,
  SphereGeometry,BufferGeometry,Matrix3,Matrix4,Euler,Vector3} from 'three';
import {driverMaterial} from './surfaces.js';
const shapes=[new SphereGeometry(.5,12,8),new BoxGeometry(),new CylinderGeometry(.5,.5,1,10),
  new CylinderGeometry(.015,.5,1,9)].map(g=>g.toNonIndexed());
const mat=driverMaterial({vertexColors:true});
export function joint(parent,x=0,y=0,z=0){
  const g=new Group();g.position.set(x,y,z);parent.add(g);return g;
}
const turned=[new SphereGeometry(.5,24,16),null,new CylinderGeometry(.5,.5,1,20)]
  .map(g=>g?.toNonIndexed());
export function sculpt(parent,draw,polished=false){
  const normals=[],rotation=new Matrix3();
  const p=[],c=[],m=new Matrix4(),v=new Vector3(),t=new Color();
  function shape(which){
    return (color,x,y,z,w,h,d,roll=0,pitch=0,yaw=0)=>{
      const attrs=((polished&&turned[which])||shapes[which]).attributes;
      const a=attrs.position;
      m.makeRotationFromEuler(new Euler(pitch,yaw,roll)).scale(v.set(w,h,d)).setPosition(x,y,z);
      if(polished)rotation.getNormalMatrix(m);
      t.setHex(color);
      for(let i=0;i<a.count;i++){
        if(polished){
          v.fromBufferAttribute(attrs.normal,i).applyNormalMatrix(rotation);normals.push(v.x,v.y,v.z);
        }
        v.fromBufferAttribute(a,i).applyMatrix4(m);p.push(v.x,v.y,v.z);c.push(t.r,t.g,t.b);
      }
    };
  }
  function stamp(color,positions,normal){
    t.setHex(color);
    for(let i=0;i<positions.count;i++){
      if(polished){v.fromBufferAttribute(normal,i);normals.push(v.x,v.y,v.z);}
      v.fromBufferAttribute(positions,i);p.push(v.x,v.y,v.z);c.push(t.r,t.g,t.b);
    }
  }
  draw(...shapes.map((_,i)=>shape(i)),stamp);
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('color',new Float32BufferAttribute(c,3));
  if(polished)g.setAttribute('normal',new Float32BufferAttribute(normals,3));
  else g.computeVertexNormals();
  const mesh=new Mesh(g,mat);mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
export const ink=0x19131e,ivory=0xffebbd,red=0x8c2132;
export function head(parent,d){
  const human=design(d);if(human)return driverHead(parent,human);
  const {skin:s,color:a,trim:b,coat:k,hat:h,alt}=d;
  const helm=['helmet','rescue','hardhat','truss','rail','cap'].includes(h);
  const monster=['toad','chef','drill','horn','lure','fin','vault'].includes(h);
  sculpt(parent,(o,r,c,t)=>{
    o(s,0,.22,0,.54,.58,.51);o(s,0,.064,.105,monster?.64:.46,.29,.42);
    o(ink,0,.061,.298,.412,.153,.074,-.09);o(red,0,.026,.328,.26,.061,.026);
    for(let i=-3;i<=3;i++)r(ivory,i*.049,.096+i*.004,.336-Math.abs(i)*.004,.042,.051,.029,i*.06);
    for(const q of [-1,1]){
      o(s,.265*q,.189,0,.126,.182,.102,.28*q);c(b,q*.296,.123,.035,.048,.064,.05);
      const y=h==='toad'?.408:.255;
      o(ink,q*.111,y,.22,.216,.166,.135,q*.23);
      o(ivory,q*.111,y,.238,.18,.128,.13,q*.23);o(ink,q*.099,y,.303,.05,.079,.028);
      o(b,q*.09,y+.017,.319,.015,.022,.012);
      r(ink,q*.119,y+.073,.265,.235,.052,.059,.34*q);
      for(let i=0;i<3;i++)r(k,q*(.15+i*.025),.157,.254-i*.013,.009,.059,.014,-.45*q);
      if(monster)t(ivory,q*.188,.082,.326,.071,.144,.077,-q*.19);
      if(alt){t(b,q*.238,.437,-.03,.11,.31,.111,-.45*q);r(a,q*.236,.152,.16,.082,.21,.14,-.24*q);}
    }
    if(h==='beak')t(b,0,.15,.347,.228,.34,.18,0,1.91);
    else if(h==='chef'||h==='drill'){
      o(s,0,.17,.327,.289,.147,.174);
      for(const q of [-1,1])o(ink,q*.065,.169,.41,.062,.078,.019);
    }else o(s,0,.183,.306,.117,.124,.137);
    if(helm){
      o(a,0,.415,0,.614,.32,.561);c(k,0,.405,.099,.636,.052,.652);
      r(b,0,.49,.26,.144,.105,.051);r(ink,0,.49,.296,.09,.035,.029);
    }
    faceDetails(d,o,r,c,t);
    grotesque(d,o,r,c,t);
    switch(h){
      case 'pomp': case 'quiff':
        for(let i=0;i<6;i++)o(i===4?a:ink,0,.44+i*.023,.21-i*.09,.59-i*.033,.26,.26,.14);
        for(const q of [-1,1])r(ink,.232*q,.307,.114,.092,.32,.131,q*.14);
        if(h==='quiff')r(b,0,.253,.314,.49,.04,.03,.1);break;
      case 'fin':case 'flare':case 'drill':
        for(let i=0;i<6;i++)t(i%2?a:b,0,.55-i*.04,.161-i*.1,.142,.37,.19,0,-.29-i*.15);
        if(h==='drill')c(b,0,.397,.246,.147,.18,.147,0,1.57);break;
      case 'veil':case 'top':case 'rail':
        c(k,0,.45,0,.79,.069,.7);c(h==='top'?a:k,0,.63,0,.49,h==='rail'?.21:.4,.49);
        c(b,0,.536,0,.508,.078,.508);
        if(h==='veil')r(k,0,.102,-.211,.535,.737,.122);break;
      case 'chef':
        c(ivory,0,.52,0,.5,.34,.5);
        for(let i=-2;i<=2;i++)o(ivory,i*.119,.706-Math.abs(i)*.036,0,.286,.29,.48);break;
      case 'curls':case 'tails':
        for(let i=0;i<13;i++)o(i%3?ink:a,.329*Math.cos(i*.4-1),.31+.29*Math.sin(i*.4-1),-.115,.26,.28,.29);
        if(h==='tails')for(const q of [-1,1])t(a,q*.42,.47,-.18,.22,.62,.26,q*1.9);break;
      case 'beak':case 'moth':case 'horn':case 'vault':case 'prism':
        for(const q of [-1,1]){
          t(h==='horn'?ivory:a,q*.278,.466,0,.2,.53,.18,-q*.72);
          if(h==='moth')o(b,q*.473,.68,0,.094,.151,.084);
          if(h==='vault')c(b,q*.28,.284,0,.34,.139,.34,1.57);
        }
        if(h==='prism')for(let i=-2;i<=2;i++)t(b,.095*i,.526,.11,.138,.46-.07*Math.abs(i),.156,-i*.17);
        break;
      case 'lure':
        c(b,0,.588,.098,.038,.444,.038,0,.619);o(ivory,0,.763,.24,.158,.172,.17);break;
      case 'toad':for(const q of [-1,1])o(a,q*.26,.11,.067,.256,.261,.27);break;
      case 'helmet':r(b,0,.619,0,.112,.13,.46);break;
      case 'hardhat':for(let i=-1;i<=1;i++)r(b,i*.109,.552,0,.039,.059,.399);break;
      case 'truss':r(a,0,.622,0,.72,.057,.07,.17);c(b,.317,.58,0,.026,.28,.026);break;
      case 'rescue':r(b,0,.576,0,.062,.167,.57);r(a,0,.115,-.24,.524,.58,.109);break;
      case 'cap':r(k,0,.294,-.228,.536,.347,.118);break;
    }
  });
}
