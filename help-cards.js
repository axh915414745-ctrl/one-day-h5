/* 参考下午篇：中央浮起的双面帮帮卡。 */
(()=>{
 const dialog=document.getElementById('reflectionDialog');
 function setSide(back){
  const stack=dialog.querySelector('.help-flip');stack.classList.toggle('is-flipped',back);
  const front=dialog.querySelector('.help-front'),rear=dialog.querySelector('.help-back');
  front.inert=back;rear.inert=!back;front.setAttribute('aria-hidden',String(back));rear.setAttribute('aria-hidden',String(!back));
  (back?rear.querySelector('button'):front).focus({preventScroll:true});
 }
 function open(index,opener){
  if(!window.StoryFlow?.canHelp(index))return;window.StoryFlow.markHelp(index);
  dialog.className='v3-knowledge morning-help';dialog.setAttribute('aria-labelledby','helpTitle');
  dialog.innerHTML=window.HelpCardContent.markup(index);
  dialog.querySelector('.help-front').addEventListener('click',()=>setSide(true));dialog.querySelector('.help-turn-back').addEventListener('click',()=>setSide(false));dialog.querySelector('.help-close').addEventListener('click',()=>dialog.close());
  dialog.onclick=e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();};
  dialog.showModal();dialog.scrollTop=0;dialog.querySelector('.help-front').focus({preventScroll:true});window.SceneAudio?.sync();
 }
 window.HelpCards={open};
})();
