/* Eventos do jogo. O app e o manual leem daqui. */
/* i: imediato. gain/loss recebem o valor e devolvem o novo. */
window.EVENTOS=[
{id:'mare',g:'G',n:'Maré de vida',d:4,t:'Todo ganho de vida vale o dobro.',gain:n=>n*2},
{id:'sangria',g:'B',n:'Sangria',d:3,t:'Toda perda de vida tira 1 ponto a mais.',loss:n=>n+1},
{id:'furia',g:'R',n:'Fúria da cor',d:3,cor:1,t:'Criaturas de cor {c} causam 2 de dano a mais.',loss:(n,x,e)=>x.cri&&x.cor?.includes(e.c)?n+2:n},
{id:'casca',g:'W',n:'Cor enfraquecida',d:3,cor:1,t:'Criaturas de cor {c} causam 2 de dano a menos.',loss:(n,x,e)=>x.cri&&x.cor?.includes(e.c)?Math.max(0,n-2):n},
{id:'premio',g:'R',n:'Cabeça a prêmio',d:3,alvo:'max',t:'{p} está na frente e leva 2 de dano a mais de cada ataque.',loss:(n,x,e)=>x.src&&x.alvo===e.p?n+2:n},
{id:'pacto',g:'B',n:'Pacto de sangue',d:2,t:'Quem causa dano ganha metade em vida, arredondada para baixo.',pacto:1},
{id:'seca',g:'W',n:'Seca',d:2,t:'Ninguém ganha vida.',gain:()=>0},
{id:'inverso',g:'U',n:'Mundo invertido',d:1,t:'Ganhar vida faz perder a mesma quantidade.',gain:n=>-n},
{id:'suspiro',g:'G',n:'Segundo fôlego',i:1,alvo:'min',t:'{p} tem menos vida na mesa e ganha 7 agora.',go:(g,e)=>{g.ps.find(p=>p.id===e.p).life+=7}},
{id:'trovao',g:'R',n:'Tempestade',i:1,t:'Cada jogador perde 3 de vida agora.',go:(g,e,alive)=>alive(g).forEach(p=>p.life-=3)},
{id:'troca',g:'U',n:'Dança das cadeiras',i:1,t:'Cada jogador passa seu total de vida para o próximo da ordem.',go:(g,e,alive)=>{const a=alive(g),v=a.map(p=>p.life);a.forEach((p,i)=>p.life=v[(i+a.length-1)%a.length])}},
{id:'mana',g:'G',n:'Terra fértil',d:2,t:'No seu turno, cada jogador recebe 2 manas extras de qualquer cor.'},
{id:'livro',g:'U',n:'Biblioteca aberta',d:2,t:'Cada jogador compra uma carta a mais no seu turno.'},
{id:'desconto',g:'W',n:'Chamado do comandante',d:3,t:'Comandantes custam 2 manas a menos.'},
{id:'pressa',g:'R',n:'Sangue quente',d:2,t:'Todas as criaturas têm ímpeto e atropelar.'},
{id:'tregua',g:'W',n:'Trégua',d:1,t:'Ninguém ataca o jogador à sua esquerda.'},
{id:'roda',g:'U',n:'Mão nova',i:1,t:'Cada jogador descarta a mão e compra sete cartas.'},
{id:'duelo',g:'B',n:'Duelo marcado',i:1,dois:1,t:'{p} e {q} escolhem uma criatura cada. Elas lutam entre si agora.'},
{id:'cova',g:'B',n:'Cova aberta',i:1,t:'Cada jogador devolve uma criatura do próprio cemitério para a mão.'}];
