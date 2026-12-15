const helpCardOverlay=document.createElement('div');
helpCardOverlay.className='help-card-overlay';
helpCardOverlay.id='helpCardOverlay';
helpCardOverlay.hidden=true;
helpCardOverlay.setAttribute('role','dialog');
helpCardOverlay.setAttribute('aria-modal','true');
helpCardOverlay.setAttribute('aria-label','帮帮卡');
helpCardOverlay.innerHTML=`<div class="help-card-frame">
 <button class="help-card-close" id="helpCardClose" aria-label="关闭帮帮卡">×</button>
 <div class="help-card" id="helpCard" role="button" tabindex="0" aria-label="帮帮卡正面，点击翻转">
  <section class="card-face card-front" aria-label="帮帮卡正面">
   <span class="card-tag">帮帮卡</span>
   <h2>他是真的挑食吗？</h2>
   <img class="card-illustration" src="assets/card-meal-original.png" alt="三格餐盘里是米饭、带汁的菜和青菜">
   <div class="card-flip-hint">轻点翻面</div>
  </section>
  <section class="card-face card-back" aria-label="帮帮卡背面">
   <h3>理论解释 · 感觉处理差异</h3>
   <p>食物的味道、气味、质地和外观都可能影响进食。面对不熟悉的菜品，他的摇头和拒食可能是在表达不适与不确定。</p>
   <hr>
   <h3>可以试着这样做</h3>
   <div class="care-steps">
    <div class="care-step care-step-ask"><svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="39" rx="23" ry="15" fill="#fffaf0" stroke="#ae9265" stroke-width="2"/><ellipse cx="32" cy="38" rx="16" ry="9" fill="#dce7cf"/><circle cx="25" cy="37" r="4" fill="#81a787"/><circle cx="37" cy="35" r="4" fill="#df9e69"/><circle cx="32" cy="43" r="3" fill="#eed6a7"/><circle cx="18" cy="19" r="9" fill="none" stroke="#68829a" stroke-width="3"/><path d="m24 25 7 7" stroke="#68829a" stroke-width="3" stroke-linecap="round"/></svg><span>先确认他能接受哪些食物。</span></div>
    <div class="care-step care-step-separate"><svg viewBox="0 0 64 64" aria-hidden="true"><rect x="5" y="14" width="54" height="39" rx="8" fill="#cfdbdb" stroke="#7d9b9e" stroke-width="2"/><path d="M5 33h54M32 14v19" stroke="#7d9b9e" stroke-width="2"/><ellipse cx="20" cy="42" rx="11" ry="6" fill="#fffdf2"/><path d="M37 22q7-5 14 1m-13 5q5-4 14 0" fill="none" stroke="#81ad76" stroke-width="5" stroke-linecap="round"/><circle cx="20" cy="24" r="5" fill="#d39d70"/></svg><span>保留一种熟悉食物，并将不同食物分开放置。</span></div>
    <div class="care-step care-step-choice"><svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="10" width="22" height="37" rx="4" fill="#fff9e9" stroke="#c9a37b" stroke-width="2"/><rect x="34" y="10" width="22" height="37" rx="4" fill="#fff9e9" stroke="#c9a37b" stroke-width="2"/><circle cx="19" cy="24" r="5" fill="#83ad8a"/><circle cx="45" cy="24" r="5" fill="#d9ad74"/><path d="M15 37h9m16 0h9M31 54l-6-5m6 5 6-5" fill="none" stroke="#7e91a4" stroke-width="2" stroke-linecap="round"/></svg><span>提供清楚选项，允许少量进食或暂时不吃。</span></div>
   </div>
   <small>个体经验，不代表所有孤独症儿童。</small>
   <div class="card-flip-hint">翻回正面</div>
  </section>
 </div>
</div>`;
stage.appendChild(helpCardOverlay);
const helpCard=document.getElementById('helpCard');
const helpCardClose=document.getElementById('helpCardClose');
let helpCardTimer=null;
const helpCardFront=helpCard.querySelector('.card-front');
const helpCardBack=helpCard.querySelector('.card-back');
const mealCardFrontHtml=helpCardFront.innerHTML;
const mealCardBackHtml=helpCardBack.innerHTML;
const playgroundCardFrontHtml=`
 <span class="card-tag">帮帮卡</span>
 <h2>他真的不想一起玩吗？</h2>
 <img class="card-illustration" src="assets/card-playground-observe.png" alt="操场上，身边的同学正在观察孩子">
 <div class="card-flip-hint">轻点翻面</div>`;
const playgroundCardBackHtml=`
 <h3>理论解释 · 双向共情问题</h3>
 <p>误解并不只来自孤独症儿童“不懂别人”。当双方的表达和理解方式不同时，彼此都可能读错对方的意思。</p>
 <p>摆手可能是在缓解紧张，并不代表他不想和大家一起玩。</p>
 <hr>
 <h3>可以试着这样做</h3>
 <div class="care-steps">
  <div class="care-step care-step-ask"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 13h30a8 8 0 0 1 8 8v13a8 8 0 0 1-8 8H22l-9 8v-8a8 8 0 0 1-5-8V21a8 8 0 0 1 8-8Z" fill="#fffaf0" stroke="#a89370" stroke-width="2"/><path d="M32 23h18a7 7 0 0 1 7 7v12a7 7 0 0 1-7 7h-6l-1 6-7-6h-4" fill="#eef3ef" stroke="#7e9a9d" stroke-width="2"/><path d="M16 25h20M16 31h15m11 7h8" stroke="#7990a3" stroke-width="2" stroke-linecap="round"/></svg><span>先用简单、明确的话询问他的想法。</span></div>
  <div class="care-step care-step-separate"><svg viewBox="0 0 64 64" aria-hidden="true"><rect x="13" y="8" width="38" height="48" rx="7" fill="#f8f4e7" stroke="#8ca9a1" stroke-width="2"/><path d="M18 13h28M18 51h28M21 19c0 9 11 10 11 14 0 4-11 5-11 14m22-28c0 9-11 10-11 14 0 4 11 5 11 14" fill="none" stroke="#9ab3a5" stroke-width="2"/><path d="M26 24h12l-6 7-6-7Zm-4 22h20l-10-9-10 9Z" fill="#d5ae77"/></svg><span>给他充足的理解与回应时间，不催促回答。</span></div>
  <div class="care-step care-step-choice"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="48" cy="47" r="9" fill="#f5d886" stroke="#bb985f" stroke-width="2"/><path d="M43 41q5 5 10 12" stroke="#bb985f" stroke-width="2"/><circle cx="20" cy="18" r="7" fill="#fae7c8" stroke="#8298a4" stroke-width="2"/><path d="M12 49V33a8 8 0 0 1 16 0v16M8 50h26" fill="#dce6ee" stroke="#8298a4" stroke-width="2" stroke-linecap="round"/><path d="M30 27q8 0 11 8" fill="none" stroke="#ac946d" stroke-width="2" stroke-dasharray="3 3"/></svg><span>允许他先观察、暂时不加入，或用自己的方式参与。</span></div>
 </div>
 <small>个体经验，不代表所有孤独症儿童。</small>
 <div class="card-flip-hint">翻回正面</div>`;
const readingCardFrontHtml=`
 <span class="card-tag">帮帮卡</span>
 <h2>他为什么总待在这个角落？</h2>
 <img class="card-illustration" src="assets/reading-book.png" alt="摊开的绘本，画着小鸟和植物">
 <div class="card-flip-hint">轻点翻面</div>`;
const readingCardBackHtml=`
 <h3>理论解释 · 单一焦点</h3>
 <p>有些孤独症儿童会将注意力集中在少数熟悉、感兴趣的事物上。专注于绘本、小鸟或植物，可能帮助他减少信息干扰、恢复精力。</p>
 <p>这不是故意逃避别人，而是他调节注意力和压力的一种方式。</p>
 <hr>
 <h3>可以试着这样做</h3>
 <div class="care-steps">
  <div class="care-step care-step-ask"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 50V17h44v33" fill="none" stroke="#8b9e9d" stroke-width="2.5"/><path d="M14 21h36v23H14z" fill="#f7f0dd" stroke="#b7a17e" stroke-width="2"/><path d="M28 42V31h15v11M21 50h26" fill="none" stroke="#8b9e9d" stroke-width="2.5"/><path d="M21 27h5" stroke="#d3ad72" stroke-width="3" stroke-linecap="round"/></svg><span>尊重他需要安静和独处的时间。</span></div>
  <div class="care-step care-step-separate"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 20q12-5 18 2 6-7 18-2v28q-12-5-18 2-6-7-18-2V20Z" fill="#fff8e8" stroke="#879da2" stroke-width="2.5"/><path d="M32 22v28M19 29h8m10 0h8" stroke="#b5a177" stroke-width="2" stroke-linecap="round"/><path d="m8 42 7 7" stroke="#d1a375" stroke-width="4" stroke-linecap="round"/></svg><span>不突然打断、拉走或收走他喜欢的物品。</span></div>
  <div class="care-step care-step-choice"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="33" r="21" fill="#fffaf0" stroke="#8ba3aa" stroke-width="2.5"/><path d="M32 18v16l11 6" fill="none" stroke="#b9a06e" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="33" r="2.5" fill="#b9a06e"/></svg><span>需要转换活动时，提前用清楚的方式提醒。</span></div>
  <div class="care-step care-step-interest"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M7 29q12-5 25 2 13-7 25-2v25q-13-5-25 2-12-7-25-2V29Z" fill="#fffaf0" stroke="#879ca5" stroke-width="2.5"/><path d="M32 31v25M15 37h10m14 0h10" stroke="#b9a06e" stroke-width="2" stroke-linecap="round"/><path d="M20 8h28a7 7 0 0 1 7 7v8H36l-7 6v-6h-9a7 7 0 0 1-7-7v-1a7 7 0 0 1 7-7Z" fill="#f8f1df" stroke="#8da8a0" stroke-width="2"/></svg><span>可以从他的兴趣出发，慢慢建立交流。</span></div>
 </div>
 <small>个体经验，不代表所有孤独症儿童。</small>
 <div class="card-flip-hint">翻回正面</div>`;
const nightCardFrontHtml=`
 <span class="card-tag">帮帮卡</span>
 <h2>他为什么明明有话，却说不出来？</h2>
 <img class="card-illustration" src="assets/card-night-words.png" alt="孩子坐在床上，试着整理想说的话">
 <div class="card-flip-hint">轻点翻面</div>`;
const nightCardBackHtml=`
 <h3>理论解释 · 内感受与述情困难</h3>
 <p>有些孤独症儿童能够感受到强烈的情绪，却需要更多时间辨认、整理并用语言表达。</p>
 <p>一时说不出来，不代表他没有感受、不愿沟通或没有听见。</p>
 <hr>
 <h3>可以试着这样做</h3>
 <div class="care-steps">
  <div class="care-step care-step-ask"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="22" fill="#fffaf0" stroke="#8ba3aa" stroke-width="2.5"/><path d="M32 17v17l10 7" fill="none" stroke="#b9a06e" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="32" r="2.5" fill="#b9a06e"/></svg><span>给他足够的整理和回应时间。</span></div>
  <div class="care-step care-step-separate"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 14h39a8 8 0 0 1 8 8v21a8 8 0 0 1-8 8H28l-12 8v-8a8 8 0 0 1-6-8V22a8 8 0 0 1 8-8Z" fill="#fffaf0" stroke="#879da2" stroke-width="2.5"/><path d="M20 27h25M20 35h17" stroke="#b9a06e" stroke-width="2.5" stroke-linecap="round"/></svg><span>一次只问一个简单、清楚的问题。</span></div>
  <div class="care-step care-step-choice"><svg viewBox="0 0 64 64" aria-hidden="true"><rect x="7" y="13" width="27" height="34" rx="4" fill="#fff8e8" stroke="#879ca5" stroke-width="2"/><path d="M13 22h14M13 29h10" stroke="#b9a06e" stroke-width="2" stroke-linecap="round"/><rect x="31" y="22" width="26" height="30" rx="4" fill="#f4f5ef" stroke="#879ca5" stroke-width="2"/><circle cx="43" cy="32" r="5" fill="#e6c88d"/><path d="m35 46 8-8 6 5 4-4" fill="none" stroke="#8da88c" stroke-width="2"/></svg><span>可以提供词卡、图片或明确选项。</span></div>
  <div class="care-step care-step-interest"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 13h35v37H10z" fill="#fffaf0" stroke="#879ca5" stroke-width="2"/><path d="m17 40 20-20 5 5-20 20-7 2 2-7Z" fill="#e6c88d" stroke="#a88a6d" stroke-width="2"/><path d="M46 32q10-5 12 2v11q-4 7-14 4" fill="none" stroke="#8da88c" stroke-width="2.5" stroke-linecap="round"/></svg><span>接受画画、书写、手势和稍后再说。</span></div>
 </div>
 <small>个体经验，不代表所有孤独症儿童。</small>
 <div class="card-flip-hint">翻回正面</div>`;
let helpCardMode='meal',helpCardFlipping=false,helpCardFlipTimer=null,helpCardCloseTimer=null;
function setHelpCardMode(mode){
 if(mode===helpCardMode)return;
 helpCardMode=mode;
 helpCardFront.innerHTML=mode==='playground'?playgroundCardFrontHtml:mode==='reading'?readingCardFrontHtml:mode==='night'?nightCardFrontHtml:mealCardFrontHtml;
 helpCardBack.innerHTML=mode==='playground'?playgroundCardBackHtml:mode==='reading'?readingCardBackHtml:mode==='night'?nightCardBackHtml:mealCardBackHtml;
}
let pendingHelpCard=false;
async function showHelpCard(mode='meal'){
 if(pendingHelpCard||!helpCardOverlay.hidden)return;
 const sourcePage=current;
 const sourceQuiz=pages[current].querySelector('.quiz:not([hidden]),.pg-peer-quiz');
 if(sourceQuiz&&getComputedStyle(sourceQuiz).visibility==='visible'&&Number(getComputedStyle(sourceQuiz).opacity)>0){
  pendingHelpCard=true;
  const motion=sourceQuiz.animate([{opacity:getComputedStyle(sourceQuiz).opacity},{opacity:0}],{
   duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:120,
   easing:'ease-out',fill:'forwards'
  });
  await motion.finished.catch(()=>{});
  pendingHelpCard=false;
  if(current!==sourcePage){motion.cancel();return;}
  sourceQuiz.classList.add('help-card-source-quiz');
  motion.cancel();
 }
 clearTimeout(helpCardCloseTimer);setHelpCardMode(mode);
 helpCardOverlay.classList.toggle('playground-mode',mode==='playground'||mode==='reading'||mode==='night');
 helpCardOverlay.classList.toggle('reading-mode',mode==='reading'||mode==='night');
 helpCardOverlay.classList.toggle('night-mode',mode==='night');
 helpCardOverlay.classList.remove('closing');
 helpCard.classList.remove('flipped');helpCardFlipping=false;
 helpCard.setAttribute('aria-label','帮帮卡正面，点击翻转');
 helpCardOverlay.hidden=false;helpCard.focus({preventScroll:true});
}
function forceHideHelpCard(){
 clearTimeout(helpCardCloseTimer);clearTimeout(helpCardFlipTimer);helpCardFlipping=false;
 helpCardOverlay.hidden=true;document.querySelectorAll('.help-card-source-quiz').forEach(source=>{if(source.id!=='quiz'||!helpCardCollected)source.classList.remove('help-card-source-quiz')});helpCardOverlay.classList.remove('closing');helpCard.classList.remove('flipped');
}
function closeHelpCard(){
 if(helpCardOverlay.hidden)return;
 if(helpCardMode==='meal'&&current===4&&quizSolved&&!helpCardCollected){collectHelpCard();return}
 if(helpCardMode==='playground'&&current===10&&window.playgroundPeer?.solved&&!document.querySelector('.pg-peer-pov-page').classList.contains('quiz-collected')){collectPlaygroundHelpCard();return}
 if(helpCardMode==='night'&&current===14){
  helpCardOverlay.classList.add('closing');
  helpCardCloseTimer=setTimeout(()=>{forceHideHelpCard();window.nightBedroom?.onCardClosed?.()},280);
  return;
 }
 if(helpCardMode==='reading'&&current===12){
  helpCardOverlay.classList.add('closing');
  helpCardCloseTimer=setTimeout(()=>{forceHideHelpCard();window.readingCorner?.onCardClosed?.()},280);
  return;
 }
 forceHideHelpCard();
}
function flipHelpCard(event){
 if(helpCardFlipping||helpCardOverlay.hidden)return;
 if(helpCard.classList.contains('flipped')&&event?.type!=='keydown'&&!(event?.target instanceof Element&&event.target.closest('.card-back .card-flip-hint')))return;
 if(helpCardMode==='playground'&&helpCard.classList.contains('flipped')&&event?.target instanceof Element&&event.target.closest('h3,p,small,.care-step'))return;
 helpCardFlipping=true;helpCard.classList.toggle('flipped');
 helpCard.setAttribute('aria-label',helpCard.classList.contains('flipped')?'帮帮卡背面，点击翻回正面':'帮帮卡正面，点击翻转');
 clearTimeout(helpCardFlipTimer);helpCardFlipTimer=setTimeout(()=>helpCardFlipping=false,helpCardMode==='playground'?710:810);
}
helpCard.addEventListener('click',flipHelpCard);
helpCard.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();flipHelpCard()}});
helpCardClose.addEventListener('click',event=>{event.stopPropagation();closeHelpCard()});
['pointerdown','pointermove','pointerup','pointercancel','wheel'].forEach(type=>helpCardOverlay.addEventListener(type,event=>{event.stopPropagation()}));
document.addEventListener('keydown',event=>{if(helpCardMode==='night'&&!helpCardOverlay.hidden&&['ArrowDown','ArrowUp','PageDown','PageUp'].includes(event.key)){event.preventDefault();event.stopImmediatePropagation()}},true);
document.querySelector('[data-choice="C"]').addEventListener('click',()=>{clearTimeout(helpCardTimer);helpCardTimer=setTimeout(()=>{if(current===4&&quizSolved)showHelpCard('meal')},900)});
new MutationObserver(()=>{
 const allowed=helpCardMode==='night'?stage.dataset.current==='14':helpCardMode==='reading'?stage.dataset.current==='12':helpCardMode==='playground'?stage.dataset.current==='10':stage.dataset.current==='4';
 if(!allowed){clearTimeout(helpCardTimer);forceHideHelpCard()}
}).observe(stage,{attributes:true,attributeFilter:['data-current']});
