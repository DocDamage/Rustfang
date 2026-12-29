import {steel,cream,brick,glass,stone,gold,green} from '../elm-city/region/kit.js';

// The street-facing wall has an 8 m opening, with ticket booths set behind the piers.
export function entrance(point,a,v,space){
 const g=point(0,v),club=a.major||a.arena,base=club?stone:brick;
 const trim=a.style==='bronx'?cream:gold;
 for(const s of [-1,1]){
  const u=4.74*s;
  g.box(u,0,1,1.1,-.8,8.38,base);
  for(const [y,w,h,c] of [[0,1.36,.53,stone],[.53,1.18,.17,cream],[5.22,1.2,.34,cream],
    [7.56,1.37,.24,trim],[7.8,1.13,.15,steel]]){
   g.paint(u,0,w,w+.1,y,h,c);
  }
  g.paint(u,0,.46,.46,7.95,.61,0xffefb9);
  g.paint(u,0,.64,.64,8.56,.12,steel);
  for(let i=0;i<12;i++)g.paint(u,0,1.015,1.12,.78+i*.36,.035,stone);
  for(const t of [-1,1]){
   g.paint(u,t*.59,.59,.091,1.21,3.5,a.color);
   for(let j=-1;j<=1;j++)g.paint(u+j*.15,t*.65,.072,.056,1.49,.85+(1-Math.abs(j))*.45,cream);
   g.paint(u,t*.66,.32,.06,3.54,.32,trim,Math.PI/4);
  }
  if(space<3)continue;
  const b=point(7.6*s,v-.2);
  if(club){
   (a.windows??=[]).push({x:7.6*s,z:v-.2,y:b.a.y,entry:s>0,host:b.a});
   b.box(0,0,3.31,2.62,-.4,3.54,base);
   b.paint(0,1.329,2.98,.1,1.19,1.47,glass);
   for(let i=-2;i<=2;i++)b.paint(i*.69,1.424,.064,.09,1.19,1.47,steel);
   b.paint(0,1.46,3.18,.6,1.09,.14,cream);
   b.paint(0,0,3.84,3.64,3.09,1.03,a.color);
   b.paint(0,0,3.91,3.71,4.12,.14,trim);
   b.a.bill={accent:trim,w:3.53,h:.87,parkGate:true};
   b.sign(s<0?'TICKETS':'ENTRY',0,1.86,3.6);
  }else{
   b.box(0,0,3.86,.96,-.44,1.07,base);
   b.paint(0,0,4.05,1.09,.63,.126,cream);
   for(let j=-4;j<=4;j++){
    b.paint(j*.4,0,.47,.78,.76,.4+.17*Math.cos(j),j%2?green:0x638a39,j*.03);
    b.paint(j*.4,-.15,.19,.19,1.12+.17*Math.cos(j),.14,j%2?cream:gold,j);
   }
  }
 }
 g.box(0,0,8.52,.59,5.6,1.97,a.color);
 g.paint(0,0,8.65,.74,5.51,.145,trim);
 g.paint(0,0,8.58,1.24,7.49,.22,cream);
 for(let i=-7;i<=7;i++)g.paint(i*.546,0,.15,1.2,7.29,.22,steel);
 g.a.bill={accent:trim,w:8.28,h:1.64,parkGate:true};
 g.sign(club?a.street.toUpperCase()+' GATE':a.title.toUpperCase(),0,.32,6.53);
}
