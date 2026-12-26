// One emblem per reward, cast at three scales on the headgear, receiver and striking end.
export function relic(d,o,r,c,t,x,y,z,s){
  const {trim:b,coat:k,color:a}=d,iv=0xffe1ac,red=0xb12c32;
  const put=fn=>(col,u,v,w,h,l,depth,angle=0,pitch=0)=>
    fn(col,x+u*s,y+v*s,z+w*s,h*s,l*s,depth*s,angle,pitch);
  const spike=put(t),bar=put(r),bulb=put(o),tube=put(c);
  for(const q of [-1,1]){
    switch(d.hat){
      case 'pomp':for(let i=0;i<3;i++)bar(i===1?b:k,q*(.24+i*.24),0,0,.19,1.32-i*.22,.35,-q*.34);break;
      case 'fin':spike(iv,q*.44,.28,0,.61,1.51,.43,-q*.52);bulb(red,q*.37,-.2,0,.7,.42,.5);break;
      case 'veil':bar(iv,0,.13,0,.31,1.87,.29);bar(b,0,.41,0,1.22,.28,.32);return;
      case 'cap':for(let j=0;j<3;j++)tube(j===1?k:b,q*.49,-j*.42,0,.45,.56,.45,j%2*.67);break;
      case 'toad':bulb(a,q*.34,0,0,.93,1,.86);bulb(iv,q*.36,.13,.29,.71,.71,.65);
        bulb(k,q*.26,.14,.59,.24,.42,.13);break;
      case 'chef':for(let j=0;j<2;j++)spike(j?b:red,q*j*.46,.43,0,.63,1.9-j*.68,.53,-q*j*.5);break;
      case 'horn':bar(iv,0,0,0,.32,2,.32,q*.75);
        for(const p of [-1,1])bulb(iv,q*.69,p*.71,0,.48,.41,.48);break;
      case 'tails':bar(b,q*.51,.14,0,.22,1.74,.35,-q*.58);break;
      case 'beak':for(let j=0;j<3;j++)spike(j===0?b:a,q*.65,.42-j*.32,0,.4,1.67-j*.25,.41,-q*1.05);break;
      case 'quiff':spike(b,q*.46,0,0,.51,2.02,.45,-q*.94);bulb(red,0,0,0,.75,.75,.51);break;
      case 'flare':for(let j=0;j<4;j++)bar(b,q*.56*Math.cos(j*.79),q*.56*Math.sin(j*.79),0,.22,.65,.32,j*.79);break;
      case 'helmet':tube(k,q*.47,.12,0,.82,.7,.82,0,1.57);tube(b,q*.47,.12,.35,.64,.15,.64,0,1.57);
        tube(red,q*.47,.12,.47,.39,.14,.39,0,1.57);break;
      case 'hardhat':bar(a,0,.14,0,1.63,.57,.67);for(let j=0;j<2;j++)spike(b,q*(.24+j*.47),-.36,0,.38,.83,.42,0,3.14);
        break;
      case 'rail':tube(k,q*.42,.27,0,.55,1.26,.55);tube(b,q*.42,.86,0,.74,.29,.74);break;
      case 'moth':for(let j=0;j<3;j++)spike(j%2?iv:b,0,0,0,.4,2.23,.41,j*1.047+(q<0?3.14:0));break;
      case 'rescue':bar(b,0,0,0,.6,1.75,.4);bar(b,0,0,0,1.75,.6,.4);bar(red,0,0,.23,.47,.47,.12);return;
      case 'truss':bar(k,q*.65,0,0,.26,1.64,.4);bar(b,0,0,0,.26,1.9,.35,q*.77);break;
      case 'lure':bar(b,0,.23,0,.29,1.63,.34);bar(b,q*.45,-.43,0,.99,.27,.34,q*.47);
        spike(b,q*.8,-.08,0,.53,.85,.47,q*.24);break;
      case 'curls':bulb(a,0,0,0,1.49,.85,.73);spike(iv,q*.46,-.53,0,.39,1.2,.35,0,3.14);break;
      case 'drill':for(let j=0;j<4;j++)tube(j%2?b:a,0,j*.36,0,1.37-j*.32,.41,1.37-j*.32,.15);return;
      case 'vault':bar(b,0,0,0,1.36,1.53,.46);tube(k,0,.19,.24,.6,.14,.6,0,1.57);
        bar(k,0,-.21,.25,.21,.66,.12);return;
      case 'prism':spike(b,0,q*.51,0,1.28,1.07,.94,0,q<0?3.14:0);break;
      case 'top':bar(iv,q*.38,0,0,.87,1.41,.22,-q*.32);bar(red,q*.38,0,.14,.45,.45,.13,.78);break;
    }
  }
}
