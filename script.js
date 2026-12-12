'use strict';
(() => {
  document.documentElement.classList.add('js');
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionButton = $('#motion-toggle');
  let paused = reduce.matches;
  let motionPreference = null;
  try { motionPreference = localStorage.getItem('hen-harvest-motion'); } catch (_) { /* Storage is optional. */ }
  if (motionPreference !== null) paused = motionPreference === 'paused';
  function setMotion(next, persist = false) {
    paused = next || reduce.matches;
    document.body.classList.toggle('motion-paused', paused);
    motionButton.setAttribute('aria-pressed', String(paused));
    motionButton.textContent = reduce.matches ? 'Reduced motion enabled' : paused ? 'Play animations' : 'Pause animations';
    motionButton.disabled = reduce.matches;
    if (persist) { try { localStorage.setItem('hen-harvest-motion', paused ? 'paused' : 'playing'); } catch (_) {} }
  }
  setMotion(paused);
  motionButton.addEventListener('click', () => setMotion(!paused, true));
  reduce.addEventListener('change', () => setMotion(reduce.matches || paused));
  const welcome = $('.welcome');
  if (paused) welcome.classList.add('no-welcome');
  window.setTimeout(() => { welcome.classList.add('no-welcome'); }, 2400);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }), {threshold: .08});
    $$('.reveal').forEach(el => observer.observe(el));
  } else $$('.reveal').forEach(el => el.classList.add('is-visible'));
  // Navigation remains usable on narrow screens and closes after a selection.
  const menu = $('.menu-toggle'), nav = $('#main-nav');
  function closeMenu() { nav.classList.remove('is-open'); menu.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-label', 'Open navigation'); }
  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open'); menu.setAttribute('aria-expanded', String(open)); menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  $$('a,button', nav).forEach(el => el.addEventListener('click', closeMenu));
  window.addEventListener('resize', () => { if (window.innerWidth > 650) closeMenu(); });
  // A small pointer response for fine pointers only. All main artwork remains vector.
  const visual = $('.hero-visual'), art = $('#farm-art');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  visual.addEventListener('pointermove', event => {
    if (paused || !finePointer.matches) return;
    const r = visual.getBoundingClientRect();
    art.style.transform = `translate(${((event.clientX-r.left)/r.width-.5)*8}px,${((event.clientY-r.top)/r.height-.5)*6}px)`;
  });
  visual.addEventListener('pointerleave', () => { art.style.transform = ''; });
  const day = $('#day-toggle');
  day.addEventListener('click', () => {
    const evening = visual.classList.toggle('is-evening');
    day.setAttribute('aria-pressed', String(evening));
    day.setAttribute('aria-label', evening ? 'Switch farm illustration to daytime' : 'Switch farm illustration to evening');
    $('span', day).textContent = evening ? 'A peaceful little evening' : 'A sunny little day';
  });
  // Farm tabs and map pins share one state. Tabs support arrow, Home and End keys.
  const spots = {
    layers: {title:'A bright start for everyday eggs.',text:'Our plan starts with 1,000 commercial layer pullets in an open-sided house, with clean water, balanced feed and room for daily care.'},
    desi: {title:'A small flock with plenty of character.',text:'A separate desi-type meat unit will start with a 100-chick trial. We plan to grow towards 200 birds per batch only after learning from the first flocks and confirming buyers.'},
    greens: {title:'Green things, growing alongside.',text:'A small 0.10-acre trial will include moringa, maize and cowpea or greens. These are potential supplements; nutritionally balanced poultry feed remains essential.'}
  };
  function selectSpot(key, moveFocus = false) {
    if (!spots[key]) return;
    $$('.farm-tabs [role="tab"]').forEach(tab => { const active=tab.dataset.spot===key;tab.setAttribute('aria-selected', String(active));tab.tabIndex=active?0:-1;if(active&&moveFocus)tab.focus(); });
    $$('.map-pin').forEach(pin => { const active=pin.dataset.spot===key;pin.classList.toggle('is-active',active);pin.setAttribute('aria-pressed',String(active)); });
    const panel=$('#farm-detail');panel.setAttribute('aria-labelledby',`tab-${key}`);$('h3',panel).textContent=spots[key].title;$('p',panel).textContent=spots[key].text;
  }
  $$('[data-spot]').forEach(el => el.addEventListener('click', () => selectSpot(el.dataset.spot)));
  const tabs=$$('.farm-tabs [role="tab"]');
  tabs.forEach((tab,i) => tab.addEventListener('keydown', e => {let n=i;if(e.key==='ArrowDown'||e.key==='ArrowRight')n=(i+1)%tabs.length;else if(e.key==='ArrowUp'||e.key==='ArrowLeft')n=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=tabs.length-1;else return;e.preventDefault();selectSpot(tabs[n].dataset.spot,true);}));
  // Basket is an enquiry composer, not a checkout. Nothing is sent to a server.
  const dialog=$('#basket-dialog'),form=$('#basket-form'),status=$('#basket-status');
  const config=window.FARM_CONFIG||{};
  const whatsapp=typeof config.whatsappNumber==='string'&&/^\d{10,15}$/.test(config.whatsappNumber)?config.whatsappNumber:null;
  const getValue = name => $('input[name="'+name+'"]:checked',form).value;
  function draftText() {
    const eggs=Number(getValue('eggs')),birds=Number(getValue('birds')),note=$('#basket-note').value.trim();
    const lines=[`Hello ${config.farmName||'Hen & Harvest'}!`,"I’d like to enquire about availability when the farm opens."];
    if(eggs)lines.push(`Everyday eggs: ${eggs}`);
    if(birds)lines.push(`Desi-type live birds: ${birds}`);
    if(!eggs&&!birds)lines.push('I’d like to learn more about your farm.');
    if(note)lines.push(`My question: ${note}`);
    lines.push('Please confirm availability, prices and collection details.');return lines.join('\n');
  }
  function updateBasket() {
    $('#enquiry-preview').textContent=draftText();
    const eggs=Number(getValue('eggs')),birds=Number(getValue('birds'));
    const quantities=[];
    if(eggs)quantities.push(`${eggs} eggs`);
    if(birds)quantities.push(`${birds} ${birds===1?'bird':'birds'}`);
    $$('.basket-count').forEach(el=>{el.textContent=quantities.join(' · ');el.hidden=quantities.length===0;});
    $$('[data-open-basket]').forEach(el=>el.setAttribute('aria-label',`My farm basket${quantities.length?', '+quantities.join(' and '):', empty'}`));
    $('#note-count').textContent=`${$('#basket-note').value.length}/500`;
    resizeNote();
    if(whatsapp) $('#whatsapp-enquiry').href=`https://wa.me/${whatsapp}?text=${encodeURIComponent(draftText())}`;
    status.textContent='';
  }
  function resizeNote(){
    const note=$('#basket-note');
    if(!dialog.open)return;
    note.style.height='auto';
    note.style.height=Math.min(220,Math.max(112,note.scrollHeight))+'px';
  }
  form.addEventListener('input',updateBasket);
  $('#clear-basket').addEventListener('click',()=>{form.reset();updateBasket();status.textContent='Basket cleared. No products selected.';});
  function openBasket(product) {
    if(product==='birds'&&Number(getValue('birds'))===0)$('input[name="birds"][value="1"]').checked=true;
    if(product==='eggs'&&Number(getValue('eggs'))===0)$('input[name="eggs"][value="12"]').checked=true;
    updateBasket();closeMenu();if(!dialog.open)dialog.showModal();document.body.classList.add('modal-open');requestAnimationFrame(resizeNote);
  }
  $$('[data-open-basket]').forEach(el=>el.addEventListener('click',()=>openBasket()));
  $$('[data-basket-product]').forEach(el=>el.addEventListener('click',()=>openBasket(el.dataset.basketProduct)));
  $('.close-dialog').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>document.body.classList.remove('modal-open'));
  dialog.addEventListener('click',e=>{const r=dialog.getBoundingClientRect();if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();});
  form.addEventListener('submit',async e=>{e.preventDefault();try{if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');await navigator.clipboard.writeText(draftText());status.textContent='Enquiry copied. Nothing has been sent or ordered.';}catch(_){status.textContent='Copy is unavailable in this browser. Use “Save as a note” to download your enquiry.';}});
  $('#download-enquiry').addEventListener('click',()=>{const blob=new Blob([draftText()+'\n'],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='hen-and-harvest-enquiry.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='Enquiry saved on your device. Nothing has been sent or ordered.';});
  if(whatsapp){$('#whatsapp-enquiry').hidden=false;$('#contact-note').textContent='You can send this enquiry on WhatsApp. Availability and prices must be confirmed by the farm.';}
  updateBasket();
  // Hatch animation: user-triggered, closable, keyboard accessible, and silent.
  const overlay=$('#hatch-overlay');let lastFocus=null;
  function burst(){if(paused)return;for(let i=0;i<18;i++){const el=document.createElement('i');el.className='hatch-burst';const a=(Math.PI*2*i)/18;el.style.setProperty('--tx',`${Math.cos(a)*(100+Math.random()*80)}px`);el.style.setProperty('--ty',`${Math.sin(a)*110-45}px`);el.style.setProperty('--angle',`${i*39}deg`);el.style.background=['#efcc65','#789456','#e5b792'][i%3];overlay.append(el);setTimeout(()=>el.remove(),1400);}}
  function hatch(){overlay.hidden=false;overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','A little chick hatches');document.body.classList.add('modal-open');const egg=$('.hatch-egg');egg.style.animation='none';egg.querySelectorAll('g').forEach(g=>g.style.animation='none');void egg.offsetWidth;egg.style.animation='';egg.querySelectorAll('g').forEach(g=>g.style.animation='');setTimeout(burst,650);$('#hatch-status').textContent='A little chick has hatched. Well, hello there!';$('.hatch-close').focus();}
  function closeHatch(){overlay.hidden=true;document.body.classList.remove('modal-open');if(lastFocus)lastFocus.focus();}
  $('#hatch-trigger').addEventListener('click',e=>{lastFocus=e.currentTarget;hatch();});
  $('#replay-welcome').addEventListener('click',e=>{lastFocus=e.currentTarget;hatch();});
  $('#hatch-again').addEventListener('click',hatch);$('.hatch-close').addEventListener('click',closeHatch);
  overlay.addEventListener('click',e=>{if(e.target===overlay)closeHatch();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();if(!overlay.hidden)closeHatch();}if(!overlay.hidden&&e.key==='Tab'){const a=$('.hatch-close'),b=$('#hatch-again');if(e.shiftKey&&document.activeElement===a){e.preventDefault();b.focus();}else if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus();}}});
  $('#year').textContent=String(new Date().getFullYear());
})();
