/* Eventos do jogo. O app, o manual e o PDF leem daqui.
   Só um vale por vez e dura uma volta na mesa: 1 turno de cada jogador.
   gain/loss recebem o valor e devolvem o novo.
   go(vivos, daVez) roda no começo de cada turno e devolve o aviso; mesa: o efeito fica com os jogadores. */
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
{id:'suspiro',g:'G',n:'Segundo fôlego',t:'No começo de cada turno, quem tem menos vida ganha 2.',go:a=>{const m=Math.min(...a.map(p=>p.life)),p=um(a.filter(p=>p.life===m));p.life+=2;return `${p.name} ganha 2 de vida`}},
{id:'trovao',g:'R',n:'Tempestade',t:'No começo do seu turno, cada jogador perde 3 de vida.',go:(a,v)=>{v.life-=3;return `${v.name} perde 3 de vida`}},
{id:'troca',g:'U',n:'Dança das cadeiras',t:'No começo do seu turno, cada jogador troca de vida com o próximo da ordem.',go:(a,v)=>{const p=a[(a.indexOf(v)+1)%a.length];[v.life,p.life]=[p.life,v.life];return `${v.name} trocou de vida com ${p.name}`}},
{id:'mana',g:'G',n:'Terra fértil',t:'No seu turno, cada jogador recebe 2 manas extras de qualquer cor.'},
{id:'livro',g:'U',n:'Biblioteca aberta',t:'Cada jogador compra uma carta a mais no seu turno.'},
{id:'desconto',g:'W',n:'Chamado do comandante',t:'Comandantes custam 2 manas a menos.'},
{id:'pressa',g:'R',n:'Sangue quente',t:'Todas as criaturas têm ímpeto e atropelar.'},
{id:'tregua',g:'W',n:'Trégua',t:'Ninguém ataca o jogador à sua esquerda.'},
{id:'roda',g:'U',n:'Mão nova',t:'No seu turno, cada jogador pode descartar a mão e comprar a mesma quantidade de cartas.'},
{id:'duelo',g:'B',n:'Duelo marcado',mesa:1,t:'No começo do seu turno, uma criatura sua luta com uma de um oponente sorteado.',go:(a,v)=>`${v.name} contra ${um(a.filter(x=>x!==v)).name}`},
{id:'cova',g:'B',n:'Cova aberta',mesa:1,t:'No começo do seu turno, cada jogador devolve uma criatura do próprio cemitério para a mão.',go:(a,v)=>`${v.name} recupera uma criatura do cemitério`}];
}
