// @ts-nocheck
(function(){
var bar=document.getElementById('bar'), trig=bar.querySelector('.th-dd-trigger'), menuBtn=bar.querySelector('.th-menu-btn'), mega=document.getElementById('mega');
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches, canHover=matchMedia('(hover: hover) and (pointer: fine)').matches;
var mobile=matchMedia('(max-width: 979px)');
/* scroll motion measured on mijobello.com: hide 120px past ~100px, return on a 5px upward move, exponential ease-out per frame */
var HIDE=120,TOP=100,UP=5,cur=0,vel=0,target=0,raf=0,lastT=0,last=scrollY,ticking=false;
/* spring (stiffness 300): the reveal has a small bounce, the hide is critically damped; the bar background extends above the viewport so the overshoot never leaves a gap */
function tick(now){var dt=Math.min(.033,(now-lastT)/1000);lastT=now;
  if(reduce){cur=target;vel=0}else{var K=300,z=target===0?.76:1,c=2*Math.sqrt(K)*z,n=Math.max(1,Math.ceil(dt/.004)),h=dt/n;for(var i=0;i<n;i++){vel+=(-K*(cur-target)-c*vel)*h;cur+=vel*h}}
  if(Math.abs(target-cur)<.05&&Math.abs(vel)<.5){cur=target;vel=0}
  bar.style.transform=cur===0?'none':'translateY('+cur.toFixed(3)+'px)';raf=(cur!==target||vel!==0)?requestAnimationFrame(tick):0}
function setTarget(v){if(v===target)return;target=v;if(v===0&&cur<0&&vel<500&&!reduce)vel=500;if(!raf){lastT=performance.now();raf=requestAnimationFrame(tick)}}
var hoverT=0;
function setMega(open){if(open){setTarget(0);cur=0;vel=0;bar.style.transform='none';}clearTimeout(hoverT);bar.classList.toggle('th-is-mega',open);trig.setAttribute('aria-expanded',open);menuBtn.setAttribute('aria-expanded',open);
  document.documentElement.style.overflow=(open&&mobile.matches)?"hidden":"";}
var acc=0;
var statementSection=document.querySelector('.chapter.tagline');
var headerSections=['top','wings','garnet','sapphire','zircon','process','about','faq','contact'].map(function(id){return document.getElementById(id)}).filter(Boolean);
function updateHeaderSection(){var active='top';headerSections.forEach(function(el){if(el.getBoundingClientRect().top<=innerHeight*.35)active=el.id});bar.dataset.section=active;}
function onFrame(){ticking=false;updateHeaderSection();var y=Math.max(0,scrollY),dy=y-last;last=y;
  /* direction is accumulated, and a 1-2px move against it (rounding jitter from smooth scrolling) is ignored, so the bar never flickers */
  if(dy!==0){if(dy*acc<0&&Math.abs(dy)<3){}else if(dy*acc<0){acc=dy}else{acc+=dy}}
  var statementBounds=statementSection.getBoundingClientRect();
  var showingStatement=statementBounds.top<=innerHeight*.32 && statementBounds.bottom>=innerHeight*.95;
  if(!bar.classList.contains('th-is-mega')){if(y<=TOP || showingStatement){setTarget(0);acc=0}else if(acc>=14){setTarget(-HIDE)}else if(acc<=-3){setTarget(0)}}
  bar.classList.toggle('th-is-solid',y>12);var q=Math.min(1,Math.max(0,y/150)),p=q*q*(3-2*q);bar.style.setProperty('--p',reduce?(y>12?1:0):p.toFixed(4))}
addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(onFrame)}},{passive:true});
bar.addEventListener('focusin',function(){setTarget(0)});addEventListener('resize',updateHeaderSection,{passive:true});onFrame();
/* hover text roll is CSS. mega: hover (mouse), click, keyboard */
if(canHover){
  trig.addEventListener('mouseenter',function(){setMega(true)});
  bar.addEventListener('mouseleave',function(){hoverT=setTimeout(function(){if(!mobile.matches)setMega(false)},160)});
  bar.addEventListener('mouseenter',function(){clearTimeout(hoverT)});
  bar.querySelectorAll('.th-links > a').forEach(function(a){a.addEventListener('mouseenter',function(){setMega(false)})});
}
trig.addEventListener('click',function(e){clearTimeout(hoverT);if(canHover&&e.detail>0)setMega(true);else setMega(!bar.classList.contains('th-is-mega'))});
menuBtn.addEventListener('click',function(){setMega(!bar.classList.contains('th-is-mega'))});
mega.addEventListener('click',function(e){if(e.target.closest('a'))setMega(false)});
bar.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&bar.classList.contains('th-is-mega')){setMega(false);(mobile.matches?menuBtn:trig).focus()}
  if(e.key==='ArrowDown'&&document.activeElement===trig){e.preventDefault();setMega(true);var f=mega.querySelector('.th-mgrid a');requestAnimationFrame(function(){f&&f.focus()})}});
bar.addEventListener('focusout',function(e){if(!bar.contains(e.relatedTarget)&&bar.classList.contains('th-is-mega'))setMega(false)});
document.addEventListener('click',function(e){if(!bar.contains(e.target))setMega(false)});
mobile.addEventListener('change',function(){setMega(false)});
/* language */
bar.querySelectorAll('.th-lang button').forEach(function(b){b.addEventListener('click',function(){var l=b.getAttribute('data-lang');bar.lang=l;
  bar.querySelectorAll('[data-en]').forEach(function(el){el.textContent=el.getAttribute('data-'+l)});
  bar.querySelectorAll('.th-lang button').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))})})});

})();
