#!/usr/bin/env python3
"""Une una plantilla en blanco con un estilo y deja una carpeta lista para editar.
  python3 montar.py nuevo landing-bento glassmorphism ../mi-web
  python3 montar.py nuevo login-centrado,modales bento ../mi-app     varias plantillas
  python3 montar.py opciones ../opciones landing-clasica:aurora landing-bento:bento --marca "La Espiga" --titular "Pan recién hecho" --texto "Encarga hoy" --accion "Encargar"
  python3 montar.py datos      actualiza el probador tras editar los JSON"""
import argparse,html,json,re,shutil,sys
from pathlib import Path
R=Path(__file__).resolve().parent; lee=lambda n:json.loads((R/n).read_text(encoding='utf-8'))
def nuevo(pls,est,dst):
    P={x['id']:x for x in lee('plantillas.json')['plantillas']}; css=R/'estilos'/f'{est}.css'
    mal=[p for p in pls if p not in P]
    if mal or not css.is_file(): sys.exit('No existe: '+', '.join(mal or [est])+'\nPlantillas: '+', '.join(P)+'\nEstilos: '+', '.join(sorted(x.stem for x in (R/'estilos').glob('*.css'))))
    dst=Path(dst).resolve()
    if dst.exists() and any(dst.iterdir()): sys.exit(f'{dst} ya tiene archivos; elige una carpeta nueva.')
    (dst/'fuentes').mkdir(parents=True)
    usa=(R/'base.css').read_text(encoding='utf-8')+css.read_text(encoding='utf-8'); caras=[]
    for f in lee('fuentes.json')['familias']:
        c=R/'fuentes'/f"{f['id']}.css"
        if f'"{f["nombre"]}"' not in usa: continue
        if not c.is_file(): print(f"Falta la fuente {f['nombre']}: python3 fuentes.py instalar"); continue
        t=c.read_text(encoding='utf-8'); caras.append(t)
        for w in set(re.findall(r'url\(([^)]+\.woff2)\)',t)): shutil.copy(R/'fuentes'/w,dst/'fuentes'/w)
        shutil.copy(R/'fuentes/licencias'/f"{f['id']}-OFL.txt",dst/'fuentes')
    (dst/'fuentes/fuentes.css').write_text('\n'.join(caras),encoding='utf-8')
    shutil.copy(R/'base.css',dst/'base.css'); shutil.copy(css,dst/'estilo.css'); shutil.copy(R/'js/base.js',dst/'base.js')
    for i,p in enumerate(pls):
        h=(R/P[p]['archivo']).read_text(encoding='utf-8').replace('../base.css','base.css').replace('../estilos/en-blanco.css','estilo.css').replace('../js/base.js','base.js')
        h=h.replace('<script src="../js/estilo.js"></script>',"<script>document.documentElement.classList.add('js');if(/Chrome\\//.test(navigator.userAgent))document.documentElement.classList.add('chromium')</script>")
        (dst/('index.html' if i==0 else p+'.html')).write_text(h,encoding='utf-8')
    print(f'Listo en {dst}\nColores y letra: estilo.css. Contenido: index.html.')
def opciones(dst,pares,marca,titular,texto,accion):
    """Una carpeta por opción, con los textos de la persona en la portada, y una página para compararlas."""
    dst=Path(dst).resolve(); nom={e['id']:e['nombre'] for e in lee('estilos.json')['estilos']}; tarjetas=[]
    if dst.exists() and any(dst.iterdir()): sys.exit(f'{dst} ya tiene archivos; elige una carpeta nueva.')
    if any(':' not in p for p in pares): sys.exit('Cada opción se escribe plantilla:estilo, por ejemplo landing-bento:aurora')
    for i,par in enumerate(pares):
        pl,es=par.split(':',1); letra=chr(65+i); nuevo([pl],es,dst/letra); f=dst/letra/'index.html'; h=f.read_text(encoding='utf-8')
        def pon(h,patron,t,veces=1): return re.sub(patron,lambda m:m.group(1)+html.escape(t)+m.group(2),h,count=veces,flags=re.S) if t else h
        h=pon(h,r'(<(?:a|span) class="marca"[^>]*>).*?(</(?:a|span)>)',marca,0); h=pon(h,r'(<h1[^>]*>).*?(</h1>)',titular); h=pon(h,r'(<p class="entradilla[^>]*>).*?(</p>)',texto)
        h=pon(h,r'(<(?:a|button) class="boton boton--principal(?: solo-ancho)?"[^>]*>).*?(</(?:a|button)>)',accion,2)
        if marca: h=re.sub('<title>.*?</title>',lambda m:f'<title>{html.escape(marca)}</title>',h,count=1)
        f.write_text(h,encoding='utf-8'); n=html.escape(nom.get(es,es))
        tarjetas.append(f'<section><h2>Opción {letra}: {n}</h2><div><iframe src="{letra}/index.html" title="Opción {letra}"></iframe></div><p><a href="{letra}/index.html" target="_blank">Verla completa</a></p></section>')
    (dst/'index.html').write_text('<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Opciones</title><style>body{margin:0;padding:24px;font:16px/1.5 system-ui;background:#e4e7eb;color:#1b2430;display:grid;gap:24px;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))}h1{grid-column:1/-1;margin:0;font-size:1.6rem}h2{font-size:1.1rem;margin:0 0 8px}section{min-width:0}div{aspect-ratio:4/3;overflow:hidden;background:#fff;border-radius:8px;container-type:inline-size}iframe{width:1280px;height:960px;border:0;transform-origin:0 0;transform:scale(var(--e,.33))}a{color:#0b4fb0}</style></head><body><h1>¿Cuál se parece más a lo que quieres?</h1>'+''.join(tarjetas)+'<script>function e(){document.querySelectorAll("div").forEach(d=>d.style.setProperty("--e",d.clientWidth/1280))}e();addEventListener("resize",e)</script></body></html>',encoding='utf-8')
    print(f'Abre {dst}/index.html para comparar.')
def datos():
    d=lee('estilos.json'); r=lee('referencias.json')['por_estilo']
    v={'niveles':{k:x['nombre'] for k,x in d['niveles_construccion'].items()},'plantillas':lee('plantillas.json')['plantillas'],'estilos':[{'id':e['id'],'nombre':e['nombre'],'nivel':e['construccion']['nivel']['tipico'],'idea':e['idea'],'como':e['construccion']['como_afecta'],'plantillas':e['plantillas'],'tip':e['tipografias'],'refs':r.get(e['id'],{'demos_locales':[],'librerias':[],'webs_para_mirar':[]})} for e in d['estilos']]}
    (R/'js/datos.js').write_text('/* Generado por montar.py datos. No editar. */\nwindow.DATOS='+json.dumps(v,ensure_ascii=False)+';\n',encoding='utf-8'); print('Probador actualizado.')
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter); s=p.add_subparsers(dest='o',required=True)
    n=s.add_parser('nuevo'); n.add_argument('plantilla'); n.add_argument('estilo'); n.add_argument('destino'); s.add_parser('datos')
    c=s.add_parser('opciones'); c.add_argument('destino'); c.add_argument('pares',nargs='+'); [c.add_argument('--'+k,default='') for k in('marca','titular','texto','accion')]; a=p.parse_args()
    datos() if a.o=='datos' else opciones(a.destino,a.pares,a.marca,a.titular,a.texto,a.accion) if a.o=='opciones' else nuevo(a.plantilla.split(','),a.estilo,a.destino)
