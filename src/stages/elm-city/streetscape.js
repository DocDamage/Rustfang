// Mapped centerlines and crossing geometry; paint layout is an explicit stylized gameplay interpretation.
const MAJOR=new Set(['primary','secondary','tertiary','trunk','motorway']);
export function elmStreets(plan){
  const land=plan.colliders.land,marks=[],props=[];
  const occupied=new Set();
  for(const f of plan.geo.osm.features){
    const t=f.tags,g=f.geometry;
    if(!g||g.length<2)continue;
    const crossing=t.footway==='crossing',main=MAJOR.has(t.highway);
    if(!crossing&&!main)continue;
    for(let j=1;j<g.length;j++){
      const a=g[j-1],b=g[j],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
      if(l<1)continue;
      const nx=dz/l,nz=-dx/l;
      const at=(d,o)=>[a[0]+dx*d/l+nx*o,a[1]+dz*d/l+nz*o];
      for(let d=1;d<l-1;d+=crossing?1.1:9){
        const [x,z]=at(d,0);
        if(![7,10].includes(land.coverAt(x,z)))continue;
        const end=Math.min(l,d+(crossing?.55:3.6)),width=crossing?1.3:.11;
        const color=crossing?0xe7dfc9:t.oneway==='yes'?0xd5cfc2:0xd8b465;
        marks.push({x,z,color,corners:[at(d,-width),at(d,width),at(end,width),at(end,-width)]});
      }
      if(!main||l<20||t.highway==='motorway')continue;
      for(let d=12;d<l;d+=55)for(const sign of [-1,1]){
        for(let o=3;o<=12;o+=.5){
          const [x,z]=at(d,sign*o);
          if(land.coverAt(x,z)!==8)continue;
          const key=Math.round(x/25)+','+Math.round(z/25);
          if(occupied.has(key))break;
          occupied.add(key);props.push({x,z,y:land.heightAt(x,z),kind:'lamp',yaw:Math.atan2(dx,dz)});
          break;
        }
      }
    }
  }
  plan.streetMarks=marks;
  // Bounded count for the original game's dynamic prop simulation.
  plan.props.push(...props.slice(0,260));
}
