import { ShapeUtils,Vector2 } from 'three';
import { elevation } from './stonework.js';
import { northHall } from './unh-training.js';
import { lettering } from './york-type.js';

const claret=0x884537,brick=0x944e3a,cast=0xd5cbc0,trim=0xeae5d8,lead=0x44474d,slate=0x385469;
const blue=0x063574,sky=0x6b8592,stone=0xafa9a0;

function windows(f,a,b,y,w,h,detail,j){
  const {box,rect}=f;
  const n=Math.max(1,Math.round((b-a)/w)),step=(b-a)/n;
  for(let i=0;i<n;i++){
    const u=a+step*(i+.5),r=step*.33;
    rect(u-r,u+r,y,y+h,.023,trim);
    rect(u-r+.081,u+r-.081,y+.092,y+h-.078,.047,(i+j)%4?slate:sky);
    if(!detail)continue;
    if((i+j)%3)rect(u-r+.087,u+r-.087,y+.71*h,y+h-.084,.057,0x75898e);
    rect(u-.028,u+.028,y,y+h,.077,cast);
    rect(u-r,u+r,y+.279*h,y+.279*h+.062,.077,cast);
    box(u,r+.019,y-.091,y+.025,.177,cast);
    if(j===0&&i%2===1)box(u+r*.5,r*.412,y-.364,y-.049,.371,lead);
  }
}

export function unhRoomFront(q,s,detail){
  if(s.id===1194467){northHall(q,s,detail);return true;}
  const west=s.id===1215657;
  const {y,facadeBottom,edge,throat,clear}=s.unhRooms[0];
  const ring=s.polygons[0][0],pts=ring.slice(0,-1).map(([x,z])=>new Vector2(x,z));
  const h=s.roof,step=west?3.279:2.943;
  for(const tri of ShapeUtils.triangulateShape(pts,[])){
    const a=tri.reverse().map(i=>[pts[i].x,h,pts[i].y]);
    q.quad([...a,a[2]],lead);
  }
  for(let i=0;i<ring.length-1;i++){
    const f=elevation(q,ring[i+1],ring[i],-1),{l,box,rect}=f,m=l/2;
    const portal=i===edge;
    rect(-m,m,facadeBottom,y-.019,0,west?cast:brick);
    rect(-m,m,portal?y+clear:y-.024,h,0,west?claret:brick);
    if(west){
      rect(-m,m,portal?y+clear:y-.024,y+7.72,.009,cast);
      if(l>1.9&&i!==edge&&[1,12,19,22].includes(i)){
        box(0,.665,y,y+8.48,.109,lead);
        box(0,.624,y+.49,y+8.314,.148,sky);
      }
    }else{
      for(const j of [0,1,2,3]){
        if(portal&&!j)continue;
        box(0,m,y+j*step+.564,y+j*step+.69,.073,cast);
      }
    }
    box(0,m,h-.194,h+.057,.17,lead);
    if(portal){
      for(const k of [-1,1]){
        const u=k*(m+throat)/2;
        if(m>throat+.13){
          box(u,(m-throat)/2,y-.077,y+clear,.091,slate);
          box(u,(m-throat)/2-.049,y+.089,y+clear-.106,.116,sky);
        }
        box(k*(throat+.041),.057,y-.03,y+clear,.159,trim);
      }
      const w=west?3.2:1.661;
      box(0,w,y+clear,y+clear+.556,.923,blue);
      lettering(q,f,0,y+clear+.258,.939,w*1.864,.245,west?'WESTSIDE HALL':'WINCHESTER HALL',trim);
    }
    if(l<2.7)continue;
    for(let j=0;j<4;j++){
      const bottom=west?y+(j?4.268+(j-1)*step:.418):y+.769+j*step;
      if(portal&&!j)continue;
      windows(f,-m+.15,m-.15,bottom,west?3.102:3.466,west&&!j?2.628:1.62,detail,j);
    }
    if(!west&&detail)for(let j=1;j<4;j++)rect(-m,m,y+.347+j*step,y+.41+j*step,.041,claret);
    if(west&&detail)for(let j=1;j<l/5.3;j++){
      const u=j*5.3-m;
      if(!portal)rect(u-.021,u+.021,y,y+7.71,.013,stone);
    }
  }
  return true;
}
