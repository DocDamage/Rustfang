// Batch rigid parts by pivot. Only wheels and independently planted crutches
// need child meshes. Reuse the same instances between frames.
import { BoxGeometry, BufferGeometry, Color, CylinderGeometry, DataTexture, Float32BufferAttribute,
  LinearFilter, Matrix4, Mesh, MeshStandardMaterial, Quaternion, SRGBColorSpace, TorusGeometry, Vector3 } from 'three';

const steel = 0x989491, dark = 0x292532, rubber = 0x191920, brass = 0xc49050;
const up = new Vector3(0,1,0);
const metal = new MeshStandardMaterial({ vertexColors:true, roughness:.65, metalness:.12 });

function make(info) {
  const {kind, variant:v, panel, trim, height, handle, side} = info.equipment;
  const positions = [], normals = [], colors = [];
  const children = [];
  function movingPart(start, name, pivot) {
    const geometry = new BufferGeometry();
    for (const [key, data] of [['position',positions],['normal',normals],['color',colors]]) {
      geometry.setAttribute(key, new Float32BufferAttribute(data.splice(start),3));
    }
    const mesh = new Mesh(geometry,metal);
    mesh.name = name;
    geometry.translate(-pivot[0],-pivot[1],-pivot[2]);
    mesh.position.set(...pivot);
    mesh.castShadow = mesh.receiveShadow = true;
    children.push(mesh);
    return mesh;
  }
  const p = new Vector3(), q = new Vector3(), rotation = new Quaternion();
  function add(shape, color) {
    const {position,normal} = shape.attributes;
    const tint = new Color(color);
    for (let j=0; j<shape.index.count; j++) {
      const i = shape.index.getX(j);
      positions.push(position.getX(i),position.getY(i),position.getZ(i));
      normals.push(normal.getX(i),normal.getY(i),normal.getZ(i));
      colors.push(tint.r,tint.g,tint.b);
    }
    shape.dispose();
  }
  const box = (x,y,z,w,h,d,c) => add(new BoxGeometry(w,h,d).translate(x,y,z),c);
  function bar(a,b,r,c) {
    p.set(...a); q.set(...b).sub(p);
    const shape = new CylinderGeometry(r,r,q.length(),8);
    rotation.setFromUnitVectors(up,q.normalize());
    p.lerp(q.set(...b),.5);
    add(shape.applyQuaternion(rotation).translate(p.x,p.y,p.z),c);
  }
  function wheel(x,z,r,width,spokes=false) {
    const start = positions.length;
    const rim = (radius,tube,c) => add(new TorusGeometry(radius,tube,6,spokes?32:16)
      .rotateY(Math.PI/2).translate(x,r,z),c);
    rim(r-width,width,rubber);
    rim(r-2*width,.008,steel);
    bar([x-width,r,z],[x+width,r,z],spokes?.034:r*.57,dark);
    bar([x-width-.004,r,z],[x+width+.004,r,z],spokes?.015:r*.27,steel);
    if (spokes) for (let j=0; j<10; j++) {
      const dy = Math.cos(j*Math.PI/10)*(r-2*width), dz = Math.sin(j*Math.PI/10)*(r-2*width);
      bar([x,r-dy,z-dz],[x,r+dy,z+dz],.003,steel);
    }
    if (!spokes) {
      const face = x + Math.sign(x) * (width+.005);
      bar([face,r,z],[face,r+r*.53,z],r*.065,brass);
    }
    movingPart(start,'wheel',[x,r,z]).userData.radius = r;
  }
  let cloth;
  if (kind==='torch') {
    bar([0,.043,0],[0,-.142,.05],.021,rubber);
    bar([0,-.102,.041],[0,-.15,.059],.037,steel);
    bar([0,-.15,.059],[0,-.158,.062],.031,0xffedbe);
  } else if (kind==='bag') {
    // A small swatch from the bag's own sheet wraps the cloth body.
    const pixels = new Uint8Array(36*40*4);
    const rgb = atob(panel);
    for (let i=0; i<pixels.length; i++) pixels[i] = i%4===3 ? 255 : rgb.charCodeAt(3*(i>>2)+i%4);
    const map = new DataTexture(pixels,36,40);
    map.colorSpace = SRGBColorSpace;
    map.magFilter = map.minFilter = LinearFilter;
    map.needsUpdate = true;
    cloth = new Mesh(new BoxGeometry(.125,height,.235),new MeshStandardMaterial({map}));
    cloth.position.set(side*.047,-handle-height/2,0);
    for (const s of [-1,1]) for (const t of [-1,1])
      bar([s*.022,0,0],[side*.047+s*.053,-handle-.015,t*.07],.009,trim);
    box(side*.047,-handle-height,0,.128,.013,.24,trim);
  } else if (kind==='chair' || kind==='scooter') {
    const scooter = kind==='scooter';
    const y = info.joints[7][1]-.09, deck = info.feet[0][1]-.08;
    const finish = {A:0x686747,B:0x32395b,C:0xb07b29,D:0x30534c}[v];
    box(0,y-.022,0,.48,.064,.39,dark);
    box(0,y+.13,-.165,.455,.32,.072,dark);
    if (scooter) {
      box(0,deck-.045,.18,.49,.09,.88,finish);
      box(0,deck+.068,0,.408,.17,.36,finish);
      bar([0,deck+.12,0],[0,y,0],.082,steel);
      box(0,deck+.119,-.01,.42,.018,.37,brass);
      box(0,y+.19,-.185,.41,.41,.076,dark);
      const grip = info.hands[0][1]+.015;
      bar([0,deck,.56],[0,grip,.354],.032,dark);
      bar([-.2,grip,.354],[.2,grip,.354],.022,rubber);
      box(0,grip,.377,.16,.092,.1,finish);
      box(0,grip,.43,.108,.042,.008,brass);
      box(0,deck+.047,.602,.47,.104,.08,finish);
      box(0,deck+.05,.645,.18,.052,.01,0xffe4b2);
      if (v==='A') {
        for (const s of [-1,1]) {
          bar([s*.135,grip-.32,.46],[s*.163,grip-.13,.46],.008,dark);
          for (let i=0; i<4; i++)
            bar([s*.123,grip-.32,.46+i*.064],[s*.163,grip-.13,.46+i*.07],.004,steel);
        }
        box(0,grip-.32,.56,.27,.016,.2,dark);
        for (let i=0; i<6; i++) {
          const h=grip-.32+i*.038, r=.13+i*.007;
          bar([-r,h,.67],[r,h,.67],.006,dark);
          for (const s of [-1,1]) bar([s*r,h,.46],[s*r,h,.67],.006,dark);
        }
      }
    } else {
      box(0,deck-.008,.421,.39,.025,.29,dark);
      bar([-.29,.305,0],[.29,.305,0],.026,dark);
    }
    for (const s of [-1,1]) {
      const x = s*.232;
      bar([x,y+.262,-.16],[x,y-.08,-.16],.016,steel);
      if (scooter) {
        wheel(x,-.08,.133,.044);
        wheel(x,.533,.122,.04);
        bar([x,y,0],[x,y+.19,0],.018,steel);
        box(x,y+.196,.04,.06,.04,.305,dark);
      } else {
        const radius = v==='B' ? .355 : v==='D' ? .327 : .306;
        wheel(s*.293,0,radius,.021,true);
        if (v==='B' || v==='D') {
          const h = info.hands[0][1]+.018;
          bar([x,y,0],[x,h,0],.018,steel);
          box(x,h,.08,.076,.04,.306,dark);
        }
        wheel(x,.328,.072,.017);
        bar([x,.072,.328],[x,y,.15],.017,steel);
        bar([x,y,-.16],[x,.306,0],.022,dark);
        bar([x,y,.15],[s*.175,deck,.38],.014,steel);
        bar([x,y-.055,-.14],[x,y-.055,.175],.019,steel);
      }
    }
  } else {
    const roll = v==='A'||v==='C';
    const finish = roll ? 0x374936 : steel;
    for (const [i,[x,tip,z]] of info.hands.entries()) {
      const s = i ? -1 : 1, y = tip+.038;
      if (kind==='walker') {
        const outside = s*.295;
        bar([x,y,z-.055],[x,y,z+.09],.019,dark);
        for (const f of [-1,1]) {
          const end = f>0 ? .65 : .082;
          bar([x,y,z+.06],[outside,roll?.095:.025,end],.015,finish);
          if (roll) wheel(outside,end,.095,.022);
          else bar([outside,0,end],[outside,.045,end],.021,rubber);
        }
        const h = y*.51, t = (y-h)/(y-(roll?.095:.025));
        const u = x+(outside-x)*t;
        const cross = end => z+.06+(end-z-.06)*t;
        bar([u,h,cross(.082)],[u,h,cross(.65)],.013,finish);
        if (roll) bar([u,h,.422],[s*.19,(y-.038)*.57,.422],.014,finish);
      } else if (kind==='crutch') {
        const start = positions.length;
        const end = [x+s*.115,.03,z+.14];
        const joint = [x+s*.044,y*.64,z+.05];
        bar(joint,end,.014,steel);
        bar(end,[end[0],0,end[2]],.024,rubber);
        bar([x,y,z-.088],[x,y,z+.088],.018,dark);
        for (const f of [-1,1]) {
          const top = [x,y,z+f*.078];
          bar(joint,top,.011,steel);
          if (!roll) bar(top,[x-s*.085,y+.36,z+f*.07],.012,steel);
        }
        if (!roll) bar([x-s*.085,y+.36,z-.074],[x-s*.085,y+.36,z+.074],.03,brass);
        else {
          bar([x,y,z-.078],[x,y+.165,z-.08],.012,steel);
          bar([x,y+.165,z-.08],[x-s*.075,y+.165,z-.08],.022,dark);
        }
        movingPart(start,'crutch',[x,y,z]).userData.index = i;
      } else if (kind==='cane' && i===1) {
        const at = t => [x-.17*t,y*(1-t)+.019*t,z+.59*t];
        bar(at(-.03),at(.115),.016,rubber);
        bar(at(.115),at(.81),.009,0xeee9de);
        bar(at(.81),at(.97),.01,0xbe3026);
        bar(at(.97),at(1.01),.02,dark);
      }
    }
    if (kind==='walker') {
      const y = info.hands[0][1];
      bar([-.275,y*.76,.422],[.275,y*.76,.422],.014,finish);
      if (roll) {
        box(0,y*.57,.423,.438,.052,.237,dark);
        box(0,y*.47,.42,.38,.127,.18,rubber);
      }
    }
  }
  const geo = new BufferGeometry();
  for (const [name,array] of [['position',positions],['normal',normals],['color',colors]])
    geo.setAttribute(name,new Float32BufferAttribute(array,3));
  const mesh = new Mesh(geo,metal);
  for (const child of children) mesh.add(child);
  if (cloth) mesh.add(cloth);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.matrixAutoUpdate = false;
  return mesh;
}

export function createEquipment(root) {
  const stock = new Map(), offset = new Matrix4();
  return {
    begin() {
      for (const pool of stock.values()) {
        for (let i=0; i<pool.used; i++) pool.items[i].visible = false;
        pool.used = 0;
      }
    },
    put(info,base,bones,rest,pose) {
      const key = info.equipment.panel || info.equipment.kind+info.equipment.variant;
      if (!stock.has(key)) stock.set(key,{used:0,items:[]});
      const pool = stock.get(key);
      if (pool.used===pool.items.length) {
        const obj = pool.used ? pool.items[0].clone() : make(info);
        root.add(obj);
        pool.items.push(obj);
      }
      const obj = pool.items[pool.used++];
      obj.visible = obj.matrixWorldNeedsUpdate = true;
      obj.matrix.copy(base);
      const { kind, variant } = info.equipment;
      const { beat, moving, travel } = pose;
      for (const child of obj.children) {
        if (child.name==='wheel') child.rotation.x = travel / child.userData.radius;
        if (child.name==='crutch') {
          const i = child.userData.index;
          const [x,y,z] = info.hands[i];
          child.position.set(x,y+.038,z).applyMatrix4(bones[4+i*2]);
          child.rotation.x = (i ? -1 : 1) * Math.sin(beat)*moving*.23;
        }
      }
      if (kind==='cane') {
        const [x,y,z] = info.hands[1];
        obj.matrix.multiply(offset.makeTranslation(x,y+.038,z))
          .multiply(offset.makeRotationY(moving*(.28+.59*Math.sin(beat))))
          .multiply(offset.makeTranslation(-x,-y-.038,-z));
      } else if (kind==='walker' && (variant==='B'||variant==='D')) {
        obj.matrix.multiply(bones[4]);
      }
      if (info.equipment.kind==='bag' || info.equipment.kind==='torch') {
        const i = info.equipment.side===1 ? 0 : 1;
        const p = new Vector3(...rest.arms[i].palm).applyMatrix4(bones[4+2*i]);
        obj.matrix.multiply(offset.makeTranslation(p.x,p.y,p.z));
        if (kind==='bag') obj.matrix.multiply(offset.makeRotationX(.18*moving*Math.sin(beat-.65)*(i?-1:1)));
        else obj.matrix.multiply(offset.makeRotationX(-.28 + .12*Math.sin(beat)*moving));
      }
    },
  };
}
