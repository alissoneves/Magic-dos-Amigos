{
const $=s=>document.querySelector(s),app=$('#app'),dlg=$('#dlg'),foto=$('#foto');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const rnd=a=>a[Math.floor(Math.random()*a.length)],uid=()=>Math.random().toString(36).slice(2,9);
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const COR={W:'branca',U:'azul',B:'preta',R:'vermelha',G:'verde',C:'incolor'};
const svg=c=>`<svg viewBox="0 0 32 32" aria-hidden="true">${SIMBOLOS[c]}</svg>`;
const gl=c=>`<span class="g ${c}" role="img" aria-label="${COR[c]}">${svg(c)}</span>`;

const EV=EVENTOS;
const E=id=>EV.find(e=>e.id===id);

const KEY='mesa-commander-1';
let S={v:4,view:'mesa',players:[...Object.keys(DECKS),'Alisson'].map(n=>({id:n.toLowerCase(),name:n,on:true})),decks:[],off:{},photos:{},cfg:{life:40,evt:true,som:true,tempo:0,ev:{}},recent:[],hist:[],draw:{},game:null};
let pend={},tm={},undo=[],D=null,rolling=null,sheet=null;
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch{return false}}
const base=Object.entries(DECKS).flatMap(([o,l])=>l.map(([id,n,t,cards,c])=>({id,o,n,t,cards,c})));
const all=()=>[...base,...S.decks],deck=id=>all().find(d=>d.id===id)||{id:'?',n:'Sem comandante',t:'',c:'C'};
/* pool único: o dono é só informação, qualquer jogador pode tirar qualquer deck */
const live=()=>all().filter(d=>!S.off[d.id]),dono=d=>DECKS[d.o]?d.o:S.players.find(p=>p.id===d.o)?.name||'';
const grupos=()=>[...new Set(all().map(dono))].filter(Boolean),info=d=>[d.t,dono(d)&&`deck de ${dono(d)}`].filter(Boolean).join(', ');
const alive=g=>g.ps.filter(p=>!out(p));
const out=p=>p.life<=0||p.psn>=10||Object.values(p.cmd).some(v=>v>=21);
const nm=id=>S.game?.ps.find(p=>p.id===id)?.name??'';
const plural=(n,a,b)=>`${n} ${n===1?a:b}`;

function pic(d,attr=''){
 const own=S.photos[d.id],fs=own?[own]:(CARDS[d.id]||[]).map(x=>x.file);
 if(!fs.length)return `<div class="pic ${d.c[0]}" ${attr}>${svg(d.c[0])}</div>`;
 const one=f=>`<div class="pic" style="background-image:url('${esc(f)}')"></div>`;
 return fs.length>1?`<div class="duo" ${attr}>${fs.map(one).join('')}</div>`:one(fs[0]);
}
const tempos=()=>opt('tempo',S.cfg.tempo,[[0,'Sem limite'],[60,'1 min'],[120,'2 min'],[180,'3 min'],[300,'5 min']]),sons=()=>opt('som',S.cfg.som?1:0,[[1,'Com som'],[0,'Sem som']]);
const btn=(a,t,o='',c='')=>`<button data-a="${a}" ${o} class="${c}">${t}</button>`;
const opt=(a,cur,list)=>list.map(([v,t])=>`<button data-a="${a}" data-v="${v}" aria-pressed="${cur===v}">${t}</button>`).join('');

/* ---------- telas ---------- */
const tela=()=>({'#manual':'manual','#placar':'placar'})[location.hash]||'';
function render(){
 const y=scrollY,h=tela();SOM.liga(S.cfg.som);
 if(h){app.innerHTML=h==='manual'?vManual():vPlacar();save();return}
 app.innerHTML=S.view==='jogo'&&S.game?vGame():S.view==='sorteio'?vDraw():vMesa();
 if(S.view==='jogo'&&S.game)paint();else scrollTo(0,y);
 save();
}
function vMesa(){
 const vit=Object.fromEntries(porJogador().map(j=>[j.id,j.v]));
 const l=live(),tot=all(),act=EV.filter(e=>!S.cfg.ev[e.id]).length;
 return `<div class="wrap"><div class="row" style="justify-content:space-between"><h1>Mesa de Commander</h1><div class="row">${btn('placar','Placar')}${btn('manual','Manual')}</div></div>
 <section><div class="row" style="justify-content:space-between"><h2>Quem joga hoje</h2>${btn('addp','Adicionar jogador')}</div>
 <div class="pl">${S.players.map(p=>`<article class="pcard ${p.on?'':'no'}">
  <input type="text" id="n-${p.id}" data-name="${p.id}" value="${esc(p.name)}" maxlength="18" aria-label="Nome do jogador">
  <div class="row"><button data-a="on" data-p="${p.id}" aria-pressed="${p.on}">${p.on?'Vai jogar':'Fora hoje'}</button>${btn('delp','Remover',`data-p="${p.id}" aria-label="Remover ${esc(p.name)}"`)}${vit[p.id]?`<span class="soft">${plural(vit[p.id],'vitória','vitórias')}</span>`:''}</div></article>`).join('')}</div></section>
 <section><div class="row" style="justify-content:space-between"><h2>Pool de sorteio</h2>${btn('decks','Editar decks')}</div>
 <p class="soft" style="margin-top:6px">${l.length===tot.length?`${tot.length} decks`:`${l.length} de ${tot.length} decks`} no sorteio, para qualquer jogador. Todos já começam dentro: toque só nos que você quer <b>tirar</b>.</p>
 <div class="row" style="margin-top:10px">${grupos().map(n=>{const g=tot.filter(d=>dono(d)===n),k=g.filter(d=>!S.off[d.id]).length;return `<button data-a="grp" data-v="${esc(n)}">${k?'Tirar':'Pôr'} os de ${esc(n)} <span class="soft">${k} de ${g.length}</span></button>`}).join('')}${l.length<tot.length?btn('todos','Pôr todos'):''}</div>
 <div class="pool">${tot.map(d=>`<button class="tile" data-a="off" data-d="${d.id}" aria-pressed="${!S.off[d.id]}">${pic(d)}<span>${esc(d.n)}${S.off[d.id]?'<br><b>Fora</b>':''}</span></button>`).join('')}</div></section>
 <section style="display:grid;gap:18px"><h2>Regras da partida</h2>
 <div><p class="soft">Vida inicial</p><div class="row">${opt('life',S.cfg.life,[[20,'20'],[30,'30'],[40,'40'],[60,'60']])}</div></div>
 <div><p class="soft">Um evento por vez, durante 1 turno de cada jogador</p><div class="row">${opt('evt',S.cfg.evt?1:0,[[1,'Com eventos'],[0,'Sem eventos']])}</div></div>
 <div><p class="soft">Tempo por turno</p><div class="row">${tempos()}</div></div>
 <div><p class="soft">Sons</p><div class="row">${sons()}</div></div>
 <details id="evs"><summary><span>Baralho de eventos</span><span class="soft">${act} de ${EV.length}</span></summary>${EV.map(e=>`<div class="ev">${gl(e.g)}<div><b>${e.n}</b><br><span class="soft">${edesc(e)}</span></div><button data-a="ev" data-v="${e.id}" aria-pressed="${!S.cfg.ev[e.id]}">${S.cfg.ev[e.id]?'Fora':'Dentro'}</button></div>`).join('')}</details></section>
 </div><div class="bar"><div>${S.game?btn('volta','Voltar à partida'):''}${btn('sortear','Sortear comandantes','','hot big')}</div></div>`;
}
function vDraw(){
 const on=S.players.filter(p=>p.on);
 return `<div class="wrap"><h1>Comandantes da noite</h1><div class="draw">${on.map(p=>{const d=deck(rolling?.[p.id]||S.draw[p.id]);return `<article class="dc ${d.c[0]}">${pic(d)}<div class="in"><b>${esc(p.name)}</b><h2>${esc(d.n)}</h2><p>${esc(info(d))||'&nbsp;'}</p><div class="row">${[...d.c].map(gl).join('')}</div><div class="row" style="margin-top:8px">${btn('again','Sortear outro',`data-p="${p.id}" ${rolling?'disabled':''}`)}${btn('pick','Escolher',`data-p="${p.id}" ${rolling?'disabled':''}`)}</div></div></article>`}).join('')}</div></div>
 <div class="bar"><div>${btn('mesa','Voltar')}${btn('start','Começar partida',rolling?'disabled':'','hot big')}</div></div>`;
}
const edesc=e=>e.t.replace('{c}','sorteada').replace('{p}','Quem tem mais vida na hora do sorteio');
function vManual(){
 const conta=e=>!e.mesa&&(e.gain||e.loss||e.pacto||e.go),lst=l=>`<div class="mev">${l.map(e=>`<div>${gl(e.g)}<p><b>${e.n}</b><br>${edesc(e)}</p></div>`).join('')}</div>`;
 const sec=[['jogar','Começar'],['tela','Contador'],['dano','Dano'],['eventos','Eventos'],['fim','Eliminação e vitória'],['duvidas','Dúvidas']];
 return `<div class="wrap man"><h1>Manual da mesa</h1><p style="margin-top:8px">Um celular no meio da mesa conta a vida de todo mundo, sorteia os comandantes e muda as regras durante a partida.</p>
 <nav class="acts" style="padding-inline:0">${sec.map(([v,t])=>btn('ir',t,`data-v="${v}"`)).join('')}</nav>
 <section id="jogar"><h2>Comece uma partida</h2><ol>
 <li><b>Marque quem joga.</b> De 2 a 6 pessoas como “Vai jogar”. Toque no nome para mudar.</li>
 <li><b>Confira o pool.</b> Todos os decks já estão no sorteio. Toque em um deck só para tirá-lo, ou tire todos os de quem faltou.</li>
 <li><b>Escolha as regras.</b> Vida inicial, com ou sem eventos e quais podem sair.</li>
 <li><b>Sorteie os comandantes.</b> Qualquer um pode tirar qualquer deck, sem repetir na mesa. O app evita os usados há pouco tempo. Dá para sortear outro, escolher ou trocar com alguém.</li>
 <li><b>Comece.</b> O app sorteia quem joga primeiro.</li></ol></section>
 <section id="tela"><h2>Conte a vida</h2><dl>
 <dt>− e +</dt><dd>Mudam 1 ponto. Embaixo, −5 e +5. Os toques seguidos viram uma mudança só, e o app aplica os eventos ativos no total.</dd>
 <dt>Foto do comandante</dt><dd>Perde a cor junto com a vida: colorida com a vida inicial, preto e branco no zero. Toque nela para abrir o dano de comandante recebido, o veneno e o botão de virar o painel para quem senta do outro lado.</dd>
 <dt>Contorno laranja</dt><dd>Mostra de quem é a vez.</dd>
 <dt>Passar turno</dt><dd>Vai para o próximo jogador vivo. Quando todos jogam, a rodada vira.</dd>
 <dt>Barra do topo</dt><dd>Mostra o evento ativo, com um risco para cada jogador que ainda vai jogar com ele. Toque para ler ou encerrar.</dd>
 <dt>Cronômetro</dt><dd>Opcional, de 1 a 5 minutos por turno. Bipa nos últimos 10 segundos e avisa no fim, mas não passa a vez sozinho. Toque nele para pausar.</dd>
 <dt>Desfazer</dt><dd>Volta uma ação por vez, até 80.</dd>
 <dt>Menu</dt><dd>Sortear outro evento, histórico, placar, sortear quem começa, tela cheia, encerrar, tempo por turno e sons.</dd></dl></section>
 <section id="dano"><h2>Registre um ataque</h2><p>Toque em <b>Dano</b> no painel de quem apanhou. Informe quem causou, quanto, a cor e se foi criatura ou mágica. O app mostra o resultado antes de aplicar.</p><dl>
 <dt>É o comandante</dt><dd>Soma no dano de comandante daquele oponente.</dd>
 <dt>Lifelink</dt><dd>Quem causou ganha a vida correspondente.</dd>
 <dt>Todos os oponentes</dt><dd>Aplica o mesmo dano em todos os outros vivos.</dd></dl>
 <p class="sum">Use o botão Dano quando houver evento de cor, Cabeça a prêmio ou Pacto de sangue. Os botões − e −5 não sabem quem atacou, então não contam esses três.</p></section>
 <section id="eventos"><h2>Eventos</h2><p>São ${EV.length}, mas só um vale por vez. O primeiro sai quando a partida começa e dura uma volta na mesa: 1 turno de cada jogador. Com 4 na mesa, são 4 turnos. Quando acaba, o app sorteia outro. Nenhum repete até o baralho acabar, a não ser que os outros estejam desligados.</p>
 <h3>O app faz a conta</h3>${lst(EV.filter(conta))}<h3>Vocês aplicam na mesa</h3>${lst(EV.filter(e=>!conta(e)))}</section>
 <section id="fim"><h2>Eliminação e vitória</h2><p>Sai do jogo quem chega a 0 de vida, 10 de veneno ou 21 de dano de um mesmo comandante.</p>
 <p><b>Vingança do além.</b> Quando já há alguém eliminado, o próximo evento vem em dupla. Um dos eliminados, sorteado, escolhe qual cai sobre os vivos.</p>
 <p>O último de pé vence. Ao salvar, a partida entra no placar e o app já sorteia a próxima.</p>
 <p><b>Placar.</b> Mostra os comandantes que mais vencem, as vitórias e as eliminações de cada um. A eliminação vai para quem causou o último dano no botão Dano ou no dano de comandante. Se a vida zerar pelos botões − ou −5, o app pergunta quem foi. No último duelo, conta para quem venceu.</p></section>
 <section id="duvidas"><h2>Dúvidas da mesa</h2><dl>
 <dt>E se a gente encerrar um evento antes?</dt><dd>Sai outro no próximo turno. Pelo Menu, dá para trocar na hora.</dd>
 <dt>E os eventos de “começo do turno”?</dt><dd>Agem na hora para quem está jogando e depois no turno de cada um, até fechar a volta.</dd>
 <dt>E se alguém for eliminado no meio?</dt><dd>O turno dessa pessoa deixa de contar.</dd>
 <dt>Seca e Maré de vida mexem em tudo?</dt><dd>Não. O Segundo fôlego, a Tempestade e os ajustes na tela do comandante entram sem bônus nem redução.</dd>
 <dt>O prêmio muda de cabeça?</dt><dd>Não. Fica com quem estava na frente quando o evento saiu.</dd>
 <dt>Posso criar decks?</dt><dd>Sim, em Editar decks. Lá também se troca a foto de qualquer comandante.</dd>
 <dt>Meus amigos veem a mesma partida?</dt><dd>Não. Cada aparelho guarda seus nomes, placar e partida. Usem um só na mesa.</dd></dl></section>
 </div><div class="bar"><div>${btn('sai',S.view==='jogo'&&S.game?'Voltar à partida':'Voltar à mesa','','hot big')}</div></div>`}
/* ---------- placar: tudo sai de S.hist, uma entrada por partida salva ---------- */
const mortes=id=>S.game.ps.filter(p=>p.morto&&p.por===id).length;
function soma(chave,info){const m={};S.hist.forEach(h=>h.ps.forEach(x=>{const k=chave(x),o=m[k]=m[k]||{j:0,v:0,k:0};Object.assign(o,info(x));o.j++;o.v+=x.w?1:0;o.k+=x.k||0}));return Object.values(m).sort((a,b)=>b.v-a.v||b.v/b.j-a.v/a.j||b.k-a.k)}
const porJogador=()=>soma(x=>x.pid||x.p,x=>({id:x.pid,n:S.players.find(p=>p.id===x.pid)?.name||x.p})),porDeck=()=>soma(x=>x.id||x.d,x=>({id:x.id,n:x.d}));
let zerar=false;
function vPlacar(){
 const H=S.hist,J=porJogador(),Dk=porDeck(),best=Dk.find(d=>d.v),mk=[...J].sort((a,b)=>b.k-a.k)[0],mv=Math.max(1,...J.map(j=>j.v)),mm=Math.max(1,...J.map(j=>j.k)),lg=[...H].filter(h=>h.r).sort((a,b)=>b.r-a.r)[0];
 const bar=(n,m,c)=>`<div class="bl"><i class="${c}" style="width:${n/m*100}%"></i></div>`;
 const volta=btn('sai',S.view==='jogo'&&S.game?'Voltar à partida':'Voltar à mesa','','hot big');
 if(!H.length)return `<div class="wrap man"><h1>Placar</h1><section><h2>Nenhuma partida salva ainda</h2><p>Quando alguém vencer, toque em “Salvar vitória”. Aqui aparecem os comandantes que mais vencem, quem mais elimina e o histórico da mesa.</p></section></div><div class="bar"><div>${volta}</div></div>`;
 return `<div class="wrap man"><h1>Placar</h1><p class="soft">${plural(H.length,'partida salva','partidas salvas')}</p>
 ${best?`<section class="top1 ${deck(best.id).c[0]}">${pic(deck(best.id))}<div><p>Comandante que mais vence</p><h2>${esc(best.n)}</h2><p>${plural(best.v,'vitória','vitórias')} em ${plural(best.j,'partida','partidas')}</p></div></section>`:''}
 <section><h2>Jogadores</h2><div class="plac">${J.map(j=>`<div><h3>${esc(j.n)}</h3><p class="lb"><span>Vitórias</span><b>${j.v}</b> <span class="soft">de ${plural(j.j,'partida','partidas')}</span></p>${bar(j.v,mv,'v')}<p class="lb"><span>Eliminações</span><b>${j.k}</b></p>${bar(j.k,mm,'k')}</div>`).join('')}</div>
 ${mk?.k?`<p>Quem mais elimina: <b>${esc(mk.n)}</b>, com ${plural(mk.k,'eliminação','eliminações')}.</p>`:''}${lg?`<p>Partida mais longa: ${plural(lg.r,'rodada','rodadas')}, em ${esc(lg.dt)}.</p>`:''}</section>
 <section><h2>Comandantes</h2><div class="cmds">${Dk.slice(0,12).map(d=>`<div class="dk">${pic(deck(d.id))}<div><b>${esc(d.n)}</b><br><span class="soft">${plural(d.v,'vitória','vitórias')} em ${plural(d.j,'partida','partidas')}${d.k?`, ${plural(d.k,'eliminação','eliminações')}`:''}</span></div></div>`).join('')}</div></section>
 <section><h2>Últimas partidas</h2>${H.slice(-10).reverse().map(h=>{const w=h.ps.find(x=>x.w);return `<p><b>${w?`${esc(w.p)} com ${esc(w.d)}`:'Empate'}</b> <span class="soft">${esc(h.dt)}${h.r?`, ${plural(h.r,'rodada','rodadas')}`:''}</span></p>`}).join('')}</section>
 <section><div class="row">${zerar?`${btn('zera2','Apagar tudo mesmo','','hot')}${btn('zera0','Cancelar')}`:btn('zera1','Zerar placar')}</div></section>
 </div><div class="bar"><div>${volta}</div></div>`}
const etxt=e=>E(e.id).t.replace('{c}',COR[e.c]).replace('{p}',nm(e.p)),ecor=e=>e.c||E(e.id).g;
const restam=o=>plural(o.falta.length,'turno restante','turnos restantes'),volta=()=>{const v=alive(S.game).map(p=>p.id);return{falta:v,tot:v.length}};
const ename=e=>E(e.id).cor?`${e.id==='furia'?'Fúria':'Fraqueza'} ${COR[e.c]}`:E(e.id).n;
function vGame(){
 const g=S.game,n=g.ps.length;
const o=g.act[0];
 return `<div class="game ${o&&ecor(o)==='R'?'fogo':''}">${o?`<button class="evb" data-a="see" data-v="0">${gl(ecor(o))}<span class="n"><b>${ename(o)}</b><br><span class="soft">${esc(o.txt||etxt(o))}</span></span><span class="pip" role="img" aria-label="${restam(o)}">${Array.from({length:o.tot},(_,i)=>`<i class="${i<o.falta.length?'on':''}"></i>`).join('')}</span></button>`:`<p class="evb soft">${S.cfg.evt?'Sem evento agora. Sai um no próximo turno.':'Partida sem eventos'}</p>`}
 <div class="pans n${n}">${g.ps.map(p=>{const d=deck(p.deck);return `<section class="pan ${d.c[0]} ${p.flip?'flip':''}" id="p-${p.id}" aria-label="${esc(p.name)}"><button class="art" data-a="ply" data-p="${p.id}" aria-label="Detalhes de ${esc(p.name)}, ${esc(d.n)}">${pic(d)}<b>${esc(p.name)}</b></button><div class="stripe">${[...d.c].map(c=>`<i class="${c}"></i>`).join('')}</div>
 <div class="ctl"><div class="info"><span class="l"></span><span class="r"></span></div><div class="life"><button data-a="chg" data-p="${p.id}" data-v="-1" aria-label="Menos 1">−</button><output></output><button data-a="chg" data-p="${p.id}" data-v="1" aria-label="Mais 1">+</button></div>
 <div class="quick"><button data-a="chg" data-p="${p.id}" data-v="-5">−5</button><button data-a="dano" data-p="${p.id}">Dano</button><button data-a="chg" data-p="${p.id}" data-v="5">+5</button></div></div></section>`}).join('')}</div>
 ${S.cfg.tempo?`<button class="clk" data-a="pausa"><i></i><span></span></button>`:''}<div class="foot">${btn('menu','Menu')}${btn('undo','Desfazer','id="un"')}${btn('pass',`<span id="ps"></span>`,'','hot')}</div></div>`;
}

function paint(){
 const g=S.game;if(!g||S.view!=='jogo'||!$('#un'))return;
 g.ps.forEach((p,i)=>{const el=document.getElementById('p-'+p.id);if(!el)return;
  const raw=pend[p.id]||0,ef=raw?eff(p,raw):0;
  el.querySelector('output').textContent=p.life+ef;
  el.querySelector('.art').firstElementChild.style.filter=`grayscale(${(1-Math.max(0,Math.min(1,(p.life+ef)/(g.ini||S.cfg.life)))).toFixed(3)})`;
  el.querySelector('.l').textContent=deck(p.deck).n;
  const mx=Math.max(0,...Object.values(p.cmd));
  el.querySelector('.r').textContent=out(p)?'Fora':raw?(raw===ef?sg(raw):`${sg(raw)} vira ${sg(ef)}`):[mx?`Cmd ${mx}`:'',p.psn?`Ven ${p.psn}`:''].filter(Boolean).join(' ');
  el.classList.toggle('out',out(p));el.classList.toggle('on',i===g.turn)});
 $('#un').disabled=!undo.length;$('#ps').textContent=`Passar turno, rodada ${g.round}`;
}
/* ---------- cronômetro: mostra o tempo do turno, não passa a vez sozinho ---------- */
const clk={g:0,pausa:false,ult:0,seg:null};
const zera=()=>{clk.g=0;clk.pausa=false;clk.seg=null;relogio()};
function relogio(){
 const n=Date.now(),d=Math.min(1000,n-clk.ult);clk.ult=n;const el=$('.clk'),g=S.game;if(!el||!g)return;
 const parado=clk.pausa||document.hidden||dlg.open&&['offer','win','quem'].includes(sheet?.[0]);
 if(!parado)clk.g+=d;
 const T=S.cfg.tempo,f=T-clk.g/1000,s=Math.ceil(f),a=Math.abs(f<0?Math.floor(-f):s),m=`${Math.floor(a/60)}:${String(a%60).padStart(2,'0')}`;
 if(s!==clk.seg&&!parado){if(s>0&&s<=10&&clk.seg!==null)SOM.toca('aviso');if(s<=0&&clk.seg>0)SOM.toca('tempo');clk.seg=s}
 el.firstElementChild.style.transform=`scaleX(${Math.max(0,Math.min(1,f/T))})`;
 el.lastElementChild.textContent=(clk.pausa?`Pausado em ${m}. Toque para continuar`:f<=0?`${g.ps[g.turn].name}, acabou o tempo! +${m}`:`${g.ps[g.turn].name}: ${m}`);
 el.classList.toggle('fim',f<=10);
}
setInterval(relogio,250);
const sg=n=>n>0?'+'+n:n<0?'−'+-n:'0';

/* ---------- regras ---------- */
const gain=n=>S.game.act.reduce((v,e)=>{const f=E(e.id).gain;return f&&v>0?f(v):v},n);
const loss=(n,x)=>n<=0?0:S.game.act.reduce((v,e)=>{const f=E(e.id).loss;return f?f(v,x,e):v},n);
const eff=(p,n)=>n>0?gain(n):-loss(-n,{alvo:p.id});
function mark(){undo.push(JSON.stringify(S.game));if(undo.length>80)undo.shift()}
const log=t=>{S.game.log.push(`Rodada ${S.game.round}: ${t}`);if(S.game.log.length>200)S.game.log.shift()};
function flush(id){
 clearTimeout(tm[id]);const raw=pend[id];delete pend[id];if(!raw||!S.game)return;
 const p=S.game.ps.find(x=>x.id===id),v=eff(p,raw);mark();p.life+=v;if(v<0)p.ult=null;SOM.toca(v>0?'mais':v<0?'menos':'');log(`${p.name} ${sg(v)}, ficou com ${p.life}`);after();
}
const flushAll=()=>Object.keys(pend).forEach(flush);
/* p.ult: quem causou a última perda. id de jogador, 'evento' ou null (não sabemos, o app pergunta) */
function after(){
 const g=S.game,a=alive(g);let caiu=false;g.perg=g.perg||[];
 g.ps.forEach(p=>{const f=out(p);
  if(f&&!p.morto){p.morto=true;caiu=true;p.por=p.ult??(a.length===1?a[0].id:null);if(p.por===null)g.perg.push(p.id);log(`${p.name} foi eliminado`+(p.por&&p.por!=='evento'?` por ${nm(p.por)}`:''))}
  if(!f&&p.morto){p.morto=false;p.por=null;g.perg=g.perg.filter(x=>x!==p.id)}});
 if(caiu)SOM.toca('fora');
 paint();save();resto();
}
function resto(){const g=S.game;if(!g||g.offer||S.view!=='jogo'||tela()||dlg.open)return;if(g.perg?.length)return open('quem',g.perg[0]);if(alive(g).length<2&&!g.end){open('win');SOM.toca('venceu')}}
function color(){const s=[...new Set(alive(S.game).flatMap(p=>[...deck(p.deck).c]))].filter(c=>c!=='C');return rnd(s.length?s:['R'])}
function make(id){
 const e=E(id),a=alive(S.game),o={id};
 if(e.cor)o.c=color();
 if(e.alvo){const v=Math[e.alvo](...a.map(p=>p.life));o.p=rnd(a.filter(p=>p.life===v)).id}
 return o;
}
function pull(){
 const g=S.game,ok=EV.filter(e=>!S.cfg.ev[e.id]&&!g.act.some(a=>a.id===e.id)).map(e=>e.id);
 if(!ok.length||alive(g).length<2)return false;
 const dead=g.ps.filter(out),n=Math.min(dead.length?2:1,ok.length),got=[];
 while(got.length<n){
  let i=g.pile.findIndex(x=>ok.includes(x)&&!got.includes(x));
  if(i<0){g.pile=shuffle(ok);i=g.pile.findIndex(x=>!got.includes(x))}
  got.push(g.pile.splice(i,1)[0]);
 }
 g.offer={who:n>1?rnd(dead).name:'',l:got.map(make)};return true;
}
function accept(i){
 const g=S.game,o=g.offer.l[i],e=E(o.id);mark();g.offer=null;log(`evento ${ename(o)}`);
 g.act=[{...o,...volta()}];const av=agir();
 close();render();if(av)aviso(av);if(ecor(o)==='R')FX.play($('#fx'),'R',2600);zera();after();
}
/* efeito de começo de turno do evento ativo */
function agir(){const g=S.game,o=g.act[0],e=o&&E(o.id);if(!e?.go||alive(g).length<2||out(g.ps[g.turn]))return '';const vv=alive(g);o.txt=e.go(vv,g.ps[g.turn]);vv.forEach(p=>p.ult='evento');log(`${e.n}: ${o.txt}`);return `${e.n}: ${o.txt}`}
let tt;function aviso(t){const a=$('#aviso');a.textContent=t;a.className='on';clearTimeout(tt);tt=setTimeout(()=>a.className='',3600)}
function pass(){
 flushAll();if(dlg.open)return;const g=S.game;if(alive(g).length<2)return open('win');
 mark();let i=g.turn,nr=false,av='';const foi=g.ps[i].id;
 do{i++;if(i>=g.ps.length){i=0;nr=true}}while(out(g.ps[i]));
 g.turn=i;zera();SOM.toca('turno');
 if(nr)g.round++;
 /* o evento acaba quando todos os vivos jogaram um turno com ele */
 g.act.forEach(e=>e.falta=e.falta.filter(id=>id!==foi&&!out(gp(id))));g.act=g.act.filter(e=>e.falta.length);
 if(g.act.length)av=agir();else if(S.cfg.evt)pull();
 render();if(av)aviso(av);if(g.offer)open('offer','gira');else{if(g.act[0]&&ecor(g.act[0])==='R')FX.play($('#fx'),'R',1300);after()}
}
function hits(){
 const g=S.game,src=g.ps.find(p=>p.id===D.src),ts=D.all?alive(g).filter(p=>p.id!==D.src):[g.ps.find(p=>p.id===D.t)];
 const h=ts.map(p=>({p,v:loss(D.n,{alvo:p.id,src:D.src,cor:D.cor,cri:D.cri})})),tot=h.reduce((s,x)=>s+x.v,0);
 let heal=0;if(D.link)heal+=gain(tot);if(g.act.some(e=>E(e.id).pacto))heal+=gain(Math.floor(tot/2));
 return {src,h,heal};
}

/* ---------- janelas ---------- */
function open(k,a){sheet=[k,a];const f={decks:sDecks,pick:sPick,add:sAdd,ply:sPly,dano:sDano,offer:sOffer,see:sSee,menu:sMenu,log:sLog,win:sWin,quem:sQuem,falta:sFalta}[k];
 const y=dlg.open?dlg.scrollTop:0;dlg.className=k==='offer'?'full':'';dlg.innerHTML=f(a);if(!dlg.open){dlg.showModal();dlg.scrollTop=0}else dlg.scrollTop=y;if(k==='offer')sorteia(a)}
const close=()=>{sheet=null;if(dlg.open)dlg.close()};
const head=t=>`<div class="top"><h2>${t}</h2>${btn('x','Fechar')}</div>`;
function sDecks(){return `<div class="sh">${head('Decks do pool')}
 <p class="soft">Toque na imagem para trocar a foto do comandante.</p>${btn('add','Adicionar deck','','hot')}
 ${all().map(d=>`<div class="dk"><button data-a="foto" data-d="${d.id}" aria-label="Trocar foto de ${esc(d.n)}" style="padding:0;background:none">${pic(d)}</button><div><b>${esc(d.n)}</b><br><span class="soft">${esc(info(d))}</span></div>${d.own?btn('deld','Excluir',`data-d="${d.id}"`):''}</div>`).join('')}</div>`}
function sFalta(k){const n=S.players.filter(p=>p.on).length,l=live().length;
 return `<div class="sh">`+(k==='j'?`${head('Falta gente')}<p>Marque pelo menos 2 jogadores como “Vai jogar”.</p>`:k==='6'?`${head('Mesa cheia')}<p>Cabem até 6 jogadores. Marque alguém como “Fora hoje” antes.</p>`:`${head('Faltam decks')}<p>São ${n} jogadores e ${l?`só ${plural(l,'deck','decks')} no sorteio`:'nenhum deck no sorteio'}. Os outros foram tirados.</p>${btn('todosja','Pôr todos de volta e sortear','','hot big')}`)+'</div>'}
let nc='';
function sAdd(){return `<div class="sh">${head('Novo deck')}<label>Comandante<input type="text" id="dn" maxlength="40"></label><label>Tema<input type="text" id="dt" maxlength="50"></label><label>Dono<select id="do"><option value="">Da mesa</option>${S.players.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></label><div><p class="soft">Cores</p><div class="row">${[...'WUBRG'].map(c=>`<button data-a="nc" data-v="${c}" aria-pressed="${nc.includes(c)}" aria-label="${COR[c]}">${gl(c)}</button>`).join('')}</div></div>${btn('saved','Salvar deck','','hot big')}</div>`}
function sPick(id){const p=S.players.find(x=>x.id===id);return `<div class="sh">${head('Comandante de '+esc(p.name))}${all().map(d=>{const q=S.players.find(x=>x.on&&x.id!==id&&S.draw[x.id]===d.id);return `<div class="dk">${pic(d)}<div><b>${esc(d.n)}</b><br><span class="soft">${esc(info(d))}</span></div>${btn('pickd',q?`Trocar com ${esc(q.name)}`:'Usar',`data-p="${id}" data-d="${d.id}"`)}</div>`}).join('')}</div>`}
function sPly(id){const g=S.game,p=g.ps.find(x=>x.id===id),d=deck(p.deck),cr=S.photos[d.id]?[]:CARDS[d.id]||[];
 return `<div class="hero" style="display:grid">${pic(d)}</div><div class="sh">${head(esc(d.n))}<p><b>${esc(p.name)}</b> <span class="soft">${esc(d.t)}</span></p>
 <div><p class="soft">Dano de comandante recebido, 21 elimina</p>${g.ps.filter(q=>q.id!==id).map(q=>`<div class="ln"><span>${esc(deck(q.deck).n)}, ${esc(q.name)}</span>${btn('cmd','−',`data-p="${id}" data-q="${q.id}" data-v="-1" aria-label="Menos"`)}<b>${p.cmd[q.id]||0}</b>${btn('cmd','+',`data-p="${id}" data-q="${q.id}" data-v="1" aria-label="Mais"`)}</div>`).join('')}<p class="soft">Ajustar aqui também muda a vida.</p></div>
 <div class="ln"><span>Veneno, 10 elimina</span>${btn('psn','−',`data-p="${id}" data-v="-1" aria-label="Menos"`)}<b>${p.psn}</b>${btn('psn','+',`data-p="${id}" data-v="1" aria-label="Mais"`)}</div>
 ${btn('flip','Virar painel para o outro lado',`data-p="${id}"`)}
 ${cr.length?`<p class="soft" style="font-size:14px">${cr.map(c=>`${esc(c.name)}, arte de ${esc(c.artist)}`).join('. ')}. © Wizards of the Coast</p>`:''}</div>`}
function sDano(){const g=S.game,t=g.ps.find(p=>p.id===D.t),r=hits();
 const why=g.act.filter(e=>E(e.id).loss||E(e.id).pacto).map(ename);
 return `<div class="sh">${head(D.all?'Dano em todos':'Dano em '+esc(t.name))}
 <div><p class="soft">Quem causa</p><div class="row">${g.ps.filter(p=>p.id!==D.t).map(p=>`<button data-a="dsrc" data-v="${p.id}" aria-pressed="${D.src===p.id}">${esc(p.name)}</button>`).join('')}</div></div>
 <div class="ln" style="grid-template-columns:repeat(5,1fr)">${[-5,-1].map(v=>btn('dn',sg(v),`data-v="${v}"`)).join('')}<b style="font-size:54px">${D.n}</b>${[1,5].map(v=>btn('dn',sg(v),`data-v="${v}"`)).join('')}</div>
 <div class="row">${opt('dcri',D.cri?1:0,[[1,'Criatura'],[0,'Mágica ou outro']])}</div>
 <div><p class="soft">Cor da fonte</p><div class="row">${[...'WUBRGC'].map(c=>`<button data-a="dcor" data-v="${c}" aria-pressed="${D.cor.includes(c)}" aria-label="${COR[c]}">${gl(c)}</button>`).join('')}</div></div>
 <div class="row"><button data-a="dt" data-v="cmd" aria-pressed="${D.cmd}">É o comandante</button><button data-a="dt" data-v="link" aria-pressed="${D.link}">Lifelink</button><button data-a="dt" data-v="all" aria-pressed="${D.all}">Todos os oponentes</button></div>
 <div class="sum">${r.h.map(x=>`${esc(x.p.name)} perde ${x.v}`).join('<br>')}${r.heal?`<br>${esc(r.src.name)} ${r.heal>0?'ganha':'perde'} ${Math.abs(r.heal)}`:''}${why.length?`<br><span class="soft" style="font-size:15px">Valendo: ${why.join(', ')}</span>`:''}</div>
 ${btn('dok','Aplicar dano',D.n?'':'disabled','hot big')}</div>`}
function evc(o,foot,extra=''){const e=E(o.id),c=ecor(o);return `<div class="${c} pop"><div class="evhero">${gl(c)}</div></div><div class="sh"><h2>${ename(o)}</h2><p style="font-size:20px">${esc(etxt(o))}</p><p class="soft">${extra||'Vale por 1 turno de cada jogador.'}${e.cor?' Registre pelo botão Dano para somar sozinho.':''}</p>${foot}</div>`}
function sOffer(fase){const o=S.game.offer,topo=o.who?`<h2>${esc(o.who)} escolhe do além</h2><p>Quem já saiu decide qual evento cai sobre os vivos.</p>`:'';
 if(fase==='gira')return `<div class="gira" data-a="pula"><h2>${o.who?'Dois eventos vêm aí':'Que evento vem aí?'}</h2>${o.l.map(e=>{const fita=Array.from({length:4},()=>shuffle(EV)).flat().slice(0,30).map(x=>[x.g,x.n]);fita[26]=[ecor(e),ename(e)];return `<div class="jan"><div class="fita">${fita.map(([c,n])=>`<div class="cx ${c}">${gl(c)}<b>${n}</b></div>`).join('')}</div></div>`}).join('')}<p class="soft">Toque para pular</p></div>`;
 return `<canvas class="fxc"></canvas><div class="res ${ecor(o.l[0])==='R'?'fogo':''}">${topo?`<div class="alem">${topo}</div>`:''}${o.l.map((e,i)=>`<div class="carta">${evc(e,btn('acc',o.who?'Escolher este':'Valendo',`data-v="${i}"`,'hot big'))}</div>`).join('')}</div>`}
/* roleta: a fita corre e para na carta sorteada */
let gt;function sorteia(fase){
 clearTimeout(gt);
 if(fase!=='gira'){const l=S.game.offer.l,c=ecor(l.find(e=>ecor(e)==='R')||l[0]);FX.play(dlg.querySelector('.fxc'),c,3400);SOM.toca(c);return}
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return open('offer');
 const js=[...dlg.querySelectorAll('.jan')];let fim=0;
 js.forEach((j,i)=>{const f=j.firstElementChild,c=f.children[26],x=j.clientWidth/2-c.offsetLeft-c.offsetWidth/2,d=3000+i*700;fim=d;
  f.animate([{transform:'translateX(0)'},{transform:`translateX(${x-c.offsetWidth*.22}px)`,offset:.9,easing:'ease-in-out'},{transform:`translateX(${x}px)`}],{duration:d,easing:'cubic-bezier(.12,.7,.12,1)',fill:'forwards'});
  setTimeout(()=>{if(c.isConnected){c.classList.add('ok');SOM.toca('parou')}},d);
  /* um tique a cada carta que passa pela seta */
  let u=null;const tq=()=>{if(!f.isConnected||c.classList.contains('ok'))return;const k=Math.floor((j.clientWidth/2-new DOMMatrix(getComputedStyle(f).transform).m41)/(c.offsetWidth+12));if(u!==null&&k!==u)SOM.toca('tique');u=k;requestAnimationFrame(tq)};tq()});
 gt=setTimeout(()=>{if(sheet?.[0]==='offer'&&S.game?.offer)open('offer')},fim+650);
}
function sSee(i){const o=S.game.act[i];return evc(o,`<div class="row">${btn('x','Fechar','','hot')}${btn('rmev','Encerrar evento',`data-v="${i}"`)}</div>`,restam(o)+'.')}
function sMenu(){return `<div class="sh">${head('Partida')}${btn('pull','Sortear outro evento','','hot big')}${btn('log','Ver histórico')}${btn('manual','Manual')}${btn('placar','Placar')}${btn('first','Sortear quem começa')}${btn('full','Tela cheia')}${btn('mesa','Ir para a preparação')}${btn('quit','Encerrar sem vencedor')}<div><p class="soft">Tempo por turno</p><div class="row">${tempos()}</div></div><div><p class="soft">Sons</p><div class="row">${sons()}</div></div></div>`}
function sQuem(id){const g=S.game,p=gp(id);return `<div class="hero" style="display:grid;filter:grayscale(1)">${pic(deck(p.deck))}</div><div class="sh"><h2>Quem eliminou ${esc(p.name)}?</h2>${alive(g).map(q=>btn('quem',esc(q.name),`data-p="${id}" data-v="${q.id}"`,'big')).join('')}<div class="row">${btn('quem','Ninguém',`data-p="${id}" data-v="evento"`)}${btn('undo','Desfazer')}</div></div>`}
function sLog(){return `<div class="sh">${head('Histórico')}<div class="log">${[...S.game.log].reverse().map(l=>`<p>${esc(l)}</p>`).join('')||'<p>Nada aconteceu ainda.</p>'}</div></div>`}
function sWin(){const w=alive(S.game)[0],d=w&&deck(w.deck);return w?`<div class="hero pop" style="display:grid;height:300px">${pic(d)}</div><div class="sh"><h2>${esc(w.name)} venceu com ${esc(d.n)}</h2><p>Terminou com ${w.life} de vida na rodada ${S.game.round}${mortes(w.id)?` e eliminou ${plural(mortes(w.id),'jogador','jogadores')}`:''}.</p>${btn('won','Salvar vitória e sortear de novo','','hot big')}<div class="row">${btn('undo','Desfazer')}${btn('keep','Continuar jogando')}</div></div>`:`<div class="sh"><h2>Empate</h2><p>Ninguém sobrou de pé.</p><div class="row">${btn('won','Salvar empate e sortear de novo','','hot')}${btn('undo','Desfazer')}</div></div>`}

/* ---------- sorteio ---------- */
function one(outros,antes){const l=live().filter(d=>!outros.includes(d.id)),novo=l.filter(d=>d.id!==antes),c=novo.filter(d=>!S.recent.includes(d.id));return rnd(c.length?c:novo.length?novo:l)?.id||antes}
function roll(ids){
 const ps=S.players.filter(p=>p.on),was={...S.draw};
 ids.forEach(id=>delete S.draw[id]);
 ids.forEach(id=>{S.draw[id]=one(ps.filter(q=>q.id!==id).map(q=>S.draw[q.id]),was[id])});
 S.view='sorteio';
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){render();return}
 let k=0;const step=()=>{if(S.view!=='sorteio'){rolling=null;return}if(k++<11){rolling={};ids.forEach(id=>rolling[id]=rnd(live()).id);render();setTimeout(step,60+k*14)}else{rolling=null;render()}};step();
}
function start(){
 const ps=S.players.filter(p=>p.on);if(ps.length<2||ps.some(p=>!S.draw[p.id])){S.view='mesa';render();return A.sortear()}
 undo=[];pend={};
 S.game={ini:S.cfg.life,round:1,turn:Math.floor(Math.random()*ps.length),act:[],offer:null,log:[],pile:shuffle(EV.map(e=>e.id)),ps:ps.map(p=>({id:p.id,name:p.name,deck:S.draw[p.id],life:S.cfg.life,psn:0,cmd:{},flip:false}))};
 /* quem começa vira o primeiro da ordem, para a rodada fechar certo */
 const g=S.game;g.ps=[...g.ps.slice(g.turn),...g.ps.slice(0,g.turn)];g.turn=0;log(`${g.ps[0].name} começa`);
 S.recent=[...ps.map(p=>S.draw[p.id]),...S.recent].slice(0,ps.length*2);S.view='jogo';zera();if(S.cfg.evt)pull();render();if(S.game.offer)open('offer','gira');navigator.wakeLock?.request('screen').catch(()=>{});
}

/* ---------- toques ---------- */
let fotoId=null;
const A={
 x:close,manual:()=>{flushAll();close();location.hash='manual'},sai:()=>{location.hash=''},ir:b=>document.getElementById(b.dataset.v).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}),on:b=>{const p=pl(b);p.on=!p.on;if(p.on&&S.players.filter(q=>q.on).length>6){p.on=false;return open('falta','6')}render()},
 addp:()=>{const id=uid();S.players.push({id,name:'Jogador '+(S.players.length+1),on:S.players.filter(q=>q.on).length<6});render();const i=document.getElementById('n-'+id);i.focus();i.select()},
 delp:b=>{S.players=S.players.filter(p=>p.id!==b.dataset.p);close();render()},
 decks:()=>open('decks'),
 grp:b=>{const l=all().filter(d=>dono(d)===b.dataset.v),tira=l.some(d=>!S.off[d.id]);l.forEach(d=>{tira?S.off[d.id]=1:delete S.off[d.id]});render()},todos:()=>{S.off={};render()},
 off:b=>{const d=b.dataset.d;S.off[d]?delete S.off[d]:S.off[d]=1;render()},
 add:()=>{nc='';open('add')},nc:b=>{const v=b.dataset.v;nc=nc.includes(v)?nc.replace(v,''):nc+v;b.setAttribute('aria-pressed',nc.includes(v))},
 saved:b=>{const n=$('#dn').value.trim();if(!n)return $('#dn').focus();S.decks.push({id:'x'+uid(),o:$('#do').value,n,t:$('#dt').value.trim(),c:nc||'C',own:1});render();open('decks')},
 deld:b=>{const id=b.dataset.d;S.decks=S.decks.filter(d=>d.id!==id);delete S.photos[id];render();open('decks')},
 foto:b=>{fotoId=b.dataset.d;foto.value='';foto.click()},
 life:b=>{S.cfg.life=+b.dataset.v;render()},tempo:b=>{S.cfg.tempo=+b.dataset.v;zera();render();if(dlg.open)open('menu')},som:b=>{S.cfg.som=!!+b.dataset.v;SOM.liga(S.cfg.som);SOM.abre();SOM.toca('mais');render();if(dlg.open)open('menu')},
 pausa:()=>{clk.pausa=!clk.pausa;relogio()},placar:()=>{flushAll();if(dlg.open&&sheet?.[0]!=='menu')return;close();location.hash='placar'},
 zera1:()=>{zerar=true;render()},zera0:()=>{zerar=false;render()},zera2:()=>{zerar=false;S.hist=[];render()},
 quem:b=>{const g=S.game,p=gp(b.dataset.p);p.por=b.dataset.v;g.perg=g.perg.filter(x=>x!==p.id);if(p.por!=='evento')log(`${nm(p.por)} eliminou ${p.name}`);close();save();resto()},
 evt:b=>{S.cfg.evt=!!+b.dataset.v;render()},
 ev:b=>{const v=b.dataset.v;S.cfg.ev[v]?delete S.cfg.ev[v]:S.cfg.ev[v]=1;render();$('#evs').open=true},
 sortear:()=>{const on=S.players.filter(p=>p.on);if(on.length<2)return open('falta','j');if(live().length<on.length)return open('falta','d');roll(on.map(p=>p.id))},
 todosja:()=>{S.off={};close();A.sortear()},again:b=>roll([b.dataset.p]),pick:b=>open('pick',b.dataset.p),
 pickd:b=>{const id=b.dataset.p,d=b.dataset.d,q=S.players.find(x=>x.on&&x.id!==id&&S.draw[x.id]===d);if(q)S.draw[q.id]=S.draw[id];S.draw[id]=d;close();render()},
 mesa:()=>{flushAll();close();S.view='mesa';render()},volta:()=>{S.view='jogo';render();if(S.game.offer)open('offer')},start,
 chg:b=>{const id=b.dataset.p;pend[id]=(pend[id]||0)+ +b.dataset.v;clearTimeout(tm[id]);tm[id]=setTimeout(flush,1200,id);paint()},
 pass,undo:()=>{if(Object.keys(pend).length){Object.keys(pend).forEach(k=>{clearTimeout(tm[k]);delete pend[k]});paint();return}if(undo.length){const t=S.game.turn;S.game=JSON.parse(undo.pop());if(S.game.turn!==t)zera();close();render();if(S.game.offer)open('offer')}},
 ply:b=>{flushAll();if(!dlg.open)open('ply',b.dataset.p)},
 dano:b=>{flushAll();if(dlg.open)return;const g=S.game,t=b.dataset.p,a=g.ps[g.turn],s=a.id!==t?a:g.ps.find(p=>p.id!==t&&!out(p))||g.ps.find(p=>p.id!==t);D={t,src:s.id,n:1,cri:true,cor:[deck(s.deck).c[0]],cmd:false,link:false,all:false};open('dano')},
 dsrc:b=>{D.src=b.dataset.v;D.cor=D.cmd?[...deck(gp(D.src).deck).c]:[deck(gp(D.src).deck).c[0]];open('dano')},
 dn:b=>{D.n=Math.max(0,D.n+ +b.dataset.v);open('dano')},dcri:b=>{D.cri=!!+b.dataset.v;open('dano')},
 dcor:b=>{const v=b.dataset.v;D.cor=v==='C'?['C']:D.cor.includes(v)?D.cor.filter(c=>c!==v):[...D.cor.filter(c=>c!=='C'),v];open('dano')},
 dt:b=>{const v=b.dataset.v;D[v]=!D[v];if(v==='cmd'&&D.cmd){D.cri=true;D.cor=[...deck(gp(D.src).deck).c]}open('dano')},
 dok:()=>{mark();const r=hits();r.h.forEach(({p,v})=>{p.life-=v;if(v)p.ult=D.src;if(D.cmd)p.cmd[D.src]=(p.cmd[D.src]||0)+v;log(`${r.src.name} causou ${v} em ${p.name}`)});SOM.toca('menos');if(r.heal){r.src.life+=r.heal;if(r.heal<0)r.src.ult='evento';log(`${r.src.name} ${sg(r.heal)}`)}close();after()},
 cmd:b=>{const p=gp(b.dataset.p),q=b.dataset.q,v=+b.dataset.v,c=p.cmd[q]||0;if(c+v<0)return;mark();p.cmd[q]=c+v;p.life-=v;if(v>0)p.ult=q;paint();save();open('ply',p.id)},
 psn:b=>{const p=gp(b.dataset.p),v=+b.dataset.v;if(p.psn+v<0)return;mark();p.psn+=v;if(v>0)p.ult=null;paint();save();open('ply',p.id)},
 flip:b=>{const p=gp(b.dataset.p);p.flip=!p.flip;close();render()},
 pula:()=>open('offer'),acc:b=>accept(+b.dataset.v),see:b=>open('see',+b.dataset.v),rmev:b=>{mark();S.game.act.splice(+b.dataset.v,1);close();render()},
 menu:()=>{flushAll();if(!dlg.open)open('menu')},log:()=>open('log'),
 pull:b=>{mark();if(pull()){save();open('offer','gira')}else{undo.pop();b.textContent='Nenhum evento disponível';b.disabled=true}},
 first:()=>{mark();const g=S.game,p=rnd(alive(g)),i=g.ps.indexOf(p);g.ps=[...g.ps.slice(i),...g.ps.slice(0,i)];g.turn=0;log(`${p.name} foi sorteado para começar`);close();render()},
 full:()=>{close();(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.())?.catch?.(()=>{})},
 quit:()=>{S.game=null;undo=[];close();S.view='mesa';render()},
 keep:()=>{S.game.end=true;close();save()},
 won:()=>{const g=S.game;S.hist.push({dt:new Date().toLocaleDateString('pt-BR'),r:g.round,ps:g.ps.map(p=>({pid:p.id,p:p.name,id:p.deck,d:deck(p.deck).n,w:out(p)?0:1,k:mortes(p.id)}))});S.game=null;undo=[];close();roll(S.players.filter(p=>p.on).map(p=>p.id))}
};
const pl=b=>S.players.find(p=>p.id===b.dataset.p),gp=id=>S.game.ps.find(p=>p.id===id);
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');SOM.abre();if(b&&!b.disabled)A[b.dataset.a](b)});
document.addEventListener('input',e=>{const id=e.target.dataset?.name;if(id){S.players.find(p=>p.id===id).name=e.target.value.trim()||'Jogador';save()}});
dlg.addEventListener('cancel',e=>{if(sheet?.[0]==='offer'||sheet?.[0]==='win'||sheet?.[0]==='quem')e.preventDefault()});
dlg.addEventListener('close',()=>{const k=sheet?.[0];sheet=null;if(S.view==='jogo'&&S.game&&k==='ply')after()});
A.x=()=>{const k=sheet?.[0];close();if(k==='ply')after()};
foto.addEventListener('change',()=>{const f=foto.files[0];if(!f||!fotoId)return;const u=URL.createObjectURL(f),im=new Image();
 im.onload=()=>{const k=Math.min(1,640/im.width),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);const old=S.photos[fotoId];S.photos[fotoId]=c.toDataURL('image/jpeg',.8);URL.revokeObjectURL(u);const s=sheet;if(!save()){old?S.photos[fotoId]=old:delete S.photos[fotoId];save()}render();if(s)open(...s)};im.src=u});
function boot(d){try{const o=d?.S||JSON.parse(localStorage.getItem(KEY));if(o?.players){S={...S,...o,cfg:{...S.cfg,...o.cfg}};
  /* versão 1 não tinha o Alisson */
  if(o.cfg?.every===0)S.cfg.evt=false;delete S.cfg.every;delete S.cfg.mis;
  if(S.game){S.game.act=S.game.act.slice(-1);S.game.act.forEach(e=>{if(!e.falta){Object.assign(e,volta());delete e.left}})}
  if((o.v||0)<4&&o.wins){S.hist=o.wins.map(w=>({dt:w.dt,ps:[{pid:S.players.find(p=>p.name===w.p)?.id,p:w.p,id:all().find(d=>d.n===w.d)?.id,d:w.d,w:1,k:0}]}));delete S.wins}
  if(S.game)S.game.ps.forEach(p=>{if(out(p)&&p.morto===undefined){p.morto=true;p.por='evento'}});
  S.v=4;if(!o.v){if(!S.players.some(p=>p.name.trim().toLowerCase()==='alisson'))S.players.push({id:'alisson',name:'Alisson',on:S.players.filter(p=>p.on).length<6})}}}catch{}
 render();if(S.view==='jogo'&&S.game?.offer&&!tela())open('offer');else resto()}
addEventListener('hashchange',()=>{close();render();scrollTo(0,0);if(!tela()&&S.view==='jogo'&&S.game?.offer)open('offer');else resto()});
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S}));
hot?.ready?hot.ready(boot):boot(hot?.data);
}
