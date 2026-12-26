// Numbers and destinations are indexed by OSM interchange node. Distance in metres before the split.
const plates=[
  [317122578,147,'Campbell Avenue','West Haven'],
  [317123565,126,'First Avenue','122   West Haven'],
  [560281094,124,'Ella T. Grasso Blvd','10   Boulevard'],
  [3474169217,184,'Downtown','10   West Haven'],
  [472387368,161,'Sargent Drive','Long Wharf Drive'],
  [1319714761,133,'Sargent Drive','Long Wharf Drive'],
  [252528758,162,'Downtown','M. L. King Blvd'],
  [2620671788,130,'Hartford','91   NORTH'],
  [5980608328,249,'Downtown • Hartford','91   Hamilton St'],
  [1177240072,161,'Woodward Ave','Lighthouse Point']
];

export function exitSigns(data,sections){
  const main=sections.filter(s=>s.way.main);
  const key=([x,z])=>x+','+z;
  const before=new Map(main.map(s=>[key(s.b),s]));
  return plates.map(([id,advance,title,sub])=>{
    const [,number,p]=data.exits.find(([node])=>node===id);
    let s=before.get(key(p)),d=advance;
    while(s&&d>s.len){
      d-=s.len;
      s=before.get(key(s.a));
    }
    if(!s)throw Error('Missing I-95 approach to '+number);
    const [x,y,z]=s.at(1-d/s.len);
    return {x,y,z,yaw:s.yaw,u:s.u,v:s.v,width:s.half,number:number.replace(';','–'),title,sub,north:s.u>0};
  });
}
