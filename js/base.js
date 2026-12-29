/* Comportamiento de las plantillas. Cada bloque solo actúa si encuentra su atributo. */
(function(){
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var quieto=matchMedia('(prefers-reduced-motion: reduce)').matches,lim=function(v){return Math.min(1,Math.max(0,v))};

  /* Ventanas: data-abre="id" abre; data-cierra cierra. El <dialog> nativo gestiona Escape y el foco. */
  function bloqueo(){document.documentElement.style.overflow=$('dialog:modal')?'hidden':''}
  document.addEventListener('click',function(e){
    var a=e.target.closest('[data-abre]');
    if(a){var d=document.getElementById(a.dataset.abre);if(d&&!d.open){d.showModal();bloqueo()}return}
    var c=e.target.closest('[data-cierra]');if(c){var x=c.closest('dialog');if(x&&x.open)x.close();else{var o=c.closest('[data-descarta]');if(o)o.hidden=true}return}
    var m=e.target.closest('[data-muestra]');if(m){var t=document.getElementById(m.dataset.muestra);if(t)t.hidden=false;return}
    if(e.target.matches&&e.target.matches('dialog')){var r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}
  });
  $$('dialog').forEach(function(d){d.addEventListener('close',bloqueo)});
  $$('.menu-completo a').forEach(function(a){a.addEventListener('click',function(){a.closest('dialog').close()})});

  /* Aviso temporal */
  var tt;function temporal(txt){var t=$('.temporal');if(!t){t=document.createElement('div');t.className='temporal';t.setAttribute('role','status');document.body.appendChild(t)}t.hidden=false;t.textContent=txt;clearTimeout(tt);tt=setTimeout(function(){t.hidden=true},3500)}
  $$('[data-temporal]').forEach(function(b){b.addEventListener('click',function(){temporal(b.dataset.temporal)})});

  /* Formularios de muestra: validan y no envían nada */
  $$('form[data-prueba]').forEach(function(f){f.noValidate=true;f.addEventListener('submit',function(e){
    e.preventDefault();var primero;
    $$('input,select,textarea',f).forEach(function(i){var c=i.closest('.campo'),p=c&&$('.fallo',c);if(!c)return;var ok=i.checkValidity();i.setAttribute('aria-invalid',String(!ok));
      if(p){p.hidden=ok;if(!p.id)p.id='fallo-'+(i.id||Math.random().toString(36).slice(2));if(ok)i.removeAttribute('aria-describedby');else i.setAttribute('aria-describedby',p.id)}if(!ok&&!primero)primero=i});
    if(primero){primero.focus();return}
    temporal('Formulario válido. Conecta aquí el envío.');
  })});
  $$('[data-ver-clave]').forEach(function(b){b.addEventListener('click',function(){var i=document.getElementById(b.dataset.verClave),v=i.type==='password';i.type=v?'text':'password';b.setAttribute('aria-pressed',v);b.textContent=v?'Ocultar':'Mostrar'})});

  /* Grupos de una sola opción activa */
  $$('[data-grupo]').forEach(function(g){g.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;$$('button',g).forEach(function(x){x.setAttribute('aria-pressed',x===b)});document.dispatchEvent(new CustomEvent('grupo',{detail:{grupo:g.dataset.grupo,valor:b.value}}))})});

  /* Entrada al aparecer */
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('dentro');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});$$('[data-entra]').forEach(function(x){io.observe(x)})}else $$('[data-entra]').forEach(function(x){x.classList.add('dentro')});

  /* Texto por palabras */
  $$('[data-palabras]').forEach(function(p){p.innerHTML=p.textContent.trim().split(/\s+/).map(function(w){var s=document.createElement('span');s.textContent=w;return s.outerHTML}).join(' ')});

  /* Scroll: un solo bucle para todos los mecanismos */
  var tiras=$$('[data-tira]'),pasos=$$('[data-pasos]'),frases=$$('[data-palabras]'),viajero=$('[data-viajero]'),paradas=$$('[data-parada]'),pend=0;
  function medir(){tiras.forEach(function(s){var t=$('.tira',s);s.style.height='';t.style.transform='';s._d=0;if(quieto||innerWidth<820){s.classList.remove('fija');return}s.classList.add('fija');s._d=Math.max(0,t.scrollWidth-innerWidth);s.style.height=(innerHeight+s._d)+'px'});pedir()}
  function pintar(){pend=0;var vh=innerHeight;
    tiras.forEach(function(s){if(s._d)$('.tira',s).style.transform='translate3d('+(-lim(-s.getBoundingClientRect().top/s._d)*s._d)+'px,0,0)'});
    frases.forEach(function(p){var r=p.getBoundingClientRect(),k=quieto?1:lim((vh*.85-r.top)/(vh*.35+r.height)),w=p.children,n=Math.ceil(k*w.length);for(var i=0;i<w.length;i++)w[i].classList.toggle('on',i<n)});
    pasos.forEach(function(s){var r=s.getBoundingClientRect(),k=lim(-r.top/Math.max(1,r.height-vh)),l=$$('[data-paso]',s),a=Math.min(l.length-1,Math.floor(k*l.length));s.style.setProperty('--avance',k);l.forEach(function(x,i){x.classList.toggle('activo',i===a)});var c=$('[data-cuenta]',s);if(c)c.textContent=(a+1)+' de '+l.length});
    if(viajero&&paradas.length>1){var o=viajero.offsetParent.getBoundingClientRect(),c=vh/2,R=paradas.map(function(p){return p.getBoundingClientRect()}),i=0;
      while(i<R.length-2&&R[i+1].top+R[i+1].height/2<c)i++;
      var A=R[i],B=R[i+1],ya=A.top+A.height/2,yb=B.top+B.height/2,k=quieto?1:lim((c-ya)/Math.max(1,yb-ya));if(quieto){A=R[R.length-2];B=R[R.length-1]}
      var e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,m=function(a,b){return a+(b-a)*e};
      viajero.style.width=m(A.width,B.width)+'px';viajero.style.height=m(A.height,B.height)+'px';viajero.style.transform='translate3d('+(m(A.left,B.left)-o.left)+'px,'+(m(A.top,B.top)-o.top)+'px,0)';viajero.style.setProperty('--k',i+e)}
  }
  function pedir(){if(!pend)pend=requestAnimationFrame(pintar)}
  if(tiras.length||pasos.length||frases.length||viajero){addEventListener('scroll',pedir,{passive:true});addEventListener('resize',medir);addEventListener('load',medir);if(document.fonts)document.fonts.ready.then(medir);medir()}

  /* Telón de carga: data-telon="id". Cuenta simulada: sustituir por el avance real. */
  $$('[data-telon]').forEach(function(b){b.addEventListener('click',function(){var t=document.getElementById(b.dataset.telon),n=$('b',t),v=0;t.hidden=false;t.classList.remove('fuera');n.textContent='0';var h=setInterval(function(){v=Math.min(100,v+Math.ceil(Math.random()*12));n.textContent=v;if(v===100){clearInterval(h);setTimeout(function(){t.classList.add('fuera');setTimeout(function(){t.hidden=true;b.focus()},quieto?0:750)},250)}},90)})});

  /* Filtro SVG que usa el estilo liquid-glass en Chromium */
  if(document.documentElement.classList.contains('chromium'))document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="lente"><feTurbulence type="fractalNoise" baseFrequency=".008" numOctaves="1" seed="4"/><feGaussianBlur stdDeviation="3"/><feDisplacementMap in="SourceGraphic" scale="38" xChannelSelector="R" yChannelSelector="G"/></filter></svg>');
  window.Plantilla={temporal:temporal,quieto:quieto};
})();
