// @ts-nocheck
(function(){
  "use strict";
  /* Comes from PUBLIC_CONTACT_EMAIL. When empty, visitors can only copy the brief. */
  var CONTACT_EMAIL = document.getElementById("brief").dataset.email || "";
  var root=document.documentElement;
  var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  var yr=document.getElementById("yr");if(yr)yr.textContent=new Date().getFullYear();

  /* ---- Offer tabs: roving tabindex, arrow keys, sliding pill ---- */
  [].forEach.call(document.querySelectorAll(".offer"),function(offer){
    var tabs=[].slice.call(offer.querySelectorAll('[role="tab"]')),list=offer.querySelector(".offer-tabs");
    list.style.setProperty("--n",tabs.length);
    function select(i,focus){
      tabs.forEach(function(t,k){var on=k===i;t.setAttribute("aria-selected",String(on));t.tabIndex=on?0:-1;
        document.getElementById(t.getAttribute("aria-controls")).hidden=!on;});
      list.style.setProperty("--i",i);if(focus)tabs[i].focus();
    }
    tabs.forEach(function(t,i){
      t.addEventListener("click",function(){select(i,false);});
      t.addEventListener("keydown",function(e){
        var n=tabs.length,j=null;
        if(e.key==="ArrowRight")j=(i+1)%n;else if(e.key==="ArrowLeft")j=(i-1+n)%n;else if(e.key==="Home")j=0;else if(e.key==="End")j=n-1;
        if(j!==null){e.preventDefault();select(j,true);}
      });
    });
  });

  /* Activate each stage when it reaches the first stage's pinned reading position. */
  var processSection=document.getElementById("process");
  var stages=Array.from(processSection.querySelectorAll(".stage"));
  var reel=processSection.querySelector(".counter-col");
  var bar=processSection.querySelector(".counter-bar");
  var processStops=matchMedia("(min-width:960px) and (min-height:640px) and (prefers-reduced-motion:no-preference)");
  processStops.addEventListener("change",updateProcessStage);
  var activeStage=-1;

  const ridgeStatement=document.querySelector('.chapter.tagline');
  const landscape=processSection.querySelector('.process-landscape');
  const bank=landscape.querySelector('.slope');
  const stillLandscape=matchMedia('(prefers-reduced-motion: reduce)');
  const clampRidge=x=>Math.max(0,Math.min(1,x));
  function ramp(from,to,x){
    const u=clampRidge((x-from)/(to-from));
    return u*u*(3-2*u);
  }
  const headingBox=processSection.querySelector('.process-sticky');
  let active=false,view=null,attached=false,weight=0;
  function drawBank(){
    if(attached)return;
    const lens=weight?Math.tan(Math.PI/10)/Math.tan(view.fov*Math.PI/360):1;
    const zoom=weight?1+weight*Math.max(0,lens*37/Math.max(8,view.radius-17)-1):1;
    const pan=weight?Math.min(.21*Math.max(0,view.sx)*weight,.32*(zoom-1)):0;
    bank.style.transform='translate3d('+(pan*100)+'vw,74vh,0) scale('+zoom+')';
  }
  window.tesronRidgeView=(radius,fov,sx)=>{
    view={radius,fov,sx,live:true};
    if(active && weight && !attached)drawBank();
  };
  function updateLandscape(top){
    const height=Math.max(innerHeight,1);
    const distance=top/height;
    const approach=distance>0 && distance<3
      ? ridgeStatement.getBoundingClientRect().top/height : 2;
    active=distance>0 && approach<1.55;
    processSection.classList.toggle('ridge-entry',active);
    if(!active){
      if(distance>=3)view=null;
      return;
    }
    const p=clampRidge(1-distance);
    if(!view?.live){
      const close=ramp(0,1,approach);
      view={radius:54-34.5*close,fov:36-2*close,sx:1.3*close};
    }
    // The centre of the silhouette is 21vh below the image top.
    // Keep another 12vh clear above the first text line, as in the wide view.
    const headingTop=headingBox.getBoundingClientRect().top;
    const crestTop=headingTop-.33*height;
    const still=stillLandscape.matches;
    attached=!still && crestTop<=.74*height;
    landscape.classList.toggle('attached',attached);
    landscape.style.setProperty('--crest-top',(crestTop-top)+'px');
    weight=still?0:ramp(.74,.94,crestTop/height);
    if(attached)bank.style.transform='none';
    else drawBank();
    bank.style.opacity=1-ramp(.72,.98,p);
    landscape.style.setProperty('--night',ramp(0,.88,p));
  }
  stillLandscape.addEventListener('change',updateProcessStage);
  function updateProcessStage(){
    var sectionTop=processSection.getBoundingClientRect().top;
    updateLandscape(sectionTop);
    var next=0;
    var reelPosition;
    if(processStops.matches){
      var step=Math.min(stages.length-1,Math.max(0,-sectionTop)/(innerHeight*.65));
      var current=Math.floor(step);
      var following=Math.min(current+1,stages.length-1);
      // Hold for the first half of each interval, then ease to the next measured heading.
      var t=Math.max(0,(step-current-.5)*2);
      var blend=t*t*(3-2*t);
      var start=stages[current].offsetTop-stages[0].offsetTop;
      var travel=stages[following].offsetTop-stages[current].offsetTop;
      processSection.style.setProperty("--list-offset",-(start+travel*blend)+"px");
      stages.forEach(function(stage,i){
        var light=.32;
        if(i<current)light=0;
        if(i===current)light=sectionTop>0?.32:Math.pow(1-blend,2);
        else if(i===following)light=.32+.68*blend;
        stage.style.setProperty("--stage-light",light);
      });
      reelPosition=current+(following-current)*blend;
      next=sectionTop>0?0:1+(.32+.68*blend>=Math.pow(1-blend,2)?following:current);
    }else if(sectionTop<=0){
      var readingLine=stages[0].getBoundingClientRect().top-sectionTop;
      next=1;
      for(var i=1;i<stages.length;i++){
        if(stages[i].getBoundingClientRect().top>readingLine)break;
        next=i+1;
      }
    }
    if(!processStops.matches&&next>0){
      var active=stages[next-1];
      var following=stages[next];
      var top=active.getBoundingClientRect().top;
      var interval=following ? following.getBoundingClientRect().top-top : Math.max(1,stages[1].offsetTop-stages[0].offsetTop);
      var fraction=Math.max(0,Math.min(1,(readingLine-top)/interval));
      active.style.setProperty("--exit-opacity",1-fraction*fraction);
    }
    reel.style.setProperty("--s",reelPosition===undefined?Math.max(0,next-1):reelPosition);
    if(next===activeStage)return;
    activeStage=next;
    stages.forEach(function(stage,i){stage.classList.toggle("on",i+1===next);stage.classList.toggle("past",i+1<next);});
    bar.style.setProperty("--p",next/stages.length);
  }
  var processPanel=processSection.querySelector(".process-sticky");
  function measureProcessPanel(){
    processSection.style.setProperty("--process-panel-height",processPanel.offsetHeight+"px");
  }
  measureProcessPanel();
  if("ResizeObserver" in window)new ResizeObserver(measureProcessPanel).observe(processPanel);
  updateProcessStage();
  window.addEventListener("scroll",updateProcessStage,{passive:true});
  window.addEventListener("resize",updateProcessStage);
  window.addEventListener("pageshow",updateProcessStage);
  if("ResizeObserver" in window)new ResizeObserver(updateProcessStage).observe(processSection);

  /* ---- Hide the journey captions while a full-width band fills the screen ---- */
  var bands=[].slice.call(document.querySelectorAll(".band,.foot")),inView=new Set();
  if("IntersectionObserver" in window&&bands.length){
    var bio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)inView.add(e.target);else inView.delete(e.target);});
      root.classList.toggle("in-band",inView.size>0);},{rootMargin:"-78% 0px 0px 0px"});
    bands.forEach(function(b){bio.observe(b);});
  }

  /* ---- Wing CTAs pre-select the matching option in the brief ---- */
  var form=document.getElementById("brief");
  var map={garnet:0,sapphire:1,zircon:2};
  [].forEach.call(document.querySelectorAll("[data-interest]"),function(a){
    a.addEventListener("click",function(){
      var k=map[a.getAttribute("data-interest")],r=form&&form.querySelectorAll('input[name="interest"]')[k];
      if(r)r.checked=true;
      setTimeout(function(){var n=form&&form.querySelector('input[name="name"]');if(n)n.focus({preventScroll:true});},reduce?0:700);
    });
  });

  /* ---- Brief builder ---- */
  if(form){
    var out=document.getElementById("brief-out"),txt=document.getElementById("brief-text"),err=document.getElementById("brief-error"),
        copyB=document.getElementById("brief-copy"),mail=document.getElementById("brief-mail"),status=document.getElementById("brief-status");
    function field(n){return form.elements[n];}
    form.addEventListener("input",function(e){if(e.target.getAttribute("aria-invalid")==="true"&&e.target.value.trim()){e.target.removeAttribute("aria-invalid");}});
    form.addEventListener("submit",function(e){
      e.preventDefault();
      var name=field("name"),details=field("details"),missing=[];
      [name,details].forEach(function(f){var bad=!f.value.trim();f.setAttribute("aria-invalid",String(bad));if(bad)missing.push(f);});
      if(missing.length){
        err.textContent=missing.length===2?"Add your name and a few lines about the project to create the brief.":(missing[0]===name?"Add your name to create the brief.":"Add a few lines about the project to create the brief.");
        err.hidden=false;missing[0].focus();return;
      }
      err.hidden=true;
      var interest=(form.querySelector('input[name="interest"]:checked')||{}).value||"Not sure yet";
      var company=field("company").value.trim();
      var brief="Project brief for TESRON\n\nName: "+name.value.trim()+(company?"\nCompany: "+company:"")+"\nDirection: "+interest+"\n\n"+details.value.trim();
      txt.textContent=brief;out.hidden=false;status.textContent="";
      if(CONTACT_EMAIL){mail.hidden=false;mail.href="mailto:"+CONTACT_EMAIL+"?subject="+encodeURIComponent("Project brief: "+name.value.trim())+"&body="+encodeURIComponent(brief);}
      txt.focus({preventScroll:true});out.scrollIntoView({behavior:reduce?"auto":"smooth",block:"nearest"});
    });
    copyB.addEventListener("click",function(){
      var t=txt.textContent;
      function done(){status.textContent="Brief copied. Paste it into an email or message to TESRON.";}
      function fallback(){var r=document.createRange();r.selectNodeContents(txt);var s=getSelection();s.removeAllRanges();s.addRange(r);
        try{document.execCommand("copy");done();}catch(_){status.textContent="Select the brief above and copy it with your keyboard.";}}
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,fallback);else fallback();
    });
  }
})();
