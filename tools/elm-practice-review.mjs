// Run a Practice match at 60 Hz, drive through the opening, then hold the last frame for inspection.
import { DefaultLoadingManager } from 'three';
import { createGame } from '../src/core/game.js';
import { installFont } from '../src/lettering/font.js';
import { loadElmWorld } from '../src/stages/elm-city/world-data.js';
async function go(){
  await loadElmWorld();
  await installFont();
  const game=createGame(document.querySelector('canvas'),document.querySelector('#ui'));
  const {match,stage}=game;
  await match.choose('hellblock');
  const ready=new Promise((resolve,reject)=>{
    DefaultLoadingManager.onLoad=resolve;
    DefaultLoadingManager.onError=url=>reject(new Error(url));
  });
  const params=new URLSearchParams(location.search);
  const shop=params.get('shop');
  const york=['toads','yorkside'].includes(shop);
  game.rounds.arena=params.get('view')||(shop?(york?'York Street':'Wooster Street'):'Yale New Haven Hospital');
  await game.begin('practice');
  await ready;

  stage.quality.step=1;
  stage.resize();stage.page.samples=0;
  stage.renderer.setPixelRatio(1);stage.renderer.setSize(innerWidth,innerHeight,false);
  const b=match.player.body;
  const r=match.world.place.indoorRooms.find(t=>t.id===shop);
  if(shop&&!r)throw Error('Unknown venue '+shop);
  if(r){
    // The Hazell trophy cases divide the court entrance. Start inside the foyer facing the right aisle.
    const court=r.id==='hazell',u=court?6.862:r.door;
    const [x,,z]=r.point(u,0,court?4.7:-4.9),[X,,Z]=r.point(u,0,12);
    const y=court?r.y+.03:match.world.place.colliders.land.heightAt(x,z);
    match.toSpot({x,z,y,yaw:Math.atan2(X-x,Z-z)});match.rig.snap(b);
  }
  game.input.command.throttle=1;
  const v=Number(params.get('depth'))||{hazell:16,pepe:6,spot:5.8,sally:3.25,zeneli:3.4,toads:12,yorkside:7}[shop]||5;
  for(let i=0;i<85;i++){
    match.tick();
    if(i%6===0)match.draw(1,6/60,6/60,false);
    if(r?r.local(b.x,b.z)[1]>v:i>=28)break;
  }
  if(r){
    const depth=r.local(b.x,b.z)[1];
    if(!(depth>v))throw Error(shop+' blocked at '+depth);
    document.documentElement.dataset.depth=String(depth);
  }
  match.draw(1,1/60,1/60,false);
  game.ui.update(match,false,false,stage.camera,1/60);
  stage.draw();
  document.documentElement.dataset.ready='true';
}
go().catch(e=>{
  document.body.textContent=e.stack;
  document.documentElement.dataset.ready='false';
  console.error(e);
});
