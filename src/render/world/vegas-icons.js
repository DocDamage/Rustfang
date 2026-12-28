const pink=0xff2578,ice=0x64ebff,gold=0xffb541,steel=0x4e4361,white=0xffefc8,tau=Math.PI*2;
function pyramid({face,beam,box},x,z){
  const top=[x,105,z];
  const corners=[[-94,-94],[94,-94],[94,94],[-94,94]].map(([a,b])=>[x+a,0,z+b]);
  for(let i=0;i<4;i++){
    const a=corners[i],b=corners[(i+1)%4];
    face([a,top,b],0x1c2b52);
    beam(a,top,.58,ice,1);
    for(let j=1;j<30;j++){
      const at=p=>p.map((v,k)=>v+(top[k]-v)*j/30);
      beam(at(a),at(b),.21,j%5?0x30538c:0x2475ac,1);
    }
  }
  box(x,105,z,5,3,5,white,1);beam(top,[x,550,z],1.55,white,1);
}
function paris({beam,box},x,z,detail){
  const tiers=[[0,32,4],[44,14,3],[56,11,2.2],[90,5,1.4],[143,2,.7]];
  for(const s of [-1,1])for(const t of [-1,1]){
    for(let i=1;i<tiers.length;i++){
      const [y,r,d]=tiers[i-1],[Y,R,D]=tiers[i];
      const pt=(k,u,v)=>{
        const w=r+(R-r)*k,b=d+(D-d)*k;
        return [x+s*w+u*b,y+(Y-y)*k,z+t*w+v*b];
      };
      for(const u of [-1,1])for(const v of [-1,1]){
        beam(pt(0,u,v),pt(1,u,v),.43,gold,1);
        const n=detail?8:3;
        for(let j=0;j<n;j++)beam(pt(j/n,u,v),pt((j+1)/n,-u,v),.21,white,1);
      }
      const n=detail?10:4;
      for(let j=0;j<n;j++)beam(pt(j/n,0,0),pt((j+1)/n,0,0),d,0x9f5739);
    }
    for(let j=0;j<10;j++){
      const point=k=>[x+s*(31-3.1*k),10+29*Math.sqrt(1-(1-.1*k)**2),z+t*(29-k)];
      beam(point(j),point(j+1),.86,gold,1);
    }
  }
  for(const [y,r] of [[46,44],[58,29],[90,16],[143,11]]){
    box(x,y,z,r,3,r,steel);box(x,y+1.6,z,r+.5,.54,r+.5,gold,1);
    for(let i=-4;i<=4;i++)box(x+r*i/10,y,z+r/2,.65,1.6,.4,white,1);
  }
  beam([x,143,z],[x,166,z],1,white,1);
}
function wheel({beam,box},x,z){
  for(const s of [-1,1])for(const t of [-1,1])beam([x+s*24,0,z+t*5],[x,85,z],2.7,0xced1da);
  box(x,85,z,10,9,13,white,1);
  const pt=(i,r,d)=>[x+r*Math.cos(tau*i/112),85+r*Math.sin(tau*i/112),z+d];
  for(let i=0;i<112;i++){
    for(const d of [-1,1])beam(pt(i,76,d),pt(i+1,76,d),.75,d>0?pink:ice,1);
    if(i%4===0){
      beam([x,85,z],pt(i,76,0),.21,white,1);
      const [u,y]=pt(i,80,0);
      box(u,y,z,5.5,4.4,6,steel);box(u,y,z,5.8,2.6,6.3,i%8?ice:pink,1);
    }
  }
}
function sphere({drum},x,z,detail){
  const n=detail?40:22;
  for(let i=0;i<n;i++){
    const a=-.53+2.1*i/n,b=-.53+2.1*(i+1)/n;
    drum(x,z,40+79*Math.sin(a),40+79*Math.sin(b),79*Math.cos(a),79*Math.cos(b),n*2,0x131325,4);
  }
  drum(x,z,0,4,71,71,60,ice,1);
}
function needle({drum,beam},x,z){
  drum(x,z,0,239,18,11,12,0x918ba3);
  for(let i=0;i<3;i++){
    const c=Math.cos(i*tau/3),s=Math.sin(i*tau/3);
    beam([x+16*c,0,z+16*s],[x+11*c,238,z+11*s],2.4,white,1);
  }
  drum(x,z,228,249,11,27,26,0x916b80);drum(x,z,249,269,27,17,26,steel,2);
  for(let i=0;i<5;i++)drum(x,z,248+i*4,249+i*4,28-2*i,28-2*i,26,i%2?ice:pink,1);
  drum(x,z,269,350,5,.6,10,white,1);drum(x,z,343,352,1.3,1,8,pink,1);
}
function jets(q,x,z,rim=true){
  const {beam}=q;
  for(let i=-24;i<=24;i++){
    const u=x+35*Math.cos(i*.12),v=z+5*i;
    for(const s of [-1,1]){
      const pt=k=>[u+s*21*k,Math.sin(k*Math.PI)*(22+14*Math.cos(i*.29))-.28,v+k*2];
      for(let j=0;j<8;j++)beam(pt(j/8),pt((j+1)/8),.3,ice,6);
    }
  }
  if(!rim)return;
  for(let i=0;i<144;i++){
    const edge=(k,r)=>[x+(110+r)*Math.cos(k*tau/144),.08,z+(161+r)*Math.sin(k*tau/144)];
    q.face([edge(i,0),edge(i,4),edge(i+1,4),edge(i+1,0)],0x93656a);
    q.beam(edge(i,1),edge(i+1,1),.22,gold,1);
  }
}
function canopy({beam,face},x,z){
  for(const s of [-1,1])beam([x,0,z+18*s],[x,21,z+18*s],.9,steel);
  const p=(u,i)=>[x+u,20+7*Math.sin(i*Math.PI/16),z-18*Math.cos(i*Math.PI/16)];
  for(let i=0;i<16;i++){
    face([p(-28,i),p(28,i),p(28,i+1),p(-28,i+1)],0x18132a,5);
    for(let j=-28;j<28;j+=14)beam(p(j,i),p(j,i+1),.24,j===0?white:steel,j===0?1:0);
    if(i%4===0)beam(p(-28,i),p(28,i),.29,ice,1);
  }
}
export const icons={pyramid,paris,wheel,sphere,needle,jets,canopy};
