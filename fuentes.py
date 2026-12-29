#!/usr/bin/env python3
"""Tipografías de la biblioteca.
  python3 fuentes.py                         qué hay y qué falta
  python3 fuentes.py instalar                baja lo que falte (pregunta antes)
  python3 fuentes.py añadir "Work Sans" --pesos 400..700    otra de Google Fonts (pregunta antes)
  Con --si no pregunta: usarlo solo si la persona ya dio permiso."""
import argparse,json,re,sys,urllib.error,urllib.parse,urllib.request
from pathlib import Path
RAIZ=Path(__file__).resolve().parent; DIR=RAIZ/'fuentes'; CAT=RAIZ/'fuentes.json'
UA={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'}
def baja(u): return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40).read()
def lee(): return json.loads(CAT.read_text(encoding='utf-8'))
def lista(f): return (DIR/f"{f['id']}.css").exists()
def permiso(fs,si):
    print('Se descargará de Google Fonts a',DIR); [print('  -',f['nombre'],'·',f['tipo']) for f in fs]
    if si: return True
    if not sys.stdin.isatty(): print('Falta permiso. Pregunta a la persona y repite con --si.'); return False
    return input('¿Continuar? [s/N] ').strip().lower() in('s','si','sí')
def instala(f):
    css=baja(f"https://fonts.googleapis.com/css2?family={f['spec']}&display=swap").decode()
    bloques=re.findall(r'/\* latin \*/\s*(@font-face \{.*?\})',css,re.S)
    if not bloques: raise RuntimeError('sin versión latina')
    try: lic=baja(f"https://raw.githubusercontent.com/google/fonts/main/ofl/{f['id']}/OFL.txt")
    except urllib.error.HTTPError: raise RuntimeError('no encontré su licencia OFL; revísala a mano')
    sal=[]; vistos={}
    for b in bloques:
        u=re.search(r'url\((.*?)\)',b)[1]
        if u not in vistos:
            n=f['id']+('-cursiva' if 'font-style: italic' in b else '')
            if n+'.woff2' in vistos.values(): n+='-'+re.search(r'font-weight: (\d+)',b)[1]
            vistos[u]=n+'.woff2'; (DIR/vistos[u]).write_bytes(baja(u))
        sal.append(b.replace(u,vistos[u]))
    (DIR/'licencias').mkdir(exist_ok=True); (DIR/'licencias'/f"{f['id']}-OFL.txt").write_bytes(lic)
    (DIR/f"{f['id']}.css").write_text('\n'.join(sal)+'\n',encoding='utf-8')
def junta(c):
    t=['/* Generado por fuentes.py. El navegador solo descarga las que usa el estilo. */']
    t+=[(DIR/f"{f['id']}.css").read_text(encoding='utf-8').strip() for f in c['familias'] if lista(f)]
    (DIR/'fuentes.css').write_text('\n'.join(t)+'\n',encoding='utf-8')
def main():
    p=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('orden',nargs='?',default='listar',choices=['listar','instalar','añadir']); p.add_argument('nombre',nargs='?')
    p.add_argument('--pesos',default='400..700'); p.add_argument('--si',action='store_true'); a=p.parse_args(); c=lee(); DIR.mkdir(exist_ok=True)
    if a.orden=='listar':
        for f in c['familias']: print('lista ' if lista(f) else 'FALTA ',f['nombre'].ljust(20),f['sirve_para'])
        return 0
    if a.orden=='añadir':
        if not a.nombre: p.error('falta el nombre')
        i=re.sub(r'[^a-z0-9]','',a.nombre.lower()); q=urllib.parse.quote_plus(a.nombre)
        if any(f['id']==i for f in c['familias']): print('Ya está en el catálogo.'); return 0
        nueva={'id':i,'nombre':a.nombre,'spec':f'{q}:wght@{a.pesos}' if a.pesos else q,'tipo':'añadida','sirve_para':'por definir'}; c['familias'].append(nueva); fs=[nueva]
    else: fs=[f for f in c['familias'] if not lista(f)]
    if not fs: junta(c); print('No falta ninguna.'); return 0
    if not permiso(fs,a.si): return 1
    mal=0
    for f in fs:
        try: instala(f); print('lista',f['nombre'])
        except Exception as e:
            mal=1; print('no se pudo',f['nombre']+':',e)
            if a.orden=='añadir': c['familias'].remove(f)
    if a.orden=='añadir' and not mal: CAT.write_text(json.dumps(c,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    junta(c); return mal
if __name__=='__main__': sys.exit(main())
