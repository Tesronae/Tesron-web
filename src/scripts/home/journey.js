// @ts-nocheck
(()=>{
const hero=document.getElementById('top'),cloud=document.getElementById('clouds'),
  copy=hero.querySelector('.l1-copy'),
  handoff=document.getElementById('handoff');
const chapters=[document.getElementById('arrive'),...document.querySelectorAll('.chapter[data-shape]')];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let scene=null, anchors=[], height=innerHeight, extra=0, progress=0, queued=false;
const clamp01=value=>Math.max(0,Math.min(1,value));
const statement=document.getElementById('tagline');

const statementWords=reduced?[]:[...statement.children].flatMap(phrase=>{
  const words=phrase.textContent.trim().split(/\s+/).map(text=>{
    const word=document.createElement('span');
    word.className='tagline-word';
    word.textContent=text;
    return word;
  });
  phrase.replaceChildren();
  words.forEach((word,index)=>{
    if(index)phrase.append(' ');
    phrase.append(word);
  });
  return words;
});

function highlightStatement(y){
  if(!statementWords.length)return;
  const pinned=pinOverview.matches;
  // Complete the highlight just before the statement reaches its reading position.
  const start=anchors[5]-height*.72;
  const distance=height*(pinned?.62:.68);
  const progress=clamp01((y-start)/Math.max(1,distance))*statementWords.length;
  statementWords.forEach((word,index)=>{
    word.style.setProperty('--fill',clamp01(progress-index)*100+'%');
  });
}
function smooth(a,b,value){const t=clamp01((value-a)/(b-a));return t*t*(3-2*t)}
function measure(){
  height=innerHeight;extra=Math.max(0,handoff.offsetHeight-1);
  anchors=chapters.map(section=>section.getBoundingClientRect().top+scrollY);

  measureWings();
}
function chapterAt(y){
  for(let i=1;i<anchors.length;i++){
    if(y<anchors[i]){
      if(i===anchors.length-1){
        /* last chapter: finish the camera move while the opaque bands still cover the stage,
           so nothing swings in view when scrolling into or back out of the contact section */
        const end=Math.max(anchors[i-1],anchors[i]-height), start=Math.max(anchors[i-1],end-height);
        return i-1+clamp01((y-start)/Math.max(1,end-start));
      }
      const start=anchors[i-1];
      return i-1+clamp01((y-start)/Math.max(1,anchors[i]-start));
    }
  }
  return anchors.length-1;
}
const overview=document.getElementById('wings');
overview.classList.add("waiting");
const pinOverview=matchMedia('(min-width:960px) and (min-height:640px) and (prefers-reduced-motion:no-preference)');
function updateOverview(raw,dive,seam){
  const hidden=overview.classList.contains('waiting');
  const beforeReveal=hidden ? dive<.81 || seam>.22 : dive<.76 || seam>.32;
  const waiting=pinOverview.matches && raw<anchors[1] && beforeReveal;
  overview.classList.toggle('waiting',waiting && !overview.matches(':focus-within'));
}
const wingPanels=chapters.slice(2,5).map(section=>({
  section, title:section.querySelector('h2'), column:section.querySelector('.col'),
  stage:section.querySelector('.wing-stage'), blocks:[...section.querySelectorAll('.col > .rv')]
}));
const firstLabel=overview.querySelector('.title-1');
const overviewStage=overview.querySelector('.overview-stage');
const overviewGems=[...overview.querySelectorAll('.index-list .gem')];
let gemRoutes=[];
function measureWings(){
  const source=firstLabel.getBoundingClientRect();
  const stageRect=overviewStage.getBoundingClientRect();
  const rail=document.querySelector('.wing-pin').getBoundingClientRect();
  gemRoutes=overviewGems.map((gem,i)=>{
    const box=gem.getBoundingClientRect();
    const transform=getComputedStyle(gem.closest('li')).transform;
    const rowShift=transform==='none'?0:new DOMMatrix(transform).m42;
    return {
      x:box.left+box.width/2-rail.left-rail.width/2,
      y:box.top+box.height/2-stageRect.top-rowShift-rail.top-i*rail.height/2
    };
  });
  for(const panel of wingPanels){
    const {title,stage,column,blocks}=panel;
    title.style.transform='';
    const rect=title.getBoundingClientRect();
    const parent=stage.getBoundingClientRect();

    if(!pinOverview.matches){
      stage.inert=false;stage.style.visibility='';
      title.style.clipPath='';
    }
    panel.lineHeight=rect.height;
    panel.scale=parseFloat(getComputedStyle(firstLabel).fontSize)/parseFloat(getComputedStyle(title).fontSize);
    panel.dx=source.left-rect.left;
    panel.dy=source.top-stageRect.top+source.height/2-(rect.top-parent.top+rect.height/2)-(overview.classList.contains("waiting")?14:0);
    if(!pinOverview.matches){
      stage.style.removeProperty('--focus');
      title.style.removeProperty('opacity');
      column.style.removeProperty('--wing-light');
      column.style.removeProperty('--spark');
      for(const block of blocks){
        for(const key of ['opacity','transform','clip-path','visibility'])block.style.removeProperty(key);
      }
    }
  }
}
const selector=document.querySelector('.wing-selector');
const wingLinks=[...selector.querySelectorAll('a')];

const marker=selector.querySelector('i');
wingLinks.forEach((link,i)=>{link.style.setProperty('--loc',i*50+'%');link.setAttribute('aria-label',link.textContent)});
function syncWingFocus(position){
  const entry=clamp01(position-1);
  const exit=zirconExitOpacity(position);
  const alpha=exit;
  const visible=pinOverview.matches && entry>0 && alpha>.02;
  selector.classList.toggle('visible',visible);
  if(!visible)return;
  selector.style.opacity=alpha;
  const forming=entry<1;
  selector.classList.toggle('forming',forming);
  selector.inert=forming;
  selector.style.setProperty('--draw',smooth(.48,.92,entry));
  if(forming){
    wingLinks.forEach((link,i)=>{
      const route=gemRoutes[i];
      const arrival=smooth(.035*i,.55+.10*i,entry);
      const remaining=1-arrival;
      const bend=4*arrival*remaining;
      const style=i===0?selector.style:link.style;
      style.setProperty('--gem-x',(route.x*remaining-9*bend)+'px');
      style.setProperty('--gem-y',(route.y*remaining+5*bend)+'px');
      style.setProperty('--gem-size',i===0?.8+.2*arrival:1.333-.333*arrival);
      style.setProperty('--muted',smooth(.32,.86,arrival)*100+'%');
    });
  }
  const index=Math.max(0,Math.min(2,position-2));
  const active=Math.round(index);
  marker.style.transform='scaleY('+index/2+')';
  selector.style.setProperty('--point',index*50+'%');
  selector.style.setProperty('--active',wingLinks[active].style.getPropertyValue('--tone'));
  marker.style.setProperty('--tone','var(--active)');
  wingLinks.forEach((link,i)=>{
    if(i===active)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
    const panel=wingPanels[i];
    panel.section.classList.toggle('is-current',i===active);
  });
}
function zirconExitOpacity(position){
  return 1-smooth(4.48,4.94,position);
}
function animateWings(y,position){
  const enabled=pinOverview.matches;
  const t=enabled?clamp01((y-anchors[1])/Math.max(1,anchors[2]-anchors[1])):0;
  const morphing=t>0 && t<1;
  overview.classList.toggle('morphing',morphing);
  overview.style.setProperty('--overview-alpha',1-smooth(.09,.36,t));
  overview.style.setProperty('--dim',1-.75*smooth(0,.22,t));
  overview.querySelector('.col').inert=enabled && t>.32;
  if(!enabled)return;
  wingPanels.forEach(({section,title,column,stage,blocks,dx,dy,scale},index)=>{
    const end=anchors[index+2];
    const u=Math.min(2,Math.max(0,position-2));
    const d=index-u,abs=Math.abs(d);
    const exitOpacity=index===2?zirconExitOpacity(position):1;
    stage.inert=abs>.5 || y<anchors[2]-height*.34 || exitOpacity===0;
    stage.style.visibility=abs>=1||exitOpacity===0?'hidden':'';
    if(index===2)stage.style.opacity=exitOpacity;

    if(y>=anchors[2]){
      // Each heading rolls within its own column, independent of the other column's height.
      const strength=1-smooth(.14,.85,abs);
      const lift=d*wingPanels[index].lineHeight;
      title.style.opacity=strength;
      title.style.transform='translate3d(0,'+lift+'px,0)';
      const crop=Math.min(100,abs*100);
      title.style.clipPath=d<0 ? 'inset('+crop+'% -8% 0)' : 'inset(0 -8% '+crop+'%)';
      column.style.setProperty('--spark',0);
      column.style.setProperty('--wing-light',strength);
      blocks.forEach((block,n)=>{
        const counter=block.classList.contains('productMark');
        const stagger=counter?0:Math.min(n,4)*.018;
        const opacity=1-smooth(.08,.54,abs+d*stagger);
        block.style.opacity=opacity;
        block.style.visibility=opacity>0?'visible':'hidden';
        const travel=counter?17:26+Math.min(n,4)*3;
        block.style.transform='translate3d(0,'+d*travel+'px,0)';
        block.style.clipPath='none';
      });
      return;
    }
    title.style.clipPath='';
    const start=index===0?anchors[1]:end-height*.84;
    const phase=clamp01((y-start)/(end-start));
    const grow=smooth(index===0?.15:.22,.68,phase);
    const small=1-grow;
    const alpha=index===0?Number(phase>0):smooth(.12,.38,phase);
    const x=small*(index===0?dx:26);
    const top=small*(index===0?dy:height*.38);
    title.style.opacity=alpha;
    title.style.transform=phase===1?'none':'translate3d('+x+'px,'+top+'px,0) scale('+(scale*small+grow)+')';
    column.style.setProperty('--spark',alpha*(1-smooth(.15,.46,phase)));
    column.style.setProperty('--wing-light',smooth(.35,.74,phase));
    blocks.forEach((block,n)=>{
      const from=.45+Math.min(n,4)*.05;
      const amount=smooth(from,from+.22,phase);
      block.style.visibility=amount===0?'hidden':'visible';
      block.style.opacity=amount;
      block.style.transform=amount===1?'none':'translateY('+((1-amount)*22)+'px)';
      block.style.clipPath=amount===1?'none':'inset(0 0 '+((1-amount)*100)+'% 0)';
    });
  });
}
pinOverview.addEventListener('change',()=>{
  if(!pinOverview.matches){
    const zirconStage=wingPanels[2].stage;
    zirconStage.style.opacity='';
    zirconStage.style.visibility='';
    zirconStage.inert=false;
  }
  measure();
  schedule();
});
let visualY=Math.max(0,scrollY), lastScrub=0,flightLead=visualY;
function scrub(now=performance.now()){
  queued=false;
  const raw=Math.max(0,scrollY),span=height*1.4;
  const dt=Math.min(64,Math.max(1,now-lastScrub));
  lastScrub=now;
  const flightEnd=anchors[1];
  if(!reduced && Math.min(raw,visualY)<flightEnd && Math.max(raw,visualY)<flightEnd+height*.6){
    // Exact two-pole response, independent of refresh rate and without overshoot.
    const step=dt/46, decay=Math.exp(-step), delta=flightLead-raw;
    visualY=raw+((visualY-raw)+delta*step)*decay;
    flightLead=raw+delta*decay;
  }else{
    if(reduced || (raw>span+extra+height*.1 && (!pinOverview.matches || raw<anchors[2]-height || raw>anchors[4]+height)) || Math.abs(raw-visualY)>height)
      visualY=raw;
    else visualY+=(raw-visualY)*(1-Math.exp(-dt/(raw>=anchors[2]-height && raw<=anchors[4]+height ? 108 : 68)));
    flightLead=visualY;
  }
  if(Math.abs(raw-visualY)<.05 && Math.abs(raw-flightLead)<.05)visualY=flightLead=raw;
  else schedule();
  const y=visualY,travel=clamp01(y/span);
  highlightStatement(y);
  const descend=smooth(.26,.96,travel);
  const oceanTravel=height*(.055*smooth(.12,.5,travel)+1.36*descend);
  // Preserve the original trajectory, including the departure beyond span.
  // Both layers now use one smoothed viewport-space position on every frame.
  hero.style.setProperty('--ocean-offset',(-Math.max(0,y-span)-oceanTravel)+'px');
  hero.style.setProperty('--cs',(Math.min(raw,span)-oceanTravel)+'px');
  const valley=travel>=.57;
  let seam=null;
  if(valley&&travel<1){
    seam=Math.max(cloud.getBoundingClientRect().bottom/height-.12,1.25-1.55*smooth(.57,.96,travel));
  }
  // Keep cloud entry aligned with the hero and finish exactly at the overview.
  const pathSpan=Math.min(span,flightEnd),entry=.6,run=(1-entry)*pathSpan;
  const distance=Math.max(0,y-entry*pathSpan);
  const portion=2*distance/(run+Math.sqrt(run*run+4*(flightEnd-pathSpan)*distance));
  const dive=y>=flightEnd?1:y<=entry*pathSpan?y/pathSpan:entry+(1-entry)*portion;
  updateOverview(raw,dive,seam);

  progress=chapterAt(y);
  if(pinOverview.matches && progress>=2 && progress<4){
    const current=Math.floor(progress);
    const distance=anchors[current+1]-y;
    progress=current+smooth(.035,.97,1-distance/(height*.90));
  }
  animateWings(y,progress);
  syncWingFocus(progress);
  window.wingRotation=pinOverview.matches?Math.max(0,Math.min(2,progress-2))*Math.PI*0.12:0;
  scene?.setProgress(progress);scene?.setDescent(dive,valley,0,seam);
  copy.style.opacity=1-smooth(.15,.47,travel);
}
function schedule(){
  if(!queued){
    if(performance.now()-lastScrub>90)lastScrub=performance.now()-16;
    queued=true;
    requestAnimationFrame(scrub);
  }
}
// One soft pulse of the crystal when it first appears. Manual input takes priority.
let pulseFrame=0,previewing=false;
function stopPreview(){
 if(!previewing)return;
 cancelAnimationFrame(pulseFrame);
 previewing=false;
 scene.openingPulse(0);
}
function playPreview(){
 if(reduced||scrollY>4||document.hidden)return;
 previewing=true;
 const start=performance.now();
 function pulse(now){
  const p=Math.min(1,Math.max(0,(now-start)/1600));
  if(p>=1){stopPreview();return;}
  scene.openingPulse(Math.sin(Math.PI*p)**2);
  pulseFrame=requestAnimationFrame(pulse);
 }
 pulse(start);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPreview()});
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',stopPreview);
document.querySelectorAll('#sapphire .services > div').forEach((panel,index)=>{
  for(const event of ['pointerenter','focus'])panel.addEventListener(event,()=>scene?.setHover(index));
  for(const event of ['pointerleave','blur'])panel.addEventListener(event,()=>scene?.setHover(-1));
});
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',()=>{measure();scene?.resize();schedule()});
document.fonts?.ready.then(()=>{measure();schedule()});
if(window.ResizeObserver)new ResizeObserver(()=>{measure();schedule()}).observe(document.getElementById('main'));
document.addEventListener('visibilitychange',()=>{if(document.hidden)scene?.stop();else scene?.start()});
measure();scrub();

// The 3D scene is large, so it loads after the page is readable and usable.
async function loadScene(){
  const root=document.documentElement;
  try{
    const {createScene}=await import('./scene3d.js');
    scene=createScene(document.getElementById('gl'),{reducedMotion:reduced});
    scene.setProgress(0);scene.setDescent(0,false,0,null);
    measure();scrub();scene.snap();
    if(!document.hidden)scene.start();
    root.classList.add('scene-ready');
    playPreview();
  }catch(error){
    scene=null;
    root.classList.add('no-webgl');
    console.warn('3D scene unavailable',error);
  }
}
const whenIdle=()=>'requestIdleCallback' in window?requestIdleCallback(loadScene,{timeout:1500}):setTimeout(loadScene,200);
if(document.readyState==='complete')whenIdle();else addEventListener('load',whenIdle,{once:true});
})();
