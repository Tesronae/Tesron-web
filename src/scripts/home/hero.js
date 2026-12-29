// @ts-nocheck

(function(){
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero=document.getElementById('top'), heroBg=hero.querySelector('.hero-bg');
  const bg=document.getElementById('bg'), bctx=bg.getContext('2d');
  let BW,BH,bdpr,lastT=0,skyFrame=0;
  function rng(seed){var s=seed>>>0;return function(){s=(s+0x6D2B79F5)>>>0;var t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
  var R = rng(20261108);
  function clamp(v,a,b){return v<a?a:v>b?b:v;}
  var dust=[];for(var di=0;di<130;di++)dust.push({x:R(),y:R(),s:.6+R()*1.4,v:.00002+R()*.00005,p:R()*6.28});
  var gems=[["226,86,108"],["106,149,255"],["94,211,198"]];
  function drawBG(t){
    lastT=t;var c=bctx,w=BW,h=BH;if(!w||!h)return;
    c.clearRect(0,0,w,h);
    var wide=w>=960,ox=wide?w*.7:w*.5,oy=wide?h*.4:h*.31,i,k;
    var g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,"#02040B");g.addColorStop(.5,"#040D26");g.addColorStop(.8,"#08214F");g.addColorStop(1,"#040B1E");
    c.fillStyle=g;c.fillRect(0,0,w,h);
    var rr=Math.max(w,h)*.6,rg=c.createRadialGradient(ox,oy,0,ox,oy,rr);
    rg.addColorStop(0,"rgba(60,140,255,.40)");rg.addColorStop(.35,"rgba(30,90,220,.16)");rg.addColorStop(1,"rgba(0,0,0,0)");
    c.fillStyle=rg;c.fillRect(0,0,w,h);
    var vg=c.createRadialGradient(w*.1,h*.15,0,w*.1,h*.15,w*.5);
    vg.addColorStop(0,"rgba(110,70,255,.14)");vg.addColorStop(1,"rgba(110,70,255,0)");
    c.fillStyle=vg;c.fillRect(0,0,w,h);
    // vault rings
    c.lineWidth=1;
    for(k=1;k<=7;k++){c.strokeStyle="rgba(90,160,255,"+(.24-k*.028).toFixed(3)+")";c.beginPath();c.arc(ox,oy+h*.12,h*(.1+k*.1),0,6.2832);c.stroke();}
    // rays
    c.strokeStyle="rgba(120,180,255,.05)";c.beginPath();
    for(i=0;i<28;i++){var a=i/28*6.2832+t*.00002;c.moveTo(ox+Math.cos(a)*h*.3,oy+Math.sin(a)*h*.3);c.lineTo(ox+Math.cos(a)*h*1.5,oy+Math.sin(a)*h*1.5);}
    c.stroke();
    // dust
    for(i=0;i<dust.length;i++){var d=dust[i];d.y-=d.v*33;if(d.y<0)d.y+=1;
      c.fillStyle="rgba(170,210,255,"+(.18+.4*Math.abs(Math.sin(t*.0015+d.p))).toFixed(3)+")";
      c.fillRect(d.x*w,d.y*h,d.s,d.s);}
  }

  /* ---------- Parallax star layers (drawn once) and foreground motes ---------- */
  var starCv=[].slice.call(document.querySelectorAll(".stars")),starCfg=[[110,.7,.5],[60,1.1,.7],[22,1.7,.9]];
  function drawStars(){
    var sr=rng(77);
    starCv.forEach(function(c,k){
      var w=Math.round(BW*bdpr),h=Math.round(BH*.62*bdpr);c.width=w;c.height=h;
      var x=c.getContext("2d"),cfg=starCfg[k];x.clearRect(0,0,w,h);
      for(var i=0;i<cfg[0];i++){var px=sr()*w,py=Math.pow(sr(),1.3)*h,r=cfg[1]*bdpr*(.6+sr()*.8),al=cfg[2]*(.35+.65*sr());
        x.fillStyle="rgba("+(k===2?"190,225,255":"170,200,255")+","+al.toFixed(2)+")";
        if(k===2){x.shadowColor="rgba(140,200,255,.9)";x.shadowBlur=6*bdpr;}
        x.beginPath();x.arc(px,py,r,0,6.2832);x.fill();}
      x.shadowBlur=0;
    });
  }
  const finishHeroContent=()=>{
  (function motes(){var host=document.querySelector(".fg-motes");if(!host)return;var r=rng(5),s="";
    for(var i=0;i<9;i++){var z=14+r()*34;s+='<i style="left:'+(r()*96).toFixed(1)+'%;top:'+(8+r()*84).toFixed(1)+'%;width:'+z.toFixed(0)+'px;height:'+z.toFixed(0)+'px;opacity:'+(.25+r()*.4).toFixed(2)+'"></i>';}
    host.innerHTML=s;})();

  /* ---------- Terrain layer: ridges and ragged lower edge ---------- */
  function hash(i,s){var x=Math.sin(i*127.1+s*311.7)*43758.5453;return x-Math.floor(x);}
  function n1(x,s){var i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return hash(i,s)*(1-u)+hash(i+1,s)*u;}
  function crest(base,amp,seed,step){var pts=[];
    for(var x=0;x<=1440+step;x+=step){var p=x/1440,sm=n1(p*2.4,seed)*.65+n1(p*5.5,seed+3)*.35,jag=1-clamp(p*1.25,0,1);
      pts.push([Math.min(x,1440),base-sm*amp+(hash(x/step,seed+9)-.5)*2*jag*amp*.22]);}
    return pts;}
  // angular on the left (jagged hills), smooth curves on the right
  function crestPath(pts){var d="M"+pts[0][0]+" "+pts[0][1].toFixed(1);
    for(var i=1;i<pts.length;i++){var a=pts[i-1],b=pts[i];
      if(a[0]<650)d+=" L"+b[0].toFixed(1)+" "+b[1].toFixed(1);
      else d+=" Q"+a[0].toFixed(1)+" "+a[1].toFixed(1)+" "+((a[0]+b[0])/2).toFixed(1)+" "+((a[1]+b[1])/2).toFixed(1);}
    var l=pts[pts.length-1];return d+" L"+l[0]+" "+l[1].toFixed(1);}
  function setD(id,d){var el=document.getElementById(id);if(el)el.setAttribute("d",d);}
  (function buildTerrain(){
    var f=crestPath(crest(140,92,4,22)),b=crestPath(crest(170,120,11,30));
    setD("rfFill",f+" V220 H0Z");setD("rfGlow",f);setD("rfRim",f);
    setD("rbFill",b+" V300 H0Z");setD("rbRim",b);
    var fr=crestPath(crest(150,78,23,34));setD("rarFill",fr+" V300 H0Z");setD("rarRim",fr);
    var r=rng(99),x=0,rects="M0 -2h1440v28h-1440z",tips="";
    while(x<1440){var w=3+r()*13,h=r()<.14?190+r()*60:18+Math.pow(r(),1.7)*160;
      rects+="M"+x.toFixed(1)+" 20h"+w.toFixed(1)+"v"+h.toFixed(1)+"h-"+w.toFixed(1)+"z";
      if(h>150&&w<12)tips+="M"+(x+w*.3).toFixed(1)+" "+(20+h-3).toFixed(1)+"h"+(w*.4).toFixed(1)+"v3h-"+(w*.4).toFixed(1)+"z";
      x+=w+(r()<.5?1:2.5+r()*5);}
    setD("tFill",rects);setD("tTips",tips);
  })();

  /* ---------- Reveals: only below-the-fold elements get a hidden start ---------- */
  if(!reduce&&"IntersectionObserver" in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.remove("pre");io.unobserve(e.target);}});},{rootMargin:"0px 0px -8% 0px"});
    [].forEach.call(document.querySelectorAll(".rv"),function(el){
      if(el.getBoundingClientRect().top>innerHeight){el.style.transitionDelay=Math.min(3,[...el.parentElement.children].filter(n=>n.matches(".rv")).indexOf(el))*65+"ms";el.classList.add("pre");io.observe(el);}
    });
  }

  /* ---------- Current section in nav ---------- */
  var links=[].slice.call(document.querySelectorAll("[data-link]"));
  if("IntersectionObserver" in window){
    var navIO=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){
      var id=e.target.id;links.forEach(function(a){if(a.getAttribute("data-link")===id)a.setAttribute("aria-current","true");else a.removeAttribute("aria-current");});}});},
      {rootMargin:"-45% 0px -50% 0px"});
    ["top","wings","garnet","sapphire","zircon","contact"].forEach(function(id){var el=document.getElementById(id);if(el)navIO.observe(el);});
  }


  };
  function resizeSky(){
    bdpr=Math.min(devicePixelRatio||1,1.5);
    BW=heroBg.clientWidth||innerWidth; BH=heroBg.clientHeight||innerHeight;
    bg.width=Math.round(BW*bdpr); bg.height=Math.round(BH*bdpr);
    bctx.setTransform(bdpr,0,0,bdpr,0,0);drawStars();drawBG(lastT);
  }
  function paintSky(time){
    skyFrame=0;
    if(document.hidden||reduce||scrollY>innerHeight*1.1)return;
    if(time-lastT>33)drawBG(time);
    skyFrame=requestAnimationFrame(paintSky);
  }
  function updateSky(){
    const y=scrollY,h=innerHeight;
    if(!reduce){
      hero.style.setProperty('--sy',Math.min(y,h*3));
      hero.style.setProperty('--hp',clamp(y/(h*.4),0,1));
      const fade=clamp((y-h*.9)/(h*1.1),0,1);
      hero.style.setProperty('--hb',fade*fade*(3-2*fade));
    }
    if(!skyFrame&&!reduce&&!document.hidden&&y<h*1.1)skyFrame=requestAnimationFrame(paintSky);
  }
  addEventListener('resize',()=>{resizeSky();updateSky()});
  addEventListener('scroll',updateSky,{passive:true});
  document.addEventListener('visibilitychange',updateSky);
  resizeSky();updateSky();
  finishHeroContent();
})();

/* TESRON cloud ocean: the attached volumetric ray-marched cloud sea, drawn as the hero's horizon band.
   Transparent above the horizon so the starry sky stays, opaque cloud below so the crystal sinks into it.
   Keep the CSS horizon if WebGL is unavailable. */
const mkClouds = (id, flip) => {
  const cv = document.getElementById(id);
  if (!cv) return;
  const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "high-performance" });
  if (!gl) {  return; }
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vert = "attribute vec2 aPosition; void main(){ gl_Position = vec4(aPosition, 0.0, 1.0); }";
  const frag = `precision highp float;
    uniform vec2 uResolution; uniform float uTime, uCoverage, uSun, uSpeed, uCamHeight, uYaw, uPitch, uAspect, uFlip, uHoleR, uGlow, uExt; uniform vec4 uHole; uniform vec2 uTrack;
    #define MAX_STEPS 56
    #define FAR 210.0
    float hash12(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float hash13(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
    float noise2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash12(i),hash12(i+vec2(1.,0.)),f.x),mix(hash12(i+vec2(0.,1.)),hash12(i+vec2(1.,1.)),f.x),f.y);}
    float noise3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=hash13(i),b=hash13(i+vec3(1,0,0)),c=hash13(i+vec3(0,1,0)),d=hash13(i+vec3(1,1,0)),e=hash13(i+vec3(0,0,1)),g=hash13(i+vec3(1,0,1)),h=hash13(i+vec3(0,1,1)),j=hash13(i+vec3(1,1,1));return mix(mix(mix(a,b,f.x),mix(c,d,f.x),f.y),mix(mix(e,g,f.x),mix(h,j,f.x),f.y),f.z);}
    float fbm2(vec2 p){float v=0.;v+=.53*noise2(p);p=p*2.09+17.7;v+=.30*noise2(p);p=p*2.12+23.5;v+=.17*noise2(p);return v;}
    vec2 getCloud(vec3 p){
      vec2 wind=vec2(uTime*.10*uSpeed,uTime*.042*uSpeed);
      vec2 q=p.xz+wind;
      float large=fbm2(q*.038);
      float small=noise2(q*.156+vec2(42.3,13.2));
      float micro=noise2(q*.37+vec2(2.5,7.4));
      float top=1.5+4.2*(large-.46)+1.75*(small-.50)+.58*(micro-.5);
      float coverage=smoothstep(mix(.40,.20,uCoverage),mix(.55,.34,uCoverage),large+.09*(small-.5));
      float height=1.-smoothstep(top-1.45,top+.36,p.y);
      float floorFade=smoothstep(-7.5,-4.2,p.y);
      float detail=noise3(p*vec3(.18,.28,.18)+vec3(wind.x*.18,0.,wind.y*.18));
      float density=coverage*height*floorFade*(.76+.48*detail);
      return vec2(clamp(density,0.,1.5),top);
    }
    vec3 sky(vec3 rd){
      float h=clamp(rd.y*.9+.19,0.,1.);
      vec3 col=mix(vec3(.29,.43,.62),vec3(.03,.09,.22),smoothstep(.0,.85,h));
      vec3 sunDir=normalize(vec3(-.55,.35,-.65));
      col+=pow(max(dot(rd,sunDir),0.),15.)*.24*uSun*vec3(.64,.75,.92);
      return col;
    }
    vec3 cloudShade(vec3 p,float d,float top){
      vec3 lightDir=normalize(vec3(-.64,.78,-.41));
      float shadow=getCloud(p+lightDir*4.4).x;
      float heightLit=exp(-.58*max(0.,top-p.y));
      float lighting=clamp(.28+.52*heightLit+.22*(1.-shadow),0.,1.);
      lighting=clamp(lighting+(noise2(p.xz*.31)-.5)*.11,0.,1.);
      vec3 body=mix(vec3(.035,.085,.19),vec3(.090,.227,.486),smoothstep(.08,.45,lighting));
      body=mix(body,vec3(.24,.40,.68),smoothstep(.42,.82,lighting));
      vec3 col=mix(body,vec3(.76,.86,.96),smoothstep(.78,1.0,lighting));
      col*=mix(.72,1.10,uSun);
      col=mix(col,vec3(.29,.43,.61),smoothstep(-3.8,1.6,p.y)*.14);
      col+=pow(1.-clamp(d,0.,1.),3.)*heightLit*.18*uSun*vec3(.64,.78,.94);
      return col;
    }
    void main(){
      float yy=gl_FragCoord.y/uResolution.y;
      float fromTop=1.-yy;
      float fv=fromTop*uExt; /* view space: the original band is 0..1, the extension below it looks further down onto nearer cloud */
      vec2 uv=vec2(gl_FragCoord.x/uResolution.x*2.-1.,1.-2.*fv);
      float keep=smoothstep(0.,.16,fv); /* feathered horizon edge */
      float bot=smoothstep(.26,.99,fromTop); /* long gradual fade so the sea melts into the scene below */ /* underside: the sea darkens into black over a long eased band, opaque at the edge so it meets the floor seamlessly */
      if(uFlip>.5){ /* inverted ocean below the line: horizon at the bottom, nearest cloud at the top edge */
        uv.y=1.-yy*1.32; fromTop=yy*.66;
        keep=(1.-smoothstep(.55,.66,fromTop))*smoothstep(0.,.1,fromTop); bot=0.;
      }
      float dim=mix(1.,.6,smoothstep(.35,.9,fv));        // darker under the hero copy
      dim*=mix(.62,1.,smoothstep(-.35,.25,uv.x)*(1.-.0*fromTop)); // and on the text side
      vec3 forward=normalize(vec3(sin(uYaw)*cos(uPitch),sin(uPitch),-cos(uYaw)*cos(uPitch)));
      vec3 right=normalize(cross(forward,vec3(0.,1.,0.)));
      vec3 up=normalize(cross(right,forward));
      vec3 rd=normalize(forward+uv.x*uAspect*.525*right+uv.y*.525*up);
      vec3 ro=vec3(sin(uTime*.015*uSpeed)*2.8,uCamHeight,21.+uTime*.020*uSpeed);
      // Shift the ray origin through the static density field. Nearby clouds
      // cross the frame faster than the distant horizon under the same dolly.
      ro.xz+=uTrack;
      vec3 bg=sky(rd);
      if(rd.y>=-.009){ float a=smoothstep(.1,0.,rd.y)*.22*smoothstep(0.,.16,fv); a*=1.-bot; gl_FragColor=vec4(bg*a,a); return; } // horizon haze, stars show through above
      float downward=max(.009,-rd.y);
      float t0=max(0.,(ro.y-4.6)/downward);
      float t1=min(FAR,(ro.y+7.5)/downward);
      vec3 color=bg;
      if(!(t0>t1||t0>=FAR)){
        float stepSize=(t1-t0)/float(MAX_STEPS);
        float jitter=hash12(gl_FragCoord.xy)*.7;
        vec3 accum=vec3(0.);float trans=1.;
        for(int i=0;i<MAX_STEPS;i++){
          float t=t0+(float(i)+jitter)*stepSize;
          if(t>t1||trans<.018)break;
          vec3 p=ro+rd*t;
          vec2 field=getCloud(p);
          if(field.x<.025)continue;
          float alpha=1.-exp(-field.x*stepSize*.60);
          vec3 cc=cloudShade(p,field.x,field.y);
          cc=mix(cc,vec3(.24,.37,.57),(1.-exp(-t*.0095))*.72);
          accum+=cc*alpha*trans;
          trans*=1.-alpha;
        }
        color=accum+trans*bg;
      }
      color=mix(color,color*vec3(.95,1.01,1.05),.18);
      color=pow(clamp(color,0.,1.),vec3(.91))*dim;
      float near=smoothstep(0.,.03,-rd.y);                   // soft edge at the horizon line
      float a=mix(.5,1.,near)*keep;
      /* the crystal sinks into the sea: the deeper below the cloud top a pixel is, the more cloud lies in front of it, broken up by the cloud's own density so it reads as wisps drifting across, not a mask */
      /* the crystal's cyan light on the sea around it: brighter cloud tops, a soft halo, no opening in the surface */
      vec2 hd=(gl_FragCoord.xy/uResolution-uHole.xy)*uHole.zw*vec2(1.,1.8);
      float lum=dot(color,vec3(.333));
      float halo=exp(-dot(hd,hd)/(uHoleR*uHoleR*4.5))*step(.5,uHole.w)*uGlow;
      a*=1.-.38*halo*(1.-smoothstep(.09,.46,lum)); color+=vec3(.10,.52,1.)*halo*(.25+1.2*smoothstep(.12,.5,lum));
      /* the sea grades through deep navy into the page black: colour first, alpha last, so the gradient is painted by the cloud itself and does not depend on what sits behind it */
      /* stops sampled from the reference: hazy cloud blue, mid navy, deep navy, page black */
      color=mix(color,vec3(.125,.215,.340),smoothstep(0.,.38,bot)*.7);
      color=mix(color,vec3(.060,.135,.235),smoothstep(.15,.58,bot));
      color=mix(color,vec3(.018,.065,.135),smoothstep(.40,.82,bot));
      color=mix(color,vec3(.000,.008,.025),smoothstep(.66,1.,bot));
      a*=1.-smoothstep(.92,1.,bot); /* stays opaque until it is already black, so nothing behind can draw a line */ gl_FragColor=vec4(color*a,a); /* transparent edge: the black floor and the platform behind show through, no cut line */
    }`;
  const compile = (src, type) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, compile(vert, gl.VERTEX_SHADER));
    gl.attachShader(prog, compile(frag, gl.FRAGMENT_SHADER));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (e) { console.warn("TESRON clouds unavailable, ridge art stays:", e);  return; }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "aPosition");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {};
  for (const n of ["uResolution", "uTime", "uCoverage", "uSun", "uSpeed", "uCamHeight", "uYaw", "uPitch", "uAspect", "uFlip", "uHole", "uHoleR", "uGlow", "uExt", "uTrack"]) U[n] = gl.getUniformLocation(prog, n);
  gl.uniform1f(U.uCoverage, 0.87); gl.uniform1f(U.uSun, 0.7); gl.uniform1f(U.uSpeed, 0.25);
  gl.uniform1f(U.uFlip, flip ? 1 : 0); gl.uniform4f(U.uHole, 0, 0, 1, 0); gl.uniform1f(U.uHoleR, 1); gl.uniform1f(U.uGlow, 0); gl.uniform1f(U.uExt, 1);
  gl.uniform1f(U.uCamHeight, 10); gl.uniform1f(U.uYaw, 0); gl.uniform1f(U.uPitch, -0.42);
  

  let W = 1, H = 1;
  function size() {
    const cw = cv.clientWidth, ch = cv.clientHeight;
    if (!cw || !ch) return;
    const f = Math.min(Math.min(window.devicePixelRatio || 1, 1.5) * 0.7, 1100 / cw); // ray marching is costly: render under native resolution
    W = Math.max(1, Math.round(cw * f)); H = Math.max(1, Math.round(ch * f));
    if(cv.width!==W)cv.width=W; if(cv.height!==H)cv.height=H;
    gl.viewport(0, 0, W, H);
    gl.uniform2f(U.uResolution, W, H);
    /* the view is framed on the original band (ridge * 1.75); the rest of the canvas continues the sea below it */
    const vh = window.innerHeight || ch, base = Math.min(Math.max(110, vh * .19), 230) * 1.75;
    const ext = Math.max(1, ch / base);
    window.TESRON_CEXT = ext;
    gl.uniform1f(U.uExt, ext);
    gl.uniform1f(U.uAspect, cw / (ch / ext));
  }
  let t = 0, last = 0, drift = 0;
  // Keep the very first rendered ocean until the visitor starts the descent.

  function releaseOcean(){
    if(scrollY<=0)return;

    last=0;
    removeEventListener('scroll',releaseOcean);
    if(!reduce)requestAnimationFrame(loop);
  }
  function draw() {
    const c = window.TESRON_CRY; /* crystal's screen centre and radius in CSS px, set by the page */
    if (c) { const r = cv.getBoundingClientRect(); gl.uniform4f(U.uHole, (c.x - r.left) / r.width, 1 - (c.y - r.top) / r.height, r.width, r.height); gl.uniform1f(U.uHoleR, c.r); gl.uniform2f(U.uTrack,c.trackX||0,c.trackZ||0); gl.uniform1f(U.uGlow, c.g || 0); gl.uniform1f(U.uCamHeight,10-9*(c.drop||0)); }
    gl.uniform1f(U.uTime, t); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 6); }
  function onScreen() {
    if (document.documentElement.dataset.hero === "object") return false;
    const r = cv.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight;
  }
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    if (!onScreen()) return;

    drift=Math.min(1,drift+dt/.85);
    t += Math.min(dt,.025)*drift*drift*(3-2*drift);
    draw();
  }
  size(); draw();
  document.documentElement.classList.add("has-clouds");
  window.addEventListener("resize", () => { size(); draw(); });
  window.addEventListener("tesron:hero", () => { size(); draw(); });
  addEventListener('scroll',releaseOcean,{passive:true});
  releaseOcean();
  if (reduce) window.addEventListener("scroll", () => { if (onScreen()) draw(); }, { passive: true });
};
// Submit both live canvases in the original cloud initialization task.
try {mkClouds("clouds", false);}catch(err){console.warn("Cloud renderer unavailable",err)}
if(!document.documentElement.classList.contains("has-clouds"))document.documentElement.classList.add("cloud-error");
