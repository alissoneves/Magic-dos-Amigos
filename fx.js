/* Partículas dos eventos: R fogo e fogos, U gotas, G folhas, W luz, B cinzas. Para sozinho no fim. */
window.FX={play(cv,cor,ms){
 if(!cv||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const id=cv._fx=(cv._fx||0)+1,k=Math.min(devicePixelRatio||1,1.5),W=cv.clientWidth,H=cv.clientHeight,x=cv.getContext('2d');
 cv.width=W*k;cv.height=H*k;x.scale(k,k);
 const R=(a,b)=>a+Math.random()*(b-a),P=[],t0=performance.now();let ant=t0,prox=250;
 const bola=c=>{const s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,c+'ff');r.addColorStop(.4,c+'99');r.addColorStop(1,c+'00');g.fillStyle=r;g.fillRect(0,0,64,64);return s};
 const fogo=['#ffe27a','#ff9a2e','#f0431a','#8c1405'].map(bola),faisca=['#fff3b0','#ffb13d','#ff5a2e','#ff8fa0'].map(bola),luz=bola('#fff2b8'),cinza=bola('#140d1c');
 const novo={
  R:()=>{for(let i=0;i<W/70;i++)P.push({t:'f',x:R(0,W),y:H+R(0,26),vx:R(-.4,.4),vy:R(-5.4,-2),s:R(24,62),v:1,q:R(.016,.03)})},
  U:()=>{for(let i=0;i<2;i++)P.push({t:'g',x:R(0,W),y:-20,vx:0,vy:R(5,10),s:R(4,9),v:1,q:.004})},
  G:()=>{if(Math.random()<.5)P.push({t:'h',x:R(0,W),y:-20,vx:R(-1,1),vy:R(1.6,3.6),s:R(8,17),v:1,q:.004,a:R(0,6),va:R(-.08,.08),c:['#4fae63','#86c96a','#2f7d46'][Math.floor(R(0,3))]})},
  W:()=>{for(let i=0;i<2;i++)P.push({t:'l',x:R(0,W),y:R(H*.3,H),vx:R(-.3,.3),vy:R(-2.6,-.8),s:R(8,30),v:1,q:R(.012,.024)})},
  B:()=>P.push({t:'c',x:R(0,W),y:H+30,vx:R(-.7,.7),vy:R(-3,-1.2),s:R(60,150),v:1,q:R(.008,.014)})};
 const rojao=()=>{const a=R(W*.15,W*.85),b=R(H*.12,H*.45),s=faisca[Math.floor(R(0,4))];for(let i=0;i<46;i++){const g=R(0,6.283),v=R(1.5,7);P.push({t:'r',i:s,x:a,y:b,vx:Math.cos(g)*v,vy:Math.sin(g)*v,s:R(7,15),v:1,q:R(.014,.026)})}};
 const passo=n=>{
  if(cv._fx!==id||!cv.isConnected)return;
  const d=Math.max(0,Math.min(3,(n-ant)/16.7)),e=n-t0;ant=n;x.clearRect(0,0,W,H);
  if(e<ms){novo[cor]?.();if(cor==='R'&&e>prox){rojao();prox+=R(280,620)}}
  for(let i=P.length-1;i>=0;i--){const p=P[i];p.x+=p.vx*d;p.y+=p.vy*d;p.v-=p.q*d;
   if(p.v<=0||p.y>H+90){P[i]=P[P.length-1];P.pop();continue}
   if(p.t==='f'){x.globalCompositeOperation='lighter';x.globalAlpha=p.v*.42;const s=p.s*(.35+p.v);x.drawImage(fogo[Math.min(3,Math.floor((1-p.v)*4))],p.x-s/2,p.y-s*.7,s,s*1.4)}
   else if(p.t==='r'){p.vy+=.09*d;p.vx*=.975;x.globalCompositeOperation='lighter';x.globalAlpha=p.v;x.drawImage(p.i,p.x-p.s/2,p.y-p.s/2,p.s,p.s)}
   else if(p.t==='l'){x.globalCompositeOperation='lighter';x.globalAlpha=Math.sin(p.v*3.14)*.8;x.drawImage(luz,p.x-p.s/2,p.y-p.s/2,p.s,p.s)}
   else if(p.t==='c'){x.globalCompositeOperation='source-over';x.globalAlpha=Math.sin(p.v*3.14)*.75;x.drawImage(cinza,p.x-p.s/2,p.y-p.s/2,p.s,p.s)}
   else{x.globalCompositeOperation='source-over';x.globalAlpha=.85;x.save();x.translate(p.x,p.y);x.beginPath();
    if(p.t==='g'){x.fillStyle='#8fd6f7';x.moveTo(0,-p.s*2);x.quadraticCurveTo(p.s*1.3,p.s*.3,0,p.s);x.quadraticCurveTo(-p.s*1.3,p.s*.3,0,-p.s*2)}
    else{p.a+=p.va*d;p.x+=Math.sin(p.a)*1.2;x.rotate(p.a);x.fillStyle=p.c;x.moveTo(0,-p.s);x.quadraticCurveTo(p.s*.9,0,0,p.s);x.quadraticCurveTo(-p.s*.9,0,0,-p.s)}
    x.fill();x.restore()}}
  x.globalAlpha=1;if(e<ms||P.length)requestAnimationFrame(passo);else x.clearRect(0,0,W,H)};
 requestAnimationFrame(passo)},
 stop(cv){if(cv){cv._fx=(cv._fx||0)+1;cv.getContext('2d').clearRect(0,0,cv.width,cv.height)}}};
