// Draws everything once while the game is still loading. Graphics cards prepare a material the first time it is drawn,
// and that belongs behind the loading screen, not in the middle of an explosion.

export function warmUp({ renderer, scene, camera, page, draw }) {
  const changed = [];
  scene.traverse((object) => {
    const { visible, count, frustumCulled } = object;
    changed.push([object, { visible, frustumCulled }, count]);
    Object.assign(object, { visible: true, frustumCulled: false });
    if (object.isInstancedMesh && count === 0) object.count = 1;
  });
  renderer.setRenderTarget(page.target); // what is prepared depends on where it is going to be drawn
  renderer.compile(scene, camera);
  renderer.setRenderTarget(null);
  draw();
  for (const [object, before, count] of changed) {
    Object.assign(object, before);
    if (object.isInstancedMesh) object.count = count;
  }
}
