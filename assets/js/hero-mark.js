/* Cookies Encode: animated logo mark in the home hero */
(function(){
  var wrap=document.querySelector('.hmark'); if(!wrap) return;
  var cv=wrap.querySelector('canvas'), cx=cv.getContext('2d');
  var still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LEFT='M-40,0c0,-21.69 17.264,-39.348 38.8,-39.982l0,79.965c-21.536,-0.635 -38.8,-18.292 -38.8,-39.982z';
  var GROUPS=[
    ['#E9CF9F','M1.2,-31.2v-7.6l6.01,0c-0.138,0.788 -0.21,1.599 -0.21,2.427c0,1.827 0.35,3.573 0.987,5.173zM1.2,-21.2v-7.6h7.6v7.6zM1.2,-11.2v-7.6h7.6v7.6zM11.2,-11.2v-7.6h7.6v7.6zM11.2,-1.2v-7.6h7.6v7.6zM21.2,-1.2v-7.6h7.6v7.6zM31.2,-1.2l0,-6.787c1.6,0.637 3.346,0.987 5.173,0.987c0.828,0 1.639,-0.072 2.427,-0.21v6.01z'],
    ['#F4E2BE','M11.2,-21.2l0,-5.175c2.03,1.99 4.663,3.367 7.6,3.83v1.345zM21.2,-11.2v-7.6l1.345,0c0.464,2.937 1.84,5.57 3.83,7.6z'],
    ['#D9B57C','M1.2,-1.2v-7.6h7.6v7.6zM1.2,8.8v-7.6h7.6v7.6zM11.2,8.8v-7.6h7.6v7.6zM21.2,8.8v-7.6h7.6v7.6zM31.2,8.8v-7.6h7.6v7.6z'],
    ['#C8995C','M1.2,18.8v-7.6h7.6v7.6zM11.2,18.8v-7.6h7.6v7.6zM21.2,18.8v-7.6h7.6v7.6zM31.2,18.8v-7.6l7.211,0c-0.774,2.658 -1.816,5.202 -3.095,7.6zM1.2,28.8v-7.6h7.6v7.6zM11.2,28.8v-7.6h7.6v7.6zM21.2,28.8v-7.6h7.6v6.559c-0.341,0.353 -0.688,0.7 -1.041,1.041zM1.2,38.8v-7.6h7.6v7.6zM11.2,31.2h7.6v4.116c-2.398,1.279 -4.942,2.321 -7.6,3.095z']
  ];
  var left=new Path2D(LEFT), paths=GROUPS.map(function(g){return new Path2D(g[1])});
  var SUB=3, step=10/SUB, sq=step*0.78, P=[];
  for(var gx=0; gx<4; gx++) for(var gy=-4; gy<4; gy++) for(var a=0;a<SUB;a++) for(var b=0;b<SUB;b++){
    var x=gx*10+a*step+step/2, y=gy*10+b*step+step/2;
    for(var k=0;k<paths.length;k++){ if(cx.isPointInPath(paths[k],x,y)){
      var ang=Math.random()*6.283, dist=40+Math.random()*60;
      P.push({x:x,y:y,col:GROUPS[k][0],sx:x+Math.cos(ang)*dist,sy:y+Math.sin(ang)*dist,sr:(Math.random()-.5)*3,
        delay:(gx*SUB+a)/(4*SUB)*0.55+Math.random()*0.2,ox:0,oy:0,ph:Math.random()*6.283,chip:false}); break; } }
  }
  // chocolate chips hidden in the code grid: small clusters
  [[4,-22],[24,-4],[8,14],[28,22],[14,32],[18,-14]].forEach(function(c){ P.forEach(function(p){ if(Math.hypot(p.x-c[0],p.y-c[1])<3.2) p.chip=true; }); });
  // solid half, drawn once: smooth champagne that dissolves into squares toward the centre seam
  var tex=document.createElement('canvas'), TS=8; tex.width=40*TS; tex.height=80*TS;
  (function(){ var g=tex.getContext('2d'); g.setTransform(TS,0,0,TS,40*TS,40*TS);
    var m=new Path2D(), st=10/3, SQ=st*0.78; m.rect(-40,-40,27,80);
    function hsh(i,j){ var n=Math.sin(i*127.1+j*311.7)*43758.5453; return n-Math.floor(n); }
    for(var i=0;i<4;i++) for(var j=-12;j<12;j++){
      var x=-13+i*st*1.0, f=i/3;                       // 0 at far side -> 1 at the seam
      if(hsh(i,j)<f*0.55) continue;                    // more gaps near the seam
      var sz=SQ*(1.35-f*0.45); m.rect(x-sz/2+st/2,j*st+st/2-sz/2,sz,sz);
    }
    for(var j2=-12;j2<12;j2++){ var xs=-13+4*st; if(hsh(9,j2)>.45){ var z=SQ*.78; m.rect(xs-z/2+st/2,j2*st+st/2-z/2,z,z); } }
    var rg=g.createLinearGradient(-30,-34,-2,34); rg.addColorStop(0,'#F4E2BE'); rg.addColorStop(.55,'#E2C48E'); rg.addColorStop(1,'#C8995C');
    g.save(); g.clip(left); g.clip(m); g.fillStyle=rg; g.fillRect(-40,-40,40,80); g.restore();
    // soft inner highlight along the top-left edge
    g.save(); g.clip(left); g.clip(m); var hl=g.createRadialGradient(-26,-22,1,-26,-22,30); hl.addColorStop(0,'rgba(255,255,255,.35)'); hl.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=hl; g.fillRect(-40,-40,40,80); g.restore();
  })();
  var W,H,S,dpr,t0=performance.now(),mouse={x:999,y:999,in:false},tilt={x:0,y:0,tx:0,ty:0},run=true;
  function size(){ var r=wrap.getBoundingClientRect(); dpr=Math.min(2,window.devicePixelRatio||1); W=r.width; H=r.height; cv.width=W*dpr; cv.height=H*dpr; S=Math.min(W,H)/118; }
  function ease(t){return t<0?0:t>1?1:1-Math.pow(1-t,4)}
  function frame(now){
    var t=still?99:(now-t0)/1000;
    cx.setTransform(dpr,0,0,dpr,0,0); cx.clearRect(0,0,W,H);
    var bob=still?0:Math.sin(t*.8)*1.2;
    cx.setTransform(dpr*S,0,0,dpr*S,dpr*W/2,dpr*(H/2+bob*S));
    // orbit ring
    var ro=ease((t-1.2)/1.2);
    if(ro>0){
      cx.save(); cx.rotate(t*.12); cx.strokeStyle='rgba(220,200,162,'+(.22*ro)+')'; cx.lineWidth=.35; cx.setLineDash([1.2,2.4]);
      cx.beginPath(); cx.arc(0,0,52,0,6.283); cx.stroke(); cx.setLineDash([]);
      for(var o=0;o<3;o++){ var oa=o*2.094+t*.5; cx.fillStyle='rgba(220,200,162,'+(.9*ro)+')'; cx.fillRect(Math.cos(oa)*52-1,Math.sin(oa)*52-1,2,2); }
      cx.restore();
    }
    // solid half with sheen
    var lp=ease((t-.15)/1.1);
    cx.save(); cx.globalAlpha=lp; cx.translate(-(1-lp)*14,0);
    cx.drawImage(tex,-40,-40,40,80);
    if(!still){ var sp=((t%5)/5)*140-70; cx.clip(left); var sh=cx.createLinearGradient(sp-14,-40,sp+14,40); sh.addColorStop(0,'rgba(255,255,255,0)'); sh.addColorStop(.5,'rgba(255,255,255,.28)'); sh.addColorStop(1,'rgba(255,255,255,0)'); cx.fillStyle=sh; cx.fillRect(-40,-40,40,80); }
    cx.restore();
    // grid particles
    var pulse=((t%4.5)/4.5)*130-30;
    for(var i=0;i<P.length;i++){
      var p=P[i], e=ease((t-.3-p.delay)/1.1);
      var tx=0,ty=0;
      if(mouse.in&&e>=1){ var dx=p.x-mouse.x, dy=p.y-mouse.y, d=Math.sqrt(dx*dx+dy*dy)||1, f=Math.max(0,1-d/22); tx=dx/d*f*7; ty=dy/d*f*7; }
      p.ox+=(tx-p.ox)*.12; p.oy+=(ty-p.oy)*.12;
      var x=p.sx+(p.x-p.sx)*e+p.ox, y=p.sy+(p.y-p.sy)*e+p.oy, rot=p.sr*(1-e);
      var glow=still?0:Math.max(0,1-Math.abs((p.x+p.y*.6)-pulse)/9);
      cx.globalAlpha=Math.min(1,e*1.4)*(.82+.18*Math.sin(t*2+p.ph))+glow*.2;
      cx.fillStyle=p.chip?(glow>.15?'#6B4428':'#3B2416'):(glow>.15?'#FFF4DE':p.col);
      if(rot){ cx.save(); cx.translate(x,y); cx.rotate(rot); cx.fillRect(-sq/2,-sq/2,sq,sq); cx.restore(); }
      else cx.fillRect(x-sq/2,y-sq/2,sq,sq);
    }
    cx.globalAlpha=1;
    // pixel accent
    var ce=ease((t-1.3)/.9), cb=still?0:Math.sin(t*1.6)*1.4;
    cx.save(); cx.globalAlpha=ce; cx.translate(35+(1-ce)*12,-35-(1-ce)*12+cb); cx.rotate(still?0:Math.sin(t*.9)*.12);
    cx.fillStyle='#E9CF9F'; cx.fillRect(-4,-4,8,8); cx.fillStyle='#C8995C'; cx.fillRect(1,1,3,3); cx.restore();
    // tilt
    tilt.x+=(tilt.tx-tilt.x)*.06; tilt.y+=(tilt.ty-tilt.y)*.06;
    cv.style.transform='rotateX('+tilt.x.toFixed(2)+'deg) rotateY('+tilt.y.toFixed(2)+'deg)';
  }
  window.addEventListener('mousemove',function(ev){
    var r=cv.getBoundingClientRect();
    mouse.x=(ev.clientX-r.left-r.width/2)/S; mouse.y=(ev.clientY-r.top-r.height/2)/S; mouse.in=Math.abs(mouse.x)<70&&Math.abs(mouse.y)<70;
    tilt.ty=((ev.clientX/window.innerWidth)-.5)*16; tilt.tx=-((ev.clientY/window.innerHeight)-.5)*12;
  },{passive:true});
  size(); window.addEventListener('resize',size);
  var raf=0;
  function loop(now){ raf=0; frame(now); if(run) raf=requestAnimationFrame(loop); }
  function start(){ run=true; if(!raf) raf=requestAnimationFrame(loop); }
  function stop(){ run=false; if(raf){ cancelAnimationFrame(raf); raf=0; } }
  if(still){ run=false; frame(performance.now()); return; }
  if('IntersectionObserver' in window){ new IntersectionObserver(function(es){ if(es[0].isIntersecting) start(); else stop(); }).observe(wrap); }
  else start();
})();
