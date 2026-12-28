// Three's compile pass visits hidden meshes too. Keep empty instance pools empty and let the first
// visible frame upload its own geometry instead of drawing every effect and LOD during loading.
export function warmUp({ renderer, scene, camera, page }) {
  const previous = renderer.getRenderTarget();
  try {
    renderer.setRenderTarget(page.target);
    renderer.compile(scene, camera);
  } finally {
    renderer.setRenderTarget(previous);
  }
}
