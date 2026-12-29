import {BufferAttribute,BufferGeometry,Camera,GLSL3,Mesh,ShaderMaterial,WebGLRenderTarget,DepthTexture} from 'three';

// Software WebGL only. During a fixed camera shot the parked world is static.
// Reuse its color AND depth from the stage's existing target. All team geometry
// is still rendered by the stage camera, depth tested against the real grounds.
export function fixedView(renderer,scene,page){
 const geo=new BufferGeometry();
 geo.setAttribute('position',new BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
 const uniforms={colorMap:{value:null},depthMap:{value:null}};
 const flat=new Camera(),copy=new Mesh(geo,new ShaderMaterial({glslVersion:GLSL3,uniforms,
  vertexShader:'void main(){gl_Position=vec4(position,1.);}',
  fragmentShader:`
  uniform sampler2D colorMap;
  uniform highp sampler2D depthMap;
  layout(location=0) out vec4 pixel;
  void main(){
   ivec2 p=ivec2(gl_FragCoord.xy);
   pixel=linearToOutputTexel(texelFetch(colorMap,p,0));
   gl_FragDepth=texelFetch(depthMap,p,0).r;
  }`}));
 copy.frustumCulled=false;
 const shots=[];
 let prev=null,layer=null,last=-1,score='',cue=null;
 function release(){
  for(const view of shots)view.buffer.dispose();
  shots.length=0;prev=null;cue=null;
  uniforms.colorMap.value=uniforms.depthMap.value=null;
  if(layer){layer.dispose();layer=null;}
 }
 function blit(target){
  uniforms.colorMap.value=target.texture;
  uniforms.depthMap.value=target.depthTexture;
  renderer.render(copy,flat);
 }
 function over(group,eye){
  renderer.autoClear=false;
  try{renderer.render(group,eye);}finally{renderer.autoClear=true;}
 }
 return (root,eye)=>{
  if(!root){release();return;}
  const target=page.target,game=root.game,crowd=game?.audience;
  renderer.info.reset();
  if(prev&&(prev.target!==target||prev.id!==root.userData.shot||prev.crowd!==crowd))release();
  if(!prev||!prev.eye.equals(eye.matrixWorld)||!prev.lens.equals(eye.projectionMatrix)){
   // Fixed broadcast positions recur on each possession. Keep a bounded LRU of
   // their actual stage/depth renders, never sharing a frame across matches.
   const hit=shots.findIndex(v=>v.eye.equals(eye.matrixWorld)&&v.lens.equals(eye.projectionMatrix));
   if(hit>=0)prev=shots.splice(hit,1)[0];
   else{
    const limit=Math.max(1,Math.min(4,Math.floor(1600000/(target.width*target.height))));
    const buffer=shots.length>=limit?shots.shift().buffer:new WebGLRenderTarget(target.width,target.height,
     {count:2,depthTexture:new DepthTexture(target.width,target.height)});
    root.visible=false;if(crowd)crowd.visible=false;
    try{
     renderer.setRenderTarget(buffer);
     renderer.render(scene,eye);
    }finally{
     root.visible=true;if(crowd)crowd.visible=true;
     renderer.setRenderTarget(null);
    }
    prev={target,buffer,crowd,id:root.userData.shot,eye:eye.matrixWorld.clone(),lens:eye.projectionMatrix.clone()};
   }
   shots.push(prev);last=-1;
  }
  // Keep the parked world immutable. Recompose the audience on a separate depth layer
  // so the skinned players can run at display rate independently of crowd detail.
  if(crowd){
   const t=game.crowdTime,points=game.score.join('/');
   const active=game.crowdCue&&t-game.crowdCue.at<2.72;
   if(!layer)layer=new WebGLRenderTarget(target.width,target.height,
     {depthTexture:new DepthTexture(target.width,target.height)});
   if(last<0||points!==score||cue!==game.crowdCue||t-last>=(active?1/15:1/4)){
    layer.setSize(target.width,target.height);
    try{
     renderer.setRenderTarget(layer);
     blit(prev.buffer);over(crowd,eye);
    }finally{renderer.setRenderTarget(null);}
    last=t;score=points;cue=game.crowdCue;
   }
   blit(layer);
  }else blit(prev.buffer);
  over(root,eye);
 };
}
