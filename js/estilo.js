/* Cambia el estilo sin tocar la plantilla: ?estilo=bento o un mensaje del probador. */
(function(){
  var link=document.getElementById('estilo'),raiz=document.documentElement;
  raiz.classList.add('js');
  if(window.CSS&&CSS.supports('backdrop-filter','blur(1px)')&&/Chrome\//.test(navigator.userAgent))raiz.classList.add('chromium');
  function pon(id){if(!link||!/^[a-z0-9-]+$/.test(id||''))return;link.href='../estilos/'+id+'.css';raiz.dataset.estilo=id;}
  link&&link.addEventListener('load',function(){dispatchEvent(new Event('resize'));});
  pon(new URLSearchParams(location.search).get('estilo'));
  addEventListener('message',function(e){if(e.source===parent&&e.data&&e.data.estilo)pon(e.data.estilo);});
})();
