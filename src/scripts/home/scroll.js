// @ts-nocheck
/* Smooth scroll engine: inertial wheel, eased anchor jumps, and a scroll-velocity signal for the ticker */
(function(){
 const root=document.documentElement, reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let target=scrollY, frame=0, last=0, mode=null, tween=null, velocity=0, lastY=scrollY, lastT=performance.now();
 const TAU=110; /* ms; exponential follow for wheel input */
 const maxY=()=>Math.max(0,root.scrollHeight-innerHeight);
 const clamp=v=>Math.max(0,Math.min(maxY(),v));
 const easeIO=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2; /* cubic in-out for travel between sections */
 function stop(){cancelAnimationFrame(frame);frame=0;last=0;mode=null;tween=null;target=scrollY;root.style.scrollBehavior='';}
 function begin(){root.style.scrollBehavior='auto';if(!frame)frame=requestAnimationFrame(tick);}
 function tick(now){
  const dt=last?Math.min(50,now-last):16.7;last=now;
  if(mode==='tween'){
   const p=Math.min(1,(now-tween.t0)/tween.d), y=tween.from+(clamp(tween.to)-tween.from)*easeIO(p);
   window.scrollTo(0,y);
   if(p>=1){const done=tween.done;stop();if(done)done();return;}
  }else{
   target=clamp(target);
   const next=scrollY+(target-scrollY)*(1-Math.exp(-dt/TAU));
   if(Math.abs(target-next)<.5){window.scrollTo(0,target);stop();return;}
   window.scrollTo(0,next);
  }
  frame=requestAnimationFrame(tick);
 }
 addEventListener('wheel',()=>{if(frame)stop()},{passive:true});
 /* eased jump to an element or y */
 function scrollToY(y,done){
  y=clamp(y);
  if(reduced.matches){window.scrollTo({top:y,behavior:'auto'});if(done)done();return;}
  const dist=Math.abs(y-scrollY);
  if(dist<2){if(done)done();return;}
  cancelAnimationFrame(frame);frame=0;last=0;
  mode='tween';tween={from:scrollY,to:y,t0:performance.now(),d:Math.min(900,Math.max(380,300+dist*.14)),done};begin();
 }
 function offsetFor(el){
  if(el.matches('.chapter.wing') && matchMedia('(min-width:960px) and (min-height:640px) and (prefers-reduced-motion:no-preference)').matches)
    return el.getBoundingClientRect().top+scrollY;
  const pad=parseFloat(getComputedStyle(root).scrollPaddingTop)||0, mt=parseFloat(getComputedStyle(el).scrollMarginTop)||0;
  return el.getBoundingClientRect().top+scrollY-pad-mt;
 }
 document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest('a[href^="#"]');if(!a)return;
  const id=decodeURIComponent(a.getAttribute('href').slice(1));
  const el=id?document.getElementById(id):null;
  if(id&&!el)return;
  e.preventDefault();
  const y=(!el||id==='top')?0:offsetFor(el);
  if(history.pushState)history.pushState(null,'',id?'#'+id:location.pathname+location.search);
  scrollToY(y,()=>{if(el){if(!el.hasAttribute('tabindex')&&!/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName))el.setAttribute('tabindex','-1');el.focus({preventScroll:true});}});
 });
 /* user takes over: touch, scrollbar drag, keyboard */
 for(const ev of ['touchstart','pointerdown','keydown'])addEventListener(ev,()=>{if(frame)stop();},{passive:true});
 reduced.addEventListener('change',stop);addEventListener('resize',()=>{if(mode==='wheel')target=clamp(target);});
 /* velocity signal (px/ms, smoothed) shared with the ticker */
 addEventListener('scroll',()=>{const now=performance.now(),dt=Math.max(1,now-lastT);velocity=velocity*.6+((scrollY-lastY)/dt)*.4;lastY=scrollY;lastT=now;},{passive:true});
 window.tesronScroll={to:scrollToY,toEl:el=>scrollToY(offsetFor(el)),get velocity(){return performance.now()-lastT>120?0:velocity;},stop};
})();
