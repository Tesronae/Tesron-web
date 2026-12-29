// @ts-nocheck
(()=>{
 const media=matchMedia('(prefers-reduced-motion:reduce)');
 const section=document.getElementById('digital-services'),panel=section.querySelector('.showcase');
 const parts=[...panel.querySelectorAll('[data-step]')];
 const delays=[850,900,850,600];
 let stage=0,visible=false,timer=null,observer=null,arrived=false;
 function pause(){if(timer!==null){clearTimeout(timer);timer=null}}
 function paint(){parts.forEach((el,i)=>el.classList.toggle('shown',i<stage));panel.classList.toggle('assembled',stage>0)}
 function advance(){
  if(timer!==null||!visible||document.hidden||media.matches||stage>=Math.max(1,parts.length))return;
  timer=setTimeout(()=>{timer=null;stage++;paint();advance()},delays[stage]);
 }
 function setup(){
  pause();observer?.disconnect();observer=null;
  if(media.matches||!('IntersectionObserver' in window)){
   panel.classList.remove('playing');stage=Math.max(1,parts.length);paint();return;
  }
  stage=0;visible=false;
  panel.classList.add('playing');paint();
  observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
    if(entry.target!==panel)continue;
    const ratio=entry.intersectionRatio;
    visible=entry.isIntersecting&&ratio>=.25;
    if(visible){
     if(!arrived){arrived=true;section.classList.add('arrive')}
     advance();
    }else{
     pause();
     // Reset only near the point of leaving the viewport, so minor
     // movements around the playback threshold don't keep restarting it.
     if(!entry.isIntersecting||ratio<=.08){stage=0;paint()}
    }
   }
  },{threshold:[0,.08,.25]});observer.observe(panel);
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else advance()});
 media.addEventListener('change',setup);setup();

 // A deliberate, interruptible anchor transition. Ordinary scrolling stays native.
 let frame=null;
 function cancel(){if(frame!==null){cancelAnimationFrame(frame);frame=null}}
 function travel(target,hash){
  cancel();
  const start=window.scrollY, distance=target-start;
  if(Math.abs(distance)<2)return;
  const duration=Math.min(1200,Math.max(650,Math.abs(distance)*.95));
  const begun=performance.now();
  function tick(now){
   const p=Math.min(1,(now-begun)/duration);
   const eased=p*p*(3-2*p);
   window.scrollTo(0,start+distance*eased);
   if(p<1)frame=requestAnimationFrame(tick);
   else{frame=null;history.pushState(null,'',hash)}
  }
  frame=requestAnimationFrame(tick);
 }
 for(const anchor of document.querySelectorAll('a[href="#digital-services"],a[href="#wing-top"]')){
  anchor.addEventListener('click',event=>{
   if(media.matches||event.defaultPrevented||event.button!==0||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
   event.preventDefault();
   const hash=anchor.getAttribute('href');
   const target=hash==='#digital-services'?window.scrollY+section.getBoundingClientRect().top-parseFloat(getComputedStyle(section).scrollMarginTop||'0'):0;
   travel(Math.max(0,Math.min(target,document.documentElement.scrollHeight-window.innerHeight)),hash);
  });
 }
 for(const type of ['wheel','touchstart','pointerdown','keydown','popstate'])window.addEventListener(type,cancel,{passive:true});
 media.addEventListener('change',cancel);
})();
