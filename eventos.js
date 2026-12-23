/* Eventos do jogo. O app, o manual e o PDF leem daqui.
   Só um vale por vez e todos duram DURACAO rodadas.
   gain/loss recebem o valor e devolvem o novo.
   go roda no começo de cada rodada e devolve o aviso; mesa: o efeito fica com os jogadores. */
window.DURACAO=4;
{
const um=a=>a[Math.floor(Math.random()*a.length)];
window.EVENTOS=[
{id:'mare',g:'G',n:'Maré de vida',t:'Todo ganho de vida vale o dobro.',gain:n=>n*2},
{id:'sangria',g:'B',n:'Sangria',t:'Toda perda de vida tira 1 ponto a mais.',loss:n=>n+1},
{id:'furia',g:'R',n:'Fúria da cor',cor:1,t:'Criaturas de cor {c} causam 2 de dano a mais.',loss:(n,x,e)=>x.cri&&x.cor?.includes(e.c)?n+2:n},
{id:'casca',g:'W',n:'Cor enfraquecida',cor:1,t:'Criaturas de cor {c} causam 2 de dano a menos.',loss:(n,x,e)=>x.cri&&x.cor?.includes(e.c)?Math.max(0,n-2):n},
{id:'premio',g:'R',n:'Cabeça a prêmio',alvo:'max',t:'{p} leva 2 de dano a mais de cada ataque.',loss:(n,x,e)=>x.src&&x.alvo===e.p?n+2:n},
{id:'pacto',g:'B',n:'Pacto de sangue',t:'Quem causa dano ganha metade em vida, arredondada para baixo.',pacto:1},
{id:'seca',g:'W',n:'Seca',t:'Ninguém ganha vida.',gain:()=>0},
{id:'inverso',g:'U',n:'Mundo invertido',t:'Ganhar vida faz perder a mesma quantidade.',gain:n=>-n},
{id:'suspiro',g:'G',n:'Segundo fôlego',t:'No começo de cada rodada, quem tem menos vida ganha 3.',go:a=>{const m=Math.min(...a.map(p=>p.life)),p=um(a.filter(p=>p.life===m));p.life+=3;return `${p.name} ganha 3 de vida`}},
{id:'trovao',g:'R',n:'Tempestade',t:'No começo de cada rodada, cada jogador perde 2 de vida.',go:a=>{a.forEach(p=>p.life-=2);return 'Todos perdem 2 de vida'}},
{id:'troca',g:'U',n:'Dança das cadeiras',t:'No começo de cada rodada, cada jogador passa seu total de vida para o próximo da ordem.',go:a=>{const v=a.map(p=>p.life);a.forEach((p,i)=>p.life=v[(i+a.length-1)%a.length]);return 'As vidas trocaram de dono'}},
{id:'mana',g:'G',n:'Terra fértil',t:'No seu turno, cada jogador recebe 2 manas extras de qualquer cor.'},
{id:'livro',g:'U',n:'Biblioteca aberta',t:'Cada jogador compra uma carta a mais no seu turno.'},
{id:'desconto',g:'W',n:'Chamado do comandante',t:'Comandantes custam 2 manas a menos.'},
{id:'pressa',g:'R',n:'Sangue quente',t:'Todas as criaturas têm ímpeto e atropelar.'},
{id:'tregua',g:'W',n:'Trégua',t:'Ninguém ataca o jogador à sua esquerda.'},
{id:'roda',g:'U',n:'Mão nova',t:'No seu turno, cada jogador pode descartar a mão e comprar a mesma quantidade de cartas.'},
{id:'duelo',g:'B',n:'Duelo marcado',mesa:1,t:'No começo de cada rodada, dois jogadores sorteados escolhem uma criatura cada, e elas lutam.',go:a=>{const p=um(a),q=um(a.filter(x=>x!==p));return `${p.name} contra ${q.name}`}},
{id:'cova',g:'B',n:'Cova aberta',mesa:1,t:'No começo de cada rodada, cada jogador devolve uma criatura do próprio cemitério para a mão.',go:()=>'Cada um recupera uma criatura do cemitério'}];
}
