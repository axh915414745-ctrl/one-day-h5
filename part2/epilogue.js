window.PUBLIC_WELFARE_URL ??= 'https://onefoundation.cn/project/oceanheaven/';
const epPage=document.querySelector('.ep-page');
const epScroll=epPage.querySelector('.ep-scroll');
const epWall=epPage.querySelector('.ep-card-wall');
const epMemoryField=epPage.querySelector('.ep-memory-field');
const epWelfare=epPage.querySelector('.ep-welfare-button');
const epNotice=epPage.querySelector('.ep-welfare-notice');
const epReduced=matchMedia('(prefers-reduced-motion: reduce)');
const upperCards=[1,2,3,4,5].map(index=>{
 const template=document.createElement('template');
 template.innerHTML=window.HelpCardContent.markup(index,'../assets/');
 const front=template.content.querySelector('.help-front');
 front.querySelector('.help-badge').classList.add('card-tag');
 const question=front.querySelector('.help-question');
 const heading=document.createElement('h2');
 heading.textContent=question.textContent;
 question.replaceWith(heading);
 front.querySelector('img').className='card-illustration';
 front.querySelector('.help-flip-hint').className='card-flip-hint';
 const back=template.content.querySelector('.help-back');
 back.querySelector('.help-turn-back').className='card-flip-hint ep-return-face';
 return {id:'upper-card-'+String(index).padStart(2,'0'),title:heading.textContent,frontHtml:front.innerHTML,backHtml:back.innerHTML};
});
const lowerCards=[
 {id:'lower-meal',title:'他是真的挑食吗？',frontHtml:mealCardFrontHtml,backHtml:mealCardBackHtml},
 {id:'lower-playground',title:'他真的不想一起玩吗？',frontHtml:playgroundCardFrontHtml,backHtml:playgroundCardBackHtml},
 {id:'lower-reading',title:'他为什么总待在这个角落？',frontHtml:readingCardFrontHtml,backHtml:readingCardBackHtml},
 {id:'lower-night',title:'他为什么明明有话，却说不出来？',frontHtml:nightCardFrontHtml,backHtml:nightCardBackHtml}
];
const allCards=[...upperCards,...lowerCards];
const epMemories=['slide-01-intro.jpg','slide-02-wakeup.jpg','slide-03-outside.jpg','slide-03-outside.jpg','slide-04-class.jpg','slide-05-lunch.jpg','slide-06-break.jpg','slide-07-corner.jpg','slide-09-sleep.jpg'];
const epPositions=[['3%','16vh','-7deg'],['73%','12vh','6deg'],['58%','31vh','-4deg'],['5%','38vh','5deg'],['74%','51vh','-5deg'],['8%','61vh','7deg'],['69%','66vh','-3deg'],['31%','14vh','4deg'],['47%','70vh','-6deg']];
const epModal=document.createElement('div');epModal.className='ep-modal';epModal.hidden=true;epModal.setAttribute('role','dialog');epModal.setAttribute('aria-modal','true');epModal.setAttribute('aria-label','查看帮帮卡');
epModal.innerHTML='<div class="ep-modal-shade"></div><button class="ep-modal-close" type="button" aria-label="关闭帮帮卡">×</button><div class="ep-modal-card"><div class="ep-modal-inner" role="button" tabindex="0" aria-label="翻转帮帮卡"><div class="ep-modal-face ep-modal-front"></div><div class="ep-modal-face ep-modal-back"></div></div></div>';
stage.appendChild(epModal);
const epModalCard=epModal.querySelector('.ep-modal-card'),epInner=epModal.querySelector('.ep-modal-inner'),epFront=epModal.querySelector('.ep-modal-front'),epBack=epModal.querySelector('.ep-modal-back');
let epActive=false,epModalBusy=false,epFlipping=false,epOpenThumb=null,epCurrentCard=null,epPointer=null,epTimers=new Set(),epSound=null;
function epAfter(fn,ms){const id=setTimeout(()=>{epTimers.delete(id);if(epActive)fn()},ms);epTimers.add(id);return id}
function epWait(ms){return new Promise(resolve=>setTimeout(resolve,ms))}
function epStartSound(){try{const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;const ctx=quizAudio??new Context();quizAudio=ctx;ctx.resume().catch(()=>{});const master=ctx.createGain();master.gain.value=.015;master.connect(storyAudioOutput(ctx));const oscillators=[174.6,261.6].map((hz,index)=>{const oscillator=ctx.createOscillator(),gain=ctx.createGain();oscillator.type='sine';oscillator.frequency.value=hz;gain.gain.value=index?.035:.045;oscillator.connect(gain);gain.connect(master);oscillator.start();return oscillator});epSound={ctx,master,oscillators}}catch(error){epSound=null}}
function epSetSound(level){if(!epSound)return;const now=epSound.ctx.currentTime;epSound.master.gain.cancelScheduledValues(now);epSound.master.gain.setTargetAtTime(level,now,.15)}
function epStopSound(){if(!epSound)return;epSound.oscillators.forEach(osc=>{try{osc.stop()}catch(error){}osc.disconnect()});epSound.master.disconnect();epSound=null}
function epSoftTick(hz=420){if(!epSound)return;const {ctx,master}=epSound,osc=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime;osc.type='sine';osc.frequency.value=hz;gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(.025,now+.015);gain.gain.exponentialRampToValueAtTime(.0001,now+.17);osc.connect(gain);gain.connect(master);osc.start(now);osc.stop(now+.19);osc.onended=()=>{osc.disconnect();gain.disconnect()}}
function epCreateWall(){
 epWall.replaceChildren();allCards.forEach((card,index)=>{
  const button=document.createElement('button');button.type='button';button.className='ep-card-thumb';button.dataset.cardId=card.id;button.setAttribute('aria-label',`查看帮帮卡：${card.title}`);
  {const viewport=document.createElement('span'),mini=document.createElement('span');viewport.className='ep-mini-viewport';mini.className='ep-mini-card';mini.innerHTML=card.frontHtml;viewport.appendChild(mini);button.appendChild(viewport)}
  button.addEventListener('click',event=>{event.stopPropagation();if(epPage.classList.contains('wall-ready'))epOpen(card,button)});
  epWall.appendChild(button)
 });
 epSizeMinis();
}
function epSizeMinis(){epWall.querySelectorAll('.ep-card-thumb').forEach(button=>{const mini=button.querySelector('.ep-mini-card');if(mini)mini.style.setProperty('--mini-scale',String(button.clientWidth/360))})}
function epCreateMemories(){epMemoryField.replaceChildren();epMemories.forEach((file,index)=>{const paper=document.createElement('span'),image=document.createElement('img');paper.className='ep-memory';paper.style.setProperty('--x',epPositions[index][0]);paper.style.setProperty('--y',epPositions[index][1]);paper.style.setProperty('--r',epPositions[index][2]);image.src=`assets/${file}`;image.alt='';paper.appendChild(image);epMemoryField.appendChild(paper)})}
function epFlyMemory(paper,index){const reduced=epReduced.matches,start=paper.getBoundingClientRect(),box=epPage.querySelector('.ep-box').getBoundingClientRect(),dx=box.left+box.width/2-(start.left+start.width/2),dy=box.top+box.height*.45-(start.top+start.height/2);const frames=reduced?[{opacity:0},{opacity:.85,offset:.35},{opacity:0}]:[{opacity:0,transform:`rotate(${epPositions[index][2]}) scale(.72)`},{opacity:.85,transform:`rotate(${epPositions[index][2]}) scale(1)`,offset:.2},{opacity:.7,transform:`translate(${dx*.55}px,${dy*.48-30}px) scale(.65)`,offset:.62},{opacity:0,transform:`translate(${dx}px,${dy}px) scale(.16)`}];paper.animate(frames,{duration:reduced?320:780,easing:'cubic-bezier(.22,.61,.36,1)',fill:'forwards'}).finished.then(()=>{paper.style.opacity='0'}).catch(()=>{})}
function epFlyCard(button,index){const reduced=epReduced.matches,box=epPage.querySelector('.ep-box').getBoundingClientRect(),target=button.getBoundingClientRect(),dx=box.left+box.width/2-(target.left+target.width/2),dy=box.top+box.height*.5-(target.top+target.height/2);const angle=[-7,5,-4,6,-3,7,-6,4,0][index];const frames=reduced?[{opacity:0},{opacity:1}]:[{opacity:0,transform:`translate(${dx}px,${dy}px) scale(.18) rotate(${angle}deg)`},{opacity:1,transform:`translate(${dx*.45}px,${dy*.48-36}px) scale(.72) rotate(${angle*.4}deg)`,offset:.7},{opacity:1,transform:'translate(0,0) scale(1.04) rotate(0deg)',offset:.89},{opacity:1,transform:'translate(0,0) scale(1) rotate(0deg)'}];button.animate(frames,{duration:reduced?260:670,easing:'cubic-bezier(.22,.61,.36,1)',fill:'forwards'}).finished.then(()=>{button.classList.add('landed');button.getAnimations().forEach(a=>a.cancel());epSoftTick(350+index*25)}).catch(()=>{})}
function epEnter(){
 if(epActive)return;epActive=true;epScroll.scrollTop=0;epPage.className='page ep-page';epCreateWall();epCreateMemories();epStartSound();
 epPage.classList.add('box-open');epAfter(()=>epPage.classList.add('box-visible'),450);
 epMemories.forEach((_,index)=>epAfter(()=>epFlyMemory(epMemoryField.children[index],index),1250+index*190));
 epAfter(()=>epPage.classList.remove('box-open'),1250+8*190+850);
 epAfter(()=>epPage.classList.add('opening-one'),4100);
 epAfter(()=>epPage.classList.add('opening-two'),4900);
 epAfter(()=>epPage.classList.add('box-shake'),6600);
 epAfter(()=>epPage.classList.add('box-open'),6970);
 epAfter(()=>{epPage.classList.add('wall-placing');epSizeMinis()},7650);
 allCards.forEach((_,index)=>epAfter(()=>epFlyCard(epWall.children[index],index),8550+index*220));
 epAfter(()=>{epPage.classList.add('wall-ready');epSizeMinis()},8550+8*220+720);
}
function epLeave(){epActive=false;epTimers.forEach(clearTimeout);epTimers.clear();epStopSound();epModal.hidden=true;epModal.classList.remove('visible','flipped');epModalBusy=false;epOpenThumb=null;epCurrentCard=null}
function epOriginTransform(button){const from=button.getBoundingClientRect(),to=epModalCard.getBoundingClientRect();return `translate(${from.left+from.width/2-to.left-to.width/2}px,${from.top+from.height/2-to.top-to.height/2}px) scale(${from.width/to.width},${from.height/to.height})`}
async function epOpen(card,button){
 if(epModalBusy||!epModal.hidden)return;epModalBusy=true;epOpenThumb=button;epCurrentCard=card;epPage.classList.add('modal-open');epModal.classList.remove('flipped');epFront.className='ep-modal-face ep-modal-front';epBack.className='ep-modal-face ep-modal-back';
 {epFront.classList.add('card-face','card-front');epBack.classList.add('card-face','card-back');epFront.innerHTML=card.frontHtml;epBack.innerHTML=card.backHtml;epBack.scrollTop=0}
 epModal.setAttribute('aria-label',`帮帮卡：${card.title}`);epModal.hidden=false;epModal.classList.add('visible');epSetSound(.012);button.classList.add('viewed');
 const origin=epOriginTransform(button);const motion=epModalCard.animate([{transform:origin,opacity:1},{transform:'none',opacity:1}],{duration:epReduced.matches?100:480,easing:'cubic-bezier(.22,.61,.36,1)',fill:'both'});await motion.finished.catch(()=>{});motion.cancel();epModalBusy=false;epInner.focus({preventScroll:true});
}
function epFlip(){if(epModalBusy||epFlipping||epModal.hidden)return;epFlipping=true;epModal.classList.toggle('flipped');epSoftTick(330);setTimeout(()=>epFlipping=false,epReduced.matches?150:720)}
async function epClose(){
 if(epModalBusy||epModal.hidden)return;epModalBusy=true;epModal.classList.remove('flipped');epSetSound(.015);
 const origin=epOriginTransform(epOpenThumb);epModal.classList.remove('visible');const motion=epModalCard.animate([{transform:'none',opacity:1},{transform:origin,opacity:1}],{duration:epReduced.matches?100:450,easing:'cubic-bezier(.22,.61,.36,1)',fill:'both'});await motion.finished.catch(()=>{});motion.cancel();epModal.hidden=true;epPage.classList.remove('modal-open');epOpenThumb.focus({preventScroll:true});epOpenThumb=null;epCurrentCard=null;epModalBusy=false;
}
epModal.querySelector('.ep-modal-close').addEventListener('click',event=>{event.stopPropagation();epClose()});
epInner.addEventListener('pointerdown',event=>{event.stopPropagation();epPointer={x:event.clientX,y:event.clientY}});
epInner.addEventListener('pointerup',event=>{event.stopPropagation();if(event.target.closest('a,summary')){epPointer=null;return}if(!epPointer)return;const moved=Math.hypot(event.clientX-epPointer.x,event.clientY-epPointer.y);epPointer=null;if(moved>9)return;if(epModal.classList.contains('flipped')){if(event.target.closest('.card-flip-hint'))epFlip()}else epFlip()});
epInner.addEventListener('pointercancel',()=>epPointer=null);
epInner.addEventListener('keydown',event=>{if(event.target===epInner&&(event.key==='Enter'||event.key===' ')){event.preventDefault();event.stopPropagation();epFlip()}});
for(const type of ['pointerdown','pointermove','pointerup','pointercancel','wheel','click'])epPage.addEventListener(type,event=>event.stopPropagation());
for(const type of ['pointerdown','pointermove','pointerup','pointercancel','wheel','click'])epModal.addEventListener(type,event=>event.stopPropagation());
document.addEventListener('keydown',event=>{if(stage.dataset.current!=='15')return;if(['ArrowDown','ArrowUp','PageDown','PageUp'].includes(event.key)){event.preventDefault();event.stopImmediatePropagation();(epModal.hidden?epScroll:epBack).scrollBy({top:['ArrowDown','PageDown'].includes(event.key)?260:-260,behavior:'smooth'})}},true);
epWelfare.addEventListener('click',event=>{event.stopPropagation();const url=String(window.PUBLIC_WELFARE_URL||'').trim();let parsed;try{parsed=new URL(url)}catch(error){}if(!parsed||!['http:','https:'].includes(parsed.protocol)){epNotice.textContent='公益网站链接将在正式发布前补充。';return}epNotice.textContent='';const link=document.createElement('a');link.href=parsed.href;link.target='_blank';link.rel='noopener noreferrer';link.click()});
new MutationObserver(()=>{if(stage.dataset.current==='15'){if(!epActive)epEnter()}else if(epActive)epLeave()}).observe(stage,{attributes:true,attributeFilter:['data-current']});
addEventListener('resize',()=>{if(epActive)epSizeMinis()});
window.epilogue={upperCards,lowerCards,allCards,get ready(){return epPage.classList.contains('wall-ready')},get active(){return epActive}};
if(new URLSearchParams(location.search).get('preview')==='epilogue')requestAnimationFrame(()=>go(15));
