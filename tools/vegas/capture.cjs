// Director views in the live Practice scene. Reuse the game's renderer, simulation and visibility updates.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
module.exports=async function capture(page,folder){
  const views=[
    ['Bellagio',[-104,49,69],[-383,69,-23],42,17],
    ['Wynn',[269,114,-1685],[587,84,-1685],49,18],
    ['Sphere',[836,65,-754],[903,51,-961],44,20],
    ['Luxor',[-60,84,2100],[-287,44,1930],43,18],
    ['Front',[123,4,3101],[157,5.8,3098],39,16],
    ['Breach',[123,4,3101],[157,5.8,3098],39,16],
    ['Return',[123,4,3101],[157,5.8,3098],39,16],
  ];
  const saved=await page.evaluate(()=>{
    const {renderer,camera}=__omGame.game.stage;
    return [renderer.getPixelRatio(),renderer.domElement.width,renderer.domElement.height,camera.fov];
  });
  for(const shot of views){
    const {url,error,damage,phase}=await page.evaluate(([name,eye,look,fov,hour])=>{
      const {stage,match:m,phase}=__omGame.game,w=m.world,p=w.place;
      const {camera:c,renderer}=stage,view=m.scenery.view,land=p.colliders.land;
      if(name==='Bellagio'){renderer.setPixelRatio(1);renderer.setSize(1600,900,false);}
      const target=p.blocks.get(p.vegas.buildings.findIndex(b=>b[0]===1038023891));
      const visit=t=>view.update(t,[],0,w.time,-1,null,true);
      const base=land.terrain(look[0],look[2]);
      if(name==='Breach')w.ruin.hurt(156.7,base+2.1,3098,5.7,55,m.player);
      if(name==='Return'){visit(p.life.home);p.blocks.trim(true);}
      const damage=target.walls?.filter(w=>w.cut).length??0;
      c.position.set(eye[0],base+eye[1],eye[2]);c.fov=fov;c.updateProjectionMatrix();
      c.lookAt(look[0],base+look[1],look[2]);
      visit(c.position);stage.vegasTime(hour*60);stage.follow(look[0],base+look[1],look[2]);stage.draw();
      const gl=renderer.getContext();
      return {url:renderer.domElement.toDataURL('image/jpeg',.95),error:gl.getError(),damage,phase};
    },shot);
    console.log(shot[0],error,damage,phase,url.length);
    assert.equal(error,0);assert.equal(phase,'playing');
    if(['Breach','Return'].includes(shot[0]))assert(damage>0);
    fs.writeFileSync(path.join(folder,'Vegas_'+shot[0]+'.jpg'),Buffer.from(url.split(',')[1],'base64'));
  }
  await page.evaluate(([ratio,width,height,fov])=>{
    const {renderer,camera}=__omGame.game.stage;
    renderer.setPixelRatio(ratio);renderer.setSize(Math.round(width/ratio),Math.round(height/ratio),false);
    camera.fov=fov;camera.updateProjectionMatrix();
  },saved);
};
