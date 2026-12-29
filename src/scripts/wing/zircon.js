// @ts-nocheck
(() => {
  const box = document.querySelector('.cloud .pts');
  const W = 100, H = 100, pts = [];
  const bays = 5, floors = 4, x0 = 14, x1 = 86, y0 = 18, y1 = 88;
  for (let f = 0; f <= floors; f++) {            // floor slabs
    const y = y1 - (y1 - y0) * f / floors;
    for (let i = 0; i <= 22; i++) pts.push([x0 + (x1 - x0) * i / 22, y]);
  }
  for (let b = 0; b <= bays; b++) {              // columns
    const x = x0 + (x1 - x0) * b / bays;
    for (let i = 1; i < 14; i++) pts.push([x, y1 - (y1 - y0) * i / 14]);
  }
  for (let b = 0; b < bays; b++) {               // bracing in the ground storey
    const xa = x0 + (x1 - x0) * b / bays, xb = x0 + (x1 - x0) * (b + 1) / bays, ya = y1, yb = y1 - (y1 - y0) / floors;
    for (let i = 1; i < 6; i++) pts.push([xa + (xb - xa) * i / 6, ya + (yb - ya) * i / 6]);
  }
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const frag = document.createDocumentFragment();
  const flat=pts.splice(0);
  for(const depth of [1,0]){
   for(const [x,y] of flat)pts.push([x*.84+1+depth*14,y*.88+11-depth*12,depth]);
  }
  for(let f=0;f<=floors;f++)for(let b=0;b<=bays;b++)for(let q=1;q<9;q++){
    pts.push([(x0+(x1-x0)*b/bays)*.84+1+14*q/9,(y1-(y1-y0)*f/floors)*.88+11-12*q/9,.55]);
  }
  for (const [x, y, depth] of pts) {
    const i = document.createElement('i');
    i.style.setProperty('--alpha',1-depth*.66);
    i.style.setProperty('--lag',Math.round((100-y)*11+rnd()*400)+'ms');
    i.style.setProperty('--tx', `calc(${x}cqw - 2px)`);
    i.style.setProperty('--ty', `calc(${y}cqh - 2px)`);
    i.style.setProperty('--sx', `calc(${(rnd() * W).toFixed(1)}cqw - 2px)`);
    i.style.setProperty('--sy', `calc(${(rnd() * H).toFixed(1)}cqh - 2px)`);
    frag.append(i);
  }
  box.style.containerType = 'size';
  box.append(frag);
})();
(()=>{
 const media=matchMedia('(prefers-reduced-motion:reduce)');
 const section=document.getElementById('research'),panel=section.querySelector('.showcase');
 const parts=[...panel.querySelectorAll('[data-step]')];
 const delays=[240];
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
 for(const anchor of document.querySelectorAll('a[href="#research"],a[href="#wing-top"]')){
  anchor.addEventListener('click',event=>{
   if(media.matches||event.defaultPrevented||event.button!==0||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
   event.preventDefault();
   const hash=anchor.getAttribute('href');
   const target=hash==='#research'?window.scrollY+section.getBoundingClientRect().top-parseFloat(getComputedStyle(section).scrollMarginTop||'0'):0;
   travel(Math.max(0,Math.min(target,document.documentElement.scrollHeight-window.innerHeight)),hash);
  });
 }
 for(const type of ['wheel','touchstart','pointerdown','keydown','popstate'])window.addEventListener(type,cancel,{passive:true});
 media.addEventListener('change',cancel);
})();
