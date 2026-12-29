// @ts-nocheck
(function(){
 const root=document.documentElement;let queued=false;
 function measure(){queued=false;const span=Math.max(1,document.documentElement.scrollHeight-innerHeight);root.style.setProperty('--journey',Math.min(1,scrollY/span));}
 function update(){if(!queued){queued=true;requestAnimationFrame(measure);}}
 addEventListener('scroll',update,{passive:true});addEventListener('resize',update);measure();
 document.querySelectorAll('#sapphire .services > div').forEach(el=>el.tabIndex=0);
})();
