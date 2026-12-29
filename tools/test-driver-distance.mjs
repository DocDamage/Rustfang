import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Box3,Matrix4,PerspectiveCamera,Triangle,Vector3} from 'three';
import {prepareSculpt,sculptOf} from '../src/drivers/sculpts.js';
import {buildDriver} from '../src/drivers/rig.js';

const profiles={
  earthmover:{head:[.262,.286,.286,.307],jaw:[.044,.054],knee:[.468,.482]},
  machwraith:{head:[.158,.178,.258,.285],jaw:[.041,.047],knee:[.597,.613]},
  blacktop:{head:[.137,.149,.223,.241],jaw:[.043,.046],knee:[.562,.574]},
  warbringer:{head:[.152,.165,.228,.244],jaw:[.043,.046],knee:[.529,.535]},
  railreaper:{head:[.140,.149,.251,.262],jaw:[.047,.050],knee:[.568,.572]},
  hellblock:{head:[.21,.245,.305,.32],jaw:[.05,.057],knee:[.5,.62]},
  sawtooth:{head:[.17,.196,.245,.28],jaw:[.042,.045],knee:[.63,.65]},
  pallbearer:{head:[.134,.169,.255,.289],jaw:[.034,.038],knee:[.70,.78]},
  gallows:{head:[.18,.205,.283,.302],jaw:[.05,.055],knee:[.59,.625]},
  greasetrap:{head:[.255,.275,.348,.366],jaw:[.057,.067],knee:[.46,.48]},
  skidrift:{head:[.140,.151,.233,.244],jaw:[.044,.052],knee:[.547,.563]},
  skyreaver:{head:[.25,.41,.225,.34],jaw:[.035,.041],knee:[.625,.646]},
  tombhaul:{head:[.257,.305,.327,.373],jaw:[.053,.061],knee:[.625,.646]},
  guttermaw:{head:[.456,.548,.564,.591],jaw:[.090,.096],knee:[.330,.353]}
};
const between=(v,range)=>v>range[0]&&v<range[1];

function wristCoverage(position,bones,key,radius=.067){
  for(const side of [0,1]){
    const wrist=bones['wrist'+side].getWorldPosition(new Vector3());
    const covered=[false,false,false,false];
    const offsets=[-.02,.02,.051,.08];
    for(let i=0;i<position.count;i++){
      const radial=Math.hypot(position.getX(i)-wrist.x,position.getZ(i)-wrist.z);
      if(radial<.012||radial>radius)continue;
      for(const [j,offset] of offsets.entries()){
        if(Math.abs(position.getY(i)-wrist.y-offset)<.011)covered[j]=true;
      }
    }
    assert(covered.every(Boolean),key+' cuff and wrist coverage');
  }
}

function fittedGrip(rig,parts,key){
  const {position,skinIndex,skinWeight}=parts.body.attributes;
  const v=new Vector3(),near=new Vector3(),inv=new Matrix4(),tri=new Triangle();
  for(const side of [0,1]){
    const wrist=rig.bones['wrist'+side];
    const wristId=parts.figure.bones.findIndex(([name])=>name==='wrist'+side);
    const wp=wrist.getWorldPosition(new Vector3());
    const origin=new Vector3(...parts.figure.grip[side]);
    for(const item of rig.limbs[side].items.slice(0,3)){
      const mesh=item.children[0],tool=mesh.geometry.attributes.position;
      assert.equal(item.parent,wrist);
      assert(item.getWorldPosition(v).distanceTo(origin)<1e-5,key+' grip origin');
      inv.copy(mesh.matrixWorld).invert();
      const fingers=[],triangles=[];
      for(let i=0;i<position.count;i++){
        if(skinIndex.getX(i)!==wristId||skinWeight.getX(i)<.91||position.getY(i)>.98*wp.y-.024)continue;
        v.fromBufferAttribute(position,i).applyMatrix4(inv);
        if(side===0&&(v.y>-.024||v.y<-.109||v.z<-.086||v.z>.032))continue;
        if(side===1&&(v.z<-.083||v.z>.10||Math.hypot(v.x,v.y)>.041))continue;
        fingers.push(v.clone());
      }
      for(let i=0;i<tool.count;i+=3){
        tri.a.fromBufferAttribute(tool,i);tri.b.fromBufferAttribute(tool,i+1);tri.c.fromBufferAttribute(tool,i+2);
        tri.getMidpoint(v);
        if(side===0&&(v.y>-.023||v.y<-.112||v.z<-.086||v.z>.013))continue;
        if(side===1&&(v.z<-.106||v.z>.098||Math.hypot(v.x,v.y)>.038))continue;
        triangles.push(tri.clone());
      }
      let thumb=Infinity,fingertips=Infinity;
      for(const p of fingers){
        let distance=Infinity;
        for(const t of triangles)distance=Math.min(distance,t.closestPointToPoint(p,near).distanceToSquared(p));
        const transverse=side===0?-p.x:p.x;
        if(transverse>.010)fingertips=Math.min(fingertips,distance);
        if(transverse<-.010)thumb=Math.min(thumb,distance);
      }
      assert(fingers.length>80,key+' weighted grip vertices');
      assert(Math.sqrt(Math.max(thumb,fingertips))*item.scale.x<.0045,key+' thumb and fingertips fit the grip');
    }
  }
}

let gusRest,jetRest,ginoRest,nellRest,leonRest,idaRest,dellaRest;
for(const [id,profile] of Object.entries(profiles))for(const alt of [false,true]){
  const key=alt?id+'-alt':id;
  const data=readFileSync(new URL('../assets/drivers/'+key+'.rfm',import.meta.url));
  globalThis.RUSTFANG_SCULPTS={[key]:data.toString('base64')};
  await prepareSculpt(id,alt);
  delete globalThis.RUSTFANG_SCULPTS;
  const a=buildDriver(id,alt),b=buildDriver(id,alt),camera=new PerspectiveCamera(42,1,.04,500);
  const parts=sculptOf({id,alt});
  const {figure}=parts;
  assert(figure.portrait);
  assert.equal(figure.distance.length,2);
  if(id==='earthmover'){
    assert.equal(figure.chains.length,2,key+' two scalp and nape chains');
    assert(figure.chains.every(c=>c.kind==='hair'&&c.bones.length===2));
    const local=new Set(figure.chains.flatMap(chain=>chain.bones));
    const fit={pivots:figure.bones.filter(([name])=>!local.has(name)),grips:figure.grip};
    if(alt)assert.deepEqual(fit,gusRest,key+' common pivots and grips');
    else gusRest=fit;
    wristCoverage(parts.body.attributes.position,a.bones,key,.081);
    fittedGrip(a,parts,key);
  }
  if(id==='machwraith'){
    assert.equal(figure.chains.filter(c=>c.kind==='cloth').length,2,key+' fitted garment tails');
    assert.equal(figure.chains.filter(c=>c.kind==='hair').length,alt?5:3,key+' hair and crest');
    const chains=new Set(figure.chains.flatMap(chain=>chain.bones));
    const fit={pivots:figure.bones.filter(([name])=>!chains.has(name)),grips:figure.grip};
    if(alt)assert.deepEqual(fit,jetRest,key+' common pivots and grips');
    else jetRest=fit;
    wristCoverage(parts.body.attributes.position,a.bones,key);
    fittedGrip(a,parts,key);
  }
  if(id==='skidrift'){
    const cloth=figure.chains.filter(chain=>chain.kind==='cloth');
    assert.equal(cloth.length,alt?2:1,key+' coat chains');
    const chains=new Set(figure.chains.flatMap(chain=>chain.bones));
    const shared=figure.bones.filter(([name])=>!chains.has(name));
    if(alt)assert.deepEqual(shared,nellRest,key+' common pivots');
    else nellRest=shared;
  }
  if(id==='skyreaver'){
    assert.equal(figure.chains.filter(c=>c.kind==='cloth').length,alt?4:2,key+' scarf or coat panels');
    assert.equal(figure.chains.filter(c=>c.kind==='hair').length,2,key+' crest chains');
    assert(figure.chains.every(chain=>[2,3].includes(chain.bones.length)));
    wristCoverage(parts.body.attributes.position,a.bones,key,.081);
  }
  if(id==='tombhaul'){
    assert.equal(figure.chains.filter(c=>c.kind==='cloth').length,alt?4:2,key+' kilt chains');
    assert.equal(figure.chains.filter(c=>c.kind==='hair').length,2,key+' mane chains');
    assert(figure.chains.every(chain=>chain.bones.length===2));
    wristCoverage(parts.body.attributes.position,a.bones,key,.081);
  }
  if(id==='blacktop'){
    const cloth=figure.chains.filter(c=>c.kind==='cloth');
    const hair=figure.chains.filter(c=>c.kind==='hair');
    assert.equal(cloth.length,1,key+' weighted garment');
    assert.equal(cloth[0].bones.length,3,key+' layered cloth');
    assert.equal(hair.length,alt?2:1,key+' fitted hair');
    const names=new Set(figure.chains.flatMap(chain=>chain.bones));
    const shared=figure.bones.filter(([name])=>!names.has(name));
    const fit={pivots:shared,grips:figure.grip};
    if(alt)assert.deepEqual(fit,leonRest,key+' common pivots and grips');
    else leonRest=fit;
    wristCoverage(parts.body.attributes.position,a.bones,key);
  }
  if(id==='warbringer'){
    const cloth=figure.chains.filter(c=>c.kind==='cloth');
    const hair=figure.chains.filter(c=>c.kind==='hair');
    assert.equal(cloth.length,2,key+' field or siege coat chains');
    assert.equal(hair.length,2,key+' temple hair chains');
    assert(cloth.every(c=>c.bones.length===3)&&hair.every(c=>c.bones.length===2));
    const secondary=new Set(figure.chains.flatMap(c=>c.bones));
    const shared=figure.bones.filter(([name])=>!secondary.has(name));
    const fit={pivots:shared,grips:figure.grip};
    if(alt)assert.deepEqual(fit,idaRest,key+' common pivots and grips');
    else idaRest=fit;
    wristCoverage(parts.body.attributes.position,a.bones,key);
  }
  if(id==='railreaper'){
    const cloth=figure.chains.filter(c=>c.kind==='cloth');
    const hair=figure.chains.filter(c=>c.kind==='hair');
    assert.deepEqual(cloth.map(c=>c.bones.length).sort(),[2,3,3],key+' watch and coat chains');
    assert.deepEqual(hair.map(c=>c.bones.length),[2,2],key+' separate curls');
    const secondary=new Set(figure.chains.flatMap(c=>c.bones));
    const fit={pivots:figure.bones.filter(([bone])=>!secondary.has(bone)),grips:figure.grip};
    if(alt)assert.deepEqual(fit,dellaRest,key+' shared clockwork joints and grip axes');
    else dellaRest=fit;
    wristCoverage(parts.body.attributes.position,a.bones,key);
  }
  if(id==='gallows'&&alt)assert(figure.chains.some(chain=>chain.kind==='cloth'&&chain.bones.length===3));
  if(id==='guttermaw'){
    assert.equal(figure.chains.length,alt?6:1,key+' belt cloth chains');
    assert(figure.chains.every(chain=>chain.kind==='cloth'&&chain.bones.length===2));
    wristCoverage(parts.body.attributes.position,a.bones,key,.081);
  }
  if(id==='greasetrap'){
    assert(figure.chains.some(chain=>chain.kind==='cloth'&&chain.bones.length===3),key+' apron rig');
    const hat=figure.chains.find(chain=>chain.kind==='hair')?.bones??[];
    assert.equal(hat.length,alt?0:2,key+' toque folds');
    const shared=figure.bones.filter(([name])=>!hat.includes(name));
    if(alt)assert.deepEqual(shared,ginoRest,key+' pivots must match the default costume');
    else ginoRest=shared;
  }
  // The head silhouette and jaw pivot must agree with the expression bake.
  const {position,finishKind,skinIndex,skinWeight}=parts.face.attributes;
  const anchors=new Set();
  const bounds=new Box3(),v=new Vector3();
  const skullY={skyreaver:1.82,tombhaul:1.74,machwraith:1.756,earthmover:1.432}[id]??-Infinity;
  const skullKind=id==='skyreaver'?3:1;
  for(let i=0;i<position.count;i++){
    if(position.getY(i)>=skullY&&finishKind.getX(i)===skullKind)
      bounds.expandByPoint(v.fromBufferAttribute(position,i));
    if(finishKind.getX(i)===8){
      assert.equal(skinWeight.getX(i),1,key+' bill or tooth must be rigid');
      anchors.add(figure.bones[skinIndex.getX(i)][0]);
    }
  }
  assert.deepEqual(anchors,new Set(['jaw','face']),key+' upper and lower rigid anatomy');
  const head=bounds.getSize(v);
  assert(between(head.x,profile.head.slice(0,2))&&between(head.y,profile.head.slice(2)),key+' head dimensions');
  const jaw=a.bones.jaw.getWorldPosition(new Vector3());
  const pivot=a.bones.face.getWorldPosition(new Vector3());
  const jawRise=jaw.y-pivot.y;
  assert(between(jawRise,profile.jaw),key+' jaw pivot');
  if(id==='greasetrap')assert(between(jaw.z-pivot.z,[.020,.024]),key+' jaw pivot depth');
  const knee=a.bones.knee0.getWorldPosition(new Vector3());
  assert(between(knee.y,profile.knee),key+' knee');
  if(['pallbearer','gallows','greasetrap','skidrift'].includes(id))
    wristCoverage(parts.body.attributes.position,a.bones,key);
  const shoulder=new Vector3(0,1.48,0);
  b.root.position.x=17;
  for(const rig of [a,b])rig.root.updateMatrixWorld(true);
  camera.position.copy(shoulder);camera.position.z=2;
  camera.updateMatrixWorld();
  for(const [i,{name,indices}] of figure.parts.entries()){
    const find=rig=>rig.root.children.find(o=>o.isSkinnedMesh&&o.name===name);
    const geo=parts[name],hi=find(a),lo=find(b);
    assert.equal(hi.geometry,geo);
    assert.equal(hi.geometry,lo.geometry);
    assert.equal(geo.index.count,indices+figure.distance[i]);
    assert.equal(geo.userData.closeCount,indices);
    assert(figure.distance[i]<indices*.43);
    const kinds=geo.attributes.finishKind.array;
    if((id==='warbringer'||id==='railreaper')&&name==='body'){
      const weights=geo.attributes.skinWeight.array,joints=geo.attributes.skinIndex.array;
      const use=new Float64Array(figure.bones.length);
      for(let j=0;j<weights.length;j++)use[joints[j]]+=weights[j]/255;
      for(const [idx,[bone]] of figure.bones.entries()){
        if(bone.startsWith('coat '))assert(use[idx]>30,key+' meaningful drape coverage on '+bone);
        if(bone.startsWith('Della tail ')||bone.startsWith('Della watch ')){
          assert(use[idx]>20,key+' meaningful clockwork drape coverage on '+bone);
        }
      }
    }
    if(id==='tombhaul'&&name==='body'){
      let skin=0;
      for(let j=0;j<indices;j+=3)if(kinds[geo.index.array[j]]===2)skin++;
      assert(skin>17000,key+' exposed limbs use skin shading');
    }
    const far=geo.index.array.subarray(indices);
    // Triangles must never join two different materials or lose the animated regions.
    for(let j=0;j<far.length;j+=3){
      assert.equal(kinds[far[j]],kinds[far[j+1]]);
      assert.equal(kinds[far[j]],kinds[far[j+2]]);
    }
    assert.deepEqual(new Set(Array.from(far,v=>kinds[v])),new Set(kinds));
    const deltas=geo.morphAttributes.position??[];
    assert.equal(deltas.length,name==='face'?5:id==='hellblock'&&!alt?6:0);
    for(const delta of deltas){
      assert(far.some(v=>delta.getX(v)||delta.getY(v)||delta.getZ(v)),delta.name);
    }
    for(const pass of ['Render','Shadow']){
      for(const rig of [hi,lo,hi]){
        rig['onBefore'+pass](null,null,camera);
        const distant=rig===lo;
        assert.equal(geo.drawRange.start,distant?indices:0);
        assert.equal(geo.drawRange.count,distant?figure.distance[i]:indices);
        rig['onAfter'+pass]();
        assert.deepEqual(geo.drawRange,{start:0,count:indices});
      }
    }
    console.log(key,name,indices/3,'near',far.length/3,'far');
  }
}
console.log('PASS knee alignment, animation coverage, material boundaries and shared render and shadow ranges');
