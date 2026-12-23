/* Sons feitos na hora com Web Audio, sem arquivos. SOM.toca(nome) no jogo; SOM.desenha(ctx,saida,nome) para testar. */
window.SOM=(()=>{
 let c,out,ligado=true;
 const ruido=x=>{if(!x._r){const b=x.createBuffer(1,x.sampleRate*2,x.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;x._r=b}return x._r};
 const env=(x,t,a,d,g)=>{const n=x.createGain();n.gain.setValueAtTime(.0001,t);n.gain.exponentialRampToValueAtTime(g,t+a);n.gain.exponentialRampToValueAtTime(.0001,t+a+d);return n};
 const nota=(x,o,t,f,d,g=.2,tipo='triangle',f2)=>{const s=x.createOscillator(),n=env(x,t,.006,d,g);s.type=tipo;s.frequency.setValueAtTime(f,t);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+d);s.connect(n).connect(o);s.start(t);s.stop(t+d+.1)};
 const sopro=(x,o,t,d,g,tipo,f,f2,a=.01,q=1)=>{const s=x.createBufferSource(),l=x.createBiquadFilter(),n=env(x,t,a,d,g);s.buffer=ruido(x);s.loop=true;l.type=tipo;l.Q.value=q;l.frequency.setValueAtTime(f,t);if(f2)l.frequency.exponentialRampToValueAtTime(f2,t+a+d);s.connect(l).connect(n).connect(o);s.start(t,Math.random());s.stop(t+a+d+.1)};
 const R=(a,b)=>a+Math.random()*(b-a);
 const S={
  tique:(x,o,t)=>{nota(x,o,t,1500,.035,.16,'square');sopro(x,o,t,.02,.2,'highpass',4000)},
  parou:(x,o,t)=>{nota(x,o,t,110,.5,.5,'sine',55);[392,494,587,784].forEach((f,i)=>nota(x,o,t+.05+i*.06,f,.9,.15))},
  R:(x,o,t)=>{sopro(x,o,t,2.4,.5,'lowpass',300,900,.25);nota(x,o,t,90,.9,.5,'sine',38);for(let i=0;i<34;i++)sopro(x,o,t+R(.1,2.4),R(.015,.05),R(.12,.4),'bandpass',R(1200,5000),0,.002,3);for(const d of [.35,1,1.6]){nota(x,o,t+d,500,.22,.09,'sine',1700);sopro(x,o,t+d+.24,.55,.45,'lowpass',2600,200,.004);nota(x,o,t+d+.24,120,.35,.4,'sine',45)}},
  U:(x,o,t)=>{sopro(x,o,t,1.8,.18,'bandpass',900,2200,.4);for(let i=0;i<16;i++){const f=R(500,1500);nota(x,o,t+R(0,1.8),f,.09,.16,'sine',f*1.9)}},
  G:(x,o,t)=>{sopro(x,o,t,1.6,.2,'bandpass',2500,700,.5,.7);[330,392,494,587,659].forEach((f,i)=>nota(x,o,t+i*.11,f,.7,.15))},
  W:(x,o,t)=>{[523,659,784,1047,1319].forEach((f,i)=>nota(x,o,t+i*.05,f,1.7,.13,'sine'))},
  B:(x,o,t)=>{sopro(x,o,t,1.8,.35,'lowpass',500,90,.3);[110,117,165].forEach(f=>nota(x,o,t,f,2,.16,'sawtooth',f*.94))},
  mais:(x,o,t)=>{nota(x,o,t,587,.12,.13);nota(x,o,t+.07,880,.2,.13)},
  menos:(x,o,t)=>nota(x,o,t,240,.18,.26,'triangle',130),
  turno:(x,o,t)=>nota(x,o,t,660,.09,.11,'sine'),
  fora:(x,o,t)=>{sopro(x,o,t,.9,.5,'lowpass',1800,80,.004);nota(x,o,t,140,1.1,.55,'sine',34);[392,370,311,233].forEach((f,i)=>nota(x,o,t+.18+i*.2,f,i===3?1.1:.26,.17,'sawtooth'))},
  venceu:(x,o,t)=>{[[0,392],[.14,392],[.28,392],[.42,523],[.8,466],[1.08,523]].forEach(([d,f],i)=>[1,1.26,1.5].forEach(k=>nota(x,o,t+d,f*k,i===5?1.6:.24,.1,'sawtooth')));sopro(x,o,t+1.08,1.5,.2,'highpass',5000,0,.004)},
  aviso:(x,o,t)=>nota(x,o,t,980,.07,.2,'square'),
  tempo:(x,o,t)=>{for(const d of [0,.28,.56]){nota(x,o,t+d,440,.2,.18,'sawtooth');nota(x,o,t+d,466,.2,.18,'sawtooth')}}};
 const abre=()=>{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;if(!c){c=new A();const g=c.createGain(),k=c.createDynamicsCompressor();g.gain.value=1.3;g.connect(k).connect(c.destination);out=g}if(c.state==='suspended')c.resume().catch(()=>{})};
 return {nomes:Object.keys(S),liga:v=>{ligado=v},abre:()=>{if(ligado)try{abre()}catch{}},desenha:(x,o,n)=>S[n](x,o,.01),
  toca:n=>{if(ligado&&c&&c.state!=='closed'&&S[n])try{S[n](c,out,c.currentTime+.005)}catch{}}};
})();
