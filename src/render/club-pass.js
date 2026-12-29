// An occupied club has its own fixed cameras. Cache the opaque room and
// depth while a shot holds. Its cast, props, footlights and cues stay live.
import {Color,DepthTexture,Mesh,OrthographicCamera,PlaneGeometry,ShaderMaterial,
 WebGLRenderTarget,Vector2,Matrix4,NearestFilter} from 'three';
export function createClubPass(renderer){
 const size=new Vector2(),view=new Matrix4(),projection=new Matrix4();
 const flat=new OrthographicCamera(-1,1,1,-1,0,1);
 let target,previous;
 const blit=new Mesh(new PlaneGeometry(2,2),new ShaderMaterial({
  uniforms:{wall:{value:null},depth:{value:null}},
  vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D wall,depth;
   void main(){
    ivec2 p=ivec2(gl_FragCoord.xy);
    gl_FragColor=linearToOutputTexel(texelFetch(wall,p,0));
    gl_FragDepth=texelFetch(depth,p,0).r;
   }`
 }));
 blit.frustumCulled=false;
 const color=new Color();
 function draw({room,actors},camera){
  renderer.getDrawingBufferSize(size);
  if(!target||target.width!==size.x||target.height!==size.y){
   target?.dispose();
   target=new WebGLRenderTarget(size.x,size.y,{depthTexture:new DepthTexture(size.x,size.y),
    minFilter:NearestFilter,magFilter:NearestFilter});
   blit.material.uniforms.wall.value=target.texture;
   blit.material.uniforms.depth.value=target.depthTexture;
   previous=null;
  }
  renderer.info.reset();
  if(room!==previous||!camera.matrixWorld.equals(view)||!camera.projectionMatrix.equals(projection)){
   room.updateWorldMatrix(true,true);
   renderer.getClearColor(color);
   const alpha=renderer.getClearAlpha();
   renderer.setClearColor(0x180e22,1);
   renderer.setRenderTarget(target);renderer.render(room,camera);renderer.setRenderTarget(null);
   renderer.setClearColor(color,alpha);
   view.copy(camera.matrixWorld);projection.copy(camera.projectionMatrix);previous=room;
  }
  renderer.render(blit,flat);
  renderer.autoClear=false;
  try{renderer.render(actors,camera);}finally{renderer.autoClear=true;}
 }
 function release(){
  if(!target)return;
  target.dispose();target=previous=null;
  blit.material.uniforms.wall.value=blit.material.uniforms.depth.value=null;
 }
 return {draw,release};
}
