/* 每次轻点只推进一句心声。物件交互与原画面保持独立。 */
(()=>{
 const selector='.slide-text>.dialogue,.v3-subtitle>p,.v3-caption,.v3-enter-cue,.explore-thought,.scene-line,.episode-thought,.outfit-feedback,.class-response,.book-instruction';
 const records=new WeakMap(),helpShown=new Set(),dialog=document.getElementById('reflectionDialog');
 let queue=[],cursor=0,signature='',activeContext='',timer=null,helpTimer=null,generation=0,queued=false;
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 function visible(el){
  if(el.hasAttribute('hidden')||el.parentElement?.closest('[hidden],[aria-hidden="true"]'))return false;
  if(el.getAttribute('aria-hidden')==='true'&&!records.has(el))return false;
  for(let n=el;n&&n!==slides[currentSlide]?.parentElement;n=n.parentElement){const c=getComputedStyle(n);if(c.display==='none'||c.visibility==='hidden')return false;}
  return true;
 }
 function elements(){
  if(currentSlide===0||currentSlide===6)return[];
  return [...slides[currentSlide].querySelectorAll(selector)].filter(el=>visible(el)&&original(el)).sort((a,b)=>Number(a.dataset.storyOrder||10)-Number(b.dataset.storyOrder||10));
 }
 function context(){const s=slides[currentSlide];return[currentSlide,s.classList.contains('is-reversed'),s.classList.contains('v3-is-mother'),!!s.querySelector('.shirt-inspection:not([hidden])'),!!s.querySelector('.book-closeup:not([hidden])')].join('/');}
 function original(el){const r=records.get(el);return r&&el.querySelector(':scope>.story-ink')?r.text:el.textContent.trim();}
 function sentences(text){return(text.match(/[^。！？!?\n]+[。！？!?]?[”」’"]*/gu)||[text]).map(t=>t.trim()).filter(Boolean);}
 function prepare(el,value){
  const a=document.createElement('span');a.className='story-accessible';
  const m=document.createElement('span');m.className='story-measure';m.textContent=value;m.setAttribute('aria-hidden','true');
  const ink=document.createElement('span');ink.className='story-ink';ink.setAttribute('aria-hidden','true');
  el.classList.add('story-line');if(getComputedStyle(el).position==='static')el.style.position='relative';
  el.removeAttribute('aria-label');el.setAttribute('aria-live','off');el.replaceChildren(a,m,ink);el.dataset.storyVisible='false';el.dataset.storyTyping='false';
  const r={text:value,parts:el.hasAttribute('data-continuous')?[value]:sentences(value),ink,accessible:a,done:false};records.set(el,r);return r;
 }
 function narrationDone(){return elements().every(el=>records.get(el)?.done);}
 function complete(index){const s=slides[index];switch(index){
  case 1:return s.dataset.introComplete==='true';
  case 2:return wakeAlarmOff&&s.dataset.motherComplete==='true';
  case 3:return s.dataset.outfitChosen==='true'&&!!s.querySelector('.shirt-inspection')?.hidden;
  case 4:return s.dataset.roadComplete==='true';
  case 5:return s.dataset.teacherComplete==='true';
  default:return false;
 }}
 function ready(index){return index===currentSlide&&complete(index)&&narrationDone();}
 function canHelp(index){return ready(index)&&(index!==2||slides[2].classList.contains('v3-is-mother'));}
 function controls(){
  for(let i=1;i<=5;i++){
   const s=slides[i],next=s.querySelector('.story-next'),help=s.querySelector('.help-trigger');
   if(next){const show=(ready(i)||(i===1&&currentSlide===1&&narrationDone()))&&!dialog.open;if(next.hidden===show)next.hidden=!show;if(next.getAttribute('aria-hidden')!==String(!show))next.setAttribute('aria-hidden',String(!show));}
   // 无反转的序章与穿衣页只保留安静的左下角入口。
   const passive=i===1||i===3;const showHelp=canHelp(i)&&!dialog.open;
   if(help&&help.hidden===showHelp)help.hidden=!showHelp;s.classList.toggle('passive-help',passive);
   s.querySelectorAll('.morning-footer,.v3-footer').forEach(f=>f.inert=false);s.classList.toggle('story-finished',ready(i));
  }
  clearTimeout(helpTimer);helpTimer=null;
  if([2,4,5].includes(currentSlide)&&canHelp(currentSlide)&&!helpShown.has(currentSlide)&&!dialog.open){
   const index=currentSlide,token=generation;helpTimer=setTimeout(()=>{if(token!==generation||!canHelp(index)||dialog.open)return;helpShown.add(index);window.Morning.openKnowledge(index,slides[index].querySelector('.help-trigger'));},650);
  }
 }
 function draw(){
  clearTimeout(timer);timer=null;const token=generation,item=queue[cursor];
  for(const el of elements()){const r=records.get(el);el.dataset.storyVisible='false';el.classList.remove('story-can-advance');el.tabIndex=-1;el.removeAttribute('role');el.removeAttribute('aria-label');if(el.getAttribute('aria-hidden')!=='true')el.setAttribute('aria-hidden','true');if(r)r.accessible.textContent='';}
  if(!item){controls();return;}
  const{el,r,part}=item;r.ink.textContent='';r.accessible.textContent=part;el.dataset.storyVisible='true';el.dataset.storyTyping='true';el.setAttribute('aria-hidden','false');el.setAttribute('aria-label',part);el.setAttribute('role','button');el.tabIndex=0;
  let count=0;
  function tick(){
   if(token!==generation||queue[cursor]!==item)return;
   count=reduced?part.length:Math.min(count+1,part.length);r.ink.textContent=part.slice(0,count);
   if(count<part.length){timer=setTimeout(tick,/[，。！？、；：“”]/.test(part[count-1])?115:45);return;}
   timer=null;finishItem(item);
  }
  controls();timer=setTimeout(tick,reduced?0:70);
 }
 function finishItem(item){
  item.r.ink.textContent=item.part;item.el.dataset.storyTyping='false';
  if(item.last)item.r.done=true;
  const more=cursor<queue.length-1;item.el.classList.toggle('story-can-advance',more);item.el.setAttribute('aria-label',item.part+(more?'，轻点继续下一句':''));
  if(!more){item.el.removeAttribute('role');item.el.removeAttribute('aria-label');item.el.tabIndex=-1;}
  controls();
 }
 function advance(){
  const item=queue[cursor];if(!item||dialog.open)return false;
  if(timer){clearTimeout(timer);timer=null;finishItem(item);return true;}
  if(cursor>=queue.length-1)return false;
  cursor++;draw();return true;
 }
 function synchronize(force=false){
  queued=false;const list=elements(),ctx=context(),values=list.map(original);const sig=JSON.stringify(values);
  if(!force&&ctx===activeContext&&sig===signature&&list.every(el=>records.has(el)&&el.querySelector(':scope>.story-ink'))){controls();return;}
  clearTimeout(timer);clearTimeout(helpTimer);generation++;activeContext=ctx;signature=sig;cursor=0;queue=[];
  list.forEach((el,i)=>{if(!values[i])return;const r=prepare(el,values[i]);r.parts.forEach((part,j)=>queue.push({el,r,part,last:j===r.parts.length-1}));});draw();
 }
 function request(){if(queued)return;queued=true;queueMicrotask(()=>synchronize());}
 [...slides].slice(1,6).forEach(s=>s.querySelectorAll('.morning-footer,.v3-footer').forEach(f=>{if(f.children[0])f.children[0].classList.add('help-trigger');if(f.children[1]){f.children[1].classList.add('story-next');f.children[1].hidden=true;f.children[1].setAttribute('aria-label','轻点继续');}}));
 const observer=new MutationObserver(ms=>{if(ms.some(m=>!(m.target.nodeType===1?m.target:m.target.parentElement)?.closest('.story-ink,.story-measure,.story-accessible')))request();});
 [...slides].slice(1).filter((s,i)=>i!==5).forEach(s=>observer.observe(s,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','aria-hidden']}));
 document.addEventListener('click',e=>{
  if(!slides[currentSlide]?.contains(e.target)||e.target.closest('button,a,input,select,textarea,.hotspot,.alarm-hotspot,.info-card,.sound-bubble,[role="dialog"]'))return;
  if(advance())e.stopPropagation();
 },true);
 document.addEventListener('keydown',e=>{if(e.target.closest('.story-line')&&['Enter',' '].includes(e.key)){e.preventDefault();advance();}});
 document.addEventListener('click',()=>{request();setTimeout(request,450);});document.addEventListener('transitionend',e=>{if(e.target.matches('.reverse-scene,.v3-child,.v3-mother'))request();});dialog.addEventListener('close',request);
 const oldGo=goToSlide;goToSlide=function(n){const before=currentSlide;oldGo(n);if(before!==currentSlide){clearTimeout(timer);clearTimeout(helpTimer);generation++;activeContext='';}request();};
 window.StoryFlow={refresh:request,canHelp,advance,narrationDone,markHelp(index){helpShown.add(index);},reset(index){helpShown.delete(index);clearTimeout(helpTimer);activeContext='';request();}};
 synchronize(true);
})();
