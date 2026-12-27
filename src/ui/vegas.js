const arrows=['↑','↗','→','↘','↓','↙','←','↖'];
export function vegasHud(root){
  const panel=document.createElement('aside'),credit=document.createElement('small');
  panel.style.cssText='position:absolute;right:2%;top:17%;background:#151022e8;color:#ffefc8;'+
    'border-left:4px solid #ef437a;padding:9px 14px;font:600 clamp(11px,1vw,16px)/1.5 sans-serif;'+
    'white-space:pre-line;pointer-events:none;max-width:30vw;border-radius:3px';
  credit.style.cssText='position:absolute;bottom:2px;right:5px;color:white;font:11px sans-serif;'+
    'padding:1px 4px;background:#111b;pointer-events:none';
  credit.className='map-credit';
  credit.textContent='© OpenStreetMap contributors · openstreetmap.org/copyright · USGS 3DEP';
  panel.hidden=credit.hidden=true;
  root.append(panel,credit);
  return (world,playing)=>{
    const l=world.place.life,f=world.hero;
    credit.hidden=!(playing&&l);
    panel.hidden=!(playing&&l?.target&&f&&!world.clubs?.target);
    if(panel.hidden)return;
    const t=l.target,dx=t.x-f.body.x,dz=t.z-f.body.z,d=Math.hypot(dx,dz);
    const angle=f.yaw-Math.atan2(dx,dz);
    const dir=arrows[(Math.round(angle*4/Math.PI)%8+8)%8];
    const time=[Math.floor(l.minutes/60),Math.floor(l.minutes%60)].map(n=>String(n).padStart(2,'0')).join(':');
    const dist=d>999?(d/1000).toFixed(2)+' km':Math.round(d)+' m';
    const destination=(l.arrived?'◆':dir+' '+dist)+'   '+t.name;
    const msg=l.ttl>0?l.notice:(l.arrived?'Horn · ':'')+l.action;
    const label=l.district.name+'    '+time+'    $'+l.cash+'\n'+destination+'\n'+msg+'    /    Taunt · switch';
    if(panel.textContent!==label)panel.textContent=label;
  };
}
