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
  // baked texture for the solid half, drawn once
  var tex=document.createElement('canvas'), TS=8; tex.width=40*TS; tex.height=80*TS;
  (function(){ var g=tex.getContext('2d'); g.setTransform(TS,0,0,TS,40*TS,40*TS);
    var rg=g.createRadialGradient(-14,-6,4,-8,0,44); rg.addColorStop(0,'#F3DBA8'); rg.addColorStop(.5,'#E2B06A'); rg.addColorStop(.82,'#CB8C45'); rg.addColorStop(1,'#9C622E');
    g.fillStyle=rg; g.fill(left); g.save(); g.clip(left);
    var seed=7; function r(){ seed=(seed*16807)%2147483647; return seed/2147483647; }
    for(var i=0;i<110;i++){ var a=r()*6.283, d=r()*37; g.fillStyle='rgba('+(150+r()*30|0)+','+(92+r()*20|0)+',40,'+(.15+r()*.18)+')'; g.beginPath(); g.arc(-1-Math.abs(Math.cos(a)*d),Math.sin(a)*d,.18+r()*.35,0,6.283); g.fill(); }
    g.lineCap='round'; var cracks=[[-31,-10,-23,-17,-15,-12],[-27,12,-19,5,-11,10],[-14,-28,-9,-21,-4,-25],[-21,25,-15,19,-7,24],[-35,0,-31,-4,-27,1]];
    cracks.forEach(function(c){ g.strokeStyle='rgba(255,240,205,.45)'; g.lineWidth=1.1; g.beginPath(); g.moveTo(c[0],c[1]-.7); g.quadraticCurveTo(c[2],c[3]-.7,c[4],c[5]-.7); g.stroke();
      g.strokeStyle='rgba(125,72,30,.55)'; g.lineWidth=.9; g.beginPath(); g.moveTo(c[0],c[1]); g.quadraticCurveTo(c[2],c[3],c[4],c[5]); g.stroke(); });
    [[-24,-24,3.2],[-30,6,2.8],[-12,2,3.4],[-18,22,2.6],[-8,-14,2.2],[-26,30,2]].forEach(function(c){
      g.save(); g.translate(c[0],c[1]); g.rotate(r()*3); var cg=g.createRadialGradient(-c[2]*.3,-c[2]*.3,0,0,0,c[2]*1.1); cg.addColorStop(0,'#6A4128'); cg.addColorStop(.6,'#3A2113'); cg.addColorStop(1,'#24130A'); g.fillStyle=cg; g.beginPath();
      for(var k=0;k<12;k++){ var aa=k/12*6.283, rr=c[2]*(.9+r()*.18); g[k?'lineTo':'moveTo'](Math.cos(aa)*rr,Math.sin(aa)*rr*.85); } g.closePath(); g.fill();
      g.fillStyle='rgba(255,236,210,.35)'; g.beginPath(); g.ellipse(-c[2]*.32,-c[2]*.34,c[2]*.32,c[2]*.16,-.6,0,6.283); g.fill(); g.restore(); });
    var rim=g.createRadialGradient(0,0,30,0,0,41); rim.addColorStop(0,'rgba(120,70,30,0)'); rim.addColorStop(1,'rgba(120,64,22,.6)'); g.fillStyle=rim; g.fillRect(-40,-40,40,80);
    g.restore(); })();
  var W,H,S,dpr,t0=performance.now(),mouse={x:999,y:999,in:false},tilt={x:0,y:0,tx:0,ty:0},run=true;
  function size(){ var r=wrap.getBoundingClientRect(); dpr=Math.min(2,window.devicePixelRatio||1); W=r.width; H=r.height; cv.width=W*dpr; cv.height=H*dpr; S=Math.min(W,H)/118; }
  function ease(t){return t<0?0:t>1?1:1-Math.pow(1-t,4)}
  function frame(now){
    if(run) requestAnimationFrame(frame);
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
    // crumb
    var ce=ease((t-1.3)/.9), cb=still?0:Math.sin(t*1.6)*1.4;
    cx.save(); cx.globalAlpha=ce; cx.translate(35+(1-ce)*12,-35-(1-ce)*12+cb); cx.rotate(still?0:Math.sin(t*.9)*.12);
    var cg=cx.createLinearGradient(-5,-5,5,5); cg.addColorStop(0,'#EBCB93'); cg.addColorStop(1,'#B98245'); cx.fillStyle=cg; cx.beginPath(); cx.moveTo(-5,-4.2); cx.lineTo(-1,-5.4); cx.lineTo(4.6,-4.6); cx.lineTo(5.3,0); cx.lineTo(4.2,4.8); cx.lineTo(-.6,5.2); cx.lineTo(-4.9,4); cx.lineTo(-5.4,-.5); cx.closePath(); cx.fill(); cx.fillStyle='#3B2416'; cx.fillRect(.6,-1.6,2.6,2.4); cx.restore();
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
  if(still){ run=false; frame(performance.now()); return; }
  if('IntersectionObserver' in window){ new IntersectionObserver(function(es){ var v=es[0].isIntersecting; if(v&&!run){run=true;requestAnimationFrame(frame);} run=v; }).observe(wrap); }
  requestAnimationFrame(frame);
})();
