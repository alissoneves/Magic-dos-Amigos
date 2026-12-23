"""Baixa a arte de cada comandante do Scryfall para art/ e escreve cards.js."""
import json,re,subprocess,sys,time,urllib.parse
src=open('decks.js',encoding='utf8').read(); out={}
UA=['-H','User-Agent: commander-life-counter/1.0','-H','Accept: */*']
def get(u,*a): return subprocess.run(['curl','-sSf','-m','40',*UA,u,*a],capture_output=True)
for m in re.finditer(r'\["(\w+)","[^"]*","[^"]*",(\[[^\]]*\])',src):
    for i,n in enumerate(json.loads(m[2])):
        r=get('https://api.scryfall.com/cards/named?exact='+urllib.parse.quote(n)); time.sleep(.15)
        if r.returncode: print('FALHOU',n,r.stderr.decode().strip()); continue
        c=json.loads(r.stdout); f=c if 'image_uris' in c else c['card_faces'][0]
        p=f'art/{m[1]}{i or ""}.jpg'
        if get(f['image_uris']['art_crop'],'-o',p).returncode: print('SEM IMAGEM',n); continue
        out.setdefault(m[1],[]).append(dict(name=c['name'],artist=f.get('artist',c.get('artist','')),file=p))
        print(m[1],c['name'],''.join(c['color_identity']))
open('cards.js','w',encoding='utf8').write('// Gerado por baixar.py\nwindow.CARDS = '+json.dumps(out,ensure_ascii=False,indent=1)+';\n')
