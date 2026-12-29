// Four wrapped fingers and a thumb opposite them. The linked palm stays on the stock wrist pivot.
import {ring,tube} from '../../parts/pieces.js';
import {knob,shell,welt} from './contestant-gear-shapes.js';

const fit={
  mara:{palm:'leather',pad:'hot',binding:'tape',crease:'gloveFold',tips:'leather',width:.063,reach:.113},
  luz:{palm:'plum',pad:'red',binding:'gold',crease:'gloveFold',tips:'skin',width:.051,reach:.103},
};

export function glove(id,side,state='fist'){
  const {palm,pad,binding,crease,tips,width,reach}=fit[id];
  const inward=-side,held=state!=='fist',depth=state==='gun'?.004:held?.036:.023;
  const shift=held?side*.015:0;
  const lower=held?depth-.028:.012;
  const pieces=[
    shell(palm,[[-reach*.8,shift,lower,width*.75,.033],[-.067,shift,lower,width,.038],
      [-.035,shift*.78,lower*.76,width*.78,.035],[.008,0,0,width*.66,.032],[.022,0,0,width*.62,.029]],12),
    shell(binding,[[-.033,0,.002,width*.76,.034],[-.025,0,.003,width*.77,.034],[.012,0,0,width*.69,.033]],12),
    ring(crease,[width*.66,.0026,'y',12],[0,.003,.002]),
    shell(pad,[[-.084,shift,lower+.025,width*.63,.019],[-.064,shift,lower+.028,width*.88,.026],
      [-.039,shift*.64,lower+.026,width*.74,.022],[-.035,shift*.55,lower+.023,width*.65,.018]],12),
  ];
  for(let i=0;i<4;i++){
    const x=inward*(1.5-i)*(width*.48)+shift;
    const r=(.013+.014*width)*(i===3?.82:1),y=-reach+(i===0?.008:i===3?.015:0);
    const c=held?.014:.009,z=lower+.016;
    const a=[x,y+.041,z],b=[x+i*.003*side,y+.006,depth+.026],d=[x+i*.004*side,y+c,depth-.003];
    pieces.push(tube(palm,[a,b,d],r,{sides:7}),
      knob(pad,b[0],b[1]+.005,b[2]+.001,r*1.05,r*.94,r*.78,8),
      knob(tips,d[0],d[1]+.003,d[2]-.003,r*.92,r*.82,r*.79,8));
    pieces.push(welt(crease,[[b[0]-r*.59,b[1]-.001,b[2]+r*.82],
      [b[0],b[1]-.001,b[2]+r*.94],[b[0]+r*.59,b[1]-.001,b[2]+r*.81]],.0024));
  }
  const thumb=[
    [inward*width*.53,-.051,lower-.009],
    [inward*width*.95,-.065,depth-.021],
    [inward*width*.72,-.079,depth+.006],
    [inward*width*.36,-.086,depth+.014],
  ];
  pieces.push(tube(palm,thumb,.017,{sides:8}),
    knob(tips,...thumb.at(-1),.014,.016,.014,9),
    welt(binding,[[inward*width*.56,-.052,lower+.012],[inward*width*.88,-.065,depth-.007],
      [inward*width*.71,-.074,depth+.021]],.003));
  return pieces;
}
