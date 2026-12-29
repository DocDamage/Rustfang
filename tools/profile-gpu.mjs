// Shared by the hardware fixtures. Only query completed draws and discard a disjoint run.
export const animationFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));

export function hardwareTimer(gl){
  const debug=gl.getExtension('WEBGL_debug_renderer_info');
  const gpu=debug&&gl.getParameter(debug.UNMASKED_RENDERER_WEBGL);
  if(!gpu||/swiftshader|llvmpipe|software|basic render|softpipe/i.test(gpu)){
    throw Error(`Hardware WebGL required. Active renderer: ${gpu||'unverified'}`);
  }
  const timer=gl.getExtension('EXT_disjoint_timer_query_webgl2');
  if(!timer)throw Error(`GPU elapsed timing unavailable on ${gpu} (EXT_disjoint_timer_query_webgl2)`);
  const pending=[];
  function poll(){
    if(gl.getParameter(timer.GPU_DISJOINT_EXT))throw Error('GPU timer became disjoint. Rerun on an idle GPU.');
    while(pending.length&&gl.getQueryParameter(pending[0].query,gl.QUERY_RESULT_AVAILABLE)){
      const {query,row}=pending.shift();
      row.gpuMs=gl.getQueryParameter(query,gl.QUERY_RESULT)/1e6;
      gl.deleteQuery(query);
    }
  }
  return {
    gpu,poll,
    begin(){
      if(pending.length>=24)return null;
      const query=gl.createQuery();
      if(query)gl.beginQuery(timer.TIME_ELAPSED_EXT,query);
      return query;
    },
    end(query,row){
      if(!query)return;
      gl.endQuery(timer.TIME_ELAPSED_EXT);
      pending.push({query,row});
    },
    async finish(){
      const deadline=performance.now()+5000;
      while(pending.length&&performance.now()<deadline){await animationFrame();poll();}
      if(pending.length)throw Error('Timed out waiting for completed GPU queries');
      const error=gl.getError();
      if(error||gl.isContextLost())throw Error(`WebGL profiling failed (error ${error})`);
    },
    dispose(){
      for(const {query} of pending)gl.deleteQuery(query);
      pending.length=0;
    },
  };
}
