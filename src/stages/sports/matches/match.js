import {ACT} from '../../../core/input/actions.js';
import {field} from './field.js';
import {gridiron} from './gridiron.js';
import {diamond} from './diamond.js';
import {doubles} from './doubles.js';

const rules={basketball:field,soccer:field,football:gridiron,baseball:diamond,softball:diamond,
 tennis:doubles,pickleball:doubles};
export function createTeamMatch(site,seed=1){
 let state=seed>>>0;
 const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
 const m={kind:site.sport,site,score:[0,0],crowdTime:0,random,time:0,ball:{x:0,y:0,z:0},flash:0,note:'',
  owner:null,final:false,wait:0,won:null,due:null,flight:null,turns:0,passes:0,shots:0};
 rules[m.kind](m);
 return m;
}
export function tickTeam(m,cmd,dt){
 m.crowdTime+=dt;
 // Where everybody was a tick ago, for the pictures in between.
 for(const p of m.players){p.px=p.x;p.py=p.y;}
 if(m.final)return;
 const home=m.score[0],away=m.score[1],side=m.side;
 advance(m,cmd,dt);
 if(m.final)m.crowdCue={at:m.crowdTime,side:m.winner,force:1.15};
 else if(!['tennis','pickleball'].includes(m.kind)&&(m.score[0]>home||m.score[1]>away)){
  m.crowdCue={at:m.crowdTime,side:m.score[0]>home?0:1,force:1};
 }else if(side!==m.side&&!m.wait&&!m.bags&&m.kind!=='tennis'&&m.kind!=='pickleball'){
  m.crowdCue={at:m.crowdTime,side:m.side,force:.56};
 }
}
function advance(m,cmd,dt){
 m.time+=dt;m.flash-=dt;
 for(const p of m.players){p.running=false;p.anim=Math.max(0,p.anim-dt);}
 if(m.wait>0){
  m.wait-=dt;
  if(m.wait<=0){const next=m.next;m.next=m.won=null;next();}
  return;
 }
 const k=cmd.pressed;
 m.step({x:cmd.moveX,y:-cmd.moveY,a:k&ACT.transform,b:k&ACT.shield,f:k&ACT.super,
  aHeld:cmd.held&ACT.transform,fHeld:cmd.held&ACT.super},dt);
}
