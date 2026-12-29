export function orbitControls(canvas,el,pressed,getViewer){
  function clean() {
    const on = document.body.classList.toggle('clean');
    el('restore').hidden = !on;
    canvas.focus();
  }
  function zoom(step) {
    getViewer().orbit.zoom = Math.min(1.8, Math.max(0.42, getViewer().orbit.zoom * step));
  }
  function spin(value) { pressed('spin', getViewer().orbit.rotate = value); }
  el('spin').onclick = () => spin(!getViewer().orbit.rotate);
  el('home').onclick = () => { spin(false); getViewer().resetCamera(); };
  el('in').onclick = () => zoom(0.85);
  el('out').onclick = () => zoom(1 / 0.85);
  el('restore').onclick = el('clean').onclick = clean;
  canvas.onwheel = (e) => { e.preventDefault(); zoom(Math.exp(e.deltaY * 0.001)); };
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    spin(false);
    let x = e.clientX, y = e.clientY;
    canvas.onpointermove = (event) => {
      if (event.pointerId !== e.pointerId || !canvas.hasPointerCapture(e.pointerId)) return;
      const camera = getViewer().orbit;
      camera.angle -= (event.clientX - x) * 0.011;
      camera.pitch = Math.min(1.25, Math.max(-0.17, camera.pitch + (event.clientY - y) * 0.008));
      x = event.clientX;
      y = event.clientY;
    };
  };
  canvas.onlostpointercapture = () => { canvas.onpointermove = null; };
}
