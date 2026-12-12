'use strict';
(() => {
  const progress=document.querySelector('.scroll-progress');
  let ticking=false;
  function updateProgress(){const distance=document.documentElement.scrollHeight-innerHeight;progress.style.transform=`scaleX(${distance>0?scrollY/distance:0})`;ticking=false;}
  addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(updateProgress);ticking=true;}},{passive:true});updateProgress();
  // Respect the same pause control as every other moving element.
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.product-card').forEach(card=>{
    card.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||reduced.matches||document.body.classList.contains('motion-paused'))return;const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.transform=`perspective(1200px) rotateX(${-y*2.7}deg) rotateY(${x*3.5}deg) translateY(-4px)`;});
    card.addEventListener('pointerleave',()=>{card.style.transform='';});
  });
  document.getElementById('hatch-trigger')?.addEventListener('click',()=>window.dispatchEvent(new Event('farm:hatch')));
  document.getElementById('hatch-again')?.addEventListener('click',()=>window.dispatchEvent(new Event('farm:hatch')));
  document.getElementById('replay-welcome')?.addEventListener('click',()=>window.dispatchEvent(new Event('farm:hatch')));
  const fallback=document.getElementById('farm-art');
  if(location.protocol==='file:')document.getElementById('scene-turn').hidden=true;
  document.getElementById('pip-hop')?.addEventListener('click',()=>{if(fallback.classList.contains('webgl-ready'))return;document.getElementById('pip-status').textContent='Pip says hello!';if(!reduced.matches&&!document.body.classList.contains('motion-paused'))fallback.animate([{transform:'translateY(0)'},{transform:'translateY(-14px)'},{transform:'translateY(0)'}],{duration:650});});
  // FAQ remains native, keyboard-operable and usable without JavaScript.
  document.querySelectorAll('.faq-list details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)document.querySelectorAll('.faq-list details').forEach(o=>{if(o!==d)o.open=false;});}));
})();
