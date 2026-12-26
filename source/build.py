# Puts the tiles, the engine and the small tile font into one page: python3 build.py
import base64
s=open('src.html').read()
for k,v in {'__KAI__':base64.b64encode(open('kai.woff2','rb').read()).decode(),'__TILES__':open('tiles.js').read(),'__ENGINE__':open('engine.js').read()}.items():
    assert s.count(k)==1; s=s.replace(k,v)
open('../index.html','w').write(s); print(len(s))
