// Use the unused range above unity in the existing gloss attribute. Avoid widening each rigid vertex.
export const SURFACE = {
  stock:0, steel:1, chrome:2, iron:3, copper:4, brass:4, bronze:4, gold:4, rubber:5, glass:6,
  leather:7, rim:8, bare:8, tyre:9, disc:10, fastener:11, rubberSeal:12, mirror:13, wiper:14, butterfly:15,
};
const lamps = {lamp:1, tail:2, amber:3, bulb:1, beacon:3, eye:4, ember:5, fire:5, core:5};

function stamp(g,code) {
  const {finish}=g.attributes;
  for(let i=0;i<finish.count;i++)finish.setX(i,finish.getX(i)+code*2);
}

// The widest continuous rubber shell supplies the wheel coordinates, including on a dual rear axle.
function tyreSize(list) {
  let largest=0,result;
  for(const {geo:g,key} of list){
    if(key!=='rubber')continue;
    const {max:p,min:q}=g.boundingBox;
    const r=Math.min(p.y-q.y,p.z-q.z)*.5;
    if(r<.094||r<=largest||p.x-q.x<.045||Math.hypot(p.y+q.y,p.z+q.z)>r*.18)continue;
    largest=r;
    result={r,h:(p.x-q.x)*.5,c:(p.x+q.x)*.5};
  }
  return result;
}

function tyreCoords(g,size,layer) {
  const {position:p,skin}=g.attributes;
  const {r,h,c}=size;
  for(let i=0;i<p.count;i++){
    const radial=Math.hypot(p.getY(i),p.getZ(i))/r;
    skin.setXYZ(i,(p.getX(i)-c)/h,radial,layer);
  }
}

// Normalize each light separately, with the shortest dimension pointing along the reflector axis.
function reflector(g,code) {
  const {max,min}=g.boundingBox;
  const [axis]=['z','x','y'].sort((a,b)=>max[a]-min[a]-(max[b]-min[b]));
  const [u,v]=axis==='z'?['x','y']:axis==='x'?['z','y']:['x','z'];
  const {position:p,skin}=g.attributes;
  const coord=(a,i)=>(p.array[i*3+'xyz'.indexOf(a)]-min[a])/Math.max(.001,max[a]-min[a]);
  const {finish}=g.attributes;
  for(let i=0;i<p.count;i++){
    // Lamp materials have no skin texture. Preserve the layer index for the garage.
    skin.setX(i,coord(u,i)*2-1);
    skin.setY(i,coord(v,i)*2-1);
    finish.setX(i,code);
  }
}

export function prepareFinishes(part,out,skins) {
  const tyre=part.axle&&tyreSize(out.solid);
  for(const {geo,key,finish,sweep} of out.solid){
    let type=finish??key;
    if(key==='glass'&&/mirror/i.test(part.name))type='mirror';
    if(tyre&&key==='rubber'&&!finish){
      type='tyre';
      tyreCoords(geo,tyre,skins.layerOf('tyre'));
    }
    // The blade has no cut edges or decal. Store its hinge and sweep plane in the spare fields.
    if(sweep){
      const {crease,skin}=geo.attributes;
      const {pivot:[x,y,z],slope,angle}=sweep;
      const side=part.side<0?-1:1;
      for(let i=0;i<crease.count;i++){
        crease.setXYZ(i,x*side,y,z);
        skin.setXYZ(i,slope,angle*side,0);
      }
    }
    if(type==='disc'){
      const {position:p,skin}=geo.attributes;
      const r=geo.boundingBox.max.y;
      for(let i=0;i<p.count;i++)skin.setXYZ(i,p.getY(i)/r,p.getZ(i)/r,0);
    }
    if(SURFACE[type])stamp(geo,SURFACE[type]);
  }
  for(const {geo,key} of out.bright)reflector(geo,lamps[key]??0);
}
