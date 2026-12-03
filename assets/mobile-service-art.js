(()=>{
  'use strict';
  const section=document.querySelector('.expertise');
  if(!section)return;
  const figure=section.querySelector('.expertise-visual');
  const layout=section.querySelector('.expertise-layout');
  const list=section.querySelector('.expertise-list');
  const mobile=matchMedia('(max-width:700px)');
  function place(){
    if(mobile.matches){
      const trigger=section.querySelector('.expertise-trigger[aria-expanded="true"]');
      const panel=trigger&&document.getElementById(trigger.getAttribute('aria-controls'));
      if(panel&&figure.parentElement!==panel)panel.prepend(figure);
    }else if(figure.parentElement!==layout){layout.insertBefore(figure,list)}
  }
  new MutationObserver(place).observe(list,{attributes:true,subtree:true,attributeFilter:['aria-expanded']});
  mobile.addEventListener('change',place);
  place();
})();
