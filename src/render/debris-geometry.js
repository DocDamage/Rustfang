import { BufferGeometry, Float32BufferAttribute, Matrix4, Vector3 } from 'three';
import { shardUv } from './debris-texture.js';

const sides = [
  [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1],
];
// Planes leave a flat bearing patch on each collider side, with broad breaks and small chips between.
const cuts = [
  [1, .61, -.19, .51],
  [-.46, .71, 1, .69],
  [-1, .16, -.63, .65],
  [.31, -.44, 1, .68],
  [.17, -.78, -.67, .66],
  [-.84, .29, .63, .79],
  [.91, .18, .76, .86],
];
const planes = [...sides.map(([x,y,z]) => [x,y,z,.5]), ...cuts]
  .map(([x,y,z,d]) => ({ n: new Vector3(x,y,z), d }));
const edgeTolerance = 1e-7;

// Permute the normalized fragment before instance scaling. It stays inside the same box.
const turns = [0, 1, 2, 3].map(i => new Matrix4().makeRotationY(i*Math.PI/2));

export function shardTurn([x,y,z],tint){
  const hash=Math.imul(Math.round(x*256),73856093)^Math.imul(Math.round(y*256),19349663)
    ^Math.imul(Math.round(z*256),83492791)^tint;
  return turns[(hash^(hash>>>8)^(hash>>>16))&3];
}

function corners(){
  const vertices = [];
  for (const [i, a] of planes.entries()) for (let j=i+1; j<planes.length; j++) {
    const b=planes[j];
    for (let k=j+1; k<planes.length; k++) {
      const c=planes[k];
      const pos=b.n.clone().cross(c.n);
      const det=a.n.dot(pos);
      if (Math.abs(det)<edgeTolerance) continue;
      pos.multiplyScalar(a.d).addScaledVector(c.n.clone().cross(a.n),b.d)
        .addScaledVector(a.n.clone().cross(b.n),c.d).divideScalar(det);
      if (planes.every(p=>p.n.dot(pos)<=p.d+edgeTolerance)) vertices.push(pos);
    }
  }
  return vertices;
}

function facePoints(vertices, plane, t, b){
  const face=vertices.filter(v=>Math.abs(plane.n.dot(v)-plane.d)<edgeTolerance);
  const center=face.reduce((sum,v)=>sum.add(v),new Vector3()).divideScalar(face.length);
  const angle=v=>Math.atan2(b.dot(v)-b.dot(center),t.dot(v)-t.dot(center));
  return face.sort((a,b)=>angle(a)-angle(b));
}

export function fracturedShard(){
  const vertices=corners(),position=[],normal=[],uv=[],index=[];
  for (const [i,plane] of planes.entries()) {
    const n=plane.n.clone().normalize();
    const axis=new Vector3(Math.abs(n.x)<.9?1:0,Math.abs(n.x)<.9?0:1,0);
    const t=axis.cross(n).normalize(),b=n.clone().cross(t);
    const face=facePoints(vertices,plane,t,b),first=position.length/3;
    for (const v of face) {
      position.push(v.x,v.y,v.z);
      normal.push(n.x,n.y,n.z);
      shardUv(uv,(i<sides.length?0:2)+(i&1),.5+t.dot(v)*.70,.5-b.dot(v)*.70);
    }
    for (let i=1; i<face.length-1; i++) index.push(first,first+i,first+i+1);
  }
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(position,3));
  geo.setAttribute('normal',new Float32BufferAttribute(normal,3));
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2));
  geo.setIndex(index);
  return geo;
}
