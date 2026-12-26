// Public OSM context is kept separately from CT GIS source data under its own ODbL terms.
import {
  BufferGeometry, CanvasTexture, DoubleSide, Float32BufferAttribute, Group, LineBasicMaterial,
  LineSegments, Mesh, MeshBasicMaterial, ShapeUtils, Sprite, SpriteMaterial, Vector2,
} from 'three';

const same=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1];

function joinRings(segments) {
  const pool=segments.map(s=>s.filter(Boolean)).filter(s=>s.length>=2), rings=[];
  while(pool.length){
    const line=pool.pop();
    while(!same(line[0],line.at(-1))){
      const index=pool.findIndex(p=>same(p[0],line.at(-1))||same(p.at(-1),line.at(-1)));
      if(index<0)break;
      const next=pool.splice(index,1)[0];
      if(same(next.at(-1),line.at(-1)))next.reverse();
      line.push(...next.slice(1));
    }
    if(line.length>=4&&same(line[0],line.at(-1)))rings.push(line.slice(0,-1));
  }
  return rings;
}

function inside(point,ring){
  let yes=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [x,z]=ring[i],[a,b]=ring[j], [px,pz]=point;
    if((z>pz)!==(b>pz)&&px<(a-x)*(pz-z)/(b-z)+x)yes=!yes;
  }
  return yes;
}

function polygonData(f){
  if(f.geometry)return [joinRings([f.geometry]),[]];
  const outer=f.members?.filter(m=>m.role==='outer').map(m=>m.geometry)??[];
  const inner=f.members?.filter(m=>m.role==='inner').map(m=>m.geometry)??[];
  return [joinRings(outer),joinRings(inner)];
}

function fillPolygon(record,heightAt,positions,indices){
  const [outers,inners]=polygonData(record);
  for(const outer of outers){
    const holes=inners.filter(r=>inside(r[0],outer));
    const contour=outer.map(([x,z])=>new Vector2(x,z));
    const voids=holes.map(r=>r.map(([x,z])=>new Vector2(x,z)));
    const start=positions.length/3;
    const triangles=ShapeUtils.triangulateShape(contour,voids);
    const points=[...contour,...voids.flat()];
    for(const p of points)positions.push(p.x,heightAt(p.x,p.y)+.22,p.y);
    for(const t of triangles)indices.push(...t.map(i=>i+start));
  }
}

function linesFor(record,heightAt,positions){
  const lines=record.geometry?[record.geometry]:record.members?.map(m=>m.geometry)??[];
  for(const line of lines)for(let i=1;i<line.length;i++){
    if(!line[i-1]||!line[i])continue;
    for(const [x,z] of [line[i-1],line[i]])positions.push(x,heightAt(x,z)+.25,z);
  }
}

function center(record){
  if(record.position)return record.position;
  const points=(record.geometry??record.members?.flatMap(m=>m.geometry)??[]).filter(Boolean);
  if(!points.length)return null;
  return points.reduce(([x,z],p)=>[x+p[0]/points.length,z+p[1]/points.length],[0,0]);
}

function marker(name,x,z,heightAt) {
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=80;
  const c=canvas.getContext('2d');
  c.fillStyle='#152832e6';c.fillRect(0,0,512,80);
  c.strokeStyle='#a8c8c8';c.lineWidth=3;c.strokeRect(2,2,508,76);
  c.font='bold 30px sans-serif';c.textAlign='center';c.fillStyle='#f3f2df';
  c.fillText(name,256,51,490);
  const texture=new CanvasTexture(canvas);
  const sprite=new Sprite(new SpriteMaterial({map:texture,depthTest:false}));
  sprite.position.set(x,heightAt(x,z)+34,z);
  sprite.scale.set(150,23.4,1);
  return sprite;
}

export function makeContext(context,heightAt,names) {
  const root=new Group(), water=[], waterI=[], park=[], parkI=[], coast=[], labels=new Set();
  for(const f of context.features){
    const t=f.tags??{};
    if(t.natural==='water')fillPolygon(f,heightAt,water,waterI);
    if(t.leisure==='park'||t.name==='New Haven Green')fillPolygon(f,heightAt,park,parkI);
    if(t.natural==='coastline'||t.bridge||t.name==='Tomlinson Bridge'||t.name==='Grand Avenue Bridge'){
      linesFor(f,heightAt,coast);
    }
    if(names.includes(t.name)&&!labels.has(t.name)){
      const point=center(f);
      if(point){root.add(marker(t.name,...point,heightAt));labels.add(t.name);}
    }
  }
  const add=(p,i,color)=>{
    const geo=new BufferGeometry();
    geo.setAttribute('position',new Float32BufferAttribute(p,3));
    geo.setIndex(i);
    const mesh=new Mesh(geo,new MeshBasicMaterial({color,side:DoubleSide}));
    root.add(mesh);
  };
  add(water,waterI,0x427b8d);add(park,parkI,0x497c4b);
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(coast,3));
  root.add(new LineSegments(geo,new LineBasicMaterial({color:0x88b8c7})));
  return root;
}
