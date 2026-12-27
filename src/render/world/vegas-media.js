// One decoder per landmark, even across split views, streamed cells and damage rebuilds.
import { VideoTexture } from 'three';

function channel(title,clip,aspect) {
  const builtIn=new URL('../../../assets/videos/vegas/'+clip+'.webm',import.meta.url).href;
  const uniforms={showFilm:{value:null},showCopies:{value:0}};
  let refs=0,phase='off',panorama=false,file=null,video=null,url=null,error='';
  function layout(){
    if(!uniforms.showFilm.value)return;
    const ratio=video.videoWidth/video.videoHeight;
    uniforms.showCopies.value=panorama?1:Math.min(32,Math.max(1,Math.round(aspect/ratio)));
  }
  function stop(){
    if(!video)return;
    video.onloadeddata=video.onerror=video.onresize=null;
    video.pause();
    video.removeAttribute('src');
    video.load();
    video=null;
    uniforms.showFilm.value?.dispose();
    uniforms.showFilm.value=null;
    uniforms.showCopies.value=0;
    if(url)URL.revokeObjectURL(url);
    url=null;
  }
  function sync(){
    if(!refs||!['playing','paused','photo'].includes(phase)){stop();return;}
    if(phase!=='playing'){video?.pause();return;}
    if(error||typeof document==='undefined')return;
    const v=video??document.createElement('video');
    if(video){
      if(v.paused)v.play().catch(fail);
      return;
    }
    video=v;
    v.loop=v.muted=v.playsInline=true;
    v.onloadeddata=()=>{
      if(video!==v||!v.videoWidth||!v.videoHeight)return fail();
      uniforms.showFilm.value=new VideoTexture(v);
      layout();
      v.onresize=layout;
    };
    function fail(){
      if(video!==v||phase!=='playing'&&!v.error)return;
      error='Playback failed';
      stop(); // Keep the animated LED shader visible.
    }
    v.onerror=fail;
    v.src=file?(url=URL.createObjectURL(file)):builtIn;
    v.play().catch(fail);
  }
  return {
    title,uniforms,
    get label(){return error||file?.name||title;},
    get panorama(){return panorama;},
    toggle(){panorama=!panorama;layout();},
    select(next){
      stop();file=next;error='';sync();
    },
    enable(next){
      if(phase===next)return;
      phase=next;
      if(phase==='playing')error='';
      sync();
    },
    attach(material){
      refs++;sync();
      function release(){
        material.removeEventListener('dispose',release);
        // Replacements are attached in the same update. Don't restart the film on a breach.
        if(!--refs)queueMicrotask(sync);
      }
      material.addEventListener('dispose',release);
    },
  };
}

export const fremont=channel('New Haven flyover','flyover',12.5);
export const sphere=channel('Skidrift','skidrift',4);
export function vegasPlayback(phase){
  fremont.enable(phase);
  sphere.enable(phase);
}
