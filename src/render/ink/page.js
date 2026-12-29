import {glarePass} from './glare.js';
import { motionHistory } from '../motion-vectors.js';
import { reducedMotion } from '../../core/input/accessibility.js';
import {drawRoad} from '../road-detail.js';
// One linear scene target per stage. Split views reuse its lower left rectangle.
import {
  BufferAttribute, BufferGeometry, Camera, Color, DepthTexture, GLSL3, HalfFloatType, LinearFilter, Mesh, NearestFilter,
  ShaderMaterial, UnsignedIntType, Vector2, Vector3, Vector4, WebGLRenderTarget,
} from 'three';
import { INK, MARK } from '../../config/ink.js';
import { PAGE_FRAGMENT, PAGE_VERTEX } from './page-shader.js';
import { SHARED } from './shared.js';

const size = new Vector2();

function wholeScreen() {
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  geo.setAttribute('uv', new BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
  return geo;
}

function createTarget(width, height, samples, hdr) {
  const target = new WebGLRenderTarget(width, height, { count: 2, samples, depthBuffer: true, stencilBuffer: false });
  const [color, ink] = target.textures;
  if (hdr) color.type = HalfFloatType;
  Object.assign(color, { minFilter: LinearFilter, magFilter: LinearFilter, generateMipmaps: false });
  Object.assign(ink, { minFilter: NearestFilter, magFilter: NearestFilter, generateMipmaps: false });
  target.depthTexture = new DepthTexture(width, height, UnsignedIntType);
  return target;
}

const PRINT = `
precision highp float;
uniform sampler2D tSheet;
out vec4 ink;
void main() { ink = texelFetch(tSheet, ivec2(gl_FragCoord.xy), 0); }
`;

export function createPage(renderer, fog, options = {}) {
  const motion=motionHistory();
  const hdr = renderer.extensions.has('EXT_color_buffer_float');
  const gl=renderer.getContext();
  const counts=gl.getInternalformatParameter(gl.RENDERBUFFER,hdr?gl.RGBA16F:gl.RGBA8,gl.SAMPLES);
  const uniforms = {
    tGlare:{value:null},uSubmerged:{value:0},
    uLevel:{value:0},sunScreen:{value:new Vector3()},uBlur:{value:0},uMotion:{value:0},uExposure:{value:.84},
    tColor: { value: null }, tInk: { value: null }, tDepth: { value: null }, tNoise: SHARED.inkNoise,
    uSize: { value: new Vector2() }, uUsed: { value: new Vector2(1, 1) }, uPenSize: { value: 1 },
    uTime: SHARED.inkTime, uTan: { value: 0.001 }, uClip: { value: new Vector2() },
    uImpact: { value: new Vector4() },
    uMarks: { value: Array.from({ length: MARK.most }, () => new Vector3()) },
    uBurn: { value: new Float32Array(MARK.most) }, uAnyBurn: { value: 0 },
    uPanel: { value: 0 }, uEdges: { value: Array.from({ length: 4 }, () => new Vector3()) },
  };
  const { uBurn, uAnyBurn, uUsed, uPanel, uEdges } = uniforms;
  const material = new ShaderMaterial({ glslVersion: GLSL3, vertexShader: PAGE_VERTEX, fragmentShader: PAGE_FRAGMENT,
    uniforms, depthTest: false, depthWrite: false });
  const sheet = new Mesh(wholeScreen(), material);
  sheet.frustumCulled = false;
  const flat = new Camera();
  const glow=glarePass(sheet.geometry,uniforms,flat);
  const pasted = new WebGLRenderTarget(1, 1, { depthBuffer: false }); // holds the other views
  const print = new Mesh(sheet.geometry, new ShaderMaterial({ glslVersion: GLSL3, vertexShader: PAGE_VERTEX,
    fragmentShader: PRINT, uniforms: { tSheet: { value: pasted.texture } }, depthTest: false, depthWrite: false }));
  print.frustumCulled = false;
  let target = null;
  let samples = 4;

  function fit() {
    renderer.getDrawingBufferSize(size);
    if (target && target.width === size.x && target.height === size.y && target.samples === samples) return;
    if (target) {
      target.depthTexture.dispose();
      target.dispose();
    }
    motion.reset();
    target = createTarget(size.x, size.y, samples, hdr);
    uniforms.tColor.value = target.textures[0];
    uniforms.tInk.value = target.textures[1];
    uniforms.tDepth.value = target.depthTexture;
    pasted.setSize(size.x, size.y);
  }

  /** Inks whatever was drawn last onto the pasted page, inside the given part of it. */
  function paste(kind, x, y, w, h) {
    uPanel.value = kind;
    pasted.viewport.set(x, y, w, h);
    renderer.setRenderTarget(pasted);
    renderer.autoClear = false; // the other panels stay
    renderer.render(sheet, flat);
    renderer.autoClear = true;
  }

  return {
    lightModels: [], hdr, resetMotion:motion.reset,
    uniforms,
    get target() {
      fit();
      return target;
    },
    /** How finely edges are smoothed; 0 is off. */
    set samples(count) { samples = counts.includes(count) ? count : 0; },
    /** Each machine's own colour, in the order of their marks. */
    setMark(i, hex) { uniforms.uMarks.value[i].copy(new Color(hex)); },
    /** Drive heat shimmer while the machine burns. */
    setBurn(i, amount) {
      uBurn.value[i] = amount;
      uAnyBurn.value = uBurn.value.some((v) => v > 0) ? 1 : 0;
    },
    /**
     * Draws the scene, then inks it onto the screen. With a panel, only that part of the page is drawn anew and the
     * rest stays as it was; a fresh one is laid over the picture that was up before it.
     */
    draw(scene, camera, panel) {
      uniforms.uLevel.value=this.level;
      uniforms.uMotion.value=(options.reducedMotion||reducedMotion(options))?0:1;
      uniforms.uExposure.value=(hdr ? .79 : .91)*(options.exposure??1);
      const enabled=options.blur!==false && uniforms.uMotion.value && !this.compact;
      uniforms.uBlur.value=enabled?(this.blurring?1:.56):0;
      fit();
      const { x: width, y: height } = size;
      if (panel?.fresh) {
        paste(2, 0, 0, width, height);
        panel.fresh = false;
      }
      const [x, y] = panel ? [Math.floor(panel.x * width), Math.floor(panel.y * height)] : [0, 0];
      const [w, h] = panel ? [Math.ceil(panel.w * width), Math.ceil(panel.h * height)] : [width, height];
      const scale = height / 1080;
      SHARED.inkStroke.value = INK.stroke * Math.max(0.75, scale);
      uniforms.uSize.value.set(width, height);
      uniforms.uPenSize.value = Math.max(0.6, scale);
      uniforms.uTan.value = (2 * Math.tan((camera.fov * Math.PI) / 360)) / h;
      uUsed.value.set(w / width, h / height);
      uniforms.uClip.value.set(camera.near, camera.far);
      const air=scene.userData.air,shaft=uniforms.sunScreen.value;
      shaft.set(0,0,0);
      if(air?.sy>0){
        camera.updateMatrixWorld();
        shaft.set(air.sx,air.sy,air.sz).transformDirection(camera.matrixWorldInverse);
        if(shaft.z<-.1){
          shaft.applyMatrix4(camera.projectionMatrix);
          shaft.set(.5+.5*shaft.x,.5+.5*shaft.y,air.light*(1-air.cloud*.84));
        }else shaft.z=0;
      }
      renderer.info.reset();
      target.viewport.set(0, 0, w, h);
      renderer.setRenderTarget(target);
      motion.begin(this.machines,camera,panel,enabled,scene);
      try{
        if(this.compact&&this.lightModels.length)drawRoad(this.lightModels,renderer,scene,camera);
        else renderer.render(scene, camera);
      }finally{motion.end(camera);}
      glow(renderer,w,h);
      if (panel) {
        if (!panel.split) panel.edges.forEach((edge, i) => uEdges.value[i].copy(edge));
        paste(panel.split ? 0 : 1, x, y, w, h);
      }
      uPanel.value = 0;
      renderer.setRenderTarget(null);
      renderer.render(panel ? print : sheet, flat);
    },
  };
}
