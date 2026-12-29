// A single vertex-colored draw per accessory, with a baked soft key and darker undersides.
import { BufferGeometry, CatmullRomCurve3, Color, DoubleSide, Float32BufferAttribute, Mesh,
  MeshBasicMaterial, SphereGeometry, TubeGeometry, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function sewingKit() {
  const coords=[],colors=[],indices=[];
  function add(g,color,x=0,y=0,z=0) {
    const start=coords.length/3, c=new Color('#'+color);
    const {position:p,normal:n}=g.attributes;
    for (let i=0;i<p.count;i++) {
      const light=.68+.32*n.getY(i)-.16*n.getX(i)+.12*n.getZ(i);
      colors.push(light*c.r,light*c.g,light*c.b);
      coords.push(p.getX(i)+x,p.getY(i)+y,p.getZ(i)+z);
    }
    if (g.index) for(const i of g.index.array) indices.push(start+i);
    else for(let i=0;i<p.count;i++) indices.push(start+i);
    g.dispose();
  }
  function pad(c,x,y,z,w,h,d,r=.013,angle=0) {
    add(new RoundedBoxGeometry(w,h,d,1,Math.max(0,r)).rotateZ(angle),c,x,y,z);
  }
  function bead(c,x,y,z,w,h=w,d=w) {
    add(new SphereGeometry(1,12,8).scale(w,h,d),c,x,y,z);
  }
  function cord(c,r,path,closed=false) {
    const curve=new CatmullRomCurve3(path.map(p=>new Vector3(...p)),closed);
    add(new TubeGeometry(curve,Math.max(8,path.length*2),r,6,closed),c);
  }
  function surface(c,cols,rows,point) {
    const pos=[],idx=[];
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++) {
      pos.push(...point(i/cols,j/rows,j));
      if(!i||!j)continue;
      const a=j*(cols+1)+i,b=a-cols-1;
      idx.push(b-1,b,a,b-1,a,a-1);
    }
    const g=new BufferGeometry();
    g.setAttribute('position',new Float32BufferAttribute(pos,3));
    g.setIndex(idx);
    g.computeVertexNormals();
    add(g,c);
  }
  function finish() {
    const g=new BufferGeometry();
    g.setAttribute('position',new Float32BufferAttribute(coords,3));
    g.setAttribute('color',new Float32BufferAttribute(colors,3));
    g.setIndex(indices);
    return new Mesh(g,new MeshBasicMaterial({vertexColors:true,side:DoubleSide}));
  }
  return {add,bead,pad,cord,surface,finish};
}
