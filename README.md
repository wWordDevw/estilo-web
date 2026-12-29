# Estilo web

![La misma página en seis estilos](docs/estilos.webp)

Una skill para elegir el estilo de una web **viéndolo**. Pregunta poco, enseña tres opciones con tus palabras y construye la que elijas. También cambia el estilo de una web que ya existe, en una copia y sin perder contenido.

## Instalar en Claude Code

    git clone https://github.com/Program0017/estilo-web.git ~/.claude/skills/estilo-web

Abre una sesión nueva y pídelo con tus palabras:

> Necesito una web para mi taller y no sé qué estilo ponerle.

> Esta es mi web. Ponle estilo bento con neobrutalismo.

Necesita Python 3.9 o más nuevo.

## Ver los estilos

Abre `probador.html` con doble clic: cambia de estilo, de plantilla y de ancho, o compáralos todos a la vez.

## Qué trae

| Qué | Dónde |
|---|---|
| 15 plantillas (webs, panel con menú lateral, accesos, ventanas, cargas, piezas) | `plantillas/` y `plantillas.json` |
| 44 estilos más «en blanco» | `estilos/` y sus fichas en `estilos.json` |
| Mecanismos y orden de trabajo | `mecanismos.json` |
| Tipografías con licencia libre | `fuentes/` y `fuentes.json` |
| Demos, librerías y webs de referencia | `referencias/` y `referencias.json` |

## Usarla sin la skill

    python3 montar.py nuevo landing-bento glassmorphism ../mi-web
    python3 montar.py nuevo login-centrado,modales bento ../mi-app

Para comparar opciones con tus textos:

    python3 montar.py opciones ../opciones landing-clasica:organico landing-editorial:risografia --marca "Taller Roble" --titular "Muebles a tu medida" --accion "Pedir precio"

Para comprobar que un cambio de estilo no perdió textos, enlaces ni campos:

    python3 comprobar.py carpeta-original carpeta-nueva

Cada carpeta sale sola, con sus fuentes. Los colores y la letra están en `estilo.css`; el contenido, en `index.html`.

## Añadir cosas

- **Estilo:** copia `estilos/en-blanco.css`, cambia las variables que define `base.css`, añade su ficha en `estilos.json` y ejecuta `python3 montar.py datos`.
- **Fuente:** `python3 fuentes.py añadir "Nombre" --pesos 400..700`. Pide permiso antes de descargar.

## Comprobar

    PLAYWRIGHT=/ruta/node_modules/playwright-core CANAL=chrome node pruebas/probar.mjs [estilo]

Revisa contraste, desborde a 390 y 1366 px, ventanas, errores y comportamiento. No mide el contraste sobre degradados: eso se mira a ojo.

## Límites

- Los formularios, el carrito y las tablas son de muestra: validan, pero no envían ni guardan.
- `escena-3d` es un túnel en canvas 2D, sin modelos 3D.
- Un estilo de nivel 3 o más necesita su plantilla. Sobre otra solo se ve su piel, y el probador lo avisa.
- `webs_para_mirar` son inspiración: no se copia su código ni sus recursos.

## Licencias

El código propio es MIT. Las tipografías son OFL (`fuentes/licencias/`). Las demos de `referencias/` son MIT, de [100 CSS Designs](https://github.com/mmrahmanbappi/100-css-designs), [Retro Design System](https://github.com/NovusGFX/retro-design-system) y [Website Designs](https://github.com/chrislemke/website_designs); sus licencias están en `referencias/licencias/`.
