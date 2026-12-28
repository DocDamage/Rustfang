import {BufferAttribute,BufferGeometry,Camera,GLSL3,Mesh,ShaderMaterial} from 'three';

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
   pixel=texelFetch(colorMap,p,0);
   gl_FragDepth=texelFetch(depthMap,p,0).r;
  }`}));
 copy.frustumCulled=false;
 let prev=null;
 return (root,eye)=>{
  if(!root){prev=null;return;}
  const target=page.target;
  renderer.info.reset();
  if(!prev||prev.target!==target||prev.id!==root.userData.shot||
   !prev.eye.equals(eye.matrixWorld)||!prev.lens.equals(eye.projectionMatrix)){
   root.visible=false;
   try{
    renderer.setRenderTarget(target);
    renderer.render(scene,eye);
   }finally{
    root.visible=true;
    renderer.setRenderTarget(null);
   }
   uniforms.colorMap.value=target.textures[0];uniforms.depthMap.value=target.depthTexture;
   prev={target,id:root.userData.shot,eye:eye.matrixWorld.clone(),lens:eye.projectionMatrix.clone()};
  }
  renderer.render(copy,flat);
  renderer.autoClear=false;
  try{renderer.render(root,eye);}finally{renderer.autoClear=true;}
 };
}
