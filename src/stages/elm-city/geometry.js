// Convert authoritative horizontal footprint rings and estimated lidar roof elevations into renderable tiles.
// Coordinates stay in metres. Inputs with no roof sample remain unextruded and are separately reported.
import { BufferGeometry, Float32BufferAttribute, ShapeUtils, Vector2 } from 'three';
import { decodeTerrain, terrainHeight } from './load.js';

function indexed(positions,indices) {
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function steps(count,stride) {
  const points=[];
  for(let i=0;i<count;i+=stride) points.push(i);
  if(points.at(-1)!==count-1) points.push(count-1);
  return points;
}

export function terrainGeometry(grid,stride=1) {
  const rows=steps(grid.rows,stride), cols=steps(grid.cols,stride), p=[],indices=[];
  for(const r of rows)for(const c of cols)p.push(grid.origin[0]+c*grid.step,
    grid.samples[r*grid.cols+c],grid.origin[1]+r*grid.step);
  for(let r=0;r<rows.length-1;r++)for(let c=0;c<cols.length-1;c++){
    const i=r*cols.length+c, j=i+cols.length;
    indices.push(i,j,i+1,i+1,j,j+1);
  }
  return indexed(p,indices);
}

function ringVertices(ring) {
  const v=ring.map(([x,z])=>new Vector2(x,z));
  if(v.length>1&&v[0].equals(v.at(-1)))v.pop();
  return v;
}

function polygon(p,indices,rings,base,roof) {
  const contour=ringVertices(rings[0]), holes=rings.slice(1).map(ringVertices).filter(v=>v.length>=3);
  if(contour.length<3)return;
  const faces=ShapeUtils.triangulateShape(contour,holes);
  const all=[...contour,...holes.flat()], offset=p.length/3;
  for(const v of all)p.push(v.x,roof,v.y);
  for(const [a,b,c] of faces){
    const A=all[a],B=all[b],C=all[c];
    const cross=(B.x-A.x)*(C.y-A.y)-(B.y-A.y)*(C.x-A.x);
    indices.push(offset+a,offset+(cross>0?c:b),offset+(cross>0?b:c));
  }
  // Independent vertices preserve crisp roof/wall edges. Double-sided preview material handles winding.
  for(const ring of [contour,...holes])for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],k=p.length/3;
    p.push(a.x,base,a.y,b.x,base,b.y,b.x,roof,b.y,a.x,roof,a.y);
    indices.push(k,k+1,k+2,k,k+2,k+3);
  }
}

export function footprintGeometry(records,grid) {
  const p=[],indices=[],missing=[];
  for(const [id,base,roof,samples,polygons] of records){
    if(!samples||!Number.isFinite(base)||!Number.isFinite(roof)){
      for(const rings of polygons)for(const ring of rings)for(let i=1;i<ring.length;i++){
        for(const [x,z] of [ring[i-1],ring[i]])missing.push(x,terrainHeight(grid,x,z)+.12,z);
      }
      continue;
    }
    for(const rings of polygons)polygon(p,indices,rings,base,roof);
  }
  const outlines=new BufferGeometry();
  outlines.setAttribute('position',new Float32BufferAttribute(missing,3));
  return { buildings:indexed(p,indices), unmeasured:outlines };
}

export function roadGeometry(records,grid,heightAt= (x,z)=>terrainHeight(grid,x,z)) {
  const positions=[];
  for(const [, ,lines] of records)for(const line of lines)for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],segments=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/4));
    for(let j=0;j<segments;j++)for(const share of [j/segments,(j+1)/segments]){
      const x=a[0]+(b[0]-a[0])*share,z=a[1]+(b[1]-a[1])*share;
      positions.push(x,heightAt(x,z)+.18,z);
    }
  }
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
  return geometry;
}

export function buildElmTile(data,grid=decodeTerrain(data.terrain),stride=1,heightAt) {
  return { terrain:terrainGeometry(grid,stride), ...footprintGeometry(data.buildings,grid),
    roads:roadGeometry(data.roads,grid,heightAt) };
}
