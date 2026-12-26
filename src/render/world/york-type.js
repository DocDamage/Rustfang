// Narrow capitals drawn directly into the world mesh so lettering works without a system font.
const letters={
  A:'60020464 4143',B:'60000314243330 3344536360',C:'14030010606354',
  D:'60000314546360',E:'04006064 3033',F:'600004 3033',G:'140300106063543432',
  H:'0060 0464 3034',I:'0004 0262 6064',J:'0004 0353626150',K:'0060 043064',L:'006064',M:'6000320464',
  N:'60006404',O:'100103145463615010',P:'60000314243330',Q:'100103145463615010 4364',R:'60000314243330 3264',
  S:'1403011020314354636150',T:'0004 0262',U:'005061635404',V:'006204',W:'0060326404',X:'0064 0460',
  Y:'003204 3262',Z:'00046064',9:'1433301001031464',7:'000461',1:'110262 6064',8:'3010010314345463615030 3034',
  2:'10010314246064',6:'03021050536164543331',"'":'0211','&':'6442100112233050616354',' ':'',
};
export function lettering(q,f,u,y,d,w,h,str,color){
  const step=w/(str.length*6-2),r=h*.086;
  for(let k=0;k<str.length;k++)for(const path of letters[str[k]].split(' ')){
    for(let j=2;j<path.length;j+=2){
      const x=i=>u-w/2+(k*6+Number(path[i+1]))*step,t=i=>y+h*(.5-Number(path[i])/6);
      const a=x(j-2),b=t(j-2),c=x(j),v=t(j),length=Math.hypot(a-c,b-v);
      const dx=(v-b)*r/length,dy=(a-c)*r/length;
      const pt=(x,y)=>f.at(x,y,d);
      q.quad([pt(a+dx+dy,b+dy-dx),pt(c+dx-dy,v+dy+dx),pt(c-dx-dy,v-dy+dx),pt(a-dx+dy,b-dy-dx)],color);
    }
  }
}
