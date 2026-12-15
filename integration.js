/* 上午篇的课堂结束后进入搭档的完整下半篇。 */
(()=>{
 const oldGo=goToSlide;
 goToSlide=function(n){
  if(n>=6){
   location.href='part2/index.html?sound='+ (soundOn?'on':'off');
   return;
  }
  oldGo(n);
 };
 const route=new URLSearchParams(location.search).get('scene');
 const chapters={lunch:'',home:'bus',sleep:'night',end:'epilogue',final:'epilogue'};
 if(Object.hasOwn(chapters,route)){
  location.replace('part2/index.html'+(chapters[route]?'?preview='+chapters[route]:''));
 }
 // 原动作与录制翻书声继续复用，箭头不是另一套翻页逻辑。
 const turn=slides[5].querySelector('.book-turn'),surface=slides[5].querySelector('.book-surface');
 turn.innerHTML='<svg viewBox="0 0 220 110" aria-hidden="true"><path class="book-guide-halo" d="M205 85C165 99 141 77 111 56S62 27 20 39"/><path class="book-guide-line" d="M205 85C165 99 141 77 111 56S62 27 20 39"/><path class="book-guide-halo" d="m35 24-16 15 22 8"/><path class="book-guide-head" d="m35 24-16 15 22 8"/></svg><span>沿着箭头，向左翻页</span>';
 turn.setAttribute('aria-label','沿箭头向左翻页，也可以轻点箭头');
 let start=null,dragging=false,blockClick=false;
 turn.addEventListener('pointerdown',e=>{if(turn.disabled)return;start={x:e.clientX,y:e.clientY,id:e.pointerId};dragging=false;turn.setPointerCapture?.(e.pointerId);});
 turn.addEventListener('pointermove',e=>{if(!start)return;const dx=start.x-e.clientX;if(Math.abs(dx)>8)dragging=true;if(dragging){surface.classList.add('is-dragging');surface.style.setProperty('--book-drag',(-Math.min(145,Math.max(0,dx)*1.4))+'deg');}});
 function end(e,cancelled=false){if(!start)return;const dx=start.x-e.clientX,dy=Math.abs(e.clientY-start.y);start=null;surface.classList.remove('is-dragging');surface.style.removeProperty('--book-drag');if(!dragging)return;blockClick=true;setTimeout(()=>blockClick=false,350);if(!cancelled&&dx>35&&dx>dy){blockClick=false;turn.click();blockClick=true;}e.preventDefault();dragging=false;}
 turn.addEventListener('pointerup',e=>end(e));turn.addEventListener('pointercancel',e=>end(e,true));turn.addEventListener('click',e=>{if(blockClick){e.preventDefault();e.stopImmediatePropagation();}},true);
})();
