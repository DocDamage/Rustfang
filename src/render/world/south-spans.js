import { eastDeck } from './east-spans.js';
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { drawBeam } from '../arena/boxes.js';

export function spanMesh(s,detail){
  if(s.east)return eastDeck(s,detail);
  const q=createMeshBuilder(),{at,l,extra,width,lanes,yaw}=s;
  const half=width*.5,black=0x3d4148,grey=0xa5a29c,steel=0x52585d;
  const sheet=(a,b,u,h,v,k,color)=>q.quad([at(a,u,h),at(a,v,k),at(b,v,k),at(b,u,h)],color);
  const n=Math.ceil((l+extra*2)/3),len=(l+extra*2)/n;
  for(let i=0;i<n;i++){
    const a=i*len-extra,b=a+len;
    sheet(a,b,-half,0,half,0,0x63646a);
    sheet(a,b,-half,-.9,half,-.9,black);
    for(const j of [-1,1]){
      const edge=half*j,lip=(half-.48)*j;
      sheet(a,b,edge,-.9,edge,.98,grey);
      sheet(a,b,lip,0,lip+.21*j,.93,0x918f8b);
      sheet(a,b,lip+.21*j,.93,edge,.98,0xd1c9b9);
      if(!detail)continue;
      sheet(a,b,lip,0,lip-j*.27,.005,black);
      sheet(a,b,edge+.02*j,-.69,edge+.02*j,-.18,steel);
      const lane=j*(lanes===3?5.52:lanes===2?3.67:6.73);
      sheet(a,b,lane,.019,lane+.13*j,.019,0xeae9d5);
      if(lanes!==3){
        sheet(a,b,.085*j,.018,.224*j,.018,0xe5af41);
        sheet(a,b,lane+j*.5,.12,lip,.12,0xbcb5ac);
        sheet(a,b,lane+j*.5,.12,lane+j*.5,0,grey);
      }
      if(lanes>2&&i%3===0){
        const x=j*(lanes===3?1.82:3.36);
        sheet(a,b,x,.018,x+.142*j,.018,0xf0e8d3);
      }
      if(i%2===0){
        const [x,y,z]=at(a,edge-.14*j);
        drawBeam(q,{x,z,yaw,y0:y+.94,y1:y+1.29,hx:.081,hz:.081},steel);
        sheet(a,Math.min(l+extra,b+len),edge-.14*j,1.16,edge-.14*j,1.29,steel);
        if(!(i%6))sheet(a,a+.26,lip+.16*j,.58,lip+.16*j,.77,0xfcb342);
      }
    }
    if(detail&&i%9===0)sheet(a,a+.135,-half,.012,half,.012,black);
  }
  for(const pier of s.piers){
    drawBeam(q,pier,0x908b81,'panel',2.6);
    drawBeam(q,{...pier,hx:width*.208,hz:1.41,y0:pier.y1-.45,y1:pier.y1+.48},grey);
  }
  return q.build();
}
