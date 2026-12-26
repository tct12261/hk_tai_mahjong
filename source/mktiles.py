# Builds tiles.js from a downloaded public-domain set: python3 mktiles.py hongkong|taiwan|riichi out.js
import re,sys,glob,os,json
which,out=sys.argv[1:3]
S='/home/user/samoheen/mahjong-tiles/'; F='/home/user/fluffystuff/riichi-mahjong-tiles/Regular/'
def num(d,n): return glob.glob(f'{S}{d}/svg/{n:02d}-*.svg')[0]
def files(d): return [num(d,n) for n in [*range(8,35),4,5,6,7,3,2,1,*range(35,43)]]
if which=='riichi':
    fs=[F+f'{s}{n}.svg' for s in ('Man','Pin','Sou') for n in range(1,10)]+[F+x+'.svg' for x in ('Ton','Nan','Shaa','Pei','Chun','Hatsu')]+files('hongkong')[33:]
else: fs=files(which)
syms=[]
for i,f in enumerate(fs):
    s=open(f,encoding='utf8').read()
    assert not re.search(r'<script|\son\w+=|javascript:|<foreignObject|href="(?!#)',s,re.I),f
    s=re.sub(r'<\?xml.*?\?>|<!--.*?-->|<!DOCTYPE.*?>|<metadata.*?</metadata>|<sodipodi:.*?(/>|</sodipodi:namedview>)','',s,flags=re.S)
    m=re.search(r'<svg\b[^>]*>(.*)</svg>',s,re.S); head=s[:m.start(1)]
    vb=re.search(r'viewBox="([^"]+)"',head); w=re.search(r'\bwidth="([\d.]+)',head); h=re.search(r'\bheight="([\d.]+)',head)
    vb=[float(x) for x in vb[1].split()] if vb else [0,0,float(w[1]),float(h[1])]
    fill='none' if 'fill="none"' in head else '#000'
    inner=re.sub(r'\s(inkscape|sodipodi):[\w-]+="[^"]*"','',m[1]); inner=re.sub(r'\s*\n\s*',' ',inner).strip()
    p=f'm{i}-'
    inner=re.sub(r'\bid="',f'id="{p}',inner); inner=re.sub(r'url\(#',f'url(#{p}',inner); inner=re.sub(r'href="#',f'href="#{p}',inner)
    syms.append((vb,fill,inner))
json_s=json.dumps([[v,f,x] for v,f,x in syms],ensure_ascii=False,separators=(',',':')).replace('],[[','],\n[[').replace('</','<\\/')
credit={'hongkong':'Hong Kong set by samoheen, https://github.com/samoheen/mahjong-tiles, public domain (CC0 1.0)','taiwan':'Taiwan set by samoheen, https://github.com/samoheen/mahjong-tiles, public domain (CC0 1.0)','riichi':'riichi-mahjong-tiles by FluffyStuff, public domain (CC0 1.0); 白 and flowers by samoheen (CC0 1.0)'}[which]
open(out,'w').write('// Mahjong tile artwork: '+credit+'''.
// Order: 一萬 to 九萬, 一筒 to 九筒, 一索 to 九索, 東南西北中發白, 春夏秋冬梅蘭菊竹.
const TILES = (() => {
  const ART = '''+json_s+''';
  const body = '<rect y="16" width="300" height="424" rx="36" fill="#0b7a55"/><rect y="6" width="300" height="420" rx="36" fill="#d9d2be"/><rect width="300" height="416" rx="36" fill="#fffef9"/>';
  const defs = '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' + ART.map(([[x, y, w, h], f, a], i) => {
    const k = Math.min(300 / w, 416 / h); // fit the drawing on the face
    return `<symbol id="mj${i}" viewBox="0 0 300 440">${body}<g fill="${f}" transform="translate(${(300 - w * k) / 2 - x * k} ${(416 - h * k) / 2 - y * k}) scale(${k})">${a}</g></symbol>`;
  }).join('') + '</svg>';
  const use = i => `<svg viewBox="0 0 300 440" aria-hidden="true"><use href="#mj${i}"/></svg>`;
  return { defs, tile: use, flower: f => use(34 + f) };
})();
''')
print(which,os.path.getsize(out))
