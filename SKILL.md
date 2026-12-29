---
name: estilo-web
description: Use when someone wants a new website, landing page, login or panel and has not settled how it should look, or wants to change the visual style of a site that already exists (glassmorphism, bento, neobrutalism, editorial, liquid glass, scroll-driven and others). Also for "hazme una web bonita", "ponle este estilo a mi web", "no sé qué estilo quiero", "cámbiale el diseño", or when asked which style fits a business.
---

# Estilo web

La persona elige mirando, no leyendo. Tú preguntas poco, enseñas opciones reales y construyes por partes con lo que elija.

`BASE` es la carpeta de este archivo. Las herramientas necesitan Python 3.9 o más. Habla en el idioma de la persona y sin jerga: «portada», no «hero».

## Qué camino seguir

| Lo que hay | Camino |
|---|---|
| Ninguna web todavía | **A. Empezar de cero** |
| Una web ya hecha | **B. Cambiar el estilo** |
| Ya nombró estructura y estilo («landing bento con aurora») | A desde el paso 3 |
| Dice «decide tú» o «sin preguntas» | A desde el paso 2, sin esperar: enseña las tres, monta ya la que recomiendas y di que puede cambiarla con una letra. En B, igual: haz la página de prueba y enséñala |

## A. Empezar de cero

**1. Pregunta, de una en una, y espera la respuesta.** Máximo tres, y solo lo que no haya dicho ya:
   1. Qué debe hacer quien entre (escribir, comprar, reservar, leer).
   2. Qué tiene ya: nombre, logo, colores, fotos.
   3. Una web que le guste, o tres palabras sobre cómo debe sentirse.

   El primer mensaje es una frase sobre cómo vais a trabajar y una sola pregunta, con ejemplos para contestar fácil. Termina ahí. Todavía no se crea ningún archivo.

**2. Enseña tres opciones con sus palabras.** Busca en `estilos.json` por `usar_en`, `evitar_en` y `plantillas`. Que se distingan de verdad: familias distintas, y al menos una que la persona no esperaría.

```bash
python3 BASE/montar.py opciones ../opciones landing-clasica:organico landing-editorial:risografia landing-rejilla:bauhaus \
  --marca "Taller Roble" --titular "Muebles a la medida de tu casa" --texto "Cuéntanos qué necesitas y lo dibujamos contigo." --accion "Pedir precio"
```

   Si no dio el nombre, usa el oficio («Tu carpintería») y dilo. Las opciones solo llevan sus palabras en la portada: avisa de que lo de abajo es de muestra. Mira las tres a 390 y 1366 px antes de enseñarlas y cambia la que salga floja.

   Abre la página en su navegador; si no puedes, manda capturas. Una ruta de carpeta a secas no le sirve a quien no es técnico. Di en una línea por opción qué transmite y qué exige, por ejemplo «necesita buenas fotos». Recomienda una y pregunta cuál, o qué mezclaría. Espera.

**3. Monta la elegida** en una carpeta nueva: `python3 BASE/montar.py nuevo PLANTILLA ESTILO DESTINO`. Trae sus fuentes. Varias plantillas van separadas por comas; la primera es `index.html`.
   Si el proyecto usa React, Laravel u otra base, monta igual y pasa el HTML a sus componentes; `base.css` y `estilo.css` se conservan.

**4. Avanza por partes y enseña cada una antes de seguir:**

| Parte | Lista cuando |
|---|---|
| Portada y orden de secciones | la persona aprueba el recorrido |
| Contenido | no queda texto de muestra; lo que falta está en una lista que le entregas |
| Colores y letra de su marca | están en `estilo.css` y se leen bien |
| Movimiento | funciona sin él, en móvil y con movimiento reducido |

   Precios, cifras, opiniones, direcciones y teléfonos salen de la persona. Si faltan, deja el hueco a la vista.
   Para niveles 4 y 5, sigue `orden_de_trabajo` de `mecanismos.json`: la idea propia de la marca va antes que el efecto.

**5. Conecta la acción principal.** Reservar, comprar o escribir necesita un destino real: WhatsApp o correo (basta un enlace), una agenda o tienda que ya use, o un formulario con servidor. Pregunta cuál tiene. Hasta entonces, el botón consta como pendiente.

**6. Revisa** (abajo) y entrega. Pregunta si ya tiene dominio y dónde quiere publicarla; publicar se hace solo cuando lo pida.

## B. Cambiar el estilo de una web que existe

**1. Lee antes de tocar:** páginas, dónde viven los colores y tamaños, y qué hace el código. Los colores y el logo actuales son su marca: se conservan salvo que la persona diga lo contrario. Pueden seguir siendo el color principal; si el estilo necesita tonos nuevos, añade uno o dos y dilo.

**2. Trabaja en una copia** y deja la original intacta: una rama si hay git, o una carpeta `-nueva` al lado. Publicar o reemplazar la original es un paso aparte que se pide.

**3. Di cuánto cambia** según `construccion.nivel` del estilo:

| Nivel | Qué toca |
|---|---|
| 1 y 2 | colores, letra, bordes, sombras y fondos |
| 3 | además, el orden y tamaño de las secciones |
| 4 | además, menús, ventanas y botones |
| 5 | rehacer la portada; el resto, con la versión sobria (`version_ligera`) |

   Si pide dos estilos, uno manda en la estructura (nivel 3 o más) y el otro en la piel.

**4. Traduce, no pegues.** `estilos/ID.css` espera las clases de `base.css`. Usa sus variables y su receta sobre las clases que la web ya tiene. Si los colores están repartidos, júntalos primero en variables sin que se note ningún cambio.
   Para la letra, copia de `BASE/fuentes/` el `.woff2`, su `.css` y su licencia (`licencias/ID-OFL.txt`).
   Al reordenar cajas, no uses `display:contents` en un elemento con `id`: rompe los enlaces del menú.

**5. Prueba en una sola página**, la principal, con el estilo en un archivo aparte que solo ella cargue. Enseña capturas de antes y después, a 390 y 1366 px, y espera el visto bueno. Después, el resto.
   Mientras tanto la web está a medias: dile qué páginas siguen con el diseño viejo antes de que la muestre.

**6. Comprueba que no se perdió nada:** `python3 BASE/comprobar.py ORIGINAL NUEVA`. Cada aviso se arregla o se explica.

## Elegir

| Necesita | Empieza por |
|---|---|
| Que confíen (salud, legal, finanzas) | `flat-2`, `suizo`, `editorial`, `minimalismo` |
| Trabajar horas (panel, gestión) | `denso-datos`, `material`; plantillas `panel-lateral`, `panel-datos` |
| Contar un producto con varias funciones | `bento`, `dark-tech`, `aurora` |
| Oficio, comida, naturaleza | `organico`, `papel`, `risografia`, `grano-analogico` |
| Que lo recuerden | `neobrutalismo`, `memphis`, `bauhaus`, `producto-jugueton` |
| Contar una historia bajando | `narrativa-scroll`, `hilo-conductor`; plantilla `landing-scroll` |

Es un punto de partida: la ficha de cada uno dice cuándo evitarlo. Para verlos todos, `BASE/probador.html`.

- **Letra:** cada ficha trae `tipografias` sugeridas, ya incluidas. Para otra, `python3 BASE/fuentes.py añadir "Nombre" --pesos 400..700` la descarga; pide permiso antes.
- **Referencias:** `referencias.json` separa lo reutilizable (con licencia) de `webs_para_mirar`, que solo inspiran: no se copia su código, marca ni imágenes.

## Revisar antes de entregar

- A 390 y 1366 px: nada se sale, nada se tapa, ninguna palabra partida.
- Texto legible (4,5:1), también sobre fotos y degradados, que se miran a ojo.
- Con teclado: menú, ventanas y formularios; el foco se ve.
- Cada botón hace algo, o consta en la lista de pendientes. Los formularios de las plantillas validan pero **no envían**: dilo.
- Consola sin errores.

Cierra con qué quedó hecho, qué falta por su parte y dónde está. Di solo lo que comprobaste.

## Errores frecuentes

| Se siente así | En realidad |
|---|---|
| «Con lo que dijo ya puedo hacer una versión» | Es tu gusto, no el suyo. Pregunta o enseña tres. |
| «Crema, marrón y serifa le van al oficio» | Es la salida de siempre. Que una de las tres opciones rompa con eso. |
| «Es solo CSS, lo cambio en su sitio» | Sus clientes lo están usando. Copia primero. |
| «Quiere mostrarla hoy, hago todas las páginas» | Una página aprobada hoy vale más que cinco por rehacer. |
| «Neobrutalismo pide colores nuevos» | Pide bordes y sombras. El color de su marca se queda. |
