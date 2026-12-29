// Prueba todas las plantillas con todos los estilos: contraste, desborde, ventanas, errores y comportamiento.
// PLAYWRIGHT=/ruta/node_modules/playwright-core node pruebas/probar.mjs [estilo]
import {createRequire} from 'module'; import {fileURLToPath,pathToFileURL} from 'url'; import {readFileSync} from 'fs'; import path from 'path';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT||'playwright-core');
const raiz=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'), base=pathToFileURL(raiz).href+'/', lee=f=>JSON.parse(readFileSync(path.join(raiz,f)));
const P=lee('plantillas.json').plantillas.map(x=>x.id), E=process.argv[2]?[process.argv[2]]:['en-blanco',...lee('estilos.json').estilos.map(x=>x.id)];
const b=await chromium.launch({channel:process.env.CANAL}); const out=[];
const audit=()=>{
  const C=s=>{let m=s.match(/rgba?\(([^)]+)\)/);if(m){const a=m[1].split(/[, \/]+/).map(Number);return[a[0],a[1],a[2],a[3]??1]}m=s.match(/color\(srgb ([^)]+)\)/);if(m){const a=m[1].split(/[ \/]+/).map(Number);return[a[0]*255,a[1]*255,a[2]*255,a[3]??1]}return null};
  const L=c=>{const f=c.slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]};
  const mal={},w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
  while(n=w.nextNode()){if(!n.nodeValue.trim())continue;const e=n.parentElement;if(!e||e.closest('script,style,.oculto,.saltar,[disabled],[data-palabras],option,.p3'))continue;const s=getComputedStyle(e);if(!e.getClientRects().length||s.visibility==='hidden')continue;
    let bg=[255,255,255],st=[],img=false;for(let x=e;x;x=x.parentElement){const y=getComputedStyle(x),q=C(y.backgroundColor);if(y.backgroundImage!=='none')img=true;if(q&&q[3]>0)st.push(q);if(q&&q[3]===1||img)break}if(img)continue; // sobre degradado: revisar a la vista
    for(const q of st.reverse())bg=[0,1,2].map(i=>q[i]*q[3]+bg[i]*(1-q[3]));const f=C(s.color);if(!f)continue;const a=L(f),d=L(bg),r=(Math.max(a,d)+.05)/(Math.min(a,d)+.05),z=parseFloat(s.fontSize);
    if(r<((z>=24||z>=18.6&&+s.fontWeight>=700)?3:4.5)-.05){const k=String(e.className||e.tagName);mal[k]=Math.min(mal[k]||99,+r.toFixed(2))}}
  const cw=document.documentElement.clientWidth,ox=document.documentElement.scrollWidth-cw;
  const quien=ox>1?[...document.body.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>cw+1&&!e.closest('.tabla-marco,.tira,.marquesina,.lado nav')).slice(-2).map(e=>e.tagName+'.'+e.className).join('|'):'';
  return{mal,ox,quien}};
const fin=()=>document.getAnimations().forEach(a=>{try{a.finish()}catch{}});
const J=P.flatMap(p=>E.map(e=>[p,e]));let i=0;
await Promise.all(Array.from({length:6},async()=>{const c=await b.newContext({reducedMotion:'reduce'}),g=await c.newPage();await g.addInitScript(()=>{const h=new CSSStyleSheet();h.replaceSync('*,*::before,*::after{transition:none!important}');document.adoptedStyleSheets=[h]});let err=[];g.on('pageerror',x=>err.push(String(x).slice(0,90)));g.on('requestfailed',r=>err.push('falta '+r.url().slice(-50)));
  while(i<J.length){const[p,e]=J[i++];const r=[];await g.setViewportSize({width:1366,height:850});await g.goto('about:blank');err=[];await g.goto(base+`plantillas/${p}.html?estilo=${e}`);await g.evaluate(()=>document.fonts.ready);await g.waitForTimeout(150);await g.evaluate(fin);
    const A=await g.evaluate(audit);await g.setViewportSize({width:390,height:844});await g.waitForTimeout(80);await g.evaluate(fin);const B=await g.evaluate(audit);
    const d=await g.evaluate(()=>[...document.querySelectorAll('dialog')].map(d=>{d.showModal();document.getAnimations().forEach(a=>{try{a.finish()}catch{}});const r=d.getBoundingClientRect(),o=r.left<-1||r.right>innerWidth+1||d.scrollWidth>d.clientWidth+1;d.close();return o?d.id:''}).filter(Boolean));
    if(Object.keys(A.mal).length)r.push('contraste '+JSON.stringify(A.mal));if(A.ox>1)r.push(`desborda pc ${A.ox} ${A.quien}`);if(B.ox>1)r.push(`desborda movil ${B.ox} ${B.quien}`);if(d.length)r.push('ventana ancha '+d);if(err.length)r.push([...new Set(err)].join(';'));if(r.length)out.push(`${p} + ${e}: ${r.join(' · ')}`)}
  await c.close()}));
const c=await b.newContext({viewport:{width:1366,height:850}}),q=await c.newPage(),T={},go=p=>q.goto(base+`plantillas/${p}.html?estilo=${E[0]}`);q.setDefaultTimeout(6000);
const t=async(n,f)=>{try{T[n]=await f()}catch(x){T[n]='FALLA '+String(x).slice(0,120)}};
await t('escape devuelve el foco',async()=>{await go('modales');await q.click('[data-abre=d-borrar]');await q.keyboard.press('Escape');return q.evaluate(()=>!document.querySelector('#d-borrar').open&&document.activeElement.dataset.abre==='d-borrar')});
await t('formulario muestra error',async()=>{await q.click('[data-abre=d-form]');await q.click('#d-form .boton--principal');return q.locator('#d-form .fallo').isVisible()});
await t('carrito suma',async()=>{await go('landing-producto');await q.click('#agregar');return await q.textContent('#cuenta')==='1'});
await t('buscar filtra',async()=>{await go('panel-datos');await q.fill('#busca','tres');const n=await q.locator('#tabla tbody tr:visible').count();await q.fill('#busca','zzz');return n===1&&await q.locator('#sin').isVisible()});
await t('lateral: sección abre y página cambia',async()=>{await go('panel-lateral');await q.click('.lado button:has-text("Sección dos")');await q.click('[href="#dos-2"]');await q.waitForTimeout(100);return await q.textContent('#titulo')==='Página 2'&&await q.textContent('#apoyo')==='Sección dos'});
await t('lateral: se encoge a iconos y vuelve',async()=>{await q.click('.lado [data-menu]');await q.waitForTimeout(400);const w=(await q.locator('.lado').boundingBox()).width;await q.click('.lado button[title="Sección tres"]');await q.waitForTimeout(400);return w===72&&(await q.locator('.lado').boundingBox()).width===260&&await q.locator('#g-d').isVisible()});
await t('lateral: cambia el bloque',async()=>{await q.click('[value=tarjetas]');return await q.locator('[data-bloque=tarjetas]').isVisible()&&await q.locator('[data-bloque=lista]').isHidden()});
await t('lateral: cajón móvil',async()=>{await q.setViewportSize({width:390,height:844});await go('modales');await go('panel-lateral');const a=await q.locator('.lado').isHidden();await q.click('#barra-movil button');const v=await q.evaluate(()=>document.activeElement.closest('.lado')!==null);await q.keyboard.press('Escape');await q.waitForTimeout(400);const r=a&&v&&await q.locator('.lado').isHidden();await q.setViewportSize({width:1366,height:850});return r});
await t('ventana se arrastra',async()=>{await go('escritorio-ventanas');const f=()=>q.locator('#v1 header').boundingBox(),h=await f();await q.mouse.move(h.x+60,h.y+12);await q.mouse.down();await q.mouse.move(h.x+160,h.y+72,{steps:4});await q.mouse.up();const k=await f();return Math.abs(k.x-h.x-100)<2&&Math.abs(k.y-h.y-60)<2});
await t('mostrar contraseña',async()=>{await go('login-centrado');await q.click('[data-ver-clave]');return await q.getAttribute('#clave','type')==='text'});
await t('viajero (x,y,ancho,alto)',async()=>{await go('landing-scroll');const v=[];for(const y of[0,600,1100,1500]){await q.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await q.waitForTimeout(500);v.push(await q.locator('.viajero').evaluate(e=>{const r=e.getBoundingClientRect();return[r.x,r.y,r.width,r.height].map(Math.round).join()}))}return v});
await t('escena avanza y tiene lista',async()=>{await go('escena-3d');await q.evaluate(()=>scrollTo({top:innerHeight*4,behavior:'instant'}));await q.waitForTimeout(1500);const x=await q.textContent('#m-titulo');await q.click('[value=lista]');return x==='Proyecto cinco'&&await q.locator('#lista').isVisible()});
await b.close();console.log(T);console.log(`${J.length} combinaciones, ${out.length} con avisos\n`+out.sort().join('\n'));process.exit(out.length||Object.values(T).some(v=>v===false||String(v).startsWith('FALLA'))?1:0);
