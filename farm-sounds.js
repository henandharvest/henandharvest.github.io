/* Opt-in, self-hosted free-licensed recordings (see audio credits). No sound starts until the visitor presses Play. */
'use strict';
(() => {
  const dock=document.querySelector('.sound-dock');if(!dock)return;
  const toggle=document.getElementById('sound-toggle'),label=document.getElementById('sound-label'),status=document.getElementById('sound-status');
  const panel=document.getElementById('sound-panel'),settings=document.getElementById('sound-settings'),slider=document.getElementById('sound-volume'),mix=document.getElementById('sound-scene');
  let context=null,master=null,loadPromise=null,buffers=null,sources=[],enabled=false,revision=0,loading=false;
  let volume=.30;
  try{const saved=localStorage.getItem('hen-harvest-volume');if(saved!==null&&Number.isFinite(Number(saved)))volume=Math.max(0,Math.min(1,Number(saved)));}catch(_){}
  slider.value=String(Math.round(volume*100));document.getElementById('volume-output').textContent=slider.value+'%';
  const blocked=()=>document.hidden||document.body.classList.contains('modal-open');
  function state(value,message=''){
    dock.dataset.state=value;toggle.setAttribute('aria-pressed',String(enabled));
    label.textContent=value==='loading'?'Loading farm sounds…':value==='on'?'Farm sounds: On':value==='paused'?'Farm sounds: Paused':'Farm sounds: Off';
    toggle.setAttribute('aria-label',enabled?'Turn farm sounds off':'Turn farm sounds on');
    if(message)status.textContent=message;
    window.dispatchEvent(new CustomEvent('farm:sounds',{detail:{playing:value==='on',scene:mix.value}}));
  }
  function stopSources(){for(const {node,gain}of sources){try{node.stop();}catch(_){}node.disconnect();gain.disconnect();}sources=[];}
  function levels(){const gains=mix.value==='hens'?[.9,0]:mix.value==='chicks'?[0,.9]:[.56,.62];sources.forEach((s,i)=>s.gain.gain.setTargetAtTime(gains[i],context.currentTime,.1));}
  async function prepare(){
    if(!context){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw new Error('Audio unavailable');context=new Audio();master=context.createGain();master.gain.value=volume*.55;master.connect(context.destination);}
    // Resume in the actual click handler's call stack, before downloading recordings.
    await context.resume();
    if(!loadPromise){loadPromise=Promise.all(['hens','chicks'].map(async name=>{
      const response=await fetch(`./assets/audio/${name}.mp3`);if(!response.ok)throw new Error('Recording unavailable');
      const buffer=await context.decodeAudioData(await response.arrayBuffer());
      // Gentle edge fades avoid clicks at the recording loop boundary.
      const fade=Math.min(Math.floor(buffer.sampleRate*.2),Math.floor(buffer.length/4));
      for(let channel=0;channel<buffer.numberOfChannels;channel++){const samples=buffer.getChannelData(channel);for(let i=0;i<fade;i++){const g=i/fade;samples[i]*=g;samples[samples.length-1-i]*=g;}}
      return buffer;
    })).catch(error=>{loadPromise=null;throw error;});}
    buffers=await loadPromise;
  }
  async function reconcile(){
    const ticket=++revision;
    if(!enabled){stopSources();state('off');return;}
    if(blocked()){stopSources();state('paused','Farm sounds paused while the basket or another dialog is open, or the tab is hidden.');return;}
    if(sources.length){levels();state('on');return;}
    loading=true;state('loading');
    try{
      await prepare();if(ticket!==revision||!enabled||blocked())return;
      stopSources();sources=buffers.map(buffer=>{const node=context.createBufferSource(),gain=context.createGain();node.buffer=buffer;node.loop=true;gain.gain.value=0;node.connect(gain);gain.connect(master);node.start();return{node,gain};});
      levels();state('on','Farm sounds on. Use sound settings to adjust volume or choose hens or chicks.');
    }catch(_){if(ticket!==revision)return;enabled=false;stopSources();state('off','The recordings could not play. Check your connection and tap again to retry.');}
    finally{if(ticket===revision)loading=false;}
  }
  toggle.addEventListener('click',()=>{enabled=!enabled;reconcile();});
  mix.addEventListener('change',()=>{if(sources.length)levels();window.dispatchEvent(new CustomEvent('farm:sounds',{detail:{playing:sources.length>0,scene:mix.value}}));});
  slider.addEventListener('input',()=>{volume=Number(slider.value)/100;document.getElementById('volume-output').textContent=slider.value+'%';if(master)master.gain.setTargetAtTime(volume*.55,context.currentTime,.08);try{localStorage.setItem('hen-harvest-volume',String(volume));}catch(_){}});
  function closePanel(restoreFocus=false){panel.hidden=true;settings.setAttribute('aria-expanded','false');if(restoreFocus)settings.focus();}
  settings.addEventListener('click',()=>{const opening=panel.hidden;panel.hidden=!opening;settings.setAttribute('aria-expanded',String(opening));});
  document.getElementById('close-sound-panel').addEventListener('click',()=>closePanel(true));
  document.addEventListener('pointerdown',e=>{if(!dock.contains(e.target))closePanel();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){closePanel(true);}});
  document.addEventListener('visibilitychange',()=>{if(enabled)reconcile();});
  let wasBlocked=blocked();new MutationObserver(()=>{const next=blocked();if(next!==wasBlocked){wasBlocked=next;if(enabled)reconcile();}}).observe(document.body,{attributes:true,attributeFilter:['class']});
  addEventListener('pagehide',()=>{enabled=false;++revision;stopSources();if(context)context.suspend();});
  // A page restored from browser history is silent as well.
  addEventListener('pageshow',()=>{if(!enabled)state('off');});
  state('off');
})();
