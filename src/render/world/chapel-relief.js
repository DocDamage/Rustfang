// Original low-relief interpretation of the flag party and ranks shown in the monument photographs.
import { lettering } from './york-type.js';

const gold=0xb3a181,patina=0x665345,rim=0x9c8765,ink=0x473830,etch=0xd1c6ac;
export function regiment(q,{at,box}){
  // The bronze faces west, toward the river. The panel on the east faces the park.
  for(const s of [-1,1]){
    const face={at:(u,h,d)=>at(.68*s+s*d,h,-s*u)};
    const rect=(u,y,w,h,d,c)=>box((.68+d)*s,-s*u,.012,w,y-h*.5,y+h*.5,c);
    const p=(u,h,d)=>face.at(u,h,d);
    function stroke(x,y,X,Y,d,w,c){
      const t=w/Math.hypot(X-x,Y-y)*.5,a=(Y-y)*t,b=(x-X)*t;
      q.quad([p(x+a,y+b,d),p(X+a,Y+b,d),p(X-a,Y-b,d),p(x-a,y-b,d)],c);
    }
    const line=(str,y,w,h)=>lettering(q,face,0,y,.009,w,h,str,etch);
    if(s<0){
      line('THE',2.765,.159,.044);
      line('CONNECTICUT',2.688,.765,.052);
      line('TWENTY NINTH',2.608,.87,.054);
      line('COLORED REGIMENT',2.529,1.079,.053);
      line('C V INFANTRY',2.451,.702,.05);
      line('BATTLE ENGAGEMENTS',.974,.98,.043);
      line('NEW MARKET ROAD',.881,.598,.03);
      line('DARBYTOWN ROAD',.821,.586,.03);
      line('FAIR OAKS',.761,.372,.03);
      line('PETERSBURG',.701,.392,.03);
      line('RICHMOND',.641,.352,.03);
    }else{
      rect(0,.876,.206,.183,.018,rim);
      rect(0,.876,.181,.157,.026,ink);
      lettering(q,face,0,.876,.036,.114,.05,'29',gold);
    }
    rect(0,1.73,1.037,1.208,.021,rim);
    rect(0,1.73,1.007,1.178,.031,patina);
    function figure(x,y,b,d,rifle){
      const a=(u,v,U,V,r,c,l=0)=>stroke(x+u*b,y+v*b,x+U*b,y+V*b,d+l,r*b,c);
      for(const side of [-1,1]){
        a(.019*side,.169,.048*side,0,.042,ink);
        a(.016*side,.169,.043*side,.008,.021,rim,.003);
        a(.041*side,.29,.075*side,.192,.033,ink);
        a(.039*side,.29,.074*side,.2,.018,gold,.006);
      }
      a(0,.15,0,.298,.109,ink,.002);
      a(-.022,.15,-.031,.291,.034,rim,.004);
      a(.021,.156,.011,.291,.012,rim,.005);
      a(-.02,.326,.007,.371,.059,rim,.004);
      a(-.04,.364,.037,.374,.033,ink,.006);
      a(-.063,.358,.042,.366,.011,gold,.008);
      a(-.048,.284,.042,.177,.012,gold,.006);
      if(rifle)a(-.058,.21,-.099,.553,.012,gold,.009);
    }
    if(s<0){
      for(let i=-4;i<=4;i++)figure(i*.103,1.396,.661,.041,true);
      for(let i=-2;i<=2;i++)figure(i*.185,1.239,1.04,.057,false);
      stroke(-.081,1.275,-.209,2.259,.079,.019,gold);
      for(let i=0;i<14;i++){
        const point=(j,a)=>p(-.209+j*.042+a*.019,2.249-j*.004-a*.239+Math.sin(.528*j)*.029,.086);
        q.quad([point(i,0),point(i+1,0),point(i+1,1),point(i,1)],i%7<3?rim:0x836a55);
      }
      stroke(-.45,1.329,.434,1.454,.089,.022,gold);
    }else{
      figure(-.177,1.22,2.25,.052,true);
      figure(.176,1.22,2.25,.052,true);
    }
  }
}
