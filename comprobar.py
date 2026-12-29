#!/usr/bin/env python3
"""Compara una web antes y después de cambiarle el estilo y dice qué se perdió.
  python3 comprobar.py carpeta-original carpeta-nueva
Mira textos, enlaces, campos, formularios, imágenes, id y data-* de cada .html, y si cambió algún .js.
No ve lo que un framework genera al ejecutarse: en ese caso, guarda antes y después el HTML ya servido."""
import sys
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
SALTA={'node_modules','.git','vendor','dist','build','.next'}
class Lee(HTMLParser):
    def __init__(s): super().__init__(); s.c=Counter(); s.t=[]; s.mudo=0
    def handle_starttag(s,tag,at):
        a=dict(at)
        if tag in('script','style'): s.mudo+=1
        for k,v in a.items():
            if k in('id','name','action','method','for','alt','required') or k.startswith(('data-','on','wire:','x-',':','@')) or (k=='href' and tag=='a') or (k=='src' and tag!='link') or (k=='type' and tag in('input','button')): s.c[f'<{tag}> {k}="{v or ""}"']+=1
    def handle_endtag(s,tag):
        if tag in('script','style'): s.mudo=max(0,s.mudo-1)
    def handle_data(s,d):
        if not s.mudo: s.t+=d.split()
def lee(f): p=Lee(); p.feed(f.read_text(encoding='utf-8',errors='replace')); return p.c,Counter(p.t)
def lista(r,ext): return {f.relative_to(r):f for f in r.rglob('*') if f.is_file() and f.suffix in ext and not SALTA&set(f.relative_to(r).parts)}
def main():
    if len(sys.argv)!=3: sys.exit(__doc__)
    a,b=map(Path,sys.argv[1:]); mal=0
    for r in(a,b):
        if not r.is_dir(): sys.exit(f'No existe la carpeta {r}')
    A,B=lista(a,{'.html','.htm'}),lista(b,{'.html','.htm'})
    if not A: sys.exit('No hay archivos .html que comparar: guarda el HTML servido de cada versión y repite.')
    for n,f in sorted(A.items()):
        if n not in B: print(f'FALTA la página {n}'); mal+=1; continue
        (c1,t1),(c2,t2)=lee(f),lee(B[n])
        for x in(c1-c2): print(f'{n}: se perdió {x}'); mal+=1
        if t1-t2: print(f'{n}: palabras que ya no están: '+' '.join(list((t1-t2).elements())[:25])); mal+=1
        if t2-t1: print(f'{n}: palabras nuevas (confirma que se pidieron): '+' '.join(list((t2-t1).elements())[:25])); mal+=1
    J1,J2=lista(a,{'.js','.ts','.jsx','.tsx'}),lista(b,{'.js','.ts','.jsx','.tsx'})
    for n,f in sorted(J1.items()):
        if n not in J2: print(f'FALTA el código {n}'); mal+=1
        elif f.read_bytes()!=J2[n].read_bytes(): print(f'{n}: el comportamiento cambió, pruébalo'); mal+=1
    print('Nada perdido en '+str(len(A))+' páginas.' if not mal else f'{mal} avisos.'); sys.exit(bool(mal))
main()
