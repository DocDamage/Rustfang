// Sample mapped rail layers near the GTFS alignment. Only the vertical profile is
// estimated. Distances for vehicle motion always come from the original polyline.
export function railProfiles(p){
  const cells=new Map(),key=(x,z)=>Math.floor(x/80)*1000+Math.floor(z/80);
  for(const [kind,layer,line] of p.nyc.tracks){
    if(kind!=='rail')continue;
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1].map(n=>n/4),[X,Z]=line[i].map(n=>n/4),u=X-x,v=Z-z;
      if(!u&&!v)continue;
      const part={x,z,u,v,layer};
      for(let a=Math.floor((Math.min(x,X)-35)/80);a<=Math.floor((Math.max(x,X)+35)/80);a++)
        for(let b=Math.floor((Math.min(z,Z)-35)/80);b<=Math.floor((Math.max(z,Z)+35)/80);b++){
          const k=a*1000+b;
          if(!cells.has(k))cells.set(k,[]);
          cells.get(k).push(part);
        }
    }
  }
  const land=p.colliders.land;
  function sample(x,z){
    let best=35**2,level=0;
    for(const r of cells.get(key(x,z))??[]){
      const a=x-r.x,b=z-r.z;
      const f=Math.max(0,Math.min(1,(a*r.u+b*r.v)/(r.u*r.u+r.v*r.v)));
      const d=(a-r.u*f)**2+(b-r.v*f)**2;
      if(d<best){best=d;level=r.layer;}
    }
    const ground=land.surfaceHeightAt(x,z);
    return {ground,level,y:level<0?ground-11.25:p.railSurface(x,z,level)+3.65};
  }
  return ({arc,path})=>{
    const length=arc.at(-1),n=Math.ceil(length/12),step=length/n,points=[];
    let i=1;
    for(let j=0;j<=n;j++){
      const d=j*step;
      while(i<arc.length-1&&arc[i]<d)i++;
      const [x,z]=path[i-1],t=(d-arc[i-1])/(arc[i]-arc[i-1]);
      points.push(sample(x+t*(path[i][0]-x),z+t*(path[i][1]-z)));
    }
    const h=points.map((_,j)=>{
      const window=points.slice(Math.max(0,j-4),j+5);
      return window.map(v=>v.y).sort((a,b)=>a-b)[window.length>>1];
    });
    // Blend the approaches without moving the stations or changing route length.
    const max=step*.045;
    for(let j=1;j<=n;j++)h[j]=Math.min(h[j],h[j-1]+max);
    for(let j=n-1;j>=0;j--)h[j]=Math.min(h[j],h[j+1]+max);
    for(let j=0;j<=n;j++){
      const pt=points[j];
      if(pt.level>=0&&pt.y>pt.ground+4)h[j]=Math.max(h[j],pt.y);
    }
    for(let j=1;j<=n;j++)h[j]=Math.max(h[j],h[j-1]-max);
    for(let j=n-1;j>=0;j--)h[j]=Math.max(h[j],h[j+1]-max);
    return d=>{
      const u=Math.min(n,d/step),j=Math.min(n-1,Math.floor(u)),t=u-j;
      const y=h[j]*(1-t)+h[j+1]*t;
      const ground=points[j].ground*(1-t)+points[j+1].ground*t;
      return {y,tunnel:y<ground+1.65};
    };
  };
}

// Some short road underpasses start at terrain level. Their lining can sit
// above the elevation raster. Use a shared clearance envelope for track and car.
export function railSurface(p){
  const tiles=new Map(),cell=x=>Math.floor(x/180);
  for(const {road,points} of p.bores)for(const pt of points){
    const y=pt.y+7.65;
    if(y<=pt.ground)continue;
    const radius=road.width/2+7;
    const point={x:pt.x,z:pt.z,y,radius};
    for(let i=cell(pt.x-210);i<=cell(pt.x+210);i++)
      for(let j=cell(pt.z-210);j<=cell(pt.z+210);j++){
        const key=i*1000+j;
        if(!tiles.has(key))tiles.set(key,[]);
        tiles.get(key).push(point);
      }
  }
  return (x,z,layer)=>{
    let y=p.colliders.land.surfaceHeightAt(x,z)+(layer>0?6.7:.1);
    for(const pt of tiles.get(cell(x)*1000+cell(z))??[]){
      if(pt.y>y)y=Math.max(y,pt.y-.045*Math.max(0,Math.hypot(x-pt.x,z-pt.z)-pt.radius));
    }
    return y;
  };
}
