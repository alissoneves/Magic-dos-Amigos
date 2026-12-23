# Magic-dos-Amigos

**Mesa de Commander**: contador de vida para a nossa mesa de Magic, com sorteio de comandantes e eventos que mudam as regras.

- Jogar: https://alissoneves.github.io/Magic-dos-Amigos/
- Manual completo: https://alissoneves.github.io/Magic-dos-Amigos/#manual

Os links funcionam depois de ligar o GitHub Pages: **Settings → Pages → Deploy from a branch → main → / (root) → Save**.

## Arquivos

| Arquivo | O que tem |
| --- | --- |
| `decks.js` | Pool de decks: nome, tema, carta e cores |
| `eventos.js` | Eventos que mudam as regras |
| `som.js` | Sons, gerados na hora |
| `fx.js` | Fogo, gotas, folhas e outros efeitos |
| `app.js`, `app.css`, `index.html` | O app e o manual |
| `simbolos.js` | Símbolos de mana |
| `cards.js`, `art/` | Artes e créditos, gerados por `baixar.py` |

Para incluir um deck, acrescente uma linha em `decks.js` e rode `python3 baixar.py` para buscar a arte no Scryfall. Não há instalação nem build.

## Créditos

Projeto de fãs, sem fins lucrativos e sem ligação com a Wizards of the Coast. Magic: The Gathering, as artes e os símbolos são © Wizards of the Coast. Imagens obtidas pelo Scryfall; vetores dos símbolos do `mana-font`, de Andrew Gioia (SIL OFL 1.1).
